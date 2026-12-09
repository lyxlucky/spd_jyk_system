<template>
  <div class="ele-body spd-page ks-dept-plan-science-page">
    <div class="ks-dept-plan-layout">
      <section class="ks-dept-plan-pane ks-dept-plan-pane--top">
        <div class="ks-dept-plan-pane__body">
          <KSDepartmentalPlantable
            ref="table1"
            @getCurrent="getCurrent"
            @reload="handleTable1Reload"
            :IsReload="IsReloadTag"
          />
        </div>
      </section>
      <section class="ks-dept-plan-pane ks-dept-plan-pane--bottom">
        <div class="ks-dept-plan-pane__body">
          <KSDepartmentalPlanDetailstable2
            ref="table2"
            :KSDepartmentalPlanData="KSDepartmentalPlanData"
            @clickReload="clickReload"
            @clickReload2="clickReload2"
            v-if="isActive"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import KSDepartmentalPlantable from './components/KSDepartmentalPlan-table1.vue';
import KSDepartmentalPlanDetailstable2 from './components/KSDepartmentalPlanDetails-table2';

export default {
  name: 'KSDepartmentalPlanScience',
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
      IsReloadTag: false
    };
  },
  methods: {
    getCurrent(data) {
      this.KSDepartmentalPlanData = data;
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
    },
    handleTable1Reload() {
      this.$nextTick(() => {
        if (this.$refs.table2 && this.KSDepartmentalPlanData && this.KSDepartmentalPlanData.PlanNum) {
          this.$refs.table2.reload({
            PlanNum: this.KSDepartmentalPlanData.PlanNum
          });
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.ks-dept-plan-science-page {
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

.ks-dept-plan-pane--top {
  flex: none;
}

.ks-dept-plan-pane--bottom {
  flex: 1 1 0;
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

.ks-dept-plan-science-page ::v-deep .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.ks-dept-plan-science-page ::v-deep .spd-panel--search {
  border-bottom: 1px solid $line;
}

.ks-dept-plan-science-page ::v-deep .spd-panel__head {
  padding: 4px 10px;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.ks-dept-plan-science-page ::v-deep .spd-panel__head-meta {
  font-weight: 700;
}

.ks-dept-plan-science-page ::v-deep .spd-panel__body {
  padding: 4px 8px 2px;
}

.ks-dept-plan-pane--top ::v-deep .ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 4px 8px;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
}

.ks-dept-plan-pane--top ::v-deep .ele-form-search .el-form-item {
  flex-shrink: 0;
  margin: 0;
}

.ks-dept-plan-science-page ::v-deep .el-button--mini {
  padding: 5px 8px;
}

.ks-dept-plan-science-page ::v-deep .el-table th.el-table__cell,
.ks-dept-plan-science-page ::v-deep .el-table td.el-table__cell {
  padding: 1px 0;
}

.ks-dept-plan-science-page ::v-deep .el-table th .cell,
.ks-dept-plan-science-page ::v-deep .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.ks-dept-plan-science-page ::v-deep .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.ks-dept-plan-science-page ::v-deep .ele-pro-table .el-pagination {
  margin: 0;
  padding: 0 4px;
  font-size: 11px;
  font-weight: normal;
  line-height: 18px;
  white-space: nowrap;
  height: 18px;
  min-height: 18px;
  overflow: hidden;
}

.ks-dept-plan-science-page ::v-deep .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.ks-dept-plan-science-page ::v-deep .el-pagination button,
.ks-dept-plan-science-page ::v-deep .el-pagination span:not([class*='suffix']),
.ks-dept-plan-science-page ::v-deep .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-science-page ::v-deep .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-science-page ::v-deep .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.ks-dept-plan-science-page ::v-deep .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-dept-plan-science-page ::v-deep .el-pagination .el-pagination__sizes,
.ks-dept-plan-science-page ::v-deep .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.ks-dept-plan-science-page ::v-deep .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}

.ks-dept-plan-science-page ::v-deep .ele-pro-table .el-table,
.ks-dept-plan-science-page ::v-deep .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
