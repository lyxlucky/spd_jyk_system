import {
  areaTypeName,
  enabledName,
  flagName,
  fmtDateTime,
  fmtQty,
  stockDeductTypeName
} from './utils';
import { isStzlOrChrmyyHospital } from '@/utils/stzl-area-three-stock';

function cellValue(row, column, value, prop) {
  if (value !== undefined) return value;
  const key = prop || column?.property || column?.prop;
  return key ? row?.[key] : '';
}

// 数量列统一格式化，去掉多余小数位。
const qtyFormatter = (prop) => (row, column, value) =>
  fmtQty(cellValue(row, column, value, prop));
// 时间列统一截取到秒。
const timeFormatter = (prop) => (row, column, value) =>
  fmtDateTime(cellValue(row, column, value, prop));

function qtyColumnsForSummary() {
  if (isStzlOrChrmyyHospital()) {
    // 库存=入库−出库；实际扣费=计费−退费（出库与实际扣费同口径）
    return [
      { prop: 'STOCK_QTY', label: '库存数量', width: 110, align: 'right', formatter: qtyFormatter('STOCK_QTY') },
      { prop: 'IN_QTY', label: '入库数量', width: 110, align: 'right', formatter: qtyFormatter('IN_QTY') },
      { prop: 'OUT_QTY', label: '出库数量', width: 110, align: 'right', formatter: qtyFormatter('OUT_QTY') },
      { prop: 'REAL_DEDUCT_QTY', label: '实际扣费数量', width: 130, align: 'right', formatter: qtyFormatter('REAL_DEDUCT_QTY') },
      { prop: 'CHARGE_QTY', label: '计费数量', width: 110, align: 'right', formatter: qtyFormatter('CHARGE_QTY') },
      { prop: 'RETURN_QTY', label: '退费数量', width: 110, align: 'right', formatter: qtyFormatter('RETURN_QTY') },
      { prop: 'PRE_DEDUCT_QTY', label: '预扣数量', width: 110, align: 'right', formatter: qtyFormatter('PRE_DEDUCT_QTY') }
    ];
  }
  return [
    { prop: 'STOCK_QTY', label: '库存数量', width: 110, align: 'right', formatter: qtyFormatter('STOCK_QTY') },
    { prop: 'IN_QTY', label: '入库数量', width: 110, align: 'right', formatter: qtyFormatter('IN_QTY') },
    { prop: 'OUT_QTY', label: '出库数量', width: 110, align: 'right', formatter: qtyFormatter('OUT_QTY') },
    { prop: 'MANUAL_ADJUST_QTY', label: '手动增减数量', width: 120, align: 'right', formatter: qtyFormatter('MANUAL_ADJUST_QTY') },
    { prop: 'REAL_DEDUCT_QTY', label: '实际扣费数量', width: 130, align: 'right', formatter: qtyFormatter('REAL_DEDUCT_QTY') },
    { prop: 'PRE_DEDUCT_QTY', label: '预扣数量', width: 110, align: 'right', formatter: qtyFormatter('PRE_DEDUCT_QTY') }
  ];
}

// 库房/库区耗材汇总表格列。
export function getWarehouseMaterialColumns() {
  return [
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'AREA_CODE', label: '库房/库区编码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'AREA_NAME', label: '库房/库区名称', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'AREA_TYPE', label: '类型', width: 80, align: 'center', formatter: (row) => areaTypeName(row.AREA_TYPE) },
    { prop: 'VARIETIE_CODE_NEW', label: '品种编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'CHARGE_CODE', label: '计费编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'VARIETIE_NAME', label: '品种名称', width: 260, align: 'center', showOverflowTooltip: true },
    { prop: 'SPECIFICATION_OR_TYPE', label: '规格型号', width: 220, align: 'center', showOverflowTooltip: true },
    { prop: 'MANUFACTURING_ENT_NAME', label: '生产企业', width: 240, align: 'center', showOverflowTooltip: true },
    { prop: 'UNIT', label: '单位', width: 80, align: 'center', showOverflowTooltip: true },
    ...qtyColumnsForSummary(),
    { prop: 'SPD_DEPT_COUNT', label: '涉及SPD科室数', width: 130, align: 'right' },
    { prop: 'LAST_OPERATE_TIME', label: '最近使用时间', width: 170, align: 'center', formatter: timeFormatter('LAST_OPERATE_TIME') },
    { columnKey: 'warehouseAction', label: '操作', width: 160, minWidth: 160, align: 'center', fixed: 'right', slot: 'warehouseAction', className: 'action-col' }
  ];
}

export function getMaterialLocationSummaryColumns() {
  return [
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'VARIETIE_CODE_NEW', label: '品种编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'CHARGE_CODE', label: '计费编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'VARIETIE_NAME', label: '品种名称', minWidth: 220, align: 'center', showOverflowTooltip: true },
    { prop: 'SPECIFICATION_OR_TYPE', label: '规格型号', width: 180, align: 'center', showOverflowTooltip: true },
    { prop: 'UNIT', label: '单位', width: 70, align: 'center', showOverflowTooltip: true },
    { prop: 'STOCK_QTY', label: '当前总库存', width: 110, align: 'right', formatter: qtyFormatter('STOCK_QTY') },
    { prop: 'WAREHOUSE_COUNT', label: '库房/库区数', width: 110, align: 'right' },
    { prop: 'SPD_DEPT_COUNT', label: 'SPD科室数', width: 100, align: 'right' },
    { prop: 'HIS_DEPT_COUNT', label: 'HIS科室数', width: 100, align: 'right' },
    { prop: 'ABNORMAL_COUNT', label: '异常记录数', width: 105, align: 'right' },
    { prop: 'LAST_OPERATE_TIME', label: '最近业务时间', width: 170, align: 'center', formatter: timeFormatter('LAST_OPERATE_TIME') }
  ];
}

export function getMaterialLocationDetailColumns() {
  return [
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'AREA_CODE', label: '库房/库区编码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'AREA_NAME', label: '库房/库区名称', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_CODE', label: 'SPD科室编码', width: 125, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_NAME', label: 'SPD科室名称', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_CODE', label: 'HIS科室编码', width: 120, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_NAME', label: 'HIS科室名称', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'STOCK_QTY', label: '当前库存', width: 105, align: 'right', formatter: qtyFormatter('STOCK_QTY') },
    { prop: 'REAL_DEDUCT_QTY', label: '实际扣费', width: 100, align: 'right', formatter: qtyFormatter('REAL_DEDUCT_QTY') },
    { prop: 'PRE_DEDUCT_QTY', label: '预扣数量', width: 100, align: 'right', formatter: qtyFormatter('PRE_DEDUCT_QTY') },
    { prop: 'LAST_OPERATE_TIME', label: '最近业务时间', width: 170, align: 'center', formatter: timeFormatter('LAST_OPERATE_TIME') },
    { prop: 'DATA_STATUS', label: '数据状态', width: 140, align: 'center', showOverflowTooltip: true },
    { columnKey: 'locationDetailAction', label: '操作', minWidth: 130, align: 'center', fixed: 'right', slot: 'locationDetailAction', className: 'action-col' }
  ];
}

// SPD科室库存汇总表格列。
export function getWarehouseDeptColumns() {
  return [
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'DEPT_TWO_CODE', label: 'SPD科室编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_NAME', label: 'SPD科室名称', width: 180, align: 'center', showOverflowTooltip: true },
    { prop: 'AREA_CODE', label: '库房/库区编码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'AREA_NAME', label: '库房/库区名称', width: 150, align: 'center', showOverflowTooltip: true },
    { columnKey: 'defaultFlag', label: '默认', width: 70, align: 'center', slot: 'defaultFlag' },
    { columnKey: 'enabledFlag', label: '启用', width: 70, align: 'center', slot: 'enabledFlag' },
    { prop: 'MATERIAL_COUNT', label: '耗材种类数', width: 110, align: 'right' },
    { prop: 'STOCK_QTY', label: '库存数量', width: 110, align: 'right', formatter: qtyFormatter('STOCK_QTY') },
    { prop: 'REAL_DEDUCT_QTY', label: '实际扣费数量', width: 130, align: 'right', formatter: qtyFormatter('REAL_DEDUCT_QTY') },
    { prop: 'PRE_DEDUCT_QTY', label: '预扣数量', width: 110, align: 'right', formatter: qtyFormatter('PRE_DEDUCT_QTY') },
    { prop: 'LAST_OPERATE_TIME', label: '最近使用时间', minWidth: 160, align: 'center', formatter: timeFormatter('LAST_OPERATE_TIME') }
  ];
}

// 选中SPD科室后的耗材汇总表格列。
export function getDeptMaterialColumns() {
  return [
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'DEPT_TWO_CODE', label: 'SPD科室编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_NAME', label: 'SPD科室名称', width: 180, align: 'center', showOverflowTooltip: true },
    { prop: 'VARIETIE_CODE_NEW', label: '品种编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'CHARGE_CODE', label: '计费编码', width: 140, align: 'center', showOverflowTooltip: true },
    { prop: 'VARIETIE_NAME', label: '品种名称', width: 260, align: 'center', showOverflowTooltip: true },
    { prop: 'SPECIFICATION_OR_TYPE', label: '规格型号', width: 220, align: 'center', showOverflowTooltip: true },
    { prop: 'MANUFACTURING_ENT_NAME', label: '生产企业', width: 240, align: 'center', showOverflowTooltip: true },
    { prop: 'UNIT', label: '单位', width: 80, align: 'center', showOverflowTooltip: true },
    ...qtyColumnsForSummary(),
    { prop: 'LAST_OPERATE_TIME', label: '最近使用时间', width: 170, align: 'center', formatter: timeFormatter('LAST_OPERATE_TIME') },
    { columnKey: 'deptMaterialAction', label: '操作', width: 90, align: 'center', fixed: 'right', slot: 'deptMaterialAction', className: 'action-col' }
  ];
}

// 库存流水明细表格列。
export function getMaterialDetailColumns() {
  return [
    { columnKey: 'materialDetailSelection', type: 'selection', width: 45, align: 'center', fixed: 'left' },
    { type: 'index', label: '序号', width: 60, align: 'center', fixed: 'left' },
    { prop: 'AREA_NAME', label: '库房/库区', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_CODE', label: 'SPD科室编码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'DEPT_TWO_NAME', label: 'SPD科室名称', width: 160, align: 'center', showOverflowTooltip: true },
    { prop: 'CHARGE_CODE', label: '计费编码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'BARCODE_NUMBER', label: '定数码', width: 130, align: 'center', showOverflowTooltip: true },
    { prop: 'VARIETIE_NAME', label: '品种名称', width: 220, align: 'center', showOverflowTooltip: true },
    { prop: 'SPECIFICATION_OR_TYPE', label: '规格型号', width: 180, align: 'center', showOverflowTooltip: true },
    { prop: 'MANUFACTURING_ENT_NAME', label: '生产企业', width: 220, align: 'center', showOverflowTooltip: true },
    { prop: 'UNIT', label: '单位', width: 80, align: 'center', showOverflowTooltip: true },
    { prop: 'QTY', label: '数量', width: 90, align: 'right', formatter: qtyFormatter('QTY') },
    { prop: 'PRE_DEDUCT_QTY', label: '预扣数量', width: 100, align: 'right', formatter: qtyFormatter('PRE_DEDUCT_QTY') },
    {
      prop: 'STOCK_DEDUCT_TYPE_NAME',
      label: '扣费类型',
      width: 100,
      align: 'center',
      formatter: (row) => row.STOCK_DEDUCT_TYPE_NAME || stockDeductTypeName(row.STOCK_DEDUCT_TYPE)
    },
    { prop: 'PATIENT_NUMBER', label: '病患号', width: 120, align: 'center', showOverflowTooltip: true },
    { prop: 'HOSPITALIZATION_NUMBER', label: '住院号', width: 120, align: 'center', showOverflowTooltip: true },
    { prop: 'MEDICAL_ORDER_ID', label: '医嘱ID', width: 150, align: 'center', showOverflowTooltip: true },
    { prop: 'JF_ID', label: '计费记录ID', width: 160, align: 'center', showOverflowTooltip: true },
    { prop: 'BATCH_NO', label: '批号', width: 120, align: 'center', showOverflowTooltip: true },
    { prop: 'EXPIRY_DATE', label: '有效期', width: 120, align: 'center', showOverflowTooltip: true },
    { prop: 'CONSUMER', label: '操作人', width: 110, align: 'center', showOverflowTooltip: true },
    { prop: 'OPEARTION_CHARGING_TIME', label: '计费时间', width: 170, align: 'center', formatter: timeFormatter('OPEARTION_CHARGING_TIME') },
    { prop: 'CREATE_TIME', label: '创建时间', width: 170, align: 'center', formatter: timeFormatter('CREATE_TIME') },
    { columnKey: 'materialDetailAction', label: '操作', width: 70, align: 'center', fixed: 'right', slot: 'materialDetailAction', className: 'action-col' }
  ];
}

export { enabledName, flagName };
