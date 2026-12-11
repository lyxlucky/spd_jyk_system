<template>
  <div v-if="RenderTabel" class="ks-dept-plan-main">
    <div class="spd-panel spd-panel--search">
      <div class="spd-panel__head spd-panel__head--split">
        <span>查询条件</span>
        <span class="spd-panel__head-meta plan-month-totals">
          当月-申报总金额:{{ applyPlanSbz }}
          消耗总金额:{{ applyPlanXhz }}
          消耗/计划:{{ applyPlanBl }}
        </span>
      </div>
      <KSDepartmentalPlan-search
        @search="reload"
        @created="reloadCreated"
        @exportData="exportData"
        @showReceive="showReceiveVisible = true"
        ref="search"
      />
    </div>

    <div class="spd-panel spd-table-panel">
      <div class="spd-panel__head">申领计划单列表</div>
      <div class="spd-table-panel__wrap">
        <!-- 数据表格 -->
        <ele-pro-table
          :key="key"
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          :reserve-selection="true"
          highlight-current-row
          :row-key="(row) => row.PlanNum"
          :toolkit="['columns', 'fullscreen']"
          :header-overflow-hidden="false"
          :rowClickChecked="true"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          :needPage="false"
          :height="tableHeight"
          :full-height="fsHeight"
          cache-key="KSDepartmentalPlanMainTable_v2"
          @fullscreen-change="onTableFullscreen"
          @current-change="onCurrentChange"
        >
          <!-- 表头工具栏 -->
          <!-- <template v-slot:toolbar>
        <label
          >当月-申报总金额:{{ applyPlanSbz }}&nbsp;&nbsp;消耗总金额:{{
            applyPlanXhz
          }}&nbsp;&nbsp;消耗/计划:{{ applyPlanBl }}</label
        >
      </template> -->

      <template v-slot:State="{ row }">
        <el-tag size="mini" v-if="row.State == 0" type="primary">新增</el-tag>
        <el-tag size="mini" v-else-if="row.State == 1" type="warning"
          >已提交</el-tag
        >
        <el-tag size="mini" v-else-if="row.State == 2" type="primary"
          >配送中</el-tag
        >
        <el-tag
          size="mini"
          v-else-if="row.State == 5"
          type="primary"
          color="#2ee693"
          >已审核</el-tag
        >
        <el-tag size="mini" v-else-if="row.State == -6" type="danger"
          >未审批</el-tag
        >
        <el-tag
          size="mini"
          v-else-if="row.State == 10"
          type="primary"
          color="#e60000"
          style="color: white"
          >强制结束</el-tag
        >
        <el-tag
          size="mini"
          v-else-if="
            (row.State == 6 || row.State == 4) &&
            row.SUM_Left_Apply_Qty == row.SUM_Apply_Qty
          "
          type="success"
          >已审批</el-tag
        >
        <el-tag
          size="mini"
          v-else-if="
            row.SUM_Left_Apply_Qty > 0 &&
            row.SUM_Left_Apply_Qty != row.SUM_Apply_Qty
          "
          type="danger"
          >未收全</el-tag
        >
        <el-tag
          size="mini"
          v-else-if="row.SUM_Left_Apply_Qty == 0"
          type="success"
          >已收全</el-tag
        >
      </template>
      <template v-slot:BZ="{ row }">
        <el-link
          v-if="row.BZ == null || row.BZ === ''"
          type="primary"
          @click="OpenUpdateRemarksBox(row)"
          >无</el-link
        >
        <el-tag v-else type="primary" size="mini" @click="OpenUpdateRemarksBox(row)">{{
          row.BZ
        }}</el-tag>
      </template>
      <template v-slot:action="{ row }">
        <span class="plan-ops">
          <el-link
            type="primary"
            :underline="false"
            class="plan-ops__btn"
            @click="printPlan(row)"
          >打印</el-link>
          <el-link
            v-if="canDeletePlan(row)"
            type="danger"
            :underline="false"
            class="plan-ops__btn"
            @click="confirmRemove(row)"
          >删除</el-link>
        </span>
      </template>
        </ele-pro-table>
      </div>
    </div>
    <ApplyPlanReceiveDialog
      :visible.sync="showReceiveVisible"
      @done="reload()"
    />
  </div>
</template>

<script>
  import KSDepartmentalPlanSearch from './KSDepartmentalPlan-search.vue';
  import ApplyPlanReceiveDialog from './ApplyPlanReceiveDialog.vue';
  import {
    SerachPlanList,
    DeletePlanList,
    SearchHistoryConsumedAndPurchaseDept,
    ApplyPlanUpdateRemarks,
    createApplyDateExcel
  } from '@/api/KSInventory/KSDepartmentalPlan';
  import {
    openExcelFile,
    formatPlanDateTime,
    resolvePlanQueryDeptCode
  } from '../utils';
  import { getDeptAuthVarNew } from '@/api/KSInventory/KSInventoryBasicData';
  import { exportToExcel } from '@/utils/excel-util';
  import tableFullscreen from '@/mixins/table-fullscreen';
  import paneTableHeight from '../paneTableHeight';
  export default {
    name: 'KSDepartmentalPlanTable',
    mixins: [tableFullscreen, paneTableHeight],
    props: ['IsReload'],
    components: {
      KSDepartmentalPlanSearch,
      ApplyPlanReceiveDialog
    },
    data() {
      return {
        // 表格列配置
        columns: [
          // {
          //   columnKey: 'selection',
          //   type: 'selection',
          //   width: 45,
          //   align: 'center',
          //   fixed: 'left'
          // },
          {
            columnKey: 'index',
            type: 'index',
            label: '序',
            width: 45,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            columnKey: 'action',
            label: '操作',
            width: 88,
            align: 'center',
            resizable: false,
            slot: 'action',
            showOverflowTooltip: false,
            className: 'action-col'
          },
          {
            prop: 'SCIENTIFIC_TYPE',
            label: '类型',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            formatter: (row, column, cellValue) => {
              if (row?.SCIENTIFIC_ID && row.SCIENTIFIC_ID !== 'null') {
                return '科研计划';
              }
              return '普通计划';
            }
          },
          {
            prop: 'PlanNum',
            label: '申领单号',
            align: 'left',
            showOverflowTooltip: true,
            minWidth: 110
          },

          {
            // prop: 'State',
            label: '状态',

            align: 'center',
            showOverflowTooltip: true,
            width: 80,
            slot: 'State'
            // formatter: (row, column, cellValue) => {
            //   if (cellValue === '0') {
            //     return '新增';
            //   } else if (cellValue === '1') {
            //     return '已提交';
            //   } else if (cellValue === '2') {
            //     return '配送中';
            //   } else if (cellValue === '5') {
            //     return '已审核';
            //   } else if (cellValue === '10') {
            //     return '强制结束';
            //   } else if (cellValue === '6' || cellValue === '4') {
            //     return '已审批';
            //   } else {
            //     return '配送中';
            //   }
            // }
          },
          {
            prop: 'DEPT_TWO_NAME',
            label: '科室名称',

            align: 'left',
            showOverflowTooltip: true,
            minWidth: 190
          },
          {
            prop: 'REGION_NAME',
            label: '库区',

            align: 'left',
            showOverflowTooltip: true,
            minWidth: 75
          },
          {
            prop: 'SUM_Apply_Qty',
            label: '申请总数',
            align: 'right',
            showOverflowTooltip: true,
            width: 84
          },
          {
            prop: 'QUANITY',
            label: '已收货总数',
            align: 'right',
            showOverflowTooltip: true,
            width: 96
          },
          {
            prop: 'Operater',
            label: '申领人',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80
          },
          {
            prop: 'PlanTime',
            label: '申领时间',
            align: 'center',
            showOverflowTooltip: true,
            width: 160,
            formatter: (row, column, cellValue) => {
              return formatPlanDateTime(cellValue);
            }
          },
          {
            prop: 'TOEXAMINEMAN',
            label: '审核人',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80
          },
          {
            prop: 'Toexamine_Time',
            label: '审核时间',
            align: 'center',
            showOverflowTooltip: true,
            width: 160,
            formatter: (row, column, cellValue) => {
              return formatPlanDateTime(cellValue);
            }
          },
          {
            prop: 'APPROVALMAN',
            label: '审批人',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80
          },
          {
            prop: 'Approval_Time',
            label: '审批时间',
            align: 'center',
            showOverflowTooltip: true,
            width: 160,
            formatter: (row, column, cellValue) => {
              return formatPlanDateTime(cellValue);
            }
          },
          {
            prop: 'BZ',
            slot: 'BZ',
            label: '备注',
            align: 'left',
            showOverflowTooltip: true,
            width: 84
          }
        ],
        pageSize: 9999999,
        pagerCount: 5,
        pageSizes: [20, 50, 100, 9999999],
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
        applyPlanSbz: 0,
        applyPlanXhz: 0,
        applyPlanBl: '0%',
        key: 0,
        RenderTabel: true,
        showReceiveVisible: false,
        lastWhere: null,
        listQuerySeq: 0,
        preferNewest: false
      };
    },
    mounted() {
      this.$bus.$on('handleCommand', this.handleDeptChange);
    },
    methods: {
      getPlanStateText(row) {
        if (row.State == 0) {
          return '新增';
        }
        if (row.State == 1) {
          return '已提交';
        }
        if (row.State == 2) {
          return '配送中';
        }
        if (row.State == 5) {
          return '已审核';
        }
        if (row.State == -6) {
          return '未审批';
        }
        if (row.State == 10) {
          return '强制结束';
        }
        if (
          (row.State == 6 || row.State == 4) &&
          row.SUM_Left_Apply_Qty == row.SUM_Apply_Qty
        ) {
          return '已审批';
        }
        if (
          row.SUM_Left_Apply_Qty > 0 &&
          row.SUM_Left_Apply_Qty != row.SUM_Apply_Qty
        ) {
          return '未收全';
        }
        if (row.SUM_Left_Apply_Qty == 0) {
          return '已收全';
        }
        return row.State;
      },
      handleDeptChange() {
        this.lastWhere = null;
        this.onCurrentChange(null);
        this.RenderTabel = false;
        // 建议加上 nextTick 微任务
        // 否则在同一事件内同时将tableShow设置false和true有可能导致组件渲染失败
        this.$nextTick(() => {
          // 加载
          this.RenderTabel = true;
          this.$nextTick(() => {
            this.GetConsume();
          });
        });
      },
      getSearchWhere(where = {}) {
        return {
          ...where,
          DeptCode: resolvePlanQueryDeptCode(
            this.$store.state.user.info,
            where.deptScope
          )
        };
      },
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        // 首查 where 常为空，回落到搜索栏默认条件（近三个月申领开始/结束）
        const searchWhere = this.$refs.search?.where || {};
        where = this.getSearchWhere({
          ...searchWhere,
          ...(where || {})
        });
        this.lastWhere = where;
        // 列表 SQL 很重。创建成功后的刷新若和进页时的查询重叠，
        // 先发出的那次后返回会把新单盖掉，所以只采纳最后一次请求。
        const seq = ++this.listQuerySeq;
        const selectNewest = this.preferNewest;
        this.preferNewest = false;
        return SerachPlanList({ page, limit, where, order }).then((res) => {
          if (seq !== this.listQuerySeq) return new Promise(() => {});
          const list = Array.isArray(res.result) ? res.result : [];
          if (selectNewest && list.length) {
            const newest = list[0];
            this.$nextTick(() => {
              if (seq !== this.listQuerySeq) return;
              if (this.$refs.table && this.$refs.table.setCurrentRow) {
                this.$refs.table.setCurrentRow(newest);
              }
              this.onCurrentChange(newest);
            });
          } else if (this.current) {
            let tmp = null;
            list.forEach((item) => {
              if (this.current.PlanNum == item.PlanNum) {
                tmp = item;
              }
            });
            this.onCurrentChange(tmp);
          }
          return {
            count: res.total,
            list
          };
        }).catch((err) => {
          if (seq !== this.listQuerySeq) return new Promise(() => {});
          return Promise.reject(err);
        });
      },
      /* 刷新表格 */
      reload(where) {
        const nextWhere = where || this.lastWhere || this.$refs.search?.where;
        this.$refs.table.reload({ page: 1, where: nextWhere });
      },
      /* 创建成功后刷新，并选中按申领时间倒序的第一条 */
      reloadCreated(where) {
        this.preferNewest = true;
        this.reload(where);
      },
      exportData(where) {
        const loading = this.$messageLoading('正在导出数据...');
        const exportColumns = [
          {
            prop: 'SCIENTIFIC_TYPE',
            label: '类型',
            excelConfig: {
              formatter: (row) => {
                if (row?.SCIENTIFIC_ID && row.SCIENTIFIC_ID !== 'null') {
                  return '科研计划';
                }
                return '普通计划';
              }
            }
          },
          { prop: 'PlanNum', label: '申领单号', excelConfig: { width: 18 } },
          {
            prop: 'State',
            label: '状态',
            excelConfig: {
              formatter: (row) => this.getPlanStateText(row)
            }
          },
          { prop: 'DEPT_TWO_NAME', label: '科室名称', excelConfig: { width: 18 } },
          { prop: 'REGION_NAME', label: '库区' },
          { prop: 'Operater', label: '申领人' },
          {
            prop: 'PlanTime',
            label: '申领时间',
            excelConfig: {
              width: 20,
              formatter: (row, column, cellValue) => {
                return formatPlanDateTime(cellValue);
              }
            }
          },
          { prop: 'TOEXAMINEMAN', label: '审核人' },
          {
            prop: 'Toexamine_Time',
            label: '审核时间',
            excelConfig: {
              width: 20,
              formatter: (row, column, cellValue) => {
                return formatPlanDateTime(cellValue);
              }
            }
          },
          { prop: 'APPROVALMAN', label: '审批人' },
          {
            prop: 'Approval_Time',
            label: '审批时间',
            excelConfig: {
              width: 20,
              formatter: (row, column, cellValue) => {
                return formatPlanDateTime(cellValue);
              }
            }
          },
          { prop: 'BZ', label: '备注', excelConfig: { width: 20 } },
          { prop: 'SUM_Apply_Qty', label: '申请总数' },
          { prop: 'QUANITY', label: '已收货总数' }
        ];
        SerachPlanList({
          page: 1,
          limit: 9999999,
          where: this.getSearchWhere(where),
          order: {}
        })
          .then((res) => {
            const list = res.result || [];
            if (!list.length) {
              this.$message.warning('没有数据可导出');
              return;
            }
            exportToExcel(list, exportColumns, '申领单列表');
            this.$message.success('导出成功');
          })
          .catch((err) => {
            this.$message.error(err.message || '导出失败');
          })
          .finally(() => {
            loading.close();
          });
      },
      reload2() {
        this.$refs.search.search();
      },
      onDone(res) {
        // console.log('res:', res);
        // 例如选中第一条数据
        if (res.data?.length) {
          this.$refs.table.setCurrentRow(res.data[0]);
        }
      },
      onSelectionChange(selection) {
        this.selection = selection;
      },
      onCurrentChange(current) {
        this.current = current;
        this.$emit('getCurrent', current);
      },
      /** 删除接口只接受新增(0)、已提交(1)、已审核(5)；已审批(6)等不显示 */
      canDeletePlan(row) {
        const state = String(row?.State ?? '');
        return state === '0' || state === '1' || state === '5';
      },
      confirmRemove(row) {
        this.$confirm('确定删除该申领单？', '提示', { type: 'warning' })
          .then(() => this.remove(row))
          .catch(() => {});
      },
      /* 删除数据 */
      remove(row) {
        const loading = this.$loading({ lock: true });
        DeletePlanList(row)
          .then((res) => {
            this.$message.success(res.msg);
            loading.close();
            // this.$refs.table.reRenderTable();
            this.reload();
            this.$forceUpdate();
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
          });
      },
      GetConsume() {
        var data = {
          deptTwoCode: this.$store.state.user.info?.DeptNow?.Dept_Two_Code || ''
        };
        SearchHistoryConsumedAndPurchaseDept(data)
          .then((res) => {
            const row = res.result?.[0];
            if (!row) {
              this.applyPlanSbz = 0;
              this.applyPlanXhz = 0;
              this.applyPlanBl = '0%';
              this.$refs.search?.checkApplyLimit(0, 0);
              return;
            }
            this.applyPlanSbz = row.Purchase_Cost.toFixed(2);
            this.applyPlanXhz = row.Consumed_Cost.toFixed(2);
            if (row.Purchase_Cost > 0) {
              this.applyPlanBl =
                ((row.Consumed_Cost / row.Purchase_Cost) * 100).toFixed(2) + '%';
            } else {
              this.applyPlanBl = '0%';
            }
            this.$refs.search?.checkApplyLimit(row.Consumed_Cost, row.Purchase_Cost);
          })
          .catch((err) => {
            console.log(err);
          });
      },
      printPlan(row) {
        if (!row?.PlanNum) {
          this.$message.warning('请先选择申领单');
          return;
        }
        const loading = this.$loading({ lock: true, text: '生成中...' });
        createApplyDateExcel(row.PlanNum, row.DEPT_TWO_NAME)
          .then((res) => {
            openExcelFile(res.msg);
          })
          .catch((err) => {
            this.$message.error(err.message || '打印失败');
          })
          .finally(() => loading.close());
      },
      OpenUpdateRemarksBox(row) {
        this.$prompt('请输入备注信息', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputValue: row.BZ || ''
        })
          .then(({ value }) => {
            const loading = this.$messageLoading('备注提交中..');
            ApplyPlanUpdateRemarks({
              ApplyPlanNum: row.PlanNum,
              Remarks: value
            })
              .then((res) => {
                loading.close();
                this.$message.success('备注成功');
                this.reload();
              })
              .catch((err) => {
                loading.close();
                this.$message.error(err.message || '备注失败');
              });
          })
          .catch(() => {
            this.$message({
              type: 'info',
              message: '取消备注'
            });
          });
      }
    },
    watch: {
      IsReload() {
        if (this.IsReload == true) {
          this.reload(); // 调用刷新表格的方法
        }
      }
    },
    created() {
      localStorage.setItem('KSDepartmentalPlanMainTable_v2Size', JSON.stringify('mini'));
      // this.getdatasource();
      this.GetConsume();
    },
    // 取消监听bus事件
    destroyed() {
      // 取消对handleCommand事件的监听
      this.$bus.$off('handleCommand', this.handleDeptChange);
    }
  };
</script>

<style scoped>
.ks-dept-plan-main {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

/* 查询面板不要 overflow:visible：右侧统计文案一行放不下时会漏到外层，
   直接把整页撑出横向滚动条，看起来就像查询区底下多了一条突兀的条。 */
.ks-dept-plan-main >>> .spd-panel--search {
  max-width: 100%;
  overflow: hidden;
}

.ks-dept-plan-main >>> .spd-panel__body {
  max-width: 100%;
}

.ks-dept-plan-main >>> .spd-panel__head--split {
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: baseline;
}

.ks-dept-plan-main >>> .spd-panel__head-meta.plan-month-totals {
  flex: 1 1 240px;
  min-width: 0;
  text-align: right;
  line-height: 1.4;
  white-space: normal;
}

/* 查询单行；放不下横向滚动，避免换行把上区表体继续压矮 */
.ks-dept-plan-main >>> .ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.ks-dept-plan-main >>> .ele-form-search .el-form-item {
  flex-shrink: 0;
  margin-bottom: 0;
}

.ks-dept-plan-main > .spd-panel--search {
  flex: none;
}

.ks-dept-plan-main > .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ks-dept-plan-main >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.ks-dept-plan-main >>> .ele-pro-table {
  height: 100%;
}

.ks-dept-plan-main >>> .el-table th .cell {
  white-space: nowrap;
}

.ks-dept-plan-main >>> .ele-table-tool-default {
  padding: 2px 0 0 4px;
}

.ks-dept-plan-main >>> .ele-table-tool .ele-table-tool-title {
  margin: 0;
}

.ks-dept-plan-main >>> .action-col .cell {
  line-height: 23px;
  padding: 0 4px;
  white-space: nowrap;
}

.plan-month-totals {
  font-weight: 700;
}

/* 操作列：主操作 + 「更多」，单行不换行 */
.plan-ops {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
}

.plan-ops__btn {
  font-size: 12px;
  font-weight: 400;
}
</style>

