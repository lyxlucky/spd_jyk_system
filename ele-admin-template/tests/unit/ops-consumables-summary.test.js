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
  return Object.assign(compiled.default, compiler.compileToFunctions(component.template.content));
}
const requests = [];
const downloads = [];
const dependencies = {
  '@/utils/formdataify': {
    GetGuid: () => String(requests.length + 1).padStart(32, '0')
  },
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

async function checkSummaryTimeout() {
  const calls = [];
  const request = require('axios').create({
    timeout: 120000,
    adapter: async (config) => {
      calls.push([config.url, config.timeout]);
      return { data: { code: 200, data: [], total: 0 } };
    }
  });
  const filename = path.resolve(__dirname, '../../src/api/Task/OPSConsumables/index.js');
  const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  });
  const api = {};
  const mocks = { ...dependencies, '@/utils/request': request, '@/config/setting': {} };
  new Function('require', 'exports', 'sessionStorage', code)(
    (key) => mocks[key], api, { getItem: () => null }
  );
  await api.getBdSzYyHisSsHz({ where: { SSBH: "'A'" } });
  await api.getBdSzYyHisSs({});
  assert.deepStrictEqual(calls, [
    ['/DeptPlanTransfer/getBdSzYyHisSsHz', 300000],
    ['/DeptPlanTransfer/getBdSzYyHisSs', 120000]
  ]);
}

async function run() {
  await checkSummaryTimeout();
  const parent = {
    selection: [{ SSBH: 'A' }, { SSBH: 'B' }, { SSBH: 'A' }, {}],
    summaryDialogVisible: false
  };
  const vm = new Summary({ propsData: { visible: false, selectedSSBH: [] } });
  vm.$message = { success() {}, error: assert.fail };
  assert.strictEqual(requests.length, 0);
  table.methods.handleShowSummary.call(parent);
  parent.selection.length = 0;
  vm.selectedSSBH = parent.summarySSBH;
  vm.visible = parent.summaryDialogVisible;
  await Vue.nextTick();
  assert.strictEqual(requests.length, 1);
  assert.strictEqual(requests[0].params.where.SSBH, "'A','B'");
  assert.strictEqual(requests[0].params.where.DEF_UP_SHELF_STATE, '1');
  assert.ok(vm.loadingText.includes('正在查询 2 台'));
  assert.strictEqual(requests[0].params.traceId, vm.traceId);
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
  const { pageSizes, datasource } = vm._render().children[0].data.attrs;
  assert.ok(pageSizes.includes(99999));
  const all = reloadData(datasource.slice(0, 257), {}, 3, 99999, true);
  assert.strictEqual(all.page, 1);
  assert.strictEqual(all.data.length, 257);
  assert.strictEqual(all.data[256].VARIETIE_CODE_NEW, 'V256');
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
  requests[3].reject({ code: 'ERR_NETWORK' });
  await Vue.nextTick();
  assert.ok(vm.errorText.includes('网络连接异常'));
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
  assert.strictEqual(vm.errorText, '');
  vm.visible = true;
  await Vue.nextTick();
  requests[5].resolve({ data: [rows[0]], total: 2 });
  await Vue.nextTick();
  vm.handleExport();
  assert.ok(vm.errorText.includes('数据不完整'));
  assert.strictEqual(downloads.length, 2);

  // 超时保留选中范围，用户主动重试才发起下一次请求。
  vm.selectedSSBH = Array.from({ length: 116 }, (_, i) => 'T' + i);
  await Vue.nextTick();
  const first = requests[6];
  first.reject({ code: 'ECONNABORTED' });
  await Vue.nextTick();
  assert.strictEqual(vm.loading, false);
  assert.strictEqual(requests.length, 7);
  assert.ok(vm.errorText.includes('超时'));
  assert.strictEqual(vm.traceId, first.params.traceId);
  vm.handleExport();
  assert.strictEqual(downloads.length, 2);
  const failedTable = vm._render().children[0];
  assert.strictEqual(failedTable.data.attrs.needPage, false);
  const errorPanel = failedTable.data.scopedSlots.empty({})[0];
  assert.strictEqual(errorPanel.data.attrs.role, 'alert');
  const retry = errorPanel.children.find((node) => node.tag === 'el-button').data.on.click();
  assert.strictEqual(vm.errorText, '');
  assert.deepStrictEqual(requests[7].params.where, first.params.where);
  assert.notStrictEqual(requests[7].params.traceId, first.params.traceId);
  requests[7].resolve({ data: [rows[0]], total: 1 });
  await retry;
  assert.strictEqual(vm.rows.length, 1);
  assert.strictEqual(vm.errorText, '');
  vm.loadSummary();
  requests[8].reject({ response: { status: 504 } });
  await Vue.nextTick();
  assert.ok(vm.errorText.includes('网关'));
  assert.strictEqual(vm.rows.length, 0);
  vm.loadSummary();
  requests[9].resolve({ data: [], total: 0 });
  await Vue.nextTick();
  assert.strictEqual(vm.errorText, '');
  assert.strictEqual(vm.rows.length, 0);
  const emptyTable = vm._render().children[0];
  assert.strictEqual(emptyTable.data.attrs.needPage, true);
  assert.strictEqual(emptyTable.data.scopedSlots.empty({})[0].children[0].text, '所选手术暂无预约耗材');
  vm.loadSummary();
  requests[10].resolve({ data: [] });
  await Vue.nextTick();
  assert.ok(vm.errorText.includes('数据不完整'));
  vm.$destroy();
  console.log('OPSConsumables summary tests passed');
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
