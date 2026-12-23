<template>
  <div class="ele-body spd-page ks-query-page">
    <div class="ks-query-layout">
      <section class="ks-query-pane ks-query-pane--top">
        <div class="ks-query-pane__body">
          <div class="spd-panel spd-panel--search">
            <div class="spd-panel__head">科室库存查询</div>
            <MainSearch
              ref="mainSearch"
              :exporting-inventory="exportingInventory"
              :exporting-excel="exportingExcel"
              @search="reloadMain"
              @up-down="openUpDown"
              @scan-inbound="scanVisible = true"
              @export-inventory="onExportInventory"
              @export-excel="onExportMainExcel"
            />
          </div>
          <div class="spd-panel spd-table-panel">
            <div class="spd-panel__head spd-panel__head--split">
              <span>库存汇总</span>
              <span class="spd-panel__head-meta ks-query-amount">
                <span>当前页总金额: <b>{{ mainSummary.pageAmount }}</b></span>
                <span>总金额: <b>{{ mainSummary.allAmount }}</b></span>
              </span>
            </div>
            <div class="spd-table-panel__wrap">
              <ele-pro-table
                ref="mainTable"
                class="data-table"
                size="mini"
                border
                stripe
                highlight-current-row
                :toolkit="['columns']"
                :height="mainTableHeight"
                :columns="mainColumns"
                :datasource="mainDatasource"
                :page-size="10"
                :page-sizes="[10, 30, 60, 90, 150, 300]"
                :row-class-name="mainRowClassName"
                cache-key="KSQueryMainTableV2"
                @current-change="onMainRowChange"
              >
                <template v-slot:lower="{ row }">
                  <span :class="{ 'lower-warning': isLowerWarning(row) }">{{ formatQuantity(row.Lower) }}</span>
                </template>
              </ele-pro-table>
            </div>
          </div>
        </div>
      </section>

      <section class="ks-query-pane ks-query-pane--bottom">
        <div class="ks-query-pane__body">
          <div class="spd-panel spd-panel--search">
            <div class="spd-panel__head">定数码明细</div>
            <DetailSearch
              ref="detailSearch"
              :exporting-selected="exportingSelected"
              :exporting-all="exportingAll"
              :exporting-batch="exportingBatch"
              @search="reloadDetail"
              @reset-all="resetDetailAll"
              @export-selected="onExportSelected"
              @export-all="onExportAllDetail"
              @export-batch="onExportBatch"
            />
          </div>
          <div class="spd-panel spd-table-panel">
            <div class="spd-table-panel__wrap">
              <ele-pro-table
                ref="detailTable"
                class="data-table"
                size="mini"
                border
                stripe
                :toolkit="['columns']"
                tool-class="ks-query-detail-tools"
                :height="detailTableHeight"
                :columns="detailColumns"
                :datasource="detailDatasource"
                :page-size="10"
                :page-sizes="[10, 30, 60, 90, 150, 300]"
                cache-key="KSQueryDetailTableV2"
              >
                <template v-slot:batchProdDate="{ row }">
                  {{ fmtDate10(row.Batch_Production_Date) }}
                </template>
                <template v-slot:batchValidity="{ row }">
                  <span class="validity-tag" :style="validityPeriodStyle(row)">
                    {{ fmtDate10(row.Batch_Validity_Period) }}
                  </span>
                </template>
                <template v-slot:upShelfState="{ row }">
                  {{ fmtUpShelfState(row.Up_Shelf_State) }}
                </template>
                <template v-slot:settleState="{ row }">
                  {{ fmtSettleState(row) }}
                </template>
              </ele-pro-table>
            </div>
          </div>
        </div>
      </section>
    </div>

    <UpDownDialog :visible.sync="upDownVisible" :row="selectedMainRow" @done="reloadMain()" />
    <ScanInboundDialog :visible.sync="scanVisible" />
  </div>
</template>

<script>
import { Message } from 'element-ui';
import MainSearch from './components/MainSearch.vue';
import DetailSearch from './components/DetailSearch.vue';
import UpDownDialog from './components/UpDownDialog.vue';
import ScanInboundDialog from './components/ScanInboundDialog.vue';
import { formatQuantity, sumStockAmount, getMainColumns, getDetailColumns } from './columns';
import {
  fmtDate10,
  fmtUpShelfState,
  fmtSettleState,
  validityPeriodStyle,
  openExcelFile
} from './utils';
import {
  parseSort,
  searchMainStock,
  searchDefStock,
  exportDeptToExcel,
  exportDeptDefToExcel,
  exportDeptBatchToExcel,
  importInventoryData,
  getDeptJson
} from '@/api/KSInventory/KSQuery';
import paneTableHeight from './paneTableHeight';

export default {
  name: 'KSQuery',
  mixins: [paneTableHeight],
  components: {
    MainSearch,
    DetailSearch,
    UpDownDialog,
    ScanInboundDialog
  },
  data() {
    return {
      mainColumns: getMainColumns(),
      selectedMainRow: null,
      mainWhere: {},
      detailWhere: {},
      mainSort: { field: '', order: '' },
      detailSort: { field: '', order: '' },
      upDownVisible: false,
      scanVisible: false,
      exportingInventory: false,
      exportingExcel: false,
      exportingSelected: false,
      exportingAll: false,
      exportingBatch: false,
      showSettleColumn: true,
      mainSummary: {
        pageAmount: '0.00',
        allAmount: '0.00'
      }
    };
  },
  computed: {
    detailColumns() {
      return getDetailColumns(this.showSettleColumn);
    }
  },
  created() {
    const list = this.$store.state.user?.info?.permission_group || [];
    this.showSettleColumn = list.some((p) => p.Permission_Url === '科室结算方式-消耗结算');
    this.detailWhere = this.buildDefaultDetailWhere();
  },
  methods: {
    formatQuantity,
    fmtDate10,
    fmtUpShelfState,
    fmtSettleState,
    validityPeriodStyle,
    buildDefaultDetailWhere() {
      const deptCode = this.$store.state.user?.info?.DeptNow?.Dept_Two_Code || '';
      return {
        sourceFrom: deptCode,
        varietieCode: '',
        coefficient: '',
        currUpShelfState: '',
        regionCode: '0',
        condition: '',
        condition1: '',
        jxqSatte: '0',
        isHaveTh: '0'
      };
    },
    isLowerWarning(row) {
      return parseInt(row.Def_Qty, 10) < parseInt(row.Lower, 10);
    },
    mainRowClassName({ row }) {
      if (this.isLowerWarning(row)) {
        return 'ks-query-row-lower';
      }
      return '';
    },
    async mainDatasource({ page, limit, where, order }) {
      const w = where || this.mainWhere;
      this.mainWhere = w;
      this.mainSort = parseSort(order);
      try {
        const res = await searchMainStock(w, page, limit, this.mainSort);
        const list = res.result || [];
        this.mainSummary.pageAmount = sumStockAmount(list);
        this.mainSummary.allAmount = res.totalAmount == null || res.totalAmount === ''
          ? '-'
          : Number(res.totalAmount).toFixed(2);
        return { count: res.total || 0, list };
      } catch (e) {
        this.mainSummary.pageAmount = '0.00';
        this.mainSummary.allAmount = '0.00';
        Message.error(e.message || '查询失败');
        return { count: 0, list: [] };
      }
    },
    async detailDatasource({ page, limit, where, order }) {
      const w = { ...this.detailWhere, ...(where || {}) };
      this.detailWhere = w;
      this.detailSort = parseSort(order);
      try {
        const res = await searchDefStock(w, page, limit, this.detailSort);
        return { count: res.total || 0, list: res.result || [] };
      } catch (e) {
        Message.error(e.message || '查询失败');
        return { count: 0, list: [] };
      }
    },
    reloadMain(where) {
      this.mainWhere = where || this.$refs.mainSearch.getWhere();
      this.$refs.mainTable.reload({ page: 1, where: this.mainWhere });
    },
    reloadDetail(where) {
      const extra = where || this.$refs.detailSearch.getWhere();
      this.detailWhere = { ...this.detailWhere, ...extra };
      this.$refs.detailTable.reload({ page: 1, where: this.detailWhere });
    },
    onMainRowChange(row) {
      this.selectedMainRow = row;
      if (!row) return;
      const deptCode = this.$store.state.user?.info?.DeptNow?.Dept_Two_Code || '';
      this.detailWhere = {
        ...this.detailWhere,
        ...this.$refs.detailSearch.getWhere(),
        sourceFrom: row.Source_From || deptCode,
        varietieCode: row.Varietie_Code,
        coefficient: row.Coefficient,
        currUpShelfState: row.Up_Shelf_State,
        regionCode: row.Region_Code || '0'
      };
      this.$refs.detailTable.reload({ page: 1, where: this.detailWhere });
    },
    resetDetailAll() {
      this.selectedMainRow = null;
      this.$refs.mainTable?.setCurrentRow?.();
      this.$refs.detailSearch.resetFilters();
      this.detailWhere = this.buildDefaultDetailWhere();
      this.$refs.detailTable.reload({ page: 1, where: this.detailWhere });
    },
    openUpDown() {
      if (!this.selectedMainRow) {
        Message.warning('请先在上方表格选择品种');
        return;
      }
      this.upDownVisible = true;
    },
    async onExportInventory() {
      this.exportingInventory = true;
      try {
        const res = await importInventoryData();
        openExcelFile(res.msg);
        Message.success('导出成功');
      } catch (e) {
        Message.error(e.message || '导出失败');
      } finally {
        this.exportingInventory = false;
      }
    },
    async onExportMainExcel() {
      this.exportingExcel = true;
      try {
        const where = this.$refs.mainSearch.getWhere();
        const res = await exportDeptToExcel(where, this.mainSort);
        openExcelFile(res.msg);
        Message.success('导出成功');
      } catch (e) {
        Message.error(e.message || '导出失败');
      } finally {
        this.exportingExcel = false;
      }
    },
    async onExportSelected() {
      if (!this.detailWhere.varietieCode) {
        Message.warning('请选择品种');
        return;
      }
      this.exportingSelected = true;
      try {
        const res = await exportDeptDefToExcel(
          { ...this.detailWhere, isHaveTh: '0' },
          this.detailSort
        );
        openExcelFile(res.msg);
        Message.success('导出成功');
      } catch (e) {
        Message.error(e.message || '导出失败');
      } finally {
        this.exportingSelected = false;
      }
    },
    async onExportAllDetail() {
      this.exportingAll = true;
      try {
        const deptList = JSON.parse(getDeptJson());
        const res = await exportDeptDefToExcel(
          {
            sourceFrom: deptList[0] || '',
            varietieCode: '',
            coefficient: '',
            currUpShelfState: '',
            regionCode: '',
            condition: '',
            isHaveTh: '0'
          },
          this.detailSort
        );
        openExcelFile(res.msg);
        Message.success('导出成功');
      } catch (e) {
        Message.error(e.message || '导出失败');
      } finally {
        this.exportingAll = false;
      }
    },
    async onExportBatch() {
      this.exportingBatch = true;
      try {
        const deptCode = this.$store.state.user?.info?.DeptNow?.Dept_Two_Code || '';
        const res = await exportDeptBatchToExcel(
          {
            sourceFrom: deptCode,
            varietieCode: '',
            coefficient: '',
            currUpShelfState: '',
            regionCode: '',
            condition: '',
            isHaveTh: '0'
          },
          this.detailSort
        );
        openExcelFile(res.msg);
        Message.success('导出成功');
      } catch (e) {
        Message.error(e.message || '导出失败');
      } finally {
        this.exportingBatch = false;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.ks-query-page {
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

.ks-query-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.ks-query-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

.ks-query-pane--top {
  flex: 0 0 46%;
  max-height: 50%;
}

.ks-query-pane--bottom {
  flex: 1 1 54%;
  border-top: none;
  position: relative;
}

.ks-query-pane--bottom ::v-deep .ele-pro-table.data-table {
  position: static;
}

.ks-query-pane--bottom ::v-deep .ks-query-detail-tools {
  position: absolute;
  top: 1px;
  right: 11px;
  z-index: 8;
  margin: 0;
  padding: 0;
  background: transparent;

  .ele-tool {
    margin: 0;
  }
}

.ks-query-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ks-query-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.ks-query-page >>> .spd-panel--search {
  flex: none;
  border-bottom: 1px solid $line;
}

.ks-query-page >>> .spd-panel__head {
  padding: 4px 10px;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.ks-query-amount {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  font-weight: normal;
  color: $muted;
}

.ks-query-amount b {
  color: #f56c6c;
  font-weight: 600;
}

.ks-query-page >>> .spd-panel__body {
  padding: 4px 8px 2px;
}

.ks-query-pane__body > .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ks-query-page >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.ks-query-page >>> .ele-pro-table {
  height: 100%;
}

.ks-query-page >>> .el-button--mini {
  padding: 5px 8px;
}

.ks-query-page ::v-deep .ks-query-filter-row .ks-query-actions .el-form-item__content {
  display: flex;
  align-items: center;
  max-width: none;
}

.ks-query-page >>> .el-table th.el-table__cell,
.ks-query-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.ks-query-page >>> .el-table th .cell,
.ks-query-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.ks-query-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.ks-query-page ::v-deep .ele-pro-table .el-pagination {
  text-align: left;
}

.ks-query-page >>> .ele-pro-table .el-pagination {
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

.ks-query-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.ks-query-page >>> .el-pagination button,
.ks-query-page >>> .el-pagination span:not([class*='suffix']),
.ks-query-page >>> .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-query-page >>> .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-query-page >>> .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.ks-query-page >>> .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.ks-query-page >>> .el-pagination .el-pagination__sizes,
.ks-query-page >>> .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.ks-query-page >>> .ele-pro-table .el-table,
.ks-query-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}

.lower-warning {
  color: #f56c6c;
  font-weight: 600;
}

.validity-tag {
  display: inline-block;
  padding: 0 6px;
  border-radius: 2px;
  line-height: 18px;
}

::v-deep .ks-query-row-lower > td {
  background-color: #fde2e2 !important;
}
</style>
