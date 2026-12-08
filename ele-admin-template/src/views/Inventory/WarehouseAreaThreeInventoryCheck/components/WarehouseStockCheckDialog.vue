<template>
  <el-dialog
    title="库房库存核查与盘点提交"
    :visible.sync="dialogVisible"
    width="94%"
    top="2vh"
    append-to-body
    :close-on-click-modal="false"
    @open="handleOpen"
  >
    <div class="check-dialog-body">
      <div class="check-header-bar">
        <el-form :inline="true" size="mini" class="check-header-form" @submit.native.prevent>
          <el-form-item label="核查库房/库区" required>
            <el-select
              v-model="targetAreaCode"
              filterable
              placeholder="请选择您有权访问的库房/库区"
              style="width: 240px"
              @change="onTargetAreaChange"
            >
              <el-option
                v-for="item in warehouseOptions"
                :key="item.VALUE"
                :label="item.LABEL || `${item.VALUE} - ${item.NAME}`"
                :value="String(item.VALUE)"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="盘点月度" required>
            <el-date-picker
              v-model="checkPeriod"
              type="month"
              value-format="yyyy-MM"
              format="yyyy-MM"
              :clearable="false"
              placeholder="选择盘点月度"
              style="width: 125px"
              @change="onCheckPeriodChange"
            />
          </el-form-item>
          <el-form-item label="当月盘点">
            <el-radio-group v-model="localCheckedFilter">
              <el-radio-button label="ALL">全部({{ allRows.length }})</el-radio-button>
              <el-radio-button label="UNCHECKED">未盘点({{ uncheckedCount }})</el-radio-button>
              <el-radio-button label="CHECKED">已盘点({{ checkedCount }})</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="核查结果">
            <el-radio-group v-model="localStatusFilter">
              <el-radio-button label="ALL">全部</el-radio-button>
              <el-radio-button label="DIFF">不符({{ diffCount }})</el-radio-button>
              <el-radio-button label="MATCH">相符({{ matchCount }})</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="快速检索">
            <el-input
              v-model="localKeyword"
              clearable
              prefix-icon="el-icon-search"
              placeholder="品种编码 / 计费编码 / 名称 / 规格"
              style="width: 210px"
            />
          </el-form-item>
          <el-form-item>
            <el-button icon="el-icon-refresh" :loading="loading" @click="reloadAll">刷新</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="meta-strip">
        <div class="meta-row">
          <span class="meta-label">参考SPD科室：</span>
          <span class="meta-value">{{ preview.REF_DEPT_NAMES || '该库房暂未绑定SPD科室' }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">当前筛选条件：</span>
          <div class="filter-tags-wrap">
            <el-tag
              v-for="(item, idx) in filterItems"
              :key="idx"
              size="mini"
              type="info"
              class="filter-tag"
            >
              {{ item.label }}：{{ item.value }}
            </el-tag>
          </div>
        </div>
      </div>

      <el-alert
        v-if="preview.HAS_EXISTING"
        :title="`该库房在 ${preview.CHECK_PERIOD} 已累计提交 ${preview.EXISTING_SUBMIT_COUNT} 次（已盘点 ${checkedCount} / ${allRows.length} 项，最近：${preview.EXISTING_SUBMIT_NICKNAME || '-'} / ${preview.EXISTING_SUBMIT_TIME || '-'}）。本次仅提交勾选耗材，已盘点项被重新勾选时将覆盖更新。`"
        type="info"
        :closable="false"
        show-icon
        class="dialog-alert"
      />

      <div class="batch-toolbar">
        <div class="batch-toolbar__left">
          <span class="selected-badge">已勾选 <b>{{ selectedRows.length }}</b> 项</span>
          <el-button
            size="mini"
            type="success"
            plain
            icon="el-icon-check"
            :disabled="!selectedRows.length"
            @click="batchMarkMatch"
          >
            批量设为账物相符
          </el-button>
          <el-button
            size="mini"
            type="danger"
            plain
            icon="el-icon-warning-outline"
            :disabled="!selectedRows.length"
            @click="openBatchDiffDialog"
          >
            批量设为与实际库存不符
          </el-button>
          <el-button
            size="mini"
            plain
            icon="el-icon-close"
            :disabled="!selectedRows.length"
            @click="clearSelection"
          >
            取消勾选
          </el-button>
        </div>
        <div class="batch-toolbar__right">
          <span>请勾选需提交的耗材再点确认提交；选择<b>与实际库存不符</b>需填写实际库存并向设备科钉钉申请修正</span>
        </div>
      </div>

      <vxe-table
        ref="checkTable"
        v-loading="loading"
        :data="filteredRows"
        border
        stripe
        size="mini"
        height="420"
        show-overflow
        :row-config="{ isHover: true, keyField: 'CHARGE_CODE' }"
        :checkbox-config="{ highlight: true, reserve: true }"
        :column-config="{ resizable: true }"
        empty-text="当前库房及筛选条件下暂无耗材数据"
        @checkbox-change="onSelectionChange"
        @checkbox-all="onSelectionChange"
      >
        <vxe-column type="checkbox" width="46" align="center" fixed="left" />
        <vxe-column type="seq" title="序号" width="52" align="center" fixed="left" />
        <vxe-column title="当月盘点" width="96" align="center" fixed="left">
          <template #default="{ row }">
            <el-tooltip
              v-if="row.IS_CHECKED"
              :content="`${checkPeriod} 已盘点${row.LAST_CHECK_TIME ? `（${row.LAST_CHECK_TIME}）` : ''}`"
              placement="top"
            >
              <el-tag size="mini" type="success" effect="dark">已盘点</el-tag>
            </el-tooltip>
            <el-tag v-else size="mini" type="info">未盘点</el-tag>
          </template>
        </vxe-column>
        <vxe-column field="VARIETIE_CODE_NEW" title="品种编码" width="120" align="center" />
        <vxe-column field="CHARGE_CODE" title="计费编码" width="115" align="center" />
        <vxe-column field="VARIETIE_NAME" title="品种名称" min-width="190" show-overflow="tooltip" />
        <vxe-column field="SPECIFICATION_OR_TYPE" title="规格型号" width="160" show-overflow="tooltip" />
        <vxe-column field="MANUFACTURING_ENT_NAME" title="生产企业" width="170" show-overflow="tooltip" />
        <vxe-column field="UNIT" title="单位" width="60" align="center" />
        <vxe-column title="库存数量" width="90" align="right">
          <template #default="{ row }">{{ fmtQty(row.STOCK_QTY) }}</template>
        </vxe-column>
        <vxe-column title="库存核查" width="215" align="center" fixed="right">
          <template #default="{ row }">
            <el-radio-group
              v-model="row.CHECK_RESULT"
              size="mini"
              @change="onRowResultChange(row, $event)"
            >
              <el-radio label="MATCH">账物相符</el-radio>
              <el-radio label="DIFF">与实际库存不符</el-radio>
            </el-radio-group>
          </template>
        </vxe-column>
        <vxe-column title="实际库存（必填）" width="135" align="center" fixed="right">
          <template #default="{ row }">
            <div v-if="row.CHECK_RESULT === 'DIFF'" class="qty-cell">
              <el-input
                v-model="row.ACTUAL_STOCK_QTY"
                size="mini"
                type="number"
                min="0"
                step="any"
                :class="{ 'is-invalid-qty': !isValidActualQty(row.ACTUAL_STOCK_QTY) }"
                placeholder="必填：实际库存"
                @input="autoSelectRow(row)"
              />
            </div>
            <span v-else class="muted-text">-</span>
          </template>
        </vxe-column>
        <vxe-column title="不符原因备注（选填）" width="200" fixed="right">
          <template #default="{ row }">
            <div v-if="row.CHECK_RESULT === 'DIFF'" class="reason-cell">
              <el-input
                v-model="row.DIFF_REASON"
                size="mini"
                maxlength="500"
                placeholder="选填：可备注不符原因"
                @input="autoSelectRow(row)"
              />
            </div>
            <span v-else class="muted-text">-</span>
          </template>
        </vxe-column>
      </vxe-table>

      <div class="submit-footer-panel">
        <div class="footer-stats">
          <el-tag size="small" type="info">总品种：{{ allRows.length }}</el-tag>
          <el-tag size="small" type="success">{{ checkPeriod }} 已盘点：{{ checkedCount }}</el-tag>
          <el-tag size="small" type="warning">{{ checkPeriod }} 未盘点：{{ uncheckedCount }}</el-tag>
          <el-tag size="small" effect="plain">
            本次已勾选：{{ selectedRows.length }}（相符 {{ selectedMatchCount }} / 不符 {{ selectedDiffCount }}）
          </el-tag>
          <span v-if="selectedInvalidActualQtyCount > 0" class="missing-reason-warn">
            勾选行中有 {{ selectedInvalidActualQtyCount }} 项不符未填写有效实际库存
          </span>
        </div>
        <div class="footer-remark">
          <span class="remark-label">整单备注：</span>
          <el-input
            v-model="remark"
            size="mini"
            maxlength="500"
            clearable
            placeholder="选填，可补充本次月度盘点说明"
            style="width: 300px"
          />
        </div>
      </div>
    </div>

    <span slot="footer" class="dialog-footer-actions">
      <el-button size="mini" @click="dialogVisible = false">关闭</el-button>
      <el-button
        size="mini"
        type="primary"
        icon="el-icon-finished"
        :loading="submitting"
        :disabled="loading || !targetAreaCode || !selectedRows.length"
        @click="handleSubmit"
      >
        确认提交勾选盘点（{{ selectedRows.length }} 项）
      </el-button>
    </span>

    <el-dialog
      title="批量标记为“与实际库存不符”"
      :visible.sync="batchDiffVisible"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-alert
        title="修正库存需钉钉向设备科提交申请"
        type="warning"
        :closable="false"
        show-icon
        style="margin-bottom: 12px"
      />
      <div class="batch-diff-desc">
        即将把已勾选的 <b>{{ selectedRows.length }}</b> 项耗材批量设为“与实际库存不符”，请填写统一的实际库存数量（后续仍可逐行单独修改）：
      </div>
      <el-form size="small" label-width="96px" @submit.native.prevent>
        <el-form-item label="实际库存" required>
          <el-input
            ref="batchQtyInput"
            v-model="batchActualQty"
            type="number"
            min="0"
            step="any"
            placeholder="必填：请输入实际库存数量（如 0）"
          />
        </el-form-item>
        <el-form-item label="不符原因" style="margin-bottom: 0">
          <el-input
            v-model="batchDiffReason"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="选填：可统一备注不符原因"
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="mini" @click="batchDiffVisible = false">取消</el-button>
        <el-button size="mini" type="danger" @click="confirmBatchDiff">确定应用</el-button>
      </span>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { Message } from 'element-ui';
import {
  getWarehouseMaterialSummary,
  previewInventoryCheck,
  submitInventoryCheck
} from '@/api/Inventory/WarehouseAreaThreeInventoryCheck';
import {
  DELETE_STATUS_OPTIONS,
  HIGH_OR_LOW_CLASS_OPTIONS,
  STOCK_DEDUCT_TYPE_OPTIONS,
  STOCK_STATUS_OPTIONS,
  fmtQty
} from '../utils';

function previousMonthText() {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatPeriodEndExclusive(period) {
  const text = String(period || '').trim();
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(text);
  if (!match) return '';
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const next = new Date(year, month, 1);
  const ny = next.getFullYear();
  const nm = String(next.getMonth() + 1).padStart(2, '0');
  return `${ny}-${nm}-01 00:00:00`;
}

function optionLabel(options, value, fallback = '全部') {
  const found = options.find((item) => String(item.value) === String(value == null ? '' : value));
  return found ? found.label : fallback;
}

export default {
  name: 'WarehouseStockCheckDialog',
  props: {
    visible: Boolean,
    where: {
      type: Object,
      default: () => ({})
    },
    warehouseOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      loading: false,
      submitting: false,
      targetAreaCode: '',
      checkPeriod: previousMonthText(),
      localCheckedFilter: 'ALL',
      localStatusFilter: 'ALL',
      localKeyword: '',
      remark: '',
      preview: {},
      allRows: [],
      selectedRows: [],
      batchDiffVisible: false,
      batchActualQty: '',
      batchDiffReason: ''
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      }
    },
    filteredRows() {
      const kw = String(this.localKeyword || '').trim().toLowerCase();
      return this.allRows.filter((row) => {
        if (this.localCheckedFilter === 'CHECKED' && !row.IS_CHECKED) {
          return false;
        }
        if (this.localCheckedFilter === 'UNCHECKED' && row.IS_CHECKED) {
          return false;
        }
        if (this.localStatusFilter === 'DIFF' && row.CHECK_RESULT !== 'DIFF') {
          return false;
        }
        if (this.localStatusFilter === 'MATCH' && row.CHECK_RESULT === 'DIFF') {
          return false;
        }
        if (!kw) return true;
        return [
          row.VARIETIE_CODE_NEW,
          row.CHARGE_CODE,
          row.VARIETIE_NAME,
          row.SPECIFICATION_OR_TYPE,
          row.MANUFACTURING_ENT_NAME,
          row.DIFF_REASON
        ].some((field) => String(field || '').toLowerCase().includes(kw));
      });
    },
    checkedCount() {
      return this.allRows.filter((row) => row.IS_CHECKED).length;
    },
    uncheckedCount() {
      return Math.max(0, this.allRows.length - this.checkedCount);
    },
    diffCount() {
      return this.allRows.filter((row) => row.CHECK_RESULT === 'DIFF').length;
    },
    matchCount() {
      return Math.max(0, this.allRows.length - this.diffCount);
    },
    selectedDiffRows() {
      return this.selectedRows.filter((row) => row.CHECK_RESULT === 'DIFF');
    },
    selectedDiffCount() {
      return this.selectedDiffRows.length;
    },
    selectedMatchCount() {
      return Math.max(0, this.selectedRows.length - this.selectedDiffCount);
    },
    selectedInvalidActualQtyCount() {
      return this.selectedDiffRows.filter((row) => !this.isValidActualQty(row.ACTUAL_STOCK_QTY)).length;
    },
    periodEndExclusiveText() {
      return formatPeriodEndExclusive(this.checkPeriod);
    },
    filterItems() {
      const w = this.where || {};
      const items = [];
      if (this.periodEndExclusiveText) {
        items.push({ label: '库存截止时间', value: `< ${this.periodEndExclusiveText}` });
      }
      items.push(
        { label: '高低值', value: optionLabel(HIGH_OR_LOW_CLASS_OPTIONS, w.HIGH_OR_LOW_CLASS || '0', '低值') },
        { label: '库存状态', value: optionLabel(STOCK_STATUS_OPTIONS, w.STOCK_STATUS || '', '全部') },
        { label: '删除状态', value: optionLabel(DELETE_STATUS_OPTIONS, w.IS_DELETE || '1', '未删除') },
        { label: '排除上架品种', value: w.EXCLUDE_UP_SHELF_VARIETY === '0' ? '否' : '是' },
        { label: '扣费类型', value: optionLabel(STOCK_DEDUCT_TYPE_OPTIONS, w.STOCK_DEDUCT_TYPE || '', '全部') }
      );
      if (w.CHARGE_CODE) items.push({ label: '计费编码', value: w.CHARGE_CODE });
      if (w.BARCODE_NUMBER) items.push({ label: '定数码', value: w.BARCODE_NUMBER });
      if (w.VARIETIE_CODE_NEW) items.push({ label: '品种编码', value: w.VARIETIE_CODE_NEW });
      if (w.VARIETIE_NAME) items.push({ label: '品种名称', value: w.VARIETIE_NAME });
      if (w.SPECIFICATION_OR_TYPE) items.push({ label: '规格型号', value: w.SPECIFICATION_OR_TYPE });
      if (w.MANUFACTURING_ENT_NAME) items.push({ label: '生产企业', value: w.MANUFACTURING_ENT_NAME });
      if (w.START_TIME || w.END_TIME) {
        items.push({ label: '计费时间', value: `${w.START_TIME || '不限'} ~ ${w.END_TIME || '不限'}` });
      }
      return items;
    },
    filterSummaryText() {
      return this.filterItems.map((item) => `${item.label}:${item.value}`).join(' | ');
    }
  },
  methods: {
    fmtQty,
    isValidActualQty(value) {
      if (value === null || value === undefined || String(value).trim() === '') {
        return false;
      }
      const num = Number(value);
      return Number.isFinite(num) && num >= 0;
    },
    handleOpen() {
      this.checkPeriod = previousMonthText();
      this.localCheckedFilter = 'ALL';
      this.localStatusFilter = 'ALL';
      this.localKeyword = '';
      this.remark = '';
      this.selectedRows = [];

      const selected = Array.isArray(this.where?.AREA_CODES) ? this.where.AREA_CODES.map(String) : [];
      const availableValues = (this.warehouseOptions || []).map((item) => String(item.VALUE));
      if (selected.length === 1 && availableValues.includes(selected[0])) {
        this.targetAreaCode = selected[0];
      } else if (selected.length > 0) {
        const firstMatched = selected.find((code) => availableValues.includes(code));
        this.targetAreaCode = firstMatched || (availableValues[0] || '');
      } else {
        this.targetAreaCode = availableValues[0] || '';
      }

      if (this.targetAreaCode) {
        this.reloadAll();
      } else {
        this.allRows = [];
        this.preview = {};
      }
    },
    async onTargetAreaChange() {
      this.clearSelection();
      await this.reloadAll();
    },
    async onCheckPeriodChange() {
      this.clearSelection();
      await this.reloadAll();
    },
    async reloadAll() {
      if (!this.targetAreaCode) {
        this.allRows = [];
        this.preview = {};
        this.selectedRows = [];
        return;
      }
      this.loading = true;
      try {
        const scopedWhere = {
          ...(this.where || {}),
          AREA_CODE: this.targetAreaCode,
          AREA_CODES: [this.targetAreaCode],
          EXACT_AREA: false,
          CHECK_PERIOD: this.checkPeriod
        };
        const [previewRes, summaryRes] = await Promise.all([
          previewInventoryCheck({
            areaCode: this.targetAreaCode,
            checkPeriod: this.checkPeriod,
            where: this.where
          }),
          getWarehouseMaterialSummary(scopedWhere, 1, 999999)
        ]);
        this.preview = previewRes.result || {};
        const rawList = summaryRes.result || [];
        const mergedMap = new Map();
        rawList.forEach((item) => {
          const code = String(item.CHARGE_CODE || '').trim();
          if (!code) return;
          if (!mergedMap.has(code)) {
            mergedMap.set(code, {
              ...item,
              STOCK_QTY: Number(item.STOCK_QTY || 0),
              IS_CHECKED: false,
              LAST_CHECK_TIME: '',
              CHECK_RESULT: 'MATCH',
              ACTUAL_STOCK_QTY: '',
              DIFF_REASON: ''
            });
          } else {
            const prev = mergedMap.get(code);
            prev.STOCK_QTY = Number(prev.STOCK_QTY || 0) + Number(item.STOCK_QTY || 0);
          }
        });
        this.allRows = Array.from(mergedMap.values());
        this.applyPeriodCheckedItems(this.preview.CHECKED_ITEMS || []);
        this.clearSelection();
      } catch (err) {
        this.allRows = [];
        this.preview = {};
        Message.error(err.message || '加载库房盘点数据失败');
      } finally {
        this.loading = false;
      }
    },
    async loadPreviewAndApplyCheckedStatus() {
      if (!this.targetAreaCode || !this.checkPeriod) {
        this.preview = {};
        return;
      }
      this.loading = true;
      try {
        const res = await previewInventoryCheck({
          areaCode: this.targetAreaCode,
          checkPeriod: this.checkPeriod,
          where: this.where
        });
        this.preview = res.result || {};
        this.applyPeriodCheckedItems(this.preview.CHECKED_ITEMS || []);
      } catch (err) {
        this.preview = {};
        Message.error(err.message || '获取当月盘点状态失败');
      } finally {
        this.loading = false;
      }
    },
    applyPeriodCheckedItems(checkedItems) {
      const checkedMap = new Map();
      (checkedItems || []).forEach((item) => {
        const code = String(item?.CHARGE_CODE || '').trim();
        if (code) {
          checkedMap.set(code, item);
        }
      });
      this.allRows.forEach((row) => {
        const code = String(row.CHARGE_CODE || '').trim();
        const found = checkedMap.get(code);
        if (found) {
          row.IS_CHECKED = true;
          row.LAST_CHECK_TIME = found.UPDATE_TIME || '';
          row.CHECK_RESULT = found.CHECK_RESULT === 'DIFF' ? 'DIFF' : 'MATCH';
          row.ACTUAL_STOCK_QTY =
            found.CHECK_RESULT === 'DIFF' && found.ACTUAL_STOCK_QTY != null
              ? fmtQty(found.ACTUAL_STOCK_QTY)
              : '';
          row.DIFF_REASON = found.DIFF_REASON || '';
        } else {
          row.IS_CHECKED = false;
          row.LAST_CHECK_TIME = '';
          row.CHECK_RESULT = 'MATCH';
          row.ACTUAL_STOCK_QTY = '';
          row.DIFF_REASON = '';
        }
      });
    },
    onSelectionChange() {
      this.syncSelectionFromTable();
    },
    syncSelectionFromTable() {
      if (!this.$refs.checkTable) {
        this.selectedRows = [];
        return;
      }
      const active = this.$refs.checkTable.getCheckboxRecords() || [];
      const reserved = this.$refs.checkTable.getCheckboxReserveRecords
        ? this.$refs.checkTable.getCheckboxReserveRecords() || []
        : [];
      const merged = new Map();
      active.concat(reserved).forEach((row) => {
        if (row && row.CHARGE_CODE) {
          merged.set(String(row.CHARGE_CODE), row);
        }
      });
      this.selectedRows = Array.from(merged.values());
    },
    clearSelection() {
      this.selectedRows = [];
      this.$nextTick(() => {
        if (this.$refs.checkTable) {
          this.$refs.checkTable.clearCheckboxRow();
          if (this.$refs.checkTable.clearCheckboxReserve) {
            this.$refs.checkTable.clearCheckboxReserve();
          }
        }
      });
    },
    autoSelectRow(row) {
      if (!row || !this.$refs.checkTable) return;
      this.$refs.checkTable.setCheckboxRow(row, true);
      this.syncSelectionFromTable();
    },
    onRowResultChange(row, val) {
      if (val === 'DIFF') {
        Message.warning('修正库存需钉钉向设备科提交申请');
      } else {
        row.ACTUAL_STOCK_QTY = '';
        row.DIFF_REASON = '';
      }
      this.autoSelectRow(row);
    },
    batchMarkMatch() {
      if (!this.selectedRows.length) return;
      const count = this.selectedRows.length;
      this.selectedRows.forEach((row) => {
        row.CHECK_RESULT = 'MATCH';
        row.ACTUAL_STOCK_QTY = '';
        row.DIFF_REASON = '';
      });
      Message.success(`已将勾选的 ${count} 项耗材设为“账物相符”`);
    },
    openBatchDiffDialog() {
      if (!this.selectedRows.length) return;
      this.batchActualQty = '';
      this.batchDiffReason = '';
      this.batchDiffVisible = true;
      Message.warning('修正库存需钉钉向设备科提交申请');
      this.$nextTick(() => {
        if (this.$refs.batchQtyInput) {
          this.$refs.batchQtyInput.focus();
        }
      });
    },
    confirmBatchDiff() {
      if (!this.isValidActualQty(this.batchActualQty)) {
        Message.warning('请填写有效的实际库存数量（大于等于 0 的数字）');
        return;
      }
      const actualQty = String(this.batchActualQty).trim();
      const reason = String(this.batchDiffReason || '').trim();
      const count = this.selectedRows.length;
      this.selectedRows.forEach((row) => {
        row.CHECK_RESULT = 'DIFF';
        row.ACTUAL_STOCK_QTY = actualQty;
        row.DIFF_REASON = reason;
      });
      this.batchDiffVisible = false;
      Message.success(`已批量将勾选的 ${count} 项耗材标记为“与实际库存不符”`);
    },
    async handleSubmit() {
      if (!this.targetAreaCode) {
        Message.warning('请选择核查库房/库区');
        return;
      }
      if (!this.checkPeriod) {
        Message.warning('请选择盘点月度');
        return;
      }
      if (!this.selectedRows.length) {
        Message.warning('请先勾选需要提交盘点的耗材');
        return;
      }
      const invalidRow = this.selectedDiffRows.find((row) => !this.isValidActualQty(row.ACTUAL_STOCK_QTY));
      if (invalidRow) {
        this.localCheckedFilter = 'ALL';
        this.localStatusFilter = 'DIFF';
        this.localKeyword = '';
        Message.warning(`勾选的品种【${invalidRow.VARIETIE_NAME || invalidRow.CHARGE_CODE}】未填写有效的实际库存数量，请补充后再提交`);
        return;
      }

      const overwriteCount = this.selectedRows.filter((row) => row.IS_CHECKED).length;
      const newCount = this.selectedRows.length - overwriteCount;
      const overwriteNote = overwriteCount > 0 ? `（含首次盘点 ${newCount} 项、覆盖更新已盘点 ${overwriteCount} 项）` : '';
      const confirmText = `确认提交【${this.preview.AREA_NAME || this.targetAreaCode}】${this.checkPeriod} 勾选的 ${this.selectedRows.length} 项盘点吗？${overwriteNote} 其中账物相符 ${this.selectedMatchCount} 项，与实际库存不符 ${this.selectedDiffCount} 项。`;

      try {
        await this.$confirm(confirmText, '盘点提交确认', {
          type: this.selectedDiffCount > 0 ? 'warning' : 'info'
        });
      } catch (_cancel) {
        return;
      }

      this.submitting = true;
      try {
        const res = await submitInventoryCheck({
          areaCode: this.targetAreaCode,
          checkPeriod: this.checkPeriod,
          filterConditions: this.where,
          filterSummary: this.filterSummaryText,
          remark: this.remark,
          checkItems: this.selectedRows.map((row) => ({
            AREA_CODE: this.targetAreaCode,
            CHARGE_CODE: row.CHARGE_CODE,
            CHECK_RESULT: row.CHECK_RESULT === 'DIFF' ? 'DIFF' : 'MATCH',
            ACTUAL_STOCK_QTY: row.CHECK_RESULT === 'DIFF' ? Number(row.ACTUAL_STOCK_QTY) : null,
            DIFF_REASON: row.CHECK_RESULT === 'DIFF' ? String(row.DIFF_REASON || '').trim() : ''
          })),
          where: this.where
        });
        Message.success(res.msg || '盘点提交成功');
        this.clearSelection();
        await this.loadPreviewAndApplyCheckedStatus();
        this.$emit('submitted', {
          areaCode: this.targetAreaCode,
          result: res.result
        });
      } catch (err) {
        Message.error(err.message || '盘点提交失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.check-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.check-header-bar {
  padding: 10px 12px 0;
  background: #f7f9fc;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.meta-strip {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 12px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  font-size: 12px;
}

.meta-row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.meta-label {
  color: #909399;
  white-space: nowrap;
  line-height: 20px;
}

.meta-value {
  color: #303133;
  line-height: 20px;
}

.filter-tags-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-tag {
  max-width: 100%;
  white-space: normal;
  height: auto;
  line-height: 18px;
}

.dialog-alert {
  margin: 0;
}

.batch-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 10px;
  background: #ecf5ff;
  border: 1px solid #d9ecff;
  border-radius: 4px;
}

.batch-toolbar__left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.batch-toolbar__right {
  font-size: 12px;
  color: #606266;
}

.selected-badge {
  font-size: 12px;
  color: #409eff;
}

.qty-cell :deep(.is-invalid-qty .el-input__inner) {
  border-color: #f56c6c;
}

.muted-text {
  color: #c0c4cc;
}

.submit-footer-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 12px;
  background: #f5f7fa;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.footer-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.missing-reason-warn {
  font-size: 12px;
  color: #f56c6c;
  font-weight: 600;
}

.footer-remark {
  display: flex;
  align-items: center;
  gap: 6px;
}

.remark-label {
  font-size: 12px;
  color: #606266;
  white-space: nowrap;
}

.batch-diff-desc {
  font-size: 13px;
  color: #606266;
  margin-bottom: 10px;
  line-height: 20px;
}
</style>
