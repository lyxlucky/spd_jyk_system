<template>
  <div class="ele-body spd-page dept-plan-declaration-page">
    <div class="dept-plan-layout">
      <!-- 上行：申报主表 -->
      <section class="dept-plan-pane dept-plan-pane--top">
        <header class="dept-plan-pane__head">
          <span class="dept-plan-pane__title">科室计划申报</span>
          <DeptPlanDeclarationTopTableSearch
            ref="topSearch"
            class="dept-plan-pane__tools"
            :selection="TopTableSelections"
            @search="onTopSearch"
            @submitDeptPlanForm="onSubmitDeptPlanForm"
            @deleteItem="onDeleteTopItems"
            @submitItem="onSubmitTopItems"
          />
        </header>
        <div class="dept-plan-pane__body">
          <DeptPlanDeclarationTopTable
            ref="topTable"
            :hide-search="true"
            :IsReload="IsReloadTag"
            @getCurrent="getCurrent"
            @TopTableSelection="TopTableSelection"
            @createSuccess="onCreateSuccess"
          />
        </div>
      </section>

      <!-- 下行：明细（列更多，通栏） -->
      <section class="dept-plan-pane dept-plan-pane--bottom">
        <header class="dept-plan-pane__head">
          <span class="dept-plan-pane__title">科室计划明细</span>
          <DeptPlanDeclarationBottomTableSearch
            v-if="isActive"
            class="dept-plan-pane__tools"
            :DeptPlanDeclarationTopTableCurrent="DeptPlanDeclarationTopTableCurrent"
            :selection="bottomSelection"
            :current="bottomCurrent"
            :datasourceList="bottomDatasourceList"
            :TopTableSelection="TopTableSelections"
            @search="onBottomSearch"
            @uploadSuccess="onBottomUploadSuccess"
            @ClickReload="ClickReload"
            @showEditReoad="onBottomShowEditReload"
            @exportData="onBottomExport"
            @exportPrintSheet="onBottomExportPrint"
            @deleteBottomTableItems="onBottomDelete"
            @excelBottomTable="onBottomExcel"
            @addPlanItemDone="onBottomAddDone"
          />
        </header>
        <div class="dept-plan-pane__body">
          <DeptPlanDeclarationBottomTable
            ref="bottomTable"
            v-if="isActive"
            :hide-search="true"
            :TopTableSelection="TopTableSelections"
            :DeptPlanDeclarationTopTableCurrent="DeptPlanDeclarationTopTableCurrent"
            @clickReload="clickReload"
            @syncToolbarState="onBottomSyncState"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import DeptPlanDeclarationTopTable from './components/DeptPlanDeclarationTopTable';
import DeptPlanDeclarationTopTableSearch from './components/DeptPlanDeclarationTopTableSearch.vue';
import DeptPlanDeclarationBottomTable from './components/DeptPlanDeclarationBottomTable';
import DeptPlanDeclarationBottomTableSearch from './components/DeptPlanDeclarationBottomTableSearch.vue';

export default {
  name: 'DeptPlanDeclarationTable',
  components: {
    DeptPlanDeclarationTopTable,
    DeptPlanDeclarationTopTableSearch,
    DeptPlanDeclarationBottomTable,
    DeptPlanDeclarationBottomTableSearch
  },
  provide() {
    return {
      reload: this.reload
    };
  },
  data() {
    return {
      DeptPlanDeclarationTopTableCurrent: {},
      isActive: true,
      IsReloadTag: false,
      TopTableSelections: [],
      bottomSelection: [],
      bottomCurrent: null,
      bottomDatasourceList: []
    };
  },
  methods: {
    getCurrent(data) {
      this.DeptPlanDeclarationTopTableCurrent = data;
    },
    TopTableSelection(data) {
      this.TopTableSelections = data;
    },
    onTopSearch(where) {
      const table = this.$refs.topTable;
      if (table && table.reload) table.reload(where);
    },
    onSubmitDeptPlanForm(data) {
      const table = this.$refs.topTable;
      if (table && table.submitDeptPlanForm) table.submitDeptPlanForm(data);
    },
    onDeleteTopItems(data) {
      const table = this.$refs.topTable;
      if (table && table.deleteDeptPlanFormItems) table.deleteDeptPlanFormItems(data);
    },
    onSubmitTopItems(data) {
      const table = this.$refs.topTable;
      if (table && table.submitDeptPlanFormItems) table.submitDeptPlanFormItems(data);
    },
    onCreateSuccess() {
      const search = this.$refs.topSearch;
      if (search && search.where) {
        search.where.createDeptPlandialogVisible = false;
      }
    },
    onBottomSearch(where) {
      const table = this.$refs.bottomTable;
      if (table && table.reload) table.reload(where);
    },
    onBottomUploadSuccess() {
      const table = this.$refs.bottomTable;
      if (table && table.uploadSuccess) table.uploadSuccess();
    },
    onBottomShowEditReload(data) {
      const table = this.$refs.bottomTable;
      if (table && table.showEditReoad) table.showEditReoad(data);
    },
    onBottomExport(where) {
      const table = this.$refs.bottomTable;
      if (table && table.exportData) table.exportData(where);
    },
    onBottomExportPrint(where) {
      const table = this.$refs.bottomTable;
      if (table && table.exportPrintSheet) table.exportPrintSheet(where);
    },
    onBottomDelete(selection) {
      const table = this.$refs.bottomTable;
      if (table && table.deleteBottomTableItems) table.deleteBottomTableItems(selection);
    },
    onBottomExcel(data) {
      const table = this.$refs.bottomTable;
      if (table && table.ExcelBottomPlanTable) table.ExcelBottomPlanTable(data);
    },
    onBottomAddDone() {
      const table = this.$refs.bottomTable;
      if (table && table.reload) table.reload();
    },
    onBottomSyncState(payload) {
      this.bottomSelection = payload.selection || [];
      this.bottomCurrent = payload.current || null;
      this.bottomDatasourceList = payload.datasourceList || [];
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
    ClickReload(data) {
      this.clickReload(data);
    }
  }
};
</script>

<style scoped lang="scss">
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.dept-plan-declaration-page {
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

.dept-plan-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.dept-plan-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

.dept-plan-pane--top {
  flex: 0 0 38%;
  max-height: 42%;
}

.dept-plan-pane--bottom {
  flex: 1 1 62%;
  border-top: none;
}

.dept-plan-pane__head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  height: auto;
  padding: 3px 8px;
  box-sizing: border-box;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.dept-plan-pane__title {
  flex: none;
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  color: $title;
  white-space: nowrap;
}

.dept-plan-pane__tools {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.dept-plan-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dept-plan-declaration-page >>> .el-table th.el-table__cell,
.dept-plan-declaration-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.dept-plan-declaration-page >>> .el-table th .cell,
.dept-plan-declaration-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.dept-plan-declaration-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.dept-plan-declaration-page >>> .el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfc;
}

.dept-plan-declaration-page >>> .ele-pro-table .el-pagination {
  margin: 0;
  padding: 1px 4px 0;
  font-size: 12px;
  font-weight: normal;
  line-height: 20px;
  white-space: nowrap;
  height: 22px;
  overflow: hidden;
}

.dept-plan-declaration-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

.dept-plan-declaration-page >>> .el-pagination button,
.dept-plan-declaration-page >>> .el-pagination span:not([class*='suffix']),
.dept-plan-declaration-page >>> .el-pagination .el-pager li {
  height: 20px;
  min-width: 20px;
  line-height: 20px;
  font-size: 12px;
}

.dept-plan-declaration-page >>> .el-pagination .el-input__inner {
  height: 20px;
  line-height: 20px;
}

.dept-plan-declaration-page >>> .el-pagination .el-select .el-input {
  width: 84px;
  margin: 0 2px;
}

.dept-plan-declaration-page >>> .el-button--mini {
  padding: 5px 8px;
}

.dept-plan-declaration-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.dept-plan-declaration-page >>> .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}

.dept-plan-declaration-page >>> .ele-pro-table .el-table,
.dept-plan-declaration-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
