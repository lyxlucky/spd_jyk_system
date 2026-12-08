<template>
  <div class="stzl-his-panel" :class="{ 'stzl-his-panel--page': asPage }">
    <div v-if="asPage" class="stzl-his-panel__header">
      <div>
        <div class="stzl-his-panel__title">{{ panelTitle }}</div>
        <div class="stzl-his-panel__sub">管理员操作：拉取快照、对照补数、缺口报告与清理</div>
      </div>
    </div>
    <el-form size="mini" :inline="true" class="stzl-his-query" @submit.native.prevent>
      <el-form-item label="库房/库区">
        <el-select
          v-model="query.AREA_CODES"
          multiple
          filterable
          clearable
          collapse-tags
          placeholder="可多选；不选则按其它条件"
          class="stzl-his-areas"
        >
          <el-option
            v-for="item in warehouseOptions"
            :key="item.VALUE"
            :label="item.LABEL"
            :value="String(item.VALUE)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="开始时间" required>
        <el-date-picker
          v-model="query.START_TIME"
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
          placeholder="必填"
          class="stzl-his-time"
        />
      </el-form-item>
      <el-form-item label="结束时间" required>
        <el-date-picker
          v-model="query.END_TIME"
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
          placeholder="必填"
          class="stzl-his-time"
        />
      </el-form-item>
      <el-form-item label="HIS科室">
        <el-input v-model="query.DEPT_CODE" clearable placeholder="DEPT_CODE" class="stzl-his-input" />
      </el-form-item>
      <el-form-item label="计费编码">
        <el-input v-model="query.CHARGE_CODE" clearable placeholder="CHARGE_CODE" class="stzl-his-input" />
      </el-form-item>
      <el-form-item label="流水号">
        <el-input v-model="query.JF_ID" clearable placeholder="JF_ID" class="stzl-his-input" />
      </el-form-item>
      <el-form-item label="病患号">
        <el-input v-model="query.PATIENT_NUMBER" clearable class="stzl-his-input" />
      </el-form-item>
      <el-form-item label="住院号">
        <el-input v-model="query.HOSPITALIZATION_NUMBER" clearable class="stzl-his-input" />
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="query.ONLY_MISSING">仅缺失</el-checkbox>
        <el-checkbox v-model="query.ONLY_ABNORMAL_AREA">仅异常库房</el-checkbox>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" :loading="queryLoading" @click="loadViewPage(1)">
          查询视图
        </el-button>
        <el-button type="warning" icon="el-icon-view" :loading="previewLoading" @click="loadPreview">
          预览待补
        </el-button>
        <el-button size="mini" plain @click="resetDefaultTimeRange">重置近{{ defaultSpanDays }}天</el-button>
      </el-form-item>
    </el-form>
    <div class="stzl-his-hint">
      数据源 HIS 视图 dbo.spd_Material。时间窗最长 {{ maxSpanDays }} 天，默认近 {{ defaultSpanDays }} 天，预览上限约 1 万条。
      列表数量已按三级库口径取反展示（计费为负扣库、退库为正还库）；退库 JF_ID 常带前导 -，与计费各为唯一键原样落库。
      <template v-if="isStaff">
        医护可对「所选库房启用后」的缺失做预览并补数（默认近一周）；拉快照、缺口报告、清理请走管理页。
      </template>
      <template v-else>补推只看该 JF_ID 是否已落库。</template>
    </div>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="视图查询" name="query">
        <div class="stzl-his-summary">
          <span>视图：{{ viewName || '-' }}</span>
          <span>合计：{{ queryTotal }}</span>
        </div>
        <vxe-table
          v-loading="queryLoading"
          :data="queryRows"
          border
          size="mini"
          height="360"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="暂无视图数据（视图未就绪或无匹配）"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column field="BizTypeName" title="类型" width="70" align="center" />
          <vxe-column field="JF_ID" title="JF_ID" width="220" />
          <vxe-column field="CHARGE_CODE" title="计费编码" width="130" />
          <vxe-column field="DEPT_CODE" title="HIS科室" width="120" />
          <vxe-column field="AREA_CODE" title="库房编码" width="100" />
          <vxe-column field="AREA_NAME" title="库房名称" width="140" />
          <vxe-column field="QTY" title="扣库数量" width="90" align="right" />
          <vxe-column field="HIS_QTY" title="HIS数量" width="90" align="right" />
          <vxe-column field="OPEARTION_CHARGING_TIME" title="计费时间" width="160" :formatter="fmtTime" />
          <vxe-column field="CHARGING_MAN" title="操作人" width="100" />
          <vxe-column field="PATIENT_NUMBER" title="病患号" width="110" />
          <vxe-column field="HOSPITALIZATION_NUMBER" title="住院号" width="110" />
          <vxe-column field="SyncStatus" title="状态" width="80" align="center" />
        </vxe-table>
        <div class="stzl-his-pager">
          <el-pagination
            small
            layout="total, prev, pager, next, sizes"
            :current-page.sync="query.PAGE"
            :page-size.sync="query.SIZE"
            :page-sizes="[20, 50, 100, 200]"
            :total="queryTotal"
            @current-change="loadViewPage"
            @size-change="onPageSizeChange"
          />
        </div>
      </el-tab-pane>

      <el-tab-pane label="预览待补" name="preview">
        <div class="stzl-his-summary">
          <span>合计：{{ previewStats.TotalCount || 0 }}</span>
          <span>待补：{{ previewStats.NewCount || 0 }}</span>
          <span>已存在：{{ previewStats.ExistingCount || 0 }}</span>
          <span>失败：{{ previewStats.FailCount || 0 }}</span>
          <span>视图：{{ previewStats.ViewName || viewName || '-' }}</span>
        </div>
        <div class="stzl-his-table-title">
          <span>待补数据（NEW）</span>
          <span>{{ previewNewRows.length }}条</span>
        </div>
        <vxe-table
          v-loading="previewLoading"
          :data="previewNewRows"
          border
          size="mini"
          height="240"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="暂无待补数据"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column field="BizTypeName" title="类型" width="70" align="center" />
          <vxe-column field="JF_ID" title="JF_ID" width="220" />
          <vxe-column field="CHARGE_CODE" title="计费编码" width="130" />
          <vxe-column field="DEPT_CODE" title="HIS科室" width="120" />
          <vxe-column field="AREA_CODE" title="库房" width="100" />
          <vxe-column field="AREA_NAME" title="库房名称" width="140" />
          <vxe-column field="QTY" title="扣库数量" width="90" align="right" />
          <vxe-column field="HIS_QTY" title="HIS数量" width="90" align="right" />
          <vxe-column field="OPEARTION_CHARGING_TIME" title="计费时间" width="160" :formatter="fmtTime" />
          <vxe-column field="CHARGING_MAN" title="操作人" width="100" />
          <vxe-column field="PATIENT_NUMBER" title="病患号" width="110" />
          <vxe-column field="HOSPITALIZATION_NUMBER" title="住院号" width="110" />
        </vxe-table>

        <div class="stzl-his-table-title stzl-his-table-title--gap">
          <span>已存在 / 失败</span>
          <span>{{ previewOtherRows.length }}条</span>
        </div>
        <vxe-table
          v-loading="previewLoading"
          :data="previewOtherRows"
          border
          size="mini"
          height="180"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="暂无已存在或失败数据"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column field="SyncStatus" title="状态" width="80" align="center" fixed="left" />
          <vxe-column field="BizTypeName" title="类型" width="70" align="center" />
          <vxe-column field="SkipReason" title="原因" min-width="220" />
          <vxe-column field="JF_ID" title="JF_ID" width="220" />
          <vxe-column field="CHARGE_CODE" title="计费编码" width="130" />
          <vxe-column field="DEPT_CODE" title="HIS科室" width="120" />
          <vxe-column field="QTY" title="扣库数量" width="90" align="right" />
          <vxe-column field="HIS_QTY" title="HIS数量" width="90" align="right" />
          <vxe-column field="OPEARTION_CHARGING_TIME" title="计费时间" width="160" :formatter="fmtTime" />
        </vxe-table>
      </el-tab-pane>

      <el-tab-pane label="日快照" name="snap">
        <div class="stzl-his-hint">
          <template v-if="isStaff">
            查看本地日快照与对照结果（由定时任务或管理员拉取）。白天优先查本地，避免高峰直连 HIS。
          </template>
          <template v-else>
            按「单日」从 HIS 拉取全院计费/退费到本地快照，白天只查本地对照，避免高峰打 HIS。
            多天请逐日确认：一天拉完后再拉下一天。定时任务可调 AutoPullStzlHisChargeSnap（默认昨天）。
          </template>
        </div>
        <el-form
          v-if="isAdmin"
          size="mini"
          :inline="true"
          class="stzl-his-query"
          @submit.native.prevent
        >
          <el-form-item label="拉取区间">
            <el-date-picker
              v-model="snap.range"
              type="daterange"
              value-format="yyyy-MM-dd"
              start-placeholder="开始日"
              end-placeholder="结束日"
              :picker-options="snapPickerOptions"
              style="width: 260px"
            />
          </el-form-item>
          <el-form-item label="当前日">
            <el-tag size="mini" type="warning">{{ snap.currentDate || '-' }}</el-tag>
            <span class="stzl-his-snap-progress">
              {{ snap.dayIndex + 1 }}/{{ snap.dayList.length || 0 }}
            </span>
          </el-form-item>
          <el-form-item>
            <el-checkbox v-model="snap.forceOverwrite">覆盖已有快照</el-checkbox>
            <el-checkbox v-model="snap.autoCompare">拉取后自动对照</el-checkbox>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="snap.pulling" @click="pullCurrentSnapDay">
              拉取当前日
            </el-button>
            <el-button :disabled="!canPullNextSnapDay || snap.pulling" @click="confirmPullNextSnapDay">
              拉取下一天
            </el-button>
            <el-button :loading="snap.comparing" :disabled="!snap.currentDate" @click="compareCurrentSnapDay">
              重新对照
            </el-button>
            <el-button
              type="danger"
              :loading="snap.syncing"
              :disabled="!snap.stats.MissingCount || snap.pulling"
              @click="syncCurrentSnapMissing"
            >
              补缺失({{ snap.stats.MissingCount || 0 }})
            </el-button>
            <el-button :loading="snap.cleaning" @click="cleanupSnap">清理{{ snap.keepDays }}天前</el-button>
          </el-form-item>
        </el-form>
        <div v-if="isAdmin && (snap.pulling || snap.syncing || snap.progressVisible)" class="stzl-his-progress">
          <div class="stzl-his-progress__label">{{ snap.progressText }}</div>
          <el-progress
            :percentage="snap.progressPercent"
            :status="snap.progressStatus"
            :stroke-width="14"
            :text-inside="true"
          />
        </div>

        <el-form size="mini" :inline="true" class="stzl-his-query" @submit.native.prevent>
          <el-form-item label="查快照日">
            <el-date-picker
              v-model="snap.queryDate"
              type="date"
              value-format="yyyy-MM-dd"
              placeholder="默认当前日"
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="对照状态">
            <el-select v-model="snap.compareStatus" clearable placeholder="全部" style="width: 120px">
              <el-option label="缺失" value="MISSING" />
              <el-option label="已存在" value="EXISTS" />
              <el-option label="失败" value="FAIL" />
              <el-option label="待对照" value="PENDING" />
            </el-select>
          </el-form-item>
          <el-form-item label="HIS科室">
            <el-input v-model="snap.deptCode" clearable class="stzl-his-input" />
          </el-form-item>
          <el-form-item label="计费编码">
            <el-input v-model="snap.chargeCode" clearable class="stzl-his-input" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" :loading="snap.loading" @click="loadSnapPage(1)">
              查询快照
            </el-button>
          </el-form-item>
        </el-form>

        <div class="stzl-his-summary">
          <span>合计：{{ snap.total || 0 }}</span>
          <span>缺失：{{ snap.stats.MissingCount || 0 }}</span>
          <span>已存在：{{ snap.stats.ExistsCount || 0 }}</span>
          <span>失败：{{ snap.stats.FailCount || 0 }}</span>
          <span>待对照：{{ snap.stats.PendingCount || 0 }}</span>
          <span v-if="snap.lastMsg">最近：{{ snap.lastMsg }}</span>
        </div>

        <div class="stzl-his-table-title">
          <span>近日拉取日志</span>
        </div>
        <vxe-table
          :data="snap.days"
          border
          size="mini"
          height="140"
          show-overflow
          :row-config="{ isHover: true }"
          empty-text="暂无日快照日志"
          @cell-click="onSnapDayClick"
        >
          <vxe-column field="SNAP_DATE" title="日期" width="120" :formatter="fmtDate" />
          <vxe-column field="PULL_STATUS" title="状态" width="100" />
          <vxe-column field="ROW_COUNT" title="条数" width="80" align="right" />
          <vxe-column field="MISSING_COUNT" title="缺失" width="80" align="right" />
          <vxe-column field="EXISTS_COUNT" title="已存在" width="80" align="right" />
          <vxe-column field="FAIL_COUNT" title="失败" width="80" align="right" />
          <vxe-column field="MSG" title="说明" min-width="220" />
        </vxe-table>

        <div class="stzl-his-table-title stzl-his-table-title--gap">
          <span>快照明细</span>
          <span>{{ snap.rows.length }}条</span>
        </div>
        <vxe-table
          v-loading="snap.loading"
          :data="snap.rows"
          border
          size="mini"
          height="240"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="暂无快照数据"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column field="COMPARE_STATUS" title="状态" width="90" align="center" />
          <vxe-column field="BizTypeName" title="类型" width="70" align="center" />
          <vxe-column field="JF_ID" title="JF_ID" width="200" />
          <vxe-column field="CHARGE_CODE" title="计费编码" width="120" />
          <vxe-column field="DEPT_CODE" title="HIS科室" width="110" />
          <vxe-column field="AREA_CODE" title="库房" width="100" />
          <vxe-column field="LEDGER_QTY" title="扣库数量" width="90" align="right" />
          <vxe-column field="HIS_QTY" title="HIS数量" width="90" align="right" />
          <vxe-column field="SKIP_REASON" title="原因" min-width="180" />
          <vxe-column field="OPEARTION_CHARGING_TIME" title="计费时间" width="160" :formatter="fmtTime" />
        </vxe-table>
        <div class="stzl-his-pager">
          <el-pagination
            small
            layout="total, prev, pager, next, sizes"
            :current-page.sync="snap.page"
            :page-size.sync="snap.size"
            :page-sizes="[20, 50, 100, 200]"
            :total="snap.total"
            @current-change="loadSnapPage"
            @size-change="() => loadSnapPage(1)"
          />
        </div>
      </el-tab-pane>

      <el-tab-pane v-if="isAdmin" label="缺口报告" name="gap">
        <div class="stzl-his-hint">
          两类场景：① 日常巡检用「日快照」按自然日拉；② 刚启用漏推（如启用 11-23、12-01 才首扣）请在本页对异常库房
          「按启用日预览/拉快照」，时间窗自动取启用日～首扣日（无首扣则到昨天），再按 JF_ID 补缺失。
        </div>
        <el-form size="mini" :inline="true" class="stzl-his-query" @submit.native.prevent>
          <el-form-item>
            <el-button type="primary" icon="el-icon-refresh" :loading="gap.loading" @click="loadGapReport">
              刷新时间线
            </el-button>
            <el-checkbox v-model="gap.onlyAbnormal">仅异常</el-checkbox>
          </el-form-item>
        </el-form>
        <div class="stzl-his-summary">
          <span>库房：{{ gap.total || 0 }}</span>
          <span>异常：{{ gap.abnormal || 0 }}</span>
          <span v-if="gap.msg">{{ gap.msg }}</span>
        </div>
        <vxe-table
          v-loading="gap.loading"
          :data="gapDisplayRows"
          border
          size="mini"
          height="480"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="暂无报告数据"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column title="操作" width="210" fixed="left">
            <template #default="{ row }">
              <el-button type="text" size="mini" @click="previewGapByEnable(row)">按启用日预览</el-button>
              <el-button type="text" size="mini" @click="snapGapByEnable(row)">按启用日拉快照</el-button>
            </template>
          </vxe-column>
          <vxe-column field="GapStatusName" title="状态" width="140" />
          <vxe-column field="AREA_CODE" title="库房编码" width="110" />
          <vxe-column field="AREA_NAME" title="库房名称" width="160" />
          <vxe-column field="INIT_TIME" title="启用/初始化" width="160" :formatter="fmtTime" />
          <vxe-column field="FIRST_HIS_CREATE" title="首笔HIS扣减" width="160" :formatter="fmtTime" />
          <vxe-column field="GAP_DAYS" title="间隔天" width="80" align="right" />
          <vxe-column field="SnapHisCountInGap" title="缺口期HIS条数" width="120" align="right" />
          <vxe-column field="SnapMissingInGap" title="缺口期缺失" width="110" align="right" />
          <vxe-column field="AUTO_STOCK_START_TIME" title="自动入库开始" width="160" />
        </vxe-table>
      </el-tab-pane>

      <el-tab-pane v-if="canPreviewSync" label="补数结果" name="result" :disabled="!syncResult">
        <div v-if="syncResult" class="stzl-his-summary">
          <span>成功：{{ syncResult.SuccessCount || 0 }}</span>
          <span>跳过：{{ syncResult.SkipCount || 0 }}</span>
          <span>失败：{{ syncResult.FailCount || 0 }}</span>
          <span>合计：{{ syncResult.TotalCount || 0 }}</span>
          <span v-if="syncResultMsg">说明：{{ syncResultMsg }}</span>
        </div>
        <div class="stzl-his-table-title">
          <span>失败明细 / 错误信息</span>
          <el-button
            v-if="syncErrorRows.length"
            size="mini"
            type="text"
            @click="copySyncErrors"
          >
            复制错误
          </el-button>
        </div>
        <vxe-table
          :data="syncErrorRows"
          border
          size="mini"
          height="360"
          show-overflow
          :row-config="{ isHover: true }"
          :column-config="{ resizable: true }"
          empty-text="本次无失败明细"
        >
          <vxe-column type="seq" title="序号" width="55" align="center" fixed="left" />
          <vxe-column field="message" title="错误信息" min-width="420" />
        </vxe-table>
      </el-tab-pane>
    </el-tabs>

    <div v-if="canPreviewSync" class="stzl-his-panel__footer">
      <el-button
        type="primary"
        size="mini"
        :loading="syncing"
        :disabled="previewLoading || !previewNewRows.length || !!syncResult"
        @click="confirmSync"
      >
        确认补数（预览待补）
      </el-button>
    </div>
  </div>
</template>

<script>
import {
  queryStzlHisChargeView,
  previewStzlHisChargeSync,
  syncStzlHisChargeRecords,
  pullStzlHisChargeSnapDay,
  compareStzlHisChargeSnap,
  queryStzlHisChargeSnap,
  syncStzlHisChargeFromSnap,
  cleanupStzlHisChargeSnap,
  queryStzlHisChargeGapReport
} from '@/api/Inventory/WarehouseAreaThreeInventory';

function toDateOnly(value) {
  if (!value) return '';
  const text = formatDateTime(value);
  return text ? text.slice(0, 10) : '';
}

function buildDayList(range) {
  if (!Array.isArray(range) || range.length !== 2 || !range[0] || !range[1]) return [];
  const start = parseQueryTime(`${range[0]} 00:00:00`);
  const end = parseQueryTime(`${range[1]} 00:00:00`);
  if (!start || !end || end < start) return [];
  const days = [];
  const cur = new Date(start.getTime());
  while (cur <= end) {
    days.push(toDateOnly(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function defaultSnapState() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const day = toDateOnly(yesterday);
  return {
    range: [day, day],
    dayList: [day],
    dayIndex: 0,
    currentDate: day,
    queryDate: day,
    forceOverwrite: false,
    autoCompare: true,
    compareStatus: 'MISSING',
    deptCode: '',
    chargeCode: '',
    keepDays: 15,
    page: 1,
    size: 50,
    total: 0,
    rows: [],
    days: [],
    stats: {},
    lastMsg: '',
    pulling: false,
    comparing: false,
    syncing: false,
    cleaning: false,
    loading: false,
    progressVisible: false,
    progressPercent: 0,
    progressText: '',
    progressStatus: undefined,
    batchSize: 50
  };
}

/** 与后端预览万条上限配套，避免超大时间窗 */
const MAX_SPAN_DAYS = 31;
/** 医护端默认近一周，便于日常补启用后的缺失 */
const STAFF_DEFAULT_SPAN_DAYS = 7;

const defaultQuery = () => ({
  AREA_CODES: [],
  START_TIME: '',
  END_TIME: '',
  DEPT_CODE: '',
  CHARGE_CODE: '',
  JF_ID: '',
  PATIENT_NUMBER: '',
  HOSPITALIZATION_NUMBER: '',
  ONLY_MISSING: false,
  ONLY_ABNORMAL_AREA: false,
  PAGE: 1,
  SIZE: 50
});

function pad2(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatDateTime(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes()
  )}:${pad2(d.getSeconds())}`;
}

function buildDefaultTimeRange(days = MAX_SPAN_DAYS) {
  const end = new Date();
  end.setSeconds(59, 999);
  const start = new Date(end.getTime());
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return {
    START_TIME: formatDateTime(start),
    END_TIME: formatDateTime(end)
  };
}

function parseQueryTime(text) {
  if (!text) return null;
  const d = new Date(String(text).replace(/-/g, '/'));
  return Number.isNaN(d.getTime()) ? null : d;
}

export default {
  name: 'StzlHisChargePanel',
  props: {
    /** staff=医护查询；admin=管理补数/缺口 */
    variant: { type: String, default: 'staff' },
    /** 管理页整页展示 */
    asPage: { type: Boolean, default: false },
    autoInit: { type: Boolean, default: false },
    warehouseOptions: { type: Array, default: () => [] },
    defaultAreaCodes: { type: Array, default: () => [] }
  },
  data() {
    return {
      maxSpanDays: MAX_SPAN_DAYS,
      query: defaultQuery(),
      activeTab: 'query',
      queryLoading: false,
      previewLoading: false,
      syncing: false,
      queryRows: [],
      queryTotal: 0,
      viewName: '',
      previewStats: {},
      previewNewRows: [],
      previewOtherRows: [],
      previewLoadedParams: null,
      syncResult: null,
      syncResultMsg: '',
      syncErrorRows: [],
      snap: defaultSnapState(),
      snapPickerOptions: {
        disabledDate(date) {
          return date.getTime() > Date.now();
        }
      },
      gap: {
        loading: false,
        rows: [],
        total: 0,
        abnormal: 0,
        msg: '',
        onlyAbnormal: true
      }
    };
  },
  computed: {
    isAdmin() {
      return String(this.variant || '').toLowerCase() === 'admin';
    },
    isStaff() {
      return !this.isAdmin;
    },
    /** 医护/管理均可走「预览待补 → 确认补数」 */
    canPreviewSync() {
      return true;
    },
    defaultSpanDays() {
      return this.isStaff ? STAFF_DEFAULT_SPAN_DAYS : MAX_SPAN_DAYS;
    },
    panelTitle() {
      return this.isAdmin ? '肿瘤HIS计费管理' : 'HIS计费查询(肿瘤)';
    },
    canPullNextSnapDay() {
      return this.snap.dayIndex < this.snap.dayList.length - 1;
    },
    gapDisplayRows() {
      const rows = this.gap.rows || [];
      return this.gap.onlyAbnormal ? rows.filter((r) => r.IS_ABNORMAL) : rows;
    }
  },
  watch: {
    'snap.range'(val) {
      const days = buildDayList(val);
      this.snap.dayList = days;
      this.snap.dayIndex = 0;
      this.snap.currentDate = days[0] || '';
      if (this.snap.currentDate) this.snap.queryDate = this.snap.currentDate;
    }
  },
  mounted() {
    if (this.autoInit) this.resetAndLoad();
  },
  methods: {
    /** 弹窗打开或页面进入时重置 */
    resetAndLoad() {
      const areas = (this.defaultAreaCodes || []).map((x) => String(x));
      const range = buildDefaultTimeRange(this.defaultSpanDays);
      this.query = {
        ...defaultQuery(),
        ...range,
        AREA_CODES: areas.slice(),
        ONLY_MISSING: true,
        // 医护默认跟当前库房；管理未选库房时可看异常库房
        ONLY_ABNORMAL_AREA: this.isAdmin && areas.length === 0
      };
      this.activeTab = this.isStaff ? 'preview' : 'snap';
      this.queryRows = [];
      this.queryTotal = 0;
      this.viewName = '';
      this.previewStats = {};
      this.previewNewRows = [];
      this.previewOtherRows = [];
      this.previewLoadedParams = null;
      this.clearSyncResult();
      this.snap = defaultSnapState();
      this.gap = {
        loading: false,
        rows: [],
        total: 0,
        abnormal: 0,
        msg: '',
        onlyAbnormal: true
      };
      this.loadSnapPage(1);
      if (this.isAdmin) this.loadGapReport();
      // 医护打开即按默认一周预览待补，便于直接确认补数
      if (this.isStaff && areas.length) {
        this.$nextTick(() => this.loadPreview());
      }
    },
    setSnapProgress(percent, text, status) {
      this.snap.progressVisible = true;
      this.snap.progressPercent = Math.max(0, Math.min(100, Math.round(percent || 0)));
      this.snap.progressText = text || '';
      this.snap.progressStatus = status;
    },
    clearSnapProgress(delayMs = 800) {
      window.setTimeout(() => {
        this.snap.progressVisible = false;
        this.snap.progressPercent = 0;
        this.snap.progressText = '';
        this.snap.progressStatus = undefined;
      }, delayMs);
    },
    resetDefaultTimeRange() {
      const range = buildDefaultTimeRange(this.defaultSpanDays);
      this.query.START_TIME = range.START_TIME;
      this.query.END_TIME = range.END_TIME;
      this.clearSyncResult();
    },
    /** 医护补数须选库房，只补启用后近窗内缺失 */
    ensureStaffSyncScope() {
      if (!this.isStaff) return true;
      const areas = (this.query.AREA_CODES || []).filter(Boolean);
      if (!areas.length) {
        this.$message.warning('请先选择库房/库区，仅补该库房启用后的缺失计费');
        return false;
      }
      return true;
    },
    clearSyncResult() {
      this.syncResult = null;
      this.syncResultMsg = '';
      this.syncErrorRows = [];
    },
    fmtTime({ cellValue }) {
      return formatDateTime(cellValue);
    },
    fmtDate({ cellValue }) {
      return toDateOnly(cellValue);
    },
    buildSnapQueryParams(page) {
      return {
        SNAP_DATE: this.snap.queryDate || this.snap.currentDate || '',
        COMPARE_STATUS: this.snap.compareStatus || '',
        DEPT_CODE: (this.snap.deptCode || '').trim(),
        CHARGE_CODE: (this.snap.chargeCode || '').trim(),
        PAGE: page || this.snap.page || 1,
        SIZE: this.snap.size || 50
      };
    },
    async loadSnapPage(page) {
      if (this.snap.loading) return;
      if (page) this.snap.page = page;
      if (!this.snap.queryDate && !this.snap.currentDate) {
        this.$message.warning('请选择快照日期');
        return;
      }
      this.snap.loading = true;
      try {
        const res = await queryStzlHisChargeSnap(this.buildSnapQueryParams(this.snap.page));
        const result = res.result || {};
        this.snap.rows = result.Rows || [];
        this.snap.total = result.TotalCount || 0;
        this.snap.days = result.Days || [];
        this.snap.stats = {
          MissingCount: result.MissingCount || 0,
          ExistsCount: result.ExistsCount || 0,
          FailCount: result.FailCount || 0,
          PendingCount: result.PendingCount || 0
        };
      } catch (err) {
        this.$message.error((err && err.message) || '查询快照失败');
      } finally {
        this.snap.loading = false;
      }
    },
    onSnapDayClick({ row }) {
      if (!row || !row.SNAP_DATE) return;
      const day = toDateOnly(row.SNAP_DATE);
      this.snap.queryDate = day;
      this.snap.currentDate = day;
      this.loadSnapPage(1);
    },
    async pullCurrentSnapDay() {
      if (!this.isAdmin) return;
      if (this.snap.pulling) return;
      if (!this.snap.currentDate) {
        this.$message.warning('请先选择拉取区间');
        return;
      }
      this.snap.pulling = true;
      this.setSnapProgress(15, `正在拉取 ${this.snap.currentDate} ...`);
      try {
        const res = await pullStzlHisChargeSnapDay({
          SNAP_DATE: this.snap.currentDate,
          FORCE_OVERWRITE: this.snap.forceOverwrite,
          AUTO_COMPARE: this.snap.autoCompare
        });
        const result = res.result || {};
        this.snap.lastMsg = res.msg || result.Msg || '';
        this.setSnapProgress(100, this.snap.lastMsg || '拉取完成', 'success');
        if (result.SkippedExisting) {
          this.$message.warning(this.snap.lastMsg || '该日已存在，可勾选覆盖后重拉');
        } else {
          this.$message.success(this.snap.lastMsg || '拉取成功');
        }
        this.snap.queryDate = this.snap.currentDate;
        await this.loadSnapPage(1);
        if (this.canPullNextSnapDay) {
          this.$message.info('可点击「拉取下一天」继续，避免一次多日超时');
        }
      } catch (err) {
        this.setSnapProgress(100, (err && err.message) || '拉取失败', 'exception');
        this.$message.error((err && err.message) || '拉取失败');
      } finally {
        this.snap.pulling = false;
        this.clearSnapProgress();
      }
    },
    async confirmPullNextSnapDay() {
      if (!this.canPullNextSnapDay) return;
      try {
        await this.$confirm(
          `确认拉取下一天 ${this.snap.dayList[this.snap.dayIndex + 1]} ？`,
          '逐日拉取',
          { type: 'warning' }
        );
      } catch (e) {
        return;
      }
      this.snap.dayIndex += 1;
      this.snap.currentDate = this.snap.dayList[this.snap.dayIndex];
      this.snap.queryDate = this.snap.currentDate;
      await this.pullCurrentSnapDay();
    },
    async compareCurrentSnapDay() {
      if (!this.isAdmin) return;
      const day = this.snap.queryDate || this.snap.currentDate;
      if (!day || this.snap.comparing) return;
      this.snap.comparing = true;
      try {
        const res = await compareStzlHisChargeSnap({ SNAP_DATE: day });
        this.snap.lastMsg = res.msg || '';
        this.$message.success(this.snap.lastMsg || '对照完成');
        await this.loadSnapPage(1);
      } catch (err) {
        this.$message.error((err && err.message) || '对照失败');
      } finally {
        this.snap.comparing = false;
      }
    },
    async syncCurrentSnapMissing() {
      if (!this.isAdmin) return;
      const day = this.snap.queryDate || this.snap.currentDate;
      if (!day || this.snap.syncing) return;
      const missing = this.snap.stats.MissingCount || 0;
      if (!missing) {
        this.$message.info('当前无缺失可补');
        return;
      }
      try {
        await this.$confirm(
          `确认将 ${day} 快照中约 ${missing} 条缺失记录分批写入三级库？`,
          '快照补数',
          { type: 'warning' }
        );
      } catch (e) {
        return;
      }
      this.snap.syncing = true;
      const batchSize = this.snap.batchSize || 50;
      let total = missing;
      let successAll = 0;
      let failAll = 0;
      const allErrors = [];
      this.setSnapProgress(0, `开始补数 0/${total}`);
      try {
        let guard = 0;
        while (guard < 5000) {
          guard += 1;
          const res = await syncStzlHisChargeFromSnap({
            SNAP_DATE: day,
            BATCH_SIZE: batchSize
          });
          const result = res.result || {};
          const success = result.SuccessCount || 0;
          const fail = result.FailCount || 0;
          successAll += success;
          failAll += fail;
          if (Array.isArray(result.Errors)) {
            allErrors.push(...result.Errors);
          }
          if (result.TotalCount > total) total = result.TotalCount;
          const remaining = result.RemainingCount || 0;
          const done = Math.max(0, total - remaining);
          const percent = total > 0 ? (done / total) * 100 : 100;
          this.setSnapProgress(
            percent,
            `补数中 ${done}/${total}（本批成功${success} 失败${fail}）`
          );
          if (!result.HasMore) break;
        }
        const summary = {
          TotalCount: total,
          SuccessCount: successAll,
          FailCount: failAll,
          SkipCount: 0,
          RemainingCount: 0,
          HasMore: false,
          Errors: allErrors.slice(0, 50)
        };
        this.applySyncResult({ msg: `补数完成，成功${successAll}，失败${failAll}`, result: summary });
        this.setSnapProgress(
          100,
          `补数完成，成功${successAll}，失败${failAll}`,
          failAll ? 'exception' : 'success'
        );
        if (failAll > 0) this.$message.warning(`补数完成（含失败${failAll}）`);
        else this.$message.success('补数成功');
        this.$emit('success', summary);
        await this.loadSnapPage(1);
      } catch (err) {
        this.setSnapProgress(100, (err && err.message) || '快照补数失败', 'exception');
        this.$message.error((err && err.message) || '快照补数失败');
      } finally {
        this.snap.syncing = false;
        this.clearSnapProgress(1200);
      }
    },
    async loadGapReport() {
      if (this.gap.loading) return;
      this.gap.loading = true;
      try {
        const res = await queryStzlHisChargeGapReport();
        const result = res.result || {};
        this.gap.rows = result.Rows || [];
        this.gap.total = result.TotalCount || 0;
        this.gap.abnormal = result.AbnormalCount || 0;
        this.gap.msg = res.msg || '';
      } catch (err) {
        this.$message.error((err && err.message) || '查询缺口报告失败');
      } finally {
        this.gap.loading = false;
      }
    },
    /** 异常库房缺口窗：启用日 00:00 ～ 首扣日 23:59（无首扣则到昨天） */
    buildEnableGapWindow(row) {
      if (!row || !row.INIT_TIME) {
        this.$message.warning('该库房无启用/初始化时间');
        return null;
      }
      const startDate = toDateOnly(row.INIT_TIME);
      let endDate;
      if (row.FIRST_HIS_CREATE) {
        endDate = toDateOnly(row.FIRST_HIS_CREATE);
      } else {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        endDate = toDateOnly(y);
      }
      if (!startDate || !endDate) {
        this.$message.warning('无法解析启用日或首扣日');
        return null;
      }
      if (endDate < startDate) endDate = startDate;
      const dayList = buildDayList([startDate, endDate]);
      return {
        areaCode: String(row.AREA_CODE || ''),
        areaName: row.AREA_NAME || '',
        startDate,
        endDate,
        startTime: `${startDate} 00:00:00`,
        endTime: `${endDate} 23:59:59`,
        dayList,
        dayCount: dayList.length
      };
    },
    async previewGapByEnable(row) {
      const win = this.buildEnableGapWindow(row);
      if (!win) return;
      if (win.dayCount > MAX_SPAN_DAYS) {
        try {
          await this.$confirm(
            `该库房缺口约 ${win.dayCount} 天，超过实时预览上限 ${MAX_SPAN_DAYS} 天。是否改为「按启用日拉快照」逐日处理？`,
            '跨度过大',
            { type: 'warning' }
          );
        } catch (e) {
          return;
        }
        this.snapGapByEnable(row);
        return;
      }
      this.query.AREA_CODES = win.areaCode ? [win.areaCode] : [];
      this.query.START_TIME = win.startTime;
      this.query.END_TIME = win.endTime;
      this.query.ONLY_MISSING = true;
      this.query.ONLY_ABNORMAL_AREA = false;
      this.query.DEPT_CODE = '';
      this.query.CHARGE_CODE = '';
      this.query.JF_ID = '';
      this.activeTab = 'preview';
      this.$message.info(
        `${win.areaName || win.areaCode}：按启用日 ${win.startDate}～${win.endDate} 预览缺失`
      );
      await this.loadPreview();
    },
    snapGapByEnable(row) {
      const win = this.buildEnableGapWindow(row);
      if (!win) return;
      this.snap.range = [win.startDate, win.endDate];
      this.snap.dayList = win.dayList.slice();
      this.snap.dayIndex = 0;
      this.snap.currentDate = win.dayList[0] || '';
      this.snap.queryDate = this.snap.currentDate;
      this.snap.forceOverwrite = false;
      this.snap.autoCompare = true;
      this.snap.compareStatus = 'MISSING';
      this.activeTab = 'snap';
      this.$message.info(
        `${win.areaName || win.areaCode}：已定位启用日缺口 ${win.startDate}～${win.endDate}（共${win.dayCount}天），请逐日拉取后补缺失`
      );
      if (this.snap.currentDate) this.loadSnapPage(1);
    },
    async cleanupSnap() {
      if (!this.isAdmin) return;
      if (this.snap.cleaning) return;
      try {
        await this.$confirm(
          `确认删除 ${this.snap.keepDays} 天前的日快照？排查完再用。`,
          '清理快照',
          { type: 'warning' }
        );
      } catch (e) {
        return;
      }
      this.snap.cleaning = true;
      try {
        const res = await cleanupStzlHisChargeSnap({ KEEP_DAYS: this.snap.keepDays });
        this.$message.success(res.msg || '清理完成');
        await this.loadSnapPage(1);
      } catch (err) {
        this.$message.error((err && err.message) || '清理失败');
      } finally {
        this.snap.cleaning = false;
      }
    },
    validateTime() {
      if (!this.query.START_TIME || !this.query.END_TIME) {
        this.$message.warning('请填写开始时间和结束时间');
        return false;
      }
      const start = parseQueryTime(this.query.START_TIME);
      const end = parseQueryTime(this.query.END_TIME);
      if (!start || !end) {
        this.$message.warning('开始时间或结束时间格式无效');
        return false;
      }
      if (end < start) {
        this.$message.warning('结束时间不能早于开始时间');
        return false;
      }
      const spanMs = end.getTime() - start.getTime();
      const maxMs = MAX_SPAN_DAYS * 24 * 60 * 60 * 1000;
      if (spanMs > maxMs) {
        this.$message.warning(`时间跨度不能超过 ${MAX_SPAN_DAYS} 天，请缩小后再查`);
        return false;
      }
      return true;
    },
    buildParams() {
      return {
        AREA_CODES: (this.query.AREA_CODES || []).slice(),
        START_TIME: this.query.START_TIME || '',
        END_TIME: this.query.END_TIME || '',
        DEPT_CODE: (this.query.DEPT_CODE || '').trim(),
        CHARGE_CODE: (this.query.CHARGE_CODE || '').trim(),
        JF_ID: (this.query.JF_ID || '').trim(),
        PATIENT_NUMBER: (this.query.PATIENT_NUMBER || '').trim(),
        HOSPITALIZATION_NUMBER: (this.query.HOSPITALIZATION_NUMBER || '').trim(),
        ONLY_MISSING: !!this.query.ONLY_MISSING,
        ONLY_ABNORMAL_AREA: !!this.query.ONLY_ABNORMAL_AREA,
        PAGE: this.query.PAGE || 1,
        SIZE: this.query.SIZE || 50
      };
    },
    async loadViewPage(page) {
      if (this.queryLoading) return;
      if (!this.validateTime()) return;
      if (page) this.query.PAGE = page;
      const params = this.buildParams();
      this.queryLoading = true;
      this.clearSyncResult();
      try {
        const res = await queryStzlHisChargeView(params);
        const result = res.result || {};
        this.queryRows = result.Rows || [];
        this.queryTotal = result.TotalCount || 0;
        this.viewName = result.ViewName || '';
        this.activeTab = 'query';
        if (!this.queryRows.length) {
          this.$message.info(res.msg || '暂无视图数据');
        }
      } catch (err) {
        this.$message.error((err && err.message) || '查询失败');
      } finally {
        this.queryLoading = false;
      }
    },
    onPageSizeChange() {
      this.loadViewPage(1);
    },
    async loadPreview() {
      if (this.previewLoading || this.syncing) return;
      if (!this.validateTime()) return;
      if (!this.ensureStaffSyncScope()) return;
      const params = this.buildParams();
      this.previewLoading = true;
      this.previewNewRows = [];
      this.previewOtherRows = [];
      this.previewStats = {};
      this.previewLoadedParams = null;
      this.clearSyncResult();
      try {
        const res = await previewStzlHisChargeSync(params);
        const result = res.result || {};
        this.previewStats = result;
        this.previewNewRows = result.Rows || [];
        this.previewOtherRows = []
          .concat(result.ExistingRows || [])
          .concat(result.FailRows || []);
        this.previewLoadedParams = JSON.stringify(params);
        this.activeTab = 'preview';
        if (!this.previewNewRows.length) {
          this.$message.info(res.msg || '暂无待补数据');
        } else {
          this.$message.success(res.msg || '预览完成');
        }
      } catch (err) {
        this.$message.error((err && err.message) || '预览失败');
      } finally {
        this.previewLoading = false;
      }
    },
    applySyncResult(res) {
      const result = (res && res.result) || {};
      const errors = Array.isArray(result.Errors) ? result.Errors : [];
      this.syncResult = result;
      this.syncResultMsg = (res && res.msg) || '';
      this.syncErrorRows = errors.map((message) => ({ message: String(message || '') }));
      this.activeTab = 'result';
      this.previewNewRows = [];
      this.previewLoadedParams = null;
    },
    async copySyncErrors() {
      const text = this.syncErrorRows.map((row) => row.message).filter(Boolean).join('\n');
      if (!text) {
        this.$message.info('无可复制错误');
        return;
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        this.$message.success('已复制错误信息');
      } catch (e) {
        this.$message.error('复制失败');
      }
    },
    async confirmSync() {
      if (!this.canPreviewSync) return;
      if (this.syncing || !this.previewNewRows.length) return;
      if (!this.validateTime()) return;
      if (!this.ensureStaffSyncScope()) return;
      const params = this.buildParams();
      if (this.previewLoadedParams !== JSON.stringify(params)) {
        this.$message.warning('筛选条件已变更，请重新预览待补');
        return;
      }
      try {
        const scopeTip = this.isStaff
          ? `将补所选库房启用后、近窗内 ${this.previewNewRows.length} 条缺失，确认写入三级库？`
          : `确认将 ${this.previewNewRows.length} 条待补记录写入三级库？`;
        await this.$confirm(scopeTip, '确认补数', { type: 'warning' });
      } catch (e) {
        return;
      }
      this.syncing = true;
      try {
        const res = await syncStzlHisChargeRecords(params);
        this.applySyncResult(res);
        const failCount = (res.result && res.result.FailCount) || 0;
        if (failCount > 0) {
          this.$message.warning(res.msg || '同步完成（含失败）');
        } else {
          this.$message.success(res.msg || '同步成功');
        }
        this.$emit('success', res.result || {});
      } catch (err) {
        this.$message.error((err && err.message) || '同步失败');
      } finally {
        this.syncing = false;
      }
    }
  }
};
</script>

<style scoped>
.stzl-his-panel {
  min-width: 0;
}
.stzl-his-panel--page {
  padding: 12px 16px 20px;
  background: #fff;
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
}
.stzl-his-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}
.stzl-his-panel__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  line-height: 26px;
}
.stzl-his-panel__sub {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}
.stzl-his-panel__footer {
  margin-top: 12px;
  text-align: right;
}
.stzl-his-query {
  margin-bottom: 4px;
}
.stzl-his-hint {
  margin: 0 0 10px;
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}
.stzl-his-areas {
  width: 280px;
}
.stzl-his-time {
  width: 190px;
}
.stzl-his-input {
  width: 130px;
}
.stzl-his-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-bottom: 8px;
  color: #606266;
  font-size: 12px;
  line-height: 20px;
}
.stzl-his-table-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 6px 0;
  color: #303133;
  font-size: 13px;
  font-weight: 600;
}
.stzl-his-table-title--gap {
  margin-top: 12px;
}
.stzl-his-pager {
  margin-top: 8px;
  text-align: right;
}
.stzl-his-snap-progress {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
.stzl-his-progress {
  margin: 0 0 12px;
  max-width: 640px;
}
.stzl-his-progress__label {
  margin-bottom: 4px;
  color: #606266;
  font-size: 12px;
}
</style>
