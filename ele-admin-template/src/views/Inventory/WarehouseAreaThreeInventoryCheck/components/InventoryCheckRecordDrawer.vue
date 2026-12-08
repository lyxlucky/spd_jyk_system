<template>
  <el-dialog
    title="三级库盘点明细提交情况"
    :visible.sync="dialogVisible"
    width="92%"
    top="3vh"
    append-to-body
    :close-on-click-modal="false"
    @open="handleOpen"
  >
    <el-form :inline="true" :model="query" size="mini" class="record-query-form" @submit.native.prevent>
      <el-form-item label="盘点月度">
        <el-date-picker
          v-model="query.CHECK_PERIOD"
          type="month"
          value-format="yyyy-MM"
          format="yyyy-MM"
          clearable
          placeholder="空为全部历史"
          style="width: 135px"
        />
      </el-form-item>
      <el-form-item label="库房编码">
        <el-input v-model="query.AREA_CODE" clearable placeholder="库房编码" style="width: 125px" />
      </el-form-item>
      <el-form-item label="库房名称">
        <el-input v-model="query.AREA_NAME" clearable placeholder="库房名称" style="width: 140px" />
      </el-form-item>
      <el-form-item label="参考科室">
        <el-input v-model="query.DEPT_KEYWORD" clearable placeholder="SPD科室编码/名称" style="width: 155px" />
      </el-form-item>
      <el-form-item label="提交状态">
        <el-select v-model="query.SUBMIT_STATUS" clearable placeholder="全部" style="width: 105px">
          <el-option label="已提交" value="SUBMITTED" />
          <el-option label="未提交" value="UNSUBMITTED" />
        </el-select>
      </el-form-item>
      <el-form-item label="核查结果">
        <el-select v-model="query.DIFF_STATUS" clearable placeholder="全部" style="width: 115px">
          <el-option label="存在不符" value="HAS_DIFF" />
          <el-option label="全部相符" value="ALL_MATCH" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="record-stats">
      <el-tag size="small" type="info">库房总数：{{ stats.TotalAreas || 0 }}</el-tag>
      <el-tag size="small" type="success">已提交：{{ stats.SubmittedAreas || 0 }}</el-tag>
      <el-tag size="small" type="warning">未提交：{{ stats.UnsubmittedAreas || 0 }}</el-tag>
      <el-tag size="small" type="danger">存在不符库房：{{ stats.DiffAreas || 0 }}</el-tag>
      <span class="record-stats__tip">
        {{ isAdmin ? '当前为管理视角：展示全院库房及关联参考SPD科室提交情况' : '当前仅展示您有权访问库房的盘点提交记录' }}
      </span>
    </div>

    <el-table
      v-loading="loading"
      :data="rows"
      border
      stripe
      size="mini"
      height="460"
    >
      <el-table-column type="index" label="序号" width="55" align="center" fixed="left" />
      <el-table-column prop="CHECK_PERIOD" label="盘点月度" width="90" align="center" fixed="left" />
      <el-table-column prop="AREA_CODE" label="库房编码" width="115" align="center" show-overflow-tooltip />
      <el-table-column prop="AREA_NAME" label="库房名称" width="150" show-overflow-tooltip />
      <el-table-column label="类型" width="70" align="center">
        <template slot-scope="{ row }">
          {{ row.AREA_TYPE === 'AREA' ? '库区' : '库房' }}
        </template>
      </el-table-column>
      <el-table-column prop="REF_DEPT_NAMES" label="参考SPD科室" min-width="190" show-overflow-tooltip />
      <el-table-column label="提交状态" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag size="mini" :type="row.SUBMIT_STATUS === 'SUBMITTED' ? 'success' : 'info'">
            {{ row.SUBMIT_STATUS === 'SUBMITTED' ? '已提交' : '未提交' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="TOTAL_COUNT" label="盘点项数" width="85" align="right" />
      <el-table-column prop="MATCH_COUNT" label="账物相符" width="85" align="right" />
      <el-table-column label="库存不符" width="85" align="right">
        <template slot-scope="{ row }">
          <span :class="{ 'diff-num': row.DIFF_COUNT > 0 }">{{ row.DIFF_COUNT || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="SUBMIT_COUNT" label="提交次数" width="80" align="center" />
      <el-table-column prop="SUBMIT_NICKNAME" label="提交人" width="95" align="center" show-overflow-tooltip />
      <el-table-column prop="SUBMIT_TIME" label="最新提交时间" width="155" align="center" />
      <el-table-column prop="FILTER_SUMMARY" label="提交时筛选条件" min-width="200" show-overflow-tooltip />
      <el-table-column prop="REMARK" label="备注" min-width="120" show-overflow-tooltip />
      <el-table-column label="操作" width="135" align="center" fixed="right">
        <template slot-scope="{ row }">
          <template v-if="row.SUBMIT_STATUS === 'SUBMITTED' && row.CHECK_ID">
            <el-link type="primary" :underline="false" @click="openDetail(row)">明细</el-link>
            <el-divider direction="vertical" />
            <el-link type="success" :underline="false" @click="exportCheckDetail(row)">导出</el-link>
          </template>
          <span v-else class="muted-text">-</span>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="record-pagination"
      background
      layout="total, sizes, prev, pager, next"
      :page-sizes="[20, 50, 100, 200]"
      :current-page.sync="page.page"
      :page-size.sync="page.size"
      :total="page.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <el-dialog
      :title="detailDialogTitle"
      :visible.sync="detailVisible"
      width="88%"
      top="4vh"
      append-to-body
      :close-on-click-modal="false"
    >
      <div v-if="currentRecord" class="detail-meta">
        <span><b>盘点单号：</b>{{ currentRecord.CHECK_NO }}</span>
        <span><b>参考SPD科室：</b>{{ currentRecord.REF_DEPT_NAMES || '-' }}</span>
        <span><b>提交人：</b>{{ currentRecord.SUBMIT_NICKNAME || '-' }}（{{ currentRecord.SUBMIT_TIME || '-' }}）</span>
        <span><b>筛选条件：</b>{{ currentRecord.FILTER_SUMMARY || '-' }}</span>
      </div>

      <el-form :inline="true" :model="detailQuery" size="mini" class="detail-query-form" @submit.native.prevent>
        <el-form-item label="核查结果">
          <el-radio-group v-model="detailQuery.CHECK_RESULT" @change="handleDetailSearch">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="DIFF">仅看与实际库存不符</el-radio-button>
            <el-radio-button label="MATCH">账物相符</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="耗材关键字">
          <el-input
            v-model="detailQuery.KEYWORD"
            clearable
            placeholder="品种编码 / 计费编码 / 名称 / 原因"
            style="width: 240px"
            @keyup.enter.native="handleDetailSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleDetailSearch">查询</el-button>
          <el-button type="success" icon="el-icon-download" :loading="detailExporting" @click="exportCheckDetail(currentRecord)">
            导出明细
          </el-button>
        </el-form-item>
      </el-form>

      <el-table
        v-loading="detailLoading"
        :data="detailRows"
        border
        stripe
        size="mini"
        height="430"
      >
        <el-table-column type="index" label="序号" width="55" align="center" fixed="left" />
        <el-table-column prop="VARIETIE_CODE_NEW" label="品种编码" width="130" align="center" show-overflow-tooltip />
        <el-table-column prop="CHARGE_CODE" label="计费编码" width="125" align="center" show-overflow-tooltip />
        <el-table-column prop="VARIETIE_NAME" label="品种名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="SPECIFICATION_OR_TYPE" label="规格型号" width="170" show-overflow-tooltip />
        <el-table-column prop="MANUFACTURING_ENT_NAME" label="生产企业" width="180" show-overflow-tooltip />
        <el-table-column prop="UNIT" label="单位" width="65" align="center" />
        <el-table-column label="盘点账面库存" width="105" align="right">
          <template slot-scope="{ row }">{{ fmtQty(row.BOOK_STOCK_QTY) }}</template>
        </el-table-column>
        <el-table-column label="库存核查" width="135" align="center">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="row.CHECK_RESULT === 'DIFF' ? 'danger' : 'success'">
              {{ row.CHECK_RESULT === 'DIFF' ? '与实际库存不符' : '账物相符' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="实际库存" width="95" align="right">
          <template slot-scope="{ row }">
            <span v-if="row.CHECK_RESULT === 'DIFF' && row.ACTUAL_STOCK_QTY != null" class="diff-num">
              {{ fmtQty(row.ACTUAL_STOCK_QTY) }}
            </span>
            <span v-else class="muted-text">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="DIFF_REASON" label="不符原因备注" min-width="200" show-overflow-tooltip />
      </el-table>

      <el-pagination
        class="record-pagination"
        background
        layout="total, sizes, prev, pager, next"
        :page-sizes="[30, 50, 100, 200]"
        :current-page.sync="detailPage.page"
        :page-size.sync="detailPage.size"
        :total="detailPage.total"
        @size-change="handleDetailSizeChange"
        @current-change="handleDetailCurrentChange"
      />
    </el-dialog>
  </el-dialog>
</template>

<script>
import { Message } from 'element-ui';
import { utils, writeFile } from 'xlsx';
import {
  queryInventoryCheckDetailList,
  queryInventoryCheckMainList
} from '@/api/Inventory/WarehouseAreaThreeInventoryCheck';
import { fmtQty } from '../utils';

function previousMonthText() {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

const defaultQuery = () => ({
  CHECK_PERIOD: previousMonthText(),
  AREA_CODE: '',
  AREA_NAME: '',
  DEPT_KEYWORD: '',
  SUBMIT_STATUS: '',
  DIFF_STATUS: ''
});

export default {
  name: 'InventoryCheckRecordDrawer',
  props: {
    visible: Boolean,
    isAdmin: Boolean
  },
  data() {
    return {
      loading: false,
      query: defaultQuery(),
      rows: [],
      stats: {},
      page: { page: 1, size: 20, total: 0 },
      detailVisible: false,
      detailLoading: false,
      detailExporting: false,
      currentRecord: null,
      detailQuery: {
        CHECK_RESULT: '',
        KEYWORD: ''
      },
      detailRows: [],
      detailPage: { page: 1, size: 30, total: 0 }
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
    detailDialogTitle() {
      if (!this.currentRecord) return '盘点明细';
      return `盘点明细 - ${this.currentRecord.AREA_CODE} ${this.currentRecord.AREA_NAME || ''}（${this.currentRecord.CHECK_PERIOD}）`;
    }
  },
  methods: {
    fmtQty,
    handleOpen() {
      this.page.page = 1;
      this.loadMainList();
    },
    handleSearch() {
      this.page.page = 1;
      this.loadMainList();
    },
    resetQuery() {
      this.query = defaultQuery();
      this.page.page = 1;
      this.loadMainList();
    },
    handleSizeChange() {
      this.page.page = 1;
      this.loadMainList();
    },
    handleCurrentChange() {
      this.loadMainList();
    },
    async loadMainList() {
      this.loading = true;
      try {
        const res = await queryInventoryCheckMainList(this.query, this.page.page, this.page.size);
        this.rows = res.result || [];
        this.stats = res.stats || {};
        this.page.total = Number(res.total || res.count || 0);
      } catch (err) {
        Message.error(err.message || '查询盘点提交情况失败');
      } finally {
        this.loading = false;
      }
    },
    openDetail(row) {
      this.currentRecord = row;
      this.detailQuery = { CHECK_RESULT: '', KEYWORD: '' };
      this.detailPage.page = 1;
      this.detailVisible = true;
      this.loadDetailList();
    },
    handleDetailSearch() {
      this.detailPage.page = 1;
      this.loadDetailList();
    },
    handleDetailSizeChange() {
      this.detailPage.page = 1;
      this.loadDetailList();
    },
    handleDetailCurrentChange() {
      this.loadDetailList();
    },
    async loadDetailList() {
      if (!this.currentRecord?.CHECK_ID) return;
      this.detailLoading = true;
      try {
        const res = await queryInventoryCheckDetailList(
          {
            CHECK_ID: this.currentRecord.CHECK_ID,
            CHECK_RESULT: this.detailQuery.CHECK_RESULT,
            KEYWORD: this.detailQuery.KEYWORD
          },
          this.detailPage.page,
          this.detailPage.size
        );
        this.detailRows = res.result || [];
        this.detailPage.total = Number(res.total || res.count || 0);
      } catch (err) {
        Message.error(err.message || '查询盘点明细失败');
      } finally {
        this.detailLoading = false;
      }
    },
    async exportCheckDetail(record) {
      if (!record?.CHECK_ID || this.detailExporting) return;
      this.detailExporting = true;
      try {
        const res = await queryInventoryCheckDetailList({
          CHECK_ID: record.CHECK_ID,
          CHECK_RESULT: this.detailVisible ? this.detailQuery.CHECK_RESULT : '',
          KEYWORD: this.detailVisible ? this.detailQuery.KEYWORD : '',
          EXPORT_ALL: true
        });
        const list = res.result || [];
        const headers = [
          '序号',
          '盘点月度',
          '库房编码',
          '库房名称',
          '参考SPD科室',
          '品种编码',
          '计费编码',
          '品种名称',
          '规格型号',
          '生产企业',
          '单位',
          '盘点账面库存',
          '库存核查结果',
          '实际库存',
          '不符原因备注',
          '提交人',
          '提交时间'
        ];
        const dataRows = list.map((item, idx) => [
          idx + 1,
          item.CHECK_PERIOD || record.CHECK_PERIOD || '',
          item.AREA_CODE || record.AREA_CODE || '',
          item.AREA_NAME || record.AREA_NAME || '',
          record.REF_DEPT_NAMES || '',
          item.VARIETIE_CODE_NEW || '',
          item.CHARGE_CODE || '',
          item.VARIETIE_NAME || '',
          item.SPECIFICATION_OR_TYPE || '',
          item.MANUFACTURING_ENT_NAME || '',
          item.UNIT || '',
          fmtQty(item.BOOK_STOCK_QTY),
          item.CHECK_RESULT === 'DIFF' ? '与实际库存不符' : '账物相符',
          item.CHECK_RESULT === 'DIFF' && item.ACTUAL_STOCK_QTY != null ? fmtQty(item.ACTUAL_STOCK_QTY) : '',
          item.DIFF_REASON || '',
          record.SUBMIT_NICKNAME || '',
          record.SUBMIT_TIME || ''
        ]);
        const sheet = utils.aoa_to_sheet([headers, ...dataRows]);
        const book = utils.book_new();
        utils.book_append_sheet(book, sheet, '盘点明细');
        writeFile(book, `三级库盘点明细-${record.AREA_NAME || record.AREA_CODE}-${record.CHECK_PERIOD}.xlsx`);
        Message.success('导出成功');
      } catch (err) {
        Message.error(err.message || '导出失败');
      } finally {
        this.detailExporting = false;
      }
    }
  }
};
</script>

<style scoped>
.record-query-form {
  padding: 10px 12px 0;
  margin-bottom: 10px;
  background: #f7f9fc;
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.record-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.record-stats__tip {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
}

.diff-num {
  color: #f56c6c;
  font-weight: 600;
}

.muted-text {
  color: #c0c4cc;
}

.record-pagination {
  margin-top: 10px;
  text-align: right;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 8px 12px;
  margin-bottom: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

.detail-query-form {
  margin-bottom: 8px;
}
</style>
