<template>
  <section class="plan-template-list-panel">
    <header class="plan-panel-head">
      <span>采购计划模板列表</span>
    </header>
    <div class="plan-template-list-panel__body">
      <div class="plan-template-list-panel__row">
        <el-input
          v-model="newName"
          size="mini"
          clearable
          placeholder="请输入新模板名称"
          :disabled="!deptCode"
          @keyup.enter.native="createTemplate"
        />
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-check"
          :loading="creating"
          :disabled="!deptCode"
          @click="createTemplate"
        >
          确认创建
        </el-button>
      </div>
      <div class="plan-template-list-panel__row">
        <el-input
          v-model="searchName"
          size="mini"
          clearable
          placeholder="请输入模板名称"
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
        <el-button
          size="mini"
          :disabled="!current || busy"
          @click="setCommon"
        >
          设置为常规模板
        </el-button>
        <el-button
          type="danger"
          plain
          size="mini"
          icon="el-icon-delete"
          :disabled="!current || busy"
          @click="removeCurrent"
        >
          删除
        </el-button>
      </div>
      <div class="plan-template-list-panel__table">
        <el-table
          ref="table"
          v-loading="loading"
          :data="rows"
          size="mini"
          border
          stripe
          highlight-current-row
          height="252"
          class="data-table plan-template-table"
          :row-class-name="rowClassName"
          @row-click="onRowClick"
        >
          <el-table-column
            prop="TempletCode"
            label="模板编号"
            width="88"
            align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="TempletName"
            label="模板名称"
            min-width="132"
            show-overflow-tooltip
          />
          <el-table-column
            prop="CreateTime"
            label="模板创建时间"
            width="135"
            align="center"
            :formatter="dateFormatter"
          />
          <el-table-column
            prop="LastUpDateTime"
            label="最近更新时间"
            width="135"
            align="center"
            :formatter="dateFormatter"
          />
          <el-table-column
            prop="CommonState"
            label="常规"
            width="46"
            align="center"
            :formatter="commonFormatter"
          />
          <el-table-column
            prop="Operater"
            label="创建人"
            width="72"
            align="center"
            show-overflow-tooltip
          />
        </el-table>
      </div>
    </div>
  </section>
</template>

<script>
import {
  searchTempletList,
  createTemplet,
  deleteTemplet,
  updateCommon
} from '@/api/KSInventory/PlanTemplate';
import { formatDateTime } from '../utils';

export default {
  name: 'TemplateListPanel',
  props: {
    deptCode: { type: String, default: '' },
    staff: { type: String, default: '' }
  },
  data() {
    return {
      loading: false,
      creating: false,
      busy: false,
      newName: '',
      searchName: '',
      rows: [],
      current: null
    };
  },
  watch: {
    deptCode: {
      immediate: true,
      handler(value) {
        if (!value) {
          this.rows = [];
          this.clearSelection();
          return;
        }
        this.$nextTick(() => {
          this.loadTemplates();
        });
      }
    }
  },
  methods: {
    dateFormatter(row, column, value) {
      return formatDateTime(value);
    },
    commonFormatter(row, column, value) {
      return String(value) === '1' ? '√' : '';
    },
    rowClassName({ row }) {
      return String(row.CommonState) === '1'
        ? 'plan-template-row--common'
        : '';
    },
    clearSelection() {
      this.current = null;
      if (this.$refs.table) {
        this.$refs.table.setCurrentRow(null);
      }
      this.$emit('select', null);
    },
    async loadTemplates() {
      if (!this.deptCode) return;
      this.loading = true;
      try {
        const res = await searchTempletList({
          deptCode: this.deptCode,
          searchName: this.searchName
        });
        this.rows = Array.isArray(res.result) ? res.result : [];
        this.clearSelection();
      } catch (error) {
        this.rows = [];
        this.clearSelection();
        this.$message.error(error.message || '查询模板失败');
      } finally {
        this.loading = false;
      }
    },
    search() {
      this.clearSelection();
      this.loadTemplates();
    },
    onRowClick(row) {
      if (!row) return;
      this.current = row;
      if (this.$refs.table) {
        this.$refs.table.setCurrentRow(row);
      }
      this.$emit('select', row);
    },
    async createTemplate() {
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      if (!this.newName || !this.newName.trim()) {
        this.$message.warning('模板名称不能为空');
        return;
      }
      this.creating = true;
      try {
        const res = await createTemplet({
          deptCode: this.deptCode,
          templetName: this.newName.trim(),
          operator: this.staff
        });
        this.$message.success(res.msg || '创建成功');
        this.newName = '';
        await this.loadTemplates();
      } catch (error) {
        this.$message.error(error.message || '创建模板失败');
      } finally {
        this.creating = false;
      }
    },
    async setCommon() {
      if (!this.current) {
        this.$message.warning('请先选中一个模板');
        return;
      }
      this.busy = true;
      try {
        const res = await updateCommon(this.current.ID);
        this.$message.success(res.msg || '设置成功');
        await this.loadTemplates();
      } catch (error) {
        this.$message.error(error.message || '设置常规模板失败');
      } finally {
        this.busy = false;
      }
    },
    async removeCurrent() {
      if (!this.current) {
        this.$message.warning('请选中要删除的数据');
        return;
      }
      const name = this.current.TempletName || this.current.TempletCode;
      try {
        await this.$confirm(`确认要删除模板【${name}】吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      this.busy = true;
      try {
        const res = await deleteTemplet(this.current.ID);
        this.$message.success(res.msg || '删除成功');
        await this.loadTemplates();
      } catch (error) {
        this.$message.error(error.message || '删除模板失败');
      } finally {
        this.busy = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
$border: #e6e8eb;
$head-bg: #f5f7fa;

.plan-template-list-panel {
  display: flex;
  flex-direction: column;
  flex: none;
  height: 360px;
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
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  background: $head-bg;
  border-bottom: 1px solid $border;
}

.plan-template-list-panel__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 6px 8px;
  box-sizing: border-box;
}

.plan-template-list-panel__row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}

.plan-template-list-panel__row :deep(.el-input) {
  flex: 1;
  min-width: 0;
}

.plan-template-list-panel__row :deep(.el-button) {
  flex: none;
  padding: 6px 7px;
  margin-left: 0 !important;
}

.plan-template-list-panel__table {
  flex: 1;
  min-height: 0;
}

.plan-template-list-panel__table :deep(.el-table th .cell) {
  white-space: nowrap;
}

.plan-template-list-panel :deep(.el-table__body tr.plan-template-row--common td) {
  background-color: #eaf7fd !important;
}
</style>
