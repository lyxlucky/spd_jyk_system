<template>
  <el-dialog :title="`编辑资料 - ${userName}`" :visible.sync="dialogVisible" width="520px" append-to-body :close-on-click-modal="false" @open="loadData">
    <div v-loading="dataLoading" class="um-dialog-body-sm">
    <el-form ref="form" :model="form" :rules="rules" label-width="120px" size="small">
      <el-form-item label="姓名" prop="Nickname">
        <el-input v-model="form.Nickname" />
      </el-form-item>
      <el-form-item label="所属供应商">
        <el-select v-model="form.Supplier_ID" filterable clearable style="width: 100%">
          <el-option label="无" value="0" />
          <el-option v-for="item in supplierList" :key="item.Supplier_Code" :label="item.Supplier_Name" :value="String(item.Supplier_Code)" />
        </el-select>
      </el-form-item>
      <el-form-item label="职位">
        <el-input v-model="form.POSITION" />
      </el-form-item>
      <el-form-item label="查看全科室计划">
        <el-switch
          v-model="form.IS_VIEW_ALL_DEPT_PLAN"
          active-value="1"
          inactive-value="0"
        />
        <span class="um-switch-tip">开启后在科室申领计划页可查看全部授权科室计划</span>
      </el-form-item>
    </el-form>
    </div>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" :disabled="dataLoading" @click="handleSubmit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getUserByID, getSupplierList, updateUser } from '@/api/UserManage/UMUsers';

export default {
  name: 'EditUserDialog',
  props: {
    visible: Boolean,
    userId: [Number, String],
    userName: String,
    userData: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      dialogVisible: false,
      dataLoading: false,
      submitting: false,
      supplierList: [],
      form: {
        Nickname: '',
        Supplier_ID: '0',
        POSITION: '',
        IS_VIEW_ALL_DEPT_PLAN: '0'
      },
      rules: {
        Nickname: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
      }
    };
  },
  watch: {
    visible(val) {
      this.dialogVisible = val;
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  methods: {
    async loadData() {
      this.dataLoading = true;
      try {
        const [userRes, supRes] = await Promise.all([
          getUserByID(this.userId).catch(() => null),
          getSupplierList()
        ]);
        this.supplierList = supRes.result || [];
        const info = (userRes && userRes.result) || this.userData || {};
        this.form = {
          Nickname: info.Nickname || '',
          Supplier_ID:
            info.Supplier_ID != null && info.Supplier_ID !== ''
              ? String(info.Supplier_ID)
              : '0',
          POSITION: info.POSITION || '',
          IS_VIEW_ALL_DEPT_PLAN:
            String(info.IS_VIEW_ALL_DEPT_PLAN ?? '0') === '1' ? '1' : '0'
        };
      } catch (e) {
        this.$message.error(e.message || '加载失败');
      } finally {
        this.dataLoading = false;
      }
    },
    async handleSubmit() {
      const valid = await this.$refs.form.validate().catch(() => false);
      if (!valid) return;
      this.submitting = true;
      try {
        await updateUser({
          ID: this.userId,
          ...this.form
        });
        if (
          this.userId != null &&
          String(this.userId) === String(this.$store.state.user.info?.ID)
        ) {
          this.$store.commit(
            'user/setViewAllDeptPlan',
            this.form.IS_VIEW_ALL_DEPT_PLAN
          );
        }
        this.$message.success('修改成功');
        this.dialogVisible = false;
        this.$emit('success');
      } catch (e) {
        this.$message.error(e.message || '修改失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.um-dialog-body-sm {
  min-height: 200px;
}
.um-switch-tip {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
