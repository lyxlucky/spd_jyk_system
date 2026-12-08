<template>
  <div class="stock-adjust-preview">
    <div class="preview-summary">
      <span>总条数 <b>{{ preview.TOTAL_COUNT || 0 }}</b></span>
      <span class="summary-valid">通过 <b>{{ preview.VALID_COUNT || 0 }}</b></span>
      <span v-if="preview.ERROR_COUNT" class="summary-error">错误 <b>{{ preview.ERROR_COUNT }}</b></span>
      <span class="summary-add">增加 <b>{{ preview.ADD_COUNT || 0 }}</b></span>
      <span class="summary-deduct">扣减 <b>{{ preview.DEDUCT_COUNT || 0 }}</b></span>
      <span v-if="preview.NEGATIVE_WARNING_COUNT" class="summary-warning">
        负库存警示 <b>{{ preview.NEGATIVE_WARNING_COUNT }}</b>
      </span>
    </div>

    <el-alert
      v-if="preview.ERROR_COUNT > 0"
      type="error"
      :closable="false"
      show-icon
      class="preview-alert"
      :title="`共有 ${preview.ERROR_COUNT} 条记录校验未通过，整单暂不可提交，请修正后重新预览。`"
    />
    <el-alert
      v-else-if="preview.NEGATIVE_WARNING_COUNT > 0"
      type="warning"
      :closable="false"
      show-icon
      class="preview-alert"
      :title="`共有 ${preview.NEGATIVE_WARNING_COUNT} 个库房耗材调整后为负库存（已标红），请仔细核对后再确认提交。`"
    />
    <el-alert
      v-else-if="preview.CAN_SUBMIT"
      type="success"
      :closable="false"
      show-icon
      class="preview-alert"
      title="全部记录校验通过，核对下方预览结果无误后可确认提交。"
    />

    <el-tabs v-model="activeTab" class="preview-tabs">
      <el-tab-pane :label="`明细预览 (${(preview.ROWS || []).length})`" name="rows" />
      <el-tab-pane :label="`库存影响汇总 (${(preview.IMPACTS || []).length})`" name="impacts" />
    </el-tabs>

    <div v-if="activeTab === 'rows'" class="preview-filter">
      <el-radio-group v-model="rowFilter" size="mini">
        <el-radio-button label="all">全部</el-radio-button>
        <el-radio-button label="error">仅错误 ({{ preview.ERROR_COUNT || 0 }})</el-radio-button>
        <el-radio-button label="negative">仅负库存警示 ({{ negativeRowCount }})</el-radio-button>
      </el-radio-group>
      <span class="filter-count">{{ filteredRows.length }} / {{ (preview.ROWS || []).length }} 条</span>
    </div>
    <div v-else class="preview-filter">
      <el-radio-group v-model="impactFilter" size="mini">
        <el-radio-button label="all">全部</el-radio-button>
        <el-radio-button label="negative">调整后负库存</el-radio-button>
        <el-radio-button label="worsened">负库存恶化</el-radio-button>
      </el-radio-group>
      <span class="filter-count">{{ filteredImpacts.length }} / {{ (preview.IMPACTS || []).length }} 项</span>
    </div>

    <el-table
      v-if="activeTab === 'rows'"
      key="rows"
      :data="filteredRows"
      border
      stripe
      size="mini"
      :height="tableHeight"
      class="preview-table"
    >
      <el-table-column prop="ROW_INDEX" label="行号" width="60" align="center" fixed />
      <el-table-column label="状态" width="76" align="center" fixed>
        <template slot-scope="{ row }">
          <el-tag v-if="row.STATUS === 'ERROR'" type="danger" size="mini">错误</el-tag>
          <el-tag v-else-if="row.STATUS === 'WARNING'" type="warning" size="mini">警示</el-tag>
          <el-tag v-else type="success" size="mini">通过</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="库房/库区" min-width="150" show-overflow-tooltip>
        <template slot-scope="{ row }">
          {{ row.AREA_NAME ? `${row.AREA_CODE} - ${row.AREA_NAME}` : row.AREA_CODE }}
        </template>
      </el-table-column>
      <el-table-column prop="CHARGE_CODE" label="计费编码" width="130" show-overflow-tooltip />
      <el-table-column prop="VARIETIE_NAME" label="品种名称" min-width="170" show-overflow-tooltip />
      <el-table-column prop="SPECIFICATION_OR_TYPE" label="规格型号" width="140" show-overflow-tooltip />
      <el-table-column prop="UNIT" label="单位" width="60" align="center" />
      <el-table-column prop="BATCH_NO" label="批号" width="110" show-overflow-tooltip>
        <template slot-scope="{ row }">{{ row.BATCH_NO || '-' }}</template>
      </el-table-column>
      <el-table-column label="SPD科室" width="150" show-overflow-tooltip>
        <template slot-scope="{ row }">
          <span v-if="row.DEPT_TWO_CODE">
            {{ row.DEPT_TWO_NAME || row.DEPT_TWO_CODE }}
            <span v-if="row.DEPT_AUTO_FILLED" class="auto-tag">默认</span>
          </span>
          <span v-else class="muted-text">-</span>
        </template>
      </el-table-column>
      <el-table-column label="调整前" width="90" align="right">
        <template slot-scope="{ row }">{{ formatQty(row.BEFORE_QTY) }}</template>
      </el-table-column>
      <el-table-column label="增减数量" width="100" align="right">
        <template slot-scope="{ row }">
          <span v-if="row.STATUS === 'ERROR' && !row.ADJUST_QTY" class="qty-negative">
            {{ row.ADJUST_QTY_RAW || '-' }}
          </span>
          <span v-else :class="Number(row.ADJUST_QTY) > 0 ? 'qty-positive' : 'qty-negative'">
            {{ formatSignedQty(row.ADJUST_QTY) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="调整后" width="95" align="right">
        <template slot-scope="{ row }">
          <span :class="{ 'negative-stock': Number(row.AFTER_QTY) < 0 }">
            {{ formatQty(row.AFTER_QTY) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="REMARK" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column label="校验/警示说明" min-width="220" fixed="right" show-overflow-tooltip>
        <template slot-scope="{ row }">
          <span v-if="row.ERROR_MSG" class="msg-error">{{ row.ERROR_MSG }}</span>
          <span v-else-if="row.WARNING_MSG" class="msg-warning">{{ row.WARNING_MSG }}</span>
          <span v-else class="muted-text">-</span>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      v-else
      key="impacts"
      :data="filteredImpacts"
      border
      stripe
      size="mini"
      :height="tableHeight"
      class="preview-table"
    >
      <el-table-column label="库房/库区" min-width="160" show-overflow-tooltip fixed>
        <template slot-scope="{ row }">
          {{ row.AREA_NAME ? `${row.AREA_CODE} - ${row.AREA_NAME}` : row.AREA_CODE }}
        </template>
      </el-table-column>
      <el-table-column prop="CHARGE_CODE" label="计费编码" width="130" fixed show-overflow-tooltip />
      <el-table-column prop="VARIETIE_CODE_NEW" label="品种编码" width="130" show-overflow-tooltip />
      <el-table-column prop="VARIETIE_NAME" label="品种名称" min-width="180" show-overflow-tooltip />
      <el-table-column prop="SPECIFICATION_OR_TYPE" label="规格型号" width="150" show-overflow-tooltip />
      <el-table-column prop="UNIT" label="单位" width="60" align="center" />
      <el-table-column prop="ROW_COUNT" label="明细条数" width="80" align="right" />
      <el-table-column label="调整前库存" width="105" align="right">
        <template slot-scope="{ row }">{{ formatQty(row.BEFORE_QTY) }}</template>
      </el-table-column>
      <el-table-column label="合计增减" width="105" align="right">
        <template slot-scope="{ row }">
          <span :class="Number(row.TOTAL_ADJUST_QTY) >= 0 ? 'qty-positive' : 'qty-negative'">
            {{ formatSignedQty(row.TOTAL_ADJUST_QTY) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="调整后库存" width="110" align="right" fixed="right">
        <template slot-scope="{ row }">
          <span :class="{ 'negative-stock': Number(row.AFTER_QTY) < 0 }">
            {{ formatQty(row.AFTER_QTY) }}
          </span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { fmtQty } from '../utils';

export default {
  name: 'StockAdjustPreview',
  props: {
    preview: {
      type: Object,
      required: true
    },
    tableHeight: {
      type: [Number, String],
      default: 360
    }
  },
  data() {
    return {
      activeTab: 'rows',
      rowFilter: 'all',
      impactFilter: 'all'
    };
  },
  computed: {
    negativeRowCount() {
      return (this.preview.ROWS || []).filter((r) => r.IS_NEGATIVE).length;
    },
    filteredRows() {
      const rows = this.preview.ROWS || [];
      if (this.rowFilter === 'error') {
        return rows.filter((r) => r.STATUS === 'ERROR');
      }
      if (this.rowFilter === 'negative') {
        return rows.filter((r) => r.IS_NEGATIVE);
      }
      return rows;
    },
    filteredImpacts() {
      const list = this.preview.IMPACTS || [];
      if (this.impactFilter === 'negative') {
        return list.filter((r) => r.IS_NEGATIVE);
      }
      if (this.impactFilter === 'worsened') {
        return list.filter((r) => r.IS_WORSENED);
      }
      return list;
    }
  },
  watch: {
    preview() {
      this.activeTab = 'rows';
      this.rowFilter = this.preview && this.preview.ERROR_COUNT > 0 ? 'error' : 'all';
      this.impactFilter = 'all';
    }
  },
  methods: {
    formatQty(val) {
      return fmtQty(val);
    },
    formatSignedQty(val) {
      const n = Number(val);
      if (Number.isNaN(n)) return '-';
      const text = fmtQty(n);
      return n > 0 ? `+${text}` : text;
    }
  }
};
</script>

<style scoped>
.preview-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 18px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;
}

.preview-summary b {
  font-size: 16px;
  color: #303133;
}

.summary-valid b,
.summary-add b {
  color: #2e7d32;
}

.summary-error b,
.summary-warning b,
.summary-deduct b {
  color: #c0392b;
}

.request-id {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
}

.preview-alert {
  margin-bottom: 10px;
}

.preview-tabs :deep(.el-tabs__header) {
  margin-bottom: 10px;
}

.preview-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.filter-count {
  font-size: 12px;
  color: #606266;
}

.qty-positive {
  color: #2e7d32;
  font-weight: 600;
}

.qty-negative,
.negative-stock,
.msg-error {
  color: #c0392b;
  font-weight: 600;
}

.msg-warning {
  color: #b86e00;
}

.auto-tag {
  display: inline-block;
  margin-left: 4px;
  padding: 0 4px;
  font-size: 11px;
  color: #409eff;
  background: #ecf5ff;
  border-radius: 2px;
}

.muted-text {
  color: #909399;
}

.preview-table {
  width: 100%;
}
</style>
