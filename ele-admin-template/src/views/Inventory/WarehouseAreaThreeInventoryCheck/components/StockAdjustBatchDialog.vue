<template>
  <el-dialog
    :visible.sync="visibleSync"
    :title="step === 'upload' ? '批量增减库存 · 上传模板' : '批量增减库存 · 预览确认'"
    :width="step === 'preview' ? '92%' : '620px'"
    top="4vh"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @open="onOpen"
    @closed="onClosed"
  >
    <el-steps :active="step === 'upload' ? 0 : 1" simple class="batch-steps">
      <el-step title="下载模板并上传Excel" />
      <el-step title="核对预览结果并提交" />
    </el-steps>

    <div v-if="step === 'upload'" v-loading="previewing" class="upload-stage">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="upload-guide"
        title="模板列：库房/库区编码、计费编码、增减数量（正数加、负数减）、备注（必填，须人工填写）、批号（可选）、SPD科室编码（可选）。"
      />
      <div class="template-bar">
        <span class="template-bar__tip">请先下载标准模板并删除示例行后填写：</span>
        <el-button
          size="mini"
          type="primary"
          plain
          icon="el-icon-download"
          :loading="downloadingTemplate"
          @click="handleDownloadTemplate"
        >
          下载批量增减模板
        </el-button>
      </div>

      <el-upload
        drag
        action=""
        accept=".xls,.xlsx"
        :auto-upload="false"
        :show-file-list="false"
        :disabled="previewing"
        :on-change="onUploadChange"
        class="batch-upload-box"
      >
        <i class="el-icon-upload" />
        <div class="el-upload__text">将填写好的 Excel 拖到此处，或 <em>点击选择文件</em></div>
        <div slot="tip" class="el-upload__tip">
          支持 .xls / .xlsx，单次最多 2000 条；上传后将自动执行整单校验并展示库存变动预览。
        </div>
      </el-upload>
    </div>

    <div v-else class="preview-stage">
      <div class="file-bar">
        <span>当前文件：<strong>{{ fileName }}</strong></span>
        <el-button size="mini" icon="el-icon-upload2" :disabled="submitting" @click="resetToUpload">
          重新选择文件
        </el-button>
      </div>
      <StockAdjustPreview v-if="preview" :preview="preview" :table-height="380" />
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button size="small" :disabled="submitting || previewing" @click="visibleSync = false">取消</el-button>
      <el-button
        v-if="step === 'preview'"
        size="small"
        :disabled="submitting"
        @click="resetToUpload"
      >
        重新上传
      </el-button>
      <el-button
        v-if="step === 'preview'"
        size="small"
        type="primary"
        :loading="submitting"
        :disabled="!preview || !preview.CAN_SUBMIT"
        @click="handleSubmit"
      >
        确认提交
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { Message } from 'element-ui';
import StockAdjustPreview from './StockAdjustPreview.vue';
import { downloadThreeStockAdjustTemplate } from '@/utils/three-stock-adjust-template';
import { previewStockAdjustUpload, submitStockAdjust } from '@/api/Inventory/WarehouseAreaThreeInventoryCheck';

export default {
  name: 'StockAdjustBatchDialog',
  components: { StockAdjustPreview },
  props: {
    visible: Boolean
  },
  data() {
    return {
      step: 'upload',
      fileName: '',
      downloadingTemplate: false,
      previewing: false,
      submitting: false,
      preview: null
    };
  },
  computed: {
    visibleSync: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      }
    }
  },
  methods: {
    onOpen() {
      this.step = 'upload';
      this.fileName = '';
      this.preview = null;
    },
    onClosed() {
      this.step = 'upload';
      this.fileName = '';
      this.preview = null;
      this.previewing = false;
      this.submitting = false;
    },
    resetToUpload() {
      this.step = 'upload';
      this.fileName = '';
      this.preview = null;
    },
    async handleDownloadTemplate() {
      if (this.downloadingTemplate) return;
      this.downloadingTemplate = true;
      try {
        await downloadThreeStockAdjustTemplate();
      } catch (e) {
        Message.error(e.message || '下载模板失败');
      } finally {
        this.downloadingTemplate = false;
      }
    },
    async onUploadChange(file) {
      const raw = file && file.raw;
      if (!raw || this.previewing) return;
      const ext = raw.name.slice(raw.name.lastIndexOf('.')).toLowerCase();
      if (ext !== '.xls' && ext !== '.xlsx') {
        Message.warning('请选择 .xls 或 .xlsx 格式的 Excel 文件');
        return;
      }
      this.previewing = true;
      this.fileName = raw.name;
      try {
        const res = await previewStockAdjustUpload(raw);
        this.preview = res.result || null;
        this.step = 'preview';
      } catch (e) {
        Message.error(e.message || '模板解析预览失败');
      } finally {
        this.previewing = false;
      }
    },
    async handleSubmit() {
      if (!this.preview || !this.preview.CAN_SUBMIT || this.submitting) return;
      this.submitting = true;
      try {
        const rows = (this.preview.ROWS || []).map((item) => ({
          ROW_INDEX: item.ROW_INDEX,
          AREA_CODE: item.AREA_CODE,
          CHARGE_CODE: item.CHARGE_CODE,
          ADJUST_QTY: String(item.ADJUST_QTY),
          REMARK: item.REMARK || '',
          BATCH_NO: item.BATCH_NO || '',
          DEPT_TWO_CODE: item.DEPT_AUTO_FILLED ? '' : item.DEPT_TWO_CODE || ''
        }));
        const res = await submitStockAdjust(rows);
        Message.success(res.msg || '批量增减库存提交成功');
        this.$emit('success', res.result);
        this.visibleSync = false;
      } catch (e) {
        Message.error(e.message || '批量提交失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.batch-steps {
  margin-bottom: 16px;
}

.upload-guide {
  margin-bottom: 12px;
}

.template-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding: 10px 12px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.template-bar__tip {
  font-size: 12px;
  color: #606266;
}

.batch-upload-box :deep(.el-upload),
.batch-upload-box :deep(.el-upload-dragger) {
  width: 100%;
}

.file-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;
}
</style>
