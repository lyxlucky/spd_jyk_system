<template>
  <div class="ks-query-detail-search spd-panel__body">
    <el-form
      size="mini"
      :inline="true"
      class="ele-form-search ks-query-filter-row"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="定数码">
        <el-input
          v-model="form.condition"
          clearable
          placeholder="请输入定数码"
          style="width: 160px"
        />
      </el-form-item>
      <el-form-item label="品种">
        <el-input
          v-model="form.condition1"
          clearable
          placeholder="品种名称/规格型号"
          style="width: 180px"
        />
      </el-form-item>
      <el-form-item label="近效期">
        <el-select v-model="form.jxqSatte" style="width: 110px">
          <el-option label="全部" value="0" />
          <el-option label="1个月" value="1" />
          <el-option label="3个月" value="3" />
          <el-option label="6个月" value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="已退货">
        <el-select v-model="form.isHaveTh" style="width: 100px">
          <el-option label="不包含" value="0" />
          <el-option label="包含" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item class="ks-query-actions">
        <el-button type="primary" icon="el-icon-search" @keyup.enter.native.stop @click="search">查询</el-button>
        <el-button @keyup.enter.native.stop @click="$emit('reset-all')">返回查看全部</el-button>
      </el-form-item>
    </el-form>
    <div v-if="canExportSelected || canExportAll || canExportBatch" class="ks-query-action-row">
      <el-button
        v-if="canExportSelected"
        size="mini"
        icon="el-icon-download"
        :loading="exportingSelected"
        @click="$emit('export-selected')"
      >
        导出指定品种明细
      </el-button>
      <el-button
        v-if="canExportAll"
        size="mini"
        icon="el-icon-download"
        :loading="exportingAll"
        @click="$emit('export-all')"
      >
        导出全部品种明细
      </el-button>
      <el-button
        v-if="canExportBatch"
        size="mini"
        icon="el-icon-download"
        :loading="exportingBatch"
        @click="$emit('export-batch')"
      >
        导出品种明细（批号）
      </el-button>
    </div>
  </div>
</template>

<script>
import { hasExportPermission } from '../utils';

const defaultForm = () => ({
  condition: '',
  condition1: '',
  jxqSatte: '0',
  isHaveTh: '0'
});

export default {
  name: 'KSQueryDetailSearch',
  props: {
    exportingSelected: Boolean,
    exportingAll: Boolean,
    exportingBatch: Boolean
  },
  data() {
    return {
      form: defaultForm()
    };
  },
  computed: {
    canExportSelected() {
      return hasExportPermission('export-KSQuery-zdmxdc');
    },
    canExportAll() {
      return hasExportPermission('export-KSQuery-qbmxdc');
    },
    canExportBatch() {
      return hasExportPermission('export-KSQuery-phmxdc');
    }
  },
  methods: {
    getWhere() {
      return { ...this.form };
    },
    search() {
      this.$emit('search', this.getWhere());
    },
    resetFilters() {
      this.form = defaultForm();
    }
  }
};
</script>

<style scoped>
.ks-query-detail-search {
  padding: 2px 8px 4px !important;
}

.ks-query-filter-row.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding-bottom: 2px;
}

.ks-query-filter-row >>> .el-form-item {
  flex-shrink: 0;
  margin: 0 8px 2px 0;
}

.ks-query-action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  width: 100%;
  padding-top: 4px;
  border-top: 1px solid #ebeef5;
}

.ks-query-action-row >>> .el-button {
  margin: 0;
}
</style>
