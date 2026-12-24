<template>
  <el-dialog
    :title="`修改密码 - ${pdaAccount}`"
    :visible.sync="dialogVisible"
    width="480px"
    append-to-body
    :close-on-click-modal="false"
    @closed="resetForm"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="100px" size="small">
      <el-form-item label="新密码" prop="PASSWORD">
        <el-input v-model="form.PASSWORD" show-password autocomplete="new-password" />
      </el-form-item>
      <el-form-item label="确认密码" prop="CONFIRM_PASSWORD">
        <el-input
          v-model="form.CONFIRM_PASSWORD"
          show-password
          autocomplete="new-password"
          @keyup.enter.native="handleSubmit"
        />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { changePdaPassword } from '@/api/UserManage/UMPDA';
import { checkEditPasswordStrength, encryptPdaPassword } from '../utils';

export default {
  name: 'PdaPasswordDialog',
  props: {
    visible: Boolean,
    pdaId: [String, Number],
    pdaAccount: {
      type: String,
      default: ''
    }
  },
  data() {
    const validateConfirm = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请再次输入新密码'));
      } else if (value !== this.form.PASSWORD) {
        callback(new Error('两次输入的密码不一致'));
      } else {
        callback();
      }
    };
    return {
      dialogVisible: false,
      submitting: false,
      form: {
        PASSWORD: '',
        CONFIRM_PASSWORD: ''
      },
      rules: {
        PASSWORD: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
        CONFIRM_PASSWORD: [{ required: true, validator: validateConfirm, trigger: 'blur' }]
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
    resetForm() {
      this.form = { PASSWORD: '', CONFIRM_PASSWORD: '' };
      this.$refs.form?.clearValidate();
    },
    handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return;
        if (!checkEditPasswordStrength(this.form.PASSWORD)) {
          this.$message.warning(
            '密码应长度大于等于8位，包含大写、小写、特殊字符、阿拉伯数字其中3种'
          );
          return;
        }
        this.submitting = true;
        try {
          const res = await changePdaPassword(
            this.pdaId,
            encryptPdaPassword(this.form.PASSWORD, true)
          );
          if (res?.code == 200 || res?.code === '200') {
            this.$message.success(res?.msg || '密码修改成功');
            this.dialogVisible = false;
            this.$emit('success');
          } else if (res?.code == 301) {
            this.$message.error(res?.msg || '登录失效');
          } else {
            this.$message.error(res?.msg || '密码修改失败');
          }
        } catch (e) {
          this.$message.error(e.message || '密码修改失败');
        } finally {
          this.submitting = false;
        }
      });
    }
  }
};
</script>
