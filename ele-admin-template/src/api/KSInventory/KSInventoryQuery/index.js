import request from '@/utils/request';
import { formdataify, DataToObject } from '@/utils/formdataify';
import { TOKEN_STORE_NAME, } from '@/config/setting';
import store from '@/store';

/** 后端 GetJykMainShelf 的 order 需为 JSON 字符串，如 {"sort":"BATCH","order":"asc"} */
function getJykMainShelfOrder(order) {
    if (!order || typeof order !== 'object' || !order.sort) {
        return '';
    }
    let sort = order.sort;
    let orderDir = order.order || 'asc';
    if (orderDir === 'ascending') orderDir = 'asc';
    if (orderDir === 'descending') orderDir = 'desc';
    if (sort === 'STORAGED_DAYS_SORT') {
        sort = 'RECORD_TIME';
        orderDir = orderDir === 'asc' ? 'desc' : 'asc';
    }
    return JSON.stringify({ sort, order: orderDir });
}

export async function GetJykMainShelf(data) {
    var where = (data && data.where) || {};
    var deptCode =
        (store.state.user.info.DeptNow &&
            store.state.user.info.DeptNow.Dept_Two_Code) ||
        '';
    if (!deptCode) {
        return Promise.reject(new Error('未获取到科室编码，请重新登录或切换科室'));
    }
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = where.Name ? where.Name : '';
    data2.SPEC = where.SPEC ? where.SPEC : '';
    data2.MANUFACTURING_ENT_NAME = where.MANUFACTURING_ENT_NAME
        ? where.MANUFACTURING_ENT_NAME
        : '';
    data2.DEPTNAME = where.DEPTNAME ? where.DEPTNAME : '';
    data2.DEF_NO_PKG_CODE = where.DEF_NO_PKG_CODE ? where.DEF_NO_PKG_CODE : '';
    data2.TYPE = where.TYPE !== undefined && where.TYPE !== null ? where.TYPE : '1';
    data2.COUNT =
        where.COUNT !== undefined && where.COUNT !== null ? where.COUNT : '1';
    data2.DELIVERY_NUMBER = where.DELIVERY_NUMBER ? where.DELIVERY_NUMBER : '';
    data2.DeptCode = String(deptCode);
    data2.xqDay = where.xqDay ? where.xqDay : 0;
    data2.order = getJykMainShelfOrder(data.order);
    data2.batch = where.batch ? where.batch : '';
    data2.CLASSIFIC_PROPERTIES = where.CLASSIFIC_PROPERTIES
        ? where.CLASSIFIC_PROPERTIES
        : '';
    if (data.forScanDef === true) {
        data2.forScanDef = true;
    }
    const res = await request.get('/AJykDept/GetJykMainShelf', {
        params: data2
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg || '库存查询失败'));
    }
}


export async function GetJykMainShelfHz(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = data.where.Name ? data.where.Name : '';
    data2.SPEC = data.where.SPEC ? data.where.SPEC : '';
    data2.MANUFACTURING_ENT_NAME = data.where.MANUFACTURING_ENT_NAME ? data.where.MANUFACTURING_ENT_NAME : '';
    data2.DEPTNAME = data.where.DEPTNAME ? data.where.DEPTNAME : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
    data2.COUNT = data.where.COUNT ? data.where.COUNT : '';
    data2.DELIVERY_NUMBER = data.where.DELIVERY_NUMBER ? data.where.DELIVERY_NUMBER : '';
    data2.DeptCode = data.where.DeptCode ? data.where.DeptCode : '';


    const res = await request.get('/AJykDept/GetJykMainShelfHz', {
        params: data2,
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}


export async function GetJykDetailShelf(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = data.where.Name ? data.where.Name : '';
    data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
    data2.DELIVERY_NUMBER = data.where.DELIVERY_NUMBER ? data.where.DELIVERY_NUMBER : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    // data2.DeptCode = store.state.user.info.DeptNow.Dept_Two_Code
    // ? store.state.user.info.DeptNow.Dept_Two_Code : ""
    data2.DeptCode = data.where.DeptCode ? data.where.DeptCode : '';

    const res = await request.get('/AJykDept/GetJykDetailShelf', {
        params: data2,
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function GetJykDetailShelfNewGroup(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = data.where.Name ? data.where.Name : '';
    data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
    data2.DELIVERY_NUMBER = data.where.DELIVERY_NUMBER ? data.where.DELIVERY_NUMBER : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.MANUFACTURER = data.where.MANUFACTURER ? data.where.MANUFACTURER : '';
    data2.PROD_REGISTRATION = data.where.PROD_REGISTRATION ? data.where.PROD_REGISTRATION : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.BATCH = data.where.BATCH ? data.where.BATCH : '';
    // data2.DeptCode = store.state.user.info.DeptNow.Dept_Two_Code
    // ? store.state.user.info.DeptNow.Dept_Two_Code : ""
    data2.DeptCode = data.where.DeptCode ? data.where.DeptCode : '';
    data2.startTime = data.where.startTime ? data.where.startTime : '';
    data2.endTime = data.where.endTime ? data.where.endTime : '';

    const res = await request.get('/AJykDept/GetJykDetailShelfNewGroup', {
        params: data2,
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function GetJykDetailShelfNew(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = data.where.Name ? data.where.Name : '';
    data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
    data2.DELIVERY_NUMBER = data.where.DELIVERY_NUMBER ? data.where.DELIVERY_NUMBER : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.MANUFACTURER = data.where.MANUFACTURER ? data.where.MANUFACTURER : '';
    data2.PROD_REGISTRATION = data.where.PROD_REGISTRATION ? data.where.PROD_REGISTRATION : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.BATCH = data.where.BATCH ? data.where.BATCH : '';
    // data2.DeptCode = store.state.user.info.DeptNow.Dept_Two_Code
    // ? store.state.user.info.DeptNow.Dept_Two_Code : ""
    data2.DeptCode = data.where.DeptCode ? data.where.DeptCode : '';
    data2.startTime = data.where.startTime ? data.where.startTime : '';
    data2.endTime = data.where.endTime ? data.where.endTime : '';

    const res = await request.get('/AJykDept/GetJykDetailShelfNew', {
        params: data2,
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function saveJykOutInfo(data) {
    var data2 = {};
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.VARIETIE_CODE = data.VARIETIE_CODE ? data.VARIETIE_CODE : '';
    data2.BATCH = data.BATCH ? data.BATCH : '';
    data2.DEPT_TWO_CODE = data.DEPT_TWO_CODE ? data.DEPT_TWO_CODE : '';
    data2.BATCH_VALIDITY_PERIOD = data.BATCH_VALIDITY_PERIOD ? data.BATCH_VALIDITY_PERIOD : '2099-01-01';
    data2.COUNT = data.COUNT ? data.COUNT : 0;
    data2.qty = data.qty ? data.qty : 0;
    data2.mark = data.mark ? data.mark : '';

    DataToObject(data, data2)
    if (data != null) {
        var data3 = formdataify(data);
    }
    const res = await request.post('/TwoDeptApply/saveJykOutInfo', data3);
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

export async function DeptReceivingScanOrder(data) {
    var data2 = {};
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.DistributeNumber = data.DistributeNumber ? data.DistributeNumber : '';

    var data3 = formdataify(data2)
    // DataToObject(data,data2)
    // if(data != null){
    //     var data3 = formdataify(data);
    // }
    const res = await request.post('/DeptHisDefZxyy/DeptReceivingScanOrder', data3);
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


export async function GenerateStockData(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.Name = data.where.Name ? data.where.Name : '';
    data2.SPEC = data.where.SPEC ? data.where.SPEC : '';
    data2.MANUFACTURING_ENT_NAME = data.where.MANUFACTURING_ENT_NAME ? data.where.MANUFACTURING_ENT_NAME : '';
    data2.DEPTNAME = data.where.DEPTNAME ? data.where.DEPTNAME : '';
    data2.DEF_NO_PKG_CODE = data.where.DEF_NO_PKG_CODE ? data.where.DEF_NO_PKG_CODE : '';
    data2.TYPE = data.where.TYPE ? data.where.TYPE : '';
    data2.COUNT = data.where.COUNT ? data.where.COUNT : '';
    data2.DELIVERY_NUMBER = data.where.DELIVERY_NUMBER ? data.where.DELIVERY_NUMBER : '';
    data2.DeptCode = data.where.DeptCode ? data.where.DeptCode : '';
    data2.xqDay = data.where.xqDay ? data.where.xqDay : 0;
    data2.order = data.order ? data.order : '';
    data2.Nickname = data.Nickname ? data.Nickname : '';
    data2.batch = data.where.batch ? data.where.batch : '';
    data2.CLASSIFIC_PROPERTIES = data.where.CLASSIFIC_PROPERTIES
        ? data.where.CLASSIFIC_PROPERTIES
        : '';

    var data3 = formdataify(data2)

    const res = await request.post('/AJykDept/GenerateStockData', data3);
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function syncStocktakingData(data) {
    var data2 = {};
    data2.deptCode = store.state.user.info.DeptNow.Dept_Two_Code
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    var data3 = formdataify(data2)
    const res = await request.post('/AJykDept/syncStocktakingData', data3);
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function BatchInsertScanDef2(data) {
    var data2 = {};
    data2.DEP_STR = data.DEP_STR;
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    const bindMachine = data.bindMachine || '';
    const [code, description] = bindMachine.split('/');
    data2.INSTRUMENT_CODE = code || '';
    data2.INSTRUMENT_NAME = description || '';
    var data3 = formdataify(data2);
    const res = await request.post('/DeptConsume/BatchInsertScanDef2', data3);
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg || '添加失败'));
    }
}


export async function GetClassificProp() {
    const res = await request.get('/AJykDept/GetClassificProp', {
        params: {
            Token: sessionStorage.getItem(TOKEN_STORE_NAME)
        }
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function getJykMainShelfWithUdi(data) {
    var data2 = {};
    data2.DEPT_TWO_CODE = store.state.user.info.DeptNow.Dept_Two_Code
    data2.UDI = data.udi ? data.udi : '';
    data2.page = '1';
    data2.size = '9999';
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    const res = await request.get('/AJykDept/GetJykMainShelfWithUdi', {
        params: data2,
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}



