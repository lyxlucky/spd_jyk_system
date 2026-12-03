<template>
  <div class="ks-query-main-search spd-panel__body">
    <el-form
      size="mini"
      :inline="true"
      class="ele-form-search ks-query-filter-row"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="品种">
        <el-input
          v-model="form.varietie"
          clearable
          placeholder="品种编码、品种全称"
          style="width: 180px"
        />
      </el-form-item>
      <el-form-item label="分组">
        <el-input v-model="form.group" clearable placeholder="分组查询" style="width: 140px" />
      </el-form-item>
      <el-form-item label="生产企业">
        <el-input v-model="form.scqy" clearable placeholder="生产企业" style="width: 160px" />
      </el-form-item>
      <el-form-item label="库存">
        <el-select v-model="form.isContainZero" style="width: 140px">
          <el-option label="不包含0的库存" :value="false" />
          <el-option label="包含0的库存" :value="true" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-edit" @keyup.enter.native.stop @click="$emit('up-down')">上下限修改</el-button>
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-full-screen" @keyup.enter.native.stop @click="$emit('scan-inbound')">扫单入库</el-button>
      </el-form-item>
    </el-form>
    <div v-if="canExportInventory || canExportExcel" class="ks-query-action-row">
      <el-button
        v-if="canExportInventory"
        size="mini"
        icon="el-icon-download"
        :loading="exportingInventory"
        @click="$emit('export-inventory')"
      >
        导出盘点表
      </el-button>
      <el-button
        v-if="canExportExcel"
        size="mini"
        icon="el-icon-document"
        :loading="exportingExcel"
        @click="$emit('export-excel')"
      >
        导出Excel
      </el-button>
    </div>
  </div>
</template>

<script>
import { hasExportPermission } from '../utils';

const defaultForm = () => ({
  varietie: '',
  group: '',
  scqy: '',
  isContainZero: false
});

export default {
  name: 'KSQueryMainSearch',
  props: {
    exportingInventory: Boolean,
    exportingExcel: Boolean
  },
  data() {
    return {
      form: defaultForm()
    };
  },
  computed: {
    canExportInventory() {
      return hasExportPermission('export-KSQuery-pddc');
    },
    canExportExcel() {
      return hasExportPermission('export-KSQuery-kcdc');
    }
  },
  methods: {
    getWhere() {
      return { ...this.form };
    },
    search() {
      this.$emit('search', this.getWhere());
    },
    reset() {
      this.form = defaultForm();
    }
  }
};
</script>

<style scoped>
.ks-query-main-search {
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
