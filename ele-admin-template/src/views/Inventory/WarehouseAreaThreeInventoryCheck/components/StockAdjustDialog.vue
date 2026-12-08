<template>
  <el-dialog
    :visible.sync="visibleSync"
    :title="dialogTitle"
    :width="step === 'preview' ? '90%' : '640px'"
    top="5vh"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @open="onOpen"
    @closed="onClosed"
  >
    <el-steps :active="step === 'form' ? 0 : 1" simple class="adjust-steps">
      <el-step title="填写增减信息与备注" />
      <el-step title="预览结果并确认提交" />
    </el-steps>

    <div v-show="step === 'form'" class="adjust-form-wrap">
      <div v-if="isRowMode" class="locked-material-card">
        <div class="locked-row">
          <span class="locked-label">库房/库区</span>
          <span class="locked-value">{{ row.AREA_CODE }} - {{ row.AREA_NAME || '' }}</span>
        </div>
        <div class="locked-row">
          <span class="locked-label">计费编码</span>
          <span class="locked-value">{{ row.CHARGE_CODE }}</span>
          <span class="locked-label">当前库存</span>
          <span class="locked-value stock-now">{{ formatQty(row.STOCK_QTY) }} {{ row.UNIT || '' }}</span>
        </div>
        <div class="locked-row">
          <span class="locked-label">品种名称</span>
          <span class="locked-value">{{ row.VARIETIE_NAME || '-' }}</span>
        </div>
        <div class="locked-row">
          <span class="locked-label">规格型号</span>
          <span class="locked-value">{{ row.SPECIFICATION_OR_TYPE || '-' }}</span>
        </div>
      </div>

      <el-form
        ref="adjustForm"
        :model="form"
        :rules="rules"
        label-width="105px"
        size="small"
        @submit.native.prevent
      >
        <el-form-item v-if="!isRowMode" label="库房/库区" prop="AREA_CODE">
          <el-select
            v-model="form.AREA_CODE"
            filterable
            clearable
            placeholder="请选择有权限的库房/库区"
            :loading="areaLoading"
            class="full-width"
            @change="onAreaChange"
          >
            <el-option
              v-for="item in areaOptions"
              :key="item.VALUE"
              :label="item.LABEL || `${item.VALUE} - ${item.NAME || ''}`"
              :value="String(item.VALUE)"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="!isRowMode" label="耗材/计费编码" prop="CHARGE_CODE">
          <el-select
            v-model="form.CHARGE_CODE"
            filterable
            remote
            clearable
            reserve-keyword
            placeholder="输入计费编码、品种编码或品种名称搜索"
            :remote-method="searchMaterials"
            :loading="materialLoading"
            class="full-width"
            @focus="onMaterialSelectFocus"
          >
            <el-option
              v-for="item in materialOptions"
              :key="item.CHARGE_CODE"
              :label="`${item.CHARGE_CODE} - ${item.VARIETIE_NAME || ''}`"
              :value="item.CHARGE_CODE"
            >
              <div class="material-option">
                <span>{{ item.CHARGE_CODE }} · {{ item.VARIETIE_NAME || '-' }}</span>
                <span class="material-option__sub">
                  {{ item.SPECIFICATION_OR_TYPE || '' }} {{ item.UNIT ? `(${item.UNIT})` : '' }}
                </span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="增减数量" prop="ADJUST_QTY">
          <div class="qty-input-row">
            <el-input
              v-model.trim="form.ADJUST_QTY"
              placeholder="正数为增加（如 10），负数为扣减（如 -5）"
              clearable
            />
            <el-tag
              v-if="parsedQty !== null && parsedQty !== 0"
              size="small"
              :type="parsedQty > 0 ? 'success' : 'danger'"
              class="qty-direction-tag"
            >
              {{ parsedQty > 0 ? `增加 +${formatQty(parsedQty)}` : `扣减 ${formatQty(parsedQty)}` }}
            </el-tag>
          </div>
          <div class="field-hint">
            支持正负数，不能为 0，最多 4 位小数。
            <span v-if="isRowMode && estimatedAfterQty !== null" class="estimated-after">
              预计调整后库存：
              <strong :class="{ 'negative-stock': estimatedAfterQty < 0 }">
                {{ formatQty(estimatedAfterQty) }}
              </strong>
            </span>
          </div>
        </el-form-item>

        <el-form-item label="备注" prop="REMARK">
          <el-input
            v-model="form.REMARK"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="请人工填写本次增加或扣减库存的原因（必填）"
          />
        </el-form-item>

        <el-form-item label="批号" prop="BATCH_NO">
          <el-input v-model.trim="form.BATCH_NO" maxlength="50" clearable placeholder="可选，不填则留空" />
        </el-form-item>

        <el-form-item label="SPD科室" prop="DEPT_TWO_CODE">
          <el-select
            v-model="form.DEPT_TWO_CODE"
            filterable
            clearable
            :loading="deptLoading"
            :disabled="!form.AREA_CODE"
            placeholder="可选；留空时若库区有唯一默认科室将自动带出"
            class="full-width"
          >
            <el-option
              v-for="item in deptOptions"
              :key="item.DEPT_TWO_CODE"
              :label="`${item.DEPT_TWO_CODE} - ${item.DEPT_TWO_NAME || ''}${item.DEFAULT_FLAG === '1' ? '（默认）' : ''}`"
              :value="item.DEPT_TWO_CODE"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <StockAdjustPreview v-if="step === 'preview' && preview" :preview="preview" :table-height="260" />

    <div slot="footer" class="dialog-footer">
      <el-button size="small" :disabled="submitting" @click="visibleSync = false">取消</el-button>
      <el-button
        v-if="step === 'preview'"
        size="small"
        :disabled="submitting"
        @click="step = 'form'"
      >
        返回修改
      </el-button>
      <el-button
        v-if="step === 'form'"
        size="small"
        type="primary"
        :loading="previewing"
        @click="handlePreview"
      >
        预览结果
      </el-button>
      <el-button
        v-else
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
import { fmtQty } from '../utils';
import {
  previewStockAdjust,
  queryAccessibleWarehouseAreaOptions,
  queryAdjustAreaDeptOptions,
  queryAdjustMaterialOptions,
  submitStockAdjust
} from '@/api/Inventory/WarehouseAreaThreeInventoryCheck';

const emptyForm = () => ({
  AREA_CODE: '',
  CHARGE_CODE: '',
  ADJUST_QTY: '',
  REMARK: '',
  BATCH_NO: '',
  DEPT_TWO_CODE: ''
});

function parseDecimalText(value) {
  const text = String(value == null ? '' : value).trim();
  if (!text || !/^[+-]?\d+(\.\d{1,4})?$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

export default {
  name: 'StockAdjustDialog',
  components: { StockAdjustPreview },
  props: {
    visible: Boolean,
    row: {
      type: Object,
      default: null
    },
    defaultAreaCode: {
      type: String,
      default: ''
    }
  },
  data() {
    const validateQty = (rule, value, callback) => {
      const text = String(value == null ? '' : value).trim();
      if (!text) {
        callback(new Error('请输入增减数量'));
        return;
      }
      const n = parseDecimalText(text);
      if (n === null) {
        callback(new Error('请输入有效数字（支持正负数，最多4位小数）'));
        return;
      }
      if (n === 0) {
        callback(new Error('增减数量不能为 0'));
        return;
      }
      if (Math.abs(n) > 999999999) {
        callback(new Error('增减数量超出允许范围'));
        return;
      }
      callback();
    };
    const validateRemark = (rule, value, callback) => {
      const text = String(value == null ? '' : value).trim();
      if (!text) {
        callback(new Error('请人工填写备注'));
        return;
      }
      if (text.length > 500) {
        callback(new Error('备注不能超过 500 个字符'));
        return;
      }
      callback();
    };
    return {
      step: 'form',
      form: emptyForm(),
      areaOptions: [],
      areaLoading: false,
      materialOptions: [],
      materialLoading: false,
      deptOptions: [],
      deptLoading: false,
      previewing: false,
      submitting: false,
      preview: null,
      rules: {
        AREA_CODE: [{ required: true, message: '请选择库房/库区', trigger: 'change' }],
        CHARGE_CODE: [{ required: true, message: '请选择耗材/计费编码', trigger: 'change' }],
        ADJUST_QTY: [{ required: true, validator: validateQty, trigger: 'blur' }],
        REMARK: [{ required: true, validator: validateRemark, trigger: 'blur' }]
      }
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
    },
    isRowMode() {
      return Boolean(this.row && this.row.AREA_CODE && this.row.CHARGE_CODE);
    },
    dialogTitle() {
      const base = this.isRowMode ? '增减库存' : '新增增减库存';
      return this.step === 'preview' ? `${base} · 预览确认` : base;
    },
    parsedQty() {
      return parseDecimalText(this.form.ADJUST_QTY);
    },
    estimatedAfterQty() {
      if (!this.isRowMode || this.parsedQty === null || this.parsedQty === 0) return null;
      const current = Number(this.row?.STOCK_QTY || 0);
      if (!Number.isFinite(current)) return null;
      return Number((current + this.parsedQty).toFixed(4));
    }
  },
  methods: {
    formatQty(val) {
      return fmtQty(val);
    },
    async onOpen() {
      this.step = 'form';
      this.preview = null;
      this.form = emptyForm();
      if (this.isRowMode) {
        this.form.AREA_CODE = String(this.row.AREA_CODE || '');
        this.form.CHARGE_CODE = String(this.row.CHARGE_CODE || '');
        await this.loadAreaDeptOptions(this.form.AREA_CODE);
      } else {
        await this.loadAreaOptions();
        if (this.defaultAreaCode && this.areaOptions.some((x) => String(x.VALUE) === String(this.defaultAreaCode))) {
          this.form.AREA_CODE = String(this.defaultAreaCode);
          await this.loadAreaDeptOptions(this.form.AREA_CODE);
        }
      }
      this.$nextTick(() => this.$refs.adjustForm && this.$refs.adjustForm.clearValidate());
    },
    onClosed() {
      this.step = 'form';
      this.preview = null;
      this.form = emptyForm();
      this.deptOptions = [];
      this.materialOptions = [];
      this.previewing = false;
      this.submitting = false;
    },
    async loadAreaOptions() {
      this.areaLoading = true;
      try {
        const res = await queryAccessibleWarehouseAreaOptions('');
        this.areaOptions = res.result || [];
      } catch (e) {
        Message.error(e.message || '加载库房/库区失败');
      } finally {
        this.areaLoading = false;
      }
    },
    async onAreaChange(areaCode) {
      this.form.DEPT_TWO_CODE = '';
      this.deptOptions = [];
      if (areaCode) {
        await this.loadAreaDeptOptions(areaCode);
      }
    },
    async loadAreaDeptOptions(areaCode) {
      this.deptLoading = true;
      this.deptOptions = [];
      try {
        const res = await queryAdjustAreaDeptOptions(areaCode);
        const list = res.result || [];
        this.deptOptions = list;
        const defaults = list.filter((x) => x.DEFAULT_FLAG === '1');
        if (defaults.length === 1) {
          this.form.DEPT_TWO_CODE = defaults[0].DEPT_TWO_CODE;
        } else if (list.length === 1) {
          this.form.DEPT_TWO_CODE = list[0].DEPT_TWO_CODE;
        }
      } catch (e) {
        Message.error(e.message || '加载SPD科室失败');
      } finally {
        this.deptLoading = false;
      }
    },
    onMaterialSelectFocus() {
      if (!this.materialOptions.length) {
        this.searchMaterials('');
      }
    },
    async searchMaterials(keyword) {
      this.materialLoading = true;
      try {
        const res = await queryAdjustMaterialOptions(keyword);
        this.materialOptions = res.result || [];
      } catch (e) {
        Message.error(e.message || '检索耗材失败');
      } finally {
        this.materialLoading = false;
      }
    },
    handlePreview() {
      this.$refs.adjustForm.validate(async (valid) => {
        if (!valid) return;
        this.previewing = true;
        try {
          const payload = [
            {
              ROW_INDEX: 1,
              AREA_CODE: this.form.AREA_CODE,
              CHARGE_CODE: this.form.CHARGE_CODE,
              ADJUST_QTY: String(this.form.ADJUST_QTY).trim(),
              REMARK: String(this.form.REMARK).trim(),
              BATCH_NO: String(this.form.BATCH_NO || '').trim(),
              DEPT_TWO_CODE: String(this.form.DEPT_TWO_CODE || '').trim()
            }
          ];
          const res = await previewStockAdjust(payload);
          this.preview = res.result || null;
          this.step = 'preview';
        } catch (e) {
          Message.error(e.message || '预览失败');
        } finally {
          this.previewing = false;
        }
      });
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
        Message.success(res.msg || '库存增减提交成功');
        this.$emit('success', res.result);
        this.visibleSync = false;
      } catch (e) {
        Message.error(e.message || '提交失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.adjust-steps {
  margin-bottom: 16px;
}

.locked-material-card {
  margin-bottom: 16px;
  padding: 10px 14px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  font-size: 12px;
}

.locked-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  line-height: 22px;
}

.locked-label {
  color: #909399;
  min-width: 58px;
}

.locked-value {
  color: #303133;
  font-weight: 500;
}

.stock-now {
  color: #409eff;
  font-weight: 600;
}

.full-width {
  width: 100%;
}

.material-option {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.material-option__sub {
  color: #909399;
  font-size: 12px;
}

.qty-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.qty-direction-tag {
  flex: none;
}

.field-hint {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  line-height: 18px;
}

.estimated-after {
  margin-left: 8px;
  color: #606266;
}

.negative-stock {
  color: #c0392b;
}
</style>
