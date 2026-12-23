const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Vue = require('vue');
const compiler = require('vue-template-compiler');
const { transformSync } = require('@babel/core');
const { reloadData } = require('ele-admin/lib/ele-pro-table/util');
const xlsx = require('xlsx');

// 使用真实组件、表格分页函数和 Excel 编解码，仅替换网络和下载。
function loadComponent(name) {
  const filename = path.resolve(
    __dirname,
    '../../src/views/Task/OPSConsumables/components/',
    name + '.vue'
  );
  const component = compiler.parseComponent(fs.readFileSync(filename, 'utf8'));
  assert.deepStrictEqual(compiler.compile(component.template.content).errors, []);
  const { code } = transformSync(component.script.content, {
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  });
  const compiled = {};
  new Function('require', 'exports', code)((key) => dependencies[key], compiled);
  return compiled.default;
}
const requests = [];
const downloads = [];
const errors = [];
const dependencies = {
  '@/api/Task/OPSConsumables': {
    getBdSzYyHisSsHz(params) {
      return new Promise((resolve, reject) => {
        requests.push({ params, resolve, reject });
      });
    }
  },
  xlsx: {
    utils: xlsx.utils,
    writeFile(book) {
      const bytes = xlsx.write(book, { type: 'buffer', bookType: 'xlsx' });
      const sheet = xlsx.read(bytes, { type: 'buffer' }).Sheets.Sheet1;
      downloads.push(xlsx.utils.sheet_to_json(sheet, { header: 1 }));
    }
  }
};
const Summary = Vue.extend(loadComponent('SummaryDialog'));
const table = loadComponent('OPSConsumablesTable');

async function run() {
  const parent = {
    selection: [{ SSBH: 'A' }, { SSBH: 'B' }, { SSBH: 'A' }, {}],
    summaryDialogVisible: false
  };
  const vm = new Summary({ propsData: { visible: false, selectedSSBH: [] } });
  vm.$message = { success() {}, error: (msg) => errors.push(msg) };
  assert.strictEqual(requests.length, 0);
  table.methods.handleShowSummary.call(parent);
  parent.selection.length = 0;
  vm.selectedSSBH = parent.summarySSBH;
  vm.visible = parent.summaryDialogVisible;
  await Vue.nextTick();
  assert.strictEqual(requests.length, 1);
  assert.strictEqual(requests[0].params.where.SSBH, "'A','B'");
  assert.strictEqual(requests[0].params.where.DEF_UP_SHELF_STATE, '1');
  assert.ok(vm.loadingText.includes('正在提交 2 台'));
  requests[0].params.onUploadProgress({ loaded: 32, total: 32 });
  assert.ok(vm.loadingText.includes('等待汇总结果'));
  const rows = Array.from({ length: 1201 }, (_, i) => ({
    VARIETIE_CODE_NEW: 'V' + i,
    VARIETIE_NAME: '品种',
    SPECIFICATION_OR_TYPE: '规格',
    FYSL: i + 0.5,
    UNIT: '盒',
    MANUFACTURING_ENT_NAME: '企业',
    SH_QTY: 0,
    DEF_QTY: 7
  }));
  requests[0].resolve({ data: rows, total: rows.length });
  await Vue.nextTick();
  const page = reloadData(vm.rows, {}, 2, vm.pageSize, true);
  assert.strictEqual(page.data.length, 50);
  assert.strictEqual(page.data[0].VARIETIE_CODE_NEW, 'V50');
  vm.handleExport();
  assert.strictEqual(requests.length, 1);
  assert.strictEqual(downloads[0].length, rows.length + 1);
  assert.deepStrictEqual(downloads[0][1201], [
    'V1200', '品种', '规格', 1200.5, '盒', '企业', 0, 7
  ]);

  vm.upShelfState = '2';
  await Vue.nextTick();
  assert.strictEqual(requests[1].params.where.DEF_UP_SHELF_STATE, '2');
  vm.handleExport();
  assert.strictEqual(downloads.length, 1);
  vm.upShelfState = '';
  await Vue.nextTick();
  assert.strictEqual(requests[1].params.signal.aborted, true);
  assert.strictEqual(requests[2].params.signal.aborted, false);
  assert.strictEqual(requests[2].params.where.DEF_UP_SHELF_STATE, '');
  requests[2].resolve({ data: [rows[1]], total: 1 });
  await Vue.nextTick();
  requests[1].resolve({ data: [rows[0]], total: 1 });
  await Vue.nextTick();
  vm.handleExport();
  assert.strictEqual(downloads[1][1][0], 'V1');

  vm.loadSummary();
  requests[3].reject(new Error('offline'));
  await Vue.nextTick();
  assert.strictEqual(errors.length, 1);
  assert.strictEqual(vm.rows.length, 0);
  vm.selectedSSBH = ['C'];
  await Vue.nextTick();
  assert.strictEqual(requests[4].params.where.SSBH, "'C'");
  vm.visible = false;
  await Vue.nextTick();
  assert.strictEqual(requests[4].params.signal.aborted, true);
  assert.strictEqual(requests.length, 5);
  requests[4].resolve({ data: rows, total: rows.length });
  await Vue.nextTick();
  assert.strictEqual(vm.rows.length, 0);
  vm.visible = true;
  await Vue.nextTick();
  requests[5].resolve({ data: [rows[0]], total: 2 });
  await Vue.nextTick();
  vm.handleExport();
  assert.strictEqual(errors.length, 2);
  assert.strictEqual(downloads.length, 2);
  vm.$destroy();
  console.log('OPSConsumables summary tests passed');
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
