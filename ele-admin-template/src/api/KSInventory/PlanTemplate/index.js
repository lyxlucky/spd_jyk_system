import request from '@/utils/request';
import { formdataify } from '@/utils/formdataify';
import { getToken } from '@/utils/token-util';

const API_ROOT = '/PurchaseTemplet';

function okData(data, fallbackMsg) {
  if (data && String(data.code) === '200') {
    return data;
  }
  return Promise.reject(new Error((data && data.msg) || fallbackMsg));
}

function withToken(params = {}) {
  return {
    ...params,
    Token: getToken() || ''
  };
}

async function getJson(url, params = {}) {
  const res = await request.get(url, {
    params: withToken(params)
  });
  return okData(res.data, '请求失败');
}

async function postForm(url, params = {}) {
  const res = await request.post(url, formdataify(withToken(params)));
  return okData(res.data, '请求失败');
}

/** 模板主列表（旧接口不分页） */
export async function searchTempletList({ deptCode, searchName } = {}) {
  return getJson(`${API_ROOT}/SerachTempletList`, {
    DeptCode: deptCode || '',
    SerachName: searchName || ''
  });
}

/** 模板品种明细（旧接口不分页，传大 size） */
export async function searchTempletDetail({
  deptCode,
  templetNumber,
  searchName,
  page = 1,
  size = 999999
} = {}) {
  return getJson(`${API_ROOT}/SerachTempletDeta`, {
    DeptCode: deptCode || '',
    TempletNumber: templetNumber || '',
    SerachName: searchName || '',
    page,
    size
  });
}

/** 科室授权品种（分页） */
export async function searchAuthVar({
  deptCode,
  searchName,
  page = 1,
  size = 100
} = {}) {
  return getJson(`${API_ROOT}/SerachAuthVar`, {
    DeptCode: deptCode || '',
    SerachName: searchName || '',
    page,
    size
  });
}

/** 新建模板 */
export async function createTemplet({
  deptCode,
  templetName,
  operator
}) {
  return postForm(`${API_ROOT}/CreateTemplet`, {
    DeptCode: deptCode || '',
    TempletName: templetName || '',
    Operater: operator || ''
  });
}

/** 模板主表追加品种 */
export async function createTempletDeta(rows) {
  return postForm(`${API_ROOT}/CreateTempletDeta`, {
    json: JSON.stringify(rows || [])
  });
}

/** 保存模板明细数量 */
export async function keepTempletDeta(rows) {
  return postForm(`${API_ROOT}/KeepTempletDeta`, {
    json: JSON.stringify(rows || [])
  });
}

/** 删除模板明细 */
export async function deleteTempletDeta(ids) {
  return postForm(`${API_ROOT}/DeleteTempletDeta`, {
    ID: Array.isArray(ids) ? ids.join(',') : ids || ''
  });
}

/** 删除模板 */
export async function deleteTemplet(id) {
  return postForm(`${API_ROOT}/DeleteTemplet`, {
    ID: id || ''
  });
}

/** 设置为常规模板 */
export async function updateCommon(id) {
  return postForm(`${API_ROOT}/UpdateCommon`, {
    ID: id || ''
  });
}

/** 申报单中引用常规模板 */
export async function searchCommonTemplateDetail(deptCode, planNumber) {
  return postForm(`${API_ROOT}/SerachCommonDeta`, {
    DeptCode: deptCode || '',
    PlanNum: planNumber || ''
  });
}

/** 申报单中写入引用的模板/历史明细 */
export async function keepListDeta(rows) {
  return postForm(`${API_ROOT}/KeeptListDeta`, {
    json: JSON.stringify(rows || [])
  });
}

/** 导出授权品种目录，返回文件名 */
export async function exportAuthVarExcel(deptCode) {
  return getJson(`${API_ROOT}/CreateAuthVarExcel`, {
    DeptCode: deptCode || ''
  });
}

/** 导出模板，返回文件名 */
export async function exportTempletExcel({
  deptCode,
  templetNumber,
  searchName,
  page = 1,
  size = 999999
} = {}) {
  return getJson(`${API_ROOT}/CreateTempleExcel`, {
    DeptCode: deptCode || '',
    TempletNumber: templetNumber || '',
    SerachName: searchName || '',
    page,
    size
  });
}
