import { HOME_HP, getStaticBaseUrl } from '@/config/setting';

export const PLAN_STATE_OPTIONS = [
  { value: '', label: '全部' },
  { value: '0', label: '新建(SPD)' },
  { value: '1', label: '已提交(SPD)' },
  { value: '2', label: '已审批(SPD)' },
  { value: '3', label: '已发送' },
  { value: '4', label: '已审批(HRP)' }
];

export const PLAN_TYPE_OPTIONS = [
  { value: '1', label: '正常申报' },
  { value: '0', label: '补充申报' }
];

export const PLAN_STATE_LABELS = {
  0: '新建(SPD)',
  1: '已提交(SPD)',
  2: '已审批(SPD)',
  3: '已发送',
  4: '已审批(HRP)'
};

export function planStateLabel(state) {
  return PLAN_STATE_LABELS[String(state)] || '未知';
}

export function planStateTagType(state) {
  switch (String(state)) {
    case '0':
      return 'info';
    case '1':
      return 'warning';
    case '2':
      return 'primary';
    case '3':
      return 'success';
    case '4':
      return 'success';
    default:
      return 'info';
  }
}

export function planTypeLabel(type) {
  if (String(type) === '0') return '补充申报';
  if (String(type) === '1') return '正常申报';
  return '未知';
}

export function planTypeTagType(type) {
  return String(type) === '0' ? 'warning' : 'primary';
}

/** 旧系统返回的 ISO 时间 → 可读文本（无效占位日期返回空） */
export function formatDateTime(value) {
  if (value == null || value === '') return '';
  const text = String(value).replace('T', ' ');
  if (text.startsWith('0001-01-01')) return '';
  return text.replace(/\.\d+.*$/, '').slice(0, 19);
}

export function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

/** 合计库存 = 定数包库存 + 散货库存 */
export function calcStockTotal(row) {
  return toNumber(row?.STOCK_DEF_NOW_QTY) + toNumber(row?.STOCK_SH_NOW_QTY);
}

/** 月计划量 = 实际申报数量 + 定数包库存 + 散货库存 */
export function calcMonthPlan(row) {
  return (
    toNumber(row?.Purchase_Qty) +
    toNumber(row?.STOCK_DEF_NOW_QTY) +
    toNumber(row?.STOCK_SH_NOW_QTY)
  );
}

function usageTotal(row) {
  return (
    toNumber(row?.His_Last_Month_Qty) +
    toNumber(row?.His_Last_Two_Month_Qty) +
    toNumber(row?.His_Last_Three_Month_Qty)
  );
}

/** 使用周期/天：月计划量 ÷ 近三个月日均用量 */
export function calcUseCycle(row) {
  const total = usageTotal(row);
  if (total === 0) return 0;
  return (
    calcMonthPlan(row) /
    (total / 30 / 3)
  ).toFixed(2);
}

/** 平均用量/天（近三个月） */
export function calcAvgDay(row) {
  const total = usageTotal(row);
  if (total === 0) return 0;
  return (total / 30 / 3).toFixed(2);
}

export function calcAvgWeek(row) {
  return toNumber(row?.AVG_GOODS_QTY7).toFixed(2);
}

export function calcAvgMonth(row) {
  return toNumber(row?.AVG_GOODS_QTY30).toFixed(2);
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

/** 根据计划时间推算前 1/2/3 个月，返回 yyyy-MM */
export function monthLabel(value, offset) {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  const match = /^(\d{4})-(\d{1,2})/.exec(String(value || ''));
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
  }
  const total = year * 12 + (month - 1) - offset;
  const targetYear = Math.floor(total / 12);
  const targetMonth = (total % 12) + 1;
  return `${targetYear}-${pad2(targetMonth)}`;
}

/** 上一自然月（返回 year 字符串和补零月份） */
export function getLastMonth(baseDate = new Date()) {
  let year = baseDate.getFullYear();
  let month = baseDate.getMonth() + 1;
  if (month === 1) {
    year -= 1;
    month = 12;
  } else {
    month -= 1;
  }
  return {
    year: String(year),
    month: String(month),
    monthPadded: pad2(month)
  };
}

/** 创建采购计划时的年份：申报月份小于当前月份则算下一年（沿用旧页面规则） */
export function getCreateYear(month, baseDate = new Date()) {
  let year = baseDate.getFullYear();
  if (Number(month) < baseDate.getMonth() + 1) {
    year += 1;
  }
  return year;
}

/** 价格等金额统一两位小数 */
export function formatAmount(value) {
  return toNumber(value).toFixed(2);
}

export function openExcelFile(fileName) {
  if (!fileName) return;
  const base = (getStaticBaseUrl() || '').replace(/\/$/, '');
  const url = `${base}/Excel/files/${encodeURIComponent(fileName)}`;
  if (HOME_HP === 'szlh') {
    const link = document.createElement('a');
    link.href = url;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    window.open(url);
  }
}
