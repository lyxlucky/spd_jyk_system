<template>
  <div class="ele-body spd-page ks-scan-code-rec-good-page">
    <div class="ks-scan-code-rec-good-layout">
      <!-- 上行：左右顶齐，共用同一行标题+工具栏高度 -->
      <div class="ks-scan-code-rec-good-top">
        <section class="ks-scan-pane ks-scan-pane--left">
          <header class="ks-scan-pane__head">
            <span class="ks-scan-pane__title">补货信息</span>
            <ReplenishGoodsSearch class="ks-scan-pane__tools" @search="onReplenishSearch" />
          </header>
          <div class="ks-scan-pane__body">
            <ReplenishGoodsTable
              ref="replenishTable"
              :hide-search="true"
              @getCurrent="getCurrent"
            />
          </div>
        </section>

        <section class="ks-scan-pane ks-scan-pane--right">
          <header class="ks-scan-pane__head">
            <span class="ks-scan-pane__title">定数包明细</span>
            <DefNoPkgDataSearch v-model="inventoryState" class="ks-scan-pane__tools" />
          </header>
          <div class="ks-scan-pane__body">
            <DefNoPkgDataTable
              :replenish-order="ReplenishGoodData"
              :variety="DefNoPkgDataData"
              :inventory-state="inventoryState"
              @selectionData="selectionData"
            />
          </div>
        </section>
      </div>

      <!-- 下行通栏：列最多的品种明细 -->
      <section class="ks-scan-pane ks-scan-pane--bottom">
        <header class="ks-scan-pane__head">
          <span class="ks-scan-pane__title">品种明细列表</span>
        </header>
        <div class="ks-scan-pane__body">
          <DistributeDetailTable
            :ReplenishGoodData="ReplenishGoodData"
            @getVarCurrent="getVarCurrent"
          />
        </div>
      </section>
    </div>

    <div v-if="!IsDisabled" class="ks-scan-code-rec-good-footer">
      <el-button type="primary" size="mini" @click="addTempVar">确定</el-button>
    </div>
  </div>
</template>

<script>
  import ReplenishGoodsTable from './components/ReplenishGoodsTable.vue';
  import ReplenishGoodsSearch from './components/ReplenishGoodsSearch.vue';
  import DefNoPkgDataTable from './components/DefNoPkgDataTable';
  import DefNoPkgDataSearch from './components/DefNoPkgDataSearch.vue';
  import DistributeDetailTable from './components/DistributeDetailTable';
  import { KeeptListDeta } from '@/api/KSInventory/ApplyTemp';

  export default {
    name: 'ApplyTemp',
    props: ['IntroduceUserDefinedTempSearch'],
    components: {
      ReplenishGoodsTable,
      ReplenishGoodsSearch,
      DefNoPkgDataTable,
      DefNoPkgDataSearch,
      DistributeDetailTable
    },
    data() {
      return {
        ReplenishGoodData: {},
        DefNoPkgDataData: null,
        inventoryState: '1',
        ApplyTempDataSelData: []
      };
    },
    computed: {
      IsDisabled() {
        return this.IntroduceUserDefinedTempSearch == undefined;
      }
    },
    methods: {
      onReplenishSearch(where) {
        const table = this.$refs.replenishTable;
        if (table && table.reload) table.reload(where);
      },
      getCurrent(data) {
        this.ReplenishGoodData = data;
        this.DefNoPkgDataData = null;
      },
      getVarCurrent(data) {
        if (!data || data.stock_out_distribute_number === this.ReplenishGoodData.stock_out_distribute_number) {
          this.DefNoPkgDataData = data;
        }
      },
      addTempVar() {
        const loading = this.$messageLoading('添加中...');
        var json = [];
        this.ApplyTempDataSelData.forEach((element) => {
          var data = {};
          data.PLAN_NUMBER = this.IntroduceUserDefinedTempSearch.PlanNum;
          data.ENABLE = element.VAR_ENABLE;
          data.VARIETIE_CODE = element.VarID;
          data.VARIETIE_NAME = element.VarName;
          data.SPECIFICATION_OR_TYPE = element.GG;
          data.UNIT = element.Unit;
          data.MANUFACTURING_ENT_NAME = element.Manufacturing;
          data.AUTH = element.AUTH;
          data.APPLY_QTY = element.TempletQty;
          json.push(data);
        });
        KeeptListDeta(json)
          .then((res) => {
            console.log(res);
            this.$message.success('添加成功');
            loading.close();
            this.$emit('ApplyTempPageChange', false);
          })
          .catch((err) => {
            console.log(err);
            this.$message.error(err);
            loading.close();
          });
        console.log(json);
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

.ks-scan-code-rec-good-page {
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

.ks-scan-code-rec-good-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.ks-scan-code-rec-good-top {
  flex: 1 1 46%;
  display: flex;
  min-height: 0;
  min-width: 0;
}

.ks-scan-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid $line;
  overflow: hidden;
}

.ks-scan-pane--left {
  flex: 0 0 46%;
  max-width: 46%;
  border-right: none;
}

.ks-scan-pane--right {
  flex: 1 1 0;
}

.ks-scan-pane--bottom {
  flex: 1 1 54%;
  border-top: none;
}

/* 左右共用同一标题栏高度，保证表头顶齐 */
.ks-scan-pane__head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 8px;
  box-sizing: border-box;
  background: $head-bg;
  border-bottom: 1px solid $line;
  overflow: hidden;
}

.ks-scan-pane__title {
  flex: none;
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  color: $title;
  white-space: nowrap;
}

.ks-scan-pane__tools {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.ks-scan-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ks-scan-code-rec-good-footer {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 4px 8px;
  border-top: 1px solid $line;
  background: $head-bg;
}

/* 表格密度 */
.ks-scan-code-rec-good-page >>> .el-table th.el-table__cell,
.ks-scan-code-rec-good-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.ks-scan-code-rec-good-page >>> .el-table th .cell,
.ks-scan-code-rec-good-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.ks-scan-code-rec-good-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.ks-scan-code-rec-good-page >>> .el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfc;
}

/* 分页压成一条矮行 */
.ks-scan-code-rec-good-page >>> .ele-pro-table .el-pagination {
  margin: 0;
  padding: 1px 4px 0;
  font-size: 12px;
  font-weight: normal;
  line-height: 20px;
  white-space: nowrap;
  height: 22px;
  overflow: hidden;
}

.ks-scan-code-rec-good-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

.ks-scan-code-rec-good-page >>> .el-pagination button,
.ks-scan-code-rec-good-page >>> .el-pagination span:not([class*='suffix']),
.ks-scan-code-rec-good-page >>> .el-pagination .el-pager li {
  height: 20px;
  min-width: 20px;
  line-height: 20px;
  font-size: 12px;
}

.ks-scan-code-rec-good-page >>> .el-pagination .el-input__inner {
  height: 20px;
  line-height: 20px;
}

.ks-scan-code-rec-good-page >>> .el-pagination .el-select .el-input {
  width: 84px;
  margin: 0 2px;
}

.ks-scan-code-rec-good-page >>> .el-button--mini {
  padding: 5px 8px;
}

.ks-scan-code-rec-good-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.ks-scan-code-rec-good-page >>> .spd-table-panel__wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}

/* 避免 .spd-page 全局 width:max-content 把窄列撑出横条 */
.ks-scan-code-rec-good-page >>> .ele-pro-table .el-table,
.ks-scan-code-rec-good-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}
</style>
