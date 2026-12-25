<template>
  <section class="plan-history-panel">
    <header class="plan-panel-head">
      <span>历史采购申报单列表</span>
    </header>

    <div class="plan-history-panel__body">
      <div class="plan-history-filters">
        <div class="plan-filter-row plan-filter-row--four">
          <div class="plan-filter-field">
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
          <div class="plan-filter-field">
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
          <div class="plan-filter-field">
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
          <div class="plan-filter-field">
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

        <div class="plan-filter-row plan-filter-row--search">
          <el-input
            v-model="filters.varietieName"
            size="mini"
            clearable
            placeholder="搜索品种名称"
            @keyup.enter.native="search"
          />
          <el-input
            v-model="filters.varietieCode"
            size="mini"
            clearable
            placeholder="搜索品种编码"
            @keyup.enter.native="search"
          />
          <el-input
            v-model="filters.manEnt"
            size="mini"
            clearable
            placeholder="搜索生产企业"
            @keyup.enter.native="search"
          />
          <el-input
            v-model="filters.specification"
            size="mini"
            clearable
            placeholder="搜索型号/规格"
            @keyup.enter.native="search"
          />
        </div>

        <div class="plan-history-actions">
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-search"
            :loading="loading"
            :disabled="!deptCode"
            @click="search"
          >
            查询申领单
          </el-button>
          <el-button
            size="mini"
            icon="el-icon-refresh"
            :disabled="!deptCode"
            @click="resetFilters"
          >
            重置查询条件
          </el-button>
          <el-button
            type="danger"
            plain
            size="mini"
            icon="el-icon-delete"
            :disabled="!canDelete"
            @click="removeOrder"
          >
            删除
          </el-button>
          <el-button
            size="mini"
            icon="el-icon-refresh-left"
            :disabled="!canWithdraw"
            @click="withdrawOrder"
          >
            撤回
          </el-button>
        </div>
      </div>

      <div class="plan-history-table">
        <ele-pro-table
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          highlight-current-row
          :toolbar="false"
          :header-overflow-hidden="false"
          :row-click-checked="false"
          :init-load="false"
          :need-page="true"
          height="100%"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="5"
          layout="total, sizes, prev, pager, next"
          :columns="columns"
          :datasource="datasource"
          :loading="loading"
          empty-text="暂无历史申报单"
          cache-key="PlanReportHistoryTable"
          @done="onDone"
          @current-change="onCurrentChange"
        >
          <template v-slot:Type="{ row }">
            <el-tag
              size="mini"
              :type="planTypeTagType(row.Type)"
              effect="plain"
            >
              {{ planTypeLabel(row.Type) }}
            </el-tag>
          </template>
          <template v-slot:State="{ row }">
            <el-tag size="mini" :type="planStateTagType(row.State)">
              {{ planStateLabel(row.State) }}
            </el-tag>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </section>
</template>

<script>
import {
  searchPurchaseOrderMain,
  deletePurchaseOrder,
  withdrawPurchaseOrder
} from '@/api/KSInventory/PlanReport';
import {
  PLAN_STATE_OPTIONS,
  formatDateTime,
  planStateLabel,
  planStateTagType,
  planTypeLabel,
  planTypeTagType
} from '../utils';

const QUARTER_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'Q1', label: 'Q1' },
  { value: 'Q2', label: 'Q2' },
  { value: 'Q3', label: 'Q3' },
  { value: 'Q4', label: 'Q4' }
];

export default {
  name: 'PlanHistoryPanel',
  props: {
    deptCode: { type: String, default: '' },
    staff: { type: String, default: '' }
  },
  data() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const defaultYear = now.getMonth() + 1 === 12 ? currentYear + 1 : currentYear;
    const years = [];
    for (let year = currentYear + 1; year >= 2010; year -= 1) {
      years.push(String(year));
    }
    const months = [{ value: '', label: '全部' }];
    for (let month = 1; month <= 12; month += 1) {
      months.push({ value: String(month), label: String(month) });
    }
    return {
      loading: false,
      pageSize: 10,
      pageSizes: [10, 30, 60, 90, 150, 300],
      preserveId: null,
      preserving: false,
      current: null,
      yearOptions: years,
      quarterOptions: QUARTER_OPTIONS,
      monthOptions: months,
      stateOptions: PLAN_STATE_OPTIONS,
      filters: {
        year: String(defaultYear),
        quarter: '',
        month: '',
        state: '',
        varietieName: '',
        varietieCode: '',
        specification: '',
        manEnt: ''
      },
      columns: [
        {
          prop: 'Purchase_Order_Number',
          label: '采购计划单号',
          minWidth: 96,
          showOverflowTooltip: true
        },
        {
          prop: 'Type',
          label: '申报类型',
          width: 70,
          align: 'center',
          slot: 'Type'
        },
        {
          prop: 'State',
          label: '申报状态',
          width: 100,
          align: 'center',
          slot: 'State'
        },
        {
          prop: 'Purchase_Batch',
          label: '申报批次',
          width: 70,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'Create_Time',
          label: '申报时间',
          minWidth: 130,
          align: 'center',
          showOverflowTooltip: true,
          formatter: (row, column, value) => formatDateTime(value)
        }
      ]
    };
  },
  computed: {
    canDelete() {
      return (
        !!this.current &&
        ['0', '1', '2'].includes(String(this.current.State))
      );
    },
    canWithdraw() {
      return (
        !!this.current &&
        ['1', '2', '3'].includes(String(this.current.State))
      );
    }
  },
  watch: {
    deptCode: {
      immediate: true,
      handler(value) {
        if (!value) {
          this.current = null;
          this.$emit('select', null);
          return;
        }
        this.$nextTick(() => {
          this.reloadAfterCreate();
        });
      }
    }
  },
  methods: {
    planStateLabel,
    planStateTagType,
    planTypeLabel,
    planTypeTagType,
    formatDateTime,
    buildWhere() {
      return {
        ...this.filters,
        type: ''
      };
    },
    async datasource({ page, limit, where }) {
      this.loading = true;
      try {
        const params = {
          ...this.filters,
          ...(where || {}),
          deptCode: this.deptCode,
          page,
          limit
        };
        const res = await searchPurchaseOrderMain(params);
        return {
          count: Number(res.total) || 0,
          list: Array.isArray(res.result) ? res.result : []
        };
      } finally {
        this.loading = false;
      }
    },
    reloadAfterCreate() {
      if (!this.$refs.table || !this.deptCode) return;
      this.preserveId = null;
      this.preserving = false;
      this.current = null;
      if (this.$refs.table && this.$refs.table.setCurrentRow) {
        this.$refs.table.setCurrentRow(null);
      }
      this.$emit('select', null);
      this.$refs.table.reload({
        page: 1,
        where: this.buildWhere()
      });
    },
    search() {
      if (!this.deptCode) return;
      this.reloadAfterCreate();
    },
    resetFilters() {
      this.filters.varietieName = '';
      this.filters.varietieCode = '';
      this.filters.manEnt = '';
      this.filters.specification = '';
    },
    refreshPreserveCurrent() {
      if (!this.$refs.table || !this.current) return;
      this.preserveId = this.current.Id;
      this.preserving = true;
      this.$refs.table.reload({
        where: this.buildWhere()
      });
    },
    onDone(result) {
      if (!this.preserving) return;
      const rows = (result && result.data) || [];
      const target = rows.find(
        (row) => String(row.Id) === String(this.preserveId)
      );
      this.preserveId = null;
      if (!target) {
        this.preserving = false;
        this.current = null;
        this.$emit('select', null);
        return;
      }
      this.$nextTick(() => {
        if (this.$refs.table && this.$refs.table.setCurrentRow) {
          this.$refs.table.setCurrentRow(target);
        }
        this.$nextTick(() => {
          this.preserving = false;
        });
      });
    },
    onCurrentChange(row) {
      // 刷新当前单时，表格重设数据可能短暂把当前行清空，忽略这次空事件
      if (this.preserving && !row) return;
      const previous = this.current;
      this.current = row || null;
      if (previous === this.current) return;
      this.$emit('select', row || null);
    },
    async removeOrder() {
      if (!this.current || !this.canDelete) return;
      const orderNumber = this.current.Purchase_Order_Number;
      try {
        await this.$confirm(
          `确认删除计划单【${orderNumber}】吗？`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );
      } catch (error) {
        return;
      }
      try {
        const res = await deletePurchaseOrder(orderNumber);
        this.$message.success(res.msg || '删除成功');
        this.reloadAfterCreate();
      } catch (error) {
        this.$message.error(error.message || '删除申报单失败');
      }
    },
    async withdrawOrder() {
      if (!this.current || !this.canWithdraw) return;
      const orderNumber = this.current.Purchase_Order_Number;
      try {
        await this.$confirm(
          `确认撤回计划单【${orderNumber}】吗？`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );
      } catch (error) {
        return;
      }
      try {
        const res = await withdrawPurchaseOrder(orderNumber, this.staff);
        this.$message.success(res.msg || '撤回成功');
        this.reloadAfterCreate();
      } catch (error) {
        this.$message.error(error.message || '撤回申报单失败');
      }
    }
  }
};
</script>

<style scoped lang="scss">
$border: #e6e8eb;
$head-bg: #f5f7fa;

.plan-history-panel {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  background: #fff;
  border: 1px solid $border;
  border-radius: 4px;
  overflow: visible;
  box-sizing: border-box;
}

.plan-panel-head {
  flex: none;
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  background: $head-bg;
  border-bottom: 1px solid $border;
  border-radius: 4px 4px 0 0;
}

.plan-history-panel__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding: 6px 8px 4px;
  box-sizing: border-box;
}

.plan-history-filters {
  flex: none;
  margin-bottom: 4px;
}

.plan-filter-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 125px), 1fr));
  gap: 5px;
  margin-bottom: 4px;
}

.plan-filter-row--four {
  gap: 4px;
}

.plan-filter-row--search :deep(.el-input) {
  min-width: 0;
}

.plan-filter-field {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 2px;
}

.plan-filter-field label {
  flex: none;
  font-size: 12px;
  color: #606266;
  white-space: nowrap;
}

.plan-filter-field :deep(.el-select) {
  flex: 1;
  min-width: 0;
}

.plan-history-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-bottom: 2px;
}

.plan-history-actions :deep(.el-button) {
  padding: 6px 6px;
  margin-left: 0 !important;
}

.plan-history-table {
  flex: 1 1 0;
  height: 0;
  min-height: 180px;
  min-width: 0;
}

.plan-history-table :deep(.ele-pro-table) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.plan-history-table :deep(.el-table) {
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
}

.plan-history-table :deep(.el-table th .cell) {
  white-space: nowrap;
}

.plan-history-table :deep(.el-pagination) {
  flex: none;
  max-width: 100%;
  margin-top: 4px;
  overflow-x: auto;
  white-space: nowrap;
  box-sizing: border-box;
}

.plan-history-table :deep(.el-pagination > *) {
  margin-top: 0 !important;
}
</style>
