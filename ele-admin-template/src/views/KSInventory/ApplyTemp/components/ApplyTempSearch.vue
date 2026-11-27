<!-- 模板列表工具栏：单行紧凑，不乱折行 -->
<template>
  <el-form
    size="mini"
    :inline="true"
    class="apply-temp-toolbar-form"
    @keyup.enter.native="search"
    @submit.native.prevent
  >
    <el-form-item label="新建">
      <el-input
        v-model="TempletName"
        clearable
        placeholder="模板名称"
        class="apply-temp-input-name"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="Temp_FoundPlanSingle">确认创建</el-button>
    </el-form-item>
    <el-form-item label="查询">
      <el-input
        v-model="where.SerachName"
        clearable
        placeholder="模板名称"
        class="apply-temp-input-name"
      />
    </el-form-item>
    <el-form-item class="apply-temp-toolbar-actions">
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <el-button type="primary" plain @click="UpdateCommon_btn">设为常规</el-button>
      <el-button type="danger" plain @click="UpdateCommon2_btn">取消常规</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import {
  CreateTemplet,
  UpdateCommon,
  UpdateCommon2
} from '@/api/KSInventory/ApplyTemp';

const defaultWhere = () => ({
  SerachName: ''
});

export default {
  props: {
    rowData: Object
  },
  data() {
    return {
      where: defaultWhere(),
      TempletName: ''
    };
  },
  methods: {
    search() {
      this.$emit('search', this.where);
    },
    reset() {
      this.where = defaultWhere();
      this.search();
    },
    Temp_FoundPlanSingle() {
      if (!this.TempletName) {
        this.$message.warning('请输入模板名称');
        return;
      }
      const loading = this.$messageLoading('添加中..');
      var data = {
        TempletName: this.TempletName,
        DeptCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
        Operater: this.$store.state.user.info.UserName
      };
      CreateTemplet(data)
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.$emit('search', this.where);
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    UpdateCommon_btn() {
      if (this.rowData == null) {
        this.$message.warning('请先选择模板');
        return;
      }
      const loading = this.$messageLoading('设置中..');
      UpdateCommon({ ID: this.rowData.ID })
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.search();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
          this.search();
        });
    },
    UpdateCommon2_btn() {
      const loading = this.$messageLoading('设置中..');
      UpdateCommon2()
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.search();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
          this.search();
        });
    }
  }
};
</script>

<style scoped lang="scss">
.apply-temp-toolbar-form {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  min-width: 0;
  margin: 0;
}

.apply-temp-toolbar-form :deep(.el-form-item) {
  display: inline-flex;
  align-items: center;
  margin: 0 6px 0 0;
  flex-shrink: 0;
}

.apply-temp-toolbar-form :deep(.el-form-item__label) {
  padding: 0 4px 0 0;
  line-height: 28px;
  font-size: 12px;
  color: #606266;
}

.apply-temp-toolbar-form :deep(.el-form-item__content) {
  line-height: 28px;
}

.apply-temp-input-name {
  width: 120px;
}

.apply-temp-toolbar-actions :deep(.el-form-item__content) {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;
}

.apply-temp-toolbar-actions :deep(.el-button) {
  margin: 0;
  padding: 5px 8px;
}
</style>
