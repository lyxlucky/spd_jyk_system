<template>
  <div class="spd-panel spd-panel--search">
    <div class="spd-panel__head">查询条件</div>
    <div class="spd-panel__body scan-def-his-search">
      <el-form
        size="mini"
        :inline="true"
        class="ele-form-search scan-def-his-filter-row"
        @keyup.enter.native="search"
        @submit.native.prevent
      >
        <el-form-item label="定数码">
          <el-input
            id="idDefNoPkgCode"
            v-model="where.defNoPkgCode"
            clearable
            placeholder="定数码"
            style="width: 200px"
            @change="addScanDef"
          />
        </el-form-item>
        <el-form-item label="品种">
          <el-input
            v-model="where.varietie"
            clearable
            placeholder="编码/名称"
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="规格型号">
          <el-input
            v-model="where.specType"
            clearable
            placeholder="规格型号"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item label="二级科室">
          <el-input
            v-model="where.deptTwoName"
            clearable
            placeholder="科室名称"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button icon="el-icon-refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="scan-def-his-action-row">
        <el-popconfirm title="确定消耗？" @confirm="consumption()">
          <el-button slot="reference" type="warning" size="mini" icon="el-icon-s-goods">消耗</el-button>
        </el-popconfirm>
        <el-button type="primary" size="mini" icon="el-icon-goods" @click="addFromInventory">从库存中挑选</el-button>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-full-screen"
          @click="openMultiUdiDialog"
        >多段UDI扫码录入</el-button>
        <el-popconfirm title="确定删除？" @confirm="removeBatch()">
          <el-button slot="reference" type="danger" size="mini" icon="el-icon-delete">删除</el-button>
        </el-popconfirm>
        <el-button type="info" size="mini" icon="el-icon-view" @click="openStockSummaryDialog">库存汇总</el-button>
        <el-button
          v-if="['stzl', 'stzx'].includes(HOME_HP) || ENV == 'development'"
          type="success"
          size="mini"
          icon="el-icon-link"
          @click="bindMachine"
        >绑定设备</el-button>
        <el-button
          type="warning"
          plain
          size="mini"
          icon="el-icon-unlock"
          @click="openUnlockDialog"
        >解锁定数码</el-button>
        <el-dropdown trigger="click" placement="bottom-start" @command="handleFileCommand">
          <el-button type="primary" size="mini" icon="el-icon-sort">
            导入导出<i class="el-icon-arrow-down el-icon--right" />
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="import" icon="el-icon-upload2">导入</el-dropdown-item>
            <el-dropdown-item command="export" icon="el-icon-download">导出</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <el-upload
          v-show="false"
          ref="Defupload"
          :on-success="uploadSuccess"
          :on-error="upError"
          :data="Updata"
          :show-file-list="false"
          :action="uploadUrl"
          :limit="1"
        />
      </div>
    </div>

    <KSInventoryQuery :visible.sync="KSInventoryQueryShow" @added="onInventoryAdded" />

    <el-dialog
      title="多段UDI扫码录入"
      :visible.sync="multiUdiDialogVisible"
      width="480px"
      :close-on-click-modal="false"
      :close-on-press-escape="!multiUdiLoading"
      :show-close="!multiUdiLoading"
      append-to-body
      @opened="$refs.firstUdiInput.focus()"
    >
      <el-form size="mini" label-width="86px" @submit.native.prevent="submitMultiUdi">
        <el-form-item label="第一段UDI">
          <el-input
            ref="firstUdiInput"
            v-model.trim="firstUdi"
            placeholder="请扫描或输入第一段UDI"
            autocomplete="off"
            :disabled="multiUdiLoading"
            @keydown.enter.native.prevent="$refs.secondUdiInput.focus()"
          />
        </el-form-item>
        <el-form-item label="第二段UDI">
          <el-input
            ref="secondUdiInput"
            v-model.trim="secondUdi"
            placeholder="请扫描或输入第二段UDI"
            autocomplete="off"
            :disabled="multiUdiLoading"
            @keydown.enter.native.prevent="submitMultiUdi"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" :disabled="multiUdiLoading" @click="multiUdiDialogVisible = false">取消</el-button>
        <el-button type="primary" size="mini" :loading="multiUdiLoading" @click="submitMultiUdi">录入</el-button>
      </div>
    </el-dialog>

    <el-dialog
      title="解锁定数码"
      :visible.sync="unlockDialogVisible"
      width="420px"
      :close-on-click-modal="false"
      append-to-body
      @opened="focusUnlockInput"
      @closed="resetUnlockDialog"
    >
      <el-form size="mini" label-width="68px" @submit.native.prevent>
        <el-form-item label="定数码">
          <el-input
            id="idUnlockDefNoPkgCode"
            ref="unlockDefInput"
            v-model="unlockDefNoPkgCode"
            clearable
            placeholder="请使用扫码枪扫描或输入定数码"
            :disabled="unlockConfirming || unlockLoading"
            @keyup.enter.native="handleUnlockScan"
            @change="handleUnlockScan"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" @click="unlockDialogVisible = false">关闭</el-button>
        <el-button
          type="primary"
          size="mini"
          :loading="unlockLoading"
          @click="handleUnlockScan"
        >解锁</el-button>
      </div>
    </el-dialog>

    <el-dialog
      title="科室库存汇总"
      :visible.sync="stockSummaryDialogVisible"
      width="90%"
      :close-on-click-modal="false"
      append-to-body
      top="5vh"
      custom-class="scan-def-his-summary-dialog"
    >
      <ele-pro-table
        ref="stockSummaryTable"
        class="data-table"
        size="mini"
        border
        stripe
        :toolbar="false"
        :header-overflow-hidden="false"
        :columns="stockSummaryColumns"
        :datasource="stockSummaryDatasource"
        :selection.sync="stockSummarySelection"
        height="500px"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="20"
        cache-key="DeptStockSummaryTable"
      />
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" size="mini" @click="batchConsumeFromSummary">批量消耗</el-button>
        <el-button size="mini" @click="stockSummaryDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { API_BASE_URL, BACK_BASE_URL, HOME_HP } from '@/config/setting';
import { GetLrJykInstrument } from '@/api/KSInventory/LrJykInstrument';
import {
  insertScanDef,
  delScanDef,
  unlockScanDef,
  spdScanConsume,
  getDeptStockSummary,
  batchConsumeByVarietieCode,
  UpdateScanDefInstrument
} from '@/api/KSInventory/ScanDefHis';
import KSInventoryQuery from '@/views/KSInventory/ScanDefHis/KSInventoryQuery/index.vue';

const defaultWhere = () => ({
  deptTwoName: '',
  varietie: '',
  specType: '',
  defNoPkgCode: '',
  contractCode: '',
  supplierName: '',
  bindMachine: ''
});

export default {
  props: {
    visible: Boolean,
    data: Object,
    IntroduceUserDefinedTempSearch: Object,
    selection: Object
  },
  components: {
    KSInventoryQuery
  },
  data() {
    return {
      where: defaultWhere(),
      msgTip: '',
      latestScan: 0,
      uploadUrl: `${BACK_BASE_URL}${API_BASE_URL}/DeptConsume/BatchInsertScanDef`,
      Updata: {
        Token: sessionStorage['Token']
      },
      KSInventoryQueryShow: false,
      multiUdiDialogVisible: false,
      firstUdi: '',
      secondUdi: '',
      multiUdiLoading: false,
      unlockDialogVisible: false,
      unlockDefNoPkgCode: '',
      unlockConfirming: false,
      unlockLoading: false,
      stockSummaryDialogVisible: false,
      stockSummarySelection: [],
      stockSummaryColumns: [
        {
          columnKey: 'selection',
          type: 'selection',
          width: 45,
          align: 'center',
          fixed: 'left'
        },
        {
          label: '品种编码',
          prop: 'VARIETIE_CODE_NEW',
          width: 120,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          label: '品种名称',
          prop: 'VARIETIE_NAME',
          minWidth: 192,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          label: '规格型号',
          prop: 'SPECIFICATION_OR_TYPE',
          minWidth: 160,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          label: '供应商',
          prop: 'SUPPLIER_NAME',
          minWidth: 208,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          label: '批次',
          prop: 'BATCH',
          width: 120,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          label: '生产日期',
          prop: 'BATCH_PRODUCTION_DATE',
          width: 120,
          align: 'center',
          formatter: (row) => {
            return row.BATCH_PRODUCTION_DATE
              ? new Date(row.BATCH_PRODUCTION_DATE).toLocaleDateString()
              : '';
          }
        },
        {
          label: '有效期',
          prop: 'BATCH_VALIDITY_PERIOD',
          width: 120,
          align: 'center',
          formatter: (row) => {
            return row.BATCH_VALIDITY_PERIOD
              ? new Date(row.BATCH_VALIDITY_PERIOD).toLocaleDateString()
              : '';
          }
        },
        {
          label: '数量',
          prop: 'QTY',
          width: 88, showOverflowTooltip: true,
          align: 'center',
          formatter: (row) => {
            return row.QTY ? Number(row.QTY) : '0';
          }
        }
      ]
    };
  },
  computed: {
    HOME_HP() {
      return HOME_HP;
    },
    ENV() {
      return process.env.NODE_ENV;
    }
  },
  methods: {
    search() {
      this.$emit('search', this.where);
    },
    reset() {
      this.where = defaultWhere();
      this.$bus.$emit(
        'bindMachine',
        ''
      );
      this.search();
    },
    handleFileCommand(command) {
      if (command === 'import') {
        this.$refs.Defupload.$refs['upload-inner'].handleClick();
      } else if (command === 'export') {
        this.exportData();
      }
    },
    exportData() {
      this.$emit('exportData', this.where);
    },
    bindMachine() {
      this.$prompt('扫码绑定设备', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        closeOnClickModal: false
      })
        .then(({ value }) => {
          const loading = this.$messageLoading('处理中...');
          let mechineCodeWithoutSlash;
          if (!value.includes('/')) {
            mechineCodeWithoutSlash = value;
          }
          const [machineCode] = value.split('/');
          const submitMachineCode = mechineCodeWithoutSlash || machineCode;
          GetLrJykInstrument({
            where: { INSTRUMENT_NAME: submitMachineCode },
            page: 1,
            limit: 9999
          }).then((res) => {
            if (res?.code != 200) return this.$message.error(res.msg);
            const returnValue = res.result[0];
            this.where.bindMachine = `${returnValue.INSTRUMENT_CODE}/${returnValue.INSTRUMENT_NAME}`;
            this.$bus.$emit(
              'bindMachine',
              `${returnValue.INSTRUMENT_CODE}/${returnValue.INSTRUMENT_NAME}`
            );
            this.$message.success('绑定成功');
          });
          loading.close();
        })
        .catch(() => {
          this.$message.info('取消输入');
        });
    },
    openMultiUdiDialog() {
      this.firstUdi = '';
      this.secondUdi = '';
      this.multiUdiDialogVisible = true;
    },
    async submitMultiUdi() {
      if (this.multiUdiLoading) return;
      if (!this.firstUdi || !this.secondUdi) {
        this.$message.warning('请录入两段UDI');
        const input = this.firstUdi ? this.$refs.secondUdiInput : this.$refs.firstUdiInput;
        input.focus();
        return;
      }

      const scan = ++this.latestScan;
      this.multiUdiLoading = true;
      try {
        const res = await insertScanDef({
          defNoPkgCode: this.firstUdi + this.secondUdi,
          bindMachine: this.where.bindMachine
        });
        this.multiUdiDialogVisible = false;
        if (scan === this.latestScan) {
          this.msgTip = (res.msgTip || '').trim();
          this.$emit('getMsgTip', this.msgTip);
        }
        this.search();
        this.$message.success(res.msg);
      } catch (err) {
        this.$message.error(err.message || 'UDI录入失败');
      } finally {
        this.multiUdiLoading = false;
      }
    },
    addScanDef() {
      const scan = ++this.latestScan;
      const loading = this.$messageLoading('添加中...');
      insertScanDef(this.where)
        .then((res) => {
          this.where.defNoPkgCode = '';
          document.getElementById('idDefNoPkgCode').focus();
          loading.close();
          if (scan === this.latestScan) {
            this.msgTip = (res.msgTip || '').trim();
            this.$emit('getMsgTip', this.msgTip);
          }
          this.search();
          this.$message.success(res.msg);
        })
        .catch((err) => {
          this.where.defNoPkgCode = '';
          document.getElementById('idDefNoPkgCode').focus();
          loading.close();
          if (scan === this.latestScan) {
            this.msgTip = '';
            this.$emit('getMsgTip', '');
          }
          this.$message.error(err);
        });
    },
    removeBatch() {
      const loading = this.$messageLoading('删除中...');
      const idJosn = [];
      const Nickname = this.$store.state.user.info.Nickname;
      this.selection.forEach((element) => {
        idJosn.push(element.Dept_Two_Up_Shelf_Id);
      });
      const data = {
        idJosn: idJosn,
        staff: Nickname
      };
      delScanDef(data)
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.search();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    async consumption() {
      const loading = this.$messageLoading('操作中...');
      const idJosn = [];
      this.selection.forEach((element) => {
        idJosn.push(element.Dept_Two_Up_Shelf_Id);
      });
      const defArray = this.selection.map(ele=>ele.Def_No_Pkg_Code); // 消耗前再检查一次有没有绑定设备，没有绑定的就回补，允许设备为空
      if(defArray.length) {
        try {
          await UpdateScanDefInstrument({defArray, bindMachine: this.where.bindMachine});
        } catch (err) {
          // 回补失败不终止本次消耗，仅提示后继续
          this.$message.warning(typeof err === 'string' ? err : err.message || '绑定设备回补失败，已继续消耗');
        }
      }
      const data = {
        idJosn: idJosn,
        staff: this.$store.state.user.info.Nickname,
        deptTwoCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
        user: this.$store.state.user.info.UserName,
        password: this.$store.state.user.info.Password,
        AesKey: null,
        hp: HOME_HP
      };
      spdScanConsume(data)
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.search();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    uploadSuccess(response) {
      this.$refs.Defupload.clearFiles();
      if (response.code == 200) {
        this.$message.success(response.msg);
        this.search();
      } else {
        this.$message.error(response.msg);
      }
    },
    upError(response) {
      this.$refs.Defupload.clearFiles();
      this.$message.error(response.msg);
    },
    openStockSummaryDialog() {
      this.stockSummaryDialogVisible = true;
      this.$nextTick(() => {
        if (this.$refs.stockSummaryTable) {
          this.$refs.stockSummaryTable.reload();
        }
      });
    },
    stockSummaryDatasource({ page, limit }) {
      const deptTwoCode = this.$store.state.user.info.DeptNow?.Dept_Two_Code;
      if (!deptTwoCode) {
        this.$message.warning('未获取到科室代码');
        return Promise.resolve({ count: 0, list: [] });
      }
      return getDeptStockSummary({ deptTwoCode, page, limit })
        .then((res) => {
          if (res.code == 200 && res.result) {
            let dataList = [];
            try {
              dataList = typeof res.result === 'string' ? JSON.parse(res.result) : res.result;
            } catch (e) {
              dataList = [];
            }
            return { count: res.total || 0, list: dataList };
          }
          this.$message.error(res.msg || '获取数据失败');
          return { count: 0, list: [] };
        })
        .catch((err) => {
          this.$message.error(err.message || '获取库存汇总数据失败');
          return { count: 0, list: [] };
        });
    },
    batchConsumeFromSummary() {
      if (!this.stockSummarySelection || this.stockSummarySelection.length === 0) {
        this.$message.warning('请选择要消耗的品种');
        return;
      }
      const varietieCodes = [];
      this.stockSummarySelection.forEach((item) => {
        if (item.VARIETIE_CODE) {
          varietieCodes.push(item.VARIETIE_CODE);
        }
      });
      if (varietieCodes.length === 0) {
        this.$message.warning('所选数据中没有有效的品种编码');
        return;
      }
      const uniqueVarietieCodes = [...new Set(varietieCodes)];
      const loading = this.$messageLoading('批量消耗中...');
      const deptTwoCode = this.$store.state.user.info.DeptNow?.Dept_Two_Code;
      if (!deptTwoCode) {
        loading.close();
        this.$message.warning('未获取到科室代码');
        return;
      }
      batchConsumeByVarietieCode({
        deptTwoCode,
        varietieCodeJson: JSON.stringify(uniqueVarietieCodes)
      })
        .then((res) => {
          loading.close();
          this.$message.success(res.msg || '批量消耗成功');
          this.stockSummaryDialogVisible = false;
          this.stockSummarySelection = [];
          this.search();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err.message || '批量消耗失败');
        });
    },
    addFromInventory() {
      this.KSInventoryQueryShow = true;
    },
    onInventoryAdded() {
      this.search();
    },
    openUnlockDialog() {
      this.unlockDefNoPkgCode = '';
      this.unlockDialogVisible = true;
      this.focusUnlockInput();
    },
    focusUnlockInput() {
      this.$nextTick(() => {
        const input = this.$refs.unlockDefInput;
        if (input && typeof input.focus === 'function') {
          input.focus();
        } else {
          const el = document.getElementById('idUnlockDefNoPkgCode');
          if (el && typeof el.focus === 'function') {
            el.focus();
          }
        }
      });
    },
    resetUnlockDialog() {
      this.unlockDefNoPkgCode = '';
      this.unlockConfirming = false;
      this.unlockLoading = false;
    },
    async handleUnlockScan() {
      if (this.unlockConfirming || this.unlockLoading) {
        return;
      }
      const code = (this.unlockDefNoPkgCode || '').trim();
      if (!code) {
        return;
      }
      this.unlockConfirming = true;
      let loading = null;
      try {
        await this.$confirm(
          `是否确认解锁定数码【${code}】？`,
          '确认解锁',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
            closeOnClickModal: false
          }
        );
        this.unlockLoading = true;
        loading = this.$messageLoading('解锁中...');
        const res = await unlockScanDef({ defNoPkgCode: code });
        this.$message.success(res.msg || '解锁成功');
        this.search();
      } catch (err) {
        if (err === 'cancel' || err === 'close') {
          this.$message.info('已取消解锁');
        } else {
          this.$message.error(
            typeof err === 'string' ? err : err.message || '解锁失败'
          );
        }
      } finally {
        if (loading) {
          loading.close();
        }
        this.unlockDefNoPkgCode = '';
        this.unlockConfirming = false;
        this.unlockLoading = false;
        if (this.unlockDialogVisible) {
          this.focusUnlockInput();
        }
      }
    }
  }
};
</script>

<style scoped>
.scan-def-his-search {
  padding: 2px 8px 4px !important;
}

.scan-def-his-filter-row.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding-bottom: 2px;
  border-bottom: 1px solid #ebeef5;
}

.scan-def-his-filter-row >>> .el-form-item {
  flex-shrink: 0;
  margin: 0 8px 2px 0;
}

.scan-def-his-action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  width: 100%;
  padding-top: 4px;
}

.scan-def-his-action-row >>> .el-button {
  margin: 0;
}

.scan-def-his-summary-dialog >>> .el-table th .cell {
  white-space: nowrap;
}
</style>
