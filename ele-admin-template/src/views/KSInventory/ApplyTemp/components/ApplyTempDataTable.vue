<template>
  <div class="apply-temp-data-table">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <ApplyTempDataSearch
        ref="Apply"
        @search="reload"
        @addTempVar="$emit('addTempVar')"
        @saveApplyNum="saveApplyNum"
        @removeBatch="removeBatch"
        :IntroduceUserDefinedTempSearch="IntroduceUserDefinedTempSearch"
        @exportData="exportData"
        :ApplyTempTableDataSearch="ApplyTempTableDataSearch"
        :selection="selection"
        @showEditReoad="showEditReoad"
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
          highlight-current-row
          :toolkit="['columns', 'fullscreen']"
          :header-overflow-hidden="false"
          :height="tableHeight"
          full-height="calc(100vh - 100px)"
          style="background: #fff;"
          :rowClickCheckedIntelligent="false"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next, sizes"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          cache-key="ApplyTempDetailTableV2"
          @selection-change="onSelectionChange"
        >
          <!-- 操作列 -->
          <template v-slot:TempletQty="{ row }">
            <el-input
              style="width: 90%"
              v-model="row.TempletQty"
              :min="0"
              :max="999999999"
              :step="1"
              size="mini"
            />
          </template>
          <template v-slot:AUTH="{ row }">
            <el-input
              style="width: 120px"
              v-model="row.AUTH"
              :min="0"
              :max="999999999"
              :step="1"
              size="mini"
            />
          </template>
          <template v-slot:DEPT_ZDY_VARIETIE_CODE="{ row }">
            <el-link type="primary" :underline="false" @click="openZdyCodeEdit(row)">
              {{ row.DEPT_ZDY_VARIETIE_CODE == null ? '未定义' : row.DEPT_ZDY_VARIETIE_CODE }}
            </el-link>
          </template>
          <template v-slot:action="{ row }">
            <el-popconfirm
              class="ele-action"
              title="确定要删除此品种？"
              @confirm="remove(row)"
            >
              <template v-slot:reference>
                <el-link type="danger" :underline="false" icon="el-icon-delete">
                  删除
                </el-link>
              </template>
            </el-popconfirm>
          </template>
        </ele-pro-table>
      </div>
    </div>

    <el-dialog
      :title="(zdyEditRow?.VarName || '') + ' 自定义编码'"
      :visible.sync="zdyEditVisible"
      width="520px"
      append-to-body
      @closed="onZdyEditClosed"
    >
      <el-input
        v-model="zdyEditValue"
        type="textarea"
        :rows="6"
        placeholder="请输入自定义编码"
      />
      <span slot="footer">
        <el-button size="mini" @click="zdyEditVisible = false">取消</el-button>
        <el-button
          type="primary"
          size="mini"
          :loading="zdyEditSaving"
          @click="saveZdyCode"
        >
          确定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import ApplyTempDataSearch from './ApplyTempDataSearch.vue';
  import { utils, writeFile } from 'xlsx';
  import { HOME_HP } from '@/config/setting';
  import {
    SerachTempletDeta,
    DeleteTempletDeta,
    addDPET_ZDY_INFO
  } from '@/api/KSInventory/ApplyTemp';
  import paneTableHeight from '../paneTableHeight';

  export default {
    name: 'ApplyTempDataTable',
    mixins: [paneTableHeight],
    props: {
      ApplyTempTableData: { default: null },
      IntroduceUserDefinedTempSearch: { default: null },
      hideSearch: { type: Boolean, default: false }
    },
    components: {
      ApplyTempDataSearch
    },
    data() {
      return {
        zdyEditVisible: false,
        zdyEditSaving: false,
        zdyEditRow: null,
        zdyEditValue: '',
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
            columnKey: 'index',
            type: 'index',
            label: '序',
            width: 45,
            align: 'center',
            fixed: 'left',
            showOverflowTooltip: true
          },
          {
            columnKey: 'TempletQty',
            slot: 'TempletQty',
            label: '模板申领数量',
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left',
            minWidth: 140
          },
          {
            prop: 'VarName',
            label: '品种全称',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            prop: 'GG',
            label: '型号/规格',
            align: 'center',
            showOverflowTooltip: true,
            width: 120
          },

          {
            prop: 'Unit',
            label: '单位',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 60
          },
          {
            prop: 'Price',
            label: '中标价',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80,
            formatter: (row, column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'Manufacturing',
            label: '生产企业名称',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 180,
            show: this.isHideDeptSup
          },
         
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            prop: 'DEPT_ZDY_VARIETIE_CODE',
            label: '自定义编码',
            slot: 'DEPT_ZDY_VARIETIE_CODE',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110
          },
          {
            prop: 'Used_Name',
            label: '常用名',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'BigBoxCount',
            label: '大包装数量',

            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            show: true
          },
          {
            prop: 'MinBoxCount',
            label: '中包装数量',

            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            show: true
          },
          {
            prop: 'SUPPLIER_NAME',
            label: '供应商',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 208
          },
          {
            prop: 'DeptQty',
            label: '科室库存',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80
          },
          {
            prop: 'StockQty',
            label: '中心库库存',

            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'Day_Consume_Qty',
            label: '平均使用数量',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'Day_Consume_Qty2',
            label: '上月使用数量',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'ZB',
            label: '是否中标',

            align: 'center',
            showOverflowTooltip: true,
            minWidth: 70,
            formatter: (row, column, cellValue) => {
              if (cellValue == 0) {
                return '否';
              } else if (cellValue == 1) {
                return '是';
              } else {
                return '未知';
              }
            }
          },
          {
            prop: 'PAG_TYPE',
            label: '包装规格',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110
          },
          {
            columnKey: 'AUTH',
            prop: 'AUTH',
            slot: 'AUTH',
            label: '排序',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 75
          },
          {
            columnKey: 'action',
            label: '操作',
            width: 80,
            align: 'center',
            resizable: false,
            slot: 'action',
            showOverflowTooltip: true,
            className: 'action-col'
          }
        ],
        pageSize: 9999999,
        pagerCount: 5,
        pageSizes: [20, 50, 100, 9999999],
        selection: [],
        current: null,
        showEdit: false,
        showImport: false,
        data: [],
        isHideDeptSup: true
      };
    },
    methods: {
      showDialogTableVisible() {
        this.$refs.Apply.showDialogTableVisible();
      },
      showDialogTableVisible2() {
        this.$refs.Apply.showDialogTableVisible2();
      },
      saveApplyNum() {
        this.$refs.Apply.saveApplyNum();
      },
      exportChildData() {
        this.$refs.Apply.exportData();
      },
      removeBatch() {
        this.$refs.Apply.removeBatch();
      },
      // 检查是否需要隐藏生产企业名称列
      checkHideManufacturingColumn() {
        const homehp = HOME_HP;
        let isHideDeptSup = true;
        console.log('HOME_HP:', homehp);
        if (homehp == "csyy" || homehp == "stzx" || homehp == "stse" || homehp == "stzl" || homehp == "stzyyy" || homehp == "fsdwrmyy") {
          isHideDeptSup = false;
        }
        this.isHideDeptSup = isHideDeptSup;
        console.log('isHideDeptSup:', isHideDeptSup);

        // 找到生产企业名称列并设置show属性
        const manufacturingColumn = this.columns.find(col => col.prop === 'Manufacturing');
        if (manufacturingColumn) {
          manufacturingColumn.show = isHideDeptSup;
        }
      },
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        where.DeptCode = this.$store.state.user.info.DeptNow.Dept_Two_Code;
        where.UserId = this.$store.state.user.info.ID;
        where.TempletMasteID = this.ApplyTempTableData.ID;
        where.PlanNum = this.IntroduceUserDefinedTempSearch?.PlanNum;
        let data = SerachTempletDeta({ page, limit, where, order }).then(
          (res) => {
            let list = res.result || [];
            // 后端固定排序，自定义编码在前端按 asc/desc 排序
            if (order && order.sort === 'DEPT_ZDY_VARIETIE_CODE' && order.order) {
              const dir =
                order.order === 'desc' || order.order === 'descending' ? -1 : 1;
              list = list.slice().sort((a, b) => {
                const va = a.DEPT_ZDY_VARIETIE_CODE || '';
                const vb = b.DEPT_ZDY_VARIETIE_CODE || '';
                return (
                  String(va).localeCompare(String(vb), 'zh', {
                    numeric: true,
                    sensitivity: 'base'
                  }) * dir
                );
              });
            }
            var tData = {
              count: res.total,
              list
            };
            this.$nextTick(() => {
              this.$refs.table.toggleAllSelection();
            });
            return tData;
          }
        );
        return data;
      },
      /* 刷新表格 */
      reload(where) {
        // console.log(this.ApplyTempTableData);
        // console.log(this.$store.state.user.info);
        this.$refs.table.reload({ page: 1, where: where });
      },
      openZdyCodeEdit(row) {
        this.zdyEditRow = row;
        this.zdyEditValue =
          row.DEPT_ZDY_VARIETIE_CODE == null ? '' : String(row.DEPT_ZDY_VARIETIE_CODE);
        this.zdyEditVisible = true;
      },
      onZdyEditClosed() {
        this.zdyEditRow = null;
        this.zdyEditValue = '';
        this.zdyEditSaving = false;
      },
      saveZdyCode() {
        if (!this.zdyEditRow) return;
        const deptCode =
          this.zdyEditRow.DeptCode ||
          this.$store.state.user.info.DeptNow.Dept_Two_Code;
        const varietieCode = this.zdyEditRow.VarID || this.zdyEditRow.VARIETIE_CODE;
        if (!deptCode || !varietieCode) {
          this.$message.error('缺少科室或品种信息，无法保存');
          return;
        }
        this.zdyEditSaving = true;
        addDPET_ZDY_INFO({
          DEPT_TWO_CODE: deptCode,
          VARIETIE_CODE: varietieCode,
          DEPT_ZDY_VARIETIE_CODE: this.zdyEditValue
        })
          .then((res) => {
            this.zdyEditSaving = false;
            this.$message.success(res.msg || '编辑成功');
            this.zdyEditVisible = false;
            this.reload();
          })
          .catch((err) => {
            this.zdyEditSaving = false;
            this.$message.error(err.message || err);
          });
      },
      remove(row) {
        var data = {
          ID: row.ID
        };

        const loading = this.$messageLoading('删除中...');
        DeleteTempletDeta(data)
          .then((res) => {
            loading.close();
            this.$message(res.msg);
            this.reload();
          })
          .catch((err) => {
            loading.close();
            this.$message(err);
          });
      },
      onSelectionChange(selection) {
        this.selection = selection;
        this.$emit('selectionData', selection);
      },
      showEditReoad(data) {
        if (data == false) {
          var where = {
            DeptCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
            UserId: this.$store.state.user.info.ID,
            TempletMasteID: this.ApplyTempTableData.ID
          };
          this.$refs.table.reload({ page: 1, where: where });
        }
      },
      exportData(data) {
        const loading = this.$messageLoading('正在导出数据...');
        this.$refs.table.doRequest(({ where, order }) => {
          where = data;
          where.DeptCode = this.$store.state.user.info.DeptNow.Dept_Two_Code;
          where.UserId = this.$store.state.user.info.ID;
          where.TempletMasteID = this.ApplyTempTableData.ID;
          SerachTempletDeta({
            page: 1,
            limit: 999999,
            where: where,
            order: order
          })
            .then((res) => {
              loading.close();
              const array = [
                [
                  '品种编码',
                  '自定义编码',
                  '模板申领数量',
                  '排序',
                  '品种全称',
                  '常用名',
                  '规格/型号',
                  '单位',
                  '结算价',
                  '生产企业名称',
                  '供应商',
                  '科室库存',
                  '散货库存',
                  '平均使用数量',
                  '包装规格',
                  '是否中标'
                ]
              ];
              res.result.forEach((d) => {
                if (d.ZB == 0) {
                  d.ZB = '否';
                } else if (d.ZB == 1) {
                  d.ZB = '是';
                } else {
                  d.ZB = '未知';
                }
                array.push([
                  d.VARIETIE_CODE_NEW,
                  d.DEPT_ZDY_VARIETIE_CODE == null
                    ? '未定义'
                    : d.DEPT_ZDY_VARIETIE_CODE,
                  d.TempletQty,
                  d.AUTH,
                  d.VarName,
                  d.Used_Name,
                  d.GG,
                  d.Unit,
                  d.Price,
                  d.Manufacturing,
                  d.SUPPLIER_NAME,
                  d.DeptQty,
                  d.StockQty,
                  d.Day_Consume_Qty,
                  d.PAG_TYPE,
                  d.ZB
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
                '科室申领模板品种.xlsx'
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
      ApplyTempTableDataSearch() {
        return this.ApplyTempTableData;
      },
      // pageSize(){
      //   return localStorage.getItem('SerachTempletDetaPageSize')?localStorage.getItem('SerachTempletDetaPageSize'):10
      // }
    },
    watch: {
      ApplyTempTableDataSearch() {
        var where = {
          DeptCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
          UserId: this.$store.state.user.info.ID,
          TempletMasteID: this.ApplyTempTableData.ID
        };
        this.$refs.table.reload({ page: 1, where: where });
      }
    },
    created() {
      localStorage.setItem('ApplyTempDetailTableV2Size', JSON.stringify('mini'));
      // this.getdatasource();
      this.checkHideManufacturingColumn();
    }
  };
</script>

<style scoped lang="scss">
.apply-temp-data-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.apply-temp-data-table >>> .spd-panel--search {
  flex: none;
}

.apply-temp-data-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.apply-temp-data-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.apply-temp-data-table >>> .ele-pro-table {
  height: 100%;
}

.apply-temp-data-table >>> .el-table th .cell {
  white-space: nowrap;
}

.apply-temp-data-table >>> .ele-table-tool-default {
  padding: 2px 0 0 4px;
}

.apply-temp-data-table >>> .ele-table-tool .ele-table-tool-title {
  margin: 0;
}

.apply-temp-data-table >>> .action-col .cell {
  line-height: 18px;
  padding-top: 0;
  padding-bottom: 0;
}
</style>