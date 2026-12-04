<template>
  <div class="ele-body spd-page dept-apply-two-audit">
    <section class="spd-panel spd-panel--search">
      <div class="spd-panel__head">查询条件</div>
      <el-form size="small" inline class="spd-panel__body" @submit.native.prevent>
        <el-form-item label="申领单号">
          <el-input v-model="filters.PLAN_NUMBER" clearable style="width: 140px" placeholder="申领单号" />
        </el-form-item>
        <el-form-item label="品种名称">
          <el-input v-model="filters.VARIETIE_NAME" clearable style="width: 140px" placeholder="品种名称" />
        </el-form-item>
        <el-form-item label="品种编码">
          <el-input v-model.trim="filters.VARIETIE_CODE_NEW" clearable style="width: 140px" placeholder="品种编码" />
        </el-form-item>
        <el-form-item label="科室名称">
          <el-input v-model="filters.DEPT_TWO_NAME" clearable style="width: 140px" placeholder="科室名称" />
        </el-form-item>
        <el-form-item label="下计划日期">
          <el-date-picker
            v-model="filters.StartTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="开始"
            style="width: 130px"
          />
        </el-form-item>
        <el-form-item label="-">
          <el-date-picker
            v-model="filters.EndTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="结束"
            style="width: 130px"
          />
        </el-form-item>
        <el-form-item label="是否已审批">
          <el-select
            v-model="filters.SENCOND_APP_STATE"
            clearable
            style="width: 100px"
            @change="reload"
          >
            <el-option
              v-for="item in appStateOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="reload">查询</el-button>
        </el-form-item>
      </el-form>

    </section>

    <section class="spd-panel spd-table-panel">
      <div class="spd-panel__head">
        <span>申领单列表</span>
        <span class="spd-panel__head-meta">按明细分页</span>
      </div>
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          ref="table"
          size="mini"
          border
          stripe
          highlight-current-row
          row-key="PLAN_NUMBER"
          :height="180"
          :toolbar="false"
          :columns="planColumns"
          :datasource="datasource"
          :where="filters"
          :page-size="100"
          :page-sizes="[30, 50, 100, 200, 300, 99999]"
          @current-change="showPlanDetails"
        />
      </div>
    </section>

    <section v-loading="loading || detailLoading" class="spd-panel spd-table-panel">
      <div class="spd-panel__head">
        {{ currentPlan ? currentPlan.PLAN_NUMBER + ' · 整单明细' : '申领单明细 · 本页匹配明细' }}
      </div>
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          ref="details"
          size="mini"
          border
          stripe
          :height="detailHeight"
          :columns="detailColumns"
          :datasource="visibleDetails"
          :empty-text="detailError || undefined"
          :need-page="false"
          cache-key="DeptApplyTwoAudit"
          @done="restoreVisibleSelection"
          @refresh="refreshDetails"
          @select="updateVisibleSelection"
          @select-all="updateVisibleSelection"
        >
          <template v-slot:toolbar>
            <div class="detail-actions">
              <el-button size="mini" type="primary" plain :disabled="!!detailError" @click="onAccept(1)">
                审核通过
              </el-button>
              <el-button size="mini" type="danger" plain :disabled="!!detailError" @click="onAccept(2)">
                审核不通过
              </el-button>
              <el-button v-if="currentPlan" size="mini" @click="showAllDetails">
                查看本页全部明细
              </el-button>
              <span v-if="selection.length" class="spd-panel__head-meta">
                已勾选 {{ selection.length }} 条明细
              </span>
            </div>
          </template>
          <template v-slot:SENCOND_APP_STATE="{ row }">
            {{ formatSecondAppState(row.SENCOND_APP_STATE) }}
          </template>
        </ele-pro-table>
      </div>
    </section>
  </div>
</template>

<script>
import { Message, MessageBox } from 'element-ui';
import { getDeptApplyTwoAudit, deptApplyAccept } from '@/api/KSInventory/DeptApplyTwoAudit';
import {
  defaultFilters,
  APP_STATE_OPTIONS,
  buildPlanColumns,
  buildDetailColumns,
  groupPlans,
  formatSecondAppState
} from './utils';

const DETAIL_PAGE_SIZE = 1000;

export default {
  name: 'DeptApplyTwoAudit',
  data() {
    return {
      filters: defaultFilters(),
      appStateOptions: APP_STATE_OPTIONS,
      planColumns: buildPlanColumns(),
      detailColumns: buildDetailColumns(),
      pageDetails: [],
      currentPlan: null,
      planDetails: [],
      detailRequestId: 0,
      detailLoading: false,
      detailError: '',
      selection: [],
      requestId: 0,
      loading: false,
      accepting: false
    };
  },
  computed: {
    visibleDetails() {
      return this.currentPlan ? this.planDetails : this.pageDetails;
    },
    detailHeight() {
      return 'max(240px, calc(100vh - 490px))';
    }
  },
  methods: {
    formatSecondAppState,
    async datasource({ page, limit, where }) {
      const requestId = ++this.requestId;
      this.loading = true;
      this.selection = [];
      this.showPlanDetails(null);
      this.pageDetails = [];
      this.$refs.table?.setCurrentRow();
      try {
        const { total, list } = await getDeptApplyTwoAudit(where || this.filters, page, limit);
        if (requestId === this.requestId) {
          this.pageDetails = list;
          return { count: total, list: groupPlans(list) };
        }
      } catch (error) {
        if (requestId === this.requestId) throw error;
      } finally {
        if (requestId === this.requestId) this.loading = false;
      }
    },
    async showPlanDetails(plan) {
      const requestId = ++this.detailRequestId;
      this.currentPlan = this.loading ? null : plan;
      this.planDetails = [];
      this.detailError = '';
      this.detailLoading = Boolean(this.currentPlan);
      if (!this.currentPlan) return;

      const where = { PLAN_NUMBER: plan.PLAN_NUMBER };
      const details = [];
      try {
        let page = 1;
        let total;
        do {
          const result = await getDeptApplyTwoAudit(where, page, DETAIL_PAGE_SIZE);
          if (requestId !== this.detailRequestId) return;
          total = Number(result.total);
          if (!result.list.length && details.length < total) {
            throw new Error('整单明细未加载完整');
          }
          details.push(...result.list);
          page++;
        } while (details.length < total);
        this.planDetails = details;
      } catch (error) {
        if (requestId === this.detailRequestId) {
          this.detailError = `${error.message || '整单明细加载失败'}，请点击刷新重试`;
        }
      } finally {
        if (requestId === this.detailRequestId) this.detailLoading = false;
      }
    },
    showAllDetails() {
      this.$refs.table.setCurrentRow();
    },
    refreshDetails() {
      if (this.currentPlan) {
        this.selection = [];
        this.showPlanDetails(this.currentPlan);
      } else {
        this.$refs.table.reload();
      }
    },
    updateVisibleSelection(rows) {
      const visibleIds = new Set(this.visibleDetails.map((row) => row.ID));
      const selected = new Map(this.selection.map((row) => [row.ID, row]));
      visibleIds.forEach((id) => selected.delete(id));
      rows.forEach((row) => selected.set(row.ID, row));
      this.selection = Array.from(selected.values());
    },
    restoreVisibleSelection() {
      this.$nextTick(() => {
        const selectedIds = new Set(this.selection.map((row) => row.ID));
        this.$refs.details?.setSelectedRows(
          this.visibleDetails.filter((row) => selectedIds.has(row.ID))
        );
      });
    },
    reload() {
      this.$refs.table.reload({ page: 1, where: { ...this.filters } });
    },
    reloadCurrentPage() {
      this.$refs.table.reload({ where: { ...this.filters } });
    },
    async onAccept(tag) {
      if (this.loading || this.detailLoading || this.detailError) return;
      if (!this.selection.length) {
        Message.warning('请选中要审核的数据');
        return;
      }
      if (this.accepting) return;
      const ids = this.selection.map((row) => row.ID);
      try {
        await MessageBox.confirm('确认审核?', '提示', { type: 'warning' });
        this.accepting = true;
        const res = await deptApplyAccept(ids, tag);
        Message.success(res.msg || '操作成功');
        this.reloadCurrentPage();
      } catch (e) {
        if (e !== 'cancel') Message.error(e.message || '操作失败');
      } finally {
        this.accepting = false;
      }
    }
  }
};
</script>

<style scoped>
.dept-apply-two-audit {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

.dept-apply-two-audit .spd-table-panel {
  min-height: 0;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-inline: 10px;
}

.detail-actions .el-button + .el-button {
  margin-left: 0;
}
</style>
