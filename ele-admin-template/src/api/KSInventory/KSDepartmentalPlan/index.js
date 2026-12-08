import request from '@/utils/request';
import { formdataify, DataToObject, formatDate } from '@/utils/formdataify';
import { TOKEN_STORE_NAME } from '@/config/setting';
import store from '@/store';
import moment from 'moment';

export async function getDeptAuthVarNew(data) {
  var data2 = {};
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.page = data.page;
  data2.size = data.limit;
  data2.Varietie_Code_New = data.where.Varietie_Code_New
    ? data.where.Varietie_Code_New
    : '';
  data2.Specification_Or_Type = data.where.Specification_Or_Type
    ? data.where.Specification_Or_Type
    : '';
  data2.Manufacturing_Ent_Name = data.where.Manufacturing_Ent_Name
    ? data.where.Manufacturing_Ent_Name
    : '';
  data2.CLASS_NUM = data.where.CLASS_NUM ? data.where.CLASS_NUM : '';
  data2.DEVICE_REMARK = data.where.DEVICE_REMARK
    ? data.where.DEVICE_REMARK
    : '';
  if (data != null) {
    var data3 = formdataify(data);
  }
  var aaa = DataToObject(data2, data2);
  const res = await request.post('/VarietieBasicInfo/getDeptAuthVarNew', data2);
  // const res = await request.post('/VarietieBasicInfo/getVar', {
  //     username,
  //     password,
  //     Token
  // });

  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 查询申领单 */
export async function SerachPlanList(data) {
  var data2 = {};
  const where = data.where || {};
  data2.page = data.page;
  data2.size = data.limit;
  // 优先用表格拼好的授权科室；没有时再退回当前科室（与旧版 auth_dept_two_codes 一致）
  const deptNow = store.state.user.info?.DeptNow?.Dept_Two_Code || '';
  const whereDept = where.DeptCode || '';
  const deptCode = whereDept || (deptNow ? `${deptNow},` : '');
  data2.DeptCode = deptCode.endsWith(',') || !deptCode ? deptCode : `${deptCode},`;
  data2.State = where.State ? where.State : '-1';
  data2.SerachName = where.SerachName ? where.SerachName : '';
  data2.Start = where.Start ? where.Start : '';
  // 后端按 PLAN_TIME <= TO_Date(End)（当天 00:00）比较，结束日需 +1 天才含当天记录
  data2.End = where.End
    ? moment(where.End).add(1, 'day').format('YYYY-MM-DD')
    : '';
  data2.isTwoApp = where.isTwoApp ? where.DeptCode : '';
  data2.PlanNum = where.PlanNum ? where.PlanNum : '';
  data2.props = where.props ? where.props : '';
  data2.projectType = where.projectType || '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  const res = await request.get('/DeptApplyPlan/SerachPlanList', {
    params: data2
  });
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 创建申领单 */
export async function CreatList(data) {
  var data2 = DataToObject(data, data);
  var data3 = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/CreatList', data3);
  return res.data;
  // if (res.code == 200) {
  //     return res.data;
  // } else {
  //     return Promise.reject(new Error(res.msg));
  // }
}

/* 查询申领单品种 */
export async function SerachPlanListDeta(data) {
  var data2 = {};
  data2.page = data.page;
  data2.size = data.limit;
  data2.PlanNum = data.where.PlanNum ? data.where.PlanNum : '-1';
  data2.is_second_app = data.where.is_second_app
    ? data.where.is_second_app
    : '';
  data2.SerachName = data.where.SerachName ? data.where.SerachName : '';
  data2.dateFrom = data.where.dateFrom ? data.where.dateFrom : '';
  data2.dateTo = data.where.dateTo ? data.where.dateTo : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.deptTwoCode = store.state.user.info.DeptNow.Dept_Two_Code;

  const res = await request.get('/DeptApplyPlan/SerachPlanListDeta', {
    params: data2
  });
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 删除申领单 */
export async function DeletePlanList(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '-1';
  data2.DeptCode = data.PlanDept ? data.PlanDept : '';
  data2.Operater = data.Operater ? data.Operater : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var aaa = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/DeletePlanList', aaa);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 删除申领单品种 */
export async function DeletePlanDeta(data) {
  var data2 = {};
  data2.ID = data.ID ? data.ID : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/DeletePlanDeta', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 保存并提交 */
export async function PutInListDeta(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/PutInListDeta', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function isHaveZeroDel(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/isHaveZeroDel', rep);

  return res.data;
  // if (res.data.code == 200) {
  //     return res.data;
  // } else {
  //     return Promise.reject(new Error(res.data.msg));
  // }
}

export async function checkHasPendingOrder(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/checkHasPendingOrder', rep);
  return res.data;
}

export async function deleteZeroDel(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/deleteZeroDel', rep);

  return res.data;
  // if (res.data.code == 200) {
  //     return res.data;
  // } else {
  //     return Promise.reject(new Error(res.data.msg));
  // }
}

/* 审批申领单 */
export async function ToExamine(data) {
  var data2 = {};
  data2.PlanNum = data.PlanNum ? data.PlanNum : '';
  data2.Operator = data.Operator ? data.Operator : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/ToExamine', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 审批申领单 */
export async function KeeptListDeta(data) {
  var data2 = {};
  data2.type = '0';
  data2.json = JSON.stringify(data);
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post('/DeptApplyPlan/KeeptListDeta', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 更新备注 */
export async function UpdateApplyPlanBZ(data) {
  var data2 = {};
  data2.ID = data.ID;
  data2.REMARK = data.REMARK ? data.REMARK : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post('/DeptApplyPlan/UpdateApplyPlanBZ', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function SearchHistoryConsumedAndPurchaseDept(data) {
  var date = new Date(Date.now());

  date =
    `${date.toLocaleDateString().replace(/\//g, '-')}` +
    ` ${date.toTimeString().substring(0, 8)}`;

  date = formatDate(date, 'YYYY-MM-DD');

  var data2 = {};
  data2.deptTwoCode = data.deptTwoCode ? data.deptTwoCode : '';
  data2.MONTHLY_TIME = date;
  data2.page = 1;
  data2.size = 999;
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post(
    '/PurchaseOrderApply/SearchHistoryConsumedAndPurchaseDept',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function SearchHistoryCycleConsumedVar(data) {
  var data2 = {};
  data2.deptTwoCode = data.where.deptTwoCode ? data.where.deptTwoCode : '';
  data2.SerachName = data.where.SerachName ? data.where.SerachName : '';
  data2.Specification_Or_Type = data.where.Specification_Or_Type
    ? data.where.Specification_Or_Type
    : '';
  data2.Manufacturing_Ent_Name = data.where.Manufacturing_Ent_Name
    ? data.where.Manufacturing_Ent_Name
    : '';
  data2.dateFrom = data.where.dateFrom ? data.where.dateFrom : '';
  data2.dateTo = data.where.dateTo ? data.where.dateTo : '';
  data2.SearchPlanNum = data.where.SearchPlanNum
    ? data.where.SearchPlanNum
    : '';
  data2.QtyCalcType = data.where.QtyCalcType ? data.where.QtyCalcType : '1';
  data2.PlanNum = data.where.PlanNum ? data.where.PlanNum : '';
  data2.page = data.page ? data.page : 1;
  data2.size = data.limit ? data.limit : 20;
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post(
    '/PurchaseOrderApply/SearchHistoryCycleConsumedVar',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function getApplyOperateTip(data) {
  var data2 = {};
  data2.VARIETIE_SEARCH_VALUE = data.where.VARIETIE_SEARCH_VALUE
    ? data.where.VARIETIE_SEARCH_VALUE
    : '';
  data2.STATE = data.where.STATE ? data.where.STATE : '';
  data2.DEPT_TWO_CODE = data.where.DEPT_TWO_CODE
    ? data.where.DEPT_TWO_CODE
    : '';
  data2.PLAN_NUMBER = data.where.PLAN_NUMBER ? data.where.PLAN_NUMBER : '';
  data2.PLAN_TIME_START = data.where.PLAN_TIME_START
    ? data.where.PLAN_TIME_START
    : '';
  data2.PLAN_TIME_END = data.where.PLAN_TIME_END
    ? data.where.PLAN_TIME_END
    : '';
  data2.page = data.page ? data.page : '';
  data2.size = data.limit ? data.limit : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.STORAGE = data.where.STORAGE ? data.where.STORAGE : '';
  data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
  data2.PLAN_TIME_END = data.where.PLAN_TIME_END ? data.where.PLAN_TIME_END : '';

  var rep = formdataify(data2);

  const res = await request.post('/DeptApplyPlan/getApplyOperateTip', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}


export async function getApplyOperateTipExcel(data) {
  var data2 = {};
  data2.VARIETIE_SEARCH_VALUE = data.where.VARIETIE_SEARCH_VALUE
    ? data.where.VARIETIE_SEARCH_VALUE
    : '';
  data2.STATE = data.where.STATE ? data.where.STATE : '';
  data2.DEPT_TWO_CODE = data.where.DEPT_TWO_CODE
    ? data.where.DEPT_TWO_CODE
    : '';
  data2.PLAN_NUMBER = data.where.PLAN_NUMBER ? data.where.PLAN_NUMBER : '';
  data2.PLAN_TIME_START = data.where.PLAN_TIME_START
    ? data.where.PLAN_TIME_START
    : '';
  data2.PLAN_TIME_END = data.where.PLAN_TIME_END
    ? data.where.PLAN_TIME_END
    : '';
  data2.page = data.page ? data.page : '';
  data2.size = data.limit ? data.limit : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/getApplyOperateTipExcel', rep);
  return res.data;
}

export async function QueryPageLayUIByJYK(data) {
  var data2 = {};
  data2.varietieCode = data.where.varietieCode ? data.where.varietieCode : '';
  data2.varietieName = data2.varietieCode;
  data2.state = data.where.state ? data.where.state : '0';
  data2.IS_CHARGE = data.where.IS_CHARGE ? data.where.IS_CHARGE : '-1';
  data2.IS_BIDDING = data.where.IS_BIDDING ? data.where.IS_BIDDING : '-1';
  data2.SPECIAL_PURCHASE = data.where.SPECIAL_PURCHASE
    ? data.where.SPECIAL_PURCHASE
    : '-1';
  data2.ONEOFF_STERILIZATION_PACKAGING = data.where
    .ONEOFF_STERILIZATION_PACKAGING
    ? data.where.ONEOFF_STERILIZATION_PACKAGING
    : '-1';
  data2.STORAGE_TYPE = data.where.STORAGE_TYPE ? data.where.STORAGE_TYPE : '-1';
  data2.IS_EMBEDDED = data.where.IS_EMBEDDED ? data.where.IS_EMBEDDED : '-1';
  data2.IS_SERIAL_NUMBER = data.where.IS_SERIAL_NUMBER
    ? data.where.IS_SERIAL_NUMBER
    : '-1';
  data2.IS_INTERVENED = data.where.IS_INTERVENED
    ? data.where.IS_INTERVENED
    : '-1';
  data2.IS_PROTECT = data.where.IS_PROTECT ? data.where.IS_PROTECT : '-1';
  data2.HIGH_OR_LOW_CLASS = data.where.HIGH_OR_LOW_CLASS
    ? data.where.HIGH_OR_LOW_CLASS
    : '-1';
  data2.HIGH_OR_LOW_CLASS_TWO = data.where.HIGH_OR_LOW_CLASS_TWO
    ? data.where.HIGH_OR_LOW_CLASS_TWO
    : '-1';
  data2.IS_EQUIPMENT_CHANGE = data.where.IS_EQUIPMENT_CHANGE
    ? data.where.IS_EQUIPMENT_CHANGE
    : '-1';
  data2.HIGH_CLASS_XH_SEARCH = data.where.HIGH_CLASS_XH_SEARCH
    ? data.where.HIGH_CLASS_XH_SEARCH
    : '';
  data2.enable = data.where.enable ? data.where.enable : '1';
  data2.priceChangeTimeStart = data.where.priceChangeTimeStart
    ? data.where.priceChangeTimeStart
    : '';
  data2.priceChangeTimeEnd = data.where.priceChangeTimeEnd
    ? data.where.priceChangeTimeEnd
    : '';
  data2.APPROVAL_STATE = data.where.APPROVAL_STATE
    ? data.where.APPROVAL_STATE
    : '';
  data2.vdzh_sx = data.where.vdzh_sx ? data.where.vdzh_sx : '0';
  data2.SCQY = data.where.SCQY ? data.where.SCQY : '';
  data2.SUP = data.where.SUP ? data.where.SUP : '';
  data2.Specification_Or_Type = data.where.Specification_Or_Type
    ? data.where.Specification_Or_Type
    : '';
  data2.ZCZ = data.where.ZCZ ? data.where.ZCZ : '';
  data2.field = data.where.order ? data.where.order.sort : '';
  data2.order = data.where.order ? data.where.order.order : '';

  data2.page = data.page ? data.page : '';
  data2.size = data.limit ? data.limit : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post('/VarietieBasicInfo/QueryPageLayUIByJYK', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function getDeptContractExpiryReminders(deptTwoCode, page = 1, size = 50) {
  const rep = formdataify({
    Dept_Two_Code: deptTwoCode,
    page,
    size,
    Token: sessionStorage.getItem(TOKEN_STORE_NAME)
  });
  const res = await request.post(
    '/DeptOneBulkCargoAuthVar/GetDeptContractExpiryReminders',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  }
  return Promise.reject(new Error(res.data.msg || '获取合同到期提醒失败'));
}

export async function getOneAuthVarWithDept(data) {
  var data2 = {};
  data2.Dept_Two_Code = data.where.Dept_Two_Code
    ? data.where.Dept_Two_Code
    : '';
  data2.Varietie_Name = data.where.Varietie_Name
    ? data.where.Varietie_Name
    : '';
  data2.Specification_Or_Type = data.where.Specification_Or_Type
    ? data.where.Specification_Or_Type
    : '';
  data2.APPROVAL_NUMBER = data.where.APPROVAL_NUMBER
    ? data.where.APPROVAL_NUMBER
    : '';
  data2.Manufacturing_Ent_Name = data.where.Manufacturing_Ent_Name
    ? data.where.Manufacturing_Ent_Name
    : '';
  data2.Enable = data.where.Enable ? data.where.Enable : '1';
  data2.VAR_ENABLE = data.where.VAR_ENABLE ? data.where.VAR_ENABLE : '1';

  data2.page = data.page ? data.page : '';
  data2.size = data.limit ? data.limit : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post(
    '/DeptOneBulkCargoAuthVar/getOneAuthVarWithDept',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function ReturnInitState(data) {
  var data2 = {};
  data2.IDs = data.IDs;
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  var rep = formdataify(data2);

  const res = await request.post('/DeptApplyPlan/ReturnInitState', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}
export async function deleteOneAuthVarWithDeptItem(row) {
  var data2 = {};
  data2.ID = row.ID;
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  var rep = formdataify(data2);
  const res = await request.post(
    '/DeptOneBulkCargoAuthVar/deleteOneAuthVarWithDeptItem',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function deleteOneAuthVarWithDeptItems(data) {
  var data2 = {};
  data2.IDs = data.ID;
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  var rep = formdataify(data2);
  const res = await request.post(
    '/DeptOneBulkCargoAuthVar/deleteOneAuthVarWithDeptItems',
    rep
  );
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function submitStockingDataItem(data) {
  var data2 = {};
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.GENERATE_MAN = data.GENERATE_MAN;
  data2.GENERATE_DATE = data.GENERATE_DATE;
  var rep = formdataify(data2);
  const res = await request.post('/AJykDept/submitStockingDataItem', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function deleteStockingDataItem(data) {
  var data2 = {};
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.DEPT_TWO_CODE = data.DEPT_TWO_CODE;
  data2.GENERATE_DATE = data.GENERATE_DATE;
  var rep = formdataify(data2);
  const res = await request.post('/AJykDept/deleteStockingDataItem', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function ImportTempExcel(data) {
  const token = sessionStorage.getItem(TOKEN_STORE_NAME) || '';
  if (data instanceof FormData) {
    if (data.has('Token')) {
      data.set('Token', token);
    } else {
      data.append('Token', token);
    }
  } else if (data && typeof data === 'object') {
    data.Token = token;
  }
  const res = await request.post('/DeptApplyPlan/ImpApplyPlanV2Var', data);
  const code = res.data && res.data.code;
  if (code == 200 || code === '200') {
    return res.data;
  }
  return Promise.reject(new Error((res.data && res.data.msg) || '导入失败'));
}

export async function Approval(data) {
  var data2 = {};
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
  data2.Operator = store.state.user.info.Nickname;
  data2.PlanNum = data.PlanNum;
  var rep = formdataify(data2);
  const res = await request.post('/DeptApplyPlan/Approval', rep);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

export async function GetOrderNumById(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    id: data.where.id
  }
  const res = await request.post('/Commons/GetOrderNumById', formatData);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

//获取品种列表
export async function getVarietieSku(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    VARIETIE_CODE: data.where.VARIETIE_CODE
  }
  const res = await request.post('/VarietieBasicInfo/getVarietieSku', formatData);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(res.data.msg);
  }
}

//获取科研项目列表
export async function getResearchProjects(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    deptCode: data && data.deptCode ? data.deptCode : store.state.user.info.DeptNow.Dept_Two_Code,
    page: data && data.page ? data.page : 1,
    size: data && data.pageSize ? data.pageSize : 20,
    search: data && data.search ? data.search : ''
  }
  const res = await request.post('/pekingApplication/getSubjects', formatData);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(res.data.msg);
  }
}

//查询对应科室的库区
export async function getDeptTwoRegion(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    deptTwoCode: data.deptTwoCode || '',
    type: data.type || 0,
    account: data.account || ''
  }
  const res = await request.get('/DeptTwoRegion/getDeptTwoRegion', {
    params: formatData
  });
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

// 查询对应科室的库区 按科室选择
export async function getDeptTwoRegion2(data) {
  const formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    deptTwoCode: data.deptTwoCode || '',
    type: data.type || 0,
    account: ''
  }
  const res = await request.get('/DeptTwoRegion/getDeptTwoRegion', {
    params: formatData
  });
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/* 更新申领单数量 */
export async function upPlanListDelCount(data) {
  var formatData = {
    Token: sessionStorage.getItem(TOKEN_STORE_NAME),
    ID: data.ID,
    Qty: data.Qty
  };
  if (data.Coefficient !== undefined && data.Coefficient !== null) {
    formatData.Coefficient = data.Coefficient;
  }
  if (data.PackQty !== undefined && data.PackQty !== null) {
    formatData.PackQty = data.PackQty;
  }
  const res = await request.post('/DeptApplyPlan/upPlanListDelCount', formdataify(formatData));
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}


/* 更新申领单主单备注 */
export async function ApplyPlanUpdateRemarks(data) {
  var data2 = {};
  data2.ApplyPlanNum = data.ApplyPlanNum ? data.ApplyPlanNum : '';
  data2.Remarks = data.Remarks !== undefined ? data.Remarks : '';
  data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

  const res = await request.get('/DeptApplyPlan/ApplyPlanUpdateRemarks', {
    params: data2
  });
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}

/** 打印申领单 */
export async function createApplyDateExcel(planNum, deptName) {
  const res = await request.get('/DeptApplyPlan/CreateApplyDateExcel', {
    params: {
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      PlanNum: planNum || '',
      DeptName: deptName || store?.state?.user?.info?.DeptNow?.Dept_Two_Name || ''
    }
  });
  if (res.data?.code == 200) {
    return res.data;
  }
  throw new Error(res.data?.msg || '打印失败');
}

/** STZX 计划单打印 */
export async function stzxMonthPlanJYPrint(planNum) {
  const res = await request.get('/MonthClearing/STZX_MonthPlanJYPrint', {
    params: {
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      PlanNum: planNum || ''
    }
  });
  if (res.data?.code == 200) {
    return res.data;
  }
  throw new Error(res.data?.msg || '打印失败');
}

/** 消耗超限校验 */
export async function getApplyPlanIsCanAdd(consumedCost, purchaseCost) {
  const res = await request.get('/DeptApplyPlan/getApplyPlanIsCanAdd', {
    params: {
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      Consumed_Cost: consumedCost,
      Purchase_Cost: purchaseCost
    }
  });
  if (res.data?.code == 200) {
    return res.data;
  }
  throw new Error(res.data?.msg || '不可创建申领单');
}

/** 引用常规模板 */
export async function serachCommonDeta(planNum) {
  const res = await request.post(
    '/DeptApplyPlan/SerachCommonDeta',
    formdataify({
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      DeptCode: store?.state?.user?.info?.DeptNow?.Dept_Two_Code || '',
      PlanNum: planNum || ''
    })
  );
  if (res.data?.code == 200) {
    return res.data;
  }
  throw new Error(res.data?.msg || '引用失败');
}

/** 订单收货明细 */
export async function getDeptTwoGoodsOperateDtl(data) {
  const { page = 1, limit = 50, where = {} } = data;
  const deptCodes = (store?.state?.user?.info?.userDept || [])
    .map((d) => d.Dept_Two_Code)
    .join(',');
  const res = await request.post(
    '/DeptApplyPlan/getDEPT_TWO_GOODS_OPERATE_DTL',
    formdataify({
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      page,
      size: limit,
      VARIETIE_SEARCH_VALUE: where.varietieSearch || '',
      ORDER_NUM: where.orderNum || '',
      STATE: where.state ?? '0',
      DEPT_TWO_CODE: where.deptTwoCode || deptCodes
    })
  );
  if (res.data?.code == 200 || res.data?.code === '200') {
    return res.data;
  }
  throw new Error(res.data?.msg || '查询失败');
}

/** 确认订单收货 */
export async function commitDeptTwoGoodsOperateDtl(rows) {
  const res = await request.post(
    '/DeptApplyPlan/getDEPT_TWO_GOODS_OPERATE_DTLCommit',
    formdataify({
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      json: JSON.stringify(rows || [])
    })
  );
  if (res.data?.code == 200 || res.data?.code === '200') {
    return res.data;
  }
  throw new Error(res.data?.msg || '收货失败');
}

/** 合并订单 */
export async function hbApplyPlanOrder(mainOrder, rows) {
  const res = await request.post(
    '/DeptApplyPlan/hbApplyPlanOrder',
    formdataify({
      Token: sessionStorage.getItem(TOKEN_STORE_NAME),
      mainOrder: mainOrder || '',
      json: JSON.stringify(rows || [])
    })
  );
  if (res.data?.code == 200 || res.data?.code === '200') {
    return res.data;
  }
  throw new Error(res.data?.msg || '合并失败');
}

export async function cancelOneAuthVarWithDept(data) {
  const postData = {
    Varietie_Code: data.Varietie_Code,
    Dept_One_Code: data.Dept_One_Code,
    Token: sessionStorage.getItem(TOKEN_STORE_NAME)
  };
  const formData = formdataify(postData);
  const res = await request.post('/DeptOneBulkCargoAuthVar/UpdateDEPT_ONE_BULK_State', formData);
  if (res.data.code == 200) {
    return res.data;
  } else {
    return Promise.reject(new Error(res.data.msg));
  }
}
