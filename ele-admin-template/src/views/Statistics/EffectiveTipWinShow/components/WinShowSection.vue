<template>
  <div class="win-show-section">
    <div v-if="!useTableToolbar" class="section-head">
      <slot name="toolbar-left" />
      <el-button
        v-if="showExportBtn"
        size="small"
        type="primary"
        plain
        icon="el-icon-download"
        :loading="exporting"
        @click="$emit('export')"
      >
        导出
      </el-button>
    </div>
    <h5 v-if="title && !useTableToolbar" class="section-title">{{ title }}</h5>
    <slot v-if="!compactToolbar" name="filters" />
    <ele-pro-table
      ref="table"
      :height="height"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :columns="columns"
      :datasource="datasource"
      :selection.sync="innerSelection"
      :cache-key="cacheKey"
      v-bind="tableProps"
      @sort-change="onSortChange"
    >
      <template v-if="useTableToolbar" #toolbar>
        <div class="section-toolbar">
          <h5 v-if="title" class="section-toolbar-title">{{ title }}</h5>
          <slot v-if="compactToolbar" name="toolbar-left" />
          <slot v-if="compactToolbar" name="filters" />
          <el-button
            v-if="showExportBtn"
            class="section-toolbar-export"
            size="mini"
            type="primary"
            plain
            icon="el-icon-download"
            :loading="exporting"
            @click="$emit('export')"
          >
            导出
          </el-button>
          <slot v-if="!compactToolbar" name="toolbar-left" />
        </div>
      </template>
      <template v-for="(_, slotName) in $scopedSlots" #[slotName]="scope">
        <slot :name="slotName" v-bind="scope" />
      </template>
    </ele-pro-table>
  </div>
</template>

<script>
import { hasExportPermission } from '@/views/Inventory/InventoryQueryNew/utils';

export default {
  name: 'WinShowSection',
  props: {
    title: { type: String, default: '' },
    inlineToolbar: { type: Boolean, default: false },
    compactToolbar: { type: Boolean, default: false },
    cacheKey: { type: String, required: true },
    columns: { type: Array, required: true },
    datasource: { type: Function, required: true },
    height: { type: [Number, String], default: 395 },
    pageSize: { type: Number, default: 50 },
    pageSizes: { type: Array, default: () => [50, 100, 99999] },
    exportPermission: { type: String, default: '' },
    exporting: { type: Boolean, default: false },
    selection: { type: Array, default: () => [] },
    tableProps: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      sortField: '',
      sortOrder: ''
    };
  },
  computed: {
    useTableToolbar() {
      return this.inlineToolbar || this.compactToolbar;
    },
    showExportBtn() {
      if (!this.exportPermission) return false;
      return hasExportPermission(this.exportPermission);
    },
    innerSelection: {
      get() {
        return this.selection;
      },
      set(v) {
        this.$emit('update:selection', v);
      }
    }
  },
  methods: {
    reload(extra) {
      this.$refs.table.reload({ page: 1, ...extra });
    },
    onSortChange({ prop, order }) {
      this.sortField = prop || '';
      this.sortOrder =
        order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : '';
      this.$emit('sort-change', { field: this.sortField, order: this.sortOrder });
    },
    getSort() {
      return { field: this.sortField, order: this.sortOrder };
    }
  }
};
</script>

<style scoped>
.win-show-section {
  margin-top: 10px;
}
.section-head,
.section-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.section-head {
  margin-bottom: 6px;
}
.section-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
}
.section-toolbar-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
}
.section-toolbar .section-toolbar-export {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  line-height: 1;
}
.text-expired {
  color: red;
}
</style>
