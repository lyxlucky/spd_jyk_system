<template>
  <div class="dept-plan-declaration-bottom">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <DeptPlanDeclarationBottomTableSearch
        @uploadSuccess="uploadSuccess"
        @search="reload"
        @ClickReload="ClickReload"
        :DeptPlanDeclarationTopTableCurrent="DeptPlanDeclarationTopTableCurrent"
        :selection="selection"
        :current="current"
        @showEditReoad="showEditReoad"
        :datasourceList="datasourceList"
        @exportData="exportData"
        @exportPrintSheet="exportPrintSheet"
        @deleteBottomTableItems="deleteBottomTableItems"
        @excelBottomTable="ExcelBottomPlanTable"
        :TopTableSelection="TopTableSelection"
        @addPlanItemDone="reload"
      />
    </div>

    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          :toolbar="false"
          :header-overflow-hidden="false"
          :height="tableHeight"
          highlight-current-row
          :rowClickChecked="true"
          :rowClickCheckedIntelligent="false"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next, sizes"
          :columns="columns"
          :datasource="datasource"
          :initLoad="false"
          :current.sync="current"
          :selection.sync="selection"
          @selection-change="onSelectionChange"
          cache-key="DeptPlanDeclarationBottomTable"
        >
          <!-- <template v-slot:toolbar>
        <DeptPlanDeclarationBottomTableSearch
          @uploadSuccess="uploadSuccess"
          @search="reload"
          @ClickReload="ClickReload"
          :DeptPlanDeclarationTopTableCurrent="
            DeptPlanDeclarationTopTableCurrent
          "
          :selection="selection"
          :current="current"
          @showEditReoad="showEditReoad"
          :datasourceList="datasourceList"
          @exportData="exportData"
          @exportPrintSheet="exportPrintSheet"
          @deleteBottomTableItems="deleteBottomTableItems"
          @excelBottomTable="ExcelBottomPlanTable"
          :TopTableSelection="TopTableSelection"
          @addPlanItemDone="reload"
        />
      </template> -->

          <!--
        
        <template v-slot:DEPT_ZDY_VARIETIE_CODE="{ row }">
        <el-tag v-if="row.DEPT_ZDY_VARIETIE_CODE == null" type="danger">未定义</el-tag>
        <el-tag v-else type="ifno">{{ row.DEPT_ZDY_VARIETIE_CODE }}</el-tag>
      </template> 
    -->

          <!-- <template v-slot:PLAN_NUM="{ row }">
        <el-input-number style="width: 130px" v-model="row.PLAN_NUM" :min="0" :max="999999999"></el-input-number>
        <el-link type="primary" style="padding-left: 10px;" :underline="false" icon="el-icon-position" @click="submit(row)">
            提交
        </el-link>
      </template> -->
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
  import DeptPlanDeclarationBottomTableSearch from './DeptPlanDeclarationBottomTableSearch.vue';
  import { API_BASE_URL, BACK_BASE_URL } from '@/config/setting';
  import { utils, writeFile } from 'xlsx';
  import { UpdateApplyPlanBZ } from '@/api/KSInventory/KSDepartmentalPlan';
  import {
    getDeptPlanBottomTableData,
    ExcelDeptPlanTableBottom,
    ExcelPrintDeptPlanTableBottom,
    deleteDeptPlanBottomTableDataItem,
    ExceTablePlan,
    updateDeptPlanTablePlanNum
  } from '@/api/KSInventory/DeptPlanDeclaration';
  import paneTableHeight from '../paneTableHeight';

  export default {
    name: 'DeptPlanDeclarationBottomTable',
    mixins: [paneTableHeight],
    props: {
      DeptPlanDeclarationTopTableCurrent: { default: null },
      TopTableSelection: { default: () => [] },
      hideSearch: { type: Boolean, default: false }
    },
    components: {
      DeptPlanDeclarationBottomTableSearch
    },
    data() {
      return {
        columns: [
          {
            columnKey: 'selection',
            type: 'selection',
            width: 45,
            align: 'center',
            fixed: 'left'
          },
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            minWidth: 120,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          // {
          //   prop: 'DEPT_ZDY_VARIETIE_CODE',
          //   label: '自定义编码',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   fixed: 'left',
          //   slot: "DEPT_ZDY_VARIETIE_CODE"
          // },
          {
            prop: 'VARIETIE_NAME',
            label: '品种名称',
            minWidth: 192,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '规格型号',
            minWidth: 160,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'UNIT',
            label: '单位',
            minWidth: 70,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'PRICE',
            label: '中标价',
            minWidth: 90,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left',
            formatter: (row, column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'PLAN_NUM',
            label: '计划数量',
            minWidth: 90,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'APPROVAL_NUMBER',
            label: '注册证号',
            minWidth: 140,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业',
            minWidth: 208,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'REMARK',
            label: '备注',
            minWidth: 110,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          }
        ],
        toolbar: false,
        pageSize: 20,
        pagerCount: 5,
        pageSizes: [20, 50, 100],
        selection: [],
        current: null,
        showEdit: false,
        showImport: false,
        datasourceList: []
      };
    },
    methods: {
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        let data = getDeptPlanBottomTableData({
          page,
          limit,
          where,
          order
        }).then((res) => {
          var tData = {
            count: res.total,
            list: res.result
          };
          this.datasourceList = res.result;
          this.emitToolbarState();
          return tData;
        });
        return data;
      },
      submit(row) {
        updateDeptPlanTablePlanNum(row)
          .then((res) => {
            this.$message.success(res.msg);
          })
          .catch((err) => {
            this.$message.error(err.msg);
          });
      },
      /* 刷新表格 */
      reload(where) {
        this.$refs.table.reload({ page: 1, where: where });
      },
      ClickReload(IsReload) {
        this.$emit('IsReload', IsReload);
      },
      remove(row) {
        console.log(row);
      },
      onSelectionChange(selection) {
        this.selection = selection;
        this.emitToolbarState();
      },
      emitToolbarState() {
        this.$emit('syncToolbarState', {
          selection: this.selection,
          current: this.current,
          datasourceList: this.datasourceList
        });
      },
      showEditReoad(data) {
        if (data == false) {
          var where = {
            DEPT_PLAN_NEW_MAIN_ID: this.DeptPlanDeclarationTopTableCurrent.ID
          };
          this.$refs.table.reload({ page: 1, where: where });
        }
      },
      OpenUpApplyPlanBZBox(ID) {
        this.$prompt('请输入备注信息', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        })
          .then(({ value }) => {
            const loading = this.$messageLoading('备注提交中..');
            var data = {
              ID,
              REMARK: value
            };
            UpdateApplyPlanBZ(data).then((res) => {
              if (res.code == 200) {
                this.$message({
                  type: 'success',
                  message: '备注成功'
                });
              } else {
                this.$message({
                  type: 'error',
                  message: res.message
                });
              }
              loading.close();
              this.reload();
            });
          })
          .catch(() => {
            this.$message({
              type: 'info',
              message: '取消备注'
            });
          });
      },
      exportData() {
        const loading = this.$messageLoading('正在导出数据...');
        this.$refs.table.doRequest(({ where, order }) => {
          ExcelDeptPlanTableBottom({
            where: where,
            order: order
          })
            .then((res) => {
              loading.close();
              const array = [
                [
                  '序号',
                  '品种编码',
                  // '自定义编码',
                  '品种名称',
                  '规格型号',
                  '单位',
                  '中标价',
                  '计划数量',
                  '注册证号',
                  '生产企业',
                  '备注'
                ]
              ];
              res.result.forEach((d) => {
                if (d.DEPT_ZDY_VARIETIE_CODE == null) {
                  d.DEPT_ZDY_VARIETIE_CODE = '未定义';
                }
                array.push([
                  d.ID,
                  d.VARIETIE_CODE_NEW,
                  // d.DEPT_ZDY_VARIETIE_CODE,
                  d.VARIETIE_NAME,
                  d.SPECIFICATION_OR_TYPE,
                  d.UNIT,
                  d.PRICE,
                  d.PLAN_NUM,
                  d.APPROVAL_NUMBER,
                  d.MANUFACTURING_ENT_NAME,
                  d.REMARK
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
                '科室计划明细.xlsx'
              );
              this.$message.success('导出成功');
            })
            .catch((e) => {
              loading.close();
              this.$message.error(e.message);
            });
        });
      },
      exportPrintSheet() {
        ExcelPrintDeptPlanTableBottom({
          where: this.where
        }).then((res) => {
          var url = `${BACK_BASE_URL}/Excel/files/${res.msg}`;
          window.open(url.replace('/undefined', ''));
        });
      },
      deleteBottomTableItems(data) {
        deleteDeptPlanBottomTableDataItem(data).then((res) => {
          if (res.code == 200) {
            this.$message({
              type: 'success',
              message: '删除成功'
            });
            this.reload();
          } else {
            this.$message({
              type: 'error',
              message: res.message
            });
          }
        });
      },
      //导出计划表
      ExcelBottomPlanTable(data) {
        ExceTablePlan(data)
          .then((res) => {
            var url = `${BACK_BASE_URL}/Excel/files/${res.msg}`;
            window.open(url.replace('/undefined', ''));
          })
          .catch((e) => {
            this.$message.error(e.message);
          });
      },
      uploadSuccess() {
        this.$refs.table.reload();
      }
    },
    computed: {
      // DeptPlanDeclarationTopTableSearch() {
      //   return this.DeptPlanDeclarationTopTableCurrent;
      // }
    },
    watch: {
      current() {
        this.emitToolbarState();
      },
      DeptPlanDeclarationTopTableCurrent() {
        if (this.DeptPlanDeclarationTopTableCurrent != null) {
          let where = {
            DEPT_PLAN_NEW_MAIN_ID: this.DeptPlanDeclarationTopTableCurrent.ID
          };
          this.$store.commit(
            'user/setDeptPlanNewMainId',
            where.DEPT_PLAN_NEW_MAIN_ID
          );
          this.$refs.table.reload({ page: 1, where: where });
        }
      }
      // DeptPlanDeclarationTopTableSearch() {
      //   this.$forceUpdate();
      //   if (this.DeptPlanDeclarationTopTableCurrent) {
      //     var where = {
      //       DEPT_PLAN_NEW_MAIN_ID: this.DeptPlanDeclarationTopTableCurrent.ID
      //     };
      //     // this.$store.commit('user/setDeptPlanNewMainId', where.DEPT_PLAN_NEW_MAIN_ID);
      //   }
      //   this.$refs.table.reload({ page: 1, where: where });
      // }
    },
    created() {
      localStorage.setItem('DeptPlanDeclarationBottomTableSize', JSON.stringify('mini'));
      // this.getdatasource();
    },
    beforeDestroy() {
      this.$bus.$off('bottomTableReload');
    },
    mounted() {
      this.$bus.$on('bottomTableReload', () => {
        this.reload();
      });
    }
  };
</script>

<style scoped>
.dept-plan-declaration-bottom {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.dept-plan-declaration-bottom >>> .spd-panel--search {
  flex: none;
}

.dept-plan-declaration-bottom >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dept-plan-declaration-bottom >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.dept-plan-declaration-bottom >>> .ele-pro-table {
  height: 100%;
}
</style>
