import request from '@/utils/request';
import { formdataify, DataToObject } from '@/utils/formdataify';
import { TOKEN_STORE_NAME } from '@/config/setting';
import { unwrapResponse } from '@/utils/login-expired';
import { toDateString } from 'ele-admin';
import moment from 'moment';

function token() {
  return sessionStorage.getItem(TOKEN_STORE_NAME);
}

export async function getBdSzYyHisSs(params) {
  console.log(params)
  const formatData = {
    Token: token(),
    MZZY: params.where.MZZY == 'ALL' ? '' : params.where.MZZY || '-1',
    SSFJ: params.where.SSFJ || '',
    SSBH: params.where?.SSBH || '',
    start_time: params.where?.dateRange ? params.where?.dateRange[0] : '',
    end_time: params.where?.dateRange ? params.where?.dateRange[1] : '',
    SSRQ_start_time: params.where?.SSRQDateRange
      ? moment(params.where?.SSRQDateRange).format('YYYY-MM-DD')
      : params.where?.SSRQStartTime || '',
    SSRQ_end_time: params.where?.SSRQDateRange
      ? moment(params.where?.SSRQDateRange).format('YYYY-MM-DD')
      : '',
    condition: params.where.condition || '',
    page: params.page || 1,
    size: params.limit || 10,
    sort: params.order.sort || '',
    order: params.order.order || ''
  };

  const res = await request.post('/DeptPlanTransfer/getBdSzYyHisSs', formatData);
  return unwrapResponse(res);
}

export async function syncBdSzYyHisSurgeryByCode(data) {
  const formatData = {
    Token: token(),
    condition: data.condition || ''
  };

  const res = await request.post('/Commons/SyncBdSzYyHisSurgeryByCode', formatData);
  return unwrapResponse(res);
}

export async function getBdSzYyHisSsWithNoUse(params) {
  console.log(params)
  const formatData = {
    Token: token(),
    MZZY: params.where.MZZY == 'ALL' ? '' : params.where.MZZY || '-1',
    SSFJ: params.where.SSFJ || '',
    SSBH: params.where?.SSBH || '',
    start_time: params.where?.dateRange ? params.where?.dateRange[0] : '',
    end_time: params.where?.dateRange ? params.where?.dateRange[1] : '',
    SSRQ_start_time: params.where?.SSRQDateRange || moment().format('YYYY-MM-DD'),
    SSRQ_end_time: params.where?.SSRQDateRange || moment().format('YYYY-MM-DD'),
    condition: params.where.condition || '',
    page: params.page || 1,
    size: params.limit || 10,
    sort: params.order.sort || '',
    order: params.order.order || ''
  };

  const res = await request.post('/DeptPlanTransfer/getBdSzYyHisSs', formatData);
  return unwrapResponse(res);
}


export async function getBdszgsjMainDel(params) {
  const formatData = {
    Token: token(),
    MZZY: params.where.MZZY || '',
    page: params.page || 1,
    size: params.limit || 10
  };

  const res = await request.post(
    '/DeptPlanTransfer/GetBdszgsjMainDel',
    formatData
  );
  return unwrapResponse(res);
}

export async function getBdszZgsjMainPsDel(params) {
  const formatData = {
    Token: token(),
    BDSZ_ZQSJ_ID: params.where.BDSZ_ZQSJ_ID || '-1',
    SSBH: params.where.SSBH || '',
    VARIETIE_CODE_NEW: params.where.VARIETIE_CODE_NEW || '',
    MZZY: params.where.MZZY || '1',
    page: params.page || 1,
    size: params.limit || 10,
    sort: params.order?.sort || '',
    order: params.order?.order || ''
  };

  const res = await request.post(
    '/DeptPlanTransfer/GetBdszZgsjMainPsDel',
    formatData
  );
  return unwrapResponse(res);
}

export async function updateBdszZqsjMainPsDelUse(params) {
  params[0].Token = token();
  const res = await request.post(
    '/DeptPlanTransfer/updateBdszZqsjMainPsDelUse',
    params
  );
  return unwrapResponse(res);
}

//获取耗材使用明细
export async function GetBdszZqsjMainUseDel(params) {
  const formatData = {
    Token: token(),
    VARIETIE_CODE_NEW: params.where.VARIETIE_CODE_NEW || '',
    page: params.page || 1,
    SSBH: params.where.SSBH || '',
    size: params.limit || 10,
    sort: params.order?.sort || '',
    order: params.order?.order || ''
  };
  const res = await request.post(
    '/DeptPlanTransfer/GetBdszZqsjMainUseDel',
    formatData
  );
  return unwrapResponse(res);
}

//UDI扫码添加
export async function addBdszZqsjMainPsDelUse(params) {
  const formatData = {
    Token: token(),
    ID: params.ID || '',
    UDI: params.UDI || '',
    USE_COUNT: params.USE_COUNT,
    BDSZ_ZQSJ_PS_ID: params.BDSZ_ZQSJ_PS_ID || '',
    page: params.page || 1,
    size: params.limit || 10
  };
  const res = await request.post(
    '/DeptPlanTransfer/addBdszZqsjMainPsDelUse',
    formatData
  );
  return unwrapResponse(res);
}

//护士审批
export async function BdSsApprove(params) {
  const formatData = {
    Token: token(),
    qdid: params.qdid,
    APPRO_DOC_GH: params.APPRO_DOC_GH || '',
    APPRO_NER_GH: params.APPRO_NER_GH || '',
  };
  const res = await request.post('/Abdzczh/BdSsApprove', formatData);
  return unwrapResponse(res);
}

//删除确认明细
export async function deleteUsedQty(params) {
  const formatData = {
    Token: token(),
    ID: params.ID
  };
  const res = await request.post('/DeptPlanTransfer/deleteUsedQty', formatData);
  return unwrapResponse(res);
}

// 扫码交接
export async function commitBdszSsyyInfo(data) {
  const formatData = {
    ...data,
    Token: token()
  };

  const reFormatData = formdataify(formatData);

  const res = await request.post('/DeptConsume/commitBdszSsyyInfo', reFormatData);
  return unwrapResponse(res);
}

// 勾选确认数据源
export async function GetBdszZqsjMainNoUseDel(data) {
  const formatData = {
    Token: token(),
    page: data.page || 1,
    size: data.limit || 10,
    SSBH: data.where.SSBH || '',
    VARIETIE_CODE_NEW: data.where.VARIETIE_CODE_NEW || '',
    sort: data.order?.sort || '',
    order: data.order?.order || ''
  };

  const res = await request.post(
    '/DeptPlanTransfer/GetBdszZqsjMainNoUseDel',
    formatData
  );
  return unwrapResponse(res);
}

export async function addBdszZqsjMainPsDelUseV2(data) {
  const formatData = {
    Token: token(),
    data: data.json
  };

  const res = await request.post(
    '/DeptPlanTransfer/addBdszZqsjMainPsDelUseV2',
    formatData
  );
  return unwrapResponse(res);
}

// 术中交接
export async function addBdSzHisInSurgery(data) {
  const formatData = {
    Token: token(),
    SSBH: data.SSBH,
    REMARK: data.REMARK
  };

  const res = await request.post('/Commons/BdSzHisInSurgery', formatData);
  return unwrapResponse(res);
}

// 获取交接记录
export async function ListBdSzHisInSurgery(data) {
  const formatData = {
    Token: token(),
    SSBH: data.where?.SSBH || '',
    page: data.page || 1,
    size: data.size || 10
  };

  const res = await request.post('/Commons/ListBdSzHisInSurgery', formatData);
  return unwrapResponse(res);
}

// 新增使用
export async function addNewBdszZq(data) {
  const formatData = {
    Token: token(),
    SSBH: data.SSBH || '', // 手术编号
    // SSFJ: data.SSFJ || '', // 手术房间
    // SSTH: data.SSTH || '', // 手术台号
    // ZYHM: data.ZYHM || '', // 住院号码
    // BRXM: data.BRXM || '', // 病人姓名
    // BRXB: data.BRXB || '', // 病人性别
    // SSMC: data.SSMC || '', // 手术名称
    // SSRQ: data.SSRQ || '', // 手术日期
    // KSMC: data.KSMC || '', // 科室名称
    TG_SSBH:data.TG_SSBH || '',
    data: data.data || [] // 数据列表
  };

  const res = await request.post('/DeptPlanTransfer/addNewBdszZq', formatData);
  return unwrapResponse(res);
}

// 扫码查询信息
export async function getBdszScanInfo(data) {
  const formatData = {
    Token: token(),
    SSBH: data.SSBH || '', // 手术编号
    UDI: data.UDI || '' // 条码
  };

  const res = await request.post('/DeptPlanTransfer/getBdszScanInfo', formatData);
  return unwrapResponse(res);
}

// 北大深圳取消预约
export async function cancelBdszApprove(data) {
  const formatData = {
    Token: token(),
    SSBH: data.SSBH
  };

  const res = await request.post(
    '/DeptPlanTransfer/cancelBdszApprove',
    formatData
  );
  return unwrapResponse(res);
}

// 获取手术房间列表
export async function getBdszZqsjSsfjList(params) {
  const formatData = {
    Token: token(),
    SSFJ: params.SSFJ || ''
  };

  const res = await request.post(
    '/DeptPlanTransfer/GetBdszZqsjSsfjList',
    formatData
  );
  return unwrapResponse(res);
}


export async function getTransferedSSBH(params) {
  const formatData = {
    Token: token(),
    SSBH: params.where.SSBH || ''
  };

  const res = await request.post(
    '/DeptPlanTransfer/getTransferedSSBH',
    formatData
  );
  return unwrapResponse(res);
}


// 批量更新IS_XM字段
export async function upIS_XM(params) {
  const formatData = {
    Token: token(),
    data: params.data || [],
    state: params.state || ''
  };
  const res = await request.post('/DeptPlanTransfer/upIS_XM', formatData);
  return unwrapResponse(res);
}

// 北大深圳预约历史新增缺失
export async function bdszyyLsAddDef(params) {
  const formatData = {
    Token: token(),
    SSBH: params.SSBH || '',
    DEF_NO_PKG_CODE: params.DEF_NO_PKG_CODE || ''
  };
  const res = await request.post('/DeptPlanTransfer/bdszyyLsAddDef', formatData);
  return unwrapResponse(res);
}

// 转单扫码录入
export async function bdszyyZsAddDef(params) {
  const formatData = {
    Token: token(),
    SSBH: params.SSBH || '',
    DEF_NO_PKG_CODE: params.DEF_NO_PKG_CODE || ''
  };
  const res = await request.post('/DeptPlanTransfer/bdszyyZsAddDef', formatData);
  return unwrapResponse(res);
}
