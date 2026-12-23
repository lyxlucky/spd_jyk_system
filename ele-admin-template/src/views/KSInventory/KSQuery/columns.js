import { HOME_HP } from '@/config/setting';

const isYzrm = HOME_HP === 'yzrm';
const quantityFormat = new Intl.NumberFormat('zh-CN');
const priceFormat = new Intl.NumberFormat('zh-CN', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 6
});

function formatNumber(value, format) {
  return value != null && String(value).trim() !== '' && Number.isFinite(Number(value))
    ? format.format(value)
    : value;
}

export function formatQuantity(value) {
  return formatNumber(value, quantityFormat);
}

/** 库存汇总行金额：单价 × 系数 × 库存定数包数 */
export function formatStockAmount(row) {
  const price = Number(row?.PRICE);
  const coefficient = Number(row?.Coefficient);
  const qty = Number(row?.Def_Qty);
  if (![price, coefficient, qty].every(Number.isFinite)) {
    return '';
  }
  return (price * coefficient * qty).toFixed(2);
}

export function sumStockAmount(list) {
  return (list || []).reduce((sum, row) => {
    const amount = Number(formatStockAmount(row));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0).toFixed(2);
}

const quantityFormatter = (row, column, value) => formatQuantity(value);

/** 主表列 — 科室库存汇总 */
export function getMainColumns() {
  return [
    {
      columnKey: 'index',
      type: 'index',
      width: 45,
      align: 'center',
      fixed: 'left'
    },
    {
      prop: 'Source_Name',
      label: '所属科室',
      sortable: 'custom',
      minWidth: 100,
      showOverflowTooltip: true
    },
    {
      prop: 'Varietie_Code_New',
      label: '品种编码',
      sortable: 'custom',
      minWidth: 120,
      showOverflowTooltip: true
    },
    {
      prop: 'Varietie_Name',
      label: '品种全称',
      sortable: 'custom',
      minWidth: 200,
      showOverflowTooltip: true
    },
    {
      prop: 'Specification_Or_Type',
      label: '型号/规格',
      align: 'left',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      prop: 'Coefficient',
      label: '系数',
      sortable: 'custom',
      align: 'center',
      width: 70
    },
    {
      prop: 'Def_Qty',
      label: '库存定数包数',
      sortable: 'custom',
      align: 'right',
      width: 110,
      formatter: quantityFormatter
    },
    {
      prop: 'Dept_Two_Locking_Qty',
      label: '暂存数量',
      align: 'right',
      width: 90,
      formatter: quantityFormatter
    },
    {
      prop: 'Dept_Two_On_Way_Qty',
      label: '补货在途',
      align: 'right',
      width: 90,
      formatter: quantityFormatter
    },
    {
      prop: 'PRICE',
      label: '单价',
      align: 'right',
      width: 100,
      showOverflowTooltip: true,
      formatter: (row, column, value) => formatNumber(value, priceFormat)
    },
    {
      prop: 'STOCK_AMOUNT',
      label: '总金额',
      align: 'right',
      width: 100,
      formatter: (row) => formatStockAmount(row)
    },
    {
      prop: 'Unit',
      label: '单位',
      align: 'center',
      width: 60
    },
    {
      prop: 'Manufacturing_Ent_Name',
      label: '生产企业名称',
      minWidth: 180,
      showOverflowTooltip: true
    },
    {
      prop: 'Lower',
      label: '库存下限',
      align: 'right',
      width: 90,
      slot: 'lower'
    },
    {
      prop: 'Upper',
      label: '库存上限',
      align: 'right',
      width: 90,
      formatter: quantityFormatter
    },
    {
      prop: 'Region_Name',
      label: '科室库区',
      width: 90
    },
    {
      prop: 'Group_Name',
      label: '分组名称',
      sortable: 'custom',
      width: 100
    }
  ];
}

/** 明细表列 — 定数码明细 */
export function getDetailColumns(showSettle = true) {
  const cols = [
    {
      columnKey: 'index',
      type: 'index',
      width: 45,
      align: 'center',
      fixed: 'left'
    },
    {
      prop: 'Source_Name',
      label: '所属科室',
      minWidth: 100,
      showOverflowTooltip: true
    },
    {
      prop: 'Varietie_Code_New',
      label: '品种编码',
      minWidth: 100,
      showOverflowTooltip: true
    },
    {
      prop: 'Varietie_Name',
      label: '品种全称',
      sortable: 'custom',
      minWidth: 180,
      showOverflowTooltip: true
    },
    {
      prop: 'Specification_Or_Type',
      label: '型号/规格',
      minWidth: 140,
      showOverflowTooltip: true
    },
    {
      prop: 'Manufacturing_Ent_Name',
      label: '生产企业名称',
      minWidth: 150,
      showOverflowTooltip: true
    },
    // yzrm（永州市第三人民医院）追加展示字段
    ...(isYzrm
      ? [
          {
            prop: 'Approval_Number',
            label: '注册证号',
            minWidth: 110,
            showOverflowTooltip: true
          },
          {
            prop: 'CLASSIFIC_NAME',
            label: '耗材分类',
            align: 'center',
            minWidth: 90,
            showOverflowTooltip: true
          },
          {
            prop: 'Province_Platform_Code',
            label: '招采子编码',
            minWidth: 110,
            showOverflowTooltip: true
          },
          {
            prop: 'Medical_Code27',
            label: '医保27位码',
            minWidth: 150,
            showOverflowTooltip: true
          }
        ]
      : []),
    {
      prop: 'Batch',
      label: '生产批号',
      width: 100
    },
    {
      prop: 'Batch_Production_Date',
      label: '生产日期',
      align: 'center',
      width: 100,
      slot: 'batchProdDate'
    },
    {
      prop: 'Batch_Validity_Period',
      label: '有效到期',
      align: 'center',
      width: 120,
      slot: 'batchValidity'
    },
    {
      prop: 'Coefficient',
      label: '系数',
      align: 'center',
      width: 70
    },
    {
      prop: 'Def_No_Pkg_Code',
      label: '定数码',
      sortable: 'custom',
      width: 130,
      showOverflowTooltip: true
    },
    {
      prop: 'Up_Shelf_State',
      label: '库存状态',
      align: 'center',
      width: 90,
      slot: 'upShelfState'
    },
    {
      prop: 'Storaged_Days',
      label: '在库天数',
      sortable: 'custom',
      align: 'center',
      width: 90
    },
    {
      prop: 'RECEIVER',
      label: '收货人',
      sortable: 'custom',
      align: 'center',
      width: 90
    },
    {
      prop: 'STOCK_OUT_DISTRIBUTE_NUMBER',
      label: '收货单号',
      sortable: 'custom',
      minWidth: 130,
      showOverflowTooltip: true
    },
    {
      prop: 'RECEIVE_TIME',
      label: '收货时间',
      sortable: 'custom',
      align: 'center',
      width: 100
    },
    {
      prop: 'Remarks',
      label: '备注',
      sortable: 'custom',
      width: 90,
      showOverflowTooltip: true
    }
  ];
  if (showSettle) {
    cols.push({
      prop: 'USE_DEF_NO_PKG_CODE',
      label: '是否结算',
      align: 'center',
      width: 90,
      slot: 'settleState'
    });
  }
  cols.push({
    prop: 'Supplier_Name',
    label: '供应商',
    minWidth: 140,
    showOverflowTooltip: true
  });
  return cols;
}
