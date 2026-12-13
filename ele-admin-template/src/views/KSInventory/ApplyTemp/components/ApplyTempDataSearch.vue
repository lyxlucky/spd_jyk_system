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
            <el-dropdown-item @click.native="downloadTemplate">下载模板</el-dropdown-item>
            <el-dropdown-item @click.native="showDialogTableVisible2">导入模板</el-dropdown-item>
            <el-dropdown-item @click.native="downloadVarTemplate">下载自定义编码模板</el-dropdown-item>
            <el-dropdown-item @click.native="showDialogTableVisible3">更新自定义编码</el-dropdown-item>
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

    <el-dialog
      title="更新自定义编码"
      :visible.sync="dialogTableVisible3"
      width="30%"
      append-to-body
    >
      <div style="width: 100%; text-align: center">
        <form action="" id="UpTempVarForm">
          <input
            type="text"
            size="mini"
            style="display: none"
            name="Token"
            autocomplete="off"
            placeholder=""
            :value="Token"
          />
          <div class="layui-form-item">
            <label style="width: 170px">选择文件:</label>
            <input
              id="FILE_UP_Zdy"
              size="mini"
              style="
                height: 30px;
                width: 200px;
                display: inline;
                margin-left: 5px;
              "
              name="FILE"
              type="file"
              value=""
              required="required"
              autocomplete="off"
            />
          </div>
        </form>
        <div style="margin-top: 10px; color: #909399; font-size: 12px">
          表头需包含：模板编号、自定义编码、品种编码（可先下载「自定义编码模板」）
        </div>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-check"
          style="margin-top: 10px"
          @click="importVarFile"
          >确定</el-button
        >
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
  import {
    KeepTempletDeta,
    ImportTempExcel,
    UpTempVarExcel
  } from '@/api/KSInventory/ApplyTemp';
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
        dialogTableVisible3: false,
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
      showDialogTableVisible3() {
        this.dialogTableVisible3 = true;
      },
      /* 更新自定义编码表模：模板编号 + 自定义编码 + 品种编码 */
      async downloadVarTemplate() {
        try {
          const ExcelJS = (await import('exceljs')).default;
          const workbook = new ExcelJS.Workbook();
          const sheet = workbook.addWorksheet('更新自定义编码');
          sheet.columns = [
            { header: '模板编号', key: 'tempCode', width: 20 },
            { header: '自定义编码', key: 'zdy', width: 26 },
            { header: '品种编码', key: 'varCode', width: 26 }
          ];
          const thinBorder = {
            top: { style: 'thin' },
            bottom: { style: 'thin' },
            left: { style: 'thin' },
            right: { style: 'thin' }
          };
          const headerRow = sheet.getRow(1);
          headerRow.height = 22;
          headerRow.eachCell((cell) => {
            cell.font = { bold: true, size: 10 };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
            cell.border = thinBorder;
          });
          sheet.getCell(1, 1).note = '必填：模板编号（模板列表的「模板编号」）';
          sheet.getCell(1, 2).note = '必填：要设置的自定义编码';
          sheet.getCell(1, 3).note = '必填：品种（材料）编码';

          const tips = workbook.addWorksheet('填写说明');
          tips.columns = [{ width: 100 }];
          [
            '1. 「模板编号」必填，填写申领模板的模板编号，导入后只作用于该模板所属科室的品种。',
            '2. 「自定义编码」必填，填写要设置的自定义编码。',
            '3. 「品种编码」必填，填写品种（材料）编码，品种需已移入该科室品种目录。',
            '4. 同一品种重复出现时以最后一行为准；已存在的自定义编码会被覆盖更新。',
            '5. 请从第 2 行开始填写数据，表头文字请勿修改；导入仅读取第一个工作表。'
          ].forEach((text) => {
            const row = tips.addRow([text]);
            row.getCell(1).alignment = { vertical: 'middle', wrapText: true };
            row.height = 20;
          });

          const buffer = await workbook.xlsx.writeBuffer();
          const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '科室申领模板自定义编码_导入模板.xlsx';
          a.click();
          URL.revokeObjectURL(url);
        } catch (error) {
          this.$message.error((error && error.message) || '下载模板失败');
        }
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
      /* 下载导入模板：表头与后端导入匹配规则保持一致 */
      async downloadTemplate() {
        try {
          const ExcelJS = (await import('exceljs')).default;
          const workbook = new ExcelJS.Workbook();
          const sheet = workbook.addWorksheet('申领模板品种');
          sheet.columns = [
            { header: '品种编码', key: 'code', width: 26 },
            { header: '自定义编码', key: 'zdy', width: 26 },
            { header: '模板申领数量', key: 'qty', width: 16 },
            { header: '排序', key: 'auth', width: 10 }
          ];
          const thinBorder = {
            top: { style: 'thin' },
            bottom: { style: 'thin' },
            left: { style: 'thin' },
            right: { style: 'thin' }
          };
          const headerRow = sheet.getRow(1);
          headerRow.height = 22;
          headerRow.eachCell((cell) => {
            cell.font = { bold: true, size: 10 };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
            cell.border = thinBorder;
          });

          const tips = workbook.addWorksheet('填写说明');
          tips.columns = [{ width: 100 }];
          const tipLines = [
            '1. 「品种编码」必填，填写品种（材料）编码，导入时会据此匹配品种。',
            '2. 「自定义编码」选填，填写后同步更新该科室此品种的自定义编码；留空表示不修改。',
            '3. 「模板申领数量」必填，只能填写整数。',
            '4. 「排序」选填，用于模板内品种排序。',
            '5. 请从第 2 行开始填写数据，表头文字请勿修改；导入仅读取第一个工作表。'
          ];
          tipLines.forEach((text) => {
            const row = tips.addRow([text]);
            row.getCell(1).alignment = { vertical: 'middle', wrapText: true };
            row.height = 20;
          });

          const buffer = await workbook.xlsx.writeBuffer();
          const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '科室申领模板品种_导入模板.xlsx';
          a.click();
          URL.revokeObjectURL(url);
        } catch (error) {
          this.$message.error((error && error.message) || '下载模板失败');
        }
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
      },
      /* 更新自定义编码：无需在页面选模板，模板编号来自表格列 */
      importVarFile() {
        const fileInput = document.getElementById('FILE_UP_Zdy');
        if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
          this.$message.warning('请选择要导入的文件');
          return;
        }
        const loading = this.$messageLoading('导入中...');
        const formData = new FormData(document.getElementById('UpTempVarForm'));
        UpTempVarExcel(formData)
          .then((res) => {
            loading.close();
            this.dialogTableVisible3 = false;
            const msg = res.msg || '导入成功';
            if (msg.indexOf('未更新：') !== -1) {
              this.$alert(msg, '提示', { type: 'warning' });
            } else {
              this.$message.success(msg);
            }
            this.$emit('search', this.where);
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err.message || err);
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
