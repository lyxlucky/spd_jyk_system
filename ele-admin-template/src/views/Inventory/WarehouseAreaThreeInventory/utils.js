import { isStzlOrChrmyyHospital } from '@/utils/stzl-area-three-stock';

export const STOCK_STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '大于等于0', value: 'HAS' },
  { label: '为0', value: 'ZERO' },
  { label: '负库存', value: 'NEGATIVE' }
];

export const STOCK_DEDUCT_TYPE_OPTIONS = [
  { label: '全部', value: '' },
  { label: '实际扣费', value: '1' },
  { label: '预扣', value: '2' }
];

export const DELETE_STATUS_OPTIONS = [
  { label: '未删除', value: '1' },
  { label: '已删除', value: '0' }
];

export const HIGH_OR_LOW_CLASS_OPTIONS = [
  { label: '低值', value: '0' },
  { label: '高值', value: '1' },
  { label: '全部', value: 'ALL' }
];

// 格式化数量，保留有效小数位。
export function fmtQty(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return value == null ? '0' : String(value);
  return n.toFixed(4).replace(/\.?0+$/, '');
}

// 格式化接口返回时间。
export function fmtDateTime(value) {
  if (!value) return '';
  return String(value).replace('T', ' ').substring(0, 19);
}

// 库房/库区类型显示名称。
export function areaTypeName(value) {
  if (value === 'WAREHOUSE') return '库房';
  if (value === 'AREA') return '库区';
  return value || '';
}

// 库房/库区下拉显示编码和名称。
export function formatWarehouseAreaOptionLabel(item = {}) {
  return item.LABEL || [item.VALUE, item.NAME].filter(Boolean).join(' - ');
}

// 默认标记显示名称。
export function flagName(value) {
  return value === '1' || value === 'Y' ? '是' : '否';
}

// 启用标记显示名称。
export function enabledName(value) {
  return value === '1' || value === 'Y' ? '启用' : '停用';
}

// 扣费类型显示名称。
export function stockDeductTypeName(value) {
  if (value === '1') return '实际扣费';
  if (value === '2') return '预扣';
  return value || '';
}

export const MATERIAL_EXPORT_HEADERS = [
  '序号',
  '品种编码',
  '计费编码',
  '品种名称',
  '规格型号',
  '生产企业',
  '单位',
  '当前总库存',
  '库房/库区数',
  'SPD科室数',
  'HIS科室数',
  '异常记录数',
  '最近业务时间'
];

export const WAREHOUSE_EXPORT_HEADERS = isStzlOrChrmyyHospital()
  ? [
      '序号',
      '库房/库区编码',
      '库房/库区名称',
      '品种编码',
      '计费编码',
      '品种名称',
      '规格型号',
      '生产企业',
      '单位',
      '库存数量',
      '入库数量',
      '出库数量',
      '实际扣费数量',
      '计费数量',
      '退费数量',
      '预扣数量',
      '涉及SPD科室数',
      '最近使用时间'
    ]
  : [
      '序号',
      '库房/库区编码',
      '库房/库区名称',
      '品种编码',
      '计费编码',
      '品种名称',
      '规格型号',
      '生产企业',
      '单位',
      '库存数量',
      '入库数量',
      '出库数量',
      '手动增减数量',
      '实际扣费数量',
      '预扣数量',
      '涉及SPD科室数',
      '最近使用时间'
    ];

export const DEPT_EXPORT_HEADERS = [
  '序号',
  '库房/库区编码',
  '库房/库区名称',
  'SPD科室编码',
  'SPD科室名称',
  '默认',
  '启用',
  '耗材种类数',
  '库存数量',
  '实际扣费数量',
  '预扣数量',
  '最近使用时间'
];

export const DEPT_MATERIAL_EXPORT_HEADERS = isStzlOrChrmyyHospital()
  ? [
      '序号',
      '库房/库区编码',
      '库房/库区名称',
      'SPD科室编码',
      'SPD科室名称',
      '品种编码',
      '计费编码',
      '品种名称',
      '规格型号',
      '生产企业',
      '单位',
      '库存数量',
      '入库数量',
      '出库数量',
      '实际扣费数量',
      '计费数量',
      '退费数量',
      '预扣数量',
      '最近使用时间'
    ]
  : [
      '序号',
      '库房/库区编码',
      '库房/库区名称',
      'SPD科室编码',
      'SPD科室名称',
      '品种编码',
      '计费编码',
      '品种名称',
      '规格型号',
      '生产企业',
      '单位',
      '库存数量',
      '入库数量',
      '出库数量',
      '手动增减数量',
      '实际扣费数量',
      '预扣数量',
      '最近使用时间'
    ];

export const MATERIAL_DETAIL_EXPORT_HEADERS = [
  '序号',
  '库房/库区',
  'HIS计费科室编码',
  'HIS计费科室名称',
  'SPD科室编码',
  'SPD科室名称',
  '计费编码',
  '定数码',
  '品种名称',
  '规格型号',
  '生产企业',
  '单位',
  '数量',
  '预扣数量',
  '扣费类型',
  '病患号',
  '住院号',
  '医嘱ID',
  '计费记录ID',
  '批号',
  '有效期',
  '操作人',
  '计费时间',
  '创建时间',
  '删除状态',
  '删除来源',
  '删除备注',
  '手动增减备注'
];

// 耗材汇总导出行转换。
export function materialRowToExportArray(row, index) {
  return [
    index + 1,
    row.VARIETIE_CODE_NEW,
    row.CHARGE_CODE,
    row.VARIETIE_NAME,
    row.SPECIFICATION_OR_TYPE,
    row.MANUFACTURING_ENT_NAME,
    row.UNIT,
    row.STOCK_QTY,
    row.WAREHOUSE_COUNT,
    row.SPD_DEPT_COUNT,
    row.HIS_DEPT_COUNT,
    row.ABNORMAL_COUNT,
    fmtDateTime(row.LAST_OPERATE_TIME)
  ];
}

// 库房/库区汇总导出行转换。
export function warehouseRowToExportArray(row, index) {
  if (isStzlOrChrmyyHospital()) {
    return [
      index + 1,
      row.AREA_CODE,
      row.AREA_NAME,
      row.VARIETIE_CODE_NEW,
      row.CHARGE_CODE,
      row.VARIETIE_NAME,
      row.SPECIFICATION_OR_TYPE,
      row.MANUFACTURING_ENT_NAME,
      row.UNIT,
      row.STOCK_QTY,
      row.IN_QTY,
      row.OUT_QTY,
      row.REAL_DEDUCT_QTY,
      row.CHARGE_QTY,
      row.RETURN_QTY,
      row.PRE_DEDUCT_QTY,
      row.SPD_DEPT_COUNT,
      fmtDateTime(row.LAST_OPERATE_TIME)
    ];
  }
  return [
    index + 1,
    row.AREA_CODE,
    row.AREA_NAME,
    row.VARIETIE_CODE_NEW,
    row.CHARGE_CODE,
    row.VARIETIE_NAME,
    row.SPECIFICATION_OR_TYPE,
    row.MANUFACTURING_ENT_NAME,
    row.UNIT,
    row.STOCK_QTY,
    row.IN_QTY,
    row.OUT_QTY,
    row.MANUAL_ADJUST_QTY,
    row.REAL_DEDUCT_QTY,
    row.PRE_DEDUCT_QTY,
    row.SPD_DEPT_COUNT,
    fmtDateTime(row.LAST_OPERATE_TIME)
  ];
}

// SPD科室汇总导出行转换。
export function deptRowToExportArray(row, index) {
  return [
    index + 1,
    row.AREA_CODE,
    row.AREA_NAME,
    row.DEPT_TWO_CODE,
    row.DEPT_TWO_NAME,
    flagName(row.DEFAULT_FLAG),
    enabledName(row.ENABLED_FLAG),
    row.MATERIAL_COUNT,
    row.STOCK_QTY,
    row.REAL_DEDUCT_QTY,
    row.PRE_DEDUCT_QTY,
    fmtDateTime(row.LAST_OPERATE_TIME)
  ];
}

// 科室耗材汇总导出行转换。
export function deptMaterialRowToExportArray(row, index) {
  if (isStzlOrChrmyyHospital()) {
    return [
      index + 1,
      row.AREA_CODE,
      row.AREA_NAME,
      row.DEPT_TWO_CODE,
      row.DEPT_TWO_NAME,
      row.VARIETIE_CODE_NEW,
      row.CHARGE_CODE,
      row.VARIETIE_NAME,
      row.SPECIFICATION_OR_TYPE,
      row.MANUFACTURING_ENT_NAME,
      row.UNIT,
      row.STOCK_QTY,
      row.IN_QTY,
      row.OUT_QTY,
      row.REAL_DEDUCT_QTY,
      row.CHARGE_QTY,
      row.RETURN_QTY,
      row.PRE_DEDUCT_QTY,
      fmtDateTime(row.LAST_OPERATE_TIME)
    ];
  }
  return [
    index + 1,
    row.AREA_CODE,
    row.AREA_NAME,
    row.DEPT_TWO_CODE,
    row.DEPT_TWO_NAME,
    row.VARIETIE_CODE_NEW,
    row.CHARGE_CODE,
    row.VARIETIE_NAME,
    row.SPECIFICATION_OR_TYPE,
    row.MANUFACTURING_ENT_NAME,
    row.UNIT,
    row.STOCK_QTY,
    row.IN_QTY,
    row.OUT_QTY,
    row.MANUAL_ADJUST_QTY,
    row.REAL_DEDUCT_QTY,
    row.PRE_DEDUCT_QTY,
    fmtDateTime(row.LAST_OPERATE_TIME)
  ];
}

// 耗材使用明细导出行转换
export function materialDetailRowToExportArray(row, index) {
  return [
    index + 1,
    row.AREA_NAME,
    row.DEPT_CODE,
    row.DEPT_NAME,
    row.DEPT_TWO_CODE,
    row.DEPT_TWO_NAME,
    row.CHARGE_CODE,
    row.BARCODE_NUMBER,
    row.VARIETIE_NAME,
    row.SPECIFICATION_OR_TYPE,
    row.MANUFACTURING_ENT_NAME,
    row.UNIT,
    fmtQty(row.QTY),
    fmtQty(row.PRE_DEDUCT_QTY),
    row.STOCK_DEDUCT_TYPE_NAME || stockDeductTypeName(row.STOCK_DEDUCT_TYPE),
    row.PATIENT_NUMBER,
    row.HOSPITALIZATION_NUMBER,
    row.MEDICAL_ORDER_ID,
    row.JF_ID,
    row.BATCH_NO,
    row.EXPIRY_DATE,
    row.CONSUMER,
    fmtDateTime(row.OPEARTION_CHARGING_TIME),
    fmtDateTime(row.CREATE_TIME),
    row.IS_DELETE === '0' ? '已删除' : '未删除',
    row.DELETE_SOURCE === 'FILTER_CONFIG' ? '计费编码过滤' : row.IS_DELETE === '0' ? '其他删除' : '',
    row.DELETE_REMARK || '',
    row.REMARK || ''
  ];
}
