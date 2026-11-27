<!-- 审批工具栏：单行紧凑 -->
<template>
  <el-form
    size="mini"
    :inline="true"
    class="dept-approval-toolbar-form"
    @keyup.enter.native="search"
    @submit.native.prevent
  >
    <el-form-item label="审批状态">
      <el-select
        class="dept-approval-state"
        v-model="where.APPROVE_STATE"
        placeholder="全部"
        clearable
        @change="onApproveStateChange"
      >
        <el-option label="全部" value="" />
        <el-option label="未审批" :value="1" />
        <el-option label="已审批" :value="3" />
      </el-select>
    </el-form-item>
    <el-form-item class="dept-approval-toolbar-actions">
      <el-button type="primary" :disabled="isDisable" @click="approval">审批通过</el-button>
      <el-button type="danger" plain :disabled="isDisable" @click="denyApproval">审批不通过</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { DeptDeclarApproval, DeptDeclarDeny } from '@/api/KSInventory/DeptDeclarAndApproval';

export default {
  props: ['selection'],
  data() {
    return {
      where: {
        APPROVE_STATE: ''
      }
    };
  },
  computed: {
    isDisable() {
      return !this.selection || this.selection.length === 0;
    }
  },
  methods: {
    search() {
      this.$emit('reload', { ...this.where });
    },
    onApproveStateChange() {
      this.$emit('reload', { ...this.where });
    },
    approval() {
      this.$confirm('确认要提交数据嘛？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          DeptDeclarApproval(this.selection).then((res) => {
            if (res.code == 200) {
              this.$message({ type: 'success', message: '提交成功!' });
            } else {
              this.$message({ type: 'error', message: res.msg });
            }
            this.$emit('reload', { ...this.where });
          });
        })
        .catch(() => {
          this.$message({ type: 'info', message: '已取消提交' });
        });
    },
    denyApproval() {
      this.$confirm('确认要提交数据嘛？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          DeptDeclarDeny(this.selection).then((res) => {
            if (res.code == 200) {
              this.$message({ type: 'success', message: '提交成功!' });
            } else {
              this.$message({ type: 'error', message: res.msg });
            }
            this.$emit('reload', { ...this.where });
          });
        })
        .catch(() => {
          this.$message({ type: 'info', message: '已取消提交' });
        });
    }
  }
};
</script>

<style scoped lang="scss">
.dept-approval-toolbar-form {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  min-width: 0;
  margin: 0;
}

.dept-approval-toolbar-form :deep(.el-form-item) {
  display: inline-flex;
  align-items: center;
  margin: 0 6px 0 0;
  flex-shrink: 0;
}

.dept-approval-toolbar-form :deep(.el-form-item__label) {
  padding: 0 4px 0 0;
  line-height: 28px;
  font-size: 12px;
  color: #606266;
}

.dept-approval-toolbar-form :deep(.el-form-item__content) {
  line-height: 28px;
}

.dept-approval-state {
  width: 100px;
}

.dept-approval-toolbar-actions :deep(.el-form-item__content) {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;
}

.dept-approval-toolbar-actions :deep(.el-button) {
  margin: 0;
  padding: 5px 8px;
}
</style>
