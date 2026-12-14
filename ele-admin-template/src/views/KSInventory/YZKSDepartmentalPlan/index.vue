<template>
  <div class="ele-body spd-page ks-dept-plan-page">
    <div class="ks-dept-plan-layout">
      <section class="ks-dept-plan-pane ks-dept-plan-pane--top">
        <div class="ks-dept-plan-pane__body">
          <KSDepartmentalPlantable
            ref="table1"
            :IsReload="IsReloadTag"
            @getCurrent="getCurrent"
          />
        </div>
      </section>
      <section class="ks-dept-plan-pane ks-dept-plan-pane--bottom">
        <div class="ks-dept-plan-pane__body">
          <KSDepartmentalPlanDetailstable2
            v-if="isActive"
            :KSDepartmentalPlanData="KSDepartmentalPlanData"
            @clickReload="clickReload"
            @clickReload2="clickReload2"
          />
        </div>
      </section>
    </div>
    <el-dialog
      class="ks-dept-plan-front-dialog"
      title="科室目录合同到期提醒"
      :visible.sync="contractExpiryVisible"
      width="90%"
      append-to-body
      :close-on-click-modal="false"
      @opened="liftFrontDialog"
    >
      <el-alert
        :title="`当前科室目录有 ${contractExpiryTotal} 条品种合同已过期（红底）或将在未来两个月内到期（黄底），请及时处理。`"
        type="warning"
        show-icon
        :closable="false"
      />
      <el-table
        v-loading="contractExpiryLoading"
        :data="contractExpiryRows"
        :cell-style="contractExpiryCellStyle"
        border
        max-height="420"
      >
        <el-table-column type="index" :index="contractExpiryIndex" label="序号" width="60" align="center" />
        <el-table-column label="到期状态" width="100" align="center">
          <template slot-scope="{ row }">
            {{ row.Expiry_Status === 'expired' ? '已过期' : '即将到期' }}
          </template>
        </el-table-column>
        <el-table-column prop="Varietie_Code_New" label="品种编码" min-width="120" />
        <el-table-column prop="Varietie_Name" label="品种名称" min-width="192" show-overflow-tooltip />
        <el-table-column prop="Specification_Or_Type" label="规格型号" min-width="160" show-overflow-tooltip />
        <el-table-column label="合同编号" min-width="140" show-overflow-tooltip>
          <template slot-scope="{ row }">
            {{ row.Hosp_Contract_Code || row.Contract_Code }}
          </template>
        </el-table-column>
        <el-table-column prop="Contract_Name" label="合同名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="Supplier_Name" label="供应商" min-width="208" show-overflow-tooltip />
        <el-table-column prop="Contract_End_Time" label="主合同到期日期" width="140" align="center" />
      </el-table>
      <el-pagination
        class="ele-pagination-circle"
        :current-page="contractExpiryPage"
        :page-size="contractExpiryPageSize"
        :page-sizes="[50, 100, 200]"
        :total="contractExpiryTotal"
        :disabled="contractExpiryLoading"
        background
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleContractExpirySizeChange"
        @current-change="handleContractExpiryPageChange"
      />
      <span slot="footer">
        <el-button type="primary" @click="contractExpiryVisible = false">我知道了</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import KSDepartmentalPlantable from '../KSDepartmentalPlan/components/KSDepartmentalPlan-table1.vue';
import KSDepartmentalPlanDetailstable2 from './components/KSDepartmentalPlanDetails-table2.vue';
import { getDeptContractExpiryReminders } from '@/api/KSInventory/KSDepartmentalPlan';
import liftFrontDialog from '../KSDepartmentalPlan/liftFrontDialog';

export default {
  name: 'YZKSDepartmentalPlan',
  mixins: [liftFrontDialog],
  components: {
    KSDepartmentalPlantable,
    KSDepartmentalPlanDetailstable2
  },
  provide() {
    return {
      reload: this.reload
    };
  },
  data() {
    return {
      KSDepartmentalPlanData: {},
      isActive: true,
      IsReloadTag: false,
      contractExpiryVisible: false,
      contractExpiryRows: [],
      contractExpiryTotal: 0,
      contractExpiryLoading: false,
      contractExpiryPage: 1,
      contractExpiryPageSize: 50,
      contractExpiryPageActive: false,
      contractExpiryRequestId: 0
    };
  },
  computed: {
    currentDeptTwoCode() {
      const info = this.$store.state.user.info;
      return (info && info.DeptNow && info.DeptNow.Dept_Two_Code) || '';
    }
  },
  mounted() {
    this.contractExpiryPageActive = true;
    this.loadContractExpiryReminders();
  },
  activated() {
    if (!this.contractExpiryPageActive) {
      this.contractExpiryPageActive = true;
      this.loadContractExpiryReminders();
    }
  },
  deactivated() {
    this.contractExpiryPageActive = false;
    this.contractExpiryRequestId++;
    this.contractExpiryVisible = false;
    this.contractExpiryLoading = false;
  },
  beforeDestroy() {
    this.contractExpiryPageActive = false;
    this.contractExpiryRequestId++;
    this.contractExpiryVisible = false;
    this.contractExpiryLoading = false;
  },
  methods: {
    contractExpiryIndex(index) {
      return (this.contractExpiryPage - 1) * this.contractExpiryPageSize + index + 1;
    },
    handleContractExpirySizeChange(size) {
      if (size === this.contractExpiryPageSize) {
        return;
      }
      this.contractExpiryPageSize = size;
      this.contractExpiryPage = 1;
      return this.loadContractExpiryReminders(false);
    },
    handleContractExpiryPageChange(page) {
      if (page === this.contractExpiryPage) {
        return;
      }
      this.contractExpiryPage = page;
      return this.loadContractExpiryReminders(false);
    },
    contractExpiryCellStyle({ row }) {
      if (row.Expiry_Status === 'expired') {
        return { backgroundColor: '#fde2e2' };
      }
      if (row.Expiry_Status === 'expiring') {
        return { backgroundColor: '#fff3cd' };
      }
      return {};
    },
    async loadContractExpiryReminders(resetPage = true) {
      const requestId = ++this.contractExpiryRequestId;
      const deptTwoCode = this.currentDeptTwoCode;
      this.contractExpiryRows = [];
      if (resetPage) {
        this.contractExpiryVisible = false;
        this.contractExpiryTotal = 0;
        this.contractExpiryPage = 1;
      }
      if (!this.contractExpiryPageActive || !deptTwoCode) {
        this.contractExpiryLoading = false;
        return;
      }
      this.contractExpiryLoading = true;
      try {
        const data = await getDeptContractExpiryReminders(
          deptTwoCode,
          this.contractExpiryPage,
          this.contractExpiryPageSize
        );
        if (
          requestId !== this.contractExpiryRequestId ||
          !this.contractExpiryPageActive ||
          deptTwoCode !== this.currentDeptTwoCode
        ) {
          return;
        }
        this.contractExpiryRows = data.result || [];
        this.contractExpiryTotal = Number(data.total) || 0;
        const lastPage = Math.max(1, Math.ceil(this.contractExpiryTotal / this.contractExpiryPageSize));
        if (this.contractExpiryTotal > 0 && this.contractExpiryPage > lastPage) {
          this.contractExpiryPage = lastPage;
          return this.loadContractExpiryReminders(false);
        }
        if (resetPage || this.contractExpiryTotal === 0) {
          this.contractExpiryVisible = this.contractExpiryTotal > 0;
        }
      } catch (error) {
        if (
          requestId === this.contractExpiryRequestId &&
          this.contractExpiryPageActive &&
          deptTwoCode === this.currentDeptTwoCode
        ) {
          this.$message.warning('获取科室目录合同到期提醒失败，请稍后重新进入页面重试');
        }
      } finally {
        if (requestId === this.contractExpiryRequestId) {
          this.contractExpiryLoading = false;
        }
      }
    },
    getCurrent(data) {
      this.KSDepartmentalPlanData = data || {};
    },
    reload() {
      this.isActive = false;
      this.$nextTick(() => {
        this.isActive = true;
      });
    },
    clickReload(data) {
      this.IsReloadTag = data;
    },
    clickReload2() {
      this.$refs.table1.reload2();
    }
  },
  watch: {
    currentDeptTwoCode() {
      if (this.contractExpiryPageActive) {
        this.loadContractExpiryReminders();
      }
    },
    IsReload() {}
  }
};
</script>

<style>
.ks-dept-plan-page .el-button--text {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.el-dialog__wrapper.ks-dept-plan-front-dialog {
  z-index: 4100;
}
</style>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.ks-dept-plan-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0 !important;
  gap: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  overflow: hidden;
  box-sizing: border-box;
  background: #fff;
  color: $title;
}

.ks-dept-plan-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.ks-dept-plan-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

/* 上区含查询栏：过小比例会在低分辨率下把主表体压没 */
.ks-dept-plan-pane--top {
  flex: 0 0 40%;
  max-height: 44%;
}

.ks-dept-plan-pane--bottom {
  flex: 1 1 60%;
  min-height: 0;
  border-top: none;
}

.ks-dept-plan-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ks-dept-plan-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.ks-dept-plan-page >>> .spd-panel--search {
  border-bottom: 1px solid $line;
}

.ks-dept-plan-page >>> .spd-panel__head {
  padding: 4px 10px;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.ks-dept-plan-page >>> .spd-panel__body {
  padding: 4px 8px 2px;
}

/* 仅主表查询保持单行；明细筛选/功能由 table2 自行分行 */
.ks-dept-plan-pane--top >>> .ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  margin: 0;
}

.ks-dept-plan-pane--top >>> .ele-form-search .el-form-item {
  flex-shrink: 0;
  margin: 0 6px 0 0;
}

.ks-dept-plan-pane--top >>> .ele-form-actions.el-form-item {
  display: inline-flex !important;
  width: auto !important;
  max-width: none !important;
  margin-right: 0 !important;
}

.ks-dept-plan-pane--top >>> .ele-form-actions .el-form-item__content {
  display: inline-flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  gap: 4px;
  width: auto !important;
  max-width: none !important;
}

.ks-dept-plan-page >>> .el-button--mini {
  padding: 5px 8px;
}

.ks-dept-plan-page >>> .el-table th.el-table__cell,
.ks-dept-plan-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.ks-dept-plan-page >>> .el-table th .cell,
.ks-dept-plan-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.ks-dept-plan-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.ks-dept-plan-page >>> .ele-pro-table .el-pagination {
  position: relative;
  z-index: 2;
  margin: 0;
  padding: 0 4px;
  font-size: 11px;
  font-weight: normal;
  line-height: 18px;
  white-space: nowrap;
  height: 18px;
  min-height: 18px;
  overflow: visible;
}

/* 非全屏时清掉 ele-pro-table 常驻的 fullZIndex 内联层级，避免盖住布局抽屉 */
.ks-dept-plan-page >>> .ele-pro-table:not(.ele-pro-table-fullscreen) {
  z-index: auto !important;
}

.ks-dept-plan-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.ks-dept-plan-page >>> .el-pagination button,
.ks-dept-plan-page >>> .el-pagination span:not([class*='suffix']),
.ks-dept-plan-page >>> .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-page >>> .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-page >>> .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.ks-dept-plan-page >>> .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-page >>> .el-pagination .el-pagination__sizes,
.ks-dept-plan-page >>> .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.ks-dept-plan-page >>> .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}

/* 列宽按 columns 配置走，窄屏横向滚动，不要强行 100% 挤扁单元格 */
.ks-dept-plan-page >>> .ele-pro-table .el-table,
.ks-dept-plan-page >>> .data-table .el-table {
  width: 100%;
}
</style>
