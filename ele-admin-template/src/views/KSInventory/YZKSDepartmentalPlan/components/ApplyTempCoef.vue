<template>
  <div class="ele-body spd-page apply-temp-page">
    <div class="apply-temp-layout">
      <!-- 上行：模板列表（列少） -->
      <section class="apply-temp-pane apply-temp-pane--top">
        <header class="apply-temp-pane__head">
          <span class="apply-temp-pane__title">申领模板列表</span>
          <ApplyTempSearch
            class="apply-temp-pane__tools"
            :rowData="currentRow"
            @search="onTempSearch"
          />
        </header>
        <div class="apply-temp-pane__body">
          <ApplyTempTable
            ref="tempTable"
            :hide-search="true"
            @getCurrent="getCurrent"
          />
        </div>
      </section>

      <!-- 下行通栏：品种明细（列多） -->
      <section class="apply-temp-pane apply-temp-pane--bottom">
        <header class="apply-temp-pane__head">
          <span class="apply-temp-pane__title">申领模板品种</span>
          <span class="apply-temp-pane__meta">
            已勾选
            <el-tag size="mini" effect="plain">{{ selectedCount }}</el-tag>
          </span>
          <ApplyTempDataSearch
            class="apply-temp-pane__tools"
            ref="dataSearch"
            :IntroduceUserDefinedTempSearch="IntroduceUserDefinedTempSearch"
            :ApplyTempTableDataSearch="ApplyTempTableData"
            :selection="ApplyTempDataSelData"
            @search="onDataSearch"
            @addTempVar="addTempVar"
            @removeBatch="onRemoveBatch"
            @exportData="onExportData"
            @showEditReoad="onShowEditReload"
          />
        </header>
        <div class="apply-temp-pane__body">
          <ApplyTempCoefDataTable
            ref="Apply"
            :hide-search="true"
            :IntroduceUserDefinedTempSearch="IntroduceUserDefinedTempSearch"
            :ApplyTempTableData="ApplyTempTableData"
            @addTempVar="addTempVar"
            @selectionData="selectionData"
          />
        </div>
      </section>
    </div>

    <KeeptListErrorDialog
      :visible.sync="errorDialogVisible"
      :message="errorDialogMessage"
    />
  </div>
</template>

<script>
import ApplyTempTable from '@/views/KSInventory/ApplyTemp/components/ApplyTempTable.vue';
import ApplyTempSearch from '@/views/KSInventory/ApplyTemp/components/ApplyTempSearch.vue';
import ApplyTempCoefDataTable from './ApplyTempCoefDataTable.vue';
import ApplyTempDataSearch from '@/views/KSInventory/ApplyTemp/components/ApplyTempDataSearch.vue';
import { KeeptListDeta, KeepTempletDeta } from '@/api/KSInventory/ApplyTemp';
import KeeptListErrorDialog from '@/views/KSInventory/KSDepartmentalPlan/components/KeeptListErrorDialog.vue';

export default {
  name: 'ApplyTempCoef',
  props: ['IntroduceUserDefinedTempSearch'],
  components: {
    ApplyTempTable,
    ApplyTempSearch,
    ApplyTempCoefDataTable,
    ApplyTempDataSearch,
    KeeptListErrorDialog
  },
  data() {
    return {
      ApplyTempTableData: {},
      ApplyTempDataSelData: [],
      currentRow: null,
      errorDialogVisible: false,
      errorDialogMessage: ''
    };
  },
  computed: {
    IsDisabled() {
      return this.IntroduceUserDefinedTempSearch == undefined;
    },
    selectedCount() {
      return this.ApplyTempDataSelData?.length || 0;
    }
  },
  mounted() {
    // 作为弹窗内容时，dialog 动画结束后才有真实高度，补两次重算
    this.$nextTick(() => {
      this.remeasureTables();
      setTimeout(() => this.remeasureTables(), 120);
    });
  },
  methods: {
    remeasureTables() {
      [this.$refs.tempTable, this.$refs.Apply].forEach((table) => {
        if (table && typeof table.schedulePaneTableHeight === 'function') {
          table.schedulePaneTableHeight();
        }
      });
    },
    onTempSearch(where) {
      const table = this.$refs.tempTable;
      if (table && table.reload) table.reload(where);
    },
    onDataSearch(where) {
      const table = this.$refs.Apply;
      if (table && table.reload) table.reload(where);
    },
    onRemoveBatch() {
      const table = this.$refs.Apply;
      if (table && table.removeBatch) table.removeBatch();
    },
    onExportData(where) {
      const table = this.$refs.Apply;
      if (table && table.exportData) table.exportData(where);
    },
    onShowEditReload() {
      const table = this.$refs.Apply;
      if (table && table.showEditReoad) table.showEditReoad(false);
    },
    getCurrent(data) {
      this.ApplyTempTableData = data;
      this.currentRow = data;
    },
    async addTempVar() {
      if (!this.ApplyTempDataSelData || this.ApplyTempDataSelData.length === 0) {
        this.$message.warning('请先勾选需要引入的模板品种');
        return;
      }
      const loading = this.$messageLoading('添加中...');
      const planList = [];
      const tempSaveList = [];
      this.ApplyTempDataSelData.forEach((element) => {
        const coef =
          Number(element.COEFFICIENT) > 0 ? Number(element.COEFFICIENT) : 1;
        const packQty = Math.max(0, Math.floor(Number(element.PACK_QTY) || 0));
        const bulkQty = packQty * coef;

        planList.push({
          PLAN_NUMBER: this.IntroduceUserDefinedTempSearch.PlanNum,
          ENABLE: element.VAR_ENABLE,
          VARIETIE_CODE: element.VarID,
          VARIETIE_NAME: element.VarName,
          SPECIFICATION_OR_TYPE: element.GG,
          UNIT: element.Unit,
          MANUFACTURING_ENT_NAME: element.Manufacturing,
          AUTH: element.AUTH,
          COEFFICIENT: coef,
          PACK_QTY: packQty,
          APPLY_QTY: String(bulkQty)
        });

        if (element.ID) {
          tempSaveList.push({
            ID: element.ID,
            TempletQty: String(bulkQty),
            AUTH: element.AUTH != null ? String(element.AUTH) : '0',
            COEFFICIENT: coef,
            PACK_QTY: packQty
          });
        }
      });

      try {
        // 1. 同步把模板里修改过的系数/包数/散货数量写回模板明细表
        if (tempSaveList.length > 0) {
          await KeepTempletDeta(tempSaveList);
        }
        // 2. 写入计划明细表（同计划单同品种唯一，已存在则同步更新系数/包数/散货数量）
        await KeeptListDeta(planList, '1');
        loading.close();
        this.$message.success('添加成功');
        this.$emit('ApplyTempPageChange', false);
      } catch (err) {
        loading.close();
        this.errorDialogMessage =
          (err && typeof err === 'object' ? err.message : err) ||
          '添加失败，请重试';
        this.errorDialogVisible = true;
      }
    },
    selectionData(data) {
      this.ApplyTempDataSelData = data;
    }
  }
};
</script>

<style scoped lang="scss">
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.apply-temp-page {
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

.apply-temp-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.apply-temp-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

.apply-temp-pane--top {
  flex: 0 0 38%;
  max-height: 42%;
}

.apply-temp-pane--bottom {
  flex: 1 1 62%;
  border-top: none;
}

.apply-temp-pane__head {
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

.apply-temp-pane__title {
  flex: none;
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  color: $title;
  white-space: nowrap;
}

.apply-temp-pane__meta {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: $muted;
  white-space: nowrap;
}

.apply-temp-pane__tools {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.apply-temp-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.apply-temp-page >>> .el-table th.el-table__cell,
.apply-temp-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.apply-temp-page >>> .el-table th .cell,
.apply-temp-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.apply-temp-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.apply-temp-page >>> .el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfc;
}

/* 常规模板高亮：浅绿底，避免深绿盖住操作文字 */
.apply-temp-page >>> .el-table .success-row {
  background: #e8f5e0 !important;
}

.apply-temp-page >>> .el-table .success-row td {
  background: #e8f5e0 !important;
}

.apply-temp-page >>> .ele-pro-table .el-pagination {
  margin: 0;
  padding: 1px 4px 0;
  font-size: 12px;
  font-weight: normal;
  line-height: 20px;
  white-space: nowrap;
  height: 22px;
  overflow: hidden;
}

.apply-temp-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

.apply-temp-page >>> .el-pagination button,
.apply-temp-page >>> .el-pagination span:not([class*='suffix']),
.apply-temp-page >>> .el-pagination .el-pager li {
  height: 20px;
  min-width: 20px;
  line-height: 20px;
  font-size: 12px;
}

.apply-temp-page >>> .el-pagination .el-input__inner {
  height: 20px;
  line-height: 20px;
}

.apply-temp-page >>> .el-pagination .el-select .el-input {
  width: 84px;
  margin: 0 2px;
}

.apply-temp-page >>> .el-button--mini {
  padding: 5px 8px;
}

.apply-temp-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.apply-temp-page >>> .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}

.apply-temp-page >>> .ele-pro-table .el-table,
.apply-temp-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
