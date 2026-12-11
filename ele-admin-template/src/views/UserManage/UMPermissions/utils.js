import { utils, writeFile } from 'xlsx';
import { isButtonPermission } from '@/utils/permissionType';

export function isOkCode(code) {
  return code === 200 || code === '200';
}

export function isDeleteOk(data) {
  return data === 1 || data === '1';
}

export function permissionErrorMessage(error, action) {
  const { response } = error;
  const detail =
    response?.data?.msg || response?.data?.ExceptionMessage || response?.data?.Message || '';
  const oracleCode = String(detail).match(/ORA-(\d{5})/)?.[1];
  switch (oracleCode) {
    case '00001':
      return `${action}失败：权限名称或链接与现有配置重复`;
    case '12899':
    case '01401':
      return `${action}失败：名称、链接或备注等字段过长`;
    case '02291':
      return `${action}失败：关联配置不存在，请刷新后重试`;
    case '02292':
      return `${action}失败：仍有其他配置使用该权限`;
  }
  if (response?.status === 401) return '登录失效，请重新登录';
  if (response?.status === 403) return `当前账号无权${action}`;
  if (response?.status >= 500) return `${action}失败：服务异常，请稍后重试`;
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return `${action}失败：网络连接异常，请检查网络`;
  }
  return (!error.isAxiosError && error.message) || `${action}失败，请重试`;
}

const EXPORT_HEADERS = ['权限名称', '链接', '父级菜单', '排序', '类型', '备注'];

export function formatPermissionType(type) {
  return isButtonPermission({ TYPE: type }) ? '按钮' : '菜单';
}

export function exportPermissionExcel(rows) {
  const data = [EXPORT_HEADERS];
  (rows || []).forEach((row) => {
    data.push([
      row.Permission_Name,
      row.Permission_Url || '',
      row.Parent_Name || '',
      row.SORT == null ? '' : row.SORT,
      formatPermissionType(row.TYPE),
      row.Remarks || '无'
    ]);
  });
  const sheet = utils.aoa_to_sheet(data);
  writeFile({ SheetNames: ['权限列表'], Sheets: { 权限列表: sheet } }, '权限列表.xlsx');
}

export function formatRemark(remarks) {
  if (remarks == null || remarks === '') {
    return '无';
  }
  return remarks;
}
