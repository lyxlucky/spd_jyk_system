<template>
  <div class="ks-scan-replenish-table">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <ReplenishGoodsSearch @search="reload" />
    </div>
    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          highlight-current-row
          @current-change="onCurrentChange"
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          :toolbar="false"
          :header-overflow-hidden="false"
          :height="tableHeight"
          :rowClickChecked="true"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          cache-key="KSScanCodeRecGoodReplenishTable"
        >
          <template v-slot:State="{ row }">
            <el-tag size="mini" v-if="row.State==0" type="success">新增</el-tag>
            <el-tag size="mini" v-if="row.State==1">已提交</el-tag>
            <el-tag size="mini" v-if="row.State==2" type="primary">配送中</el-tag>
            <el-tag size="mini" v-if="row.State==5" type="primary" color="#2ee693">已审核</el-tag>
            <el-tag size="mini" v-if="row.State==10" type="primary" color="#e60000" style="color:white">强制结束</el-tag>
            <el-tag size="mini" v-if="(row.State==6 || row.State==4) && row.SUM_Left_Apply_Qty == row.SUM_Apply_Qty" type="success">已审批</el-tag>
            <el-tag size="mini" v-if="(row.SUM_Left_Apply_Qty > 0 && row.SUM_Left_Apply_Qty != row.SUM_Apply_Qty)" type="danger">未收全</el-tag>
            <el-tag size="mini" v-if="(row.SUM_Left_Apply_Qty == 0)" type="success">已收全</el-tag>
          </template>
          <template v-slot:action="{ row }">
            <el-popconfirm class="ele-action" title="确定要删除此用户吗？" @confirm="remove(row)">
              <template v-slot:reference>
                <el-link type="danger" :underline="false" icon="el-icon-delete">删除</el-link>
              </template>
            </el-popconfirm>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import ReplenishGoodsSearch from './ReplenishGoodsSearch.vue';
import { SearchDistributeListJYK } from '@/api/KSInventory/KSScanCodeRecGood';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'ReplenishGoodsTable',
  mixins: [paneTableHeight],
  components: {
    ReplenishGoodsSearch
  },
  props: {
    hideSearch: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      columns: [
        {
          label: '序',
          columnKey: 'index',
          type: 'index',
          width: 42,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'stock_out_distribute_number',
          label: '收货单号',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 100
        },
        {
          prop: 'replenish_state',
          label: '状态',
          align: 'center',
          showOverflowTooltip: true,
          width: 72,
          formatter(row, column, cellValue) {
            if (cellValue == 0) return '未收货';
            if (cellValue == 1) return '送货中';
            if (cellValue == 2) return '已收货';
            return '不明状态';
          }
        },
        {
          prop: 'replenish_time',
          label: '收货时间',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 136,
          formatter(row, column, cellValue) {
            if (row.replenish_state == 2 && cellValue) {
              return String(cellValue).replace('T', ' ');
            }
            return '';
          }
        },
        {
          prop: 'RK_COUNT',
          label: '入库数',
          align: 'center',
          showOverflowTooltip: true,
          width: 64
        },
        {
          prop: 'KC_COUNT',
          label: '库存数',
          align: 'center',
          showOverflowTooltip: true,
          width: 64
        },
        {
          prop: 'ID',
          label: 'ID',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 80,
          show: false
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
      data: []
    };
  },
  methods: {
    datasource({ page, limit, where, order }) {
      return SearchDistributeListJYK({ page, limit, where, order }).then((res) => ({
        count: res.total,
        list: res.result
      }));
    },
    reload(where) {
      if (this.$refs.table) {
        this.$refs.table.reload({ page: 1, where: where });
      }
    },
    onDone(res) {
      if (res.data?.length) {
        this.$refs.table.setCurrentRow(res.data[0]);
      }
    },
    onSelectionChange(selection) {
      this.selection = selection;
    },
    onCurrentChange(current) {
      this.current = current;
      if (current) {
        current.IsRefDefNoPkgDataTable = false;
        this.$emit('getCurrent', current);
      }
    }
  },
  created() {
    localStorage.setItem('KSScanCodeRecGoodReplenishTableSize', JSON.stringify('mini'));
  },
  mounted() {
    this.$bus.$on('handleCommand', () => {
      this.reload();
    });
  },
  destroyed() {
    this.$bus.$off('handleCommand');
  }
};
</script>

<style scoped>
.ks-scan-replenish-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.ks-scan-replenish-table >>> .spd-panel--search {
  flex: none;
}

.ks-scan-replenish-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ks-scan-replenish-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.ks-scan-replenish-table >>> .ele-pro-table {
  height: 100%;
}
</style>
