<template>
  <div class="ele-body spd-page stocktaking-data-page">
    <div class="stocktaking-data-layout">
      <section class="stocktaking-data-pane stocktaking-data-pane--top">
        <div class="stocktaking-data-pane__body">
          <StocktakingDataTabel />
        </div>
      </section>
      <section class="stocktaking-data-pane stocktaking-data-pane--bottom">
        <div class="stocktaking-data-pane__body">
          <StocktakingDataTabelDel />
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import StocktakingDataTabel from './components/StocktakingData-table1.vue';
import StocktakingDataTabelDel from './components/StocktakingDataDetails-table2';

export default {
  name: 'StocktakingData',
  components: {
    StocktakingDataTabel,
    StocktakingDataTabelDel
  },
  provide() {
    return {
      reload: this.reload
    };
  },
  methods: {
    reload() {}
  }
};
</script>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.stocktaking-data-page {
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

.stocktaking-data-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.stocktaking-data-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden !important;
}

.stocktaking-data-pane--top {
  flex: 0 0 38%;
  max-height: 42%;
}

.stocktaking-data-pane--bottom {
  flex: 1 1 62%;
  border-top: none;
}

.stocktaking-data-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.stocktaking-data-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.stocktaking-data-page >>> .spd-panel--search {
  display: block !important;
  flex: none !important;
  width: 100% !important;
  border-bottom: 1px solid $line;
}

/* 表名必须整行横排，禁止被挤成左侧竖字 */
.stocktaking-data-page >>> .spd-table-panel {
  display: flex !important;
  flex-direction: column !important;
  width: 100% !important;
  min-height: 0 !important;
}

.stocktaking-data-page >>> .spd-panel__head {
  display: block !important;
  flex: 0 0 auto !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box;
  padding: 2px 10px;
  min-height: 28px;
  line-height: 24px;
  background: $head-bg;
  border-bottom: 1px solid $line;
  writing-mode: horizontal-tb !important;
  text-orientation: mixed !important;
  white-space: nowrap !important;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stocktaking-data-page >>> .spd-panel__body {
  display: block !important;
  width: 100% !important;
  padding: 4px 8px 2px;
}

.stocktaking-data-page >>> .ele-form-search.el-form--inline {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  overflow-x: auto;
}

.stocktaking-data-page >>> .ele-form-search .el-form-item {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-shrink: 0;
  align-items: center;
  margin: 0 8px 0 0;
}

.stocktaking-data-page >>> .ele-form-search .el-form-item__label {
  writing-mode: horizontal-tb !important;
  white-space: nowrap !important;
  float: none !important;
}

.stocktaking-data-page >>> .el-button--mini {
  padding: 5px 8px;
}

.stocktaking-data-page >>> .el-table th.el-table__cell,
.stocktaking-data-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.stocktaking-data-page >>> .el-table th .cell,
.stocktaking-data-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.stocktaking-data-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.stocktaking-data-page >>> .ele-pro-table .el-pagination {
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

.stocktaking-data-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.stocktaking-data-page >>> .el-pagination button,
.stocktaking-data-page >>> .el-pagination span:not([class*='suffix']),
.stocktaking-data-page >>> .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.stocktaking-data-page >>> .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.stocktaking-data-page >>> .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.stocktaking-data-page >>> .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.stocktaking-data-page >>> .el-pagination .el-pagination__sizes,
.stocktaking-data-page >>> .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.stocktaking-data-page >>> .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding-bottom: 2px !important;
  overflow-x: auto;
  overflow-y: hidden;
}

.stocktaking-data-page >>> .ele-pro-table .el-table,
.stocktaking-data-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
