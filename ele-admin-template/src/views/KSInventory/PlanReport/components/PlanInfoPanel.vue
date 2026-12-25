<template>
  <section class="plan-info-panel">
    <header class="plan-panel-head">
      <span>采购计划申报信息</span>
      <span v-if="deptName" class="plan-panel-head__sub">{{ deptName }}</span>
    </header>

    <div class="plan-info-panel__body">
      <div class="plan-metrics">
        <div class="plan-metric">
          <span class="plan-metric__label">当前申报周期</span>
          <span class="plan-metric__value" :title="extendInfo.currCycleMsg">
            {{ extendInfo.currCycleMsg || '--' }}
          </span>
        </div>
        <div class="plan-metric">
          <span class="plan-metric__label">采购主计划</span>
          <span class="plan-metric__value" :title="extendInfo.mainPlan">
            {{ extendInfo.mainPlan || '--' }}
          </span>
        </div>
        <div class="plan-metric">
          <span class="plan-metric__label">采购次计划</span>
          <span class="plan-metric__value" :title="extendInfo.secPlan">
            {{ extendInfo.secPlan || '--' }}
          </span>
        </div>
      </div>

      <div class="plan-create-row">
        <div class="plan-field">
          <label>申报类型</label>
          <el-select
            v-model="reportType"
            size="mini"
            :popper-append-to-body="false"
            class="plan-field__control"
            @change="onTypeChange"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>
        <div class="plan-field">
          <label>申报月份</label>
          <el-select
            v-model="createMonth"
            size="mini"
            :popper-append-to-body="false"
            class="plan-field__control"
            placeholder="选择月份"
          >
            <el-option
              v-for="item in monthOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </div>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-date"
          class="plan-create-btn"
          :loading="creating"
          :disabled="!deptCode"
          @click="openCreateDialog"
        >
          创建计划
        </el-button>
      </div>

      <div class="plan-divider"></div>

      <div class="plan-status-grid">
        <div
          v-for="item in infoItems"
          :key="item.label"
          class="plan-status-item"
          :title="item.value"
        >
          <span class="plan-status-item__label">{{ item.label }}：</span>
          <span class="plan-status-item__value">{{ item.value || '' }}</span>
        </div>
      </div>

      <div class="plan-memo">
        <label>申报备注：</label>
        <el-input
          v-model="memo"
          type="textarea"
          :rows="3"
          resize="none"
          disabled
          placeholder="请输入备注内容"
          class="plan-memo__input"
        />
      </div>
    </div>

    <el-dialog
      title="创建采购计划"
      :visible.sync="createVisible"
      width="500px"
      top="80px"
      :append-to-body="false"
      :modal-append-to-body="false"
      :close-on-click-modal="false"
      class="plan-create-dialog"
    >
      <div class="plan-create-dialog__body">
        <div class="plan-create-dialog__title">
          当前科室【{{ deptName || '--' }}】
        </div>
        <div class="plan-create-dialog__row">
          <label>申报类型：</label><b>{{ currentTypeLabel }}</b>
        </div>
        <div class="plan-create-dialog__row">
          <label>申报月份：</label><b>{{ createMonth || '--' }}</b>
        </div>
        <div class="plan-create-dialog__row">
          <label>备注：</label>
        </div>
        <el-input
          v-model="createMemo"
          type="textarea"
          :rows="5"
          resize="none"
          placeholder="请输入备注内容"
        />
      </div>
      <template slot="footer">
        <el-button size="mini" @click="createVisible = false">取消</el-button>
        <el-button
          type="primary"
          size="mini"
          :loading="creating"
          @click="confirmCreate"
        >
          确定创建
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script>
import {
  getPurchaseOrderExtend,
  getPurchaseOrderNumberMainMsg,
  getPurchaseSetting,
  createPurchaseOrder
} from '@/api/KSInventory/PlanReport';
import {
  PLAN_TYPE_OPTIONS,
  formatDateTime,
  getCreateYear,
  planStateLabel
} from '../utils';

const fallbackMonths = () => {
  const now = new Date();
  const current = now.getMonth() + 1;
  const next = current === 12 ? 1 : current + 1;
  return [String(next), String(current)];
};

export default {
  name: 'PlanInfoPanel',
  props: {
    deptCode: { type: String, default: '' },
    deptName: { type: String, default: '' },
    order: { type: Object, default: null },
    staff: { type: String, default: '' }
  },
  data() {
    return {
      typeOptions: PLAN_TYPE_OPTIONS,
      reportType: '1',
      createMonth: '',
      normalMonths: [],
      additionalMonths: [],
      createVisible: false,
      createMemo: '',
      creating: false,
      mainInfo: {},
      extendInfo: {
        currCycleMsg: '',
        mainPlan: '',
        secPlan: ''
      },
      mainRequestSeq: 0,
      mainRequestKey: ''
    };
  },
  computed: {
    hasOrder() {
      return !!(this.order && this.order.Purchase_Order_Number);
    },
    currentTypeLabel() {
      const found = this.typeOptions.find(
        (item) => item.value === this.reportType
      );
      return found ? found.label : '';
    },
    fallbackMonthOptions() {
      return fallbackMonths();
    },
    monthOptions() {
      const list =
        this.reportType === '1' ? this.normalMonths : this.additionalMonths;
      if (list && list.length) return list;
      return this.fallbackMonthOptions;
    },
    memo() {
      return this.hasOrder ? this.mainInfo.Note_Description || '' : '';
    },
    infoItems() {
      if (!this.hasOrder) {
        return [
          { label: '申报状态', value: '无' },
          { label: '申报科室', value: this.deptName || '' },
          { label: '创建人', value: '无' },
          { label: '创建时间', value: '' },
          { label: '提交人', value: '无' },
          { label: '首次提交', value: '' },
          { label: '审批人', value: '无' },
          { label: '首次审批', value: '' },
          { label: '发送人', value: '无' },
          { label: '首次发送', value: '' }
        ];
      }
      const info = this.mainInfo;
      return [
        { label: '申报状态', value: planStateLabel(info.State) },
        { label: '申报科室', value: info.Dept_Two_Name || '' },
        { label: '创建人', value: info.Creator || '' },
        { label: '创建时间', value: formatDateTime(info.Create_Time) },
        { label: '提交人', value: info.Submitter || '' },
        { label: '首次提交', value: formatDateTime(info.Submit_Time) },
        { label: '审批人', value: info.Approve_Staff || '' },
        { label: '首次审批', value: formatDateTime(info.Approve_Time) },
        { label: '发送人', value: info.Sender || '' },
        { label: '首次发送', value: formatDateTime(info.Send_Time) }
      ];
    }
  },
  watch: {
    deptCode: {
      immediate: true,
      handler(value) {
        if (value) {
          this.loadExtend();
        } else {
          this.extendInfo = {
            currCycleMsg: '',
            mainPlan: '',
            secPlan: ''
          };
        }
      }
    },
    order: {
      immediate: true,
      deep: true,
      handler(value) {
        this.fetchMainInfo(value);
      }
    }
  },
  mounted() {
    this.loadSettings();
  },
  methods: {
    async loadExtend() {
      if (!this.deptCode) return;
      try {
        const data = await getPurchaseOrderExtend(this.deptCode);
        this.extendInfo = {
          currCycleMsg: data.CurrCycleMsg || '',
          mainPlan: data.PurchaseNormal || '',
          secPlan: data.PurchaseAdditional || ''
        };
      } catch (error) {
        // 概况不影响申报操作，失败时保留占位
        console.warn('[PlanReport] 获取采购计划概况失败', error);
      }
    },
    async loadSettings() {
      try {
        const data = await getPurchaseSetting();
        const setting = (data.result || [])[0] || {};
        this.normalMonths = this.splitMonths(setting.Curr_Normal_Months);
        this.additionalMonths = this.splitMonths(
          setting.Curr_Additional_Months
        );
      } catch (error) {
        this.normalMonths = [];
        this.additionalMonths = [];
      }
      this.resetMonthForType();
    },
    splitMonths(value) {
      if (!value) return [];
      return String(value)
        .split('-')
        .map((item) => String(item).trim())
        .filter(Boolean);
    },
    resetMonthForType() {
      const options = this.monthOptions;
      if (!options || !options.length) {
        this.createMonth = '';
        return;
      }
      // 旧页面把接口返回的月份全部选中，浏览器最终取最后一个；有配置时沿用该结果
      const apiList =
        this.reportType === '1' ? this.normalMonths : this.additionalMonths;
      this.createMonth =
        apiList && apiList.length ? options[options.length - 1] : options[0];
    },
    onTypeChange() {
      this.resetMonthForType();
    },
    async fetchMainInfo(order) {
      const number = order && order.Purchase_Order_Number;
      const key = number ? `${number}|${order.State ?? ''}` : '';
      if (!number) {
        this.mainInfo = {};
        this.mainRequestKey = '';
        return;
      }
      if (key === this.mainRequestKey && this.mainInfo.Purchase_Order_Number) {
        return;
      }
      this.mainRequestKey = key;
      const seq = ++this.mainRequestSeq;
      try {
        const data = await getPurchaseOrderNumberMainMsg(number);
        if (seq !== this.mainRequestSeq) return;
        this.mainInfo = data || {};
      } catch (error) {
        if (seq !== this.mainRequestSeq) return;
        this.mainInfo = {};
        if (this.hasOrder) {
          this.$message.error(error.message || '获取采购计划主单信息失败');
        }
      }
    },
    openCreateDialog() {
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      if (!this.createMonth) {
        this.$message.warning('请选择申报月份');
        return;
      }
      this.createMemo = '';
      this.createVisible = true;
    },
    async confirmCreate() {
      if (!this.createMonth) {
        this.$message.warning('请选择申报月份');
        return;
      }
      this.creating = true;
      try {
        const res = await createPurchaseOrder({
          deptCode: this.deptCode,
          staff: this.staff,
          type: this.reportType,
          year: getCreateYear(this.createMonth),
          month: this.createMonth,
          description: this.createMemo
        });
        this.$message.success(res.msg || '创建成功');
        this.createVisible = false;
        this.createMemo = '';
        this.$emit('created');
        this.loadExtend();
      } catch (error) {
        this.$message.error(error.message || '创建采购计划失败');
      } finally {
        this.creating = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
$border: #e6e8eb;
$head-bg: #f5f7fa;
$label: #606266;
$text: #303133;

.plan-info-panel {
  display: flex;
  flex-direction: column;
  flex: none;
  background: #fff;
  border: 1px solid $border;
  border-radius: 4px;
  overflow: visible;
  box-sizing: border-box;
}

.plan-panel-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: $text;
  background: $head-bg;
  border-bottom: 1px solid $border;
  border-radius: 4px 4px 0 0;
}

.plan-panel-head__sub {
  max-width: 55%;
  overflow: hidden;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-info-panel__body {
  padding: 7px 10px 8px;
  box-sizing: border-box;
}

.plan-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 90px), 1fr));
  gap: 6px;
  margin-bottom: 6px;
}

.plan-metric {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 4px 6px;
  background: #fafbfc;
  border: 1px solid #eef0f2;
  border-radius: 3px;
}

.plan-metric__label {
  overflow: hidden;
  font-size: 12px;
  line-height: 17px;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-metric__value {
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  line-height: 21px;
  color: #409eff;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-create-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.plan-field {
  display: flex;
  align-items: center;
  flex: 1 1 136px;
  min-width: 0;
  gap: 4px;
}

.plan-field label {
  flex: none;
  font-size: 12px;
  color: $label;
  white-space: nowrap;
}

.plan-field__control {
  width: 100%;
  min-width: 0;
}

.plan-create-btn {
  flex: none;
  padding: 6px 8px !important;
}

.plan-divider {
  height: 1px;
  margin: 3px 0 5px;
  background: #f0f2f5;
}

.plan-status-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.plan-status-item {
  display: flex;
  align-items: center;
  flex: 1 1 calc(50% - 4px);
  min-width: min(100%, 180px);
  height: 22px;
  font-size: 12px;
  line-height: 22px;
}

.plan-status-item__label {
  flex: none;
  color: #909399;
  white-space: nowrap;
}

.plan-status-item__value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: $text;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-memo {
  display: flex;
  align-items: flex-start;
  gap: 2px;
  margin-top: 3px;
}

.plan-memo label {
  flex: none;
  padding-top: 2px;
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
}

.plan-memo__input {
  flex: 1;
  min-width: 0;
}

.plan-memo :deep(.el-textarea__inner) {
  min-height: 58px !important;
  padding: 3px 6px;
  font-size: 12px;
  line-height: 17px;
  color: #606266;
  background: #fff;
}

.plan-create-dialog__body {
  padding: 0 10px;
}

.plan-create-dialog__title {
  margin-bottom: 12px;
  font-size: 13px;
  color: #909399;
}

.plan-create-dialog__row {
  padding: 4px 0;
  font-size: 13px;
  color: $text;
}

.plan-create-dialog__row label {
  color: $label;
}
</style>
