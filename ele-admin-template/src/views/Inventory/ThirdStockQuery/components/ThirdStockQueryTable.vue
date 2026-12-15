<template>
  <div class="third-stock-query-table">
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      stripe
      size="mini"
      highlight-current-row
      height="calc(100vh - 280px)"
      class="style-table third-stock-query-el-table"
    >
      <el-table-column
        prop="DEPT_TWO_NAME"
        label="二级科室名称"
        align="left"
        min-width="140"
        show-overflow-tooltip
      >
        <template slot-scope="{ row }">
          <el-tooltip
            v-if="row.IS_MERGED === '1' && row.MEMBER_DEPT_NAMES"
            effect="dark"
            placement="top"
            :content="row.MEMBER_DEPT_NAMES"
          >
            <span>{{ row.DEPT_TWO_NAME }}</span>
          </el-tooltip>
          <span v-else>{{ row.DEPT_TWO_NAME }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="VARIETIE_CODE_NEW"
        label="品种编码"
        align="left"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="CHARGE_CODE"
        label="计费编码"
        align="left"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="VARIETIE_NAME"
        label="品种名称"
        align="left"
        min-width="192"
        show-overflow-tooltip
      />
      <el-table-column
        prop="SPECIFICATION_OR_TYPE"
        label="规格型号"
        align="left"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop="MANUFACTURING_ENT_NAME"
        label="生产企业"
        align="left"
        min-width="208"
        show-overflow-tooltip
      />
      <el-table-column
        prop="UNIT"
        label="单位"
        align="center"
        width="76"
        show-overflow-tooltip
      />
      <el-table-column
        prop="PRICE"
        label="单价"
        align="right"
        min-width="80"
        show-overflow-tooltip
      />
      <el-table-column
        prop="APPROVAL_NUMBER"
        label="批准文号"
        align="left"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column label="启用状态" align="center" width="90">
        <template slot-scope="{ row }">
          {{ row.IS_ENABLE === '1' ? '启用' : '停用' }}
        </template>
      </el-table-column>
      <el-table-column label="入库类型" align="center" min-width="100" show-overflow-tooltip>
        <template slot-scope="{ row }">
          {{ formatStorageType(row.STORAGE_TYPE) }}
        </template>
      </el-table-column>
      <el-table-column label="库存数量" align="right" width="88" show-overflow-tooltip>
        <template slot-scope="{ row }">
          {{ calcStockQty(row) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template slot-scope="{ row }">
          <el-button type="primary" size="mini" @click="$emit('flow-record', row)">
            流向记录
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="table-pager"
      background
      small
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      :page-size="pageSize"
      :current-page="page"
      :page-sizes="pageSizes"
      @size-change="$emit('size-change', $event)"
      @current-change="$emit('page-change', $event)"
    />
  </div>
</template>

<script>
  export default {
    name: 'ThirdStockQueryTable',
    props: {
      loading: Boolean,
      tableData: { type: Array, default: () => [] },
      total: { type: Number, default: 0 },
      page: { type: Number, default: 1 },
      pageSize: { type: Number, default: 10 },
      pageSizes: { type: Array, default: () => [10, 20, 50, 100, 9999999] }
    },
    methods: {
      calcStockQty(row) {
        if (!row) return 0;
        if (Number(row.KS_QTY) === 0) return row.KS_QTY;
        return (
          Number(row.KS_QTY || 0) +
          Number(row.JF_QTY || 0) +
          Number(row.JF_DEF_QTY || 0)
        );
      },
      formatStorageType(value) {
        if (value == 0 || value === '0') return '普通入库';
        if (value == 1 || value === '1') return '盘盈入库';
        if (value == -1 || value === '-1') return '多种';
        return '未知';
      }
    }
  };
</script>

<style lang="scss" scoped>
  .third-stock-query-table {
    min-height: 400px;
  }
  .third-stock-query-el-table {
    min-height: 400px;
  }
  .table-pager {
    margin-top: 12px;
    text-align: right;
  }
</style>
