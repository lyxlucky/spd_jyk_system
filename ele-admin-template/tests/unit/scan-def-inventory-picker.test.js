const assert = require('assert');
const fs = require('fs');
const path = require('path');
const compiler = require('vue-template-compiler');
const { transformSync } = require('@babel/core');

// 执行弹窗实际使用的组件和接口，替换网络请求、浏览器存储和下载。
function load(file) {
  let source = fs.readFileSync(path.resolve(__dirname, '../../src', file), 'utf8');
  if (file.endsWith('.vue')) {
    const component = compiler.parseComponent(source);
    assert.deepStrictEqual(compiler.compile(component.template.content).errors, []);
    source = component.script.content;
  }
  const { code } = transformSync(source, {
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  });
  const exports = {};
  new Function('require', 'exports', 'sessionStorage', code)(
    (key) => dependencies[key], exports, { getItem: () => 'test' }
  );
  return exports;
}

const queries = [];
const events = [];
const store = { state: { user: { info: { DeptNow: { Dept_Two_Code: 8001 } } } } };
const dependencies = {
  '@/store': store,
  '@/config/setting': {},
  '@/utils/formdataify': { formdataify: (data) => data },
  '@/utils/request': {
    async get(url, { params }) {
      assert.strictEqual(url, '/AJykDept/GetJykMainShelf');
      queries.push(params);
      return { data: { code: 200, total: 1, sumCount: 1, result: [{ COUNT: 1 }] } };
    },
    async post() {
      return { data: { code: 400, msg: '定数码已消耗' } };
    }
  },
  vuex: require('vuex'),
  xlsx: { utils: require('xlsx').utils, writeFile: () => events.push('export') }
};
const api = load('api/KSInventory/KSInventoryQuery/index.js');
dependencies['@/api/KSInventory/KSInventoryQuery'] = api;
const base = 'views/KSInventory/ScanDefHis/KSInventoryQuery/components/KSDepartmentalPlan-';
const table = load(base + 'table1.vue').default;
const search = load(base + 'search.vue').default;

async function run() {
  const vm = {
    ...table.methods,
    $store: store,
    $messageLoading: () => ({ close() {} }),
    $message: { success() {}, error: assert.fail },
    $alert: (message) => events.push(message),
    $refs: {
      table: {
        doRequest: (fn) => fn({ where: {} }),
        clearSelection: () => events.push('clear'),
        reload: () => events.push('reload')
      }
    }
  };
  const page = { page: 1, limit: 20 };
  await api.GetJykMainShelf(page);
  assert.ok(!('forScanDef' in queries[0]), '普通库存查询不启用扫码筛选');
  const result = await vm.datasource(page);
  assert.strictEqual(result.count, 1);
  vm.exportDataExcel();
  await new Promise(setImmediate);
  assert.deepStrictEqual(events, ['export']);
  assert.deepStrictEqual(
    queries.slice(1).map((q) => [q.forScanDef, q.DeptCode, q.TYPE, q.COUNT, q.size]),
    [[true, '8001', '1', '1', 20], [true, '8001', '1', '1', 999999]]
  );

  const form = { ...search.methods, ...search.data(), $emit() {} };
  for (const type of ['0', '1', '']) {
    form.where = { TYPE: type, COUNT: '0' };
    form.search();
    assert.strictEqual(form.where.COUNT, type === '0' ? '0' : '1');
  }

  vm.selection = [{ DEF_NO_PKG_CODE: 'test-code' }];
  vm.addBatchInsertScanDef();
  await new Promise(setImmediate);
  assert.deepStrictEqual(events.slice(1), ['clear', 'reload', '定数码已消耗']);
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
