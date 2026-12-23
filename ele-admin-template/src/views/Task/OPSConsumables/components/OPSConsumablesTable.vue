<template>
  <div class="ele-box">
    <!-- 数据表格 -->
    <ele-pro-table
      size="mini"
      ref="table"
      :initLoad="false"
      @row-click="handleRowClick"
      :columns="columns"
      height="50vh"
      :datasource="datasource"
      :row-class-name="tableRowClassName"
      :pageSize="pageSize"
      :pageSizes="pageSizes"
      highlight-current-row
      :needPage="true"
      :selection.sync="selection"
      @selection-change="handleSelectionChange"
    >
      <template v-slot:ACTION="{ row }">
        <el-button
          size="mini"
          icon="el-icon-edit"
          @click="handleEditItem(row)"
          type="primary"
          >修改</el-button
        >
      </template>

      <template v-slot:toolbar>
        <el-form :inline="true" :model="where" size="mini">
          <el-form-item label="手术开始">
            <el-date-picker
              v-model="where.SSRQ_start_time"
              type="date"
              placeholder="开始日期"
              value-format="yyyy-MM-dd"
              style="width: 140px"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="-">
            <el-date-picker
              v-model="where.SSRQ_end_time"
              type="date"
              placeholder="结束日期"
              value-format="yyyy-MM-dd"
              style="width: 140px"
            ></el-date-picker>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-select
              v-model="where.MZZY"
              placeholder="请选择术间"
              clearable
              style="width: 100px"
              @change="changeMZZY"
            >
              <el-option
                v-for="item in MZZYOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-select
              v-model="where.IS_ADD"
              placeholder="添加状态"
              clearable
              style="width: 100px"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="已添加" value="1"></el-option>
              <el-option label="未添加" value="0"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            style="margin-right: 16px; margin-bottom: 8px"
            label="打印状态2"
          >
            <el-select
              v-model="where.IS_PRINT2"
              placeholder="打印状态2"
              clearable
              style="width: 100px"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="未打印" value="0"></el-option>
              <el-option label="已打印" value="1"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item
            style="margin-right: 16px; margin-bottom: 8px"
            label="是否临时"
          >
            <el-select
              v-model="where.IS_LS"
              placeholder="是否临时"
              clearable
              style="width: 100px"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="临时" value="1"></el-option>
              <el-option label="非临时" value="0"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            style="margin-right: 16px; margin-bottom: 8px"
            label="是否作废"
          >
            <el-select
              v-model="where.ZFBZ"
              placeholder="是否作废"
              clearable
              style="width: 100px"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="未作废" value="0"></el-option>
              <el-option label="已作废" value="1"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            label="科室"
            style="margin-right: 16px; margin-bottom: 8px"
          >
            <el-input
              v-model="where.KSMC"
              placeholder="科室名称"
              clearable
              style="width: 140px"
            ></el-input>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-input
              v-model="where.BRXM_OR_SSMC"
              placeholder="请输入患者姓名或手术名称"
              clearable
              style="width: 200px"
            ></el-input>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-input
              v-model="where.SSBH"
              placeholder="手术编号"
              clearable
              style="width: 140px"
            ></el-input>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-input
              v-model="where.SSTH"
              placeholder="手术台号"
              clearable
              style="width: 140px"
            ></el-input>
          </el-form-item>
          <el-form-item style="margin-right: 16px; margin-bottom: 8px">
            <el-input
              v-model="where.SSFJ"
              placeholder="手术房间"
              clearable
              style="width: 140px"
            ></el-input>
          </el-form-item>
          <el-form-item style="margin-bottom: 8px">
            <el-button
              type="primary"
              icon="el-icon-search"
              @click="reload"
              style="margin-right: 8px"
              >查询</el-button
            >

            <el-button
              type="primary"
              icon="el-icon-download"
              @click="handlePrint"
              style="margin-right: 8px"
              >打印</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-shopping-bag-1"
              @click="handleAddByReserve"
              style="margin-right: 8px"
              >按预约添加拣配</el-button
            >
            <el-button
              :type="nonNextDayOnly ? 'success' : 'primary'"
              icon="el-icon-date"
              @click="handleNonNextDay"
              style="margin-right: 8px"
              >非次日订单 {{ nonNextDayCount }}</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-bell"
              @click="openNotifyDialog"
              style="margin-right: 8px"
              >变更通知 {{ todayNotifyCount }}</el-button
            >
            <el-button type="primary" @click="handleExport">导出</el-button>
            <el-button type="primary" @click="handleExportCurrent"
              >打印2</el-button
            >
            <el-button type="primary" @click="handleShowSummary"
              >查看汇总</el-button
            >
            <el-button type="warning" @click="returnJp" icon="el-icon-back"
              >拣配回退</el-button
            >
            <el-button type="success" @click="singFinish" icon="el-icon-check"
              >临时单处理完成</el-button
            >
          </el-form-item>
        </el-form>
      </template>

      <template v-slot:IS_PRINT2="{ row }">
        <el-tag :type="row.IS_PRINT2 == '1' ? 'success' : 'danger'" size="mini">
          {{ row.IS_PRINT2 == '1' ? '已打印' : '未打印' }}
        </el-tag>
      </template>
    </ele-pro-table>
    <!-- </el-card> -->
    <UpdateUserInfoDialog
      @reload="reload"
      :visible.sync="updateUserInfoDialogVisible"
    ></UpdateUserInfoDialog>
    <SummaryDialog
      :visible.sync="summaryDialogVisible"
      :selectedSSBH="summarySSBH"
    ></SummaryDialog>
    <SurgeryChangeNotifyDialog
      :visible.sync="notifyDialogVisible"
      @close="loadTodayNotifyCount"
    ></SurgeryChangeNotifyDialog>
  </div>
</template>

<script>
  import UpdateUserInfoDialog from './UpdateUserInfoDialog';
  import SummaryDialog from './SummaryDialog';
  import SurgeryChangeNotifyDialog from './SurgeryChangeNotifyDialog';
  import { BACK_BASE_URL } from '@/config/setting';
  import { exportToExcel } from '@/utils/excel-util.js';
  import {
    getBdSzYyHisSs,
    getSurgeryChangeNotifyList,
    GetBdszZgsjMainPsDelExcel,
    GetBdszZgsjMainPsDelExcelDetail,
    addBdszZqsjMainPsDelByReserve,
    returnJp,
    singFinish
  } from '@/api/Task/OPSConsumables';
  export default {
    name: 'OPSConsumablesTable',
    components: {
      UpdateUserInfoDialog,
      SummaryDialog,
      SurgeryChangeNotifyDialog
    },
    data() {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      // 计算近3天的日期范围
      const threeDaysAgo = new Date(today);
      threeDaysAgo.setDate(today.getDate() - 2); // 减2天，加上今天就是3天

      return {
        currentRow: null,
        selection: [], // 选中的行
        summaryDialogVisible: false, // 汇总对话框显示状态
        summarySSBH: [],
        // 日期选择器快捷选项
        pickerOptions: {
          shortcuts: [
            {
              text: '当天',
              onClick(picker) {
                const today = new Date();
                picker.$emit('pick', [today, today]);
              }
            },
            {
              text: '近3天',
              onClick(picker) {
                const today = new Date();
                const threeDaysAgo = new Date(today);
                threeDaysAgo.setDate(today.getDate() - 2);
                picker.$emit('pick', [threeDaysAgo, today]);
              }
            },
            {
              text: '近一周',
              onClick(picker) {
                const today = new Date();
                const weekAgo = new Date(today);
                weekAgo.setDate(today.getDate() - 6);
                picker.$emit('pick', [weekAgo, today]);
              }
            },
            {
              text: '近一个月',
              onClick(picker) {
                const today = new Date();
                const monthAgo = new Date(today);
                monthAgo.setDate(today.getDate() - 29);
                picker.$emit('pick', [monthAgo, today]);
              }
            }
          ]
        },
        // 查询参数
        where: {
          SSRQ_start_time: threeDaysAgo.toISOString().split('T')[0],
          SSRQ_end_time: today.toISOString().split('T')[0],
          MZZY: '',
          ZFBZ: '',
          IS_ADD: '',
          IS_LS: '',
          IS_PRINT2: '',
          BRXM_OR_SSMC: '',
          KSMC: '',
          SSBH: '',
          SSTH: '',
          SSFJ: ''
        },
        // 非次日订单筛选与数量
        nonNextDayOnly: false,
        nonNextDayCount: 0,
        // 变更通知历史与今日数量
        notifyDialogVisible: false,
        todayNotifyCount: 0,
        // 术间选项
        MZZYOptions: [
          { value: '', label: '全部' },
          { value: '1', label: '新增' },
          { value: '2', label: '已拣配' },
          { value: '3', label: '已交接' },
          { value: '4', label: '已完成' },
          { value: '-1', label: '已交接/已完成' }
        ],
        // 表格列配置
        columns: [
          {
            type: 'selection',
            width: 55,
            align: 'center',
            fixed: 'left'
          },
          {
            prop: 'STATE',
            label: '状态',
            align: 'center',
            width: 75,
            formatter: (row, column, cellValue) => {
              switch (cellValue) {
                case '1':
                  return '新增';
                case '2':
                  return '已拣配';
                case '3':
                  return '已交接';
                case '4':
                  return '已完成';
                default:
                  return '未知状态';
              }
            }
          },
          {
            prop: 'SSFJ',
            label: '术间',
            align: 'center',
            width: 70
          },
          {
            prop: 'SSTH',
            label: '手术台号',
            align: 'center',
            width: 75
          },
          {
            prop: 'ZYHM',
            label: '住院号码',
            align: 'center',
            width: 70
          },
          {
            prop: 'BRXM',
            label: '病人姓名',
            align: 'center',
            width: 70,
            formatter: (row, column, cellValue) => {
              return cellValue;
              // if (!cellValue) {
              //   return '';
              // }
              // if (cellValue.length == 1) {
              //   return cellValue + '*';
              // }
              // if (!cellValue || cellValue.length == 2)
              //   return cellValue[0] + '*';
              // const firstChar = cellValue[0];
              // const lastChar = cellValue[cellValue.length - 1];
              // const middleStars = '*'.repeat(cellValue.length - 2);
              // return firstChar + middleStars + lastChar;
            },
            excelConfig: {
              formatter: (cellValue) => {
                return cellValue;
              }
            }
          },
          {
            prop: 'SSMC',
            label: '手术名称',
            align: 'center',
            minWidth: 180,
            showOverflowTooltip: true,
            excelConfig: {
              wrapText: true
            }
          },
          {
            prop: 'SSRQ',
            label: '手术日期',
            align: 'center',
            sortable: true,
            width: 120,
            formatter: (row, column, cellValue, index) => {
              // return this.$util.toDateString(cellValue, 'YYYY-MM-DD HH:mm:ss');
              if (!cellValue) {
                return '';
              }
              return this.$moment(cellValue).format('YYYY-MM-DD HH:mm:ss');
            },
            showOverflowTooltip: true
          },

          {
            prop: 'SSBH',
            label: '手术编号',
            align: 'center',
            width: 70
          },
          {
            prop: 'KSMC',
            label: '科室',
            align: 'center',
            width: 70
          },
          // {
          //   prop: 'IS_PRINT2',
          //   slot: 'IS_PRINT2',
          //   label: '打印2',
          //   align: 'center',
          //   width: 70
          // },
          {
            slot: 'ACTION',
            label: '操作',
            align: 'center',
            minWidth: 120,
            excelConfig: {
              hide: true
            }
          }
        ],
        // 分页配置
        pageSize: 100,
        pageSizes: [10, 20, 30, 40, 50, 100, 999999],
        updateUserInfoDialogVisible: false
      };
    },
    methods: {
      handleEditItem(data) {
        this.$bus.$emit('OPSConsumablesTableRowCurrent', data);
        this.updateUserInfoDialogVisible = true;
      },
      tableRowClassName({ row, rowIndex }) {
        const ssbh = String(row.SSBH).trim();
        if (ssbh.toUpperCase().includes('LS')) {
          return 'danger-row';
        } else {
          return '';
        }
      },
      // 按预约添加拣配：勾选手术单号，按定数包及预约数量批量添加
      handleAddByReserve() {
        if (this.selection.length === 0) {
          this.$message.warning('请至少选择一条数据');
          return;
        }

        this.$confirm(
          `确认对勾选的 ${this.selection.length} 台手术，按定数包类型及预约数量添加拣配吗？`,
          '提示',
          { type: 'warning' }
        )
          .then(() => {
            const loading = this.$messageLoading('处理中...');
            addBdszZqsjMainPsDelByReserve({
              data: this.selection.map((item) => ({ SSBH: item.SSBH }))
            })
              .then((res) => {
                this.$message.success(res.msg || '添加成功');
                // 刷新手术列表（添加状态可能变化）
                this.reload();
                // 若当前有选中行，同步刷新下方预约明细和配送明细
                if (this.currentRow?.SSBH) {
                  this.$bus.$emit('OPSConsumablesTableRowClick', this.currentRow);
                }
              })
              .catch((err) => {
                this.$message.error(err.msg || '添加失败');
              })
              .finally(() => {
                loading.close();
              });
          })
          .catch(() => {
            this.$message.info('已取消操作');
          });
      },
      handleExportCurrent() {
        // if (!this.currentRow || Object.keys(this.currentRow).length === 0) {
        //   this.$message.error('请先选择一行数据！');
        //   return;
        // }
        if (this.selection.length == 0) {
          this.$message.error('请先选择一行数据！');
          return;
        }
        const idStr = this.selection.map((item) => `'${item.SSBH}'`).join(',');
        // let loading = this.$messageLoading('导出中');
        window.open(
          `${BACK_BASE_URL}/api/Commons/GetReportById_BJ_SHD?format=pdf&inline=true&SSBH=${idStr}`,
          '_blank'
        );
        // GetBdszZgsjMainPsDelExcelDetail({
        //   SSBH: this.currentRow?.SSBH,
        //   FYXH: this.currentRow?.FYXH
        // })
        //   .then((res) => {
        //     loading.close();
        //     const url = `${BACK_BASE_URL}/Excel/files/${res.msg}`;
        //     window.open(url.replace('/undefined', ''));
        //   })
        //   .catch(() => {
        //     loading.close();
        //     this.$message.error('导出失败！');
        //   });
      },
      handleExport() {
        let loading = this.$messageLoading('导出中');
        getBdSzYyHisSs({ page: 1, limit: 999999, where: this.where })
          .then((data) => {
            loading.close();
            exportToExcel(data.data, this.columns, '手术排期');
          })
          .catch((e) => {
            loading.close();
            this.$message.error(e.msg || '导出失败！');
          });
      },
      changeMZZY(val) {
        this.$emit('changeMZZY', val);
      },
      getInitDate() {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        return [
          yesterday.toISOString().split('T')[0],
          tomorrow.toISOString().split('T')[0]
        ];
      },
      handlePrint() {
        if (this.selection.length === 0) {
          return this.$message.error('请先选择手术数据！');
        }
        const loading = this.$loading({
          lock: true,
          text: '正在下载...',
          spinner: 'el-icon-loading',
          background: 'rgba(0, 0, 0, 0.7)'
        });
        const params = {
          items: this.selection.map((row) => ({
            SSBH: row.SSBH,
            SSTH: row.SSTH,
            ZYHM: row.ZYHM,
            BRXM: row.BRXM,
            SSMC: row.SSMC,
            SSRQ: row.SSRQ
          }))
        };
        GetBdszZgsjMainPsDelExcel(params)
          .then((res) => {
            if (res.skipcount > 0) {
              this.$message.warning(
                `有 ${res.skipcount} 台手术无配送明细，未生成打印页`
              );
            }
            var url = `${BACK_BASE_URL}/Excel/files/${res.msg}`;
            window.open(url.replace('/undefined', ''));
          })
          .catch((err) => {
            this.$message.error(err.msg || '下载失败，请稍后重试！');
          })
          .finally(() => {
            loading.close();
          });
      },
      handleRowClick(row, column, event) {
        this.currentRow = row;
        this.$bus.$emit('OPSConsumablesTableRowClick', row);
        this.$emit('TableRow1', row);
      },
      // 点击非次日订单：切换筛选，只显示手术日期不是次日的订单
      handleNonNextDay() {
        this.nonNextDayOnly = !this.nonNextDayOnly;
        this.where.IS_NOT_NEXT_DAY = this.nonNextDayOnly ? '1' : '';
        this.reload();
      },
      // 加载非次日订单数量，供按钮显示；与列表使用同一套筛选条件
      loadNonNextDayCount() {
        return getBdSzYyHisSs({
          page: 1,
          limit: 1,
          where: { ...this.where, IS_NOT_NEXT_DAY: '1' }
        })
          .then((data) => {
            this.nonNextDayCount = data.total || 0;
          })
          .catch(() => {
            this.nonNextDayCount = 0;
          });
      },
      // 加载今天的变更通知数量，供按钮显示
      loadTodayNotifyCount() {
        return getSurgeryChangeNotifyList({
          page: 1,
          limit: 1,
          where: {}
        })
          .then((data) => {
            this.todayNotifyCount = data.todaycount || 0;
          })
          .catch(() => {
            this.todayNotifyCount = 0;
          });
      },
      // 打开通知历史前刷新一次今天的数量
      openNotifyDialog() {
        this.loadTodayNotifyCount();
        this.notifyDialogVisible = true;
      },
      // 表格数据源
      datasource({ page, limit, where, order }) {
        where.MZZY = this.where.MZZY;
        where.KSMC = this.where.KSMC;
        where.IS_NOT_NEXT_DAY = this.nonNextDayOnly ? '1' : '';
        console.log(where);

        return getBdSzYyHisSs({ page, limit, where, order })
          .then((data) => {
            // 自定义排序逻辑
            const sortedList = (data.data || []).sort((a, b) => {
              const aHasLS = String(a.SSBH || '')
                .toUpperCase()
                .includes('LS'); // 请将 entryName 替换为您实际的关键字段
              const bHasLS = String(b.SSBH || '')
                .toUpperCase()
                .includes('LS'); // 请将 entryName 替换为您实际的关键字段

              // 两个都包含LS或都不包含LS - 保持原顺序
              if (aHasLS == bHasLS) return 0;
              // 仅a包含LS - a排在前面
              if (aHasLS) return -1;
              // 仅b包含LS - b排在前面
              return 1;
            });
            return {
              list: sortedList,
              count: data.total
            };
          })
          .catch(() => {
            return {
              list: [],
              count: 0
            };
          });
      },
      // 查询按钮点击事件
      reload() {
        this.$refs.table.reload({ page: 1, where: this.where });
        this.loadNonNextDayCount();
        this.loadTodayNotifyCount();
      },
      handleSelectionChange(selection) {
        this.selection = selection;
      },
      handleShowSummary() {
        // 点击时固定本次勾选范围，避免列表重绘或刷新影响正在查询的汇总。
        this.summarySSBH = this.selection
          .map((item) => item.SSBH)
          .filter((id) => id != null && String(id).trim() !== '');
        if (!this.summarySSBH.length) {
          this.$message.warning('请至少选择一条有手术编号的数据');
          return;
        }
        this.summaryDialogVisible = true;
      },
      // 拣配回退
      returnJp() {
        if (this.selection.length === 0) {
          this.$message.warning('请至少选择一条数据');
          return;
        }

        this.$confirm('确认要进行拣配回退操作吗？', '提示', {
          type: 'warning'
        })
          .then(() => {
            const loading = this.$messageLoading('处理中...');
            const requestData = {
              data: this.selection.map(item => ({
                SSBH: item.SSBH
              }))
            };

            returnJp(requestData)
              .then((res) => {
                this.$message.success(res.msg || '拣配回退成功');
                this.reload(); // 刷新表格
              })
              .catch((err) => {
                this.$message.error(err.msg || '拣配回退失败');
              })
              .finally(() => {
                loading.close();
              });
          })
          .catch(() => {
            this.$message.info('已取消操作');
          });
      },
      // 临时单处理完成
      singFinish() {
        if (this.selection.length === 0) {
          this.$message.warning('请至少选择一条数据');
          return;
        }

        this.$confirm('确认要完成临时单处理吗？', '提示', {
          type: 'warning'
        })
          .then(() => {
            const loading = this.$messageLoading('处理中...');
            const requestData = {
              data: this.selection.map(item => ({
                SSBH: item.SSBH
              }))
            };

            singFinish(requestData)
              .then((res) => {
                this.$message.success(res.msg || '临时单处理完成');
                this.reload(); // 刷新表格
              })
              .catch((err) => {
                this.$message.error(err.msg || '临时单处理失败');
              })
              .finally(() => {
                loading.close();
              });
          })
          .catch(() => {
            this.$message.info('已取消操作');
          });
      }
    },
    created() {
      // 初始化时加载数据
      // this.reload();
      this.$nextTick(() => {
        this.reload();
      });
    },
    beforeDestroy() {
      this.$bus.$off('OPSConsumablesTableRowCurrent');
    }
  };
</script>

<style lang="scss" scoped>
  .ele-box {
    background-color: white;
    height: 100%;
    box-sizing: border-box;
  }
  .ele-box .ele-box {
    padding: 10px;
  }

  .ele-box,
  .ele-box .ele-pro-table {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .ele-box .el-table {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .ele-box .el-table .el-table__body-wrapper {
    flex: 1;
    overflow: auto;
    flex-basis: 0;
    max-height: calc(100vh - 200px);
  }
  .ele-box .ele-pro-table .el-pagination {
    margin-top: 7px !important;
    padding: 0px 0;
    box-sizing: border-box;
  }

  ::v-deep(.warning-row) {
    background-color: #fdf6ec;
  }

  ::v-deep(.success-row) {
    /* background-color: #f0f9eb; */
    background-color: #f0f9eb00;
    color: #67c23a;
  }

  ::v-deep(.info-row) {
    background-color: #f4f4f5;
  }

  ::v-deep(.danger-row) > td,
  ::v-deep(.el-table--striped .danger-row.el-table__row--striped > td),
  ::v-deep(.danger-row.hover-row > td),
  ::v-deep(.danger-row:hover > td) {
    background-color: #fef0f0;
  }
</style>
