<template>
  <div class="ks-scan-distribute-table">
    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <!-- 数据表格 -->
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
          @current-change="onCurrentChange"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next, sizes"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          cache-key="KSScanCodeRecGoodDistributeTable"
        >
          <!-- 表头工具栏 -->
          <!-- 右表头 -->
          <!-- <template v-slot:toolkit>
        <el-button size="small" type="danger" icon="el-icon-delete" class="ele-btn-icon" @click="removebatch">
          删除
        </el-button>
      </template> -->
          <!-- 左表头 -->
          <!-- <template v-slot:toolbar>
        <ApplyTempDataSearch @search="reload" :ApplyTempTableDataSearch='ApplyTempTableDataSearch' :selection="selection" @showEditReoad="showEditReoad" />
      </template> -->

          <!-- 操作列 -->
          <!-- <template v-slot:TempletQty="{ row }">
        <el-input-number v-model="row.TempletQty" :min="0" :max="9999" :step="1" size="mini" />
      </template> -->

        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import { GetDistributeDetail } from '@/api/KSInventory/KSScanCodeRecGood';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'DistributeDetailTable',
  mixins: [paneTableHeight],
  props: ['ReplenishGoodData'],
  data() {
    return {
      columns: [
        // {
        //   columnKey: 'selection',
        //   type: 'selection',
        //   width: 45,
        //   align: 'center',
        //   fixed: 'left'
        // },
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
        //   width: 80,
        //   align: 'center',
        //   resizable: false,
        //   slot: 'action',
        //   showOverflowTooltip: true,
        //   fixed: 'left'
        // },
        {
          prop: 'replenish_quantity',
          label: '收货数',
          align: 'right',
          showOverflowTooltip: true,
          width: 72
        },
        {
          prop: 'KC_COUNT',
          label: '剩余库存',
          align: 'right',
          showOverflowTooltip: true,
          width: 80
        },
        {
          prop: 'Varietie_Code',
          label: '品种编码',
          showOverflowTooltip: true,
          minWidth: 130
        },
        {
          prop: 'Varietie_Name',
          label: '品种名称',
          showOverflowTooltip: true,
          minWidth: 192
        },
        {
          prop: 'Specification_Or_Type',
          label: '规格型号',
          showOverflowTooltip: true,
          minWidth: 160
        },
        {
          prop: 'Manufacturing_Ent_Name',
          label: '厂家',
          showOverflowTooltip: true,
          minWidth: 160
        },
        {
          prop: 'Unit',
          label: '单位',
          align: 'center',
          showOverflowTooltip: true,
          width: 52
        },
        {
          prop: 'PRICE',
          label: '价格',
          align: 'right',
          showOverflowTooltip: true,
          width: 72,
          formatter: (row) => Number(row.PRICE).toFixed(2)
        },
        {
          prop: 'APPROVAL_NUMBER',
          label: '注册证号',
          showOverflowTooltip: true,
          minWidth: 140
        }
      ],
      toolbar: false,
      pageSize: 20,
      pagerCount: 5,
      pageSizes: [20, 50, 100],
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
  methods: {
    /* 表格数据源 */
    async datasource({ page, limit, where, order }) {
      const orderNumber = where.stock_out_distribute_number;
      if (!orderNumber) return { count: 0, list: [] };

      const res = await GetDistributeDetail({ page, limit, where, order });
      if (orderNumber === this.ReplenishGoodData.stock_out_distribute_number) {
        return {
          count: res.total,
          list: res.result.map((row) => ({ ...row, stock_out_distribute_number: orderNumber }))
        };
      }
    },
    /* 刷新表格 */
    reload(where) {
      // console.log(this.ReplenishGoodData);
      // console.log(this.$store.state.user.info);
      this.$refs.table.reload({ page: 1, where: where });
    },
    onCurrentChange(current) {
      this.$emit('getVarCurrent', current);
    }
  },
  computed: {
    ApplyTempTableDataSearch() {
      return this.ReplenishGoodData;
    }
  },
  watch: {
    ApplyTempTableDataSearch() {
      var where = {
        stock_out_distribute_number:
          this.ReplenishGoodData.stock_out_distribute_number
      };
      this.$refs.table.reload({ page: 1, where: where });
    }
  },
  created() {
    localStorage.setItem('KSScanCodeRecGoodDistributeTableSize', JSON.stringify('mini'));
    // this.getdatasource();
  }
};
</script>

<style scoped>
.ks-scan-distribute-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.ks-scan-distribute-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ks-scan-distribute-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.ks-scan-distribute-table >>> .ele-pro-table {
  height: 100%;
}
</style>
