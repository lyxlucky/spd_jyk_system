<template>
  <div class="dept-approval-top-table">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <DeptDeclarAndApprovalTopTableSearch
        ref="child"
        :selection="selection"
        @reload="reload"
      />
    </div>
    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          :key="key"
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          highlight-current-row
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
          cache-key="DeptDeclarAndApprovalTopTable"
          @current-change="onCurrentChange"
        >
          <template v-slot:APPROVE_STATE="{ row }">
            <el-tag v-if="row.APPROVE_STATE == 0" type="primary" size="mini">新增</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 1" type="success" size="mini">已提交</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 2" type="primary" size="mini">已审核</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 3" type="primary" size="mini">已审批</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 4" type="warning" size="mini">审核不通过</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 5" type="warning" size="mini">审批不通过</el-tag>
          </template>

          <template v-slot:TYPE="{ row }">
            <el-tag v-if="row.TYPE == 1" type="info" size="mini">正常申报</el-tag>
            <el-tag v-else-if="row.TYPE == 2" type="info" size="mini">补充申报</el-tag>
            <el-tag v-else type="info" size="mini">未申报</el-tag>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import DeptDeclarAndApprovalTopTableSearch from './DeptDeclarAndApprovalTopTableSearch.vue';
import { getDeptPlanDecListInArray } from '@/api/KSInventory/DeptDeclarAndApproval';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'DeptDeclarAndApprovalTopTable',
  mixins: [paneTableHeight],
  props: {
    IsReload: { default: false },
    hideSearch: { type: Boolean, default: false }
  },
  components: {
    DeptDeclarAndApprovalTopTableSearch
  },
  data() {
    return {
      columns: [
        {
          columnKey: 'selection',
          type: 'selection',
          width: 45,
          align: 'center',
          fixed: 'left'
        },
        {
          prop: 'DEPT_TWO_NAME',
          label: '科室名称',
          minWidth: 160,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'PLAN_MONTH_TIME',
          label: '计划月份',
          align: 'center',
          showOverflowTooltip: true,
          width: 90,
          formatter(row, column, cellValue) {
            return cellValue != null ? String(cellValue).substring(0, 7) : '';
          }
        },
        {
          prop: 'CREATE_MAN',
          label: '创建人',
          align: 'center',
          showOverflowTooltip: true,
          width: 80
        },
        {
          prop: 'APPROVE_STATE',
          label: '审批状态',
          align: 'center',
          showOverflowTooltip: true,
          width: 96,
          slot: 'APPROVE_STATE'
        },
        {
          prop: 'TYPE',
          label: '申报类型',
          align: 'center',
          showOverflowTooltip: true,
          width: 88,
          slot: 'TYPE'
        },
        {
          prop: 'CREATE_TIME',
          label: '创建时间',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 140
        },
        {
          prop: 'REMARK',
          label: '备注',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 100
        },
        {
          prop: 'ID',
          label: '计划单号',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 100
        }
      ],
      pageSize: 50,
      pagerCount: 5,
      pageSizes: [20, 50, 100],
      selection: [],
      current: null,
      data: [],
      key: 0
    };
  },
  methods: {
    datasource({ page, limit, where, order }) {
      return getDeptPlanDecListInArray({ page, limit, where, order }).then((res) => ({
        count: res.total,
        list: res.result
      }));
    },
    reload(where) {
      if (this.$refs.table) {
        this.$refs.table.reload({ page: 1, where: where });
      }
    },
    onCurrentChange(current) {
      this.current = current;
      this.$emit('getCurrent', current);
    }
  },
  watch: {
    IsReload() {
      if (this.IsReload == true) {
        this.reload();
      }
    },
    selection() {
      this.$emit('TopTableSelection', this.selection);
    }
  },
  mounted() {
    this.$bus.$on('submitDeptPlanTableDataItem', () => {
      this.reload();
    });
  },
  beforeDestroy() {
    this.$bus.$off('submitDeptPlanTableDataItem');
  }
};
</script>

<style scoped>
.dept-approval-top-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.dept-approval-top-table >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.dept-approval-top-table >>> .spd-panel--search {
  flex: none;
}

.dept-approval-top-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dept-approval-top-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.dept-approval-top-table >>> .ele-pro-table {
  height: 100%;
}
</style>
