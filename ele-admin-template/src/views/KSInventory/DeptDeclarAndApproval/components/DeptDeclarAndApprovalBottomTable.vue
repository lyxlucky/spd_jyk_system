<template>
  <div class="dept-approval-bottom-table">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <DeptDeclarAndApprovalBottomTableSearch
        @search="search"
        @ClickReload="ClickReload"
        @deleteItem="deleteItem"
        :DeptDeclarAndApprovalTopTableCurrent="DeptDeclarAndApprovalTopTableCurrent"
        :selection="selection"
        :TopTableSelection="TopTableSelection"
      />
    </div>
    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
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
          :rowClickCheckedIntelligent="false"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next, sizes"
          :columns="columns"
          :datasource="datasource"
          :initLoad="false"
          :selection.sync="selection"
          @selection-change="onSelectionChange"
          cache-key="DeptDeclarAndApprovalBottomTable"
        >
          <template v-slot:DEPT_ZDY_VARIETIE_CODE="{ row }">
            <el-tag v-if="row.DEPT_ZDY_VARIETIE_CODE == null" type="danger" size="mini">未定义</el-tag>
            <el-tag v-else type="info" size="mini">{{ row.DEPT_ZDY_VARIETIE_CODE }}</el-tag>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getDeptDeclarDetailList,
  deleteDeptDeclarDetailItem
} from '@/api/KSInventory/DeptDeclarAndApproval';
import { updateDeptPlanTablePlanNum } from '@/api/KSInventory/DeptPlanDeclaration';
import DeptDeclarAndApprovalBottomTableSearch from './DeptDeclarAndApprovalBottomTableSearch.vue';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'DeptDeclarAndApprovalBottomTable',
  mixins: [paneTableHeight],
  props: {
    DeptDeclarAndApprovalTopTableCurrent: { default: null },
    TopTableSelection: { default: () => [] },
    hideSearch: { type: Boolean, default: false }
  },
  components: {
    DeptDeclarAndApprovalBottomTableSearch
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
          prop: 'VARIETIE_CODE_NEW',
          label: '品种编码',
          minWidth: 120,
          align: 'center',
          showOverflowTooltip: true,
          fixed: 'left'
        },
        {
          prop: 'VARIETIE_NAME',
          label: '品种名称',
          minWidth: 160,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'SPECIFICATION_OR_TYPE',
          label: '规格型号',
          minWidth: 140,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'UNIT',
          label: '单位',
          width: 52,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'PRICE',
          label: '中标价',
          width: 80,
          align: 'center',
          showOverflowTooltip: true,
          formatter: (row, column, cellValue) => Number(cellValue).toFixed(2)
        },
        {
          prop: 'PLAN_NUM',
          label: '计划数量',
          width: 80,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'APPROVAL_NUMBER',
          label: '注册证号',
          minWidth: 140,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'MANUFACTURING_ENT_NAME',
          label: '生产企业',
          minWidth: 140,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'REMARK',
          label: '备注',
          minWidth: 100,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'ID',
          label: '序号',
          width: 70,
          align: 'center',
          showOverflowTooltip: true
        }
      ],
      pageSize: 20,
      pagerCount: 5,
      pageSizes: [20, 50, 100],
      selection: [],
      current: null,
      showEdit: false,
      showImport: false,
      datasourceList: []
    };
  },
  methods: {
    datasource({ page, limit, where, order }) {
      return getDeptDeclarDetailList({ page, limit, where, order }).then((res) => {
        this.datasourceList = res.result;
        this.$store.commit(
          'user/setDeptDeclarAndApprovalMainId',
          where.DEPT_PLAN_NEW_MAIN_ID
        );
        this.emitToolbarState();
        return {
          count: res.total,
          list: res.result
        };
      });
    },
    deleteItem(data) {
      return new Promise((resolve, reject) => {
        this.$confirm('确定要剔除吗?', '提示', { type: 'warning' })
          .then(() => {
            deleteDeptDeclarDetailItem(data).then((res) => {
              this.$message.success(res.msg);
              this.reload();
              resolve();
            });
          })
          .catch(() => {
            reject();
          });
      });
    },
    reload(where) {
      if (this.$refs.table) {
        this.$refs.table.reload({ page: 1, where: where });
      }
    },
    search(where) {
      const nextWhere = { ...(where || {}) };
      nextWhere.DEPT_ONE_CODE = this.DeptDeclarAndApprovalTopTableCurrent?.DEPT_ONE_CODE;
      nextWhere.PLAN_MONTH_TIME = this.DeptDeclarAndApprovalTopTableCurrent?.PLAN_MONTH_TIME;
      nextWhere.DEPT_PLAN_NEW_MAIN_ID = this.$store.state.user.DeptDeclarAndApprovalMainId;
      this.$refs.table.reload({ page: 1, where: nextWhere });
    },
    ClickReload(IsReload) {
      this.$emit('clickReload', IsReload);
    },
    onSelectionChange(selection) {
      this.selection = selection;
      this.emitToolbarState();
    },
    emitToolbarState() {
      this.$emit('syncToolbarState', {
        selection: this.selection,
        datasourceList: this.datasourceList
      });
    },
    submit(row) {
      updateDeptPlanTablePlanNum(row)
        .then((res) => {
          this.$message.success(res.msg);
        })
        .catch((err) => {
          this.$message.error(err.msg);
        });
    }
  },
  watch: {
    DeptDeclarAndApprovalTopTableCurrent() {
      if (this.DeptDeclarAndApprovalTopTableCurrent) {
        var where = {
          DEPT_PLAN_NEW_MAIN_ID: this.DeptDeclarAndApprovalTopTableCurrent.ID,
          PLAN_MONTH_TIME: this.DeptDeclarAndApprovalTopTableCurrent.PLAN_MONTH_TIME,
          DEPT_ONE_CODE: this.DeptDeclarAndApprovalTopTableCurrent.DEPT_ONE_CODE
        };
        this.$store.commit(
          'user/setDeptDeclarAndApprovalMainId',
          where.DEPT_PLAN_NEW_MAIN_ID
        );
        if (this.$refs.table) {
          this.$refs.table.reload({ page: 1, where: where });
        }
      }
    }
  }
};
</script>

<style scoped>
.dept-approval-bottom-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.dept-approval-bottom-table >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.dept-approval-bottom-table >>> .spd-panel--search {
  flex: none;
}

.dept-approval-bottom-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dept-approval-bottom-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.dept-approval-bottom-table >>> .ele-pro-table {
  height: 100%;
}
</style>
