import request from '@/utils/request';
import { TOKEN_STORE_NAME } from '@/config/setting';

function token() {
  return sessionStorage.getItem(TOKEN_STORE_NAME) || '';
}

function okCode(code) {
  return code === 200 || code === '200';
}

function check301(data) {
  if (data?.code == 301 || data === 301) {
    throw new Error(data?.msg || '登录失效，请重新登录');
  }
}

function normPage(page) {
  const n = parseInt(page, 10);
  return String(n > 0 ? n : 1);
}

function normSize(size) {
  const n = parseInt(size, 10);
  return String(n > 0 ? n : 30);
}

function postForm(url, params) {
  const body = new URLSearchParams();
  Object.keys(params).forEach((key) => {
    const val = params[key];
    body.append(key, val == null ? '' : String(val));
  });
  return request.post(url, body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
}

function unwrap(res, fallbackMsg = '查询失败') {
  check301(res.data);
  if (okCode(res.data?.code)) return res.data;
  throw new Error(res.data?.msg || fallbackMsg);
}

export function buildWarehouseAreaThreeInventoryParams(where = {}, page = 1, size = 30) {
  return {
    Token: token(),
    page: normPage(page),
    size: normSize(size),
    WAREHOUSE_AREA_ID: where.WAREHOUSE_AREA_ID || '',
    AREA_CODE: where.AREA_CODE || where.WAREHOUSE_AREA_ID || '',
    AREA_CODES: Array.isArray(where.AREA_CODES) ? JSON.stringify(where.AREA_CODES) : '',
    EXACT_AREA: where.EXACT_AREA ? '1' : '',
    DEPT_TWO_CODE: where.DEPT_TWO_CODE || '',
    CHARGE_CODE: where.CHARGE_CODE || '',
    BARCODE_NUMBER: where.BARCODE_NUMBER || '',
    VARIETIE_CODE_NEW: where.VARIETIE_CODE_NEW || '',
    VARIETIE_NAME: where.VARIETIE_NAME || '',
    SPECIFICATION_OR_TYPE: where.SPECIFICATION_OR_TYPE || '',
    MANUFACTURING_ENT_NAME: where.MANUFACTURING_ENT_NAME || '',
    STOCK_STATUS: where.STOCK_STATUS || '',
    IS_DELETE: where.IS_DELETE == null ? '1' : String(where.IS_DELETE),
    EXCLUDE_UP_SHELF_VARIETY:
      where.EXCLUDE_UP_SHELF_VARIETY == null ? '1' : String(where.EXCLUDE_UP_SHELF_VARIETY),
    STOCK_DEDUCT_TYPE: where.STOCK_DEDUCT_TYPE || '',
    HIGH_OR_LOW_CLASS: where.HIGH_OR_LOW_CLASS || '0',
    START_TIME: where.START_TIME || '',
    END_TIME: where.END_TIME || '',
    CHECK_PERIOD: where.CHECK_PERIOD || '',
    TYPE: where.TYPE || '',
    BUSINESS_TYPES: Array.isArray(where.BUSINESS_TYPES) ? where.BUSINESS_TYPES.join(',') : where.BUSINESS_TYPES || '',
    BATCH_NOS: Array.isArray(where.BATCH_NOS) ? JSON.stringify(where.BATCH_NOS) : where.BATCH_NOS || '',
    BATCH_EMPTY: where.BATCH_EMPTY === true || where.BATCH_EMPTY === '1' ? '1' : '',
    DEPT_CODE: where.DEPT_CODE || '',
    PATIENT_NUMBER: where.PATIENT_NUMBER || '',
    HOSPITALIZATION_NUMBER: where.HOSPITALIZATION_NUMBER || '',
    MEDICAL_ORDER_ID: where.MEDICAL_ORDER_ID || '',
    JF_ID: where.JF_ID || '',
    ORIGING_CODE: where.ORIGING_CODE || '',
    CREATE_START_TIME: where.CREATE_START_TIME || '',
    CREATE_END_TIME: where.CREATE_END_TIME || '',
    EXPIRY_START: where.EXPIRY_START || '',
    EXPIRY_END: where.EXPIRY_END || '',
    QTY_SIGN: where.QTY_SIGN || '',
    TRANSFER_STATUS: where.TRANSFER_STATUS || '',
    TRANSFER_REMARK: where.TRANSFER_REMARK || ''
  };
}

// ---------- 新权限与盘点核心接口（WarehouseAreaThreeInventoryCheckController） ----------

export async function getCurrentUserCapabilities() {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/GetCurrentUserCapabilities', {
    Token: token()
  });
  return unwrap(res, '获取权限失败');
}

export async function queryAccessibleWarehouseAreaOptions(keyword = '') {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/QueryAccessibleWarehouseAreaOptions', {
    Token: token(),
    keyword
  });
  return unwrap(res);
}

export async function getInventoryExportSummary(dimension) {
  if (dimension !== 'material' && dimension !== 'warehouse') {
    throw new Error('请选择有效的导出维度');
  }
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/GetInventoryExportSummary', {
    Token: token(),
    DIMENSION: dimension
  });
  return unwrap(res, '查询导出数据失败');
}

export async function getWarehouseMaterialSummary(where, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetWarehouseMaterialSummary',
    buildWarehouseAreaThreeInventoryParams(where, page, size)
  );
  return unwrap(res);
}

export async function getWarehouseDeptList(where, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetWarehouseDeptList',
    buildWarehouseAreaThreeInventoryParams(where, page, size)
  );
  return unwrap(res);
}

export async function getDeptMaterialSummary(where, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetDeptMaterialSummary',
    buildWarehouseAreaThreeInventoryParams(where, page, size)
  );
  return unwrap(res);
}

export async function getMaterialBatchSummary(where, keyword, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetMaterialBatchSummary',
    {
      Token: token(),
      page: normPage(page),
      size: normSize(size),
      AREA_CODE: where?.AREA_CODE || '',
      CHARGE_CODE: where?.CHARGE_CODE || '',
      BATCH_KEYWORD: keyword
    }
  );
  return unwrap(res, '查询批号汇总失败');
}

export async function getMaterialDetail(where, page, size) {
  const params = {
    Token: token(),
    page: normPage(page),
    size: normSize(size),
    AREA_CODE: where?.AREA_CODE || '',
    CHARGE_CODE: where?.CHARGE_CODE || '',
    IS_DELETE: where?.IS_DELETE === '0' ? '0' : '1'
  };
  if (Array.isArray(where?.BATCH_NOS) && where.BATCH_NOS.length) {
    params.BATCH_NOS = JSON.stringify(where.BATCH_NOS);
  }
  if (where?.EXACT_AREA) params.EXACT_AREA = '1';
  if (where?.EXACT_CHARGE_CODE) params.EXACT_CHARGE_CODE = '1';
  if (where?.BATCH_EMPTY) params.BATCH_EMPTY = '1';
  if (where?.QTY_SIGN) params.QTY_SIGN = where.QTY_SIGN;
  if (where?.MEDICAL_ORDER_ID) params.MEDICAL_ORDER_ID = where.MEDICAL_ORDER_ID;
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetMaterialDetail',
    params
  );
  return unwrap(res);
}

export async function getMaterialLocationSummary(where, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetMaterialLocationSummary',
    buildWarehouseAreaThreeInventoryParams(where, page, size)
  );
  return unwrap(res);
}

export async function getMaterialLocationDetail(where, page, size) {
  const res = await postForm(
    '/WarehouseAreaThreeInventoryCheck/GetMaterialLocationDetail',
    buildWarehouseAreaThreeInventoryParams(where, page, size)
  );
  return unwrap(res);
}

export async function importInitialInventory(file) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('Token', token());
  const res = await request.post('/WarehouseAreaThreeInventoryCheck/ImportInitialInventory', fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return unwrap(res, '导入失败');
}

export async function previewInventoryCheck({ areaCode, checkPeriod, where }) {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/PreviewInventoryCheck', {
    ...buildWarehouseAreaThreeInventoryParams(where, 1, 1),
    AREA_CODE: areaCode || '',
    CHECK_PERIOD: checkPeriod || ''
  });
  return unwrap(res, '盘点预览失败');
}

export async function submitInventoryCheck({
  areaCode,
  checkPeriod,
  filterConditions,
  filterSummary,
  remark,
  checkItems,
  diffItems,
  where
}) {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/SubmitInventoryCheck', {
    ...buildWarehouseAreaThreeInventoryParams(where, 1, 1),
    AREA_CODE: areaCode || '',
    CHECK_PERIOD: checkPeriod || '',
    FILTER_CONDITIONS: typeof filterConditions === 'string'
      ? filterConditions
      : JSON.stringify(filterConditions || {}),
    FILTER_SUMMARY: filterSummary || '',
    REMARK: remark || '',
    CHECK_ITEMS: JSON.stringify(checkItems || []),
    DIFF_ITEMS: JSON.stringify(diffItems || [])
  });
  return unwrap(res, '盘点提交失败');
}

export async function queryInventoryCheckMainList(where = {}, page = 1, size = 20) {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/QueryInventoryCheckMainList', {
    Token: token(),
    CHECK_PERIOD: where.CHECK_PERIOD || '',
    AREA_CODE: where.AREA_CODE || '',
    AREA_NAME: where.AREA_NAME || '',
    DEPT_KEYWORD: where.DEPT_KEYWORD || '',
    SUBMIT_STATUS: where.SUBMIT_STATUS || '',
    DIFF_STATUS: where.DIFF_STATUS || '',
    page: normPage(page),
    size: normSize(size)
  });
  return unwrap(res, '查询盘点提交情况失败');
}

export async function queryInventoryCheckDetailList(where = {}, page = 1, size = 30) {
  const res = await postForm('/WarehouseAreaThreeInventoryCheck/QueryInventoryCheckDetailList', {
    Token: token(),
    CHECK_ID: where.CHECK_ID || '',
    CHECK_RESULT: where.CHECK_RESULT || '',
    KEYWORD: where.KEYWORD || '',
    EXPORT_ALL: where.EXPORT_ALL ? '1' : '',
    page: normPage(page),
    size: normSize(size)
  });
  return unwrap(res, '查询盘点明细失败');
}

// ---------- 辅助运维功能接口（沿用已有服务端点） ----------

export async function queryThreeKcFilterConfigs(where = {}, page = 1, size = 20) {
  const res = await postForm('/WarehouseAreaThreeInventory/QueryFilterConfigs', {
    Token: token(),
    keyword: where.keyword || '',
    IS_ENABLED: where.IS_ENABLED || '',
    page: normPage(page),
    size: normSize(size)
  });
  return unwrap(res, '查询过滤配置失败');
}

export async function saveThreeKcFilterConfig(row) {
  const res = await postForm('/WarehouseAreaThreeInventory/SaveFilterConfig', {
    Token: token(),
    ID: row.ID || '',
    CHARGE_CODE: row.CHARGE_CODE,
    IS_ENABLED: row.IS_ENABLED,
    REMARK: row.REMARK || ''
  });
  return unwrap(res, '保存过滤配置失败');
}

export async function importThreeKcFilterConfigs(rows) {
  const res = await postForm('/WarehouseAreaThreeInventory/ImportFilterConfigs', {
    Token: token(),
    ROWS: JSON.stringify(rows)
  });
  return unwrap(res, '导入过滤配置失败');
}

export async function downloadThreeKcFilterTemplate() {
  const res = await postForm('/WarehouseAreaThreeInventory/DownloadFilterConfigTemplate', {
    Token: token()
  });
  return unwrap(res, '下载模板失败');
}

export async function deleteThreeKcFilterConfig(id) {
  const res = await postForm('/WarehouseAreaThreeInventory/DeleteFilterConfig', {
    Token: token(),
    ID: id
  });
  return unwrap(res, '删除过滤配置失败');
}

export async function setThreeKcFilterConfigEnabled(id, enabled) {
  const res = await postForm('/WarehouseAreaThreeInventory/SetFilterConfigEnabled', {
    Token: token(),
    ID: id,
    IS_ENABLED: enabled
  });
  return unwrap(res, '开关保存失败');
}

export async function getTransferCandidates(where) {
  const res = await postForm('/WarehouseAreaThreeInventory/GetTransferCandidates', {
    ...buildWarehouseAreaThreeInventoryParams(where, 1, 5000),
    EXACT_AREA: '1'
  });
  return unwrap(res, '查询移库候选失败');
}

export async function previewTransfer(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/PreviewTransfer', {
    Token: token(),
    IDS: params.IDS,
    QUANTITIES: params.QUANTITIES,
    SOURCE_AREA_CODE: params.SOURCE_AREA_CODE,
    TARGET_AREA_CODE: params.TARGET_AREA_CODE,
    TRANSFER_REMARK: params.TRANSFER_REMARK
  });
  return unwrap(res, '移库预览失败');
}

export async function submitTransfer(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/SubmitTransfer', {
    Token: token(),
    PREVIEW_TOKEN: params.PREVIEW_TOKEN,
    REQUEST_ID: params.REQUEST_ID
  });
  return unwrap(res, '移库失败');
}

export async function queryAdjustMaterialOptions(keyword = '') {
  const res = await postForm('/WarehouseAreaThreeInventory/QueryAdjustMaterialOptions', {
    Token: token(),
    keyword: keyword || ''
  });
  return unwrap(res, '查询耗材失败');
}

export async function queryAdjustAreaDeptOptions(areaCode) {
  const res = await postForm('/WarehouseAreaThreeInventory/QueryAdjustAreaDeptOptions', {
    Token: token(),
    AREA_CODE: areaCode || ''
  });
  return unwrap(res, '查询科室失败');
}

export async function previewStockAdjust(rows) {
  const res = await postForm('/WarehouseAreaThreeInventory/PreviewStockAdjust', {
    Token: token(),
    ROWS: JSON.stringify(rows || [])
  });
  return unwrap(res, '增减库存预览失败');
}

export async function previewStockAdjustUpload(file) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('Token', token());
  const res = await request.post('/WarehouseAreaThreeInventory/PreviewStockAdjustUpload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return unwrap(res, '批量模板预览失败');
}

export async function submitStockAdjust(rows) {
  if (!Array.isArray(rows) || !rows.length) {
    throw new Error('缺少待提交的增减明细，请刷新页面后重新预览');
  }
  const res = await postForm('/WarehouseAreaThreeInventory/SubmitStockAdjust', {
    Token: token(),
    ROWS: JSON.stringify(rows)
  });
  return unwrap(res, '提交增减库存失败');
}

export async function deleteMaterialDetails(ids, where = {}) {
  const idList = (Array.isArray(ids) ? ids : [ids])
    .map((id) => String(id == null ? '' : id).trim())
    .filter((id) => id && id !== '0');
  if (!idList.length) {
    throw new Error('请选择需要删除的明细');
  }
  const res = await postForm('/WarehouseAreaThreeInventory/DeleteMaterialDetails', {
    Token: token(),
    IDS: Array.from(new Set(idList)).join(','),
    AREA_CODE: where.AREA_CODE || where.WAREHOUSE_AREA_ID || ''
  });
  return unwrap(res, '删除失败');
}

export async function queryChargeCodeAlignIssues(keyword = '', page = 1, size = 20) {
  const res = await postForm('/WarehouseAreaThreeInventory/QueryChargeCodeAlignIssues', {
    Token: token(),
    keyword: keyword || '',
    page,
    size
  });
  return unwrap(res);
}

function buildWarehouseSyncParams(params = {}) {
  const codes = Array.isArray(params.AREA_CODES)
    ? params.AREA_CODES.join(',')
    : params.AREA_CODES || '';
  const ids = Array.isArray(params.WAREHOUSE_AREA_IDS)
    ? params.WAREHOUSE_AREA_IDS.join(',')
    : params.WAREHOUSE_AREA_IDS || '';
  return {
    Token: token(),
    AREA_CODES: codes || ids,
    WAREHOUSE_AREA_IDS: ids,
    START_TIME: params.START_TIME || '',
    END_TIME: params.END_TIME || ''
  };
}

export async function queryHisChargeSpdDeptRelations(areaCode) {
  const res = await postForm('/WarehouseAreaThreeInventory/QueryHisChargeSpdDeptRelations', {
    Token: token(),
    AREA_CODE: areaCode || ''
  });
  return unwrap(res);
}

export async function querySpdInStockDeptRelations(areaCode) {
  const res = await postForm('/WarehouseAreaThreeInventory/QuerySpdInStockDeptRelations', {
    Token: token(),
    AREA_CODE: areaCode || ''
  });
  return unwrap(res);
}

export async function previewHisChargeRecords(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/PreviewHisChargeRecords', {
    ...buildWarehouseSyncParams(params)
  });
  return unwrap(res, '预览失败');
}

export async function syncHisChargeRecords(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/SyncHisChargeRecords', {
    ...buildWarehouseSyncParams(params)
  });
  return unwrap(res, '同步失败');
}

export async function previewSpdInStockRecords(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/PreviewSpdInStockRecords', {
    ...buildWarehouseSyncParams(params)
  });
  return unwrap(res, '预览失败');
}

export async function syncSpdInStockRecords(params) {
  const res = await postForm('/WarehouseAreaThreeInventory/SyncSpdInStockRecords', {
    ...buildWarehouseSyncParams(params)
  });
  return unwrap(res, '同步失败');
}
