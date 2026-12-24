<template>
  <el-dialog
    title="复核本次调价"
    :visible="visible"
    width="94%"
    top="5vh"
    append-to-body
    @update:visible="$emit('update:visible', $event)"
    @close="reset"
  >
    <el-form :inline="true" size="mini" @submit.native.prevent="search">
      <el-form-item label="生效时间晚于" for="readjust-review-cutoff" required :error="cutoffError">
        <el-date-picker
          id="readjust-review-cutoff"
          :value="cutoff"
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
          placeholder="请选择日期和时间"
          @input="onCutoffChange"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" native-type="submit" icon="el-icon-search" :loading="loading">查询</el-button>
      </el-form-item>
    </el-form>

    <el-alert
      title="复核仅按品种匹配，不限定供应商或合同。数量按最小单位统计；结果反映查询时的价格不一致情况，不代表历史调价执行失败。"
      type="info"
      :closable="false"
      show-icon
    />
    <p v-if="queryTime" class="review-query-time">查询时间：{{ queryTime }}</p>
    <p v-if="queryError" class="review-query-error" role="alert">{{ queryError }}</p>

    <el-table
      v-loading="loading"
      :data="rows"
      :empty-text="emptyText"
      class="review-table"
      max-height="calc(85vh - 230px)"
      border
      stripe
      size="mini"
    >
      <el-table-column prop="Main_Number" label="系统业务编号" min-width="140" show-overflow-tooltip />
      <el-table-column prop="Readjust_Number" label="调价计划单号" min-width="140" show-overflow-tooltip />
      <el-table-column prop="Varietie_Code_New" label="品种编码" min-width="100" show-overflow-tooltip />
      <el-table-column prop="Varietie_Name" label="品种名称" min-width="150" show-overflow-tooltip />
      <el-table-column prop="Supplier_Name" label="供应商名称" min-width="150" show-overflow-tooltip />
      <el-table-column prop="Contract_Name" label="合同名称" min-width="130" show-overflow-tooltip />
      <el-table-column prop="Effect_Time" label="生效时间" width="155" :formatter="formatEffectTime" />
      <el-table-column prop="Curr_Supply_Price" label="原结算价" width="90" align="right" />
      <el-table-column prop="New_Supply_Price" label="新结算价" width="90" align="right" />
      <el-table-column
        v-for="column in mismatchColumns"
        :key="column.category"
        :label="column.label"
        :width="column.width"
        align="right"
      >
        <template v-slot="{ row }">
          <el-button
            v-if="row[column.applicable] !== false && Number(row[column.quantity]) > 0"
            type="text"
            size="mini"
            :aria-label="`${column.label}：${row[column.quantity]}，查看明细`"
            @click.stop="openDetails(row, column)"
          >
            {{ row[column.quantity] }}
          </el-button>
          <span v-else>{{ formatQuantity(row[column.applicable], row[column.quantity]) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-if="count > 0"
      class="review-pagination"
      :current-page="page"
      :page-size="limit"
      :page-sizes="[10, 30, 50, 100]"
      :total="count"
      :disabled="loading"
      layout="total, sizes, prev, pager, next"
      @current-change="onPageChange"
      @size-change="onSizeChange"
    />

    <el-dialog
      :title="detail ? `${detail.label}明细` : '价格不一致明细'"
      :visible="visible && !!detail"
      width="90%"
      top="8vh"
      append-to-body
      @update:visible="closeDetails"
    >
      <template v-if="detail">
        <el-alert
          title="原因是根据查询时的数据作出的判断，不能据此认定历史调价失败或确定其原因。"
          type="info"
          :closable="false"
          show-icon
        />
        <p v-if="detail.queryTime" class="review-query-time">查询时间：{{ detail.queryTime }}</p>
        <p v-if="detail.error" class="review-query-error" role="alert">{{ detail.error }}</p>
        <el-table
          v-loading="detail.loading"
          :data="detail.rows"
          :empty-text="detailEmptyText"
          class="review-table"
          max-height="calc(80vh - 180px)"
          border
          stripe
          size="mini"
        >
          <el-table-column prop="Source" label="来源" min-width="100" show-overflow-tooltip />
          <el-table-column prop="Location" label="仓库/科室" min-width="120" show-overflow-tooltip />
          <el-table-column prop="Batch" label="批号" min-width="110" show-overflow-tooltip />
          <el-table-column prop="BatchId" label="收货批次ID" min-width="120" show-overflow-tooltip />
          <el-table-column prop="SupplierCode" label="实际供应商编码" min-width="120" show-overflow-tooltip />
          <el-table-column prop="ContractCode" label="实际合同编码" min-width="120" show-overflow-tooltip />
          <el-table-column prop="OriginalPrice" label="原结算价" width="90" align="right" />
          <el-table-column prop="CurrentPrice" label="当前结算价" width="95" align="right" />
          <el-table-column prop="NewPrice" label="新结算价" width="90" align="right" />
          <el-table-column prop="Quantity" label="数量（最小单位）" width="130" align="right" />
          <el-table-column prop="Reason" label="当前诊断原因" min-width="180" show-overflow-tooltip />
        </el-table>
        <el-pagination
          v-if="detail.count > 0"
          class="review-pagination"
          :current-page="detail.page"
          :page-size="detail.limit"
          :page-sizes="[10, 30, 50, 100]"
          :total="detail.count"
          :disabled="detail.loading"
          layout="total, sizes, prev, pager, next"
          @current-change="onDetailPageChange"
          @size-change="onDetailSizeChange"
        />
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { TOKEN_STORE_NAME } from '@/config/setting';
import { formdataify } from '@/utils/formdataify';
import request from '@/utils/request';
import { formatDateTime } from '../utils';

const mismatchColumns = [
  {
    label: '中心库价格不一致库存',
    width: 155,
    applicable: 'StockApplicable',
    quantity: 'CenterMismatchQuantity',
    category: 1
  },
  {
    label: '科室库存价格不一致',
    width: 145,
    applicable: 'StockApplicable',
    quantity: 'DeptMismatchQuantity',
    category: 2
  },
  {
    label: '已消耗未月结价格不一致',
    width: 170,
    applicable: 'ConsumeApplicable',
    quantity: 'ConsumeMismatchQuantity',
    category: 3
  }
];

export default {
  name: 'ReadjustReviewDialog',
  props: {
    visible: { type: Boolean, default: false }
  },
  data() {
    return {
      cutoff: '',
      submittedCutoff: '',
      cutoffError: '',
      queryError: '',
      queryTime: '',
      rows: [],
      count: 0,
      page: 1,
      limit: 30,
      loading: false,
      requestId: 0,
      mismatchColumns,
      detail: null,
      detailRequestId: 0
    };
  },
  computed: {
    emptyText() {
      if (this.loading) return '正在查询';
      if (this.queryError) return '查询失败';
      return this.queryTime ? '没有符合条件的调价记录' : '请选择生效时间后查询';
    },
    detailEmptyText() {
      if (this.detail?.loading) return '正在查询';
      if (this.detail?.error) return '查询失败';
      return '当前没有符合条件的价格不一致明细';
    }
  },
  beforeDestroy() {
    this.requestId += 1;
    this.detailRequestId += 1;
  },
  methods: {
    formatEffectTime(_row, _column, value) {
      return formatDateTime(value);
    },
    formatQuantity(applicable, quantity) {
      return applicable === false ? '本次不调' : quantity ?? '—';
    },
    reset() {
      this.onCutoffChange('');
      this.limit = 30;
    },
    onCutoffChange(value) {
      this.closeDetails();
      this.cutoff = value || '';
      this.submittedCutoff = '';
      this.cutoffError = '';
      this.queryError = '';
      this.queryTime = '';
      this.rows = [];
      this.count = 0;
      this.page = 1;
      this.loading = false;
      this.requestId += 1;
    },
    search() {
      if (!this.cutoff) {
        this.cutoffError = '请选择生效时间';
        return;
      }
      this.submittedCutoff = this.cutoff;
      this.count = 0;
      this.loadPage(1);
    },
    onPageChange(page) {
      if (!this.loading && this.queryTime && page !== this.page) this.loadPage(page);
    },
    onSizeChange(limit) {
      if (this.loading || !this.queryTime || limit === this.limit) return;
      this.limit = limit;
      this.loadPage(1);
    },
    openDetails(row, column) {
      const detailId = String(row.Dtl_Id ?? '');
      this.detail = {
        label: column.label,
        category: column.category,
        cutoff: this.submittedCutoff,
        detailId,
        rows: [],
        count: 0,
        page: 1,
        limit: 30,
        queryTime: '',
        error: '',
        loading: false
      };
      if (detailId) {
        this.loadDetailPage(1);
      } else {
        this.detailRequestId += 1;
        this.detail.error = '缺少调价明细编号，无法查询明细';
      }
    },
    closeDetails() {
      this.detailRequestId += 1;
      this.detail = null;
    },
    onDetailPageChange(page) {
      const detail = this.detail;
      if (detail && !detail.loading && page !== detail.page) this.loadDetailPage(page);
    },
    onDetailSizeChange(limit) {
      const detail = this.detail;
      if (!detail || detail.loading || limit === detail.limit) return;
      detail.limit = limit;
      this.loadDetailPage(1);
    },
    async loadDetailPage(page) {
      const detail = this.detail;
      const requestId = ++this.detailRequestId;
      const { cutoff, detailId, category, limit } = detail;
      const isCurrent = () => requestId === this.detailRequestId && this.visible && this.detail === detail;
      detail.page = page;
      detail.loading = true;
      detail.rows = [];
      detail.queryTime = '';
      detail.error = '';
      try {
        const Token = sessionStorage.getItem(TOKEN_STORE_NAME) || localStorage.getItem('Token') || '';
        const { data: body } = await request.post(
          '/Readjust/SearchReadjustReviewDetails',
          formdataify({ Token, cutoff, detailId, category, page, limit }),
          { suppressTimeoutMessage: true }
        );
        if (!isCurrent()) return;
        if (body?.code !== 0 && body?.code !== '0') {
          detail.error = body?.msg || '明细查询失败，请重试';
          return;
        }
        if (page > 1 && (page - 1) * limit >= body.count) {
          detail.count = 0;
          return this.loadDetailPage(1);
        }
        detail.rows = body.data;
        detail.count = body.count;
        detail.queryTime = body.queryTime;
      } catch (error) {
        if (!isCurrent()) return;
        detail.error =
          error.response?.data?.msg || (error.code === 301 ? error.message : '明细查询失败，请重试');
      } finally {
        if (isCurrent()) detail.loading = false;
      }
    },
    async loadPage(page) {
      this.closeDetails();
      const requestId = ++this.requestId;
      this.page = page;
      this.loading = true;
      this.rows = [];
      this.queryTime = '';
      this.queryError = '';
      try {
        const Token = sessionStorage.getItem(TOKEN_STORE_NAME) || localStorage.getItem('Token') || '';
        const { data: body } = await request.post(
          '/Readjust/SearchReadjustReview',
          formdataify({ Token, cutoff: this.submittedCutoff, page, limit: this.limit }),
          { suppressTimeoutMessage: true }
        );
        if (requestId !== this.requestId || !this.visible) return;
        if (body?.code !== 0 && body?.code !== '0') {
          this.queryError = body?.msg || '复核查询失败，请重试';
          this.count = 0;
          return;
        }
        if (page > 1 && body.count > 0 && (page - 1) * this.limit >= body.count) {
          // 每页都查询当前数据，记录减少时回到第一页。
          this.count = 0;
          return this.loadPage(1);
        }
        this.rows = body.data;
        this.count = body.count;
        this.queryTime = body.queryTime;
      } catch (error) {
        if (requestId !== this.requestId || !this.visible) return;
        this.count = 0;
        this.queryError =
          error.response?.data?.msg || (error.code === 301 ? error.message : '复核查询失败，请重试');
      } finally {
        if (requestId === this.requestId && this.visible) this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.review-query-time,
.review-query-error {
  margin: 10px 0 0;
}

.review-query-error {
  color: #f56c6c;
}

.review-table,
.review-pagination {
  margin-top: 12px;
}

.review-pagination {
  text-align: right;
}
</style>
