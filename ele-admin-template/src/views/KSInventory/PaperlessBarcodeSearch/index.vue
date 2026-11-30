<template>
  <div class="ele-body spd-page paperless-barcode-search">
    <div class="paperless-barcode-layout">
      <div class="paperless-barcode-top">
        <div class="spd-panel spd-panel--search">
          <div class="spd-panel__head">查询条件</div>
          <div class="spd-panel__body paperless-barcode-search-body">
            <el-form
              :model="queryForm"
              size="mini"
              :inline="true"
              class="ele-form-search paperless-barcode-filter-row"
              @keyup.enter.native="handleSearch"
              @submit.native.prevent
            >
              <el-form-item label="住院号">
                <el-input
                  v-model.trim="queryForm.inpatientNo"
                  placeholder="住院号"
                  clearable
                  style="width: 140px"
                />
              </el-form-item>
              <el-form-item label="住院次数">
                <el-input
                  v-model="queryForm.admissionTimes"
                  placeholder="次数"
                  clearable
                  style="width: 100px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
              </el-form-item>
            </el-form>
            <div class="paperless-barcode-action-row">
              <el-button
                type="warning"
                size="mini"
                icon="el-icon-refresh-right"
                :disabled="!selection.length"
                @click="handleBatchRegenerate"
              >批量重新生成</el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="paperless-barcode-pane__body">
        <div class="spd-panel spd-table-panel">
          <div class="spd-panel__head spd-panel__head--split">
            <span>无纸化条码列表</span>
            <span v-if="selection.length" class="spd-panel__head-meta">已选 {{ selection.length }} 条</span>
          </div>
          <div class="spd-table-panel__wrap">
            <ele-pro-table
              ref="table"
              class="data-table"
              size="mini"
              border
              stripe
              :toolbar="false"
              :header-overflow-hidden="false"
              :height="tableHeight"
              :pageSize="size"
              :pageSizes="[10, 20, 50, 100]"
              :columns="columns"
              :datasource="datasource"
              :selection.sync="selection"
              v-loading="loading"
              cache-key="PaperlessBarcodeSearchTable"
              @selection-change="onSelectionChange"
            >
              <template v-slot:fileUrl="{ row }">
                <el-link
                  :href="resolvePdfUrl(row.fileUrl)"
                  target="_blank"
                  type="primary"
                  :underline="false"
                >{{ row.fileUrl }}</el-link>
                <el-link
                  type="primary"
                  :underline="false"
                  class="paperless-barcode-open-link"
                  @click="openPdf(row.fileUrl)"
                >打开</el-link>
              </template>
              <template v-slot:action="{ row }">
                <el-link type="primary" :underline="false" @click="handleRegenerate(row)">重新生成</el-link>
              </template>
            </ele-pro-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getPaperlessInfo,
  regenerateCaseStatusReceipt
} from '@/api/KSInventory/PaperlessBarcodeSearch';
import { BACK_BASE_URL } from '@/config/setting';
import paneTableHeight from './paneTableHeight';

export default {
  name: 'PaperlessBarcodeSearch',
  mixins: [paneTableHeight],
  data() {
    return {
      queryForm: {
        inpatientNo: '',
        admissionTimes: null
      },
      columns: [
        {
          columnKey: 'selection',
          type: 'selection',
          width: 45,
          align: 'center',
          fixed: 'left'
        },
        {
          prop: 'inpatientNo',
          label: '住院号',
          minWidth: 120,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'admissionTimes',
          label: '住院次数',
          minWidth: 100,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          prop: 'fileUrl',
          label: '文件URL(PDF)',
          minWidth: 260,
          align: 'center',
          slot: 'fileUrl'
        },
        {
          prop: 'fileId',
          label: '文件ID',
          minWidth: 140,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          columnKey: 'action',
          label: '操作',
          width: 90,
          align: 'center',
          resizable: false,
          slot: 'action',
          className: 'action-col'
        }
      ],
      loading: false,
      size: 10,
      selection: []
    };
  },
  methods: {
    datasource({ page, limit }) {
      const params = {
        ...this.queryForm,
        page: page,
        size: limit
      };
      return getPaperlessInfo(params).then((res) => {
        const list = res?.data || res?.result || res?.list || [];
        const total =
          res?.total ?? res?.count ?? (Array.isArray(list) ? list.length : 0);

        const tableData = (list || []).map((item) => ({
          inpatientNo:
            item.HOSPITAL_NUMBER || item.INPATIENT_NO || item.zyh || '',
          admissionTimes:
            item.HOSPITAL_TIMES || item.ADMISSION_TIMES || item.zycs || '',
          fileUrl: item.PDF_URI || item.FILE_URL || item.url || '',
          fileId: item.DOCID || item.FILE_ID || item.id || ''
        }));

        return {
          list: tableData,
          count: Number(total) || 0
        };
      });
    },
    handleSearch() {
      this.$refs.table.reload({ where: this.queryForm, page: 1 });
    },
    handleReset() {
      this.queryForm.inpatientNo = '';
      this.queryForm.admissionTimes = null;
      this.handleSearch();
    },
    onSelectionChange(selection) {
      this.selection = selection || [];
    },
    async handleRegenerate(row) {
      const fileId = row?.fileId;
      if (!fileId) {
        this.$message.warning('文件ID为空，无法重新生成');
        return;
      }

      const loading = this.$messageLoading('重新生成中...');
      try {
        const res = await regenerateCaseStatusReceipt({
          uniqueIdentifier: fileId
        });
        this.$message.success(res?.msg || '重新生成成功');
      } catch (error) {
        this.$message.error(error?.message || '重新生成失败');
      } finally {
        loading.close();
      }
    },
    async handleBatchRegenerate() {
      if (!this.selection.length) {
        this.$message.warning('请先勾选需要重新生成的数据');
        return;
      }

      const loading = this.$messageLoading('批量重新生成中...');
      try {
        const tasks = this.selection
          .filter((item) => !!item?.fileId)
          .map((item) =>
            regenerateCaseStatusReceipt({ uniqueIdentifier: item.fileId })
          );

        if (!tasks.length) {
          this.$message.warning('所选数据文件ID为空，无法重新生成');
          return;
        }

        await Promise.all(tasks);
        this.$message.success(`批量重新生成成功，共${tasks.length}条`);
      } catch (error) {
        this.$message.error(error?.message || '批量重新生成失败');
      } finally {
        loading.close();
      }
    },
    openPdf(url) {
      const pdfUrl = this.resolvePdfUrl(url);
      if (!pdfUrl) return;
      window.open(pdfUrl, '_blank');
    },
    resolvePdfUrl(url) {
      if (!url) return '';

      const cleanUrl = String(url).trim().replace('/undefined', '');
      if (!cleanUrl) return '';

      if (!BACK_BASE_URL) {
        return cleanUrl;
      }

      const baseUrl = BACK_BASE_URL.replace(/\/$/, '');

      if (cleanUrl.indexOf(baseUrl) === 0) {
        return cleanUrl;
      }

      const joinBackBaseUrl = (path) => {
        if (!path) return baseUrl;

        const normalizedPath = String(path)
          .replace(/^\.\//, '')
          .replace(/\\/g, '/');

        return normalizedPath.charAt(0) === '/'
          ? `${baseUrl}${normalizedPath}`
          : `${baseUrl}/${normalizedPath}`;
      };

      try {
        const backBaseUrlObj = new URL(baseUrl);
        const backBasePath =
          backBaseUrlObj.pathname === '/'
            ? ''
            : backBaseUrlObj.pathname.replace(/\/$/, '');

        const parsedUrl = new URL(cleanUrl);
        let relativePath = `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;

        if (backBasePath && relativePath.indexOf(`${backBasePath}/`) === 0) {
          relativePath = relativePath.slice(backBasePath.length);
        } else if (backBasePath && relativePath === backBasePath) {
          relativePath = '/';
        }

        return joinBackBaseUrl(relativePath);
      } catch (error) {
        return joinBackBaseUrl(cleanUrl);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
$line: #e6e8eb;
$head-bg: #f5f7fa;
$title: #303133;
$muted: #606266;

.paperless-barcode-search {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0 !important;
  gap: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  overflow: hidden;
  box-sizing: border-box;
  background: #fff;
  color: $title;
}

.paperless-barcode-layout {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  border: 1px solid $line;
}

.paperless-barcode-top {
  flex: none;
  min-width: 0;
}

.paperless-barcode-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.paperless-barcode-search >>> .spd-panel {
  border: none;
  border-radius: 0;
  background: transparent;
}

.paperless-barcode-search >>> .spd-panel--search {
  border-bottom: 1px solid $line;
}

.paperless-barcode-search >>> .spd-panel__head {
  padding: 4px 10px;
  background: $head-bg;
  border-bottom: 1px solid $line;
}

.paperless-barcode-search >>> .spd-panel__body {
  padding: 4px 8px 2px;
}

.paperless-barcode-search-body {
  padding: 2px 8px 4px !important;
}

.paperless-barcode-filter-row.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding-bottom: 2px;
  border-bottom: 1px solid #ebeef5;
}

.paperless-barcode-filter-row >>> .el-form-item {
  flex-shrink: 0;
  margin: 0 8px 2px 0;
}

.paperless-barcode-action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  width: 100%;
  padding-top: 4px;
}

.paperless-barcode-action-row >>> .el-button {
  margin: 0;
}

.paperless-barcode-pane__body > .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.paperless-barcode-search >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.paperless-barcode-search >>> .ele-pro-table {
  height: 100%;
}

.paperless-barcode-search >>> .el-button--mini {
  padding: 5px 8px;
}

.paperless-barcode-search >>> .el-table th.el-table__cell,
.paperless-barcode-search >>> .el-table td.el-table__cell {
  padding: 1px 0;
}

.paperless-barcode-search >>> .el-table th .cell,
.paperless-barcode-search >>> .el-table td .cell {
  line-height: 18px;
  padding-left: 6px;
  padding-right: 6px;
  white-space: nowrap;
}

.paperless-barcode-search >>> .el-table th {
  background: #fafbfc;
  color: $muted;
  font-weight: 600;
}

.paperless-barcode-search >>> .ele-pro-table .el-pagination {
  margin: 0;
  padding: 0 4px;
  font-size: 11px;
  font-weight: normal;
  line-height: 18px;
  white-space: nowrap;
  height: 18px;
  min-height: 18px;
  overflow: hidden;
}

.paperless-barcode-search >>> .ele-pro-table .el-pagination > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  vertical-align: middle;
}

.paperless-barcode-search >>> .el-pagination button,
.paperless-barcode-search >>> .el-pagination span:not([class*='suffix']),
.paperless-barcode-search >>> .el-pagination .el-pager li {
  height: 18px;
  min-width: 18px;
  line-height: 18px;
  font-size: 11px;
}

.paperless-barcode-search >>> .el-pagination .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.paperless-barcode-search >>> .el-pagination .el-select .el-input {
  width: 78px;
  margin: 0 2px;
}

.paperless-barcode-search >>> .el-pagination .el-select .el-input__inner {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
}

.paperless-barcode-search >>> .el-pagination .el-pagination__sizes,
.paperless-barcode-search >>> .el-pagination .el-pagination__jump {
  margin: 0 2px;
  height: 18px;
  line-height: 18px;
}

.paperless-barcode-search >>> .ele-pro-table .el-table,
.paperless-barcode-search >>> .data-table .el-table {
  width: 100% !important;
  min-width: 100%;
}

.paperless-barcode-open-link {
  margin-left: 8px;
}

.paperless-barcode-search >>> .action-col .cell {
  line-height: 23px;
  padding-top: 0;
  padding-bottom: 0;
}
</style>
