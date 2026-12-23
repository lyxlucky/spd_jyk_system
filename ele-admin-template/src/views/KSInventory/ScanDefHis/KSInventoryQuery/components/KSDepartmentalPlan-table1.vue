<template>
  <div class="">
    <KSDepartmentalPlan-search
        @exportDataExcel="exportDataExcel"
        @search="reload"
        @openEdit="openEdit"
        @addBatchInsertScanDef="addBatchInsertScanDef"
        :current="current"
        :type="TYPE"
        :sumCount="sumCount"
      />
    <!-- 数据表格 -->
    <ele-pro-table
      height="50vh"
      highlight-current-row
      @current-change="onCurrentChange"
      ref="table"
      :rowClickChecked="true"
      :stripe="true"
      :pageSize="pageSize"
      :pageSizes="pageSizes"
      :columns="columns"
      :datasource="datasource"
      :initLoad="true"
      :rowClickCheckedIntelligent="false"
      @selection-change="onSelectionChange"
      :selection.sync="selection"
      cache-key="KSInventoryBasicDataTable"
    >
      <!-- 表头工具栏 -->
      <template v-slot:toolbar>
        <!-- 搜索表单 -->
        <!-- <label>合计数量:<b>{{sumCount}}</b></label> -->
      </template>

      <template v-slot:State="{ row }">
        <el-tag v-if="row.State == 0" type="success">新增</el-tag>
        <el-tag v-if="row.State == 1">已提交</el-tag>
        <el-tag v-if="row.State == 2" type="primary">配送中</el-tag>
        <el-tag v-if="row.State == 5" type="primary" color="#2ee693"
          >已审核</el-tag
        >
        <el-tag
          v-if="row.State == 10"
          type="primary"
          color="#e60000"
          style="color: white"
          >强制结束</el-tag
        >
        <el-tag
          v-if="
            (row.State == 6 || row.State == 4) &&
            row.SUM_Left_Apply_Qty == row.SUM_Apply_Qty
          "
          type="success"
          >已审批</el-tag
        >
        <el-tag
          v-if="
            row.SUM_Left_Apply_Qty > 0 &&
            row.SUM_Left_Apply_Qty != row.SUM_Apply_Qty
          "
          type="danger"
          >未收全</el-tag
        >
        <el-tag v-if="row.SUM_Left_Apply_Qty == 0" type="success"
          >已收全</el-tag
        >
        <!-- <el-tag v-for="(item) in row" :key="item.PlanNum" size="mini" type="primary" :disable-transitions="true">
          {{ item.State }}
        </el-tag> -->
      </template>

      <template v-slot:BATCH_VALIDITY_PERIOD="{ row }">
        <!-- {{dateNow}} -->
        <!-- {{dateNow1 = row.BATCH_VALIDITY_PERIOD?'':row.BATCH_VALIDITY_PERIOD.substring(0,10)}} -->
        <!-- <el-tag v-if="row.COUNT >=1 && row.BATCH_VALIDITY_PERIOD<=dateNow1" type="info">{{(new Date(row.BATCH_VALIDITY_PERIOD)).toLocaleDateString()}}</el-tag> -->
        <el-tag
          v-if="
            row.COUNT >= 1 && dateNow1 <= row.BATCH_VALIDITY_PERIOD < dateNow2
          "
          type="danger"
          >{{
            new Date(row.BATCH_VALIDITY_PERIOD)
              .toLocaleDateString()
              .replace('/', '-')
              .replace('/', '-')
          }}</el-tag
        >

        <el-tag
          v-if="
            row.COUNT >= 1 && isExpiringWithin15Days(row.BATCH_VALIDITY_PERIOD)
          "
          type="danger"
        >
          {{
            new Date(row.BATCH_VALIDITY_PERIOD)
              .toLocaleDateString()
              .replace('/', '-')
              .replace('/', '-')
          }}
        </el-tag>

        <!-- <el-tag v-else-if="
            row.COUNT >= 1 && dateNow1 <= row.BATCH_VALIDITY_PERIOD < dateNow5
          " type="danger">{{
            new Date(row.BATCH_VALIDITY_PERIOD)
              .toLocaleDateString()
              .replace('/', '-')
              .replace('/', '-')
          }}</el-tag> -->
        <el-tag
          v-else-if="
            row.COUNT >= 1 && dateNow2 <= row.BATCH_VALIDITY_PERIOD < dateNow3
          "
          type="warning"
          >{{
            new Date(row.BATCH_VALIDITY_PERIOD)
              .toLocaleDateString()
              .replace('/', '-')
              .replace('/', '-')
          }}</el-tag
        >
        <el-tag
          v-else-if="row.COUNT >= 1 && dateNow4 <= row.BATCH_VALIDITY_PERIOD"
          type="success"
          >{{
            new Date(row.BATCH_VALIDITY_PERIOD)
              .toLocaleDateString()
              .replace('/', '-')
              .replace('/', '-')
          }}</el-tag
        >
        <el-tag v-else type="info">{{
          new Date(row.BATCH_VALIDITY_PERIOD)
            .toLocaleDateString()
            .replace('/', '-')
            .replace('/', '-')
        }}</el-tag>
      </template>

      <!-- 操作列 -->
      <!-- <template v-slot:action="{ row }"> -->
      <!-- <el-button v-if="row.COUNT >=1 && row.DEF_NO_PKG_CODE == null && TYPE != ''" size="small" type="primary" icon="" class="ele-btn-icon" @click="openEdit(row)">
          散货出库
        </el-button> -->

      <!-- <el-button :disabled="!(row.COUNT >=1 && row.DEF_NO_PKG_CODE == null && TYPE != '')" size="small" type="primary" icon="" class="ele-btn-icon" @click="openEdit(row)">
          散货出库
        </el-button> -->
      <!-- <el-button v-else disabled>
        </el-button> -->
      <!-- <el-button type="primary" size="small" @click="dialogTableVisible = true">散货出库</el-button> -->
      <!-- </template> -->

      <template v-slot:DEF_NO_PKG_CODE="{ row }">
        <el-tag
          v-if="row.COUNT >= 1 && row.DEF_NO_PKG_CODE != null"
          type="success"
          >{{ row.DEF_NO_PKG_CODE }}</el-tag
        >
        <el-tag
          v-if="row.COUNT < 1 && row.DEF_NO_PKG_CODE != null"
          type="info"
          >{{ row.DEF_NO_PKG_CODE }}</el-tag
        >
      </template>
    </ele-pro-table>

    <user-edit
      :visible.sync="showEdit"
      :data="rowData || current"
      @done="reload"
    />
  </div>
</template>

<script>
  import { mapState } from 'vuex';
  import { utils, writeFile } from 'xlsx';
  import KSDepartmentalPlanSearch from './KSDepartmentalPlan-search.vue';
  import UserEdit from './user-edit.vue';
  import dayjs from 'dayjs';
  // import { formatDate } from '@/utils/formdataify';
  import {
    SerachPlanList,
    DeletePlanList
  } from '@/api/KSInventory/KSDepartmentalPlan';
  import {
    GetJykMainShelf,
    BatchInsertScanDef2
  } from '@/api/KSInventory/KSInventoryQuery';
  export default {
    name: 'KSDepartmentalPlanTable',
    components: {
      KSDepartmentalPlanSearch,
      UserEdit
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
          //   prop: 'ID',
          //   label: 'ID',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 110,
          //   show: false
          // },
          // {
          //   columnKey: 'action',
          //   label: '操作',
          //   width: 150,
          //   align: 'center',
          //   resizable: false,
          //   slot: 'action',
          //   showOverflowTooltip: true,
          //   fixed: 'left'
          // },
          {
            prop: 'DEPT_TWO_NAME',
            label: '科室名称',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            // prop: 'DEF_NO_PKG_CODE',
            slot: 'DEF_NO_PKG_CODE',
            label: '定数码',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'VARIETIE_CODE',
            label: '品种ID',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            show: false
          },
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 130
          },
          {
            prop: 'VARIETIE_NAME',
            label: '品种名称',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192,
            sortable: true
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '规格型号',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 160
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 208
          },
          {
            prop: 'SUPPLIER_NAME',
            label: '供应商名称',
            // // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 208
          },
          {
            prop: 'STORAGED_DAYS_SORT',
            label: '在库天数',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 160,
            sortable: true,
            sortMethod: (a, b) => {
              return this.getStoragedDays(a) - this.getStoragedDays(b);
            },
            formatter: (row, column, cellValue) => {
              return this.getStoragedDays(row) + '天';
            }
          },
          {
            prop: 'BATCH_VALIDITY_PERIOD',
            slot: 'BATCH_VALIDITY_PERIOD',
            label: '有效到期',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150,
            sortable: true
          },
          {
            prop: 'COUNT',
            label: '库存数量',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80,
            sortable: true
          },
          {
            prop: 'UNIT',
            label: '单位',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            width: 76
          },
          {
            prop: 'PRICE',
            label: '价格',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80,
            sortable: true,
            formatter: (row, _column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'BATCH',
            label: '生产批号',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            sortable: true
          },
          {
            prop: 'BATCH_ID',
            label: '批号ID',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            show: false
          },
          {
            prop: 'BATCH_PRODUCTION_DATE',
            label: '生产日期',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120,
            formatter: (row, _column, cellValue) => {
              return this.$util.toDateString(cellValue, 'yyyy-MM-dd');
            },
            sortable: true
          },
          {
            prop: 'APPROVAL_NUMBER',
            label: '注册证号',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 280
          },
          // {
          //   prop: 'OPERATOR',
          //   label: '操作人',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 110,
          // },
          // {
          //   prop: 'DELIVERY_NUMBER',
          //   label: '入库单号',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 120,
          //   show: false
          // },
          // {
          //   prop: 'RECORD_TYPE',
          //   label: '入库类型',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 110,
          //   show: false
          // },
          // {
          //   prop: 'SUPPLIER_CODE',
          //   label: '供应商编码',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 110,
          //   show: false
          // },
          {
            prop: 'CHARGING_CODE',
            label: '计费编码',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110
          }
          // {
          //   prop: 'DEPT_TWO_CODE',
          //   label: '二级科室编码',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 110,
          //   show: false
          // },
          // {
          //   prop: 'RECORD_TIME',
          //   label: '入库时间',
          //   // sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 150,
          //   show: false
          // }
        ],
        toolbar: false,
        pageSize: 20,
        pagerCount: 2,
        pageSizes: [10, 20, 30, 50, 100, 9999999],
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
        TYPE: null,
        rowData: null,
        sumCount: 0,
        dateNow1: dayjs().format('YYYY-MM-DD'),
        dateNow2: dayjs().format('YYYY-MM-DD'),
        dateNow3: dayjs().format('YYYY-MM-DD'),
        dateNow4: dayjs().format('YYYY-MM-DD'),
        dateNow5: dayjs().format('YYYY-MM-DD'),
        currentTime: dayjs().format('YYYY-MM-DD')
      };
    },
    computed: {
      ...mapState('scanDefHis', ['bindMachine']),
    },
    methods: {
      getStoragedDays(row) {
        if (!row || !row.RECORD_TIME) return 0;
        const days = dayjs().diff(dayjs(row.RECORD_TIME), 'days');
        return Number.isFinite(days) ? days : 0;
      },
      isExpiringWithin15Days(validityPeriod) {
        const now = dayjs(); // 当前时间
        const future7Days = dayjs().add(15, 'day'); // 未来七天
        const batchDate = dayjs(validityPeriod); // 有效期时间

        // 判断是否在当前日期和未来七天之间
        return batchDate.isAfter(now) && batchDate.isBefore(future7Days);
      },
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        where = where || {};
        where.TYPE = where.TYPE == undefined ? '1' : where.TYPE;
        where.COUNT = where.COUNT == undefined ? '1' : where.COUNT;

        this.TYPE = where.TYPE;
        return GetJykMainShelf({ page, limit, where, order, forScanDef: true })
          .then((res) => {
            this.sumCount = res.sumCount;
            return {
              count: res.total || 0,
              list: (res.result || []).map((item) => ({
                ...item,
                STORAGED_DAYS_SORT: this.getStoragedDays(item)
              }))
            };
          })
          .catch((err) => {
            this.$message.error(err.message || '库存查询失败');
            return { count: 0, list: [] };
          });
      },
      exportDataExcel() {
        const loading = this.$messageLoading('正在导出数据...');
        this.$refs.table.doRequest(({ where, order }) => {
          where.TYPE = where.TYPE == undefined ? '1' : where.TYPE;
          where.COUNT = where.COUNT == undefined ? '1' : where.COUNT;
          this.TYPE = where.TYPE;
          where.deptTwoCode = this.$store.state.user.info.DeptNow.Dept_Two_Code;
          GetJykMainShelf({
            forScanDef: true,
            page: 1,
            limit: 999999,
            where: where,
            order: order
          })
            .then((res) => {
              loading.close();
              const array = [
                [
                  '科室名称',
                  '定数码',
                  '品种ID',
                  '品种编码',
                  '品种名称',
                  '规格型号',
                  '生产企业',
                  '库存数量',
                  '单位',
                  '价格',
                  '生产批号',
                  '批号ID',
                  '生产日期',
                  '有效到期',
                  '供应商名称',
                  '注册证号',
                  '计费编码'
                ]
              ];
              res.result.forEach((d) => {
                array.push([
                  d.DEPT_TWO_NAME,
                  d.DEF_NO_PKG_CODE,
                  d.VARIETIE_CODE,
                  d.VARIETIE_CODE_NEW,
                  d.VARIETIE_NAME,
                  d.SPECIFICATION_OR_TYPE,
                  d.MANUFACTURING_ENT_NAME,
                  d.COUNT,
                  d.UNIT,
                  d.PRICE,
                  d.BATCH,
                  d.BATCH_ID,
                  d.BATCH_PRODUCTION_DATE,
                  d.BATCH_VALIDITY_PERIOD,
                  d.SUPPLIER_NAME,
                  d.APPROVAL_NUMBER,
                  d.CHARGING_CODE
                ]);
              });
              writeFile(
                {
                  SheetNames: ['Sheet1'],
                  Sheets: {
                    Sheet1: utils.aoa_to_sheet(array)
                  }
                },
                '库存详情.xlsx'
              );
              this.$message.success('导出成功');
            })
            .catch((e) => {
              loading.close();
              this.$message.error(e.message);
            });
        });
      },
      /* 刷新表格 */
      reload(where) {
        this.$refs.table.reload({ page: 1, where: where });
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
        // console.log(current);
        this.$emit('getCurrent', current);
      },
      openEdit(row) {
        // console.log(row)
        // this.rowData = row;
        this.showEdit = true;
      },
      /* 删除数据 */
      remove(row) {
        const loading = this.$loading({ lock: true });
        DeletePlanList(row)
          .then((res) => {
            this.$message.success(res.msg);
            loading.close();
            this.reload();
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
          });
      },
      formatDate(date) {
        const year = date.getFullYear();
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const day = ('0' + date.getDate()).slice(-2);
        const hours = ('0' + date.getHours()).slice(-2);
        const minutes = ('0' + date.getMinutes()).slice(-2);
        const seconds = ('0' + date.getSeconds()).slice(-2);
        return `${year}-${month}-${day}`;
      },
      addBatchInsertScanDef() {
        if (!this.selection || this.selection.length <= 0) {
          this.$message.warning('请至少选择一条数据');
          return;
        }
        const defCodes = this.selection
          .map((item) => item.DEF_NO_PKG_CODE)
          .filter((code) => code != null && String(code).trim() !== '');
        if (defCodes.length === 0) {
          this.$message.warning('所选数据无定数码，散货请切换库存类型后单独处理');
          return;
        }
        const loading = this.$messageLoading('添加中...');
        const data = {
          DEP_STR: defCodes.join(','),
          bindMachine: this.bindMachine || ''
        };
        BatchInsertScanDef2(data)
          .then((res) => {
            loading.close();
            const raw = res.msg || '添加成功';
            if (String(raw).indexOf('<br') >= 0 || String(raw).indexOf('</br>') >= 0) {
              this.$alert(raw, '添加结果', {
                dangerouslyUseHTMLString: true,
                confirmButtonText: '确定'
              });
            } else {
              this.$message.success(raw);
            }
            this.$emit('added');
          })
          .catch((err) => {
            loading.close();
            // 挑选后可能已被其他人消耗，保留当前查询条件并重新核对库存。
            if (this.$refs.table) {
              this.$refs.table.clearSelection();
              this.$refs.table.reload();
            }
            const raw = (err && err.message) || err || '添加失败';
            this.$alert(String(raw), '添加结果', {
              dangerouslyUseHTMLString: true,
              confirmButtonText: '确定',
              type: 'warning'
            });
          });
      }
    },
    beforeCreate() {
      // this.getdatasource();
      // dayjs(this.dateNow2).add(30, 'day');
      // dayjs(this.dateNow3).add(60, 'day');
      // dayjs(this.dateNow4).add(90, 'day');
      // dayjs(this.dateNow5).add(7, 'day');
    },
    mounted() {
      this.$bus.$on('handleCommand', (data) => {
        this.reload();
      });
      dayjs(this.dateNow2).add(30, 'day');
      dayjs(this.dateNow3).add(60, 'day');
      dayjs(this.dateNow4).add(90, 'day');
      dayjs(this.dateNow5).add(7, 'day');
    },
    destroyed() {
      this.$bus.$off('handleCommand');
    }
  };
</script>
