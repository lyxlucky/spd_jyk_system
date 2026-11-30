<!-- 品种工具栏：两个独立日期 + 单行按钮，不乱折行 -->
<template>
  <div class="apply-temp-data-search">
    <el-form
      size="mini"
      :inline="true"
      class="apply-temp-toolbar-form"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="用量">
        <el-date-picker
          v-model="where.dateFrom"
          type="date"
          class="apply-temp-date"
          value-format="yyyy-MM-dd"
          placeholder="开始"
        />
      </el-form-item>
      <el-form-item label="-">
        <el-date-picker
          v-model="where.dateTo"
          type="date"
          class="apply-temp-date"
          value-format="yyyy-MM-dd"
          placeholder="结束"
        />
      </el-form-item>
      <el-form-item label="品种">
        <el-input
          v-model="where.SerachName"
          class="apply-temp-var-input"
          placeholder="品名/编码/规格/厂家"
          clearable
        />
      </el-form-item>
      <el-form-item class="apply-temp-toolbar-actions">
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="saveApplyNum">保存</el-button>
        <el-button type="primary" @click="showDialogTableVisible">添加品种</el-button>
        <el-dropdown trigger="click">
          <el-button type="primary" plain>
            模板<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item @click.native="showDialogTableVisible2">导入模板</el-dropdown-item>
            <el-dropdown-item @click.native="exportData">导出模板</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <el-button
          v-if="!IsDisabled"
          type="primary"
          @click="addTempVar"
        >确认申领</el-button>
      </el-form-item>
    </el-form>

    <el-dialog
      title="导入模板品种"
      :visible.sync="dialogTableVisible2"
      width="30%"
      append-to-body
    >
      <div style="width: 100%; text-align: center">
        <form action="" id="CreateBydFpform">
          <input
            type="text"
            size="mini"
            style="display: none"
            name="TEMPLET_MAIN_ID"
            autocomplete="off"
            :value="TEMPLET_MAIN_ID"
          />
          <input
            type="text"
            size="mini"
            style="display: none"
            name="Token"
            autocomplete="off"
            :value="Token"
          />
          <div class="layui-form-item">
            <label style="width: 170px">选择文件:</label>
            <input
              id="FILE"
              size="mini"
              style="height: 30px; width: 200px; display: inline; margin-left: 5px"
              name="FILE"
              type="file"
              value=""
              required="required"
              autocomplete="off"
            />
          </div>
        </form>
        <el-button type="primary" size="mini" icon="el-icon-check" @click="importFile">
          确定
        </el-button>
      </div>
    </el-dialog>

    <AuthVarTable
      :visible.sync="dialogTableVisible"
      :ApplyTempTableDataID="ApplyTempTableDataID"
    />
  </div>
</template>

<script>
  import { TOKEN_STORE_NAME } from '@/config/setting';
  import { KeepTempletDeta, ImportTempExcel } from '@/api/KSInventory/ApplyTemp';
  import AuthVarTable from './AuthVarTable.vue';

  const defaultWhere = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      Token: '',
      PlanNum: '',
      is_second_app: '',
      SerachName: '',
      dateFrom: start.toISOString().split('T')[0],
      dateTo: end.toISOString().split('T')[0]
    };
  };

  export default {
    props: [
      'ApplyTempTableDataSearch',
      'selection',
      'IntroduceUserDefinedTempSearch'
    ],
    components: {
      AuthVarTable
    },
    data() {
      return {
        where: defaultWhere(),
        dialogTableVisible: false,
        dialogTableVisible2: false,
        TEMPLET_MAIN_ID: null,
        Token: sessionStorage.getItem(TOKEN_STORE_NAME)
      };
    },
    computed: {
      ApplyTempTableDataID() {
        return this.ApplyTempTableDataSearch;
      },
      IsDisabled() {
        return this.IntroduceUserDefinedTempSearch == undefined;
      }
    },
    methods: {
      showDialogTableVisible() {
        this.dialogTableVisible = true;
      },
      showDialogTableVisible2() {
        this.dialogTableVisible2 = true;
      },
      saveApplyNum() {
        const loading = this.$messageLoading('保存中...');
        var list = this.selection || [];
        for (let i = 0; i < list.length; i++) {
          list[i].BigBoxCount = '0';
          list[i].MinBoxCount = '0';
        }
        KeepTempletDeta(list)
          .then((res) => {
            loading.close();
            this.$emit('search', this.where);
            this.$message.success(res.msg);
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
          });
      },
      addTempVar() {
        this.$emit('addTempVar');
      },
      removeBatch() {
        this.$emit('removeBatch');
      },
      search() {
        this.$emit('search', this.where);
      },
      reset() {
        this.where = defaultWhere();
        this.search();
      },
      exportData() {
        this.$emit('exportData', this.where);
      },
      importFile() {
        if (this.TEMPLET_MAIN_ID == null) {
          this.$message.warning('请先选择模板');
          return;
        }
        const loading = this.$messageLoading('导入中...');
        var formData = new FormData(document.getElementById('CreateBydFpform'));
        ImportTempExcel(formData)
          .then((res) => {
            loading.close();
            this.dialogTableVisible2 = false;
            const msg = res.msg || '导入成功';
            if (msg.indexOf('未导入：') !== -1) {
              this.$alert(msg, '提示', { type: 'warning' });
            } else {
              this.$message.success(msg);
            }
            this.$emit('search', this.where);
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
          });
      }
    },
    watch: {
      ApplyTempTableDataSearch() {
        this.TEMPLET_MAIN_ID = this.ApplyTempTableDataSearch?.ID;
      },
      dialogTableVisible() {
        if (this.dialogTableVisible == false) {
          this.$emit('showEditReoad', false);
        }
      }
    }
  };
</script>

<style scoped lang="scss">
.apply-temp-data-search {
  width: 100%;
  min-width: 0;
}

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

.apply-temp-date {
  width: 118px;
}

.apply-temp-date :deep(.el-input__inner) {
  padding-left: 28px;
  padding-right: 8px;
}

.apply-temp-var-input {
  width: 160px;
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
