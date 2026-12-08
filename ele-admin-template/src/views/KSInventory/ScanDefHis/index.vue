<template>
  <div class="ele-body spd-page scan-def-his-page">
    <div class="scan-def-his-layout">
      <div class="scan-def-his-top">
        <el-alert
          v-if="msgTip"
          class="scan-advice"
          :title="msgTip"
          type="warning"
          show-icon
          :closable="false"
          aria-live="polite"
        />
        <div
          v-if="['stzl', 'stzx'].includes(HOME_HP) || ENV == 'development'"
          class="spd-panel__head spd-panel__head--split"
        >
          <span class="scan-def-his-meta">
            <span class="spd-panel__head-meta bind-machine">
              当前设备：{{ bindMachine || '暂无' }}
            </span>
          </span>
        </div>
        <user-search
          @search="reload"
          @getMsgTip="getMsgTip"
          @exportData="exportData"
          :selection="selection"
        />
      </div>
      <div class="scan-def-his-pane__body">
        <div class="spd-panel spd-table-panel">
          <div class="spd-table-panel__wrap">
            <ele-pro-table
              ref="table"
              class="data-table"
              size="mini"
              border
              stripe
              title="定数码消耗列表"
              tool-class="spd-panel__head"
              :toolkit="['columns']"
              :header-overflow-hidden="false"
              :height="tableHeight"
              :pageSize="pageSize"
              :pageSizes="pageSizes"
              :columns="columns"
              :datasource="datasource"
              :selection.sync="selection"
              @selection-change="onSelectionChange"
              @done="done"
              cache-key="ScanDefHisTable"
            />
          </div>
        </div>
      </div>
    </div>
    <user-edit :visible.sync="showEdit" :data="current" @done="reload" />
  </div>
</template>

<script>
  import { mapMutations } from 'vuex';
  import { utils, writeFile } from 'xlsx';
  import UserSearch from './components/user-search.vue';
  import UserEdit from './components/user-edit.vue';
  import { SerachDef2Consume4PDA } from '@/api/KSInventory/ScanDefHis';
  import { HOME_HP } from '@/config/setting';
  import paneTableHeight from './paneTableHeight';
  export default {
    name: 'ScanDefHis',
    mixins: [paneTableHeight],
    components: {
      UserSearch,
      UserEdit
      // UserImport
    },
    data() {
      return {
        // 表格列配置
        columns: [
          {
            columnKey: 'selection',
            type: 'selection',
            width: 45,
            align: 'center',
            fixed: 'left'
          },
          {
            label: '序',
            columnKey: 'index',
            type: 'index',
            width: 45,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          // {
          //   columnKey: 'action',
          //   label: '操作',
          //   width: 120,
          //   align: 'center',
          //   resizable: false,
          //   slot: 'action',
          //   showOverflowTooltip: true,
          //   fixed: 'left'
          // },
          {
            prop: 'Def_No_Pkg_Code',
            label: '定数码',
            align: 'center',
            showOverflowTooltip: true,
            width: 150
          },
          {
            prop: 'Dept_Two_Name',
            label: '二级科室名称',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 130
          },
          {
            prop: 'REGION_NAME',
            label: '库区',
            align: 'center',
            showOverflowTooltip: true,
            width: 76
          },
          {
            prop: 'Varietie_Code_New',
            label: '品种编码',
            align: 'center',
            showOverflowTooltip: true,
            width: 132
          },
          {
            prop: 'Varietie_Name',
            label: '品种名称',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            prop: 'Specification_Or_Type',
            label: '规格/型号',
            align: 'center',
            showOverflowTooltip: true,
            width: 200
          },
          {
            prop: 'Supplier_Name',
            label: '供应商名称',
            minWidth: 208,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'Unit',
            label: '单位',
            align: 'center',
            showOverflowTooltip: true,
            width: 76
          },
          {
            prop: 'Dept_Two_Code',
            label: '二级科室编码',
            align: 'center',
            showOverflowTooltip: true,
            width: 180
          },
          {
            prop: 'Coefficient',
            label: '系数',
            align: 'center',
            showOverflowTooltip: true,
            width: 80
          },
          {
            prop: 'Batch',
            label: '批号',
            align: 'center',
            showOverflowTooltip: true,
            width: 150
          },
          {
            prop: 'Last_Update_Time',
            label: '上架时间',
            align: 'center',
            showOverflowTooltip: true,
            width: 150,
            formatter: (_row, _column, cellValue) => {
              return cellValue.replace('T', ' ');
            }
          },
          
          {
            // slot: 'zkDay',
            columnKey: 'stockDays',
            label: '在库天数',
            align: 'center',
            width: 100,
            showOverflowTooltip: true,
            formatter(row, column, cellValue, index) {
              var bvp_date = row.Last_Update_Time.substr(0, 10);
              var this_date = new Date(bvp_date).getTime();
              var nowDate = new Date().getTime();
              return (
                parseInt(
                  ((nowDate - this_date) / (60 * 60 * 24 * 1000)).toFixed(0)
                ) + '天'
              );
            }
          },
          {
            prop: 'Stock_State',
            label: '上架状态',
            width: 120,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == 0) {
                cellValue = '已退货';
              } else if (cellValue == 1) {
                cellValue = '已上架';
              } else if (cellValue == 2) {
                cellValue = '已锁定';
              } else if (cellValue == 3) {
                cellValue = '已出库';
              } else {
                cellValue = '未知';
              }
              return cellValue;
            }
          },
          {
            prop: 'Batch_Validity_Period',
            label: '有效期',
            width: 150,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              return cellValue.replace('T', ' ');
            }
          },
          {
            prop: 'Batch_Production_Date',
            label: '生产日期',
            width: 150,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              return cellValue.replace('T', ' ');
            }
          },
          {
            prop: 'Supply_Price',
            label: '结算价',
            width: 80,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'Contract_Code',
            label: '合同编码',
            width: 150,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'Serial_Number',
            label: 'sn码',
            width: 220,
            align: 'center',
            showOverflowTooltip: true
          }
        ],
        pageSize: 20,
        pageSizes: [10, 20, 50, 100, 9999999],
        pagerCount: 5,
        // 表格选中数据
        selection: [],
        // 当前编辑数据
        current: null,
        // 是否显示编辑弹窗
        showEdit: false,
        // 是否显示导入弹窗
        showImport: false,
        // datasource: [],
        data: [],
        msgTip: '',
        bindMachine: ''
      };
    },
    methods: {
      ...mapMutations({
        setBindMachine: 'scanDefHis/setBindMachine'
      }),
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        where = where || {};
        where.sourceFrom = this.$store.state.user.info.DeptNow.Dept_Two_Code;
        return SerachDef2Consume4PDA({ page, limit, where, order })
          .then((res) => {
            return {
              count: res.total || 0,
              list: res.result || []
            };
          })
          .catch((err) => {
            this.$message.error(err.message || '查询失败');
            return { count: 0, list: [] };
          });
      },
      done(res, curr, count) {
        this.$nextTick(() => {
          this.$refs.table.toggleAllSelection();
        });
      },
      /* 刷新表格 */
      reload(where) {
        this.$refs.table.reload({ page: 1, where: where });
      },
      /* 打开编辑弹窗 */
      openEdit(row) {
        this.current = row;
        this.showEdit = true;
      },
      /* 打开导入弹窗 */
      openImport() {
        this.showImport = true;
      },
      onSelectionChange(selection) {
        this.selection = selection;
      },
      getMsgTip(data) {
        this.msgTip = data;
      },
      exportData(data) {
        const loading = this.$messageLoading('正在导出数据...');
        this.$refs.table.doRequest(({ where, order }) => {
          where = data;
          where.sourceFrom = this.$store.state.user.info.DeptNow.Dept_Two_Code;
          SerachDef2Consume4PDA({
            page: 1,
            limit: 999999,
            where: where,
            order: order
          })
            .then((res) => {
              loading.close();
              const array = [
                [
                  '定数码',
                  '二级科室名称',
                  '品种编码',
                  '品种名称',
                  '规格/型号',
                  '单位',
                  '二级科室编码',
                  '系数',
                  '批号',
                  '上架时间',
                  '在库天数',
                  '上架状态',
                  '有效期',
                  '生产日期',
                  '结算价',
                  '合同编码',
                  '供应商名称',
                  'sn码'
                ]
              ];
              res.result.forEach((d) => {
                // 在库天数
                var bvp_date = d.Last_Update_Time.substr(0, 10);
                var this_date = new Date(bvp_date).getTime();
                var nowDate = new Date().getTime();
                var InDay =
                  parseInt(
                    ((nowDate - this_date) / (60 * 60 * 24 * 1000)).toFixed(0)
                  ) + '天';

                //上架状态
                var Stock_State = '';
                if (d.Stock_State == 0) {
                  Stock_State = '已退货';
                } else if (d.Stock_State == 1) {
                  Stock_State = '已上架';
                } else if (d.Stock_State == 2) {
                  Stock_State = '已锁定';
                } else if (d.Stock_State == 3) {
                  Stock_State = '已出库';
                } else {
                  Stock_State = '未知';
                }
                array.push([
                  d.Def_No_Pkg_Code,
                  d.Dept_Two_Name,
                  d.Varietie_Code_New,
                  d.Varietie_Name,
                  d.Specification_Or_Type,
                  d.Unit,
                  d.Dept_Two_Code,
                  d.Coefficient,
                  d.Batch,
                  d.Last_Update_Time,
                  InDay,
                  Stock_State,
                  d.Batch_Validity_Period,
                  d.Batch_Production_Date,
                  d.Supply_Price,
                  d.Contract_Code,
                  d.Supplier_Name,
                  d.Serial_Number
                  // this.$util.toDateString(d.createTime)
                ]);
              });
              writeFile(
                {
                  SheetNames: ['Sheet1'],
                  Sheets: {
                    Sheet1: utils.aoa_to_sheet(array)
                  }
                },
                '科室定数码消耗.xlsx'
              );
              this.$message.success('导出成功');
            })
            .catch((e) => {
              loading.close();
              this.$message.error(e.message);
            });
        });
      }
    },
    computed: {
      HOME_HP() {
        return HOME_HP;
      },
      ENV(){
        return process.env.NODE_ENV
      },
    },
    created() {
      // this.getdatasource();
      // console.log(this.$store.state.user.info)
      this.$nextTick(() => {
        this.$refs.table.toggleAllSelection();
      });
    },
    beforeDestroy() {
      this.$bus.$off('bindMachine');
    },
    mounted() {
      this.$bus.$on('bindMachine', (data) => {
        this.bindMachine = data;
        this.setBindMachine(data);
      });
    }
  };
</script>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.scan-def-his-page {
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

.scan-def-his-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  border: 1px solid $line;
}

.scan-def-his-top {
  flex: none;
  min-width: 0;
}

.scan-def-his-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.scan-def-his-page >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.scan-def-his-page >>> .spd-panel--search {
  border-bottom: 1px solid $line;
}

.scan-def-his-page >>> .spd-panel__head {
  padding: 4px 10px;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.scan-def-his-page >>> .spd-panel__body {
  padding: 4px 8px 2px;
}

.scan-def-his-pane__body > .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.scan-def-his-page >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.scan-def-his-page >>> .ele-pro-table {
  height: 100%;
}

.scan-def-his-page >>> .el-button--mini {
  padding: 5px 8px;
}

.scan-def-his-page >>> .el-table th.el-table__cell,
.scan-def-his-page >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.scan-def-his-page >>> .el-table th .cell,
.scan-def-his-page >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.scan-def-his-page >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.scan-def-his-page >>> .ele-pro-table .el-pagination {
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

.scan-def-his-page >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.scan-def-his-page >>> .el-pagination button,
.scan-def-his-page >>> .el-pagination span:not([class*='suffix']),
.scan-def-his-page >>> .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.scan-def-his-page >>> .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.scan-def-his-page >>> .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.scan-def-his-page >>> .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.scan-def-his-page >>> .el-pagination .el-pagination__sizes,
.scan-def-his-page >>> .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.scan-def-his-page >>> .ele-pro-table .el-table,
.scan-def-his-page >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}

.scan-def-his-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-weight: normal;
}

.scan-advice {
  margin: 0;
  border: none;
  border-bottom: 1px solid #e6a23c;
  border-radius: 0;
}

.scan-advice >>> .el-alert__title {
  color: #854900;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.bind-machine {
  font-size: 13px;
}
</style>
