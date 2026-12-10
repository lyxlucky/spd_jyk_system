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
        IS_VIEW_ALL_DEPT_PLAN: '0',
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

const {
  DEPT_SCOPE_ALL,
  DEPT_SCOPE_CURRENT,
  buildCurrentDeptCode,
  canViewAllAuthDeptPlans,
  buildUserDeptCodeList,
  resolvePlanQueryDeptCode
} = loadUtils(mockStore);

// 1. buildCurrentDeptCode 仅返回当前科室编码（带尾部逗号），不拼接其他授权科室
assert.strictEqual(buildCurrentDeptCode(), '2001,');
assert.strictEqual(
  buildCurrentDeptCode({
    DeptNow: { Dept_Two_Code: '305' },
    userDept: [{ Dept_Two_Code: '305' }, { Dept_Two_Code: '306' }]
  }),
  '305,'
);
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: 88 } }), '88,');
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: ' 99 ' } }), '99,');
assert.strictEqual(
  buildCurrentDeptCode({
    DeptNow: {},
    userDept: [{ Dept_Two_Code: '2001' }, { Dept_Two_Code: '2002' }]
  }),
  ''
);
assert.strictEqual(buildCurrentDeptCode({ DeptNow: { Dept_Two_Code: '' } }), '');
assert.strictEqual(buildCurrentDeptCode(null), '');

// 2. canViewAllAuthDeptPlans 仅在 IS_VIEW_ALL_DEPT_PLAN 为 '1' 或 1 时返回 true
assert.strictEqual(canViewAllAuthDeptPlans({ IS_VIEW_ALL_DEPT_PLAN: '1' }), true);
assert.strictEqual(canViewAllAuthDeptPlans({ IS_VIEW_ALL_DEPT_PLAN: 1 }), true);
assert.strictEqual(canViewAllAuthDeptPlans({ IS_VIEW_ALL_DEPT_PLAN: '0' }), false);
assert.strictEqual(canViewAllAuthDeptPlans({ IS_VIEW_ALL_DEPT_PLAN: 0 }), false);
assert.strictEqual(canViewAllAuthDeptPlans({}), false);
assert.strictEqual(canViewAllAuthDeptPlans(null), false);

// 3. buildUserDeptCodeList 去重并带尾部逗号；无 userDept 时回落当前科室
assert.strictEqual(
  buildUserDeptCodeList({
    DeptNow: { Dept_Two_Code: '2001' },
    userDept: [
      { Dept_Two_Code: '2001' },
      { Dept_Two_Code: '2002' },
      { Dept_Two_Code: '2001' },
      { Dept_Two_Code: '' }
    ]
  }),
  '2001,2002,'
);
assert.strictEqual(
  buildUserDeptCodeList({
    DeptNow: { Dept_Two_Code: '2001' },
    userDept: []
  }),
  '2001,'
);

// 4. resolvePlanQueryDeptCode: 开关关闭时始终固定当前科室（即使传入 __ALL__ 或其他科室）
const disabledUser = {
  IS_VIEW_ALL_DEPT_PLAN: '0',
  DeptNow: { Dept_Two_Code: '2001' },
  userDept: [{ Dept_Two_Code: '2001' }, { Dept_Two_Code: '2002' }]
};
assert.strictEqual(resolvePlanQueryDeptCode(disabledUser), '2001,');
assert.strictEqual(resolvePlanQueryDeptCode(disabledUser, DEPT_SCOPE_ALL), '2001,');
assert.strictEqual(resolvePlanQueryDeptCode(disabledUser, '2002'), '2001,');

// 5. resolvePlanQueryDeptCode: 开关开启时支持全部授权科室、当前科室与单个授权科室
const enabledUser = {
  IS_VIEW_ALL_DEPT_PLAN: '1',
  DeptNow: { Dept_Two_Code: '2001' },
  userDept: [
    { Dept_Two_Code: '2001' },
    { Dept_Two_Code: '2002' },
    { Dept_Two_Code: '2003' }
  ]
};
assert.strictEqual(resolvePlanQueryDeptCode(enabledUser), '2001,2002,2003,');
assert.strictEqual(
  resolvePlanQueryDeptCode(enabledUser, DEPT_SCOPE_ALL),
  '2001,2002,2003,'
);
assert.strictEqual(
  resolvePlanQueryDeptCode(enabledUser, DEPT_SCOPE_CURRENT),
  '2001,'
);
assert.strictEqual(resolvePlanQueryDeptCode(enabledUser, '2002'), '2002,');
// 未在授权科室列表里的编码回退当前科室
assert.strictEqual(resolvePlanQueryDeptCode(enabledUser, '9999'), '2001,');

// 6. 验证页面组件职责边界：主表按 resolvePlanQueryDeptCode 解析，合并弹窗保持固定当前科室
const viewDir = path.resolve(
  __dirname,
  '../../src/views/KSInventory/KSDepartmentalPlan/components'
);
const table1Src = fs.readFileSync(
  path.join(viewDir, 'KSDepartmentalPlan-table1.vue'),
  'utf8'
);
assert.ok(
  table1Src.includes('resolvePlanQueryDeptCode'),
  'KSDepartmentalPlan-table1.vue should use resolvePlanQueryDeptCode'
);

const searchSrc = fs.readFileSync(
  path.join(viewDir, 'KSDepartmentalPlan-search.vue'),
  'utf8'
);
assert.ok(
  searchSrc.includes('canViewAllAuthDeptPlans'),
  'KSDepartmentalPlan-search.vue should gate dept selector by canViewAllAuthDeptPlans'
);

const mergeSrc = fs.readFileSync(
  path.join(viewDir, 'MergeApplyPlanOrderDialog.vue'),
  'utf8'
);
assert.ok(
  mergeSrc.includes('buildCurrentDeptCode'),
  'MergeApplyPlanOrderDialog.vue should stay fixed to buildCurrentDeptCode'
);
assert.ok(
  !mergeSrc.includes('resolvePlanQueryDeptCode') &&
    !mergeSrc.includes('buildUserDeptCodes'),
  'MergeApplyPlanOrderDialog.vue should not query all authorized departments'
);

console.log('ks-dept-plan-current-dept.test.js passed');
