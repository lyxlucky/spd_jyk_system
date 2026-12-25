<template>
  <section class="plan-auth-var-panel">
    <header class="plan-panel-head">
      <span>授权品种目录</span>
      <span v-if="selectedTemplate" class="plan-panel-head__sub">
        当前模板：{{ selectedTemplate.TempletName || selectedTemplate.TempletCode }}
      </span>
    </header>
    <div class="plan-auth-var-panel__body">
      <div class="plan-auth-var-panel__row">
        <el-input
          v-model="searchName"
          size="mini"
          clearable
          placeholder="请输入品种编码/品种名称/型号规格/生产企业搜索"
          :disabled="!deptCode"
          @keyup.enter.native="search"
        />
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-search"
          :loading="loading"
          :disabled="!deptCode"
          @click="search"
        >
          查询
        </el-button>
      </div>
      <div class="plan-auth-var-panel__row">
        <el-button
          type="primary"
          plain
          size="mini"
          icon="el-icon-plus"
          :loading="adding"
          :disabled="!deptCode"
          @click="addToTemplate"
        >
          添加至选定模板
        </el-button>
        <el-button
          v-if="canExportAuthVar"
          plain
          size="mini"
          icon="el-icon-download"
          :loading="exporting"
          :disabled="!deptCode"
          @click="exportAuthVar"
        >
          导出目录
        </el-button>
        <span class="plan-auth-var-panel__tip">
          已勾选 {{ selection.length }} 条
        </span>
      </div>
      <div class="plan-auth-var-panel__table">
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
          <el-table-column
            prop="VARIETIE_CODE_NEW"
            label="材料编码"
            width="130"
            align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="VARIETIE_NAME"
            label="品种全称"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="SPECIFICATION_OR_TYPE"
            label="型号/规格"
            min-width="140"
            show-overflow-tooltip
          />
          <el-table-column prop="UNIT" label="单位" width="60" align="center" />
          <el-table-column
            prop="MANUFACTURING_ENT_NAME"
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
          <el-table-column label="是否中标" width="75" align="center">
            <template slot-scope="{ row }">
              {{ bidLabel(row.ZB) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="BIG_BOX_COUNT"
            label="大包装数量"
            width="90"
            align="center"
          />
          <el-table-column
            prop="MIDDLE_PACKAGE_COUNT"
            label="中包装数量"
            width="90"
            align="center"
          />
        </el-table>
      </div>
      <el-pagination
        class="plan-auth-var-panel__pager"
        background
        small
        layout="total, sizes, prev, pager, next"
        :total="total"
        :current-page="page"
        :page-size="limit"
        :pager-count="5"
        :page-sizes="[100, 200, 300, 500, 1000]"
        @size-change="onSizeChange"
        @current-change="onPageChange"
      />
    </div>
  </section>
</template>

<script>
import {
  searchAuthVar,
  createTempletDeta,
  exportAuthVarExcel
} from '@/api/KSInventory/PlanTemplate';
import {
  bidLabel,
  hasExportPermission,
  openExcelFile
} from '../utils';

export default {
  name: 'AuthVarPanel',
  props: {
    deptCode: { type: String, default: '' },
    selectedTemplate: { type: Object, default: null }
  },
  data() {
    return {
      loading: false,
      adding: false,
      exporting: false,
      searchName: '',
      rows: [],
      total: 0,
      page: 1,
      limit: 100,
      selection: []
    };
  },
  computed: {
    canExportAuthVar() {
      return hasExportPermission('export-PlanTemplate-sqpzdc');
    }
  },
  watch: {
    deptCode: {
      immediate: true,
      handler(value) {
        if (!value) {
          this.rows = [];
          this.total = 0;
          this.selection = [];
          return;
        }
        this.$nextTick(() => {
          this.page = 1;
          this.loadAuthVars();
        });
      }
    }
  },
  methods: {
    bidLabel,
    async loadAuthVars() {
      if (!this.deptCode) return;
      this.loading = true;
      try {
        const res = await searchAuthVar({
          deptCode: this.deptCode,
          searchName: this.searchName,
          page: this.page,
          size: this.limit
        });
        this.rows = Array.isArray(res.result) ? res.result : [];
        this.total = Number(res.total) || 0;
        this.selection = [];
        this.$nextTick(() => {
          if (this.$refs.table) {
            this.$refs.table.clearSelection();
          }
        });
      } catch (error) {
        this.rows = [];
        this.total = 0;
        this.$message.error(error.message || '查询授权品种失败');
      } finally {
        this.loading = false;
      }
    },
    search() {
      this.page = 1;
      this.loadAuthVars();
    },
    onPageChange(page) {
      this.page = page;
      this.loadAuthVars();
    },
    onSizeChange(size) {
      this.limit = size;
      this.page = 1;
      this.loadAuthVars();
    },
    onSelectionChange(selection) {
      this.selection = selection || [];
    },
    async addToTemplate() {
      if (!this.selectedTemplate) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      if (!this.selection.length) {
        this.$message.warning('请至少选中一条要添加的数据');
        return;
      }
      const payload = this.selection.map((row) => ({
        TEMPLATE_NUMBER: this.selectedTemplate.TempletCode || '',
        VARIETIE_CODE: row.VARIETIE_CODE || '',
        APPLY_QTY:
          row.APPLY_QTY == null || row.APPLY_QTY === ''
            ? 0
            : row.APPLY_QTY
      }));
      this.adding = true;
      try {
        const res = await createTempletDeta(payload);
        this.$message.success(res.msg || '添加成功');
        this.selection = [];
        await this.loadAuthVars();
        this.$emit('added');
      } catch (error) {
        this.$message.error(error.message || '添加至模板失败');
      } finally {
        this.adding = false;
      }
    },
    async exportAuthVar() {
      if (!this.deptCode) return;
      this.exporting = true;
      try {
        const res = await exportAuthVarExcel(this.deptCode);
        openExcelFile(res.msg);
      } catch (error) {
        this.$message.error(error.message || '导出授权品种目录失败');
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

.plan-auth-var-panel {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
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
  justify-content: space-between;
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

.plan-auth-var-panel__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 6px 8px 4px;
  box-sizing: border-box;
}

.plan-auth-var-panel__row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}

.plan-auth-var-panel__row :deep(.el-input) {
  flex: 1;
  min-width: 0;
}

.plan-auth-var-panel__row :deep(.el-button) {
  flex: none;
  padding: 6px 7px;
  margin-left: 0 !important;
}

.plan-auth-var-panel__tip {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
}

.plan-auth-var-panel__table {
  flex: 1;
  min-height: 0;
}

.plan-auth-var-panel__table :deep(.el-table th .cell) {
  white-space: nowrap;
}

.plan-auth-var-panel__pager {
  flex: none;
  margin-top: 3px;
  text-align: right;
}
</style>
