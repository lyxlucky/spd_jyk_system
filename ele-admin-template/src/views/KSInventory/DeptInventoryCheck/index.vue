<template>
  <div class="ele-body">
    <el-card shadow="never">
      <!-- 搜索表单 -->
      <el-form
        :model="searchForm"
        :inline="true"
        class="ele-form-search"
        size="mini"
        @keyup.enter.native="search"
      >
        <el-form-item label="期数">
          <el-select
            v-model="searchForm.PERIOD_YM"
            filterable
            allow-create
            default-first-option
            placeholder="请填写或选择期数"
            clearable
            style="width: 170px"
          >
            <el-option
              v-for="item in periodOptions"
              :key="item.PERIOD_YM"
              :value="item.PERIOD_YM"
            >
              <span>{{ item.PERIOD_YM }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.PERIOD_COUNT || 0 }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="耗材/试剂">
          <el-select v-model="searchForm.CLASSIFIC_PROPERTIES" placeholder="全部" clearable style="width: 130px">
            <el-option label="耗材" :value="1" />
            <el-option label="试剂" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.STATUS"
            placeholder="全部"
            clearable
            style="width: 130px"
          >
            <el-option label="草稿" :value="0" />
            <el-option label="已提交" :value="1" />
            <!--<el-option label="已审核" :value="2" />-->
          </el-select>
        </el-form-item>
        <el-form-item label="科室" v-if="canViewAllChecks">
          <el-select
            v-model="searchForm.DEPT_TWO_CODE"
            filterable
            clearable
            placeholder="请选择科室"
            :loading="deptLoading"
            style="width: 170px"
          >
            <el-option
              v-for="item in deptOptions"
              :key="item.Dept_Two_Code"
              :label="item.Dept_Two_Name"
              :value="item.Dept_Two_Code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点开始" v-if="false">
          <el-date-picker
            v-model="searchForm.CHECK_START_TIME_BEGIN"
            type="date"
            placeholder="开始日期"
            value-format="yyyy-MM-dd"
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="-" v-if="false">
          <el-date-picker
            v-model="searchForm.CHECK_START_TIME_END"
            type="date"
            placeholder="结束日期"
            value-format="yyyy-MM-dd"
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            class="ele-btn-icon"
            @click="search"
          >查询</el-button>
        </el-form-item>
        <el-form-item>
            <el-button
            icon="el-icon-refresh"
            class="ele-btn-icon"
            @click="reset"
          >重置</el-button>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            plain
            icon="el-icon-tickets"
            class="ele-btn-icon"
            @click="openApplyRecordDialog"
          >库房申领记录查询</el-button>
        </el-form-item>
        <el-form-item>
           <el-button
            type="success"
            icon="el-icon-plus"
            class="ele-btn-icon"
            @click="openCreateDialog"
          >新建盘点单</el-button>
        </el-form-item>
        <el-form-item>
           <el-button
            type="warning"
            icon="el-icon-download"
            class="ele-btn-icon"
            @click="downloadLastStockFile"
          >下载期初库存表</el-button>
        </el-form-item>
        <el-form-item>
          <el-button
            type="success"
            plain
            icon="el-icon-download"
            class="ele-btn-icon"
            :loading="mainExportLoading"
            @click="exportMainList"
          >导出盘点单</el-button>
        </el-form-item>
      </el-form>

      <!-- 主表：盘点单列表 -->
      <vxe-table
        ref="mainTable"
        :data="mainTableData"
        :loading="mainTableLoading"
        highlight-current-row
        border
        resizable
        size="mini"
        height="220"
        :row-config="{ isHover: true, isCurrent: true }"
        @current-change="onMainTableCurrentChange"
        style="margin-bottom: 8px"
      >
        <vxe-column type="seq" title="序号" width="55" align="center" />
        <vxe-column field="PERIOD_YM" title="期数" width="160" align="right" />
        <vxe-column field="CLASSIFIC_PROPERTIES" title="耗材/试剂" width="110" align="left" :formatter="formatterClassificProperties" />
        <vxe-column field="DEPT_TWO_NAME" title="盘点科室" min-width="120" align="left" />
        <vxe-column field="REGION_NAME" title="库区" width="76" align="left" show-overflow="tooltip" />
        <vxe-column field="CHECK_START_TIME" title="盘点开始时间" width="155" align="center" :formatter="formatterDateTime" />
        <vxe-column field="CHECK_END_TIME" title="盘点结束时间" width="155" align="center" :formatter="formatterDateTime" />
        <vxe-column field="STATUS" title="状态" width="76" align="center" show-overflow="tooltip">
          <template #default="{ row }">
            <el-tag v-if="row.STATUS === 0" size="mini" type="info">草稿</el-tag>
            <el-tag v-else-if="row.STATUS === 1" size="mini" type="warning">已提交</el-tag>
            <el-tag v-else-if="row.STATUS === 2" size="mini" type="success">已审核</el-tag>
            <span v-else>{{ row.STATUS }}</span>
          </template>
        </vxe-column>
        <vxe-column field="REMARK" title="备注" min-width="110" show-overflow />
        <vxe-column field="CREATE_MAN" title="创建人" width="90" align="center" />
        <vxe-column field="CREATE_TIME" title="创建时间" width="155" align="center" :formatter="formatterDateTime" />
        <vxe-column title="操作" width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.STATUS === 0"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click.stop="openEditDialog(row)"
            >修改</el-button>
            <el-button
              v-if="row.STATUS === 0"
              size="mini"
              type="text"
              icon="el-icon-upload2"
              @click.stop="handleSubmit(row)"
            >提交</el-button>
            <el-button
              v-if="row.STATUS === 1 && canViewAllChecks"
              size="mini"
              type="text"
              icon="el-icon-refresh-left"
              @click.stop="handleWithdraw(row)"
            >撤回</el-button>
            <!-- <el-button
              v-if="row.STATUS === 1"
              size="mini"
              type="text"
              icon="el-icon-circle-check"
              style="color: #67c23a"
              @click.stop="handleApprove(row)"
            >审核</el-button> -->
            <el-button
              v-if="row.STATUS === 0"
              size="mini"
              type="text"
              icon="el-icon-delete"
              style="color: #f56c6c"
              @click.stop="handleDelete(row)"
            >删除</el-button>
          </template>
        </vxe-column>
      </vxe-table>

      <!-- 主表分页 -->
      <vxe-pager
        :current-page="mainTablePage.page"
        :page-size="mainTablePage.size"
        :total="mainTablePage.total"
        :page-sizes="[10, 20, 50, 100]"
        size="mini"
        @page-change="onMainTablePageChange"
        style="margin-bottom: 8px"
      />

      <!-- 明细表：盘点品种列表 -->
      <div style="margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
        <div style="font-weight: bold; font-size: 14px; color: #333; height: 28px;">
          <i class="el-icon-document" style="margin-right: 4px" />
          盘点明细
          <span v-if="currentMainRow" style="font-weight: normal; color: #666; font-size: 13px; margin-left: 8px">
            — {{ currentMainRow.DEPT_TWO_NAME }} / {{ currentMainRow.PERIOD_YM }}
          </span>
          <span v-else style="font-weight: normal; color: #aaa; font-size: 12px; margin-left: 8px">（请在上方选择一条盘点单）</span>
        </div>
        <!-- 明细搜索 -->
        <el-form :inline="true" size="mini" v-if="currentMainRow" style="margin: 0" @keyup.enter.native="searchDetail">
          <el-form-item label="品种名称" style="margin-bottom: 0">
            <el-input
              v-model="detailFilter.VARIETIE_NAME"
              placeholder="品种名称"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="品种编码" style="margin-bottom: 0">
            <el-input
              v-model="detailFilter.VARIETIE_CODE_NEW"
              placeholder="品种编码"
              clearable
              style="width: 130px"
            />
          </el-form-item>
          <el-form-item style="margin-bottom: 0">
            <el-button type="primary" icon="el-icon-search" size="mini" @click="searchDetail">查询</el-button>
            <el-button icon="el-icon-refresh" size="mini" @click="resetDetail">重置</el-button>
            <el-button type="success" icon="el-icon-download" size="mini" :loading="exportLoading" @click="exportDetail">导出</el-button>
            <el-button
              v-if="currentMainRow && currentMainRow.STATUS === 0"
              type="warning"
              icon="el-icon-upload2"
              size="mini"
              :loading="importLoading"
              @click="triggerImport"
            >导入</el-button>
            <el-dropdown
              v-if="currentMainRow && currentMainRow.STATUS === 0"
              size="mini"
              split-button
              type="info"
              :disabled="lastStockImportLoading"
              @click="triggerLastStockImport"
              @command="handleLastStockCommand"
              style="margin-left: 4px"
            >
              {{ lastStockImportLoading ? '导入中...' : '导入上期库存' }}
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="download"><i class="el-icon-download" /> 下载模板</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <input ref="importInput" type="file" accept=".xlsx" style="display:none" @change="handleImportFile" />
            <input ref="lastStockImportInput" type="file" accept=".xlsx" style="display:none" @change="handleLastStockImportFile" />
          </el-form-item>
        </el-form>
      </div>

      <div style="height: calc(100vh - 560px);">
      <vxe-table
        ref="detailTable"
        :data="detailTableData"
        :loading="detailTableLoading"
        border
        resizable
        size="mini"
        height="100%"
        :row-config="{ isHover: true }"
        :edit-config="{ trigger: 'dblclick', mode: 'cell', showStatus: true, activeMethod: detailEditActiveMethod }"
        @edit-closed="onDetailEditClosed"
      >
        <vxe-column type="seq" title="序号" width="55" align="center" />
        <vxe-column field="VARIETIE_CODE_NEW" title="品种编码" width="120" />
        <vxe-column field="CLASSIFIC_PROPERTIES" title="耗材/试剂" width="110" align="left" :formatter="formatterClassificProperties" />
        <vxe-column field="CHARGING_CODE" title="计费编码" width="120" />
        <vxe-column field="IS_CHARGE" title="是否收费" width="80" align="center" :formatter="({ cellValue }) => cellValue === 1 ? '是' : cellValue === 0 ? '否' : ''" />
        <vxe-column field="VARIETIE_NAME" title="品种名称" min-width="192" show-overflow />
        <vxe-column field="SPECIFICATION_OR_TYPE" title="规格型号" min-width="160" show-overflow />
        <vxe-column field="MANUFACTURING_ENT_NAME" title="厂家" width="160" show-overflow />
        <vxe-column field="PRICE" title="SPD单价" width="80" align="right" :formatter="formatterPrice" />
        <vxe-column field="UNIT" title="SPD单位" width="80" align="center" />
        <vxe-column field="HIS_UNIT" title="计费单位" width="80" align="center" />
        <vxe-column field="HIS_ZHB" title="转换比" width="80" align="center" />
        <vxe-column field="LAST_STOCK_QTY" title="上期库存" width="80" align="right" footer-align="right" />
        <vxe-column field="IN_QTY" title="入库数" width="80" align="right" footer-align="right" />
        <vxe-column v-if="false" field="ISSUE_QTY" title="领用数" width="100" align="right" footer-align="right" :edit-render="{}">
          <template #edit="{ row }">
            <el-input-number
              v-model="row.ISSUE_QTY"
              :precision="0"
              :step="1"
              :min="0"
              size="mini"
              controls-position="right"
              style="width: 100%"
            />
          </template>
        </vxe-column>
        <vxe-column field="RETURN_QTY" title="退还数" width="80" align="right" footer-align="right" />
        <vxe-column field="CURRENT_STOCK_QTY" title="本期库存" width="80" align="right" footer-align="right" />
        <vxe-column field="ACTUAL_STOCK_QTY" width="100" align="right" footer-align="right" :edit-render="{}">
          <template #header>
            <span style="color: #f56c6c">实存数</span>
          </template>
          <template #edit="{ row }">
            <el-input-number
              v-model="row.ACTUAL_STOCK_QTY"
              :precision="0"
              :step="1"
              :min="0"
              size="mini"
              controls-position="right"
              style="width: 100%"
            />
          </template>
        </vxe-column>
        <vxe-column field="CHARGING_QTY" width="80" align="right" footer-align="right">
          <template #header>
            <span style="color: #f56c6c">计费数量</span>
          </template>
          <template #default="{ row }">
            <span class="charging-qty-blue">{{ row.CHARGING_QTY }}</span>
          </template>
        </vxe-column>
        <vxe-column v-if="showProfitLoss" field="PROFIT_LOSS_NUMBER" width="80" align="right" footer-align="right">
          <template #header>
            <span style="color: #f56c6c">盈亏数</span>
          </template>
          <template #default="{ row }">
            <span
              v-if="!isNonCharge(row)"
              :class="{
                'profit-loss-positive': Number(row.PROFIT_LOSS_NUMBER) > 0,
                'profit-loss-negative': Number(row.PROFIT_LOSS_NUMBER) < 0
              }"
            >{{ row.PROFIT_LOSS_NUMBER }}</span>
          </template>
        </vxe-column>
        <vxe-column field="IS_IN_CABINET" title="是否入柜" width="100" align="center" :formatter="formatterInCabinet" :edit-render="{}">
          <template #edit="{ row }">
            <el-select v-model="row.IS_IN_CABINET" size="mini" clearable style="width: 100%">
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
          </template>
        </vxe-column>
        <vxe-column field="PROFIT_LOSS_REMARK" min-width="150" show-overflow :edit-render="{}">
          <template #header>
            <span style="color: #f56c6c">盈亏备注</span>
          </template>
          <template #edit="{ row }">
            <el-input
              v-model="row.PROFIT_LOSS_REMARK"
              size="mini"
              maxlength="500"
              clearable
            />
          </template>
        </vxe-column>
        <vxe-column title="操作" width="80" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="currentMainRow && currentMainRow.STATUS === 0"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click.stop="openDetailEditDialog(row)"
            >填写</el-button>
          </template>
        </vxe-column>
      </vxe-table>
      </div>

      <!-- 明细表分页 -->
      <vxe-pager
        :current-page="detailTablePage.page"
        :page-size="detailTablePage.size"
        :total="detailTablePage.total"
        :page-sizes="[50, 100, 200, 500]"
        size="mini"
        @page-change="onDetailTablePageChange"
        style="margin-top: 8px"
      />
    </el-card>

    <!-- 新建/修改盘点单对话框 -->
    <el-dialog
      :title="isEditMode ? '修改盘点单' : '新建盘点单'"
      :visible.sync="checkDialogVisible"
      width="520px"
      :close-on-click-modal="false"
      @close="closeCheckDialog"
    >
      <el-form
        ref="checkForm"
        :model="checkFormData"
        :rules="checkFormRules"
        label-width="110px"
        size="small"
      >
        <el-form-item label="期数">
          <el-input
            v-model="checkFormData.PERIOD_YM"
            disabled
          />
        </el-form-item>
        <el-form-item label="盘点科室">
          <el-input :value="isEditMode ? checkFormData.DEPT_TWO_NAME : deptName" disabled />
        </el-form-item>
        <el-form-item label="盘点类型" prop="CLASSIFIC_PROPERTIES">
          <el-input v-if="isEditMode" :value="formatterClassificProperties({ cellValue: checkFormData.CLASSIFIC_PROPERTIES })" disabled />
          <el-radio-group v-else v-model="checkFormData.CLASSIFIC_PROPERTIES">
            <el-radio :label="1">耗材盘点单</el-radio>
            <el-radio :label="2">试剂盘点单</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="库区">
          <el-input
            v-if="isEditMode"
            :value="(checkFormData.REGION_CODE == null || checkFormData.REGION_CODE === 0 || checkFormData.REGION_CODE === '0') ? '无库区' : regionLabel(checkFormData.REGION_CODE)"
            disabled
          />
          <el-select
            v-else
            v-model="checkFormData.REGION_CODE"
            clearable
            :placeholder="regions.length > 0 ? '请选择库区' : '暂无库区'"
            style="width: 100%"
            :loading="regionLoading"
            :disabled="!regions.length"
          >
            <el-option
              v-for="region in regions"
              :key="region.value"
              :label="region.label"
              :value="region.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="checkFormData.REMARK"
            type="textarea"
            :rows="2"
            placeholder="备注（可选）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeCheckDialog">取 消</el-button>
        <el-button
          type="primary"
          :loading="checkDialogLoading"
          @click="saveCheck"
        >确 定</el-button>
      </span>
    </el-dialog>

    <!-- 明细填写对话框 -->
    <el-dialog
      title="填写盘点数据"
      :visible.sync="detailDialogVisible"
      width="480px"
      :close-on-click-modal="false"
      @close="closeDetailDialog"
    >
      <el-form
        ref="detailForm"
        :model="detailFormData"
        label-width="100px"
        size="small"
      >
        <el-form-item label="品种名称">
          <el-input :value="detailFormData.VARIETIE_NAME" disabled />
        </el-form-item>
        <el-form-item label="规格型号">
          <el-input :value="detailFormData.SPECIFICATION_OR_TYPE" disabled />
        </el-form-item>
        <el-form-item label="本期库存">
          <el-input :value="detailFormData.CURRENT_STOCK_QTY" disabled />
        </el-form-item>
        <el-form-item label="领用数" prop="ISSUE_QTY" v-if="false">
          <el-input-number
            v-model="detailFormData.ISSUE_QTY"
            :precision="0"
            :step="1"
            :min="0"
            style="width: 100%"
            placeholder="请输入领用数量"
          />
        </el-form-item>
        <el-form-item label="实存数" prop="ACTUAL_STOCK_QTY">
          <el-input-number
            v-model="detailFormData.ACTUAL_STOCK_QTY"
            :precision="0"
            :step="1"
            :min="0"
            style="width: 100%"
            placeholder="请输入实际库存数量"
            @change="calcProfitLoss"
          />
        </el-form-item>
        <el-form-item label="盈亏数" v-if="false">
          <el-input
            :value="detailFormData.PROFIT_LOSS_NUMBER !== undefined && detailFormData.PROFIT_LOSS_NUMBER !== null ? detailFormData.PROFIT_LOSS_NUMBER : '—'"
            disabled
            :style="{ color: detailFormData.PROFIT_LOSS_NUMBER > 0 ? '#67c23a' : detailFormData.PROFIT_LOSS_NUMBER < 0 ? '#f56c6c' : '' }"
          />
        </el-form-item>
        <el-form-item label="是否入柜">
          <el-radio-group v-model="detailFormData.IS_IN_CABINET">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="盈亏备注">
          <el-input
            v-model="detailFormData.PROFIT_LOSS_REMARK"
            type="textarea"
            :rows="2"
            placeholder="盈亏原因说明（可选）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeDetailDialog">取 消</el-button>
        <el-button
          type="primary"
          :loading="detailDialogLoading"
          @click="saveDetail"
        >保 存</el-button>
      </span>
    </el-dialog>

    <el-dialog
      title="库房申领记录查询"
      :visible.sync="applyRecordVisible"
      width="92%"
      top="4vh"
      append-to-body
      @opened="searchApplyRecord"
    >
      <el-form :model="applyRecordQuery" :inline="true" size="mini" @keyup.enter.native="searchApplyRecord">
        <el-form-item label="申领时间">
          <el-date-picker
            v-model="applyRecordQuery.dateRange"
            type="daterange"
            value-format="yyyy-MM-dd"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="科室" v-if="canViewAllChecks">
          <el-select
            v-model="applyRecordQuery.DEPT_TWO_CODE"
            filterable
            clearable
            placeholder="全部科室"
            style="width: 170px"
          >
            <el-option
              v-for="item in deptOptions"
              :key="item.Dept_Two_Code"
              :label="item.Dept_Two_Name"
              :value="item.Dept_Two_Code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申领单号">
          <el-input v-model="applyRecordQuery.PLAN_NUM" clearable placeholder="申领单号" style="width: 150px" />
        </el-form-item>
        <el-form-item label="申领人">
          <el-input v-model="applyRecordQuery.APPLY_MAN" clearable placeholder="账号或姓名" style="width: 140px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="searchApplyRecord">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetApplyRecord">重置</el-button>
          <el-button type="success" icon="el-icon-download" :loading="applyRecordExporting" @click="exportApplyRecord">后端导出</el-button>
        </el-form-item>
      </el-form>

      <vxe-table
        :data="applyRecordData"
        :loading="applyRecordLoading"
        border
        resizable
        size="mini"
        height="460"
        show-overflow
      >
        <vxe-column type="seq" title="序号" width="55" align="center" />
        <vxe-column field="SCIENTIFIC_ID" title="类型" width="76" align="center" show-overflow="tooltip">
          <template #default="{ row }">
            {{ row.SCIENTIFIC_ID && row.SCIENTIFIC_ID !== 'null' ? '科研计划' : '普通计划' }}
          </template>
        </vxe-column>
        <vxe-column field="PLAN_NUM" title="申领单号" width="120" align="left" />
        <vxe-column field="STATE" title="状态" width="76" align="center" show-overflow="tooltip">
          <template #default="{ row }">
            <el-tag size="mini" :type="applyRecordStateType(row)">{{ applyRecordStateText(row) }}</el-tag>
          </template>
        </vxe-column>
        <vxe-column field="DEPT_TWO_CODE" title="SPD二级科室编码" width="140" align="left" />
        <vxe-column field="YG_DEPT_CODE" title="远光系统编码" width="130" align="left" />
        <vxe-column field="DEPT_TWO_NAME" title="科室名称" min-width="192" align="left" show-overflow="tooltip" />
        <vxe-column field="STORAGE_NAME" title="库房名称" min-width="120" align="left" />
        <vxe-column field="REGION_NAME" title="库区" width="76" align="left" show-overflow="tooltip" />
        <vxe-column field="OPERATER" title="申领人" width="90" align="center" />
        <vxe-column field="APPLY_ACCOUNT" title="申领人账号" width="110" align="left" />
        <vxe-column field="APPLY_NAME" title="申领人姓名" width="100" align="center" />
        <vxe-column field="PLAN_TIME" title="申领时间" width="155" align="center" :formatter="formatterDateTime" />
        <vxe-column field="APPROVALMAN" title="审批人" width="90" align="center" />
        <vxe-column field="APPROVAL_TIME" title="审批时间" width="155" align="center" :formatter="formatterDateTime" />
        <vxe-column field="BZ" title="备注" min-width="110" show-overflow="tooltip" />
        <vxe-column field="SUM_APPLY_QTY" title="申请总数" width="88" align="right" show-overflow="tooltip" />
        <vxe-column field="QUANITY" title="已收货总数" width="100" align="right" />
      </vxe-table>
      <vxe-pager
        :current-page="applyRecordPage.page"
        :page-size="applyRecordPage.size"
        :total="applyRecordPage.total"
        :page-sizes="[20, 50, 100, 200]"
        size="mini"
        @page-change="onApplyRecordPageChange"
        style="margin-top: 8px"
      />
    </el-dialog>
  </div>
</template>

<script>
import {
  getDeptInventoryCheckList,
  getDeptInventoryCheckPeriodList,
  addDeptInventoryCheck,
  updateDeptInventoryCheck,
  updateDeptInventoryCheckStatus,
  deleteDeptInventoryCheck,
  getDeptInventoryCheckDetailList,
  updateDeptInventoryCheckDetail,
  batchUpdateDeptInventoryCheckDetail,
  importLastStockQty,
  getDeptTwoOptions,
  getDeptApplyRecordList,
  exportDeptApplyRecordList,
  exportDeptInventoryCheckList
} from '@/api/KSInventory/DeptInventoryCheck';
import { getDeptTwoRegion2 } from '@/api/KSInventory/KSDepartmentalPlan';
import { reloadPageTab } from '@/utils/page-tab-util';
import { BACK_BASE_URL } from '@/config/setting';

export default {
  name: 'DeptInventoryCheck',
  data() {
    return {
      // 搜索表单
      searchForm: {
        PERIOD_YM: '',
        DEPT_TWO_CODE: '',
        DEPT_TWO_NAME: '',
        STATUS: '',
        CLASSIFIC_PROPERTIES: null,
        CHECK_START_TIME_BEGIN: '',
        CHECK_START_TIME_END: ''
      },
      periodOptions: [],
      deptOptions: [],
      deptLoading: false,
      // 主表
      mainTableData: [],
      mainTableLoading: false,
      mainExportLoading: false,
      mainTablePage: { page: 1, size: 20, total: 0 },
      currentMainRow: null,
      // 明细表
      detailTableData: [],
      detailTableLoading: false,
      detailTablePage: { page: 1, size: 100, total: 0 },
      detailFilter: {
        VARIETIE_NAME: '',
        VARIETIE_CODE_NEW: ''
      },
      detailInlineSavingMap: {},
      // 盘点单对话框
      checkDialogVisible: false,
      checkDialogLoading: false,
      isEditMode: false,
      regions: [],
      regionLoading: false,
      checkFormData: {
        ID: null,
        PERIOD_YM: '',
        CHECK_START_TIME: '',
        CHECK_END_TIME: '',
        REGION_CODE: '',
        CLASSIFIC_PROPERTIES: null,
        REMARK: ''
      },
      checkFormRules: {
        CLASSIFIC_PROPERTIES: [{
          validator: (rule, value, callback) => {
            if (!this.isEditMode && value !== 1 && value !== 2) {
              callback(new Error('请选择创建耗材盘点单或试剂盘点单'));
            } else {
              callback();
            }
          },
          trigger: 'change'
        }]
      },
      // 明细填写对话框
      detailDialogVisible: false,
      detailDialogLoading: false,
      exportLoading: false,
      importLoading: false,
      lastStockImportLoading: false,
      detailFormData: {
        ID: null,
        VARIETIE_NAME: '',
        SPECIFICATION_OR_TYPE: '',
        CURRENT_STOCK_QTY: null,
        ACTUAL_STOCK_QTY: null,
        ISSUE_QTY: null,
        PROFIT_LOSS_NUMBER: null,
        IS_IN_CABINET: 0,
        PROFIT_LOSS_REMARK: ''
      },
      applyRecordVisible: false,
      applyRecordLoading: false,
      applyRecordExporting: false,
      applyRecordData: [],
      applyRecordPage: { page: 1, size: 20, total: 0 },
      applyRecordQuery: {
        dateRange: [],
        DEPT_TWO_CODE: '',
        PLAN_NUM: '',
        APPLY_MAN: ''
      }
    };
  },
  computed: {
    deptName() {
      return this.$store.state.user.info?.DeptNow?.Dept_Two_Name || '';
    },
    deptCode() {
      return this.$store.state.user.info?.DeptNow?.Dept_Two_Code || '';
    },
    showProfitLoss() {
      return String(this.deptCode) !== '2800';
    },
    canViewAllChecks() {
      const groupName = this.$store.state.user.info?.Group_Name || '';
      return groupName === '医学装备部' || groupName === '超级管理员';
    }
  },
  methods: {
    // ——————————————————— 搜索 ———————————————————
    search() {
      this.mainTablePage.page = 1;
      this.clearDetailTable();
      this.loadMainTableData();
    },
    defaultApplyRecordQuery() {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const pad = (n) => (n < 10 ? '0' + n : '' + n);
      const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      return {
        dateRange: [fmt(start), fmt(now)],
        DEPT_TWO_CODE: this.canViewAllChecks ? '' : this.deptCode,
        PLAN_NUM: '',
        APPLY_MAN: ''
      };
    },
    openApplyRecordDialog() {
      this.applyRecordQuery = this.defaultApplyRecordQuery();
      this.applyRecordPage.page = 1;
      this.applyRecordData = [];
      this.applyRecordPage.total = 0;
      this.applyRecordVisible = true;
    },
    searchApplyRecord() {
      this.applyRecordPage.page = 1;
      this.loadApplyRecord();
    },
    resetApplyRecord() {
      this.applyRecordQuery = this.defaultApplyRecordQuery();
      this.searchApplyRecord();
    },
    onApplyRecordPageChange({ currentPage, pageSize }) {
      this.applyRecordPage.page = currentPage;
      this.applyRecordPage.size = pageSize;
      this.loadApplyRecord();
    },
    async exportApplyRecord() {
      if (this.applyRecordExporting) return;
      this.applyRecordExporting = true;
      try {
        const range = this.applyRecordQuery.dateRange || [];
        const blob = await exportDeptApplyRecordList({
          DEPT_TWO_CODE: this.canViewAllChecks ? (this.applyRecordQuery.DEPT_TWO_CODE || '') : this.deptCode,
          PLAN_NUM: this.applyRecordQuery.PLAN_NUM,
          APPLY_MAN: this.applyRecordQuery.APPLY_MAN,
          START_TIME: range[0] || '', END_TIME: range[1] || ''
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = '库房申领记录.xlsx';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.$message.success('导出成功');
      } catch (error) {
        this.$message.error(error.message || '导出失败');
      } finally {
        this.applyRecordExporting = false;
      }
    },
    async loadApplyRecord() {
      this.applyRecordLoading = true;
      try {
        const range = this.applyRecordQuery.dateRange || [];
        const res = await getDeptApplyRecordList({
          page: this.applyRecordPage.page,
          size: this.applyRecordPage.size,
          DEPT_TWO_CODE: this.canViewAllChecks
            ? (this.applyRecordQuery.DEPT_TWO_CODE || '')
            : this.deptCode,
          PLAN_NUM: this.applyRecordQuery.PLAN_NUM,
          APPLY_MAN: this.applyRecordQuery.APPLY_MAN,
          START_TIME: range[0] || '',
          END_TIME: range[1] || ''
        });
        this.applyRecordData = res.result || [];
        this.applyRecordPage.total = res.total || 0;
      } catch (error) {
        this.$message.error(error.message || '查询申领记录失败');
      } finally {
        this.applyRecordLoading = false;
      }
    },
    applyRecordStateText(row) {
      const left = Number(row.SUM_LEFT_APPLY_QTY);
      const apply = Number(row.SUM_APPLY_QTY);
      const state = String(row.STATE);
      if (state === '0') return '新增';
      if (state === '1') return '已提交';
      if (state === '2') return '配送中';
      if (state === '5') return '已审核';
      if (state === '-6') return '未审批';
      if (state === '10') return '强制结束';
      if ((state === '6' || state === '4') && left === apply) return '已审批';
      if (left > 0 && left !== apply) return '未收全';
      if (left === 0) return '已收全';
      return state;
    },
    applyRecordStateType(row) {
      const text = this.applyRecordStateText(row);
      if (text === '已收全' || text === '已审批') return 'success';
      if (text === '未收全' || text === '未审批' || text === '强制结束') return 'danger';
      if (text === '已提交') return 'warning';
      return 'info';
    },
    reset() {
      this.searchForm = {
        PERIOD_YM: '',
        DEPT_TWO_CODE: '',
        DEPT_TWO_NAME: '',
        STATUS: '',
        CLASSIFIC_PROPERTIES: null,
        CHECK_START_TIME_BEGIN: '',
        CHECK_START_TIME_END: ''
      };
      this.mainTablePage.page = 1;
      this.clearDetailTable();
      this.loadMainTableData();
    },

    clearDetailTable() {
      this.currentMainRow = null;
      this.detailTableData = [];
      this.detailTablePage.total = 0;
      this.detailTablePage.page = 1;
      this.detailFilter = { VARIETIE_NAME: '', VARIETIE_CODE_NEW: '' };
    },

    // ——————————————————— 主表 ———————————————————
    async loadPeriodOptions() {
      try {
        const res = await getDeptInventoryCheckPeriodList();
        this.periodOptions = (res.result || []).filter(item => !!item && !!item.PERIOD_YM);
      } catch (error) {
        this.periodOptions = [];
      }
    },
    async loadDeptOptions() {
      if (!this.canViewAllChecks) return;
      this.deptLoading = true;
      try {
        const res = await getDeptTwoOptions();
        this.deptOptions = (res.result || []).filter(item => !!item && !!item.Dept_Two_Code);
      } catch (error) {
        this.deptOptions = [];
      } finally {
        this.deptLoading = false;
      }
    },
    async loadMainTableData() {
      this.mainTableLoading = true;
      try {
        const params = {
          ...this.searchForm,
          DEPT_TWO_CODE: this.canViewAllChecks ? (this.searchForm.DEPT_TWO_CODE || '') : this.deptCode,
          page: this.mainTablePage.page,
          size: this.mainTablePage.size
        };
        const res = await getDeptInventoryCheckList(params);
        this.mainTableData = res.result || [];
        this.mainTablePage.total = res.total || 0;
      } catch (error) {
        this.$message.error(error.message || '加载数据失败');
      } finally {
        this.mainTableLoading = false;
      }
    },
    async exportMainList() {
      if (this.mainExportLoading) return;
      this.mainExportLoading = true;
      try {
        const params = {
          ...this.searchForm,
          DEPT_TWO_CODE: this.canViewAllChecks
            ? (this.searchForm.DEPT_TWO_CODE || '')
            : this.deptCode
        };
        const blob = await exportDeptInventoryCheckList(params);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const periodPart = this.searchForm.PERIOD_YM
          ? String(this.searchForm.PERIOD_YM).replace(/[\\/:*?"<>|]/g, '-')
          : this.$moment().format('YYYYMMDD');
        link.href = url;
        link.download = `科室盘点单汇总_${periodPart}.xlsx`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.$message.success('导出成功');
      } catch (error) {
        this.$message.error(error.message || '导出失败');
      } finally {
        this.mainExportLoading = false;
      }
    },
    onMainTablePageChange({ currentPage, pageSize }) {
      this.mainTablePage.page = currentPage;
      this.mainTablePage.size = pageSize;
      this.loadMainTableData();
    },
    onMainTableCurrentChange({ row }) {
      this.currentMainRow = row;
      this.detailTablePage.page = 1;
      this.detailFilter = { VARIETIE_NAME: '', VARIETIE_CODE_NEW: '' };
      this.loadDetailTableData();
    },
    // ——————————————————— 明细表 ———————————————————
    searchDetail() {
      this.detailTablePage.page = 1;
      this.loadDetailTableData();
    },
    resetDetail() {
      this.detailFilter = { VARIETIE_NAME: '', VARIETIE_CODE_NEW: '' };
      this.detailTablePage.page = 1;
      this.loadDetailTableData();
    },
    async loadDetailTableData() {
      if (!this.currentMainRow) {
        this.detailTableData = [];
        this.detailTablePage.total = 0;
        return;
      }
      this.detailTableLoading = true;
      try {
        const params = {
          CHECK_ID: this.currentMainRow.ID,
          ...this.detailFilter,
          page: this.detailTablePage.page,
          size: this.detailTablePage.size
        };
        const res = await getDeptInventoryCheckDetailList(params);
        this.detailTableData = res.result || [];
        this.detailTablePage.total = res.total || 0;
      } catch (error) {
        this.$message.error(error.message || '加载明细数据失败');
      } finally {
        this.detailTableLoading = false;
      }
    },
    onDetailTablePageChange({ currentPage, pageSize }) {
      this.detailTablePage.page = currentPage;
      this.detailTablePage.size = pageSize;
      this.loadDetailTableData();
    },
    detailEditActiveMethod({ row, column }) {
      if (!this.currentMainRow || this.currentMainRow.STATUS !== 0) return false;
      return ['ISSUE_QTY', 'ACTUAL_STOCK_QTY', 'IS_IN_CABINET', 'PROFIT_LOSS_REMARK'].includes(column.field);
    },
    async onDetailEditClosed({ row, column }) {
      if (!row || !column) return;
      if (!this.currentMainRow || this.currentMainRow.STATUS !== 0) return;
      if (!['ISSUE_QTY', 'ACTUAL_STOCK_QTY', 'IS_IN_CABINET', 'PROFIT_LOSS_REMARK'].includes(column.field)) return;

      const savingKey = `${row.ID}_${column.field}`;
      if (this.detailInlineSavingMap[savingKey]) return;
      this.$set(this.detailInlineSavingMap, savingKey, true);
      try {
        await updateDeptInventoryCheckDetail({
          ID: row.ID,
          ACTUAL_STOCK_QTY: row.ACTUAL_STOCK_QTY,
          ISSUE_QTY: row.ISSUE_QTY,
          PROFIT_LOSS_REMARK: row.PROFIT_LOSS_REMARK,
          IS_IN_CABINET: row.IS_IN_CABINET
        });
        // this.loadDetailTableData();
      } catch (error) {
        this.$message.error(error.message || '明细更新失败');
      } finally {
        this.$set(this.detailInlineSavingMap, savingKey, false);
      }
    },

    // —————————————————————— 导出明细 ——————————————————————
    async exportDetail() {
      if (!this.currentMainRow) return;
      this.exportLoading = true;
      try {
        const params = { CHECK_ID: this.currentMainRow.ID, ...this.detailFilter, page: 1, size: 99999 };
        const res = await getDeptInventoryCheckDetailList(params);
        const allData = res.result || [];
        const r = this.currentMainRow;
        const checkTypeName = this.formatterClassificProperties({ cellValue: r.CLASSIFIC_PROPERTIES });

        const ExcelJS = (await import('exceljs')).default;
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('盘点明细');

        const includeProfitLoss = this.showProfitLoss;
        const headers = ['盘点单明细ID', '上期库存', '入库数', '退还数', '本期库存', '实存数', '计费数量']
          .concat(includeProfitLoss ? ['盈亏数'] : [])
          .concat(['品种编码', '品种名称', '规格型号', '计费编码', '是否收费', 'SPD单位', '计费单位', '厂家', 'SPD单价', '转换比', '是否入柜', '盈亏备注']);
        const colCount = headers.length;
        const colWidths = [14, 10, 10, 10, 10, 10, 10]
          .concat(includeProfitLoss ? [10] : [])
          .concat([16, 30, 20, 14, 10, 10, 10, 30, 10, 10, 10, 20]);
        sheet.columns = colWidths.map(w => ({ width: w }));

        const thinBorder = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };

        // 第1行：标题
        const titleRow = sheet.addRow([`${r.DEPT_TWO_NAME}${checkTypeName}盘点单 - ${r.PERIOD_YM}期`]);
        sheet.mergeCells(1, 1, 1, colCount);
        titleRow.height = 30;
        const titleCell = titleRow.getCell(1);
        titleCell.font = { bold: true, size: 14 };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

        // 第2行：盘点时间 + 盘点人
        const timeStr = `盘点时间：${r.CREATE_TIME ? this.$moment(r.CREATE_TIME).format('YYYY-MM-DD HH:mm:ss') : ''}`;
        const personStr = `盘点人：${r.CREATE_MAN || ''}`;
        const infoData = [timeStr, ...Array(colCount - 2).fill(null), personStr];
        const infoRow = sheet.addRow(infoData);
        infoRow.height = 20;
        infoRow.getCell(1).alignment = { horizontal: 'left', vertical: 'middle' };
        infoRow.getCell(colCount).alignment = { horizontal: 'left', vertical: 'middle' };

        // 第3行：列头
        const headerRow = sheet.addRow(headers);
        headerRow.height = 22;
        headerRow.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: false };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
          cell.border = thinBorder;
        });

        // 数据行
        allData.forEach(d => {
          const rowData = [
            d.ID, d.LAST_STOCK_QTY, d.IN_QTY,
            d.RETURN_QTY != null ? -d.RETURN_QTY : '',
            d.CURRENT_STOCK_QTY, d.ACTUAL_STOCK_QTY, d.CHARGING_QTY
          ];
          if (includeProfitLoss) {
            rowData.push(this.isNonCharge(d) ? '' : d.PROFIT_LOSS_NUMBER);
          }
          rowData.push(
            d.VARIETIE_CODE_NEW, d.VARIETIE_NAME,
            d.SPECIFICATION_OR_TYPE, d.CHARGING_CODE != null ? d.CHARGING_CODE : '',
            d.IS_CHARGE === 1 ? '是' : d.IS_CHARGE === 0 ? '否' : '',
            d.UNIT, d.HIS_UNIT, d.MANUFACTURING_ENT_NAME, d.PRICE,
            d.HIS_ZHB != null ? d.HIS_ZHB : '',
            d.IS_IN_CABINET === 1 ? '是' : d.IS_IN_CABINET === 0 ? '否' : '',
            d.PROFIT_LOSS_REMARK
          );
          const dataRow = sheet.addRow(rowData);
          dataRow.height = 18;
          dataRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: colNumber >= 2 && colNumber <= 9 ? 'right' : 'left' };
          });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${checkTypeName}盘点明细_${r.DEPT_TWO_NAME}_${r.PERIOD_YM}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        this.$message.error(error.message || '导出失败');
      } finally {
        this.exportLoading = false;
      }
    },

    // —————————————————————— 导入回填 ——————————————————————
    triggerImport() {
      this.$refs.importInput.value = '';
      this.$refs.importInput.click();
    },
    async handleImportFile(event) {
      const file = event.target.files[0];
      if (!file) return;
      this.importLoading = true;
      try {
        const XLSX = await import('xlsx');
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        // header:1 返回二维数组；前3行是标题/信息/列头行
        const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
        const headerRow = aoa[2] || [];
        const findColIndex = (name, fallback) => {
          const idx = headerRow.findIndex(h => String(h || '').trim() === name);
          return idx >= 0 ? idx : fallback;
        };
        const idxId = findColIndex('盘点单明细ID', 0);
        const idxActualStockQty = findColIndex('实存数', 4);
        const idxInCabinet = findColIndex('是否入柜', 13);
        const idxProfitLossRemark = findColIndex('盈亏备注', 14);
        const items = [];
        for (let i = 3; i < aoa.length; i++) {
          const row = aoa[i];
          if (!row || row[idxId] == null) continue;
          const id = parseInt(row[idxId]);
          if (isNaN(id) || id <= 0) continue;
          const toNum = (v) => (v !== null && v !== '' && !isNaN(parseFloat(v)) ? parseFloat(v) : null);
          const toInCabinet = (v) => { if (v === '是' || v === 1) return 1; if (v === '否' || v === 0) return 0; return null; };
          items.push({
            ID: id,
            ACTUAL_STOCK_QTY: toNum(row[idxActualStockQty]),         // 实存数
            IS_IN_CABINET: toInCabinet(row[idxInCabinet]),           // 是否入柜
            PROFIT_LOSS_REMARK: (row[idxProfitLossRemark] != null && row[idxProfitLossRemark] !== '') ? String(row[idxProfitLossRemark]) : null  // 盈亏备注
          });
        }
        if (items.length === 0) {
          this.$message.warning('未读取到有效数据，请确认文件格式正确');
          return;
        }
        await this.$confirm(`将更新 ${items.length} 条明细数据，确认导入？`, '导入确认', {
          confirmButtonText: '确认导入',
          cancelButtonText: '取消',
          type: 'warning'
        });
        const res = await batchUpdateDeptInventoryCheckDetail(items);
        this.$message.success(res.msg || '导入成功');
        this.loadDetailTableData();
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.message || '导入失败');
        }
      } finally {
        this.importLoading = false;
      }
    },

    // —————————————————————— 导入上期库存 ——————————————————————
    handleLastStockCommand(command) {
      if (command === 'download') {
        this.downloadLastStockTemplate();
      } else if (command === 'import') {
        this.triggerLastStockImport();
      }
    },
    async downloadLastStockTemplate() {
      try {
        const ExcelJS = (await import('exceljs')).default;
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('上期库存模板');
        sheet.columns = [{ width: 22 }, { width: 14 }];
        const thinBorder = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
        const headerRow = sheet.addRow(['品种编码', '上期库存']);
        headerRow.height = 22;
        headerRow.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
          cell.border = thinBorder;
        });
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '上期库存导入模板.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        this.$message.error(error.message || '下载模板失败');
      }
    },
    triggerLastStockImport() {
      this.$refs.lastStockImportInput.value = '';
      this.$refs.lastStockImportInput.click();
    },
    async handleLastStockImportFile(event) {
      const file = event.target.files[0];
      if (!file) return;
      this.lastStockImportLoading = true;
      try {
        const XLSX = await import('xlsx');
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        // 第1行为列头，从第2行开始读数据
        const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
        const items = [];
        for (let i = 1; i < aoa.length; i++) {
          const row = aoa[i];
          if (!row || row[0] == null || String(row[0]).trim() === '') continue;
          const code = String(row[0]).trim();
          const qty = (row[1] !== null && row[1] !== '' && !isNaN(parseFloat(row[1]))) ? parseFloat(row[1]) : 0;
          items.push({ VARIETIE_CODE_NEW: code, LAST_STOCK_QTY: qty });
        }
        if (items.length === 0) {
          this.$message.warning('未读取到有效数据，请确认文件格式正确（列A：品种编码，列B：上期库存）');
          return;
        }
        await this.$confirm(`读取到 ${items.length} 条品种数据，确认导入上期库存？（已存在的品种编码将自动跳过）`, '导入确认', {
          confirmButtonText: '确认导入',
          cancelButtonText: '取消',
          type: 'warning'
        });
        const res = await importLastStockQty(this.currentMainRow.ID, items);
        this.$message.success(res.msg || '导入成功');
        this.loadDetailTableData();
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.message || '导入失败');
        }
      } finally {
        this.lastStockImportLoading = false;
      }
    },

    // ——————————————————— 盘亏异常着色 ———————————————————
    isProfitLossAbnormal(row) {
      if (row.ACTUAL_STOCK_QTY === null || row.ACTUAL_STOCK_QTY === undefined) return false;
      if (row.CURRENT_STOCK_QTY === null || row.CURRENT_STOCK_QTY === undefined) return false;
      return Number(row.ACTUAL_STOCK_QTY) !== Number(row.CURRENT_STOCK_QTY);
    },

    // ——————————————————— 库区 ———————————————————
    async fetchRegions(autoDefault = false) {
      this.regionLoading = true;
      try {
        const res = await getDeptTwoRegion2({
          deptTwoCode: this.deptCode,
          type: 0,
          account: this.$store.state.user.info?.UserName || ''
        });
        if (res && res.result) {
          this.regions = (res.result || []).filter(item => item.IS_CABINET != 1).map(item => ({
            label: item.REGION_NAME,
            value: item.REGION_CODE
          }));
        } else {
          this.regions = [];
        }
        if (autoDefault && this.regions.length === 0) {
          this.checkFormData.REGION_CODE = 0;
        }
      } catch (error) {
        this.$message.error('获取库区列表失败');
        this.regions = [];
        if (autoDefault) {
          this.checkFormData.REGION_CODE = 0;
        }
      } finally {
        this.regionLoading = false;
      }
    },

    // ——————————————————— 下载上期库存表 ———————————————————
    downloadLastStockFile() {
      var url = `${BACK_BASE_URL}/ZL/科室耗材目录.xlsx`;
      window.open(url.replace('/undefined', ''));
    },

    // ——————————————————— 新建/修改盘点单 ———————————————————
    openCreateDialog() {
      this.isEditMode = false;
      const periodYm = this.$moment().format('YYYY-MM-DD HH:mm:ss');
      this.checkFormData = { ID: null, PERIOD_YM: periodYm, DEPT_TWO_CODE: this.deptCode, DEPT_TWO_NAME: this.deptName, CHECK_START_TIME: '', CHECK_END_TIME: '', REGION_CODE: null, CLASSIFIC_PROPERTIES: null, REMARK: '' };
      this.$nextTick(() => { this.$refs.checkForm && this.$refs.checkForm.clearValidate(); });
      this.checkDialogVisible = true;
    },
    openEditDialog(row) {
      this.isEditMode = true;
      this.checkFormData = {
        ID: row.ID,
        DEPT_TWO_CODE: row.DEPT_TWO_CODE || '',
        CLASSIFIC_PROPERTIES: row.CLASSIFIC_PROPERTIES != null ? Number(row.CLASSIFIC_PROPERTIES) : null,
        DEPT_TWO_NAME: row.DEPT_TWO_NAME || '',
        PERIOD_YM: row.PERIOD_YM || '',
        CHECK_START_TIME: row.CHECK_START_TIME || '',
        CHECK_END_TIME: row.CHECK_END_TIME || '',
        REGION_CODE: row.REGION_CODE != null ? row.REGION_CODE : null,
        REMARK: row.REMARK || ''
      };
      this.$nextTick(() => { this.$refs.checkForm && this.$refs.checkForm.clearValidate(); });
      this.checkDialogVisible = true;
    },
    closeCheckDialog() {
      this.checkDialogVisible = false;
      this.$refs.checkForm && this.$refs.checkForm.resetFields();
    },
    saveCheck() {
      this.$refs.checkForm.validate(async (valid) => {
        if (!valid) return;
        // 无库区时默认传 0
        if (this.checkFormData.REGION_CODE === null || this.checkFormData.REGION_CODE === undefined) {
          this.checkFormData.REGION_CODE = 0;
        }

        if (!this.isEditMode) {
          // 期数 = 当前完整时间（YYYY-MM-DD HH:mm:ss），CHECK_START_TIME / CHECK_END_TIME 由后端计算
          this.checkFormData.PERIOD_YM = this.$moment().format('YYYY-MM-DD HH:mm:ss');
        }

        this.checkDialogLoading = true;
        try {
          if (this.isEditMode) {
            await updateDeptInventoryCheck(this.checkFormData);
            this.$message.success('修改成功');
          } else {
            await addDeptInventoryCheck(this.checkFormData);
            this.$message.success('新建成功，子表数据已自动生成');
          }
          this.checkDialogVisible = false;
          this.loadMainTableData();
        } catch (error) {
          this.$message.error(error.message || '操作失败');
        } finally {
          this.checkDialogLoading = false;
        }
      });
    },

    // ——————————————————— 状态变更 ———————————————————
    handleSubmit(row) {
      this.$confirm('确认提交该盘点单？提交后不可修改明细内容。', '提示', {
        confirmButtonText: '确认提交',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await updateDeptInventoryCheckStatus(row.ID, 1);
          this.$message.success('提交成功');
          this.loadMainTableData();
          if (this.currentMainRow && this.currentMainRow.ID === row.ID) {
            this.currentMainRow = { ...this.currentMainRow, STATUS: 1 };
          }
        } catch (error) {
          this.$message.error(error.message || '提交失败');
        }
      }).catch(() => {});
    },
    handleWithdraw(row) {
      this.$confirm('确认撤回该盘点单？撤回后可继续修改。', '提示', {
        confirmButtonText: '确认撤回',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await updateDeptInventoryCheckStatus(row.ID, 0);
          this.$message.success('撤回成功');
          this.loadMainTableData();
          if (this.currentMainRow && this.currentMainRow.ID === row.ID) {
            this.currentMainRow = { ...this.currentMainRow, STATUS: 0 };
          }
        } catch (error) {
          this.$message.error(error.message || '撤回失败');
        }
      }).catch(() => {});
    },
    handleApprove(row) {
      this.$confirm('确认审核通过该盘点单？', '提示', {
        confirmButtonText: '确认审核',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await updateDeptInventoryCheckStatus(row.ID, 2);
          this.$message.success('审核成功');
          this.loadMainTableData();
          if (this.currentMainRow && this.currentMainRow.ID === row.ID) {
            this.currentMainRow = { ...this.currentMainRow, STATUS: 2 };
          }
        } catch (error) {
          this.$message.error(error.message || '审核失败');
        }
      }).catch(() => {});
    },
    handleDelete(row) {
      this.$confirm('确认删除该盘点单？此操作不可恢复。', '危险警告', {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'error'
      }).then(async () => {
        try {
          await deleteDeptInventoryCheck(row.ID);
          this.$message.success('删除成功');
          if (this.currentMainRow && this.currentMainRow.ID === row.ID) {
            this.currentMainRow = null;
            this.detailTableData = [];
            this.detailTablePage.total = 0;
          }
          this.loadMainTableData();
        } catch (error) {
          this.$message.error(error.message || '删除失败');
        }
      }).catch(() => {});
    },

    // ——————————————————— 明细填写 ———————————————————
    openDetailEditDialog(row) {
      this.detailFormData = {
        ID: row.ID,
        VARIETIE_NAME: row.VARIETIE_NAME || '',
        SPECIFICATION_OR_TYPE: row.SPECIFICATION_OR_TYPE || '',
        CURRENT_STOCK_QTY: row.CURRENT_STOCK_QTY,
        ACTUAL_STOCK_QTY: row.ACTUAL_STOCK_QTY !== undefined && row.ACTUAL_STOCK_QTY !== null ? row.ACTUAL_STOCK_QTY : null,
        ISSUE_QTY: row.ISSUE_QTY !== undefined && row.ISSUE_QTY !== null ? row.ISSUE_QTY : null,
        PROFIT_LOSS_NUMBER: row.PROFIT_LOSS_NUMBER !== undefined ? row.PROFIT_LOSS_NUMBER : null,
        IS_IN_CABINET: row.IS_IN_CABINET !== undefined && row.IS_IN_CABINET !== null ? row.IS_IN_CABINET : 0,
        PROFIT_LOSS_REMARK: row.PROFIT_LOSS_REMARK || ''
      };
      this.detailDialogVisible = true;
    },
    closeDetailDialog() {
      this.detailDialogVisible = false;
    },
    calcProfitLoss(val) {
      if (val !== null && val !== undefined && this.detailFormData.CURRENT_STOCK_QTY !== null && this.detailFormData.CURRENT_STOCK_QTY !== undefined) {
        this.detailFormData.PROFIT_LOSS_NUMBER = Number((val - this.detailFormData.CURRENT_STOCK_QTY).toFixed(4));
      } else {
        this.detailFormData.PROFIT_LOSS_NUMBER = null;
      }
    },
    async saveDetail() {
      if (this.detailFormData.ACTUAL_STOCK_QTY === null || this.detailFormData.ACTUAL_STOCK_QTY === undefined) {
        this.$message.warning('请输入实存数');
        return;
      }
      this.detailDialogLoading = true;
      try {
        await updateDeptInventoryCheckDetail({
          ID: this.detailFormData.ID,
          ACTUAL_STOCK_QTY: this.detailFormData.ACTUAL_STOCK_QTY,
          ISSUE_QTY: this.detailFormData.ISSUE_QTY,
          PROFIT_LOSS_REMARK: this.detailFormData.PROFIT_LOSS_REMARK,
          IS_IN_CABINET: this.detailFormData.IS_IN_CABINET
        });
        this.$message.success('保存成功');
        this.detailDialogVisible = false;
        this.loadDetailTableData();
      } catch (error) {
        this.$message.error(error.message || '保存失败');
      } finally {
        this.detailDialogLoading = false;
      }
    },

    // ——————————————————— 格式化 ———————————————————
    formatterInCabinet({ cellValue }) {
      if (cellValue === 1) return '是';
      if (cellValue === 0) return '否';
      return '';
    },
    formatterClassificProperties({ cellValue }) {
      if (Number(cellValue) === 1) return '耗材';
      if (Number(cellValue) === 2) return '试剂';
      return '';
    },
    formatterDate({ cellValue }) {
      if (!cellValue) return '';
      try { return this.$moment(cellValue).format('YYYY-MM-DD HH:mm'); } catch { return cellValue; }
    },
    formatterDateTime({ cellValue }) {
      if (!cellValue) return '';
      try { return this.$moment(cellValue).format('YYYY-MM-DD HH:mm:ss'); } catch { return cellValue; }
    },
    formatterPrice({ cellValue }) {
      if (cellValue == null || cellValue === '') return '';
      return Number(cellValue).toFixed(2);
    },
    isNonCharge(row) {
      return row.IS_CHARGE === 0 || row.IS_CHARGE === '0';
    },
    regionLabel(code) {
      if (code === null || code === undefined || code === 0 || code === '0') return '';
      const found = this.regions.find(r => r.value === code || String(r.value) === String(code));
      return found ? found.label : code;
    }
  },
  watch: {
    deptCode(newVal, oldVal) {
      if (newVal && newVal !== oldVal) {
        reloadPageTab();
      }
    }
  },
  created() {
    this.fetchRegions();
    this.loadPeriodOptions();
    this.loadDeptOptions();
    this.loadMainTableData();
  }
};
</script>

<style scoped>
.charging-qty-blue {
  color: #409eff;
}

.profit-loss-positive {
  color: #67c23a;
}

.profit-loss-negative {
  color: #f56c6c;
}

.profit-loss-warn {
  color: #e6a23c;
  font-weight: bold;
}
</style>
