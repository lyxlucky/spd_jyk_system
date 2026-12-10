const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { transformSync } = require('@babel/core');
const moment = require('moment');

function loadUtils(mockStore = {}) {
  const filename = path.resolve(
    __dirname,
    '../../src/views/KSInventory/KSDepartmentalPlan/utils.js'
  );
  const compiled = transformSync(fs.readFileSync(filename, 'utf8'), {
    filename,
    cwd: path.resolve(__dirname, '../..'),
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs']
  }).code;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', compiled)(
    (name) => {
      if (name === 'moment') return moment;
      if (name === '@/store') return mockStore;
      if (name === '@/config/setting') return { BACK_BASE_URL: '', HOME_HP: 'test' };
      throw new Error(`Unexpected module: ${name}`);
    },
    module,
    module.exports
  );
  return module.exports;
}

const mockStore = {
  state: {
    user: {
      info: {
        DeptNow: { Dept_Two_Code: '2001', Dept_Two_Name: '检验科' },
        userDept: [
          { Dept_Two_Code: '2001', Dept_Two_Name: '检验科' },
          { Dept_Two_Code: '2002', Dept_Two_Name: '病理科' },
          { Dept_Two_Code: '2003', Dept_Two_Name: '输血科' }
        ]
      }
    }
  }
};

const { buildCurrentDeptCode } = loadUtils(mockStore);

// 1. 仅返回当前科室编码（带尾部逗号），不拼接 userDept 里的其他授权科室
assert.strictEqual(buildCurrentDeptCode(), '2001,');
assert.strictEqual(
  buildCurrentDeptCode({
    DeptNow: { Dept_Two_Code: '305' },
    userDept: [{ Dept_Two_Code: '305' }, { Dept_Two_Code: '306' }]
  }),
  '305,'
);

// 2. 支持数字编码与首尾空白处理
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: 88 } }), '88,');
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: ' 99 ' } }), '99,');

// 3. 缺失当前科室时返回空字符串，不回退到 userDept
assert.strictEqual(
  buildCurrentDeptCode({
    DeptNow: {},
    userDept: [{ Dept_Two_Code: '2001' }, { Dept_Two_Code: '2002' }]
  }),
  ''
);
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: '' } }), '');
assert.strictEqual(buildCurrentDeptCode(null), '');

// 4. 页面主表、合并弹窗与明细表均使用 buildCurrentDeptCode，不再按 userDept 查询
const viewDir = path.resolve(
  __dirname,
  '../../src/views/KSInventory/KSDepartmentalPlan/components'
);
[
  'KSDepartmentalPlan-table1.vue',
  'MergeApplyPlanOrderDialog.vue',
  'KSDepartmentalPlanDetails-table2.vue'
].forEach((file) => {
  const source = fs.readFileSync(path.join(viewDir, file), 'utf8');
  assert.ok(
    source.includes('buildCurrentDeptCode'),
    `${file} should use buildCurrentDeptCode`
  );
  assert.ok(
    !source.includes('userDept'),
    `${file} should not query plans using userDept`
  );
  assert.ok(
    !source.includes('buildUserDeptCodes'),
    `${file} should not use buildUserDeptCodes`
  );
});

console.log('ks-dept-plan-current-dept.test.js passed');
