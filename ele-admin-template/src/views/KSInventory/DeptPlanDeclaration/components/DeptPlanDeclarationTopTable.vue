<template>
  <div class="dept-plan-declaration-top">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <DeptPlanDeclarationTopTableSearch
        ref="child"
        @submitItem="submitDeptPlanFormItems"
        @deleteItem="deleteDeptPlanFormItems"
        @submitDeptPlanForm="submitDeptPlanForm"
        :selection="selection"
        @search="reload"
      />
    </div>

    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          :key="key"
          highlight-current-row
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          :toolbar="false"
          :header-overflow-hidden="false"
          @current-change="onCurrentChange"
          :height="tableHeight"
          :rowClickChecked="true"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          cache-key="DeptPlanDeclarationTopTable"
        >
          <!-- 表头工具栏 -->
          <!-- <template v-slot:toolbar>
        <DeptPlanDeclarationTopTableSearch ref="child" @submitItem="submitDeptPlanFormItems"
          @deleteItem="deleteDeptPlanFormItems" @submitDeptPlanForm="submitDeptPlanForm" :selection="selection"
          @search="reload" />
      </template> -->

          <!-- 审批状态 -->

          <template v-slot:APPROVE_STATE="{ row }">
            <el-tag v-if="row.APPROVE_STATE == 0" type="primary" size="mini">新增</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 1" type="success" size="mini">已提交</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 2" type="primary" size="mini">已审核</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 3" type="primary" size="mini">已审批</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 4" type="warning" size="mini">审核不通过</el-tag>
            <el-tag v-else-if="row.APPROVE_STATE == 5" type="warning" size="mini">审批不通过</el-tag>
          </template>

          <!-- 类型 -->

          <template v-slot:TYPE="{ row }">
            <el-tag v-if="row.TYPE == 1" type="info" size="mini">正常申报</el-tag>
            <el-tag v-else-if="row.TYPE == 2" type="info" size="mini">补充申报</el-tag>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<script>
import DeptPlanDeclarationTopTableSearch from './DeptPlanDeclarationTopTableSearch.vue';
import {
  getDeptPlanTableData,
  addDeptPlanTableDataItem,
  deleteDeptPlanTableDataItem,
  submitDeptPlanTableDataItem,
} from '@/api/KSInventory/DeptPlanDeclaration';
import Vue from 'vue';
import paneTableHeight from '../paneTableHeight';

export default {
  name: 'DeptPlanDeclarationTopTable',
  mixins: [paneTableHeight],
  props: {
    IsReload: { default: false },
    hideSearch: { type: Boolean, default: false }
  },
  components: {
    DeptPlanDeclarationTopTableSearch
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
          prop: 'ID',
          label: '计划单号',
          minWidth: 100,
          align: 'center',
          showOverflowTooltip: true,
          fixed: 'left'
        },
        {
          prop: 'PLAN_MONTH_TIME',
          label: '计划月份',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 90
        },
        {
          prop: 'APPROVE_STATE',
          label: '审批状态',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 90,
          slot: 'APPROVE_STATE'
        },
        {
          prop: 'TYPE',
          label: '申报类型',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 90,
          slot: 'TYPE'
        },
        {
          prop: 'DEPT_TWO_NAME',
          label: '科室名称',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 192
        },
        {
          prop: 'CREATE_TIME',
          label: '创建时间',
          align: 'center',
          showOverflowTooltip: true,
          width: 160,
        },
        {
          prop: 'CREATE_MAN',
          label: '创建人',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 80
        },
        {
          prop: 'REMARK',
          label: '备注',
          align: 'center',
          showOverflowTooltip: true,
          minWidth: 110
        }
      ],
      toolbar: false,
      pageSize: 10,
      pagerCount: 5,
      pageSizes: [10, 20, 50, 100],
      selection: [],
      current: null,
      showEdit: false,
      showImport: false,
      data: [],
      key: 0,
      localBus: new Vue()
    };
  },
  methods: {
    /* 表格数据源 */
    datasource({ page, limit, where, order }) {
      let data = getDeptPlanTableData({ page, limit, where, order }).then((res) => {
        var tData = {
          count: res.total,
          list: res.result
        };
        return tData;
      });
      return data;
    },
    /* 刷新表格 */
    reload(where) {
      this.$refs.table.reload({ page: 1, where: where });
    },
    submitDeptPlanForm(data) {
      addDeptPlanTableDataItem(data.createDeptPlanForm).then((res) => {
        if (res.code == 200) {
          this.$message.success(res.msg);
          if (this.$refs.child && this.$refs.child.where) {
            this.$refs.child.where.createDeptPlandialogVisible = false;
          }
          this.$emit('createSuccess');
          this.reload();
        } else {
          this.$message.error(res.msg);
        }
      }).catch((error) => {
        this.$message.error(error);
      });
    },
    deleteDeptPlanFormItems(data) {
      this.$confirm('是否删除选中的数据?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteDeptPlanTableDataItem(data).then((res) => {
          if (res.code == 200) {
            this.$message.success(res.msg);
            this.reload();
          } else {
            this.$message.error(res.msg);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    submitDeptPlanFormItems(data) {
      this.$confirm('是否提交选中的数据?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        submitDeptPlanTableDataItem(data).then((res) => {
            this.$message.success(res.msg);
            this.reload();
            this.$bus.$emit("submitDeptPlanTableDataItem")
        }).catch(err=>{
          this.$message.error(err);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消提交'
        });
      });
    },
    onCurrentChange(current) {
      this.current = current;
      this.$emit('getCurrent', current);
    },
  },
  watch: {
    IsReload() {
      if (this.IsReload == true) {
        this.reload(); // 调用刷新表格的方法
      }
    },
    selection(){
      this.$emit("TopTableSelection",this.selection)
    }
  },
  created() {
    localStorage.setItem('DeptPlanDeclarationTopTableSize', JSON.stringify('mini'));
    // this.getdatasource();
    // this.GetConsume();
  },
  mounted(){
    this.$bus.$on('handleCommand', (data) => {
      this.reload();
    });
  },
  beforeDestroy(){
    this.$bus.$off('handleCommand')
  },
};
</script>

<style scoped>
.dept-plan-declaration-top {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.dept-plan-declaration-top >>> .spd-panel--search {
  flex: none;
}

.dept-plan-declaration-top >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dept-plan-declaration-top >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.dept-plan-declaration-top >>> .ele-pro-table {
  height: 100%;
}
</style>
