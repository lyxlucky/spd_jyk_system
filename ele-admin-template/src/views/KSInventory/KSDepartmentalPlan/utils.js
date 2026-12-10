import moment from 'moment';
import store from '@/store';
import { BACK_BASE_URL, HOME_HP } from '@/config/setting';

export const CONTRACT_EXPIRE_DAYS_CONFIG_KEY = 'APPLY_PLAN_CONTRACT_EXPIRE_DAYS';

const SZSE_HOSPITAL_CODES = ['se2', 'szse', 'szse_lh', 'szse_dp'];

/**
 * 判断当前是否市二及其分院（sebb/selh/sedp 均映射为 se2，同时兼容 szse/szse_lh/szse_dp）。
 */
export function isSzseHospital(homeHp = HOME_HP) {
  const normalized = String(homeHp || '')
    .trim()
    .toLowerCase();
  if (!normalized) return false;
  return (
    SZSE_HOSPITAL_CODES.includes(normalized) || normalized.startsWith('se2')
  );
}

/**
 * 判断当前申领单在市二院区是否开启科室计划两步审批（IS_APPLY_PLAN_REVIEW === '1'）。
 * 非市二院区或开关未开启均返回 false（保持默认流程）。
 */
export function isSzsePlanTwoStepReview(planRow, homeHp = HOME_HP) {
  if (!isSzseHospital(homeHp) || !planRow) return false;
  return String(planRow.IS_APPLY_PLAN_REVIEW) === '1';
}

export function openExcelFile(fileName) {
  const base = (BACK_BASE_URL || '').replace(/\/$/, '');
  const url = `${base}/Excel/files/${encodeURIComponent(fileName)}`;
  if (HOME_HP === 'szlh') {
    const a = document.createElement('a');
    a.href = url;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } else {
    window.open(url);
  }
}

/**
 * 导出权限（对齐老系统 Home.cshtml）
 * - 非市二：export-* 默认可见
 * - 市二(szse*)：需有对应 Permission_Url
 * - 开发环境：始终可见
 */
export function hasExportPermission(permissionUrl) {
  if (!permissionUrl) return true;
  const isSzse = String(HOME_HP || '').startsWith('szse');
  if (!isSzse && String(permissionUrl).startsWith('export-')) {
    return true;
  }
  if (process.env.NODE_ENV === 'development') {
    return true;
  }
  const authorities = store?.state?.user?.authorities || [];
  if (authorities.includes(permissionUrl)) return true;
  const list = store?.state?.user?.info?.permission_group || [];
  return list.some((p) =>
    [p.Permission_Url, p.PERMISSION_URL, p.component, p.path, p.title].some(
      (v) => v === permissionUrl
    )
  );
}

export const DEPT_SCOPE_ALL = '__ALL__';
export const DEPT_SCOPE_CURRENT = '__CURRENT__';

export function buildUserDeptCodes() {
  return (store?.state?.user?.info?.userDept || [])
    .map((d) => d.Dept_Two_Code)
    .join(',');
}

export function buildCurrentDeptCode(userInfo = store?.state?.user?.info) {
  const deptNow = userInfo?.DeptNow?.Dept_Two_Code;
  if (deptNow === null || deptNow === undefined) return '';
  const code = String(deptNow).trim();
  return code ? `${code},` : '';
}

export function canViewAllAuthDeptPlans(userInfo = store?.state?.user?.info) {
  return String(userInfo?.IS_VIEW_ALL_DEPT_PLAN ?? '0') === '1';
}

export function buildUserDeptCodeList(userInfo = store?.state?.user?.info) {
  const seen = new Set();
  const codes = [];
  (userInfo?.userDept || []).forEach((d) => {
    if (!d || d.Dept_Two_Code === null || d.Dept_Two_Code === undefined) return;
    const code = String(d.Dept_Two_Code).trim();
    if (code && !seen.has(code)) {
      seen.add(code);
      codes.push(code);
    }
  });
  return codes.length ? `${codes.join(',')},` : buildCurrentDeptCode(userInfo);
}

/**
 * 解析科室申领计划主表查询与导出使用的 DeptCode（带尾部逗号）：
 * - 未开启全科室查看开关：固定返回当前科室 DeptNow；
 * - 已开启开关：支持全部授权科室（默认）、当前科室或单个授权科室。
 */
export function resolvePlanQueryDeptCode(
  userInfo = store?.state?.user?.info,
  deptScope
) {
  if (!canViewAllAuthDeptPlans(userInfo)) {
    return buildCurrentDeptCode(userInfo);
  }
  if (deptScope === DEPT_SCOPE_CURRENT) {
    return buildCurrentDeptCode(userInfo);
  }
  if (!deptScope || deptScope === DEPT_SCOPE_ALL) {
    return buildUserDeptCodeList(userInfo);
  }
  const target = String(deptScope).trim();
  if (!target) {
    return buildUserDeptCodeList(userInfo);
  }
  const currentCode =
    userInfo?.DeptNow?.Dept_Two_Code != null
      ? String(userInfo.DeptNow.Dept_Two_Code).trim()
      : '';
  const allowed =
    target === currentCode ||
    (userInfo?.userDept || []).some(
      (d) =>
        d &&
        d.Dept_Two_Code != null &&
        String(d.Dept_Two_Code).trim() === target
    );
  return allowed ? `${target},` : buildCurrentDeptCode(userInfo);
}

export function formatPlanDateTime(cellValue) {
  if (!cellValue) return '';
  const raw = String(cellValue).trim();
  if (!raw || raw.startsWith('0001-01-01')) return '';
  const parsed = moment(raw);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm:ss') : '';
}

export function filterPlanDetailByVariety(list, varietyFilter) {
  if (!varietyFilter || varietyFilter === '-1') return list;
  if (varietyFilter === '0') {
    return (list || []).filter((row) => !Number(row.PlanQty));
  }
  if (varietyFilter === '1') {
    return (list || []).filter((row) => Number(row.PlanQty));
  }
  return list;
}

/**
 * 解析 CONFIG 表中合同近效期提醒天数：
 * 0、空值、负数或非法值均视为 0（不判断）。
 */
export function parseContractExpireDays(rawValue) {
  if (rawValue === null || rawValue === undefined) return 0;
  const text = String(rawValue).trim();
  if (!text) return 0;
  const days = Number(text);
  if (!Number.isFinite(days) || days <= 0) return 0;
  return Math.floor(days);
}

/**
 * 按近效期天数筛选合同已过期或即将到期的申领明细。
 * warnDays <= 0 时不判断，直接返回空数组。
 */
export function collectContractExpireWarnLines(list, warnDays, now) {
  const days = parseContractExpireDays(warnDays);
  if (days <= 0) return [];
  const today = moment(now).startOf('day');
  const expiredItems = [];
  (list || []).forEach((element) => {
    if (!element) return;
    if (element.DTL_IS_DELETE == '0' || element.DTL_IS_DELETE == 0) return;
    const qty = parseFloat(element.PlanQty);
    if (!(qty > 0)) return;
    const contractEnd = element.DET_CONTRACT_END || element.CONTRACT_END_TIME;
    if (!contractEnd) return;
    const end = moment(contractEnd).startOf('day');
    if (!end.isValid()) return;
    const diff = end.diff(today, 'days');
    if (diff > days) return;
    expiredItems.push({
      VarName: element.VarName,
      VarID: element.VarCode,
      GG: element.GG,
      Manufacturing: element.Manufacturing,
      DET_CONTRACT_END: contractEnd,
      diffDays: diff,
      expired: diff < 0,
      remainText:
        diff < 0
          ? '已过期'
          : diff === 0
            ? '今日到期'
            : '快到期(剩' + diff + '天)'
    });
  });
  // 已过期排在最前面，其余按剩余天数升序展示
  expiredItems.sort((a, b) => a.diffDays - b.diffDays);
  return expiredItems;
}
