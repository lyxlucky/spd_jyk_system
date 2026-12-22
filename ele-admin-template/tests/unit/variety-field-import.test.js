// node tests/unit/variety-field-import.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { transformSync } = require('@babel/core');
const compiler = require('vue-template-compiler');
const Vue = require('vue');

const root = path.resolve(__dirname, '../..');
const requests = [];
const timers = new Map();
const modules = {
  '@/config/setting': { TOKEN_STORE_NAME: 'Token', HOME_HP: 'test' },
  '@/utils/request': {
    post(url, data, options) {
      return new Promise((resolve, reject) => {
        requests.push({ url, data, options, reply: (body) => resolve({ data: body }), reject });
      });
    }
  },
  '@/utils/aes-util': {},
  '@/store': {},
  moment: require('moment'),
  '@/views/Home/VarietyDataLzhAudit/utils': { resolveMedicalCodeLabel: (_, hp, label) => label }
};

// 使用真实组件、表单转换和 API 方法，只替换网络、浏览器存储和计时器。
function load(file) {
  const filename = path.join(root, 'src', file);
  let source = fs.readFileSync(filename, 'utf8');
  if (file.endsWith('.vue')) {
    const sfc = compiler.parseComponent(source);
    assert.deepStrictEqual(compiler.compile(sfc.template.content).errors, []);
    source = sfc.script.content;
  }
  const { code } = transformSync(source, {
    filename, cwd: root, babelrc: false, configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  });
  const exports = {};
  const env = {
    require: (key) => {
      assert(key in modules, key);
      return modules[key];
    },
    exports,
    sessionStorage: { getItem: () => 'test-session' },
    FormData: class extends Map {
      append(key, value) { this.set(key, value); }
    },
    setTimeout: (fn, ms) => { timers.set(fn, ms); return fn; },
    clearTimeout: (fn) => timers.delete(fn)
  };
  new Function(...Object.keys(env), code)(...Object.values(env));
  return exports;
}

modules['@/utils/formdataify'] = load('utils/formdataify.js');
modules['@/api/Home/VarietyDataLzhMain'] = load('api/Home/VarietyDataLzhMain/index.js');
const dialog = load('views/Home/VarietyDataLzh/VarietyDataLzhMain/components/ImpSelectedFieldDialog.vue').default;
const tick = () => new Promise((resolve) => setImmediate(resolve));

async function nextRequest(action, id) {
  await tick();
  assert.strictEqual(requests.length, 1);
  const req = requests.shift();
  assert.strictEqual(req.url, '/VarietieBasicInfo/' + action);
  assert.strictEqual(req.options.suppressTimeoutMessage, true);
  if (action === 'GetFieldImportStatus') {
    const body = new URLSearchParams(req.data);
    assert.strictEqual(body.get('taskId'), id);
    assert.strictEqual(body.get('Token'), 'test-session');
  }
  return req;
}

async function poll(ms, id) {
  await tick();
  assert.strictEqual(timers.size, 1);
  const [[fn, delay]] = timers;
  assert.strictEqual(delay, ms);
  timers.delete(fn);
  fn();
  return nextRequest('GetFieldImportStatus', id);
}

async function run() {
  const vm = new Vue({ ...dialog, propsData: { visible: false } });
  let refreshes = 0;
  vm.$on('success', () => refreshes++);
  vm.$confirm = () => Promise.resolve();
  const pending = { code: '202', taskId: 'job-1', field: '中标价', msg: '处理中' };
  const done = { ...pending, code: '200', msg: '导入成功' };
  vm.visible = true;
  (await nextRequest('GetFieldImportStatus', '')).reply({ code: '204' });
  await tick();
  vm.file = { name: 'sample.xlsx', size: 4096 };
  vm.updataField = '5';
  vm.priceBox = '1';
  vm.onSubmit();
  vm.onSubmit();
  const upload = await nextRequest('Imp_updataField');
  assert.strictEqual(upload.data.get('asyncImport'), '1');
  assert.strictEqual(upload.data.get('updataField'), '5');
  assert.strictEqual(upload.data.get('price_box'), '1');
  assert.strictEqual(upload.data.get('FILE'), vm.file);
  upload.reply(pending);
  const stale = await poll(3000, 'job-1');
  assert(vm.busy);
  assert.strictEqual(refreshes, 0);

  // 上一轮请求晚到，不允许它覆盖重开后看到的任务。
  vm.visible = false;
  await tick();
  vm.visible = true;
  (await nextRequest('GetFieldImportStatus', '')).reply(pending);
  stale.reply(done);
  const status = await poll(3000, 'job-1');
  assert.strictEqual(refreshes, 0);
  status.reply(done);
  await tick();
  assert.strictEqual(refreshes, 1);
  assert(!vm.busy);
  assert.strictEqual(timers.size, 0);

  // 上传响应丢失后不能重复提交，查到历史任务也不能当作本次成功。
  vm.file = { name: 'another.xls', size: 1024 };
  vm.onSubmit();
  (await nextRequest('Imp_updataField')).reject(new Error('504'));
  await tick();
  assert.strictEqual(vm.phase, 'retry');
  vm.onSubmit();
  vm.queryStatus();
  (await nextRequest('GetFieldImportStatus', '')).reply(done);
  await tick();
  assert.strictEqual(refreshes, 1);
  assert(vm.notice.title.includes('上次任务'));
  assert(vm.file);

  vm.onSubmit();
  (await nextRequest('Imp_updataField')).reply({ ...pending, taskId: 'job-2' });
  (await poll(3000, 'job-2')).reject(new Error('timeout'));
  (await poll(5000, 'job-2')).reply({ code: 400, taskId: 'job-2', msg: '无效编码' });
  await tick();
  assert.strictEqual(vm.notice.type, 'error');
  assert.strictEqual(vm.notice.description, '无效编码');
  assert.strictEqual(refreshes, 1);
  assert.strictEqual(timers.size, 0);

  // 冲突时只查已有任务。关闭弹窗应清除定时器，登录失效不继续轮询。
  vm.onSubmit();
  (await nextRequest('Imp_updataField')).reply({ code: '409', msg: '已有更新任务' });
  await tick();
  assert.strictEqual(vm.phase, 'retry');
  vm.queryStatus();
  (await nextRequest('GetFieldImportStatus', '')).reply(pending);
  await tick();
  assert.strictEqual(timers.size, 1);
  vm.visible = false;
  await tick();
  assert.strictEqual(timers.size, 0);
  vm.visible = true;
  (await nextRequest('GetFieldImportStatus', '')).reject({ code: 301 });
  await tick();
  assert(vm.busy);
  assert.strictEqual(timers.size, 0);
  assert.strictEqual(refreshes, 1);
  vm.$destroy();
  console.log('选定字段任务提交、状态恢复、超时和失败处理通过');
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
