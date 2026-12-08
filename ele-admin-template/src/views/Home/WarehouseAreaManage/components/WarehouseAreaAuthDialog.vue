<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    width="860px"
    top="5vh"
    append-to-body
    :close-on-click-modal="false"
    @open="handleOpen"
  >
    <div class="auth-toolbar">
      <el-form :inline="true" :model="query" size="mini" class="auth-query-form" @submit.native.prevent>
        <el-form-item label="权限类型">
          <el-select v-model="query.AUTH_TYPE" clearable placeholder="全部" style="width: 110px">
            <el-option label="所有人" value="ALL" />
            <el-option label="权限组" value="GROUP" />
            <el-option label="用户名" value="USER" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.ENABLED_FLAG" clearable placeholder="全部" style="width: 96px">
            <el-option label="启用" value="1" />
            <el-option label="停用" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input
            v-model="query.KEYWORD"
            clearable
            placeholder="权限组名 / 用户名 / 姓名"
            style="width: 190px"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <el-button type="success" size="mini" icon="el-icon-plus" @click="openEditDialog()">
        新增权限
      </el-button>
    </div>

    <el-alert
      title="同一库房可配置多条权限（支持所有人、多个权限组、多个用户名）；满足任意一条已启用配置即可访问该库房及下级库区。"
      type="info"
      :closable="false"
      show-icon
      class="auth-tip"
    />

    <vxe-table
      v-loading="loading"
      :data="rows"
      border
      round
      size="mini"
      height="360"
      show-overflow
      :row-config="{ isHover: true }"
      :column-config="{ resizable: true }"
      empty-text="暂未配置访问权限"
    >
      <vxe-column type="seq" title="序号" width="55" align="center" />
      <vxe-column title="权限类型" width="96" align="center">
        <template #default="{ row }">
          <el-tag size="mini" :type="authTypeTag(row.AUTH_TYPE)">
            {{ authTypeLabel(row.AUTH_TYPE) }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column field="AUTH_TARGET" title="对象标识" width="140" />
      <vxe-column field="AUTH_TARGET_NAME" title="对象名称" min-width="170" />
      <vxe-column title="状态" width="76" align="center">
        <template #default="{ row }">
          <el-tag size="mini" :type="row.ENABLED_FLAG === '1' ? 'success' : 'info'">
            {{ row.ENABLED_FLAG === '1' ? '启用' : '停用' }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column field="REMARK" title="备注" min-width="120" show-overflow="tooltip" />
      <vxe-column field="CREATE_BY" title="创建人" width="90" align="center" />
      <vxe-column title="操作" width="185" align="center" fixed="right">
        <template #default="{ row }">
          <el-button size="mini" type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button
            size="mini"
            :type="row.ENABLED_FLAG === '1' ? 'warning' : 'success'"
            @click="toggleRow(row)"
          >
            {{ row.ENABLED_FLAG === '1' ? '停用' : '启用' }}
          </el-button>
          <el-button size="mini" type="danger" @click="deleteRow(row)">删除</el-button>
        </template>
      </vxe-column>
    </vxe-table>

    <el-pagination
      class="auth-pagination"
      background
      layout="total, sizes, prev, pager, next"
      :page-sizes="[10, 20, 50, 100]"
      :current-page.sync="page.page"
      :page-size.sync="page.size"
      :total="page.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <el-dialog
      :title="form.ID ? '编辑访问权限' : '新增访问权限'"
      :visible.sync="editVisible"
      width="520px"
      append-to-body
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="authForm" :model="form" :rules="rules" label-width="96px" size="mini">
        <el-form-item label="库房/库区">
          <el-input :value="areaDisplayText" disabled />
        </el-form-item>
        <el-form-item label="权限类型" prop="AUTH_TYPE">
          <el-radio-group v-model="form.AUTH_TYPE" :disabled="!!form.ID" @change="handleTypeChange">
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
            :multiple-limit="form.ID ? 1 : 0"
            filterable
            remote
            clearable
            placeholder="搜索并选择权限组（可多选）"
            :remote-method="loadGroupOptions"
            :loading="optionLoading"
            style="width: 100%"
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
            :multiple-limit="form.ID ? 1 : 0"
            filterable
            remote
            clearable
            placeholder="搜索并选择用户名/姓名（可多选）"
            :remote-method="loadUserOptions"
            :loading="optionLoading"
            style="width: 100%"
          >
            <el-option
              v-for="item in userOptions"
              :key="item.VALUE"
              :label="item.LABEL"
              :value="String(item.VALUE)"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.ENABLED_FLAG">
            <el-radio-button label="1">启用</el-radio-button>
            <el-radio-button label="0">停用</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.REMARK" type="textarea" maxlength="500" show-word-limit />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="mini" @click="editVisible = false">取消</el-button>
        <el-button size="mini" type="primary" :loading="saving" @click="submitForm">保存</el-button>
      </span>
    </el-dialog>
  </el-dialog>
</template>

<script>
import {
  deleteWarehouseAreaAuth,
  enableWarehouseAreaAuth,
  queryAuthGroupOptions,
  queryAuthUserOptions,
  queryWarehouseAreaAuth,
  saveWarehouseAreaAuth
} from '@/api/Home/WarehouseAreaManage';

const defaultQuery = () => ({
  AUTH_TYPE: '',
  ENABLED_FLAG: '',
  KEYWORD: ''
});

const defaultForm = () => ({
  ID: '',
  AUTH_TYPE: 'GROUP',
  AUTH_TARGETS: [],
  ENABLED_FLAG: '1',
  REMARK: ''
});

export default {
  name: 'WarehouseAreaAuthDialog',
  props: {
    visible: Boolean,
    area: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      saving: false,
      optionLoading: false,
      rows: [],
      query: defaultQuery(),
      page: { page: 1, size: 20, total: 0 },
      editVisible: false,
      form: defaultForm(),
      groupOptions: [],
      userOptions: [],
      rules: {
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
    areaDisplayText() {
      if (!this.area) return '';
      return `${this.area.AREA_CODE || ''} - ${this.area.AREA_NAME || ''}`;
    },
    dialogTitle() {
      return this.area ? `库房访问权限配置 - ${this.areaDisplayText}` : '库房访问权限配置';
    }
  },
  methods: {
    authTypeLabel(type) {
      if (type === 'ALL') return '所有人';
      if (type === 'GROUP') return '权限组';
      if (type === 'USER') return '用户名';
      return type || '';
    },
    authTypeTag(type) {
      if (type === 'ALL') return 'warning';
      if (type === 'GROUP') return 'primary';
      if (type === 'USER') return 'success';
      return 'info';
    },
    handleOpen() {
      this.query = defaultQuery();
      this.page.page = 1;
      this.loadList();
    },
    handleSearch() {
      this.page.page = 1;
      this.loadList();
    },
    resetQuery() {
      this.query = defaultQuery();
      this.page.page = 1;
      this.loadList();
    },
    handleSizeChange() {
      this.page.page = 1;
      this.loadList();
    },
    handleCurrentChange() {
      this.loadList();
    },
    loadList() {
      if (!this.area?.AREA_CODE) {
        this.rows = [];
        this.page.total = 0;
        return;
      }
      this.loading = true;
      queryWarehouseAreaAuth({
        AREA_CODE: this.area.AREA_CODE,
        AUTH_TYPE: this.query.AUTH_TYPE,
        ENABLED_FLAG: this.query.ENABLED_FLAG,
        KEYWORD: this.query.KEYWORD,
        page: this.page.page,
        size: this.page.size
      })
        .then((res) => {
          this.rows = res.result || [];
          this.page.total = Number(res.total || res.count || 0);
        })
        .catch((err) => {
          this.$message.error(err.message || '加载访问权限失败');
        })
        .finally(() => {
          this.loading = false;
        });
    },
    openEditDialog(row) {
      if (row) {
        this.form = {
          ID: row.ID,
          AUTH_TYPE: row.AUTH_TYPE || 'GROUP',
          AUTH_TARGETS: row.AUTH_TYPE === 'ALL' ? [] : [String(row.AUTH_TARGET || '')],
          ENABLED_FLAG: row.ENABLED_FLAG === '0' ? '0' : '1',
          REMARK: row.REMARK || ''
        };
      } else {
        this.form = defaultForm();
      }
      this.editVisible = true;
      this.loadOptionsForType(this.form.AUTH_TYPE);
    },
    handleTypeChange(val) {
      this.form.AUTH_TARGETS = [];
      this.$nextTick(() => this.$refs.authForm && this.$refs.authForm.clearValidate('AUTH_TARGETS'));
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
    resetForm() {
      this.form = defaultForm();
      this.$nextTick(() => this.$refs.authForm && this.$refs.authForm.clearValidate());
    },
    submitForm() {
      this.$refs.authForm.validate((valid) => {
        if (!valid || !this.area) return;
        this.saving = true;
        saveWarehouseAreaAuth({
          ID: this.form.ID || '',
          AREA_ID: this.area.ID,
          AREA_CODE: this.area.AREA_CODE,
          AUTH_TYPE: this.form.AUTH_TYPE,
          AUTH_TARGET: this.form.AUTH_TYPE === 'ALL' ? 'ALL' : (this.form.AUTH_TARGETS[0] || ''),
          AUTH_TARGETS: this.form.AUTH_TYPE === 'ALL' ? '["ALL"]' : JSON.stringify(this.form.AUTH_TARGETS),
          ENABLED_FLAG: this.form.ENABLED_FLAG,
          REMARK: this.form.REMARK
        })
          .then((res) => {
            this.$message.success(res.msg || '保存成功');
            this.editVisible = false;
            this.loadList();
          })
          .catch((err) => {
            this.$message.error(err.message || '保存失败');
          })
          .finally(() => {
            this.saving = false;
          });
      });
    },
    toggleRow(row) {
      const nextFlag = row.ENABLED_FLAG === '1' ? '0' : '1';
      enableWarehouseAreaAuth({ ID: row.ID, ENABLED_FLAG: nextFlag })
        .then((res) => {
          this.$message.success(res.msg || '操作成功');
          this.loadList();
        })
        .catch((err) => this.$message.error(err.message || '操作失败'));
    },
    deleteRow(row) {
      this.$confirm(`确定删除【${this.authTypeLabel(row.AUTH_TYPE)}：${row.AUTH_TARGET_NAME || row.AUTH_TARGET}】的访问权限吗？`, '提示', {
        type: 'warning'
      })
        .then(() => deleteWarehouseAreaAuth({ ID: row.ID }))
        .then((res) => {
          this.$message.success(res.msg || '删除成功');
          this.loadList();
        })
        .catch((err) => {
          if (err !== 'cancel') {
            this.$message.error((err && err.message) || '删除失败');
          }
        });
    }
  }
};
</script>

<style scoped>
.auth-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.auth-query-form {
  flex: 1;
}

.auth-tip {
  margin-bottom: 10px;
}

.auth-pagination {
  margin-top: 10px;
  text-align: right;
}
</style>
