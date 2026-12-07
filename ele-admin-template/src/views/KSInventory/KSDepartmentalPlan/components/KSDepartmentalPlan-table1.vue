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
      <!-- 操作列 -->
      <!-- 操作列：只外露一个主操作（打印，各状态都有），其余全部折叠进「更多」 -->
      <!--
        操作列：只外露一个主操作，其余折叠进「更多」。
        两点约束：
        1. 该行只有一个可用操作时，不渲染「更多」——避免出现点了没反应的死按钮；
        2. 「更多」用 popover + append-to-body，菜单挂到 body，
           否则会被表格单元格的 overflow:hidden 裁掉，表现为「点不开」。
      -->
      <template v-slot:action="{ row }">
        <span class="plan-ops">
          <el-link
            v-for="op in inlineOps(row)"
            :key="op.key"
            :type="op.danger ? 'danger' : 'primary'"
            :underline="false"
            class="plan-ops__btn"
            @click="op.run(row)"
          >
            {{ op.label }}
          </el-link>

          <el-popover
            v-if="moreOps(row).length"
            trigger="click"
            placement="bottom-end"
            :width="120"
            :append-to-body="true"
            popper-class="plan-ops-pop"
          >
            <div
              v-for="op in moreOps(row)"
              :key="op.key"
              class="plan-ops__item"
              :class="{ 'is-danger': op.danger }"
              @click="op.run(row)"
            >
              {{ op.label }}
            </div>
            <span slot="reference" class="plan-ops__more" title="更多操作">
              <i class="el-icon-more"></i>
            </span>
          </el-popover>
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
    ReturnInitState,
    ApplyPlanUpdateRemarks,
    createApplyDateExcel,
    stzxMonthPlanJYPrint
  } from '@/api/KSInventory/KSDepartmentalPlan';
  import { openExcelFile, formatPlanDateTime } from '../utils';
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
    computed: {
      showStzxPrint() {
        return ['stzx', 'stzl'].includes(this.$HOME_HP);
      }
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
            // 原 188px 平铺 4 个带图标的链接；现在只放 1~2 个文字操作，超出的折叠，宽度收到 108
            width: 120,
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
        lastWhere: null
      };
    },
    mounted() {
      this.$bus.$on('handleCommand', (data) => {
        // this.RenderTabel = !this.RenderTabel;

        this.reload();
        this.RenderTabel = false;
        // 建议加上 nextTick 微任务
        // 否则在同一事件内同时将tableShow设置false和true有可能导致组件渲染失败
        this.$nextTick(function () {
          // 加载
          this.RenderTabel = true;
        });
      });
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
      getSearchWhere(where = {}) {
        var Dept_Two_CodeStr = '';
        var userDeptList = this.$store.state.user.info.userDept || [];
        for (let i = 0; i < userDeptList.length; i++) {
          Dept_Two_CodeStr =
            Dept_Two_CodeStr + userDeptList[i].Dept_Two_Code + ',';
        }
        if (!Dept_Two_CodeStr) {
          const deptNow = this.$store.state.user.info?.DeptNow?.Dept_Two_Code;
          if (deptNow) Dept_Two_CodeStr = deptNow + ',';
        }
        return {
          ...where,
          DeptCode: Dept_Two_CodeStr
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
        let data = SerachPlanList({ page, limit, where, order }).then((res) => {
          var tData = {
            count: res.total,
            list: res.result
          };
          if (
            this.current &&
            Array.isArray(res.result) &&
            res.result.length > 0
          ) {
            let tmp = null;
            res.result.forEach((item, index) => {
              if (this.current.PlanNum == item.PlanNum) {
                tmp = item;
              }
            });
            this.onCurrentChange(tmp);
          }

          return tData;
        });
        return data;
      },
      /* 刷新表格 */
      reload(where) {
        const nextWhere = where || this.lastWhere || this.$refs.search?.where;
        this.$refs.table.reload({ page: 1, where: nextWhere });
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
      /**
       * 单行的可用操作列表。第一个作为外露的主操作，其余进「更多」。
       * 打印是所有状态都有的非破坏性动作，固定排第一，保证每行都有可见操作。
       */
      rowOps(row) {
        const ops = [
          { key: 'print', label: '打印', run: (r) => this.printPlan(r) }
        ];
        if (this.showStzxPrint) {
          ops.push({
            key: 'printJhd',
            label: '计划单打印',
            run: (r) => this.printPlanJhd(r)
          });
        }
        if (row.State == 1) {
          ops.push({
            key: 'unsubmit',
            label: '取消提交',
            run: (r) => this.ReturnStateBtn(r)
          });
        }
        if (row.State == 0) {
          ops.push({
            key: 'del',
            label: '删除',
            danger: true,
            run: (r) => {
              this.$confirm('确定删除该申领单？', '提示', { type: 'warning' })
                .then(() => this.remove(r))
                .catch(() => {});
            }
          });
        }
        return ops;
      },
      /** 直接显示的按钮：≤2 个全显示，≥3 个只留第一个（打印），其余折叠 */
      inlineOps(row) {
        const ops = this.rowOps(row);
        return ops.length > 2 ? ops.slice(0, 1) : ops;
      },
      /** 折叠进「更多」的按钮 */
      moreOps(row) {
        const ops = this.rowOps(row);
        return ops.length > 2 ? ops.slice(1) : [];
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
          deptTwoCode: this.$store.state.user.info.DeptNow.Dept_Two_Code
        };
        SearchHistoryConsumedAndPurchaseDept(data)
          .then((res) => {
            const row = res.result?.[0];
            if (!row) return;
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
      printPlanJhd(row) {
        if (!row?.PlanNum) {
          this.$message.warning('请先选择申领单');
          return;
        }
        const loading = this.$loading({ lock: true, text: '生成中...' });
        stzxMonthPlanJYPrint(row.PlanNum)
          .then((res) => {
            if (res.code == 301) {
              this.$alert(res.msg || '打印失败', '提示');
              return;
            }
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
      },
      ReturnStateBtn(data) {
        // var IDs = data.PlanNum;
        // var IDStr = IDs + ',';
        // IDs.forEach((item) => {
        //   IDStr += item + ',';
        // });
        // IDStr.substring(0, IDStr.length - 1);

        var data2 = {
          IDs: data.PlanNum
        };
        const loading = this.$messageLoading('正在保存。。。');
        ReturnInitState(data2)
          .then((res) => {
            loading.close();
            this.$message.success(res.msg);
            this.reload();
            // this.$forceUpdate();
            // this.key += 1;
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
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
      if (this.showStzxPrint) {
        const actionCol = this.columns.find((col) => col.columnKey === 'action');
        if (actionCol) actionCol.width = 360;
      }
      // this.getdatasource();
      this.GetConsume();
    },
    // 取消监听bus事件
    destroyed() {
      // 取消对handleCommand事件的监听
      this.$bus.$off('handleCommand');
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
  padding-top: 0;
  padding-bottom: 0;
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
  gap: 8px;
  white-space: nowrap;
}

.plan-ops__btn {
  font-size: 13px;
  font-weight: 400;
}

.plan-ops__more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-left: 2px;
  border-radius: 3px;
  color: #909399;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.plan-ops__more:hover {
  background: #f2f3f5;
  color: #409eff;
}
</style>

<style>
/*
  以下是全局样式：操作列的「更多」菜单通过 append-to-body 挂到 body 上，
  scoped 样式覆盖不到，所以放在非 scoped 块里，并用 popper-class 限定作用域。
*/
.plan-ops-pop.el-popover {
  min-width: 0;
  padding: 4px 0;
  border-radius: 4px;
}

.plan-ops-pop .plan-ops__item {
  padding: 0 14px;
  height: 32px;
  line-height: 32px;
  font-size: 13px;
  color: #303133;
  cursor: pointer;
  white-space: nowrap;
}

.plan-ops-pop .plan-ops__item:hover {
  background: #f2f3f5;
  color: #14ae78;
}

.plan-ops-pop .plan-ops__item.is-danger {
  color: #e34d4f;
}

.plan-ops-pop .plan-ops__item.is-danger:hover {
  background: #fdf0f0;
  color: #c93b3d;
}
</style>

