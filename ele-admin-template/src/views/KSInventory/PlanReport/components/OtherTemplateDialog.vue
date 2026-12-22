<template>
  <el-dialog
    title="引用其他模板"
    :visible="visible"
    width="1180px"
    top="50px"
    :append-to-body="false"
    :modal-append-to-body="false"
    :close-on-click-modal="false"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="plan-other-dialog">
      <div class="plan-other-dialog__left">
        <div class="plan-other-dialog__toolbar">
          <el-input
            v-model="templateSearch"
            size="mini"
            clearable
            placeholder="请输入模板名称"
            @keyup.enter.native="searchTemplates"
          />
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-search"
            :loading="templateLoading"
            @click="searchTemplates"
          >
            查询
          </el-button>
        </div>
        <el-table
          ref="templateTable"
          v-loading="templateLoading"
          :data="templates"
          size="mini"
          border
          stripe
          highlight-current-row
          height="470"
          class="data-table"
          @row-click="onTemplateClick"
        >
          <el-table-column
            prop="TempletCode"
            label="模板编号"
            width="110"
            align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="TempletName"
            label="模板名称"
            min-width="140"
            show-overflow-tooltip
          />
          <el-table-column
            prop="Operater"
            label="创建人"
            width="80"
            align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="LastUpDateTime"
            label="最近更新时间"
            width="145"
            align="center"
            :formatter="formatDateColumn"
          />
        </el-table>
      </div>

      <div class="plan-other-dialog__right">
        <div class="plan-other-dialog__toolbar">
          <el-input
            v-model="detailSearch"
            size="mini"
            clearable
            placeholder="请输入品种名称/型号规格/生产企业搜索"
            @keyup.enter.native="searchDetail"
          />
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-search"
            :loading="detailLoading"
            @click="searchDetail"
          >
            查询
          </el-button>
          <el-checkbox v-model="importQty" class="plan-other-dialog__check">
            是否引入模板数量
          </el-checkbox>
        </div>
        <el-table
          ref="detailTable"
          v-loading="detailLoading"
          :data="details"
          size="mini"
          border
          stripe
          height="470"
          class="data-table"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="46" align="center" />
          <el-table-column type="index" label="序号" width="55" align="center" />
          <el-table-column
            prop="VarName"
            label="品种全称"
            min-width="160"
            show-overflow-tooltip
          />
          <el-table-column
            prop="GG"
            label="型号/规格"
            min-width="130"
            show-overflow-tooltip
          />
          <el-table-column prop="Unit" label="单位" width="60" align="center" />
          <el-table-column
            prop="Manufacturing"
            label="生产企业名称"
            min-width="160"
            show-overflow-tooltip
          />
          <el-table-column
            prop="TempletQty"
            label="模板申领数量"
            width="105"
            align="center"
          />
          <el-table-column
            prop="StockQty"
            label="散货库存"
            width="85"
            align="center"
          />
          <el-table-column label="实际申领数量" width="115" align="center">
            <template slot-scope="{ row }">
              <el-input
                v-model="row._inputQty"
                size="mini"
                class="plan-other-dialog__qty"
                placeholder="0"
              />
            </template>
          </el-table-column>
          <el-table-column label="结算价" width="80" align="right">
            <template slot-scope="{ row }">
              {{ formatPrice(row.Price) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="BigBoxCount"
            label="大包装数量"
            width="95"
            align="center"
          />
          <el-table-column
            prop="MinBoxCount"
            label="中包装数量"
            width="95"
            align="center"
          />
          <el-table-column label="是否中标" width="80" align="center">
            <template slot-scope="{ row }">
              {{ bidLabel(row.ZB) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <template slot="footer">
      <el-button size="mini" @click="close">取消</el-button>
      <el-button
        type="primary"
        size="mini"
        :loading="submitting"
        @click="confirm"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import {
  searchTempletList,
  searchTempletDetail,
  keepListDeta
} from '@/api/KSInventory/PlanTemplate';
import { formatDateTime } from '../utils';

export default {
  name: 'OtherTemplateDialog',
  props: {
    visible: { type: Boolean, default: false },
    planNumber: { type: String, default: '' },
    deptCode: { type: String, default: '' }
  },
  data() {
    return {
      templateSearch: '',
      detailSearch: '',
      templates: [],
      details: [],
      selectedTemplate: null,
      selection: [],
      importQty: true,
      templateLoading: false,
      detailLoading: false,
      submitting: false
    };
  },
  watch: {
    visible(value) {
      if (value) {
        this.onOpen();
      }
    }
  },
  methods: {
    onOpen() {
      this.templateSearch = '';
      this.detailSearch = '';
      this.importQty = true;
      this.selectedTemplate = null;
      this.details = [];
      this.selection = [];
      this.loadTemplates();
    },
    close() {
      this.$emit('update:visible', false);
    },
    formatDateColumn(row, column, value) {
      return formatDateTime(value);
    },
    formatPrice(value) {
      const num = Number(value);
      return Number.isFinite(num) ? num.toFixed(2) : '';
    },
    bidLabel(value) {
      if (String(value) === '1') return '是';
      if (String(value) === '0') return '否';
      return '未知';
    },
    async loadTemplates() {
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      this.templateLoading = true;
      try {
        const res = await searchTempletList({
          deptCode: this.deptCode,
          searchName: this.templateSearch
        });
        this.templates = Array.isArray(res.result) ? res.result : [];
      } catch (error) {
        this.templates = [];
        this.$message.error(error.message || '查询模板失败');
      } finally {
        this.templateLoading = false;
      }
    },
    searchTemplates() {
      this.selectedTemplate = null;
      this.details = [];
      this.selection = [];
      if (this.$refs.templateTable) {
        this.$refs.templateTable.setCurrentRow(null);
      }
      this.loadTemplates();
    },
    onTemplateClick(row) {
      if (!row) return;
      this.selectedTemplate = row;
      this.detailSearch = '';
      this.loadDetail();
    },
    async loadDetail() {
      if (!this.selectedTemplate) {
        this.details = [];
        return;
      }
      this.detailLoading = true;
      try {
        const res = await searchTempletDetail({
          deptCode: this.deptCode,
          templetNumber: this.selectedTemplate.TempletCode,
          searchName: this.detailSearch,
          page: 1,
          size: 999999
        });
        this.details = (res.result || []).map((row) => ({
          ...row,
          _inputQty:
            row.TempletQty == null || row.TempletQty === ''
              ? 0
              : row.TempletQty
        }));
        this.selectAllDetails();
      } catch (error) {
        this.details = [];
        this.$message.error(error.message || '查询模板明细失败');
      } finally {
        this.detailLoading = false;
      }
    },
    searchDetail() {
      if (!this.selectedTemplate) {
        this.$message.warning('请先选择一个模板');
        return;
      }
      this.loadDetail();
    },
    selectAllDetails() {
      this.$nextTick(() => {
        this.$nextTick(() => {
          const table = this.$refs.detailTable;
          if (!table) return;
          table.clearSelection();
          this.details.forEach((row) => {
            table.toggleRowSelection(row, true);
          });
        });
      });
    },
    onSelectionChange(selection) {
      this.selection = selection || [];
    },
    async confirm() {
      if (!this.selectedTemplate) {
        this.$message.warning('请先选择一个模板');
        return;
      }
      if (!this.selection.length) {
        this.$message.warning('请至少选中一条要添加的数据');
        return;
      }
      if (!this.planNumber) {
        this.$message.warning('请先选择采购计划单号');
        return;
      }
      for (const row of this.selection) {
        if (this.importQty) {
          const qty = Number(row._inputQty);
          if (!Number.isFinite(qty) || qty < 0) {
            this.$message.warning('申领数量不能输入负数或空值');
            return;
          }
        }
      }
      const payload = this.selection.map((row) => ({
        ENABLE: row.Enable != null ? row.Enable : row.ENABLE || '',
        PLAN_NUMBER: this.planNumber,
        VARIETIE_CODE: row.VarID || '',
        VARIETIE_NAME: row.VarName || '',
        SPECIFICATION_OR_TYPE: row.GG || '',
        UNIT: row.Unit || '',
        MANUFACTURING_ENT_NAME: row.Manufacturing || '',
        APPLY_QTY: this.importQty ? Number(row._inputQty) || 0 : 0
      }));
      this.submitting = true;
      try {
        const res = await keepListDeta(payload);
        this.$message.success(res.msg || '添加成功');
        this.close();
        this.$emit('added');
      } catch (error) {
        this.$message.error(error.message || '添加失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.plan-other-dialog {
  display: flex;
  gap: 8px;
}

.plan-other-dialog__left {
  width: 360px;
  flex: none;
  min-width: 0;
}

.plan-other-dialog__right {
  flex: 1;
  min-width: 0;
}

.plan-other-dialog__toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.plan-other-dialog__check {
  margin-left: 8px;
  white-space: nowrap;
}

.plan-other-dialog__qty {
  width: 90px;
}
</style>
