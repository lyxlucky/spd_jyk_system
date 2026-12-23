<!-- 库存状态筛选：单行，与左侧标题栏同高 -->
<template>
  <el-form size="mini" :inline="true" class="ks-scan-toolbar-form">
    <el-form-item label="库存状态">
      <el-select class="ks-scan-state-select" :value="value" @input="$emit('input', $event)">
        <el-option label="全部" value="" />
        <el-option label="在库" value="1" />
        <el-option label="已消耗" value="0" />
        <el-option label="无剩余库存" value="empty" />
        <el-option label="未收货" value="unreceived" />
        <el-option label="库存待核实" value="pending" />
      </el-select>
    </el-form-item>
  </el-form>
</template>

<script>
export default {
  props: {
    value: { type: String, required: true }
  }
};
</script>

<style scoped lang="scss">
.ks-scan-toolbar-form {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  min-width: 0;
  margin: 0;
}

.ks-scan-toolbar-form :deep(.el-form-item) {
  display: inline-flex;
  align-items: center;
  margin: 0;
}

.ks-scan-toolbar-form :deep(.el-form-item__label) {
  padding: 0 4px 0 0;
  line-height: 28px;
  font-size: 12px;
  color: #606266;
}

.ks-scan-toolbar-form :deep(.el-form-item__content) {
  line-height: 28px;
}

.ks-scan-state-select {
  width: 120px;
}
</style>
