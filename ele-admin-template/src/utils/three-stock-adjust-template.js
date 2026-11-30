// 三级库手动增减库存批量导入模板生成工具。
// 表头名称与后端 WarehouseAreaThreeInventoryManualAdjust.ReadManualAdjustExcel 严格对齐。

const ADJUST_HEADERS = [
  '库房/库区编码',
  '计费编码',
  '增减数量',
  '备注',
  '批号',
  'SPD科室编码'
];

const ADJUST_COLUMN_WIDTHS = [18, 22, 14, 34, 18, 18];

const ADJUST_EXAMPLE_ROWS = [
  ['AREA001', '1010111100576B', '10', '盘盈补录库存（示例，导入前请删除）', '20260101', ''],
  ['AREA001', '1010111100576B', '-5', '盘亏扣减库存（示例，导入前请删除）', '', '']
];

const buildAdjustNotes = () => [
  ['三级库手动增减库存模板 · 填写说明'],
  [],
  ['列序', '表头', '填写要求'],
  [1, ADJUST_HEADERS[0], '必填。已启用的库房/库区编码（AREA_CODE），且当前登录账号须具备该库区访问权限'],
  [2, ADJUST_HEADERS[1], '必填。耗材计费编码（CHARGE_CODE），勿填 0、空、无或 FF'],
  [3, ADJUST_HEADERS[2], '必填。正数表示增加库存，负数表示扣减库存；不能为 0，最多支持 4 位小数'],
  [4, ADJUST_HEADERS[3], '必填。须由操作人手工填写本次增减原因（最多 500 字符），系统不会自动填充默认备注'],
  [5, ADJUST_HEADERS[4], '可选。批号（最多 50 字节），留空则不指定批号'],
  [
    6,
    ADJUST_HEADERS[5],
    '可选。SPD 二级科室编码；填写时须与该库区已维护启用关系。留空时若库区有唯一默认或唯一启用科室则自动带出'
  ],
  [],
  ['导入与预览规则'],
  ['1. 仅读取第一个工作表（库存增减模板），请勿修改表头名称；第 2-3 行为示例数据，导入前请删除。'],
  ['2. 上传后系统先返回预览结果（含逐行校验、调整前/后库存及负库存警示），确认后才真正写入库存流水。'],
  ['3. 整单校验：若任意一行存在阻断错误（如备注为空、数量为 0、无库区权限等），整份文件均不可提交。'],
  ['4. 扣减导致库存为负数时允许提交，但预览中会标红警示，请仔细核对后再确认。'],
  ['5. 每次最多支持导入 2000 条记录，写入后独立归类为「手动增减（TYPE=8）」流水。']
];

/**
 * 生成并下载三级库手动增减库存批量模板。
 */
export async function downloadThreeStockAdjustTemplate() {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('库存增减模板');
  sheet.columns = ADJUST_COLUMN_WIDTHS.map((width) => ({ width }));

  const thinBorder = {
    top: { style: 'thin' },
    bottom: { style: 'thin' },
    left: { style: 'thin' },
    right: { style: 'thin' }
  };

  // 编码与备注列设置为文本格式，避免长数字被 Excel 自动转科学计数法。
  [1, 2, 4, 5, 6].forEach((colIdx) => {
    sheet.getColumn(colIdx).numFmt = '@';
  });

  const headerRow = sheet.addRow(ADJUST_HEADERS);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, size: 10 };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD9E1F2' }
    };
    cell.border = thinBorder;
  });

  ADJUST_EXAMPLE_ROWS.forEach((values) => {
    const row = sheet.addRow(values);
    row.eachCell((cell) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = thinBorder;
    });
  });

  const noteSheet = workbook.addWorksheet('填写说明');
  noteSheet.columns = [{ width: 8 }, { width: 24 }, { width: 90 }];
  buildAdjustNotes().forEach((values) => {
    const row = noteSheet.addRow(values);
    row.getCell(3).alignment = { vertical: 'top', wrapText: true };
  });
  noteSheet.getCell('A1').font = { bold: true, size: 12 };
  noteSheet.getRow(3).eachCell((cell) => {
    cell.font = { bold: true };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '三级库库存增减模板.xlsx';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
