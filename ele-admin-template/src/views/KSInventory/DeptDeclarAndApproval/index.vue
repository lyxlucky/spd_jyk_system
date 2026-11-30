<template>
  <div class="ele-body spd-page dept-approval-page">
    <div class="dept-approval-layout">
      <!-- 上行：申报审批主表 -->
      <section class="dept-approval-pane dept-approval-pane--top">
        <header class="dept-approval-pane__head">
          <span class="dept-approval-pane__title">科室申报审批</span>
          <DeptDeclarAndApprovalTopTableSearch
            class="dept-approval-pane__tools"
            :selection="TopTableSelections"
            @reload="onTopReload"
          />
        </header>
        <div class="dept-approval-pane__body">
          <DeptDeclarAndApprovalTopTable
            ref="topTable"
            :hide-search="true"
            :IsReload="IsReloadTag"
            @getCurrent="getCurrent"
            @TopTableSelection="TopTableSelection"
          />
        </div>
      </section>

      <!-- 下行：明细通栏 -->
      <section class="dept-approval-pane dept-approval-pane--bottom">
        <header class="dept-approval-pane__head">
          <span class="dept-approval-pane__title">申报明细</span>
          <DeptDeclarAndApprovalBottomTableSearch
            v-if="isActive"
            class="dept-approval-pane__tools"
            :DeptDeclarAndApprovalTopTableCurrent="DeptDeclarAndApprovalTopTableCurrent"
            :selection="bottomSelection"
            :datasourceList="bottomDatasourceList"
            :TopTableSelection="TopTableSelections"
            @search="onBottomSearch"
            @deleteItem="onBottomDelete"
            @ClickReload="clickReload"
          />
        </header>
        <div class="dept-approval-pane__body">
          <DeptDeclarAndApprovalBottomTable
            ref="bottomTable"
            v-if="isActive"
            :hide-search="true"
            :TopTableSelection="TopTableSelections"
            :DeptDeclarAndApprovalTopTableCurrent="DeptDeclarAndApprovalTopTableCurrent"
            @clickReload="clickReload"
            @syncToolbarState="onBottomSyncState"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import DeptDeclarAndApprovalTopTable from './components/DeptDeclarAndApprovalTopTable';
import DeptDeclarAndApprovalTopTableSearch from './components/DeptDeclarAndApprovalTopTableSearch.vue';
import DeptDeclarAndApprovalBottomTable from './components/DeptDeclarAndApprovalBottomTable';
import DeptDeclarAndApprovalBottomTableSearch from './components/DeptDeclarAndApprovalBottomTableSearch.vue';

export default {
  name: 'DeptDeclarAndApprovalTable',
  components: {
    DeptDeclarAndApprovalTopTable,
    DeptDeclarAndApprovalTopTableSearch,
    DeptDeclarAndApprovalBottomTable,
    DeptDeclarAndApprovalBottomTableSearch
  },
  provide() {
    return {
      reload: this.reload
    };
  },
  data() {
    return {
      DeptDeclarAndApprovalTopTableCurrent: {},
      isActive: true,
      IsReloadTag: false,
      TopTableSelections: [],
      bottomSelection: [],
      bottomDatasourceList: []
    };
  },
  methods: {
    getCurrent(data) {
      this.DeptDeclarAndApprovalTopTableCurrent = data;
    },
    TopTableSelection(data) {
      this.TopTableSelections = data;
    },
    onTopReload(where) {
      const table = this.$refs.topTable;
      if (table && table.reload) table.reload(where);
    },
    onBottomSearch(where) {
      const table = this.$refs.bottomTable;
      if (table && table.search) table.search(where);
    },
    onBottomDelete(selection) {
      const table = this.$refs.bottomTable;
      if (table && table.deleteItem) table.deleteItem(selection);
    },
    onBottomSyncState(payload) {
      this.bottomSelection = payload.selection || [];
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
    }
  }
};
</script>

<style scoped lang="scss">
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.dept-approval-page {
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

.dept-approval-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.dept-approval-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

.dept-approval-pane--top {
  flex: 0 0 38%;
  max-height: 42%;
}

.dept-approval-pane--bottom {
  flex: 1 1 62%;
  border-top: none;
}

.dept-approval-pane__head {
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

.dept-approval-pane__title {
  flex: none;
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  color: $title;
  white-space: nowrap;
}

.dept-approval-pane__tools {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.dept-approval-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dept-approval-page >>> .el-table th.el-table__cell,
.dept-approval-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.dept-approval-page >>> .el-table th .cell,
.dept-approval-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.dept-approval-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.dept-approval-page >>> .el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfc;
}

.dept-approval-page >>> .ele-pro-table .el-pagination {
  margin: 0;
  padding: 1px 4px 0;
  font-size: 12px;
  font-weight: normal;
  line-height: 20px;
  white-space: nowrap;
  height: 22px;
  overflow: hidden;
}

.dept-approval-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

.dept-approval-page >>> .el-pagination button,
.dept-approval-page >>> .el-pagination span:not([class*='suffix']),
.dept-approval-page >>> .el-pagination .el-pager li {
  height: 20px;
  min-width: 20px;
  line-height: 20px;
  font-size: 12px;
}

.dept-approval-page >>> .el-pagination .el-input__inner {
  height: 20px;
  line-height: 20px;
}

.dept-approval-page >>> .el-pagination .el-select .el-input {
  width: 84px;
  margin: 0 2px;
}

.dept-approval-page >>> .el-button--mini {
  padding: 5px 8px;
}

.dept-approval-page >>> .ele-pro-table .el-table,
.dept-approval-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
