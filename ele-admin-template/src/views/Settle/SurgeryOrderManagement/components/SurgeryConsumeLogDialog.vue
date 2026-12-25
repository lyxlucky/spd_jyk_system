<template>
  <el-dialog
    title="手术消耗修改日志"
    :visible="visible"
    width="90%"
    top="5vh"
    append-to-body
    :close-on-click-modal="false"
    @opened="handleDialogOpened"
    @close="handleClose"
  >
    <el-form
      :inline="true"
      size="mini"
      class="log-filter-form"
      @submit.native.prevent
      @keyup.enter.native="handleSearch"
    >
      <el-form-item label="标签条码">
        <el-input
          v-model="filters.LABEL_BARCODE"
          placeholder="请输入标签条码"
          clearable
          style="width: 170px"
        />
      </el-form-item>
      <el-form-item label="操作类型">
        <el-select
          v-model="filters.ACTION_TYPE"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="item in actionTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="操作人">
        <el-input
          v-model="filters.OPERATOR"
          placeholder="姓名或账号"
          clearable
          style="width: 150px"
        />
      </el-form-item>
      <el-form-item label="操作时间">
        <el-date-picker
          v-model="filters.dateRange"
          type="daterange"
          value-format="yyyy-MM-dd"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          clearable
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleSearch">
          查询
        </el-button>
        <el-button icon="el-icon-refresh" @click="handleReset">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <div class="log-table-wrapper">
      <vxe-table
        ref="logTable"
        :data="tableData"
        :loading="loading"
        border
        stripe
        size="mini"
        height="100%"
        auto-resize
        resizable
      >
        <vxe-column
          field="OPER_TIME"
          title="操作时间"
          width="165"
          align="center"
          :formatter="formatDateTime"
        />
        <vxe-column
          field="ACTION_TYPE"
          title="操作类型"
          width="130"
          align="center"
        >
          <template v-slot="{ row }">
            <el-tag :type="getActionTagType(row.ACTION_TYPE)" size="mini">
              {{ getActionLabel(row.ACTION_TYPE) }}
            </el-tag>
          </template>
        </vxe-column>
        <vxe-column
          field="BATCH_NO"
          title="批次号"
          width="110"
          align="center"
        >
          <template v-slot="{ row }">
            <span v-if="row.BATCH_NO" :title="row.BATCH_NO" class="batch-no-text">
              {{ formatBatchShort(row.BATCH_NO) }}
            </span>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column
          field="SOURCE_TYPE"
          title="登记来源"
          width="95"
          align="center"
        >
          <template v-slot="{ row }">
            <el-tag :type="getSourceTagType(row.SOURCE_TYPE)" size="mini">
              {{ formatSourceType(row.SOURCE_TYPE) }}
            </el-tag>
          </template>
        </vxe-column>
        <vxe-column
          field="LABEL_BARCODE"
          title="标签条码"
          min-width="140"
          show-overflow
        />
        <vxe-column
          field="VARIETIE_CODE_NEW"
          title="品种编码"
          width="130"
          show-overflow
        />
        <vxe-column
          field="VARIETIE_NAME"
          title="品种名称"
          min-width="170"
          show-overflow
        />
        <vxe-column
          field="SPECIFICATION_OR_TYPE"
          title="规格型号"
          min-width="140"
          show-overflow
        />
        <vxe-column
          field="FIELD_NAME"
          title="变更字段"
          width="110"
          align="center"
          show-overflow
        />
        <vxe-column
          field="OLD_VALUE"
          title="修改前"
          min-width="140"
          show-overflow
        >
          <template v-slot="{ row }">
            <span>{{ formatLabelAndCode(row.OLD_VALUE, row.OLD_CODE) }}</span>
          </template>
        </vxe-column>
        <vxe-column
          field="NEW_VALUE"
          title="修改后"
          min-width="140"
          show-overflow
        >
          <template v-slot="{ row }">
            <span>{{ formatLabelAndCode(row.NEW_VALUE, row.NEW_CODE) }}</span>
          </template>
        </vxe-column>
        <vxe-column
          field="OPER_NAME"
          title="操作人"
          min-width="140"
          align="center"
          show-overflow
        >
          <template v-slot="{ row }">
            <span>{{ formatLabelAndCode(row.OPER_NAME, row.OPER_USER) }}</span>
          </template>
        </vxe-column>
        <vxe-column
          field="REMARK"
          title="备注"
          min-width="160"
          show-overflow
        />
      </vxe-table>
    </div>

    <vxe-pager
      :current-page="pagination.page"
      :page-size="pagination.size"
      :total="pagination.total"
      :page-sizes="[10, 20, 50, 100]"
      :layouts="[
        'PrevJump',
        'PrevPage',
        'Number',
        'NextPage',
        'NextJump',
        'Sizes',
        'FullJump',
        'Total'
      ]"
      @page-change="onPageChange"
    />

    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="handleClose">关 闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { getSurgeryConsumableLogs } from '@/api/Settle/SurgeryOrderManagement';

const DEFAULT_PAGE_SIZE = 20;

const ACTION_TYPE_META = {
  REGISTER: { label: '登记消耗', tagType: 'success' },
  DELETE: { label: '删除', tagType: 'danger' },
  UPDATE_EXECUTE_DEPT: { label: '修改执行科室', tagType: 'warning' },
  UPDATE_COST_DEPT: { label: '修改成本科室', tagType: 'warning' },
  REGISTER_DESTROYER: { label: '销毁人登记', tagType: 'info' }
};

const ACTION_TYPE_OPTIONS = Object.keys(ACTION_TYPE_META).map((value) => ({
  value,
  label: ACTION_TYPE_META[value].label
}));

function createEmptyFilters() {
  return {
    LABEL_BARCODE: '',
    ACTION_TYPE: '',
    OPERATOR: '',
    dateRange: []
  };
}

export default {
  name: 'SurgeryConsumeLogDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    surgeryNo: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loading: false,
      tableData: [],
      filters: createEmptyFilters(),
      pagination: {
        page: 1,
        size: DEFAULT_PAGE_SIZE,
        total: 0
      },
      requestSeq: 0,
      actionTypeOptions: ACTION_TYPE_OPTIONS
    };
  },
  watch: {
    visible(val) {
      this.resetState();
      if (val && this.surgeryNo) {
        this.loadLogs();
      }
    },
    surgeryNo(newVal, oldVal) {
      if (newVal === oldVal) {
        return;
      }
      this.resetState();
      if (this.visible && newVal) {
        this.loadLogs();
      }
    }
  },
  methods: {
    resetState() {
      this.requestSeq += 1;
      this.filters = createEmptyFilters();
      this.tableData = [];
      this.pagination.page = 1;
      this.pagination.size = DEFAULT_PAGE_SIZE;
      this.pagination.total = 0;
      this.loading = false;
    },
    async loadLogs() {
      if (!this.surgeryNo) {
        this.tableData = [];
        this.pagination.total = 0;
        return;
      }
      const seq = ++this.requestSeq;
      const range = Array.isArray(this.filters.dateRange)
        ? this.filters.dateRange
        : [];
      const params = {
        SURGERY_NO: this.surgeryNo,
        LABEL_BARCODE: (this.filters.LABEL_BARCODE || '').trim(),
        ACTION_TYPE: this.filters.ACTION_TYPE || '',
        OPERATOR: (this.filters.OPERATOR || '').trim(),
        OPER_TIME_START: range[0] || '',
        OPER_TIME_END: range[1] || '',
        page: this.pagination.page,
        size: this.pagination.size
      };

      this.loading = true;
      try {
        const res = await getSurgeryConsumableLogs(params);
        if (seq !== this.requestSeq) {
          return;
        }
        if (res.code === 200) {
          this.tableData = res.result || [];
          this.pagination.total = res.total || 0;
        } else {
          this.tableData = [];
          this.pagination.total = 0;
          this.$message.error(res.msg || '获取修改日志失败');
        }
      } catch (error) {
        if (seq !== this.requestSeq) {
          return;
        }
        this.tableData = [];
        this.pagination.total = 0;
        this.$message.error(error.message || '获取修改日志失败');
      } finally {
        if (seq === this.requestSeq) {
          this.loading = false;
        }
      }
    },
    handleSearch() {
      this.pagination.page = 1;
      this.loadLogs();
    },
    handleReset() {
      this.filters = createEmptyFilters();
      this.pagination.page = 1;
      this.loadLogs();
    },
    onPageChange({ currentPage, pageSize }) {
      this.pagination.page = currentPage;
      this.pagination.size = pageSize;
      this.loadLogs();
    },
    handleDialogOpened() {
      this.$nextTick(() => {
        const table = this.$refs.logTable;
        if (table && typeof table.recalculate === 'function') {
          table.recalculate(true);
        }
      });
    },
    handleClose() {
      this.resetState();
      this.$emit('update:visible', false);
    },
    getActionLabel(actionType) {
      const meta = ACTION_TYPE_META[actionType];
      return meta ? meta.label : actionType || '-';
    },
    getActionTagType(actionType) {
      const meta = ACTION_TYPE_META[actionType];
      return meta ? meta.tagType : 'info';
    },
    isHisSource(sourceType) {
      return Number(sourceType) === 1;
    },
    getSourceTagType(sourceType) {
      return this.isHisSource(sourceType) ? 'info' : 'success';
    },
    formatSourceType(sourceType) {
      return this.isHisSource(sourceType) ? 'HIS登记' : '系统登记';
    },
    formatBatchShort(batchNo) {
      if (!batchNo) {
        return '-';
      }
      const text = String(batchNo);
      return text.length > 8 ? text.slice(0, 8) : text;
    },
    formatLabelAndCode(label, code) {
      const primary = label == null ? '' : String(label).trim();
      const secondary = code == null ? '' : String(code).trim();
      if (primary && secondary) {
        return `${primary}（${secondary}）`;
      }
      return primary || secondary || '-';
    },
    formatDateTime({ cellValue }) {
      if (!cellValue) {
        return '';
      }
      const parsed = this.$moment(cellValue);
      return parsed && parsed.isValid()
        ? parsed.format('YYYY-MM-DD HH:mm:ss')
        : String(cellValue);
    }
  }
};
</script>

<style scoped>
.log-filter-form {
  margin-bottom: 8px;
}

.log-table-wrapper {
  height: 55vh;
}

.batch-no-text {
  font-family: monospace;
  cursor: help;
}
</style>
