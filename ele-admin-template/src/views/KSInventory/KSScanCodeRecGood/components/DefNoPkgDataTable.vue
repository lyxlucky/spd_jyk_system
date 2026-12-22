<template>
  <div class="ks-scan-def-pkg-table">
    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          :key="tableKey"
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          :toolbar="false"
          :header-overflow-hidden="false"
          :height="tableHeight"
          highlight-current-row
          :page-size="20"
          :pager-count="5"
          layout="total, prev, pager, next"
          :columns="columns"
          :where="query"
          :datasource="datasource"
          :cache-key="cacheKey"
        >
          <template v-slot:stockStatus="{ row }">
            <el-tag
              size="mini"
              :type="row.StockStatus === '1' ? 'success' : row.StockStatus === 'pending' ? 'warning' : 'info'"
            >
              {{ statusLabels[row.StockStatus] || statusLabels.pending }}
            </el-tag>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import {
  GetDistributeDefDetailNum,
  GetDistributeDefDetail
} from '@/api/KSInventory/KSScanCodeRecGood';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'DefNoPkgDataTable',
  mixins: [paneTableHeight],
  props: {
    replenishOrder: { type: Object, required: true },
    variety: { type: Object, default: null },
    inventoryState: { type: String, required: true }
  },
  data() {
    return {
      statusLabels: {
        '1': '在库',
        '0': '已消耗',
        empty: '无剩余库存',
        unreceived: '未收货',
        pending: '库存待核实'
      },
      columns: [
        {
          label: '序',
          columnKey: 'index',
          type: 'index',
          width: 45,
          align: 'center',
          showOverflowTooltip: true,
          fixed: 'left'
        },
        {
          slot: 'stockStatus',
          label: '库存状态',
          align: 'center',
          width: 102
        },
        {
          prop: 'BATCH_VALIDITY_PERIOD',
          label: '效期',
          align: 'center',
          showOverflowTooltip: true,
          width: 96,
          formatter: (_row, _column, cellValue) => {
            return this.$util.toDateString(cellValue, 'yyyy-MM-dd');
          }
        },
        {
          prop: 'def_no_pkg_code',
          label: '定数码',
          showOverflowTooltip: true,
          minWidth: 120
        },
        {
          prop: 'batch',
          label: '生产批号',
          showOverflowTooltip: true,
          minWidth: 90
        },
        {
          prop: 'coefficient',
          label: '系数',
          align: 'center',
          showOverflowTooltip: true,
          width: 52
        },
        {
          prop: 'Supplier_Name',
          label: '供应商',
          showOverflowTooltip: true,
          minWidth: 140
        }
      ],
      tableKey: 0,
      requestId: 0
    };
  },
  computed: {
    query() {
      return {
        state: this.inventoryState,
        stock_out_distribute_number: this.replenishOrder.stock_out_distribute_number,
        dept_two_var_distribute_dtl_id: this.variety?.ID,
        Varietie_Code: this.variety?.Varietie_Code
      };
    },
    cacheKey() {
      return this.variety
        ? 'KSScanCodeRecGoodDefPkgDetailTable'
        : 'KSScanCodeRecGoodDefPkgTable';
    }
  },
  watch: {
    query() {
      // 查询条件变化时从第一页加载，清掉上一组明细。
      this.tableKey += 1;
    }
  },
  methods: {
    async datasource({ page, limit, where }) {
      const requestId = ++this.requestId;
      if (!where.stock_out_distribute_number) {
        return { count: 0, list: [] };
      }

      const fetchDetails = where.dept_two_var_distribute_dtl_id
        ? GetDistributeDefDetail
        : GetDistributeDefDetailNum;
      try {
        const res = await fetchDetails({ page, limit, where });
        if (requestId === this.requestId) {
          return { count: res.total, list: res.result };
        }
      } catch (error) {
        if (requestId === this.requestId) throw error;
      }
    }
  },
  created() {
    localStorage.setItem('KSScanCodeRecGoodDefPkgTableSize', JSON.stringify('mini'));
    localStorage.setItem('KSScanCodeRecGoodDefPkgDetailTableSize', JSON.stringify('mini'));
  }
};
</script>

<style scoped>
.ks-scan-def-pkg-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.ks-scan-def-pkg-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ks-scan-def-pkg-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.ks-scan-def-pkg-table >>> .ele-pro-table {
  height: 100%;
}
</style>
