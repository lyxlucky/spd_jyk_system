import request from '@/utils/request';
import { formdataify, DataToObject } from '@/utils/formdataify';
import { TOKEN_STORE_NAME } from '@/config/setting';
import store from '@/store';

/**
 * 获取手术信息
 * @param {Object} params 请求参数
 * @param {string} params.MZZY 门诊住院标识，1-住院，2-门诊
 * @returns {Promise} 返回请求结果
 */
export async function getBdSzYyHisSs(params) {
  // console.log(params);
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    start_time: params.where?.start_time || '',
    end_time: params.where?.end_time || '',
    SSRQ_start_time: params.where?.SSRQ_start_time || '',
    SSRQ_end_time: params.where?.SSRQ_end_time || '',
    MZZY: params.where?.MZZY || '',
    BRXM_OR_SSMC: params.where?.BRXM_OR_SSMC || '',
    SSBH: params.where?.SSBH || '',
    ZFBZ: params.where?.ZFBZ || '',
    IS_LS: params.where?.IS_LS || '',
    SSTH: params.where?.SSTH || '',
    SSFJ: params.where?.SSFJ || '',
    IS_ADD: params.where?.IS_ADD || '',
    IS_PRINT2: params.where?.IS_PRINT2 || '',
    /** 非次日订单（1-手术日期不是次日） */
    IS_NOT_NEXT_DAY: params.where?.IS_NOT_NEXT_DAY || '',
    /** 科室名称模糊查询 */
    KSMC: params.where?.KSMC || '',
    page: params.page || 1,
    size: params.limit || 10,
    sort: params.order?.sort || '',
    order: params.order?.order || ''
  };
  let res = await request.post('/DeptPlanTransfer/getBdSzYyHisSs', formatData);
  // console.log(res)
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 查看汇总
 * @param {Object} params 请求参数
 * @param {string} params.where.SSBH 手术编号，多个以逗号分隔
 * @param {string} params.where.DEF_UP_SHELF_STATE 定数包库存区域，1-合格区，2-拣配区，空-全部
 * @returns {Promise} 返回请求结果
 */
export async function getBdSzYyHisSsHz(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: params.where?.SSBH || '',
    DEF_UP_SHELF_STATE: params.where?.DEF_UP_SHELF_STATE || '',
    page: params.page || 1,
    size: params.limit || 10
  };
  let res = await request.post(
    '/DeptPlanTransfer/getBdSzYyHisSsHz',
    formatData,
    {
      timeout: 5 * 60 * 1000,
      params: { summaryTrace: params.traceId },
      signal: params.signal,
      // 弹窗会保留失败原因和查询编号，避免超时提示一闪而过。
      suppressTimeoutMessage: true
    }
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 获取手术明细信息
 * @param {Object} params 请求参数
 * @param {string} params.MZZY 门诊住院标识，1-住院，2-门诊
 * @returns {Promise} 返回请求结果
 */
export async function getBdszgsjMainDel(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: params.where?.SSBH || '',
    page: params.page || 1,
    size: params.limit || 10
  };

  let res = await request.post(
    '/DeptPlanTransfer/GetBdszgsjMainDel',
    formatData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 获取手术配送明细信息
 * @param {Object} params 请求参数
 * @param {string} params.MZZY 门诊住院标识，1-住院，2-门诊
 * @returns {Promise} 返回请求结果
 */
export async function getBdszZgsjMainPsDel(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    MZZY: params.where?.MZZY || '',
    SSBH: params.where?.SSBH || '',
    page: params.page || 1,
    size: params.limit || 10
  };

  let res = await request.post(
    '/DeptPlanTransfer/GetBdszZgsjMainPsDel',
    formatData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

//打印（支持勾选多个手术批量打印）
export async function GetBdszZgsjMainPsDelExcel(params) {
  const items = (params?.items || []).map((item) => ({
    SSBH: item.SSBH || '',
    SSTH: item.SSTH || '',
    ZYHM: item.ZYHM || '',
    BRXM: item.BRXM || '',
    SSMC: item.SSMC || '',
    SSRQ: item.SSRQ || ''
  }));
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: params?.SSBH || '',
    SSTH: params?.SSTH || '',
    ZYHM: params?.ZYHM || '',
    BRXM: params?.BRXM || '',
    SSMC: params?.SSMC || '',
    SSRQ: params?.SSRQ || '',
    items,
    page: params.page || 1,
    size: params.limit || 999999
  };

  let res = await request.post(
    '/DeptPlanTransfer/GetBdszZgsjMainPsDelExcel',
    formatData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 搜索品种批次ID
 * @param {Object} params 请求参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页数量
 * @param {string} params.varietie 品种关键词
 * @returns {Promise} 返回请求结果
 */
export async function searchVarietieBatchIds(params) {
  const formData = new FormData();
  formData.append('Token', sessionStorage.getItem(TOKEN_STORE_NAME));
  formData.append('page', params.page || 1);
  formData.append('size', params.limit || 10);
  formData.append('varietie', params.where?.varietie || '');

  let res = await request.post(
    '/DeptPlanTransfer/SearchVarietieBatchIds',
    formData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 添加手术配送明细
 * @param {Array} data 配送明细数据
 * @param {string} data[].BDSZ_ZQSJ_ID 手术ID
 * @param {string} data[].PS_COUNT 配送数量
 * @param {string} data[].BATCH_ID 批次ID
 * @param {string} data[].PS_MAN 配送人
 * @param {string} data[].PS_TIME 配送时间
 * @returns {Promise} 返回请求结果
 */
export async function addBdszZqsjMainPsDel(data) {
  data.forEach((item) => {
    item.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  });
  let res = await request.post('/DeptPlanTransfer/AddBdszZqsjMainPsDel', data);
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

//按预约批量添加拣配
export async function addBdszZqsjMainPsDelByReserve(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    data: (params?.data || []).map((item) => ({
      SSBH: item.SSBH || ''
    }))
  };
  let res = await request.post(
    '/DeptPlanTransfer/addBdszZqsjMainPsDelByReserve',
    formatData
  );
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

//删除配送明细
export async function deleteBdszPsDetail(data) {
  const formatData = {
    ...data,
    Token: sessionStorage.getItem(TOKEN_STORE_NAME)
  };
  let res = await request.post(
    '/DeptPlanTransfer/deleteBdszPsDetail',
    formatData
  );
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

export async function updateBdSzHisSurgery(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: params.where?.SSBH,
    SSTH: params.where?.SSTH,
    SSFJ: params.where?.SSFJ,
    ZYHM: params.where?.ZYHM,
    BRXM: params.where?.BRXM,
    SSMC: params.where?.SSMC
  };

  let res = await request.post(
    '/DeptPlanTransfer/updateBdSzHisSurgery',
    formatData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

//导出当前
export async function GetBdszZgsjMainPsDelExcelDetail(params) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: params?.SSBH || '',
    FYXH: params?.FYXH || ''
  };

  let res = await request.post(
    '/DeptPlanTransfer/GetBdszZgsjMainPsDelExcelDetail',
    formatData
  );

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

export async function GetBdszZgsjMainPsDelExcelDetail2(params) {
  let res = await request.get(
    `/Commons/GetReportById_BJ_SHD?format=pdf&inline=true&SSBH=${params?.SSBH}`
  );
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 拣配回退
 * @param {Object} data 请求数据
 * @param {string} data.state 状态
 * @param {Array} data.data 手术数据列表
 * @returns {Promise} 返回请求结果
 */
export async function returnJp(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    state: data.state || '',
    data: data.data || []
  };

  let res = await request.post('/DeptPlanTransfer/returnJp', formatData);

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 临时单处理完成
 * @param {Object} data 请求数据
 * @param {string} data.state 状态
 * @param {Array} data.data 手术数据列表
 * @returns {Promise} 返回请求结果
 */
export async function singFinish(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    state: data.state || '',
    data: data.data || []
  };

  let res = await request.post('/DeptPlanTransfer/singFinish', formatData);

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

/**
 * 手术变更通知历史（换术间/换台/改时间/门诊转住院）
 * @param {Object} params 请求参数
 * @param {number} params.page 页码
 * @param {number} params.limit 每页数量
 * @param {Object} params.where 查询条件
 * @returns {Promise} 返回请求结果，todaycount 为今天的通知数量
 */
export async function getSurgeryChangeNotifyList(params) {
  const where = params.where || {};
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    SSBH: where.SSBH || '',
    KEYWORD: where.KEYWORD || '',
    CHANGE_TYPE: where.CHANGE_TYPE || '',
    NOTIFY_STATE: where.NOTIFY_STATE || '',
    START_TIME: where.START_TIME || '',
    END_TIME: where.END_TIME || '',
    page: params.page || 1,
    size: params.limit || 20
  };

  let res = await request.post('/SurgeryChange/GetNotifyList', formatData);

  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(res.data);
}

