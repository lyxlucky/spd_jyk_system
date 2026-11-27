<!-- 明细工具栏：单行紧凑 -->
<template>
  <el-form
    size="mini"
    :inline="true"
    class="dept-approval-toolbar-form"
    @keyup.enter.native="search"
    @submit.native.prevent
  >
    <el-form-item label="品种">
      <el-input
        class="dept-approval-var-input"
        v-model="where.VARIETIE_CODE_NEW"
        placeholder="编码/名称/规格"
        clearable
      />
    </el-form-item>
    <el-form-item label="厂家">
      <el-input
        class="dept-approval-mfr-input"
        v-model="where.MANUFACTURING_ENT_NAME"
        placeholder="生产企业"
        clearable
      />
    </el-form-item>
    <el-form-item label="注册证">
      <el-input
        class="dept-approval-auth-input"
        v-model="where.APPROVAL_NUMBER"
        placeholder="注册证号"
        clearable
      />
    </el-form-item>
    <el-form-item class="dept-approval-toolbar-actions">
      <el-button type="primary" @click="search">查询</el-button>
      <el-button type="danger" plain :disabled="IsDisabled" @click="deleteItem">剔除</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
export default {
  props: [
    'DeptDeclarAndApprovalTopTableCurrent',
    'selection',
    'datasourceList',
    'TopTableSelection'
  ],
  data() {
    return {
      where: {
        Token: '',
        VARIETIE_CODE_NEW: '',
        MANUFACTURING_ENT_NAME: '',
        APPROVAL_NUMBER: ''
      }
    };
  },
  computed: {
    IsDisabled() {
      return !this.selection || this.selection.length === 0;
    }
  },
  methods: {
    deleteItem() {
      this.$emit('deleteItem', this.selection);
    },
    search() {
      this.$emit('search', { ...this.where });
    },
    reset() {
      this.where = {
        Token: '',
        VARIETIE_CODE_NEW: '',
        MANUFACTURING_ENT_NAME: '',
        APPROVAL_NUMBER: ''
      };
      this.search();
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

.dept-approval-var-input {
  width: 140px;
}

.dept-approval-mfr-input,
.dept-approval-auth-input {
  width: 120px;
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
