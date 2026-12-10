export function defaultFilters() {
  return {
    PLAN_NUMBER: '',
    VARIETIE_NAME: '',
    VARIETIE_CODE_NEW: '',
    DEPT_TWO_NAME: '',
    SENCOND_APP_STATE: '',
    StartTime: '',
    EndTime: ''
  };
}

export const APP_STATE_OPTIONS = [
  { label: '全部', value: '' },
  { label: '未审核', value: '0' },
  { label: '审核通过', value: '1' },
  { label: '审核不通过', value: '2' }
];

export function formatSecondAppState(value) {
  const state = String(value ?? '');
  if (state === '1') return '已审批';
  if (state === '0') return '未审批';
  if (state === '2') return '审批未通过';
  return value ?? '';
}

export function buildPlanColumns() {
  return [
    { type: 'index', label: '序号', width: 55, align: 'right' },
    { prop: 'PLAN_NUMBER', label: '申领单号', minWidth: 130, showOverflowTooltip: true },
    { prop: 'DEPT_TWO_NAME', label: '科室名称', minWidth: 140, showOverflowTooltip: true },
    {
      prop: 'PLAN_TIME',
      label: '下计划时间',
      minWidth: 160,
      align: 'center',
      showOverflowTooltip: true
    },
    {
      prop: 'PLAN_SUBMITTER',
      label: '提交人',
      minWidth: 100,
      align: 'center',
      showOverflowTooltip: true
    },
    {
      prop: 'PLAN_APP_STATE',
      label: '审批状态',
      width: 100,
      align: 'center',
      formatter: (row, column, value) => {
        if (value === '3') return '部分审批';
        if (value === '4') return '部分通过';
        return formatSecondAppState(value);
      }
    },
    { prop: 'detailCount', label: '本页明细数', width: 105, align: 'right' }
  ];
}

export function groupPlans(rows) {
  const plans = new Map();
  rows.forEach((row) => {
    const planNumber = row.PLAN_NUMBER;
    if (!plans.has(planNumber)) {
      plans.set(planNumber, { ...row, detailCount: 0 });
    }
    const plan = plans.get(planNumber);
    plan.detailCount++;
  });
  return Array.from(plans.values());
}

export function buildDetailColumns() {
  return [
    {
      columnKey: 'selection',
      type: 'selection',
      width: 42,
      align: 'center',
      fixed: 'left'
    },
    {
      type: 'index',
      label: '序号',
      width: 48,
      align: 'right'
    },
    { prop: 'PLAN_NUMBER', label: '申领单号', width: 96, showOverflowTooltip: true },
    {
      prop: 'SECOND_APP_MAN',
      label: '审批人',
      width: 74,
      align: 'center',
      showOverflowTooltip: true
    },
    {
      prop: 'SENCOND_APP_STATE',
      label: '审批状态',
      width: 88,
      align: 'center',
      slot: 'SENCOND_APP_STATE'
    },
    {
      prop: 'SECOND_APP_TIME',
      label: '审批时间',
      width: 145,
      align: 'center',
      showOverflowTooltip: true
    },
    { prop: 'VARIETIE_CODE_NEW', label: '品种编码', width: 118, showOverflowTooltip: true },
    { prop: 'CHARGING_CODE', label: '计费编码', width: 118, showOverflowTooltip: true },
    { prop: 'VARIETIE_NAME', label: '品种名称', minWidth: 190, showOverflowTooltip: true },
    {
      prop: 'SPECIFICATION_OR_TYPE',
      label: '规格型号',
      minWidth: 110,
      showOverflowTooltip: true
    },
    { prop: 'UNIT', label: '单位', width: 58, align: 'center' },
    { prop: 'PAG_TYPE', label: '包装规格', width: 82, align: 'center', showOverflowTooltip: true },
    { prop: 'PRICE', label: '价格', width: 72, align: 'right' },
    { prop: 'APPLY_QTY', label: '数量', width: 62, align: 'right' },
    { prop: 'APPROVAL_NUMBER', label: '注册证', minWidth: 135, showOverflowTooltip: true },
    {
      prop: 'MANUFACTURING_ENT_NAME',
      label: '生产企业',
      minWidth: 170,
      showOverflowTooltip: true
    }
  ];
}
