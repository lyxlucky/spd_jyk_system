<template>
  <el-dialog
    title="引入历史采购申报模板"
    :visible="visible"
    width="1280px"
    top="34px"
    :append-to-body="false"
    :modal-append-to-body="false"
    :close-on-click-modal="false"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="plan-history-dialog">
      <div class="plan-history-dialog__left">
        <div class="plan-history-dialog__filters">
          <div class="plan-history-dialog__select-row">
            <div class="plan-history-dialog__field">
              <label>年份</label>
              <el-select
                v-model="filters.year"
                size="mini"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in yearOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="plan-history-dialog__field">
              <label>季度</label>
              <el-select
                v-model="filters.quarter"
                size="mini"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in quarterOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
            <div class="plan-history-dialog__field">
              <label>月份</label>
              <el-select
                v-model="filters.month"
                size="mini"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in monthOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
            <div class="plan-history-dialog__field">
              <label>状态</label>
              <el-select
                v-model="filters.state"
                size="mini"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in stateOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
          </div>
          <div class="plan-history-dialog__input-row">
            <el-input
              v-model="filters.varietieName"
              size="mini"
              clearable
              placeholder="搜索品种名称"
              @keyup.enter.native="searchOrders"
            />
            <el-input
              v-model="filters.varietieCode"
              size="mini"
              clearable
              placeholder="搜索品种编码"
              @keyup.enter.native="searchOrders"
            />
          </div>
          <div class="plan-history-dialog__input-row">
            <el-input
              v-model="filters.specification"
              size="mini"
              clearable
              placeholder="搜索型号/规格"
              @keyup.enter.native="searchOrders"
            />
            <el-input
              v-model="filters.manEnt"
              size="mini"
              clearable
              placeholder="搜索生产企业"
              @keyup.enter.native="searchOrders"
            />
          </div>
          <div class="plan-history-dialog__actions">
            <el-button
              type="primary"
              size="mini"
              icon="el-icon-search"
              :loading="orderLoading"
              @click="searchOrders"
            >
              查询申领单
            </el-button>
            <el-button size="mini" icon="el-icon-refresh" @click="resetFilters">
              重置查询条件
            </el-button>
          </div>
        </div>

        <el-table
          ref="orderTable"
          v-loading="orderLoading"
          :data="orders"
          size="mini"
          border
          stripe
          highlight-current-row
          height="480"
          class="data-table"
          @row-click="onOrderClick"
        >
          <el-table-column
            prop="Purchase_Order_Number"
            label="采购计划单号"
            min-width="145"
            show-overflow-tooltip
          />
          <el-table-column label="申报类型" width="75" align="center">
            <template slot-scope="{ row }">
              {{ planTypeLabel(row.Type) }}
            </template>
          </el-table-column>
          <el-table-column label="申报状态" width="95" align="center">
            <template slot-scope="{ row }">
              {{ planStateLabel(row.State) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="Purchase_Batch"
            label="申报批次"
            width="75"
            align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="Create_Time"
            label="申报时间"
            min-width="130"
            align="center"
            :formatter="formatDateColumn"
          />
        </el-table>

        <el-pagination
          class="plan-history-dialog__pager"
          background
          small
          layout="total, sizes, prev, pager, next"
          :total="total"
          :current-page="page"
          :page-size="limit"
          :page-sizes="[10, 30, 60, 90, 150, 300]"
          @size-change="onSizeChange"
          @current-change="onPageChange"
        />
      </div>

      <div class="plan-history-dialog__right">
        <div class="plan-history-dialog__right-toolbar">
          <el-input
            v-model="detailFilter.varietieName"
            size="mini"
            clearable
            placeholder="搜索品种名称"
            @keyup.enter.native="searchDetail"
          />
          <el-input
            v-model="detailFilter.varietieCode"
            size="mini"
            clearable
            placeholder="搜索品种编码"
            @keyup.enter.native="searchDetail"
          />
          <el-input
            v-model="detailFilter.specification"
            size="mini"
            clearable
            placeholder="搜索型号/规格"
            @keyup.enter.native="searchDetail"
          />
          <el-input
            v-model="detailFilter.manEnt"
            size="mini"
            clearable
            placeholder="搜索生产企业"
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
        </div>
        <el-table
          ref="detailTable"
          v-loading="detailLoading"
          :data="details"
          size="mini"
          border
          stripe
          height="598"
          class="data-table"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="46" align="center" />
          <el-table-column
            prop="Varietie_Name"
            label="品种名称"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="Specification_Or_Type"
            label="型号/规格"
            min-width="130"
            show-overflow-tooltip
          />
          <el-table-column prop="Unit" label="单位" width="60" align="center" />
          <el-table-column
            prop="Manufacturing_Ent_Name"
            label="生产企业"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column label="消耗价" width="80" align="right">
            <template slot-scope="{ row }">
              {{ formatPrice(row.Supply_Price) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="Purchase_Qty"
            label="模板申报数量"
            width="100"
            align="center"
          />
          <el-table-column label="实际申报数量" width="110" align="center">
            <template slot-scope="{ row }">
              <el-input
                v-model="row._applyQty"
                size="mini"
                class="plan-history-dialog__qty"
                placeholder="0"
              />
            </template>
          </el-table-column>
          <el-table-column
            label="上一个月科室采购计划"
            min-width="200"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ monthPlanText(row, 'Purchase_Last_Month', 'Purchase_Last_Month_Qty', 'His_Last_Month_Qty') }}
            </template>
          </el-table-column>
          <el-table-column
            label="上两个月科室采购计划"
            min-width="200"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ monthPlanText(row, 'Purchase_Last_Two_Month', 'Purchase_Last_Two_Month_Qty', 'His_Last_Two_Month_Qty') }}
            </template>
          </el-table-column>
          <el-table-column
            label="上三个月科室采购计划"
            min-width="200"
            show-overflow-tooltip
          >
            <template slot-scope="{ row }">
              {{ monthPlanText(row, 'Purchase_Last_Three_Month', 'Purchase_Last_Three_Month_Qty', 'His_Last_Three_Month_Qty') }}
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
  searchPurchaseOrderMain,
  searchPurchaseOrderDtl
} from '@/api/KSInventory/PlanReport';
import { keepListDeta } from '@/api/KSInventory/PlanTemplate';
import {
  PLAN_STATE_OPTIONS,
  formatDateTime,
  planStateLabel,
  planTypeLabel
} from '../utils';

const QUARTER_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'Q1', label: 'Q1' },
  { value: 'Q2', label: 'Q2' },
  { value: 'Q3', label: 'Q3' },
  { value: 'Q4', label: 'Q4' }
];

export default {
  name: 'HistoryTemplateDialog',
  props: {
    visible: { type: Boolean, default: false },
    planNumber: { type: String, default: '' },
    deptCode: { type: String, default: '' }
  },
  data() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const years = [];
    for (let year = currentYear; year >= 1970; year -= 1) {
      years.push(String(year));
    }
    const months = [{ value: '', label: '全部' }];
    for (let month = 1; month <= 12; month += 1) {
      months.push({ value: String(month), label: String(month) });
    }
    return {
      yearOptions: years,
      quarterOptions: QUARTER_OPTIONS,
      monthOptions: months,
      stateOptions: PLAN_STATE_OPTIONS,
      filters: {
        year: String(currentYear),
        quarter: '',
        month: '',
        state: '',
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      },
      detailFilter: {
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      },
      orders: [],
      details: [],
      total: 0,
      page: 1,
      limit: 10,
      selectedOrder: null,
      selection: [],
      orderLoading: false,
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
      const now = new Date();
      const currentYear = now.getFullYear();
      this.filters = {
        year: String(currentYear),
        quarter: '',
        month: '',
        state: '',
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      };
      this.detailFilter = {
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      };
      this.selectedOrder = null;
      this.details = [];
      this.selection = [];
      this.page = 1;
      this.limit = 10;
      this.loadOrders();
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
    planStateLabel,
    planTypeLabel,
    monthPlanText(row, monthKey, planQtyKey, consumeQtyKey) {
      return `月份：${row[monthKey] || ''}，计划数量：${
        row[planQtyKey] || 0
      }，实际消耗数量：${row[consumeQtyKey] || 0}`;
    },
    buildOrderParams() {
      return {
        deptCode: this.deptCode,
        ...this.filters
      };
    },
    async loadOrders() {
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      this.orderLoading = true;
      try {
        const res = await searchPurchaseOrderMain({
          ...this.buildOrderParams(),
          page: this.page,
          limit: this.limit
        });
        this.orders = Array.isArray(res.result) ? res.result : [];
        this.total = Number(res.total) || 0;
      } catch (error) {
        this.orders = [];
        this.total = 0;
        this.$message.error(error.message || '查询历史申报单失败');
      } finally {
        this.orderLoading = false;
      }
    },
    searchOrders() {
      this.page = 1;
      this.selectedOrder = null;
      this.details = [];
      this.selection = [];
      if (this.$refs.orderTable) {
        this.$refs.orderTable.setCurrentRow(null);
      }
      this.loadOrders();
    },
    resetFilters() {
      this.filters.varietieName = '';
      this.filters.varietieCode = '';
      this.filters.specification = '';
      this.filters.manEnt = '';
    },
    onPageChange(page) {
      this.page = page;
      this.loadOrders();
    },
    onSizeChange(size) {
      this.limit = size;
      this.page = 1;
      this.loadOrders();
    },
    onOrderClick(row) {
      if (!row) return;
      this.selectedOrder = row;
      this.loadDetail();
    },
    async loadDetail() {
      if (!this.selectedOrder) {
        this.details = [];
        return;
      }
      this.detailLoading = true;
      try {
        const res = await searchPurchaseOrderDtl({
          purchaseOrderNumber: this.selectedOrder.Purchase_Order_Number,
          dept: this.deptCode,
          ...this.detailFilter,
          page: 1,
          size: 999999
        });
        this.details = (res.result || []).map((row) => ({
          ...row,
          _applyQty:
            row.Purchase_Qty == null || row.Purchase_Qty === ''
              ? 0
              : row.Purchase_Qty
        }));
        this.selectAllDetails();
      } catch (error) {
        this.details = [];
        this.$message.error(error.message || '查询历史申报单明细失败');
      } finally {
        this.detailLoading = false;
      }
    },
    searchDetail() {
      if (!this.selectedOrder) {
        this.$message.warning('请先选择一个采购申报单');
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
      if (!this.selection.length) {
        this.$message.warning('请至少选中一条数据');
        return;
      }
      if (!this.planNumber) {
        this.$message.warning('请先选择采购计划单号');
        return;
      }
      for (const row of this.selection) {
        const qty = Number(row._applyQty);
        if (!Number.isFinite(qty) || qty < 0) {
          this.$message.warning('申报数量不能输入负数或空值');
          return;
        }
      }
      const payload = this.selection.map((row) => ({
        ENABLE: '1',
        PLAN_NUMBER: this.planNumber,
        VARIETIE_CODE: row.Varietie_Code || '',
        VARIETIE_NAME: row.Varietie_Name || '',
        SPECIFICATION_OR_TYPE: row.Specification_Or_Type || '',
        UNIT: row.Unit || '',
        MANUFACTURING_ENT_NAME: row.Manufacturing_Ent_Name || '',
        APPLY_QTY: Number(row._applyQty) || 0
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
.plan-history-dialog {
  display: flex;
  gap: 8px;
}

.plan-history-dialog__left {
  width: 500px;
  flex: none;
  min-width: 0;
}

.plan-history-dialog__right {
  flex: 1;
  min-width: 0;
}

.plan-history-dialog__filters {
  margin-bottom: 6px;
}

.plan-history-dialog__select-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: 4px;
}

.plan-history-dialog__field {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 2px;
}

.plan-history-dialog__field label {
  flex: none;
  font-size: 12px;
  color: #606266;
  white-space: nowrap;
}

.plan-history-dialog__field :deep(.el-select) {
  flex: 1;
  min-width: 0;
}

.plan-history-dialog__input-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: 4px;
}

.plan-history-dialog__actions {
  display: flex;
  gap: 4px;
}

.plan-history-dialog__actions :deep(.el-button) {
  padding: 6px 7px;
  margin-left: 0 !important;
}

.plan-history-dialog__pager {
  margin-top: 6px;
  text-align: right;
}

.plan-history-dialog__right-toolbar {
  display: flex;
  gap: 4px;
  margin-bottom: 6px;
}

.plan-history-dialog__right-toolbar :deep(.el-input) {
  flex: 1;
  min-width: 0;
}

.plan-history-dialog__right-toolbar :deep(.el-button) {
  flex: none;
  padding: 6px 8px;
}

.plan-history-dialog__qty {
  width: 90px;
}
</style>
