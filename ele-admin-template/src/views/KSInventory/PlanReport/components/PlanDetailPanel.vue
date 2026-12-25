<template>
  <section class="plan-detail-panel">
    <header class="plan-panel-head">
      <span>申报耗材明细</span>
      <span class="plan-panel-head__sub">
        <template v-if="hasOrder">
          {{ orderNumber }} · {{ planStateLabel(orderState) }}
        </template>
        <template v-else>请先在上方选择采购计划单</template>
      </span>
    </header>

    <div class="plan-detail-panel__body">
      <div class="plan-detail-search">
        <el-input
          v-model="filters.varietieName"
          size="mini"
          clearable
          :disabled="!hasOrder"
          placeholder="搜索品种名称"
          @keyup.enter.native="searchDetails"
        />
        <el-input
          v-model="filters.varietieCode"
          size="mini"
          clearable
          :disabled="!hasOrder"
          placeholder="搜索品种编码"
          @keyup.enter.native="searchDetails"
        />
        <el-input
          v-model="filters.specification"
          size="mini"
          clearable
          :disabled="!hasOrder"
          placeholder="搜索型号/规格"
          @keyup.enter.native="searchDetails"
        />
        <el-input
          v-model="filters.manEnt"
          size="mini"
          clearable
          :disabled="!hasOrder"
          placeholder="搜索生产企业"
          @keyup.enter.native="searchDetails"
        />
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-search"
          :disabled="!hasOrder"
          :loading="loading"
          @click="searchDetails"
        >
          查询
        </el-button>
      </div>

      <div class="plan-detail-actions">
        <el-button
          type="primary"
          plain
          size="mini"
          icon="el-icon-plus"
          :disabled="!canEdit || busy"
          @click="openDialog('customVisible')"
        >
          自定义新增明细
        </el-button>
        <el-button
          type="primary"
          plain
          size="mini"
          icon="el-icon-star-off"
          :disabled="!canEdit || busy"
          @click="useCommonTemplate"
        >
          引用常规模板
        </el-button>
        <el-button
          plain
          size="mini"
          icon="el-icon-folder-opened"
          :disabled="!canEdit || busy"
          @click="openDialog('otherVisible')"
        >
          引用其他模板
        </el-button>
        <el-button
          plain
          size="mini"
          icon="el-icon-time"
          :disabled="!canEdit || busy"
          @click="openDialog('historyVisible')"
        >
          引用历史模板
        </el-button>
        <el-button
          type="success"
          plain
          size="mini"
          icon="el-icon-document-checked"
          :disabled="!canEdit || busy"
          @click="saveSelected"
        >
          保存申报单
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-s-promotion"
          :disabled="!canEdit || busy"
          @click="submitOrder"
        >
          提交申报单
        </el-button>
        <el-button
          type="success"
          size="mini"
          icon="el-icon-circle-check"
          :disabled="!canApprove || busy"
          @click="approveOrder"
        >
          审批并发送
        </el-button>
        <el-button
          type="danger"
          plain
          size="mini"
          icon="el-icon-delete"
          :disabled="!canEdit || busy"
          @click="deleteSelected"
        >
          删除明细
        </el-button>
        <el-button
          plain
          size="mini"
          icon="el-icon-refresh-left"
          :disabled="!canEdit || busy"
          @click="reuseLastMonthPlan"
        >
          引用上月申领
        </el-button>
        <el-button
          plain
          size="mini"
          icon="el-icon-data-line"
          :disabled="!canEdit || busy"
          @click="reuseLastMonthConsume"
        >
          引用上月消耗
        </el-button>
      </div>

      <div class="plan-detail-table-wrap">
        <el-table
          v-if="hasOrder && (loading || rows.length)"
          ref="table"
          v-loading="loading"
          :data="rows"
          size="mini"
          border
          stripe
          height="100%"
          class="data-table plan-detail-table"
          empty-text="暂无申报明细"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="44" align="center" />
          <el-table-column
            prop="Varietie_Code_New"
            label="品种编码"
            min-width="130"
            show-overflow-tooltip
          />
          <el-table-column
            prop="Varietie_Name"
            label="品种名称"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="Specification_Or_Type"
            label="型号/规格"
            min-width="140"
            show-overflow-tooltip
          />
          <el-table-column prop="Unit" label="单位" width="55" align="center" />
          <el-table-column
            prop="Manufacturing_Ent_Name"
            label="生产企业"
            min-width="170"
            show-overflow-tooltip
          />
          <el-table-column label="消耗价" width="80" align="right">
            <template slot-scope="{ row }">
              {{ formatAmount(row.Supply_Price) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="Purchase_Qty"
            label="模板申报数量"
            width="100"
            align="center"
          />
          <el-table-column label="库存(当前|保存)" width="112" align="center">
            <template slot-scope="{ row }">
              {{ row.STOCK_DEF_NOW_QTY || 0 }}|{{ row.STOCK_DEF_NOW_QTY_SAVE || 0 }}
            </template>
          </el-table-column>
          <el-table-column label="散货库存数" width="100" align="center">
            <template slot-scope="{ row }">
              <el-input
                v-model="row.STOCK_SH_NOW_QTY"
                size="mini"
                class="plan-detail-table__qty"
                :disabled="!canEdit || !isRowSelected(row)"
                @focus="rememberQty(row, 'STOCK_SH_NOW_QTY')"
                @change="normalizeQty(row, 'STOCK_SH_NOW_QTY', '散货库存数')"
              />
            </template>
          </el-table-column>
          <el-table-column label="合计库存" width="78" align="center">
            <template slot-scope="{ row }">
              {{ calcStockTotal(row) }}
            </template>
          </el-table-column>
          <el-table-column label="实际申报数量" width="108" align="center">
            <template slot-scope="{ row }">
              <el-input
                v-model="row.Purchase_Qty"
                size="mini"
                class="plan-detail-table__qty"
                :disabled="!canEdit || !isRowSelected(row)"
                @focus="rememberQty(row, 'Purchase_Qty')"
                @change="normalizeQty(row, 'Purchase_Qty', '实际申报数量')"
              />
            </template>
          </el-table-column>
          <el-table-column label="月计划量" width="80" align="center">
            <template slot-scope="{ row }">
              {{ calcMonthPlan(row) }}
            </template>
          </el-table-column>
          <el-table-column label="使用周期/天" width="95" align="center">
            <template slot-scope="{ row }">
              {{ calcUseCycle(row) }}
            </template>
          </el-table-column>
          <el-table-column label="平均用量/天" width="95" align="center">
            <template slot-scope="{ row }">
              {{ calcAvgDay(row) }}
            </template>
          </el-table-column>
          <el-table-column label="平均用量/周" width="95" align="center">
            <template slot-scope="{ row }">
              {{ calcAvgWeek(row) }}
            </template>
          </el-table-column>
          <el-table-column label="平均用量/月" width="95" align="center">
            <template slot-scope="{ row }">
              {{ calcAvgMonth(row) }}
            </template>
          </el-table-column>
          <el-table-column
            :label="`${monthLabels.one}用量`"
            min-width="95"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ row.His_Last_Month_Qty }}
            </template>
          </el-table-column>
          <el-table-column
            :label="`${monthLabels.two}用量`"
            min-width="95"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ row.His_Last_Two_Month_Qty }}
            </template>
          </el-table-column>
          <el-table-column
            :label="`${monthLabels.three}用量`"
            min-width="95"
            align="center"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ row.His_Last_Three_Month_Qty }}
            </template>
          </el-table-column>
        </el-table>
        <div v-else-if="hasOrder" class="plan-detail-empty">
          <div class="plan-detail-empty__icon">
            <i class="el-icon-document-add"></i>
          </div>
          <div class="plan-detail-empty__title">当前申报单暂无耗材明细</div>
          <div class="plan-detail-empty__desc">
            可使用上方按钮自定义新增明细，或引用模板、上月申领/消耗
          </div>
        </div>
        <div v-else class="plan-detail-empty">
          <div class="plan-detail-empty__icon">
            <i class="el-icon-document"></i>
          </div>
          <div class="plan-detail-empty__title">请先在上方选择采购计划单</div>
          <div class="plan-detail-empty__desc">
            选择后即可查看、编辑并提交申报耗材明细
          </div>
        </div>
      </div>

      <div class="plan-detail-footer">
        <span class="plan-detail-footer__item">
          审批驳回备注：<b class="plan-detail-footer__reject">{{ rejectMsg }}</b>
        </span>
        <span class="plan-detail-footer__item">
          总金额：<b class="plan-detail-footer__cost">{{ totalCostText }}</b>
        </span>
        <span class="plan-detail-footer__item">
          上月月结金额占比：
          <b class="plan-detail-footer__cost">{{ proportionText }}</b>
        </span>
      </div>
    </div>

    <CustomAddDialog
      :visible.sync="customVisible"
      :plan-number="orderNumber"
      :dept-code="deptCode"
      @added="onDialogAdded"
    />
    <OtherTemplateDialog
      :visible.sync="otherVisible"
      :plan-number="orderNumber"
      :dept-code="deptCode"
      @added="onDialogAdded"
    />
    <HistoryTemplateDialog
      :visible.sync="historyVisible"
      :plan-number="orderNumber"
      :dept-code="deptCode"
      @added="onDialogAdded"
    />
  </section>
</template>

<script>
import {
  searchPurchaseOrderDtl,
  savePurchaseOrderDetails,
  submitPurchaseOrder,
  approvePurchaseOrder,
  deletePurchaseOrderDtlByIds,
  reusePurchaseMonth,
  reuseConsumeMonth
} from '@/api/KSInventory/PlanReport';
import { searchCommonTemplateDetail } from '@/api/KSInventory/PlanTemplate';
import CustomAddDialog from './CustomAddDialog.vue';
import OtherTemplateDialog from './OtherTemplateDialog.vue';
import HistoryTemplateDialog from './HistoryTemplateDialog.vue';
import {
  calcAvgDay,
  calcAvgMonth,
  calcAvgWeek,
  calcMonthPlan,
  calcStockTotal,
  calcUseCycle,
  formatAmount,
  getLastMonth,
  monthLabel,
  planStateLabel,
  toNumber
} from '../utils';

export default {
  name: 'PlanDetailPanel',
  components: {
    CustomAddDialog,
    OtherTemplateDialog,
    HistoryTemplateDialog
  },
  props: {
    deptCode: { type: String, default: '' },
    order: { type: Object, default: null },
    staff: { type: String, default: '' },
    userDeptCodes: { type: Array, default: () => [] }
  },
  data() {
    return {
      loading: false,
      busy: false,
      filters: {
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      },
      rows: [],
      selectedRows: [],
      selectedIdMap: {},
      totalCost: 0,
      proportion: '0',
      rejectMsg: '',
      detailRequestSeq: 0,
      customVisible: false,
      otherVisible: false,
      historyVisible: false
    };
  },
  computed: {
    orderNumber() {
      return (this.order && this.order.Purchase_Order_Number) || '';
    },
    hasOrder() {
      return !!this.orderNumber;
    },
    orderState() {
      return this.order ? this.order.State : '';
    },
    canEdit() {
      return this.hasOrder && String(this.orderState) === '0';
    },
    canApprove() {
      return this.hasOrder && String(this.orderState) === '1';
    },
    monthLabels() {
      const createTime = this.order && this.order.Create_Time;
      return {
        one: monthLabel(createTime, 1),
        two: monthLabel(createTime, 2),
        three: monthLabel(createTime, 3)
      };
    },
    totalCostText() {
      return Number(this.totalCost || 0).toFixed(2);
    },
    proportionText() {
      return `${this.proportion === '' ? '0' : this.proportion}%`;
    },
    relatedDeptCodes() {
      if (this.userDeptCodes && this.userDeptCodes.length) {
        return this.userDeptCodes;
      }
      return this.deptCode ? [this.deptCode] : [];
    }
  },
  watch: {
    orderNumber: {
      immediate: true,
      handler(value) {
        if (!value) {
          this.resetDetail();
          return;
        }
        this.loadDetails();
      }
    }
  },
  methods: {
    planStateLabel,
    formatAmount,
    calcStockTotal,
    calcMonthPlan,
    calcUseCycle,
    calcAvgDay,
    calcAvgWeek,
    calcAvgMonth,
    resetDetail() {
      this.detailRequestSeq += 1;
      this.rows = [];
      this.selectedRows = [];
      this.selectedIdMap = {};
      this.totalCost = 0;
      this.proportion = '0';
      this.rejectMsg = '';
      if (this.$refs.table) {
        this.$refs.table.clearSelection();
      }
    },
    async loadDetails() {
      if (!this.hasOrder) {
        this.resetDetail();
        return;
      }
      const seq = ++this.detailRequestSeq;
      this.loading = true;
      try {
        const res = await searchPurchaseOrderDtl({
          purchaseOrderNumber: this.orderNumber,
          dept: this.deptCode,
          ...this.filters,
          page: 1,
          size: 999999
        });
        if (seq !== this.detailRequestSeq) return;
        this.rows = (res.result || []).map((row) => ({
          ...row,
          Purchase_Qty:
            row.Purchase_Qty == null || row.Purchase_Qty === ''
              ? 0
              : row.Purchase_Qty,
          STOCK_SH_NOW_QTY:
            row.STOCK_SH_NOW_QTY == null || row.STOCK_SH_NOW_QTY === ''
              ? 0
              : row.STOCK_SH_NOW_QTY
        }));
        this.totalCost = toNumber(res.allCost);
        this.proportion =
          res.Proportion == null || res.Proportion === ''
            ? '0'
            : res.Proportion;
        this.rejectMsg = res.msg1 || '';
        this.selectedRows = [];
        this.selectedIdMap = {};
        this.$nextTick(() => {
          if (this.$refs.table) {
            this.$refs.table.clearSelection();
          }
        });
      } catch (error) {
        if (seq !== this.detailRequestSeq) return;
        this.rows = [];
        this.totalCost = 0;
        this.proportion = '0';
        this.rejectMsg = '';
        this.$message.error(error.message || '查询申报明细失败');
      } finally {
        if (seq === this.detailRequestSeq) {
          this.loading = false;
        }
      }
    },
    searchDetails() {
      if (!this.hasOrder) {
        this.$message.warning('请先选择采购计划单号');
        return;
      }
      this.loadDetails();
    },
    onSelectionChange(selection) {
      this.selectedRows = selection || [];
      const map = {};
      this.selectedRows.forEach((row) => {
        map[String(row.Id)] = true;
      });
      this.selectedIdMap = map;
    },
    isRowSelected(row) {
      return !!this.selectedIdMap[String(row.Id)];
    },
    rememberQty(row, field) {
      this.$set(row, `_prev_${field}`, row[field]);
    },
    normalizeQty(row, field, label) {
      const raw = row[field];
      const value = Number(raw);
      if (
        raw === '' ||
        raw == null ||
        !Number.isFinite(value) ||
        value < 0 ||
        !Number.isInteger(value)
      ) {
        this.$message.warning(`${label}不能输入负数或空值`);
        this.$set(row, field, row[`_prev_${field}`] || 0);
        return;
      }
      this.$set(row, field, value);
    },
    openDialog(key) {
      if (!this.ensureCanEdit()) return;
      this[key] = true;
    },
    ensureCanEdit() {
      if (!this.hasOrder) {
        this.$message.warning('请先选择采购计划单号');
        return false;
      }
      if (!this.canEdit) {
        this.$message.warning('当前申报单状态不允许此操作');
        return false;
      }
      return true;
    },
    async onDialogAdded() {
      await this.loadDetails();
      this.$emit('details-changed');
    },
    async useCommonTemplate() {
      if (!this.ensureCanEdit() || this.busy) return;
      this.busy = true;
      try {
        const res = await searchCommonTemplateDetail(
          this.deptCode,
          this.orderNumber
        );
        this.$message.success(res.msg || '引用成功');
        await this.loadDetails();
        this.$emit('details-changed');
      } catch (error) {
        this.$message.error(error.message || '引用常规模板失败');
      } finally {
        this.busy = false;
      }
    },
    async reuseLastMonthPlan() {
      if (!this.ensureCanEdit() || this.busy) return;
      this.busy = true;
      try {
        const last = getLastMonth();
        const res = await reusePurchaseMonth({
          deptCodes: this.relatedDeptCodes,
          purchaseNumber: this.orderNumber,
          year: last.year,
          month: last.month
        });
        this.$message.success(res.msg || '引用成功');
        await this.loadDetails();
        this.$emit('details-changed');
      } catch (error) {
        this.$message.error(error.message || '引用上月申领失败');
      } finally {
        this.busy = false;
      }
    },
    async reuseLastMonthConsume() {
      if (!this.ensureCanEdit() || this.busy) return;
      this.busy = true;
      try {
        const last = getLastMonth();
        const res = await reuseConsumeMonth({
          deptCodes: this.relatedDeptCodes,
          purchaseNumber: this.orderNumber,
          month: `${last.year}-${last.monthPadded}`
        });
        this.$message.success(res.msg || '引用成功');
        await this.loadDetails();
        this.$emit('details-changed');
      } catch (error) {
        this.$message.error(error.message || '引用上月消耗失败');
      } finally {
        this.busy = false;
      }
    },
    buildSavePayload() {
      const payload = [];
      for (const row of this.selectedRows) {
        const qty = Number(row.Purchase_Qty);
        if (!Number.isFinite(qty) || qty <= 0) {
          this.$message.error(
            `保存失败，品种${row.Varietie_Name || ''}的申报数量不能为0`
          );
          return null;
        }
        const stockDef = Number(row.STOCK_DEF_NOW_QTY) || 0;
        const stockSh = Number(row.STOCK_SH_NOW_QTY);
        if (!Number.isFinite(stockSh) || stockSh < 0) {
          this.$message.error(
            `保存失败，品种${row.Varietie_Name || ''}的散货库存数无效`
          );
          return null;
        }
        payload.push({
          Id: row.Id,
          New_Qty: String(qty),
          STOCK_DEF_NOW_QTY: stockDef,
          STOCK_SH_NOW_QTY: stockSh,
          hjkc: calcStockTotal(row),
          yjhl: calcMonthPlan(row),
          syzq: Number(calcUseCycle(row)),
          HIS_LAST_MONTH_QTY: toNumber(row.His_Last_Month_Qty),
          HIS_LAST_TWO_MONTH_QTY: toNumber(row.His_Last_Two_Month_Qty),
          HIS_LAST_THREE_MONTH_QTY: toNumber(row.His_Last_Three_Month_Qty)
        });
      }
      return payload;
    },
    async saveSelected() {
      if (!this.ensureCanEdit() || this.busy) return;
      if (!this.selectedRows.length) {
        this.$message.warning('请至少勾选一行数据');
        return;
      }
      const payload = this.buildSavePayload();
      if (!payload) return;
      try {
        await this.$confirm('确认保存所选数据吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      this.busy = true;
      try {
        const res = await savePurchaseOrderDetails(payload);
        this.$message.success(res.msg || '保存成功');
        await this.loadDetails();
        this.$emit('details-changed');
      } catch (error) {
        this.$message.error(error.message || '保存申报单失败');
      } finally {
        this.busy = false;
      }
    },
    async deleteSelected() {
      if (!this.ensureCanEdit() || this.busy) return;
      if (!this.selectedRows.length) {
        this.$message.warning('请至少勾选一行数据');
        return;
      }
      const ids = this.selectedRows.map((row) => row.Id);
      try {
        await this.$confirm('确认删除所选数据吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      this.busy = true;
      try {
        const res = await deletePurchaseOrderDtlByIds(ids);
        this.$message.success(res.msg || '删除成功');
        await this.loadDetails();
        this.$emit('details-changed');
      } catch (error) {
        this.$message.error(error.message || '删除申报明细失败');
      } finally {
        this.busy = false;
      }
    },
    async submitOrder() {
      if (!this.ensureCanEdit() || this.busy) return;
      try {
        await this.$confirm(
          `确认提交申报单【${this.orderNumber}】吗<br><b style="color:red">总金额：${this.totalCostText}</b>`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true
          }
        );
      } catch (error) {
        return;
      }
      this.busy = true;
      try {
        const res = await submitPurchaseOrder(this.orderNumber, this.staff);
        this.$message.success(res.msg || '提交成功');
        this.$emit('order-state-changed', '1');
      } catch (error) {
        this.$message.error(error.message || '提交申报单失败');
      } finally {
        this.busy = false;
      }
    },
    async approveOrder() {
      if (!this.canApprove || this.busy) return;
      try {
        await this.$confirm(
          `确认审批申报单【${this.orderNumber}】吗<br><b style="color:red">总金额：${this.totalCostText}</b>`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true
          }
        );
      } catch (error) {
        return;
      }
      this.busy = true;
      try {
        const res = await approvePurchaseOrder(this.orderNumber, this.staff);
        this.$message.success(res.msg || '审批成功');
        this.$emit('order-state-changed', '3');
      } catch (error) {
        this.$message.error(error.message || '审批申报单失败');
      } finally {
        this.busy = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
$border: #e6e8eb;
$head-bg: #f5f7fa;

.plan-detail-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: #fff;
  border: 1px solid $border;
  border-radius: 4px;
  box-sizing: border-box;
  overflow: visible;
}

.plan-panel-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  background: $head-bg;
  border-bottom: 1px solid $border;
  border-radius: 4px 4px 0 0;
}

.plan-panel-head__sub {
  min-width: 0;
  max-width: 65%;
  overflow: hidden;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-detail-panel__body {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding: 6px 8px;
  box-sizing: border-box;
}

.plan-detail-search {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-bottom: 6px;
}

.plan-detail-search :deep(.el-input) {
  flex: 1 1 150px;
  min-width: 0;
}

.plan-detail-search :deep(.el-button) {
  flex: none;
}

.plan-detail-actions {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 4px;
  margin-bottom: 6px;
}

.plan-detail-actions :deep(.el-button) {
  padding: 6px 7px;
  margin-left: 0 !important;
}

.plan-detail-table-wrap {
  flex: 1 0 200px;
  height: 0;
  min-height: 200px;
  min-width: 0;
}

.plan-detail-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #fbfdff 0%, #fff 100%);
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-sizing: border-box;
}

.plan-detail-empty__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  margin-bottom: 16px;
  font-size: 34px;
  color: #a8c4e8;
  background: #f0f6fd;
  border-radius: 50%;
}

.plan-detail-empty__title {
  font-size: 15px;
  font-weight: 600;
  color: #606266;
}

.plan-detail-empty__desc {
  margin-top: 8px;
  padding: 0 8px;
  font-size: 12px;
  text-align: center;
  color: #909399;
}

.plan-detail-table :deep(.el-table th .cell) {
  white-space: nowrap;
}

.plan-detail-table__qty {
  width: 80px;
}

.plan-detail-table__qty :deep(.el-input__inner) {
  padding: 0 2px;
  text-align: center;
}

.plan-detail-footer {
  flex: none;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: auto;
  padding-top: 4px;
  font-size: 13px;
  color: #606266;
}

.plan-detail-footer__item {
  min-width: 0;
  overflow-wrap: anywhere;
}

.plan-detail-footer__item b {
  font-weight: 600;
  color: #303133;
}

.plan-detail-footer__reject {
  color: #f56c6c !important;
}

.plan-detail-footer__cost {
  color: #f56c6c !important;
}
</style>
