import request from '@/utils/request';
import { formdataify } from '@/utils/formdataify';
import { getToken } from '@/utils/token-util';

const API_ROOT = '/PurchaseOrderApply';

/** 统一补 Token 并转为旧接口要求的 form-data */
function postForm(url, params = {}) {
  return request.post(
    url,
    formdataify({
      ...params,
      Token: getToken() || ''
    })
  );
}

function okData(data, fallbackMsg) {
  if (data && String(data.code) === '200') {
    return data;
  }
  return Promise.reject(new Error((data && data.msg) || fallbackMsg));
}

const valueOrEmpty = (value) => (value == null ? '' : value);

/** 当前科室采购计划申报概况（周期、主/次计划数量） */
export async function getPurchaseOrderExtend(deptCode) {
  const res = await postForm(`${API_ROOT}/GetPurchaseOrderExtend`, {
    deptCode: deptCode || ''
  });
  return okData(res.data, '获取采购计划信息失败');
}

/** 创建采购计划单 */
export async function createPurchaseOrder({
  deptCode,
  staff,
  type,
  year,
  month,
  description
}) {
  const res = await postForm(`${API_ROOT}/CreateOrder`, {
    deptCode: deptCode || '',
    staff: staff || '',
    type: valueOrEmpty(type),
    year: valueOrEmpty(year),
    month: valueOrEmpty(month),
    description: description || ''
  });
  return okData(res.data, '创建采购计划失败');
}

/** 获取正常申报/补充申报可选月份 */
export async function getPurchaseSetting() {
  const res = await postForm(`${API_ROOT}/GetPurchaseSetting`);
  return okData(res.data, '获取申报配置失败');
}

/** 历史采购申报单列表（服务端分页，参数沿用旧接口 pageString/sizeString） */
export async function searchPurchaseOrderMain({
  page = 1,
  limit = 10,
  deptCode,
  year,
  quarter,
  month,
  state,
  type,
  varietieName,
  varietieCode,
  specification,
  manEnt
} = {}) {
  const res = await postForm(`${API_ROOT}/SearchPurchaseOrderMain`, {
    deptCode: deptCode || '',
    year: valueOrEmpty(year),
    quarter: valueOrEmpty(quarter),
    month: valueOrEmpty(month),
    state: valueOrEmpty(state),
    type: valueOrEmpty(type),
    varietieName: valueOrEmpty(varietieName),
    varietieCode: valueOrEmpty(varietieCode),
    specification: valueOrEmpty(specification),
    manEnt: valueOrEmpty(manEnt),
    pageString: page,
    sizeString: limit
  });
  return okData(res.data, '查询采购申报单失败');
}

/** 某个采购计划单的主单信息 */
export async function getPurchaseOrderNumberMainMsg(purchaseOrderNumber) {
  const res = await postForm(
    `${API_ROOT}/GetPurchaseOrderNumberMainMsg`,
    { purchaseOrderNumber: purchaseOrderNumber || '' }
  );
  return okData(res.data, '获取采购计划主单信息失败');
}

/** 采购计划明细 */
export async function searchPurchaseOrderDtl({
  purchaseOrderNumber,
  dept,
  varietieName,
  varietieCode,
  specification,
  manEnt,
  page = 1,
  size = 999999
} = {}) {
  const res = await postForm(`${API_ROOT}/SearchPurchaseOrderDtl`, {
    purchaseOrderNumber: purchaseOrderNumber || '',
    dept: dept || '',
    varietieName: valueOrEmpty(varietieName),
    varietieCode: valueOrEmpty(varietieCode),
    specification: valueOrEmpty(specification),
    manEnt: valueOrEmpty(manEnt),
    page,
    size
  });
  return okData(res.data, '查询申报明细失败');
}

/** 保存申报明细数量/库存 */
export async function savePurchaseOrderDetails(rows) {
  const res = await postForm(`${API_ROOT}/Save`, {
    json: JSON.stringify(rows || [])
  });
  return okData(res.data, '保存申报单失败');
}

/** 提交申报单 */
export async function submitPurchaseOrder(purchaseOrderNumber, staff) {
  const res = await postForm(`${API_ROOT}/SpdSubmit`, {
    purchaseOrderNumber: purchaseOrderNumber || '',
    staff: staff || ''
  });
  return okData(res.data, '提交申报单失败');
}

/** 审批申报单 */
export async function approvePurchaseOrder(purchaseOrderNumber, staff) {
  const res = await postForm(`${API_ROOT}/SpdApprove`, {
    purchaseOrderNumber: purchaseOrderNumber || '',
    staff: staff || ''
  });
  return okData(res.data, '审批申报单失败');
}

/** 删除申报单 */
export async function deletePurchaseOrder(purchaseOrderNumber) {
  const res = await postForm(`${API_ROOT}/DeletePurchaseOrder`, {
    purchaseOrderNumber: purchaseOrderNumber || ''
  });
  return okData(res.data, '删除申报单失败');
}

/** 撤回申报单 */
export async function withdrawPurchaseOrder(purchaseOrderNumber, staff) {
  const res = await postForm(`${API_ROOT}/SpdWithdraw`, {
    purchaseOrderNumber: purchaseOrderNumber || '',
    staff: staff || ''
  });
  return okData(res.data, '撤回申报单失败');
}

/** 删除申报明细 */
export async function deletePurchaseOrderDtlByIds(ids) {
  const res = await postForm(`${API_ROOT}/DeletePurchaseOrderDtlById`, {
    idsJson: JSON.stringify(ids || [])
  });
  return okData(res.data, '删除申报明细失败');
}

/** 引用指定月份的采购申报单 */
export async function reusePurchaseMonth({
  deptCodes,
  purchaseNumber,
  year,
  month
}) {
  const res = await postForm(
    `${API_ROOT}/ReusePurchaseMonthAsNewsPurchase`,
    {
      userRelatedDeptCodeJson: JSON.stringify(deptCodes || []),
      purchaseNumber: purchaseNumber || '',
      year: valueOrEmpty(year),
      month: valueOrEmpty(month)
    }
  );
  return okData(res.data, '引用上月申领失败');
}

/** 引用指定月份的消耗数据 */
export async function reuseConsumeMonth({
  deptCodes,
  purchaseNumber,
  month
}) {
  const res = await postForm(`${API_ROOT}/ReuseConsumeMonthAsNewPurchase`, {
    userRelatedDeptCodeJson: JSON.stringify(deptCodes || []),
    purchaseNumber: purchaseNumber || '',
    month: valueOrEmpty(month)
  });
  return okData(res.data, '引用上月消耗失败');
}
