<template>
  <section class="plan-template-detail-panel">
    <header class="plan-panel-head">
      <span>模板品种明细</span>
      <span class="plan-panel-head__sub">
        <template v-if="template">
          {{ template.TempletName || template.TempletCode }}
        </template>
        <template v-else>请先在左侧选择一个模板</template>
      </span>
    </header>
    <div class="plan-template-detail-panel__body">
      <div class="plan-template-detail-panel__toolbar">
        <el-input
          v-model="searchName"
          size="mini"
          clearable
          placeholder="请输入品种名称/型号规格/生产企业搜索"
          @keyup.enter.native="search"
        />
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-search"
          :loading="loading"
          @click="search"
        >
          查询
        </el-button>
        <el-button
          type="success"
          plain
          size="mini"
          icon="el-icon-check"
          :loading="saving"
          @click="saveSelected"
        >
          保存
        </el-button>
        <el-button
          type="danger"
          plain
          size="mini"
          icon="el-icon-delete"
          :loading="deleting"
          @click="deleteSelected"
        >
          删除
        </el-button>
        <el-button
          v-if="canExportTemplate"
          plain
          size="mini"
          icon="el-icon-download"
          :loading="exporting"
          @click="exportTemplate"
        >
          导出模板
        </el-button>
      </div>
      <div class="plan-template-detail-panel__table">
        <el-table
          ref="table"
          v-loading="loading"
          :data="rows"
          size="mini"
          border
          stripe
          height="100%"
          class="data-table"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="46" align="center" />
          <el-table-column type="index" label="序号" width="55" align="center" />
          <el-table-column
            prop="VarName"
            label="品种全称"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="GG"
            label="型号/规格"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column prop="Unit" label="单位" width="60" align="center" />
          <el-table-column label="结算价" width="80" align="right">
            <template slot-scope="{ row }">
              {{ formatPrice(row.Price) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="Manufacturing"
            label="生产企业名称"
            min-width="170"
            show-overflow-tooltip
          />
          <el-table-column
            prop="StockQty"
            label="散货库存"
            width="85"
            align="center"
          />
          <el-table-column label="模板采购计划数量" width="150" align="center">
            <template slot-scope="{ row }">
              <el-input
                v-model="row.TempletQty"
                size="mini"
                class="plan-template-detail-panel__qty"
                @focus="row._prevTempletQty = row.TempletQty"
                @change="normalizeQty(row)"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="BigBoxCount"
            label="大包装数量"
            width="90"
            align="center"
          />
          <el-table-column
            prop="MinBoxCount"
            label="中包装数量"
            width="90"
            align="center"
          />
          <el-table-column label="是否中标" width="75" align="center">
            <template slot-scope="{ row }">
              {{ bidLabel(row.ZB) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </section>
</template>

<script>
import {
  searchTempletDetail,
  keepTempletDeta,
  deleteTempletDeta,
  exportTempletExcel
} from '@/api/KSInventory/PlanTemplate';
import {
  bidLabel,
  hasExportPermission,
  openExcelFile
} from '../utils';

export default {
  name: 'TemplateDetailPanel',
  props: {
    deptCode: { type: String, default: '' },
    template: { type: Object, default: null }
  },
  data() {
    return {
      loading: false,
      saving: false,
      deleting: false,
      exporting: false,
      searchName: '',
      rows: [],
      selection: []
    };
  },
  computed: {
    templateCode() {
      return (this.template && this.template.TempletCode) || '';
    },
    canExportTemplate() {
      return hasExportPermission('export-PlanTemplate-cgjhdc');
    }
  },
  watch: {
    templateCode: {
      immediate: true,
      handler(value) {
        if (!value) {
          this.rows = [];
          this.selection = [];
          return;
        }
        this.loadDetail();
      }
    }
  },
  methods: {
    bidLabel,
    formatPrice(value) {
      const num = Number(value);
      return Number.isFinite(num) ? num.toFixed(2) : '';
    },
    normalizeRows(list) {
      return (list || []).map((row) => ({
        ...row,
        TempletQty:
          row.TempletQty == null || row.TempletQty === ''
            ? 0
            : row.TempletQty
      }));
    },
    async loadDetail() {
      if (!this.templateCode) {
        this.rows = [];
        this.selection = [];
        return;
      }
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      this.loading = true;
      try {
        const res = await searchTempletDetail({
          deptCode: this.deptCode,
          templetNumber: this.templateCode,
          searchName: this.searchName,
          page: 1,
          size: 999999
        });
        this.rows = this.normalizeRows(res.result);
        this.selection = [];
        this.selectAllDetails();
      } catch (error) {
        this.rows = [];
        this.selection = [];
        this.$message.error(error.message || '查询模板明细失败');
      } finally {
        this.loading = false;
      }
    },
    search() {
      if (!this.templateCode) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      this.loadDetail();
    },
    selectAllDetails() {
      this.$nextTick(() => {
        this.$nextTick(() => {
          const table = this.$refs.table;
          if (!table) return;
          table.clearSelection();
          this.rows.forEach((row) => {
            table.toggleRowSelection(row, true);
          });
        });
      });
    },
    onSelectionChange(selection) {
      this.selection = selection || [];
    },
    normalizeQty(row) {
      const raw = row.TempletQty;
      const value = Number(raw);
      if (raw === '' || raw == null || !Number.isFinite(value) || value < 0) {
        this.$message.warning('模板采购计划数量不能输入负数或空值');
        row.TempletQty =
          row._prevTempletQty == null || row._prevTempletQty === ''
            ? 0
            : row._prevTempletQty;
        return;
      }
      row.TempletQty = value;
    },
    async saveSelected() {
      if (!this.templateCode) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      if (!this.selection.length) {
        this.$message.warning('无数据');
        return;
      }
      const payload = [];
      for (const row of this.selection) {
        const qty = Number(row.TempletQty);
        if (Number.isFinite(qty) && qty > 0) {
          payload.push({
            ID: row.ID,
            TEMPLET_QTY: String(qty)
          });
        }
      }
      if (!payload.length) {
        this.$message.warning('请至少勾选一行且模板采购计划数量大于0的记录');
        return;
      }
      this.saving = true;
      try {
        const res = await keepTempletDeta(payload);
        this.$message.success(res.msg || '保存成功');
        await this.loadDetail();
      } catch (error) {
        this.$message.error(error.message || '保存模板失败');
      } finally {
        this.saving = false;
      }
    },
    async deleteSelected() {
      if (!this.templateCode) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      if (!this.selection.length) {
        this.$message.warning('请选中要删除的数据');
        return;
      }
      try {
        await this.$confirm('确认要删除此数据吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      const ids = this.selection.map((row) => row.ID);
      this.deleting = true;
      try {
        const res = await deleteTempletDeta(ids);
        this.$message.success(res.msg || '删除成功');
        await this.loadDetail();
      } catch (error) {
        this.$message.error(error.message || '删除模板明细失败');
      } finally {
        this.deleting = false;
      }
    },
    async exportTemplate() {
      if (!this.templateCode) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      this.exporting = true;
      try {
        const res = await exportTempletExcel({
          deptCode: this.deptCode,
          templetNumber: this.templateCode,
          searchName: this.searchName,
          page: 1,
          size: 999999
        });
        openExcelFile(res.msg);
      } catch (error) {
        this.$message.error(error.message || '导出模板失败');
      } finally {
        this.exporting = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
$border: #e6e8eb;
$head-bg: #f5f7fa;

.plan-template-detail-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #fff;
  border: 1px solid $border;
  border-radius: 4px;
  overflow: hidden;
  box-sizing: border-box;
}

.plan-panel-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  background: $head-bg;
  border-bottom: 1px solid $border;
}

.plan-panel-head__sub {
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-template-detail-panel__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 6px 8px;
  box-sizing: border-box;
}

.plan-template-detail-panel__toolbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
}

.plan-template-detail-panel__toolbar :deep(.el-input) {
  flex: 1;
  min-width: 0;
}

.plan-template-detail-panel__toolbar :deep(.el-button) {
  flex: none;
  padding: 6px 7px;
  margin-left: 0 !important;
}

.plan-template-detail-panel__table {
  flex: 1;
  min-height: 0;
}

.plan-template-detail-panel__table :deep(.el-table th .cell) {
  white-space: nowrap;
}

.plan-template-detail-panel__qty {
  width: 128px;
}

.plan-template-detail-panel__qty :deep(.el-input__inner) {
  padding: 0 3px;
  text-align: center;
}
</style>
