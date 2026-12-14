<!-- 搜索表单：筛选一行 + 功能按钮一行 -->
<template>
  <div class="spd-panel__body ks-dept-plan-detail-search">
    <el-form
      size="mini"
      :inline="true"
      class="ele-form-search ks-dept-plan-detail-filter-row"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="品种筛选">
        <el-select
          v-model="where.varietyFilter"
          style="width: 180px"
          :popper-append-to-body="true"
          popper-class="ks-dept-plan-popper"
          @change="search"
        >
          <el-option label="显示所有申领品种" value="-1" />
          <el-option label="仅显示实际申领为空品种" value="0" />
          <el-option label="仅显示实际申领非空品种" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="平均用量时间段" label-width="120px">
        <el-date-picker
          v-model="where.dateFrom"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="开始日期"
          style="width: 140px"
          :append-to-body="true"
          popper-class="ks-dept-plan-popper"
        />
      </el-form-item>
      <el-form-item label="至">
        <el-date-picker
          v-model="where.dateTo"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="结束日期"
          style="width: 140px"
          :append-to-body="true"
          popper-class="ks-dept-plan-popper"
        />
      </el-form-item>
      <el-form-item label="品种" class="ks-dept-plan-product-filter">
        <div class="ks-dept-plan-product-controls">
          <el-input
            style="width: 270px"
            v-model="where.SerachName"
            placeholder="品名/常用名/编码/型号规格/生产企业搜索"
            clearable
          />
          <el-button type="primary" icon="el-icon-search" @click="search" title="按条件查询明细">
            查询
          </el-button>
          <el-button icon="el-icon-refresh" @click="reset" title="清空筛选条件">重置</el-button>
        </div>
      </el-form-item>
    </el-form>
    <div class="ks-dept-plan-detail-action-row">
      <el-tooltip :content="tipEditPlanDetail" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-dropdown
            :disabled="!canEditPlanDetail"
            placement="bottom-start"
            trigger="click"
            @command="onAddCommand"
          >
            <el-button type="success" size="mini" icon="el-icon-plus" :disabled="!canEditPlanDetail">
              新增<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown" :append-to-body="true" class="ks-dept-plan-dropdown-menu">
              <el-dropdown-item
                command="custom"
                :disabled="!canEditPlanDetail"
                :title="tipCustomAdd"
                icon="el-icon-plus"
              >
                自定义新增
              </el-dropdown-item>
              <el-dropdown-item
                command="common"
                :disabled="!canEditPlanDetail"
                :title="tipCommonTemp"
                icon="el-icon-document-copy"
              >
                引用常规模板
              </el-dropdown-item>
              <el-dropdown-item
                command="applyTemp"
                :disabled="!canEditPlanDetail"
                :title="tipApplyTemp"
                icon="el-icon-upload"
              >
                引入模板
              </el-dropdown-item>
              <el-dropdown-item
                command="history"
                :disabled="!canEditPlanDetail"
                :title="tipHistoryCycle"
                icon="el-icon-time"
              >
                按历史周期申领
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </span>
      </el-tooltip>
      <el-tooltip :content="tipKeepDraft" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-button
            type="success"
            size="mini"
            icon="el-icon-s-check"
            @click="KeeptApplyDate"
            :disabled="!canEditPlanDetail"
          >
            暂存申领单
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip :content="tipSaveAndSubmit" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-button
            type="success"
            size="mini"
            icon="el-icon-finished"
            @click="addPutInListDeta2"
            :disabled="!canSaveAndSubmit"
          >
            保存并提交
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip
        v-if="$hasPermission('ApplyPlan_审核')"
        :content="tipAudit"
        placement="top"
        :open-delay="300"
      >
        <span class="btn-tip-wrap">
          <el-button
            type="success"
            size="mini"
            icon="el-icon-s-order"
            @click="subToExamine"
            :disabled="!IsPutInListDeta"
          >
            审核申领单
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip
        v-if="$hasPermission('ApplyPlan_审批')"
        :content="tipApprove"
        placement="top"
        :open-delay="300"
      >
        <span class="btn-tip-wrap">
          <el-button
            type="success"
            size="mini"
            icon="el-icon-s-cooperation"
            @click="Approval"
            :disabled="!IsToExamine"
          >
            审批申领单
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip content="查看当前申领单的操作与流转详情" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-button type="primary" size="mini" icon="el-icon-view" @click="openApplyOperateTip">
            查看订单详情
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip :content="tipMergeOrder" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-connection"
            :disabled="!KSDepartmentalPlanDataSearch?.PlanNum"
            @click="mergeOrderVisible = true"
          >
            合并订单
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip content="查看中标/在用/科室目录" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-dropdown placement="bottom-start">
            <el-button type="primary" size="mini" icon="el-icon-s-unfold">
              目录<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown" :append-to-body="true" class="ks-dept-plan-dropdown-menu">
              <el-dropdown-item>
                <el-button
                  type="text"
                  v-permission="'zhongbiaomulu'"
                  @click="BidListShowEdit = true"
                >
                  中标目录
                </el-button>
              </el-dropdown-item>
              <el-dropdown-item>
                <el-button
                  type="text"
                  v-permission="'zaiyongmulu'"
                  @click="VarietyDataLzhLookShow = true"
                >
                  在用目录
                </el-button>
              </el-dropdown-item>
              <el-dropdown-item>
                <el-button
                  type="text"
                  v-permission="'keshimulu'"
                  @click="DpetOneAuthWithDeptShow = true"
                >
                  科室目录
                </el-button>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </span>
      </el-tooltip>
      <el-tooltip
        v-if="$hasPermission('shenlinzhiyin')"
        content="下载申领操作指引"
        placement="top"
        :open-delay="300"
      >
        <span class="btn-tip-wrap">
          <el-button type="primary" size="mini" icon="el-icon-question" @click="DownloadGuide">
            申领指引
          </el-button>
        </span>
      </el-tooltip>
      <el-dropdown trigger="click" placement="bottom-start">
        <el-button type="primary" size="mini">
          导入/导出<i class="el-icon-arrow-down el-icon--right"></i>
        </el-button>
        <el-dropdown-menu slot="dropdown" :append-to-body="true" class="ks-dept-plan-dropdown-menu">
          <el-dropdown-item icon="el-icon-upload" @click.native="openImportDialog">
            导入模板
          </el-dropdown-item>
          <el-dropdown-item v-if="canExportDetail" icon="el-icon-download" @click.native="exportData">
            导出
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <el-tooltip :content="tipBindBudget" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-s-grid"
            @click="handleBindBudget"
            :disabled="!selection || selection.length === 0"
          >
            绑定费用项
          </el-button>
        </span>
      </el-tooltip>
      <el-tooltip :content="tipDeleteDetail" placement="top" :open-delay="300">
        <span class="btn-tip-wrap">
          <el-popconfirm
            class="ele-action"
            title="确定删除所选明细？"
            @confirm="removeBatch()"
          >
            <el-button
              slot="reference"
              type="danger"
              size="mini"
              icon="el-icon-delete"
              :disabled="!canEditPlanDetail"
            >
              删除
            </el-button>
          </el-popconfirm>
        </span>
      </el-tooltip>
    </div>

    <el-dialog
      title="导入模板品种"
      :visible.sync="dialogTableVisible2"
      width="30%"
      append-to-body
      @closed="onImportDialogClosed"
    >
      <div style="width: 100%; text-align: center">
        <form ref="importPlanForm" action="" id="DeptPlanImportFormYZ">
          <input
            type="hidden"
            name="PlanNum"
            :value="currentPlanNum"
          />
          <input
            type="hidden"
            name="Token"
            :value="Token"
          />
          <div class="layui-form-item">
            <label style="width: 170px">选择文件:</label>
            <input
              ref="importFileInput"
              size="mini"
              style="
                height: 30px;
                width: 200px;
                display: inline;
                margin-left: 5px;
              "
              name="FILE"
              type="file"
              accept=".xlsx,.xls"
              required="required"
              autocomplete="off"
            />
          </div>
        </form>
        <el-button type="primary" size="mini" @click="importFile">确定</el-button>
      </div>
    </el-dialog>

    <!-- 带系数选择的自定义新增弹窗 -->
    <IntroduceUserDefinedTempCoef
      :key="(KSDepartmentalPlanDataSearch && KSDepartmentalPlanDataSearch.PlanNum) || 'YZIntroduceUserDefinedTempCoef'"
      :visible.sync="showEdit"
      :IntroduceUserDefinedTempSearch="KSDepartmentalPlanDataSearch"
    />
    <IntroduceDefinedTemp :visible.sync="showEdit2" />
    <BidVarInfoDept :visible.sync="BidListShowEdit" />
    <ApplyOperateTip
      :visible.sync="ApplyOperateTipShow"
      :plan-number="(KSDepartmentalPlanDataSearch && KSDepartmentalPlanDataSearch.PlanNum) || ''"
    />
    <VarietyDataLzhLook
      :visible.sync="VarietyDataLzhLookShow"
      :plan-number="KSDepartmentalPlanDataSearch?.PlanNum || ''"
      :catalog-pending="true"
    />
    <DpetOneAuthWithDept :visible.sync="DpetOneAuthWithDeptShow" />
    <HistoryCycleConsumeDialog
      :visible.sync="HistoryCycleConsumeShow"
      :plan-data="KSDepartmentalPlanDataSearch"
      @done="historyCycleConsumeDone"
    />
    <el-dialog
      class="ks-dept-plan-front-dialog"
      title="引入模板"
      :visible.sync="ApplyTempPage"
      width="96%"
      top="2vh"
      :close-on-click-modal="false"
      append-to-body
      destroy-on-close
      custom-class="ks-dept-plan-apply-temp-dialog"
      @opened="liftFrontDialog"
    >
      <!-- ApplyTempCoef 已改成整页高度布局，弹窗必须给死高度，否则表格高度算成 0 -->
      <ApplyTempCoef
        v-if="ApplyTempPage"
        :IntroduceUserDefinedTempSearch="KSDepartmentalPlanDataSearch"
        @ApplyTempPageChange="ApplyTempPageChange"
      />
    </el-dialog>

    <el-dialog
      title="提示"
      :visible.sync="centerDialogVisible"
      width="30%"
      center
      append-to-body
    >
      <span>存在申领数量为0的明细</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="mini" @click="deleteZeroDelAndCommit">
          剔除并提交
        </el-button>
        <el-button size="mini" @click="centerDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <ExpiredCertificateDialog
      :visible="expiredCertificateDialogVisible"
      :expiredList="expiredCertificateList"
      @confirm="confirmSubmitWithExpiredCertificates"
      @cancel="handleExpiredCertificateCancel"
    />

    <ContractExpireDialog
      :visible="contractExpireDialogVisible"
      :expiredList="contractExpireList"
      :warnDays="contractExpireWarnDays"
      @confirm="confirmSubmitWithContractExpire"
      @cancel="handleContractExpireCancel"
    />

    <MergeApplyPlanOrderDialog
      :visible.sync="mergeOrderVisible"
      :main-order="KSDepartmentalPlanDataSearch?.PlanNum || ''"
      @done="onMergeDone"
    />

    <el-dialog
      class="ks-dept-plan-front-dialog"
      title="绑定费用项"
      :visible.sync="bindBudgetDialogVisible"
      width="80%"
      :close-on-click-modal="false"
      append-to-body
      top="5vh"
      @opened="liftFrontDialog"
    >
      <ele-pro-table
        ref="budgetTable"
        size="mini"
        border
        stripe
        :toolkit="['columns', 'fullscreen']"
        :header-overflow-hidden="false"
        :columns="budgetColumns"
        :datasource="budgetDatasource"
        :selection.sync="budgetSelection"
        height="400px"
        full-height="calc(100vh - 100px)"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="20"
        :highlight-current-row="true"
        cache-key="YZKSDepartmentalPlanBudgetTable"
        @selection-change="handleBudgetSelectionChange"
      />
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" @click="bindBudgetDialogVisible = false">取 消</el-button>
        <el-button type="primary" size="mini" @click="confirmBindBudget">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.ks-dept-plan-detail-search {
  padding: 2px 8px 4px !important;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

/* 第 1 行：筛选查询 */
.ks-dept-plan-detail-filter-row.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding-bottom: 2px;
  border-bottom: 1px solid #ebeef5;
}

.ks-dept-plan-detail-filter-row :deep(.el-form-item) {
  flex-shrink: 0;
  margin: 0 8px 2px 0;
}

.ks-dept-plan-detail-filter-row .ks-dept-plan-product-filter ::v-deep .el-form-item__content {
  max-width: none;
}

.ks-dept-plan-product-controls {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  vertical-align: middle;
}

.ks-dept-plan-product-controls .el-button {
  margin: 0;
}

/* 第 2 行：功能按钮，放不下继续换行 */
.ks-dept-plan-detail-action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  width: 100%;
  padding-top: 4px;
}

.ks-dept-plan-detail-action-row :deep(.el-button) {
  margin: 0;
}

/* 包裹禁用按钮，使 el-tooltip 仍可悬停提示 */
.btn-tip-wrap {
  display: inline-flex;
  flex-shrink: 0;
  vertical-align: middle;
}

.btn-tip-wrap :deep(.el-button.is-disabled),
.btn-tip-wrap :deep(.el-dropdown.is-disabled) {
  pointer-events: none;
}
</style>

<!-- 下拉/日期/引入模板弹窗都 append-to-body，scoped 盖不到，用全局样式 -->
<style>
.ks-dept-plan-dropdown-menu.el-dropdown-menu,
.ks-dept-plan-popper {
  z-index: 5000 !important;
}

/* 引入模板：给整页布局的 ApplyTempCoef 一个可用高度，否则上下表塌成一条 */
.ks-dept-plan-apply-temp-dialog {
  margin-bottom: 0 !important;
}

.ks-dept-plan-apply-temp-dialog .el-dialog__body {
  padding: 0;
  height: calc(96vh - 54px);
  max-height: calc(96vh - 54px);
  overflow: hidden;
  box-sizing: border-box;
}

.ks-dept-plan-apply-temp-dialog .apply-temp-page {
  height: 100%;
  min-height: 0;
}
</style>

<script>
import { HOME_HP, BACK_BASE_URL, TOKEN_STORE_NAME } from '@/config/setting';
import { reloadPageTab } from '@/utils/page-tab-util';
import {
  DeletePlanDeta,
  PutInListDeta,
  ToExamine,
  KeeptListDeta,
  isHaveZeroDel,
  checkHasPendingOrder,
  deleteZeroDel,
  ImportTempExcel,
  ApplyPlanUpdateRemarks,
  serachCommonDeta
} from '@/api/KSInventory/KSDepartmentalPlan';
import {
  hasExportPermission,
  isSzsePlanTwoStepReview,
  CONTRACT_EXPIRE_DAYS_CONFIG_KEY,
  parseContractExpireDays,
  collectContractExpireWarnLines
} from '@/views/KSInventory/KSDepartmentalPlan/utils';
import { getConfig } from '@/api/layout';
import { getBudgets, bindBudget } from '@/api/pekingApplication';
import IntroduceUserDefinedTempCoef from './IntroduceUserDefinedTempCoef.vue';
import BidVarInfoDept from '@/views/KSInventory/ReferenceComponent/BidVarInfoDept/index.vue';
import ApplyOperateTip from '@/views/KSInventory/ReferenceComponent/ApplyOperateTip/index.vue';
import VarietyDataLzhLook from '@/views/KSInventory/ReferenceComponent/VarietyDataLzhLook/index.vue';
import DpetOneAuthWithDept from '@/views/KSInventory/ReferenceComponent/DpetOneAuthWithDept/index.vue';
import ApplyTempCoef from './ApplyTempCoef.vue';
import IntroduceDefinedTemp from '@/views/KSInventory/KSDepartmentalPlan/components/aaaaccc.vue';
import ExpiredCertificateDialog from '@/views/KSInventory/KSDepartmentalPlan/components/ExpiredCertificateDialog.vue';
import ContractExpireDialog from '@/views/KSInventory/KSDepartmentalPlan/components/ContractExpireDialog.vue';
import HistoryCycleConsumeDialog from '@/views/KSInventory/KSDepartmentalPlan/components/HistoryCycleConsumeDialog.vue';
import MergeApplyPlanOrderDialog from '@/views/KSInventory/KSDepartmentalPlan/components/MergeApplyPlanOrderDialog.vue';
import liftFrontDialog from '@/views/KSInventory/KSDepartmentalPlan/liftFrontDialog';

const defaultWhere = () => ({
  PlanNum: '',
  is_second_app: '',
  SerachName: '',
  dateFrom: '',
  dateTo: '',
  varietyFilter: '-1'
});

export default {
  mixins: [liftFrontDialog],
  props: ['KSDepartmentalPlanDataSearch', 'selection', 'datasourceList'],
  components: {
    IntroduceUserDefinedTempCoef,
    IntroduceDefinedTemp,
    ApplyTempCoef,
    BidVarInfoDept,
    ApplyOperateTip,
    VarietyDataLzhLook,
    DpetOneAuthWithDept,
    ExpiredCertificateDialog,
    ContractExpireDialog,
    HistoryCycleConsumeDialog,
    MergeApplyPlanOrderDialog
  },
  data() {
    return {
      where: defaultWhere(),
      showEdit: false,
      showEdit2: false,
      ApplyTempPage: false,
      centerDialogVisible: false,
      BidListShowEdit: false,
      ApplyOperateTipShow: false,
      VarietyDataLzhLookShow: false,
      DpetOneAuthWithDeptShow: false,
      HistoryCycleConsumeShow: false,
      HidesubToExamine: false,
      visibleLine: 'none',
      PlanNum: '',
      dialogTableVisible2: false,
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      expiredCertificateDialogVisible: false,
      expiredCertificateList: [],
      contractExpireDialogVisible: false,
      contractExpireList: [],
      contractExpireWarnDays: 0,
      contractExpireConfigLoaded: false,
      checkingContractExpire: false,
      bindBudgetDialogVisible: false,
      mergeOrderVisible: false,
      budgetItemList: [],
      budgetSelection: [],
      budgetColumns: [
        {
          columnKey: 'selection',
          type: 'selection',
          width: 45,
          align: 'center',
          fixed: 'left'
        },
        {
          label: '序号',
          columnKey: 'index',
          type: 'index',
          width: 45,
          align: 'center',
          showOverflowTooltip: true,
          fixed: 'left'
        },
        {
          prop: 'ITEM_ID',
          label: '费用项编码',
          align: 'center',
          showOverflowTooltip: true,
          width: 180
        },
        {
          prop: 'ITEM_COMMENT',
          label: '费用项名称',
          align: 'center',
          showOverflowTooltip: true
        }
      ]
    };
  },
  computed: {
    styleResponsive() {
      return this.$store.state.theme.styleResponsive;
    },
    planState() {
      const row = this.KSDepartmentalPlanDataSearch;
      if (!row || row.PlanNum == null || row.PlanNum === '') {
        return null;
      }
      return String(row.State);
    },
    canEditPlanDetail() {
      return this.planState === '0' || this.planState === '1';
    },
    canSaveAndSubmit() {
      return this.planState === '0';
    },
    IsDisabled() {
      return this.canEditPlanDetail;
    },
    IsDisabledIsNot() {
      return false;
    },
    IsDisabledByDel() {
      return this.canEditPlanDetail;
    },
    IsPutInListDeta() {
      return this.planState === '1';
    },
    IsToExamine() {
      return this.planState === '5';
    },
    planStateLabel() {
      if (this.planState == null) {
        return '未选择申领单';
      }
      const map = {
        '0': '新增',
        '1': '已提交',
        '2': '配送中',
        '4': '已收全',
        '5': '已审核',
        '6': '已审批',
        '10': '强制结束',
        '-6': '未审批'
      };
      return map[this.planState] || `状态 ${this.planState}`;
    },
    tipEditUnavailable() {
      if (this.planState == null) {
        return '请先在上方列表选择一条申领单';
      }
      return '仅「新增」或「已提交」时可操作';
    },
    tipEditPlanDetail() {
      if (!this.canEditPlanDetail) {
        return this.tipEditUnavailable;
      }
      return '可自定义新增、引用模板或按历史周期添加明细（新增/已提交）';
    },
    tipCustomAdd() {
      return this.canEditPlanDetail
        ? '手动选择品种添加到当前申领单'
        : this.tipEditUnavailable;
    },
    tipCommonTemp() {
      return this.canEditPlanDetail
        ? '按本科室常规模板批量引入明细'
        : this.tipEditUnavailable;
    },
    tipApplyTemp() {
      return this.canEditPlanDetail
        ? '从其他申领模板引入明细'
        : this.tipEditUnavailable;
    },
    tipHistoryCycle() {
      return this.canEditPlanDetail
        ? '按历史消耗周期生成申领明细'
        : this.tipEditUnavailable;
    },
    tipKeepDraft() {
      if (!this.canEditPlanDetail) {
        return this.tipEditUnavailable;
      }
      return '暂存当前明细数量与内容（不提交）';
    },
    tipSaveAndSubmit() {
      if (this.planState == null) {
        return '请先在上方列表选择一条申领单';
      }
      if (this.canSaveAndSubmit) {
        return '保存明细并将申领单提交审核';
      }
      if (this.planState === '1') {
        return '当前已提交，无法再次提交；可暂存修改后等待审核';
      }
      return '仅「新增」时可保存并提交';
    },
    /** 市二院区且该单所属科室开启了科室计划审核审批（需两步审批） */
    isTwoStepReviewPlan() {
      return isSzsePlanTwoStepReview(
        this.KSDepartmentalPlanDataSearch,
        this.HOME_HP
      );
    },
    tipAudit() {
      if (this.planState == null) {
        return '请先在上方列表选择一条申领单';
      }
      if (this.IsPutInListDeta) {
        return this.isTwoStepReviewPlan
          ? '审核已提交的申领单（当前科室已开启两步审批，审核后需再审批）'
          : '审核已提交的申领单';
      }
      return '仅「已提交」时可审核';
    },
    tipApprove() {
      if (this.planState == null) {
        return '请先在上方列表选择一条申领单';
      }
      if (this.IsToExamine) {
        return this.isTwoStepReviewPlan
          ? '对已审核的申领单进行最终审批（两步审批第二步）'
          : '对已审核的申领单进行审批';
      }
      return '仅「已审核」时可审批';
    },
    tipDeleteDetail() {
      if (!this.canEditPlanDetail) {
        return this.tipEditUnavailable;
      }
      return '删除勾选的申领明细（新增/已提交）';
    },
    tipMergeOrder() {
      if (!this.KSDepartmentalPlanDataSearch?.PlanNum) {
        return '请先在上方列表选择一条申领单';
      }
      return '将其他已提交订单合并到当前申领单';
    },
    tipBindBudget() {
      if (!this.selection || this.selection.length === 0) {
        return '请先勾选需要绑定费用项的明细行';
      }
      return '为勾选明细绑定预算费用项';
    },
    ENV() {
      return process.env.NODE_ENV;
    },
    HOME_HP() {
      return HOME_HP;
    },
    canExportDetail() {
      return hasExportPermission('export-ApplyPlan-slddc');
    },
    currentPlanNum() {
      return (
        this.PlanNum ||
        this.KSDepartmentalPlanDataSearch?.PlanNum ||
        ''
      ).toString();
    }
  },
  watch: {
    showEdit() {
      if (this.showEdit == false) {
        this.$emit('showEditReoad', false);
      }
    },
    KSDepartmentalPlanDataSearch: {
      immediate: true,
      handler(val) {
        this.PlanNum = val && val.PlanNum ? val.PlanNum : '';
      }
    }
  },
  methods: {
    openApplyOperateTip() {
      const planNum =
        this.KSDepartmentalPlanDataSearch &&
        this.KSDepartmentalPlanDataSearch.PlanNum;
      if (!planNum) {
        this.$message.warning('请先在上方列表选择一条申领单');
        return;
      }
      this.ApplyOperateTipShow = true;
    },
    Approval() {
      this.$emit('Approval', this.where);
    },
    search() {
      this.$emit('search', this.where);
    },
    reset() {
      this.where = defaultWhere();
      this.search();
    },
    removeBatch() {
      const loading = this.$messageLoading('删除中..');
      let ID = '';
      this.selection.forEach((item) => {
        ID += item.ID + ',';
      });
      DeletePlanDeta({ ID })
        .then((res) => {
          loading.close();
          this.search();
          this.$emit('search', {
            PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
          });
          this.$message.success(res.msg);
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    /* 新增下拉：用 command 关闭菜单后再开弹窗，避免嵌在表格内的弹层被固定列盖住 */
    onAddCommand(cmd) {
      const actions = {
        custom: () => this.openIntroduceUserDefinedTemp(),
        common: () => this.introduceCommonTemp(),
        applyTemp: () => this.showApplyTemp(),
        history: () => this.openHistoryCycleConsume()
      };
      this.$nextTick(() => actions[cmd] && actions[cmd]());
    },
    openIntroduceUserDefinedTemp() {
      this.showEdit = true;
    },
    showApplyTemp() {
      if (!this.KSDepartmentalPlanDataSearch?.PlanNum) {
        this.$message.warning('请先选择申领单');
        return;
      }
      this.ApplyTempPage = true;
    },
    introduceCommonTemp() {
      if (!this.KSDepartmentalPlanDataSearch?.PlanNum) {
        this.$message.warning('请先选择申领单');
        return;
      }
      const loading = this.$messageLoading('引用中...');
      serachCommonDeta(this.KSDepartmentalPlanDataSearch.PlanNum)
        .then((res) => {
          loading.close();
          this.$message.success(res.msg || '引用成功');
          this.$emit('search', {
            PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
          });
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err.message || '引用失败');
        });
    },
    onMergeDone() {
      this.$emit('ClickReload', true);
      this.$emit('search', {
        PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
      });
    },
    openHistoryCycleConsume() {
      if (
        !this.KSDepartmentalPlanDataSearch ||
        !this.KSDepartmentalPlanDataSearch.PlanNum
      ) {
        this.$message.warning('请先选择申领单');
        return;
      }
      this.HistoryCycleConsumeShow = true;
    },
    historyCycleConsumeDone() {
      this.$emit('search', {
        PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
      });
    },
    openIntroduceOtherTemp() {
      this.showEdit2 = true;
    },
    addPutInListDeta() {
      if (
        this.KSDepartmentalPlanDataSearch.PlanNum == null ||
        this.KSDepartmentalPlanDataSearch.PlanNum == undefined ||
        this.KSDepartmentalPlanDataSearch.PlanNum.length == 0
      ) {
        this.$message.warning('请选择需提交的申领单');
        return;
      }
      if (this.datasourceList.length == 0) {
        this.$message.warning('请添加品种');
        return;
      }
      const loading = this.$messageLoading('保存中..');
      PutInListDeta({ PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum })
        .then(() => {
          loading.close();
          this.$message.success('提交成功');
          reloadPageTab();
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    async loadContractExpireWarnDays() {
      const res = await getConfig(CONTRACT_EXPIRE_DAYS_CONFIG_KEY);
      this.contractExpireWarnDays = parseContractExpireDays(res?.data?.data);
      this.contractExpireConfigLoaded = true;
      return this.contractExpireWarnDays;
    },
    async addPutInListDeta2() {
      if (this.checkingContractExpire) return;
      this.checkingContractExpire = true;
      try {
        const warnDays = this.contractExpireConfigLoaded
          ? this.contractExpireWarnDays
          : await this.loadContractExpireWarnDays();
        if (warnDays > 0) {
          const expiredItems = collectContractExpireWarnLines(
            this.datasourceList,
            warnDays
          );
          if (expiredItems.length > 0) {
            this.contractExpireList = expiredItems;
            this.contractExpireDialogVisible = true;
            return;
          }
        }
      } catch (err) {
        this.$message.error(
          (err && err.message) || '获取合同近效期配置失败，请重试'
        );
        return;
      } finally {
        this.checkingContractExpire = false;
      }
      this.continuePutInListDeta2();
    },
    confirmSubmitWithContractExpire() {
      if ((this.contractExpireList || []).some((item) => item && item.expired)) {
        this.$message.error('存在合同已过期品种，不能提交');
        return;
      }
      this.contractExpireDialogVisible = false;
      this.continuePutInListDeta2();
    },
    handleContractExpireCancel() {
      const hasExpired = (this.contractExpireList || []).some(
        (item) => item && item.expired
      );
      this.contractExpireDialogVisible = false;
      this.$message.info(
        hasExpired ? '存在合同已过期品种，请先处理后再提交' : '已取消提交'
      );
    },
    continuePutInListDeta2() {
      if (HOME_HP == 'bdrm') {
        if (this.isResearchOrder()) {
          if (!this.hasBudgetBinding()) {
            this.$message.warning(
              '科研订单必须绑定费用项目才能提交，请先绑定费用项目'
            );
            return;
          }
        }
        const expiredItems = this.checkExpiredCertificates();
        if (expiredItems.length > 0) {
          this.expiredCertificateList = expiredItems;
          this.expiredCertificateDialogVisible = true;
          return;
        }
      }
      this.executeSubmitLogic();
    },
    isResearchOrder() {
      return (
        this.KSDepartmentalPlanDataSearch &&
        this.KSDepartmentalPlanDataSearch.SCIENTIFIC_ID
      );
    },
    hasBudgetBinding() {
      if (!this.datasourceList || this.datasourceList.length === 0) {
        return false;
      }
      return this.datasourceList.every((item) => {
        return item.ITEM_NAME && item.ITEM_NAME.trim() !== '';
      });
    },
    checkExpiredCertificates() {
      const expiredItems = [];
      const currentDate = new Date();
      this.datasourceList.forEach((element) => {
        const expiredTypes = [];
        if (element.REGISTRATION_VALID_DATE) {
          const expiry = new Date(element.REGISTRATION_VALID_DATE);
          if (expiry <= currentDate) {
            expiredTypes.push('注册证');
          }
        }
        if (element.AUTH_VALID) {
          const expiry = new Date(element.AUTH_VALID);
          if (expiry <= currentDate) {
            expiredTypes.push('品种授权');
          }
        }
        if (expiredTypes.length > 0) {
          expiredItems.push({
            VarName: element.VarName,
            VarID: element.VarCode,
            GG: element.GG,
            Manufacturing: element.Manufacturing,
            expiredType: expiredTypes.join('、'),
            expiredDate: this.getEarliestExpiredDate(element),
            RegistrationCertificateExpiry: element.REGISTRATION_VALID_DATE,
            VarietyAuthorizationExpiry: element.AUTH_VALID
          });
        }
      });
      return expiredItems;
    },
    getEarliestExpiredDate(element) {
      const dates = [];
      if (element.REGISTRATION_VALID_DATE)
        dates.push(new Date(element.REGISTRATION_VALID_DATE));
      if (element.AUTH_VALID) dates.push(new Date(element.AUTH_VALID));
      if (dates.length === 0) return '';
      const earliestDate = new Date(Math.min(...dates));
      return earliestDate.toISOString().split('T')[0];
    },
    buildDetailSaveList() {
      return (this.datasourceList || []).map((element) => {
        const coef =
          Number(element.COEFFICIENT) > 0 ? Number(element.COEFFICIENT) : 1;
        const packQty = Math.max(0, Math.floor(Number(element.PACK_QTY) || 0));
        const applyQty = packQty * coef;
        return {
          ID: element.ID,
          ENABLE: element.ENABLE,
          PLAN_NUMBER: element.PlanNum,
          VARIETIE_CODE: element.VarID,
          VARIETIE_NAME: element.VarName,
          SPECIFICATION_OR_TYPE: element.GG,
          UNIT: element.Unit,
          MANUFACTURING_ENT_NAME: element.Manufacturing,
          APPLY_QTY: applyQty,
          COEFFICIENT: coef,
          PACK_QTY: packQty,
          SELECTED_SKU_ID: element.SELECTED_SKU_ID
        };
      });
    },
    executeSubmitLogic() {
      const loading = this.$messageLoading('提交中..');
      const list = this.buildDetailSaveList();
      KeeptListDeta(list)
        .then((res) => {
          loading.close();
          if (res.code == '200') {
            const data = {
              PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
            };
            const loading2 = this.$messageLoading('提交中..');
            isHaveZeroDel(data)
              .then((res2) => {
                loading2.close();
                if (res2.code == '200') {
                  this.centerDialogVisible = true;
                } else {
                  this.checkPendingOrderAndSubmit();
                }
              })
              .finally(() => {
                loading2.close();
              });

            this.$emit('search', {
              PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
            });
          }
        })
        .catch((err) => {
          loading.close();
          const errMsg = err.message || String(err);
          if (errMsg.includes('低值医材') && errMsg.includes('联系方式')) {
            this.promptForLowValueRemark();
          } else {
            this.$message.error(errMsg);
          }
        });
    },
    promptForLowValueRemark() {
      this.$prompt(
        '该申领单明细全部为低值医材，请填写联系方式（电话/手机号）',
        '提示',
        {
          confirmButtonText: '保存并继续提交',
          cancelButtonText: '取消',
          inputPlaceholder: '请输入联系方式',
          inputValidator: (value) => {
            if (!value || !value.trim()) {
              return '联系方式不能为空';
            }
            return true;
          }
        }
      )
        .then(({ value }) => {
          const loading = this.$messageLoading('保存备注中..');
          ApplyPlanUpdateRemarks({
            ApplyPlanNum: this.KSDepartmentalPlanDataSearch.PlanNum,
            Remarks: value.trim()
          })
            .then(() => {
              loading.close();
              this.$emit('ClickReload', true);
              this.executeSubmitLogic();
            })
            .catch((remarkErr) => {
              loading.close();
              this.$message.error(remarkErr.message || '备注保存失败');
            });
        })
        .catch(() => {
          this.$message.info('已取消提交，请在备注中填写联系方式后再提交');
        });
    },
    confirmSubmitWithExpiredCertificates() {
      this.expiredCertificateDialogVisible = false;
      this.executeSubmitLogic();
    },
    handleExpiredCertificateCancel() {
      this.expiredCertificateDialogVisible = false;
      this.$message.info('已取消提交');
    },
    checkPendingOrderAndSubmit() {
      const data = {
        PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
      };
      checkHasPendingOrder(data)
        .then((res) => {
          if (res.code == '202') {
            this.$confirm(res.msg, '提示', {
              confirmButtonText: '仍然提交',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(() => {
                this.deleteZeroDelAndCommit2();
              })
              .catch(() => {});
          } else {
            this.deleteZeroDelAndCommit2();
          }
        })
        .catch(() => {
          this.deleteZeroDelAndCommit2();
        });
    },
    deleteZeroDelAndCommit() {
      deleteZeroDel({ PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum }).then(
        (res) => {
          if (res.code == '200') {
            this.centerDialogVisible = false;
            this.checkPendingOrderAndSubmit();
          }
        }
      );
    },
    deleteZeroDelAndCommit2() {
      const loading = this.$messageLoading('提交中..');
      PutInListDeta({ PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum })
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.$emit('ClickReload', true);
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    /* 审核申领单 */
    subToExamine() {
      const loading = this.$messageLoading('保存中..');
      ToExamine({
        Operator: this.$store.state.user.info.Nickname,
        PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
      })
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.$emit('ClickReload', true);
        })
        .catch((err) => {
          loading.close();
          this.$message.error((err && err.message) || err || '审核失败');
        });
    },
    ApplyTempPageChange(data) {
      this.ApplyTempPage = data;
      this.$emit('search', {
        PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
      });
    },
    KeeptApplyDate() {
      const loading = this.$messageLoading('暂存中..');
      const list = this.buildDetailSaveList();
      KeeptListDeta(list)
        .then((res) => {
          loading.close();
          this.$message.success(res.msg);
          this.$emit('search', {
            PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
          });
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    DownloadGuide() {
      const url = `${BACK_BASE_URL}/ZL/上药控股SPD科室操作手册.pdf`;
      window.open(url.replace('/undefined', ''));
    },
    IsHide() {
      if (this.HidesubToExamine == false) {
        this.visibleLine = 'none';
      } else {
        this.visibleLine = '';
      }
    },
    exportData() {
      this.$emit('exportData', this.where);
    },
    handleBindBudget() {
      this.bindBudgetDialogVisible = true;
      this.loadBudgetItems();
    },
    confirmBindBudget() {
      if (!this.budgetSelection || this.budgetSelection.length === 0) {
        this.$message.warning('请选择一个费用项');
        return;
      }
      if (this.budgetSelection.length > 1) {
        this.$message.warning('只能选择一个费用项');
        return;
      }
      const budgetIds = String(
        this.budgetSelection.map((item) => item.ITEM_ID)
      );
      const budgetName = String(
        this.budgetSelection.map((item) => item.ITEM_COMMENT)
      );
      const data = {
        planNum: this.KSDepartmentalPlanDataSearch.PlanNum,
        planDetailId: this.selection.map((item) => item.ID).join(','),
        budgetDetailId: budgetIds,
        budgetDetailName: budgetName
      };
      const loading = this.$messageLoading('绑定中...');
      bindBudget(data)
        .then((res) => {
          loading.close();
          this.bindBudgetDialogVisible = false;
          this.$message.success(res.msg || '绑定费用项成功');
          this.$emit('search', {
            PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
          });
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err.message || '绑定费用项失败');
        });
    },
    loadBudgetItems() {
      if (this.$refs.budgetTable) {
        this.$refs.budgetTable.reload();
      }
    },
    budgetDatasource({ page, limit, where, order }) {
      return getBudgets({ page, limit, where, order })
        .then((res) => {
          if (res.code === 200 && res.data) {
            return {
              count: res.total || res.data.length || 0,
              list: res.data
            };
          } else {
            return { count: 0, list: [] };
          }
        })
        .catch((err) => {
          this.$message.error(err.message || '获取费用项数据失败');
          return { count: 0, list: [] };
        });
    },
    handleBudgetSelectionChange(selection) {
      if (selection.length > 1) {
        const table = this.$refs.budgetTable;
        if (table && table.$refs.table) {
          table.$refs.table.clearSelection();
          const lastItem = selection[selection.length - 1];
          table.$refs.table.toggleRowSelection(lastItem, true);
        }
        this.$message.warning('只能选择一个费用项');
      }
    },
    openImportDialog() {
      if (!(this.currentPlanNum || '').trim()) {
        this.$message.warning('请先选择计划单号');
        return;
      }
      this.dialogTableVisible2 = true;
    },
    onImportDialogClosed() {
      if (this.$refs.importFileInput) {
        this.$refs.importFileInput.value = '';
      }
    },
    importFile() {
      const planNum = (this.currentPlanNum || '').trim();
      if (!planNum) {
        this.$message.warning('请先选择计划单号');
        return;
      }
      this.PlanNum = planNum;
      const fileInput = this.$refs.importFileInput;
      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        this.$message.warning('请选择要导入的 Excel 文件');
        return;
      }
      const file = fileInput.files[0];
      const fileName = (file.name || '').toLowerCase();
      if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
        this.$message.warning('文件类型错误，请上传 .xls 或 .xlsx');
        return;
      }
      const loading = this.$messageLoading('导入中...');
      const formData = new FormData();
      formData.append('PlanNum', planNum);
      formData.append(
        'Token',
        sessionStorage.getItem(TOKEN_STORE_NAME) || this.Token || ''
      );
      formData.append('FILE', file);
      ImportTempExcel(formData)
        .then((res) => {
          loading.close();
          this.dialogTableVisible2 = false;
          this.$message.success(res.msg || '导入成功');
          this.$emit('search', {
            ...this.where,
            PlanNum: planNum
          });
        })
        .catch((err) => {
          loading.close();
          this.$message.error((err && err.message) || err || '导入失败');
        });
    }
  },
  created() {
    const permission_group = this.$store.state.user.info.permission_group;
    for (let i = 0; i < permission_group.length; i++) {
      if (permission_group[i].component == 'ApplyPlan_审核') {
        this.HidesubToExamine = true;
        break;
      }
    }
    this.IsHide();
    this.loadContractExpireWarnDays().catch(() => {});
  }
};
</script>
