import request from '@/utils/request';
import { getToken } from '@/utils/token-util';

export async function post(action, params) {
  const body = new FormData();
  Object.entries({ ...params, Token: getToken() }).forEach(([key, value]) => {
    if (value != null) body.append(key, value);
  });
  const path = action.includes('/') ? action : '/InventorySec/' + action;
  const { data } = await request.post(path, body);
  if (Number(data.code) !== 200) throw new Error(data.msg || '盘点操作失败');
  return data;
}

export const detailColumns = [
  ['INVENTORYSEC_ID', '单号'],
  ['MATERIAL_CODE', '材料编码'],
  ['CONSUMABLENAME', '耗材名称'],
  ['MODEL', '型号'],
  ['UNIT', '单位'],
  ['MANUFACTUR_ENTERPRISE', '生产企业'],
  ['INVENTORY_BASE', '上月库存'],
  ['RECEIPT_QUANTITY', '入库数量'],
  ['DEPT_TWO_COUNT', '二级库库存'],
  ['NO_USE_COUNT', '已结算未使用库存'],
  ['INVENTORY_RECEIPT_QUANTITY', '总数量'],
  ['consumption', '理论消耗数量'],
  ['THEORETICAL_CONSUMPTION', '出库数量'],
  ['XZ_COUNT', '修正数量'],
  ['matchesStock', '出入库是否相符'],
  ['REARKS', '说明'],
  ['ID', '唯一标识']
];

export function displayDetail(row) {
  return {
    ...row,
    consumption:
      Number(row.INVENTORY_BASE) +
      Number(row.RECEIPT_QUANTITY) -
      Number(row.INVENTORY_RECEIPT_QUANTITY),
    matchesStock: String(row.IS_WAREHOUS) === '1' ? '是' : '否'
  };
}

export function ids(rows) {
  return rows.map((row) => row.ID).join(',');
}
