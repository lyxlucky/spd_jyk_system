import request from '@/utils/request';
import { formdataify, DataToObject } from '@/utils/formdataify';
import store from '@/store';
import { TOKEN_STORE_NAME } from '@/config/setting';


/* 获取补货数据*/
export async function SearchDistributeListJYK(data) {
    var data2 = {};
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);
    data2.page = data.page;
    data2.size = data.limit;
    data2.stock_out_distribute_number = data.where.stock_out_distribute_number ? data.where.stock_out_distribute_number : '';
    data2.delivery_start_date = data.where.delivery_start_date ? data.where.delivery_start_date : '';
    data2.delivery_end_date = data.where.delivery_end_date ? data.where.delivery_end_date : '';
    data2.dept_two_code = store.state.user.info.DeptNow.Dept_Two_Code
    ? store.state.user.info.DeptNow.Dept_Two_Code
    : '';

    DataToObject(data, data2)
    if (data != null) {
        var data3 = formdataify(data);
    }
    const res = await request.post('/PickDistributionmgmt/SearchDistributeListJYK', data3);
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}


export async function GetDistributeDefDetailNum(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.stock_out_distribute_number = data.where.stock_out_distribute_number ? data.where.stock_out_distribute_number : '';
    data2.state = data.where.state || '';
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

    const res = await request.get('/PickDistributionmgmt/GetDistributeDefDetailNumJYK', {
        params: data2
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

export async function GetDistributeDefDetail(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.dept_two_var_distribute_dtl_id = data.where.dept_two_var_distribute_dtl_id ? data.where.dept_two_var_distribute_dtl_id : '';
    data2.Varietie_Code = data.where.Varietie_Code ? data.where.Varietie_Code : '';
    data2.state = data.where.state ? data.where.state : '';
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

    const res = await request.get('/PickDistributionmgmt/GetDistributeDefDetailJYK', {
        params: data2
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

/*获得品种明细列表*/
export async function GetDistributeDetail(data) {
    var data2 = {};
    data2.page = data.page;
    data2.size = data.limit;
    data2.stock_out_distribute_number = data.where.stock_out_distribute_number ? data.where.stock_out_distribute_number : ''
    data2.Token = sessionStorage.getItem(TOKEN_STORE_NAME);

    const res = await request.get('/PickDistributionmgmt/GetDistributeDetailJYK', {
        params: data2
    });
    if (res.data.code == 200) {
        return res.data;
    } else {
        return Promise.reject(new Error(res.data.msg));
    }
}

