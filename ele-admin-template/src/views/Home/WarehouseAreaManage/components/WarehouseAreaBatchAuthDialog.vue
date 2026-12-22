<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    width="580px"
    top="8vh"
    append-to-body
    :close-on-click-modal="false"
    @open="handleOpen"
    @closed="resetForm"
  >
    <el-alert
      :title="modeAlertTitle"
      :type="modeAlertType"
      :closable="false"
      show-icon
      class="batch-auth-tip"
    />

    <el-form ref="batchAuthForm" :model="form" :rules="rules" label-width="96px" size="mini">
      <el-form-item label="已选库房/库区">
        <div class="selected-area-box">
          <el-tag
            v-for="item in normalizedAreas"
            :key="item.AREA_CODE"
            size="mini"
            :type="item.AREA_TYPE === 'WAREHOUSE' ? 'primary' : 'success'"
            class="selected-area-tag"
          >
            {{ item.AREA_CODE }} - {{ item.AREA_NAME }}
          </el-tag>
        </div>
      </el-form-item>

      <el-form-item label="操作方式" prop="MODE">
        <el-radio-group v-model="form.MODE">
          <el-radio-button label="APPEND">追加权限</el-radio-button>
          <el-radio-button label="REPLACE">覆盖权限</el-radio-button>
          <el-radio-button label="REMOVE">移除权限</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="权限类型" prop="AUTH_TYPE">
        <el-radio-group v-model="form.AUTH_TYPE" @change="handleTypeChange">
          <el-radio-button label="ALL">所有人</el-radio-button>
          <el-radio-button label="GROUP">权限组</el-radio-button>
          <el-radio-button label="USER">用户名</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="form.AUTH_TYPE === 'GROUP'" label="权限组" prop="AUTH_TARGETS">
        <el-select
          v-model="form.AUTH_TARGETS"
          multiple
          collapse-tags
          filterable
          remote
          clearable
          placeholder="搜索并选择权限组（可多选）"
          :remote-method="loadGroupOptions"
          :loading="optionLoading"
          class="full-width"
        >
          <el-option
            v-for="item in groupOptions"
            :key="item.VALUE"
            :label="item.LABEL"
            :value="String(item.VALUE)"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="form.AUTH_TYPE === 'USER'" label="用户名" prop="AUTH_TARGETS">
        <el-select
          v-model="form.AUTH_TARGETS"
          multiple
          collapse-tags
          filterable
          remote
          clearable
          placeholder="搜索并选择用户名/姓名（可多选）"
          :remote-method="loadUserOptions"
          :loading="optionLoading"
          class="full-width"
        >
          <el-option
            v-for="item in userOptions"
            :key="item.VALUE"
            :label="item.LABEL"
            :value="String(item.VALUE)"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="form.MODE !== 'REMOVE'" label="状态">
        <el-radio-group v-model="form.ENABLED_FLAG">
          <el-radio-button label="1">启用</el-radio-button>
          <el-radio-button label="0">停用</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="form.MODE !== 'REMOVE'" label="备注">
        <el-input
          v-model="form.REMARK"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          :placeholder="form.MODE === 'APPEND' ? '可选；留空时不覆盖已有权限的备注' : '请输入备注（可选）'"
        />
      </el-form-item>
    </el-form>

    <span slot="footer">
      <el-button size="mini" @click="dialogVisible = false">取消</el-button>
      <el-button
        size="mini"
        :type="form.MODE === 'REMOVE' ? 'danger' : 'primary'"
        :loading="saving"
        @click="submitForm"
      >
        {{ submitButtonText }}
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
import {
  batchSaveWarehouseAreaAuth,
  queryAuthGroupOptions,
  queryAuthUserOptions
} from '@/api/Home/WarehouseAreaManage';

const defaultForm = () => ({
  MODE: 'APPEND',
  AUTH_TYPE: 'GROUP',
  AUTH_TARGETS: [],
  ENABLED_FLAG: '1',
  REMARK: ''
});

export default {
  name: 'WarehouseAreaBatchAuthDialog',
  props: {
    visible: Boolean,
    areas: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      saving: false,
      optionLoading: false,
      form: defaultForm(),
      groupOptions: [],
      userOptions: [],
      rules: {
        MODE: [{ required: true, message: '请选择操作方式', trigger: 'change' }],
        AUTH_TYPE: [{ required: true, message: '请选择权限类型', trigger: 'change' }],
        AUTH_TARGETS: [
          {
            validator: (_rule, value, callback) => {
              if (this.form.AUTH_TYPE === 'ALL') {
                callback();
                return;
              }
              if (!Array.isArray(value) || value.length === 0) {
                callback(new Error(this.form.AUTH_TYPE === 'GROUP' ? '请选择权限组' : '请选择用户'));
                return;
              }
              callback();
            },
            trigger: 'change'
          }
        ]
      }
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      }
    },
    normalizedAreas() {
      const seen = {};
      return (Array.isArray(this.areas) ? this.areas : []).filter((item) => {
        if (!item || !item.AREA_CODE || seen[item.AREA_CODE]) {
          return false;
        }
        seen[item.AREA_CODE] = true;
        return true;
      });
    },
    dialogTitle() {
      return `批量设置访问权限（已选 ${this.normalizedAreas.length} 个库房/库区）`;
    },
    modeAlertType() {
      if (this.form.MODE === 'REPLACE') return 'warning';
      if (this.form.MODE === 'REMOVE') return 'warning';
      return 'info';
    },
    modeAlertTitle() {
      if (this.form.MODE === 'REPLACE') {
        return '覆盖权限：将先清空所选库房/库区原有的全部访问权限，再写入本次配置的权限对象，请谨慎操作。';
      }
      if (this.form.MODE === 'REMOVE') {
        return '移除权限：将从所选库房/库区中删除下方指定的权限对象配置，不影响其他权限。';
      }
      return '追加权限：保留所选库房/库区原有权限，新增本次配置的权限对象；若目标已存在相同权限，将同步更新其状态与备注。';
    },
    submitButtonText() {
      if (this.form.MODE === 'REPLACE') return '确认覆盖';
      if (this.form.MODE === 'REMOVE') return '确认移除';
      return '保存';
    }
  },
  methods: {
    handleOpen() {
      this.form = defaultForm();
      this.$nextTick(() => {
        if (this.$refs.batchAuthForm) {
          this.$refs.batchAuthForm.clearValidate();
        }
      });
      this.loadOptionsForType(this.form.AUTH_TYPE);
    },
    resetForm() {
      this.form = defaultForm();
      this.$nextTick(() => {
        if (this.$refs.batchAuthForm) {
          this.$refs.batchAuthForm.clearValidate();
        }
      });
    },
    handleTypeChange(val) {
      this.form.AUTH_TARGETS = [];
      this.$nextTick(() => {
        if (this.$refs.batchAuthForm) {
          this.$refs.batchAuthForm.clearValidate('AUTH_TARGETS');
        }
      });
      this.loadOptionsForType(val);
    },
    loadOptionsForType(type) {
      if (type === 'GROUP') {
        this.loadGroupOptions('');
      } else if (type === 'USER') {
        this.loadUserOptions('');
      }
    },
    loadGroupOptions(keyword) {
      this.optionLoading = true;
      queryAuthGroupOptions(keyword || '')
        .then((res) => {
          this.groupOptions = res.result || [];
        })
        .catch((err) => this.$message.error(err.message || '加载权限组失败'))
        .finally(() => {
          this.optionLoading = false;
        });
    },
    loadUserOptions(keyword) {
      this.optionLoading = true;
      queryAuthUserOptions(keyword || '')
        .then((res) => {
          this.userOptions = res.result || [];
        })
        .catch((err) => this.$message.error(err.message || '加载用户失败'))
        .finally(() => {
          this.optionLoading = false;
        });
    },
    submitForm() {
      this.$refs.batchAuthForm.validate((valid) => {
        if (!valid) return;
        const areaCodes = this.normalizedAreas.map((item) => item.AREA_CODE);
        if (!areaCodes.length) {
          this.$message.warning('请先勾选需要设置权限的库房/库区');
          return;
        }

        const execute = () => {
          this.saving = true;
          batchSaveWarehouseAreaAuth({
            AREA_CODES: areaCodes,
            MODE: this.form.MODE,
            AUTH_TYPE: this.form.AUTH_TYPE,
            AUTH_TARGETS: this.form.AUTH_TYPE === 'ALL' ? ['ALL'] : this.form.AUTH_TARGETS,
            ENABLED_FLAG: this.form.ENABLED_FLAG,
            REMARK: this.form.REMARK
          })
            .then((res) => {
              this.$message.success(res.msg || '批量设置权限成功');
              this.dialogVisible = false;
              this.$emit('success');
            })
            .catch((err) => {
              this.$message.error(err.message || '批量设置权限失败');
            })
            .finally(() => {
              this.saving = false;
            });
        };

        if (this.form.MODE === 'REPLACE') {
          this.$confirm(
            `确定清空已选 ${areaCodes.length} 个库房/库区原有的全部访问权限，并覆盖为当前配置吗？`,
            '覆盖权限确认',
            { type: 'warning' }
          )
            .then(execute)
            .catch(() => {});
          return;
        }

        if (this.form.MODE === 'REMOVE') {
          this.$confirm(
            `确定从已选 ${areaCodes.length} 个库房/库区中移除所选的访问权限配置吗？`,
            '移除权限确认',
            { type: 'warning' }
          )
            .then(execute)
            .catch(() => {});
          return;
        }

        execute();
      });
    }
  }
};
</script>

<style scoped>
.batch-auth-tip {
  margin-bottom: 14px;
}

.selected-area-box {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 96px;
  overflow-y: auto;
  padding: 6px 8px;
  background: #f7f9fc;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  line-height: 1.4;
}

.selected-area-tag {
  margin: 0;
}

.full-width {
  width: 100%;
}
</style>
