const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { jsdom } = require('jsdom');
const { transformSync } = require('@babel/core');

const document = jsdom('<!doctype html><html><body></body></html>', {
  url: 'http://localhost'
});
global.window = document.defaultView;
global.document = document;
Object.defineProperty(global, 'navigator', { value: window.navigator });
global.sessionStorage = {
  getItem: () => 'test-token'
};

const Vue = require('vue');
const compiler = require('vue-template-compiler');
const moment = require('moment');
Vue.config.productionTip = false;
Vue.config.devtools = false;
Vue.prototype.$moment = moment;

const logRequests = [];
let logResponseQueue = [];
const errors = [];

const api = {
  getSurgeryOrderHzInfo: () => Promise.resolve({ code: 200, result: [], total: 0 }),
  getRegisteredConsumablesInfo: () => Promise.resolve({ code: 200, result: [], total: 0 }),
  getUnregisteredConsumablesInfo: () => Promise.resolve({ code: 200, result: [], total: 0 }),
  addSurgeryOrder: () => Promise.resolve({ code: 200 }),
  updateSurgeryOrder: () => Promise.resolve({ code: 200 }),
  updateSurgeryStatus: () => Promise.resolve({ code: 200 }),
  invalidateSurgeryOrder: () => Promise.resolve({ code: 200 }),
  getAllSurgeryLocations: () => Promise.resolve({ code: 200, result: [] }),
  getAllApplyDepartments: () => Promise.resolve({ code: 200, result: [] }),
  getSurgeryList: () => Promise.resolve({ code: 200, result: [], total: 0 }),
  getSurgeryById: () => Promise.resolve({ code: 200, result: {} }),
  addSurgeryConsumable: () => Promise.resolve({ code: 200 }),
  uploadImplantForm: () => Promise.resolve({ code: 200 }),
  getImplantForm: () => Promise.resolve({ code: 200, result: '' }),
  confirmConsumption: () => Promise.resolve({ code: 200 }),
  deleteSurgeryConsumable: () => Promise.resolve({ code: 200 }),
  batchUpdateExecuteDept: () => Promise.resolve({ code: 200 }),
  batchUpdateCostDept: () => Promise.resolve({ code: 200 }),
  getSpdDeptList: () => Promise.resolve({ code: 200, result: [] }),
  batchRegisterDestroyer: () => Promise.resolve({ code: 200 }),
  printGtDetail: () => Promise.resolve({ data: {} }),
  getSurgeryConsumableLogs(data) {
    logRequests.push({ ...data });
    const next = logResponseQueue.shift();
    if (next instanceof Error) {
      return Promise.reject(next);
    }
    return Promise.resolve(
      next || {
        code: 200,
        msg: '获取成功',
        result: [],
        total: 0
      }
    );
  }
};

function loadComponent(relativePath) {
  const filename = path.resolve(__dirname, '../../src', relativePath);
  const descriptor = compiler.parseComponent(fs.readFileSync(filename, 'utf8'));
  const compiled = transformSync(descriptor.script.content, {
    filename,
    cwd: path.resolve(__dirname, '../..'),
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  }).code;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', compiled)(
    (name) => {
      if (name === './components/SurgeryConsumeLogDialog.vue') {
        return loadComponent(
          'views/Settle/SurgeryOrderManagement/components/SurgeryConsumeLogDialog.vue'
        );
      }
      if (name === '@/api/Settle/SurgeryOrderManagement') {
        return api;
      }
      if (name === '@/config/setting') {
        return { API_BASE_URL: '', TOKEN_STORE_NAME: 'token' };
      }
      throw new Error(`Unexpected module: ${name}`);
    },
    module,
    module.exports
  );
  return {
    ...module.exports.default,
    ...compiler.compileToFunctions(descriptor.template.content)
  };
}

const wrapper = {
  render(h) {
    return h('div', this.$slots.default);
  }
};
for (const name of [
  'el-card',
  'el-form',
  'el-form-item',
  'el-row',
  'el-col',
  'el-select',
  'el-option',
  'el-date-picker'
]) {
  Vue.component(name, wrapper);
}
Vue.component('el-input', {
  props: ['value'],
  render(h) {
    return h('input', {
      domProps: { value: this.value || '' },
      on: { input: (e) => this.$emit('input', e.target.value) }
    });
  }
});
Vue.component('el-button', {
  props: ['disabled', 'loading'],
  render(h) {
    return h(
      'button',
      {
        attrs: { disabled: this.disabled ? 'disabled' : null },
        on: {
          click: () => {
            if (!this.disabled) {
              this.$emit('click');
            }
          }
        }
      },
      this.$slots.default
    );
  }
});
Vue.component('el-tag', {
  props: ['type'],
  render(h) {
    return h(
      'span',
      { class: ['el-tag-mock', this.type ? `el-tag--${this.type}` : ''] },
      this.$slots.default
    );
  }
});
Vue.component('el-dialog', {
  props: ['visible', 'title'],
  render(h) {
    if (!this.visible) {
      return null;
    }
    return h('div', { class: 'el-dialog-mock', attrs: { 'data-title': this.title } }, [
      this.$slots.default,
      this.$slots.footer
    ]);
  }
});
Vue.component('vxe-table', {
  props: ['data', 'height', 'autoResize'],
  provide() {
    return { vxeTableData: () => this.data || [] };
  },
  data() {
    return { recalculateCalls: [] };
  },
  methods: {
    clearCheckboxRow() {},
    getCheckboxRecords() {
      return [];
    },
    setCurrentRow() {},
    recalculate(reFull) {
      this.recalculateCalls.push(reFull);
    }
  },
  render(h) {
    return h(
      'div',
      {
        class: 'vxe-table-mock',
        attrs: {
          'data-height': this.height == null ? '' : String(this.height),
          'data-auto-resize': String(this.autoResize === '' || Boolean(this.autoResize))
        }
      },
      this.$slots.default
    );
  }
});
Vue.component('vxe-column', {
  props: ['field', 'title', 'formatter'],
  inject: ['vxeTableData'],
  render(h) {
    const rows = this.vxeTableData();
    return h(
      'div',
      { class: 'vxe-col-mock', attrs: { 'data-field': this.field || '', 'data-title': this.title || '' } },
      rows.map((row) => {
        if (this.$scopedSlots.default) {
          return h('div', { class: 'vxe-cell-mock' }, this.$scopedSlots.default({ row }));
        }
        const raw = this.field ? row[this.field] : '';
        const text = this.formatter ? this.formatter({ cellValue: raw, row }) : raw;
        return h('div', { class: 'vxe-cell-mock' }, text == null ? '' : String(text));
      })
    );
  }
});
Vue.component('vxe-pager', {
  props: ['currentPage', 'pageSize', 'total', 'pageSizes'],
  render(h) {
    return h('div', {
      class: 'vxe-pager-mock',
      attrs: {
        'data-page': String(this.currentPage),
        'data-size': String(this.pageSize),
        'data-total': String(this.total),
        'data-sizes': JSON.stringify(this.pageSizes || [])
      }
    });
  }
});
Vue.prototype.$message = {
  success() {},
  warning() {},
  info() {},
  error: (msg) => errors.push(String(msg))
};
Vue.prototype.$confirm = () => Promise.resolve();

const flush = async () => {
  await new Promise((resolve) => setImmediate(resolve));
  await Vue.nextTick();
};

function findButton(root, label) {
  return Array.from(root.querySelectorAll('button')).find(
    (btn) => btn.textContent.trim() === label
  );
}

async function run() {
  const Page = loadComponent('views/Settle/SurgeryOrderManagement/index.vue');
  const page = new Vue(Page).$mount();
  document.body.appendChild(page.$el);
  await flush();

  // 1. 未选中手术单时「修改日志」按钮禁用
  const logBtn = findButton(page.$el, '修改日志');
  assert.ok(logBtn, '工具栏应包含「修改日志」按钮');
  assert.strictEqual(logBtn.disabled, true, '未选中手术单时「修改日志」按钮应禁用');

  // 2. 选中手术单后按钮启用，打开弹窗自动以当前 SURGERY_NO、page=1、size=20 查询
  page.currentMainRow = { ID: 101, SURGERY_NO: 'SS20261224001' };
  await flush();
  assert.strictEqual(logBtn.disabled, false, '选中手术单后「修改日志」按钮应启用');

  logResponseQueue.push({
    code: 200,
    msg: '获取成功',
    total: 42,
    result: [
      {
        ID: 1,
        BATCH_NO: 'abcdef1234567890fedcba0987654321',
        SURGERY_NO: 'SS20261224001',
        SOURCE_TYPE: 0,
        LABEL_BARCODE: 'BC001',
        VARIETIE_CODE_NEW: 'V-100',
        VARIETIE_NAME: '无菌缝合线',
        SPECIFICATION_OR_TYPE: '3-0',
        ACTION_TYPE: 'UPDATE_EXECUTE_DEPT',
        FIELD_NAME: '执行科室',
        OLD_CODE: 'D01',
        OLD_VALUE: '骨一科',
        NEW_CODE: 'D02',
        NEW_VALUE: '骨二科',
        OPER_USER: 'zhangsan',
        OPER_NAME: '张三',
        OPER_TIME: '2026-12-24 16:00:00',
        REMARK: '测试备注'
      },
      {
        ID: 2,
        BATCH_NO: '1122334455667788',
        SURGERY_NO: 'SS20261224001',
        SOURCE_TYPE: 1,
        LABEL_BARCODE: 'BC002',
        VARIETIE_CODE_NEW: 'V-200',
        VARIETIE_NAME: '导丝',
        SPECIFICATION_OR_TYPE: '0.035',
        ACTION_TYPE: 'UPDATE_COST_DEPT',
        FIELD_NAME: 'SPD成本科室',
        OLD_CODE: '',
        OLD_VALUE: '旧成本科室',
        NEW_CODE: 'C02',
        NEW_VALUE: '新成本科室',
        OPER_USER: 'lisi',
        OPER_NAME: '',
        OPER_TIME: '2026-12-24 15:00:00',
        REMARK: '仅更新 SPD_COST_DEPT_NAME'
      }
    ]
  });

  logBtn.click();
  await flush();

  const dialogEl = page.$el.querySelector('.el-dialog-mock[data-title="手术消耗修改日志"]');
  assert.ok(dialogEl, '点击按钮后应打开修改日志弹窗');
  assert.strictEqual(logRequests.length, 1);
  assert.deepStrictEqual(logRequests[0], {
    SURGERY_NO: 'SS20261224001',
    LABEL_BARCODE: '',
    ACTION_TYPE: '',
    OPERATOR: '',
    OPER_TIME_START: '',
    OPER_TIME_END: '',
    page: 1,
    size: 20
  });

  // 3. 检查中文标签、来源映射、批次号短码与完整 tooltip、操作人格式与分页配置
  const dialogText = dialogEl.textContent;
  assert.ok(dialogText.includes('修改执行科室'), '操作类型应映射为中文「修改执行科室」');
  assert.ok(dialogText.includes('修改成本科室'), '操作类型应映射为中文「修改成本科室」');
  assert.ok(dialogText.includes('骨一科（D01）'), '修改前应展示名称（编码）');
  assert.ok(dialogText.includes('骨二科（D02）'), '修改后应展示名称（编码）');
  assert.ok(dialogText.includes('系统登记'), 'SOURCE_TYPE=0 应映射为「系统登记」');
  assert.ok(dialogText.includes('HIS登记'), 'SOURCE_TYPE=1 应映射为「HIS登记」');
  assert.ok(dialogText.includes('abcdef12'), '批次号应展示短码');
  const fullBatchEl = dialogEl.querySelector('[title="abcdef1234567890fedcba0987654321"]');
  assert.ok(fullBatchEl, '批次号悬浮 title 应包含完整批次号');
  assert.ok(dialogText.includes('张三（zhangsan）'), '操作人同时有姓名账号时展示姓名（账号）');
  assert.ok(dialogText.includes('lisi'), '操作人仅有账号时展示账号');

  const pagerEl = dialogEl.querySelector('.vxe-pager-mock');
  assert.strictEqual(pagerEl.getAttribute('data-page'), '1');
  assert.strictEqual(pagerEl.getAttribute('data-size'), '20');
  assert.strictEqual(pagerEl.getAttribute('data-total'), '42');
  assert.strictEqual(pagerEl.getAttribute('data-sizes'), '[10,20,50,100]');

  // 3.1 检查日志表格外层容器高度自适应配置及打开后重算布局
  const tableWrapperEl = dialogEl.querySelector('.log-table-wrapper');
  assert.ok(tableWrapperEl, '日志表格应包裹在 .log-table-wrapper 固定高度容器中');
  const logTableEl = tableWrapperEl.querySelector('.vxe-table-mock');
  assert.ok(logTableEl, '.log-table-wrapper 内应包含 vxe-table');
  assert.strictEqual(
    logTableEl.getAttribute('data-height'),
    '100%',
    'vxe-table height 应为 100%，避免 vh 被解析为像素'
  );
  assert.strictEqual(
    logTableEl.getAttribute('data-auto-resize'),
    'true',
    'vxe-table 应启用 auto-resize'
  );

  // 4. 分页切换 + 弹窗打开后触发 recalculate + 全部 5 类操作类型中文映射 + 无效时间兜底
  const dialogVm = page.$children.find(
    (child) => child.$options && child.$options.name === 'SurgeryConsumeLogDialog'
  );
  assert.ok(dialogVm, '存在 SurgeryConsumeLogDialog 子组件');
  dialogVm.handleDialogOpened();
  await flush();
  assert.deepStrictEqual(
    dialogVm.$refs.logTable.recalculateCalls,
    [true],
    '弹窗打开后应调用 vxe-table.recalculate(true) 刷新高度'
  );
  assert.strictEqual(dialogVm.getActionLabel('REGISTER'), '登记消耗');
  assert.strictEqual(dialogVm.getActionLabel('DELETE'), '删除');
  assert.strictEqual(dialogVm.getActionLabel('UPDATE_EXECUTE_DEPT'), '修改执行科室');
  assert.strictEqual(dialogVm.getActionLabel('UPDATE_COST_DEPT'), '修改成本科室');
  assert.strictEqual(dialogVm.getActionLabel('REGISTER_DESTROYER'), '销毁人登记');
  assert.strictEqual(dialogVm.formatDateTime({ cellValue: 'not-a-date' }), 'not-a-date');
  dialogVm.onPageChange({ currentPage: 2, pageSize: 50 });
  await flush();
  assert.strictEqual(logRequests[logRequests.length - 1].page, 2);
  assert.strictEqual(logRequests[logRequests.length - 1].size, 50);

  // 5. 修改筛选条件后点击查询，应重置 page=1 并正确传递参数
  dialogVm.filters.LABEL_BARCODE = 'BC001';
  dialogVm.filters.ACTION_TYPE = 'UPDATE_EXECUTE_DEPT';
  dialogVm.filters.OPERATOR = '张三';
  dialogVm.filters.dateRange = ['2026-12-01', '2026-12-24'];
  dialogVm.handleSearch();
  await flush();
  assert.deepStrictEqual(logRequests[logRequests.length - 1], {
    SURGERY_NO: 'SS20261224001',
    LABEL_BARCODE: 'BC001',
    ACTION_TYPE: 'UPDATE_EXECUTE_DEPT',
    OPERATOR: '张三',
    OPER_TIME_START: '2026-12-01',
    OPER_TIME_END: '2026-12-24',
    page: 1,
    size: 50
  });

  // 6. 点击重置按钮清空条件并重新查询 page=1
  dialogVm.handleReset();
  await flush();
  assert.deepStrictEqual(logRequests[logRequests.length - 1], {
    SURGERY_NO: 'SS20261224001',
    LABEL_BARCODE: '',
    ACTION_TYPE: '',
    OPERATOR: '',
    OPER_TIME_START: '',
    OPER_TIME_END: '',
    page: 1,
    size: 50
  });

  // 7. 切换主表手术单时重置筛选条件与状态（含默认 page=1, size=20）
  dialogVm.filters.LABEL_BARCODE = 'OLD-BC';
  dialogVm.filters.ACTION_TYPE = 'DELETE';
  dialogVm.filters.OPERATOR = 'olduser';
  dialogVm.filters.dateRange = ['2026-11-01', '2026-11-10'];
  dialogVm.pagination.page = 3;
  page.currentMainRow = { ID: 102, SURGERY_NO: 'SS20261224002' };
  await flush();
  assert.strictEqual(dialogVm.filters.LABEL_BARCODE, '', '切换手术单后条码筛选应重置');
  assert.strictEqual(dialogVm.filters.ACTION_TYPE, '', '切换手术单后操作类型筛选应重置');
  assert.strictEqual(dialogVm.filters.OPERATOR, '', '切换手术单后操作人筛选应重置');
  assert.deepStrictEqual(dialogVm.filters.dateRange, [], '切换手术单后时间范围应重置');
  assert.strictEqual(dialogVm.pagination.page, 1, '切换手术单后页码应重置');
  assert.strictEqual(dialogVm.pagination.size, 20, '切换手术单后每页条数应重置为20');
  assert.strictEqual(
    logRequests[logRequests.length - 1].SURGERY_NO,
    'SS20261224002',
    '打开状态下切换手术单应按新手术单查询'
  );

  // 8. 关闭弹窗重置筛选条件
  dialogVm.filters.LABEL_BARCODE = 'CLOSE-BC';
  dialogVm.pagination.size = 100;
  dialogVm.handleClose();
  await flush();
  assert.strictEqual(page.consumeLogDialogVisible, false);
  assert.strictEqual(dialogVm.filters.LABEL_BARCODE, '', '关闭弹窗后应重置筛选条件');
  assert.strictEqual(dialogVm.pagination.size, 20, '关闭弹窗后每页条数应重置为20');
  assert.deepStrictEqual(dialogVm.tableData, [], '关闭弹窗后应清空表格数据');

  assert.strictEqual(errors.length, 0, '正常路径不应弹出错误提示');
  console.log('surgery-consume-log-dialog tests passed');
  page.$destroy();
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
