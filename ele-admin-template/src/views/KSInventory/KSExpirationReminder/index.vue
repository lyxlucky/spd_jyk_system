<template>
  <div class="ele-body spd-page ks-expiration-reminder-page">
    <el-card v-if="isFszxyStockFirst" shadow="never" class="ks-expiration-reminder-card stock-embed-card">
      <effective-tip-win-show
        :key="currentDeptCode"
        :department-stock-code="currentDeptCode"
        only-stock-expiry
        embedded
        enable-stock-filters
      />
    </el-card>

    <el-card shadow="never" class="ks-expiration-reminder-card">
      <user-search @search="reload" @exportData="exportData" />
      <div class="spd-panel spd-table-panel">
        <div class="spd-panel__head spd-panel__head--split">
          <span>二级库库存近效期提醒</span>
          <span class="expiry-legend">
            <span class="legend-item">
              <i class="legend-color legend-danger"></i>
              3个月内（&lt;=90天）
            </span>
            <span class="legend-item">
              <i class="legend-color legend-warning"></i>
              6个月内（91~180天）
            </span>
          </span>
        </div>
        <div class="spd-table-panel__wrap">
          <ele-pro-table
            :key="currentDeptCode"
            ref="table"
            class="data-table"
            size="mini"
            border
            :toolbar="false"
            :header-overflow-hidden="false"
            :height="tableHeight"
            :pageSize="pageSize"
            :pageSizes="pageSizes"
            :columns="columns"
            :datasource="datasource"
            :selection.sync="selection"
            :row-class-name="getRowClassName"
            cache-key="KSExpirationReminderTable"
          >
            <template v-slot:action="{ row }">
              <el-link type="primary" :underline="false" icon="el-icon-edit" @click="openEdit(row)">
                修改
              </el-link>
            </template>
          </ele-pro-table>
        </div>
      </div>
    </el-card>

    <el-card v-if="!isFszxyStockFirst" shadow="never" class="ks-expiration-reminder-card stock-embed-card">
      <effective-tip-win-show
        :key="currentDeptCode"
        :department-stock-code="currentDeptCode"
        only-stock-expiry
        embedded
      />
    </el-card>

    <user-edit :visible.sync="showEdit" :data="current" @done="reload" />
  </div>
</template>

<script>
import { utils, writeFile } from 'xlsx';
import { HOME_HP } from '@/config/setting';
import UserSearch from './components/user-search.vue';
import UserEdit from './components/user-edit.vue';
import EffectiveTipWinShow from '@/views/Statistics/EffectiveTipWinShow/index.vue';
import { SearchDefRemind } from '@/api/KSInventory/KSExpirationReminder';

const FSZXY_STOCK_HPS = ['fszxy', 'ybyy', 'fsdwrmyy', 'fsdl'];

export default {
  name: 'KSExpirationReminder',
  components: {
    UserSearch,
    UserEdit,
    EffectiveTipWinShow
  },
  data() {
    return {
      isFszxyStockFirst: FSZXY_STOCK_HPS.includes(HOME_HP),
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
          prop: 'Source_Name',
          label: '所属科室',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 100
        },
        {
          prop: 'Varietie_Code_New',
          label: '品种编码',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          width: 132
        },
        {
          prop: 'Varietie_Name',
          label: '品种名称',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 192
        },
        {
          prop: 'Specification_Or_Type',
          label: '规格/型号',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 180
        },
        {
          prop: 'Supplier_Name',
          label: '供应商',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 208
        },
        {
          prop: 'Manufacturing_Ent_Name',
          label: '生产企业',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 208
        },
        {
          prop: 'INVENTORY_NUM',
          label: '在库天数',
          // // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 80,
          formatter: (row, _column, cellValue) => {
            const createTime = this.$moment(row.CREATE_TIME, "YYYY/MM/DD HH:mm:ss"); // 指定日期格式
            const today = this.$moment(); // 获取当前时间
            return today.diff(createTime, 'days');
          }
        },
        {
          prop:"Remaining_Days",
          label: '剩余天数',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 80,
          formatter: (row, _column, cellValue) => {
            const batchValidDate = this.$moment(row.Batch_Validity_Period); // 指定日期格式
            const today = this.$moment(); // 获取当前时间
            return batchValidDate.diff(today, 'days');
          }
        },
        {
          prop: 'CHARGING_CODE',
          label: '计费编码',
          // // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 120
        },
        {
          prop: 'Unit',
          label: '单位',
          align: 'center',
          // sortable: 'custom',
          showOverflowTooltip: true,
          width: 76
        },
        {
          prop: 'Batch',
          label: '生产批号',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 180
        },
        {
          prop: 'Batch_Production_Date',
          label: '生产日期',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 150,
          formatter: (_row, _column, cellValue) => {
            return cellValue.substr(0, 10);
          }
        },
        {
          prop: 'Batch_Validity_Period',
          label: '有效到期',
          // sortable: 'custom',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 180,
          formatter: (_row, _column, cellValue) => {
            return cellValue.substr(0, 10);
          }
        },
        // {
        //   prop: 'Coefficient',
        //   label: '系数',
        //   align: 'center',
        //   // sortable: 'custom',
        //   width: 100,
        //   showOverflowTooltip: true
        // },
        {
          prop: 'Def_No_Pkg_Code',
          label: '定数码',
          width: 220,
          align: 'center',
          showOverflowTooltip: true
          // formatter: (_row, _column, cellValue) => {
          //   if (cellValue == 0) {
          //     cellValue = '已退货';
          //   } else if (cellValue == 1) {
          //     cellValue = '已上架';
          //   } else if (cellValue == 2) {
          //     cellValue = '已锁定';
          //   } else if (cellValue == 3) {
          //     cellValue = '已出库';
          //   } else {
          //     cellValue = '';
          //   }
          //   return cellValue;
          // }
        }
        // {
        //   prop: 'Storaged_Days',
        //   label: '在库天数',
        //   width: 220,
        //   align: 'center',
        //   showOverflowTooltip: true
        // },
        // {
        //   prop: 'Remark',
        //   label: '备注',
        //   width: 220,
        //   align: 'center',
        //   showOverflowTooltip: true
        // },
        // {
        //   prop: 'USE_DEF_NO_PKG_CODE  ',
        //   label: '库存状态',
        //   width: 220,
        //   align: 'center',
        //   showOverflowTooltip: true,
        //   formatter: (_row, _column, cellValue) => {
        //     if (cellValue == _column.Def_No_Pkg_Code) {
        //       cellValue = '已结算';
        //     } else {
        //       cellValue = '未结算';
        //     }
        //     return cellValue;
        //   }
        // }
      ],
      toolbar: false,
      tableHeight: '360px',
      pageSize: 10,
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
      data: []
    };
  },
  computed: {
    currentDeptCode() {
      const code = String(this.$store.state.user.info?.DeptNow?.Dept_Two_Code ?? '').trim();
      return /^\d+$/.test(code) ? code.replace(/^0+/, '') : '';
    }
  },
  methods: {
    /* 表格数据源 */
    datasource({ page, limit, where, order }) {
      const deptCode = this.currentDeptCode;
      if (!deptCode) return Promise.resolve({ count: 0, list: [] });
      where = { ...where, sourceFrom: deptCode };
      if (!where.jxqSatte || where.jxqSatte === '-1') {
        where.jxqSatte = '1';
      }
      return SearchDefRemind({ page, limit, where, order, deptCodes: deptCode }).then((res) => ({
        count: res.total,
        list: res.result
      }));
    },
    getRowClassName({ row }) {
      const remainDays = this.$moment(row.Batch_Validity_Period).diff(
        this.$moment(),
        'days'
      );
      if (remainDays <= 90) {
        return 'expiry-row-danger';
      }
      if (remainDays <= 180) {
        return 'expiry-row-warning';
      }
      return '';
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
exportData(data) {
  const deptCode = this.currentDeptCode;
  if (!deptCode) {
    this.$message.warning('请先选择二级科室');
    return;
  }
  const loading = this.$messageLoading('正在导出数据...');
  this.$refs.table.doRequest(({ where, order }) => {
    where = { ...(data || where), sourceFrom: deptCode };
    
    SearchDefRemind({
      page: 1,
      limit: 9999999,
      where: where,
      order: order,
      deptCodes: deptCode
    })
      .then((res) => {
        loading.close();
        
        // 获取当前时间用于计算
        const today = this.$moment();
        
        // 表头与表格列对应
        const array = [
          [
            '所属科室',
            '品种编码',
            '品种名称',
            '规格/型号',
            '供应商',
            '生产企业',
            '在库天数',
            '剩余天数',
            '计费编码',
            '单位',
            '生产批号',
            '生产日期',
            '有效到期',
            '定数码'
          ]
        ];
        
        res.result.forEach((d) => {
          // 计算在库天数
          const createTime = this.$moment(d.CREATE_TIME, "YYYY/MM/DD HH:mm:ss");
          const inventoryDays = today.diff(createTime, 'days');
          
          // 计算剩余天数
          const batchValidDate = this.$moment(d.Batch_Validity_Period);
          const remainingDays = batchValidDate.diff(today, 'days');
          
          array.push([
            d.Source_Name || '',
            d.Varietie_Code_New || '',
            d.Varietie_Name || '',
            d.Specification_Or_Type || '',
            d.Supplier_Name || '',
            d.Manufacturing_Ent_Name || '',
            inventoryDays,  // 在库天数（计算值）
            remainingDays,  // 剩余天数（计算值）
            d.CHARGING_CODE || '',
            d.Unit || '',
            d.Batch || '',
            d.Batch_Production_Date ? d.Batch_Production_Date.substr(0, 10) : '', // 格式化日期
            d.Batch_Validity_Period ? d.Batch_Validity_Period.substr(0, 10) : '', // 格式化日期
            d.Def_No_Pkg_Code || ''
          ]);
        });
        
        // 创建工作簿和工作表
        const worksheet = utils.aoa_to_sheet(array);
        
        // 设置列宽
        const colWidths = [
          { wch: 12 }, // 所属科室
          { wch: 15 }, // 品种编码
          { wch: 20 }, // 品种名称
          { wch: 20 }, // 规格/型号
          { wch: 20 }, // 供应商
          { wch: 20 }, // 生产企业
          { wch: 10 }, // 在库天数
          { wch: 10 }, // 剩余天数
          { wch: 15 }, // 计费编码
          { wch: 8 },  // 单位
          { wch: 20 }, // 生产批号
          { wch: 12 }, // 生产日期
          { wch: 12 }, // 有效到期
          { wch: 25 }  // 定数码
        ];
        worksheet['!cols'] = colWidths;
        
        // 设置表头样式
        const range = utils.decode_range(worksheet['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = utils.encode_cell({ r: 0, c: C });
          if (!worksheet[address]) continue;
          worksheet[address].s = {
            font: { bold: true, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "4472C4" } },
            alignment: { horizontal: "center", vertical: "center" }
          };
        }
        
        // 创建并导出文件
        const workbook = utils.book_new();
        utils.book_append_sheet(workbook, worksheet, "库存近效期提醒");
        
        // 生成文件名（包含当前日期）
        const fileName = `库存近效期提醒_${today.format('YYYYMMDD_HHmmss')}.xlsx`;
        writeFile(workbook, fileName);
        
        this.$message.success(`导出成功，共 ${res.result.length} 条数据`);
      })
      .catch((e) => {
        loading.close();
        this.$message.error(e.message || '导出失败');
      });
  });
}
  },
  created() {
    localStorage.setItem('KSExpirationReminderTableSize', JSON.stringify('mini'));
    // this.getdatasource();
    // console.log(this.$store.state.user.info)
  }
};
</script>

<style scoped>
.ks-expiration-reminder-page {
  gap: 8px;
}

.ks-expiration-reminder-card + .ks-expiration-reminder-card {
  margin-top: 0;
}

.ks-expiration-reminder-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ks-expiration-reminder-page >>> .el-table th .cell {
  white-space: nowrap;
}

.expiry-legend {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 13px;
  font-weight: normal;
  color: #606266;
}

.legend-item {
  display: inline-flex;
  align-items: center;
}

.legend-color {
  width: 14px;
  height: 14px;
  margin-right: 6px;
  border: 1px solid #dcdfe6;
}

.legend-danger {
  background-color: #ffe3e3;
}

.legend-warning {
  background-color: #fff9db;
}

.stock-embed-card :deep(.el-card__body) {
  padding: 8px 12px 12px;
}

.stock-embed-card ::v-deep .win-show-section {
  margin-top: 0;
}
</style>

<style>
.ks-expiration-reminder-page .ele-pro-table .el-table .expiry-row-warning > td,
.ks-expiration-reminder-page .ele-pro-table .el-table .expiry-row-warning:hover > td {
  background-color: #fff9db !important;
}

.ks-expiration-reminder-page .ele-pro-table .el-table .expiry-row-danger > td,
.ks-expiration-reminder-page .ele-pro-table .el-table .expiry-row-danger:hover > td {
  background-color: #ffe3e3 !important;
}
</style>
