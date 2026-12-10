<!-- 搜索表单 -->
<template>
  <div class="spd-panel__body">
    <el-form
      size="mini"
      :inline="true"
      class="ele-form-search ks-dept-plan-search"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="备注">
        <el-input
          clearable
          style="width: 160px"
          v-model="BZ"
          placeholder="申领单备注信息"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-check" @click="CreatApplicationForm()">
          创建
        </el-button>
      </el-form-item>
      <el-form-item v-if="canViewAllAuthDept" label="科室">
        <el-select
          class="plan-dept-filter"
          v-model="where.deptScope"
          filterable
          @change="search()"
        >
          <el-option label="全部授权科室" :value="DEPT_SCOPE_ALL" />
          <el-option label="当前科室" :value="DEPT_SCOPE_CURRENT" />
          <el-option
            v-for="item in authDeptOptions"
            :key="item.Dept_Two_Code"
            :label="item.Dept_Two_Name"
            :value="String(item.Dept_Two_Code)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="申领单">
        <el-input
          clearable
          style="width: 140px"
          v-model="where.PlanNum"
          placeholder="申领单号"
        />
      </el-form-item>
      <el-form-item label="申领开始">
        <el-date-picker
          v-model="where.Start"
          type="date"
          class="plan-date-filter"
          value-format="yyyy-MM-dd"
          placeholder="申领开始"
        />
      </el-form-item>
      <el-form-item label="申领结束">
        <el-date-picker
          v-model="where.End"
          type="date"
          class="plan-date-filter"
          value-format="yyyy-MM-dd"
          placeholder="申领结束"
        />
      </el-form-item>
      <el-form-item label="状态">
        <el-select class="plan-state-filter" v-model="where.State" @change="search()">
          <el-option label="全部" value="-1" />
          <el-option label="新增" value="0" />
          <el-option label="已提交" value="1" />
          <el-option label="已审核" value="5" />
          <el-option label="已审批" value="6" />
          <el-option label="未审批" value="-6" />
          <el-option label="未收全" value="3" />
          <el-option label="已收全" value="4" />
          <el-option label="强制结束" value="10" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="isBDRM" label="高低值">
        <el-select style="width: 100px" v-model="where.props" @change="search()">
          <el-option label="全部" value="" />
          <el-option label="低值" value="0" />
          <el-option label="高值" value="1" />
          <el-option label="试剂" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="品种">
        <el-input
          clearable
          style="width: 180px"
          v-model="where.SerachName"
          placeholder="品名/型号规格/生产企业"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-refresh" @click="reset">重置</el-button>
      </el-form-item>
      <el-form-item v-if="canExport">
        <el-button type="success" icon="el-icon-download" @click="exportData">导出</el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="$emit('showReceive')">订单收货</el-button>
      </el-form-item>
    </el-form>

    <!-- 项目类型选择对话框 -->
    <ProjectTypeDialog
      :visible="showProjectTypeDialog"
      :bz="BZ"
      @update:visible="showProjectTypeDialog = $event"
      @confirm="handleDialogConfirm"
      @cancel="handleDialogCancel"
    />
  </div>
</template>

<script>
  import moment from 'moment';
  import { HOME_HP } from '@/config/setting';
  import {
    CreatList,
    ReturnInitState,
    getResearchProjects,
    getApplyPlanIsCanAdd
  } from '@/api/KSInventory/KSDepartmentalPlan';
  import {
    hasExportPermission,
    DEPT_SCOPE_ALL,
    DEPT_SCOPE_CURRENT,
    canViewAllAuthDeptPlans
  } from '../utils';
  import ProjectTypeDialog from './ProjectTypeDialog.vue';

  // 默认近三个月申领单；接口层会对 End 再 +1 天以包容当天记录
  const defaultWhere = (canViewAll = false) => ({
    SerachName: '',
    PlanNum: '',
    Start: moment().subtract(3, 'months').format('YYYY-MM-DD'),
    End: moment().format('YYYY-MM-DD'),
    State: '-1',
    props: '',
    isTwoApp: '',
    deptScope: canViewAll ? DEPT_SCOPE_ALL : DEPT_SCOPE_CURRENT
  });

  export default {
    components: {
      ProjectTypeDialog
    },
    data() {
      const canViewAll = canViewAllAuthDeptPlans(this.$store?.state?.user?.info);
      return {
        DEPT_SCOPE_ALL,
        DEPT_SCOPE_CURRENT,
        // 表单数据
        where: defaultWhere(canViewAll),
        BZ: '',
        showProjectTypeDialog: false,
        applyPlanBlocked: false
      };
    },
    computed: {
      // 是否开启响应式布局
      styleResponsive() {
        return this.$store.state.theme.styleResponsive;
      },
      canViewAllAuthDept() {
        return canViewAllAuthDeptPlans(this.$store.state.user.info);
      },
      authDeptOptions() {
        return this.$store.state.user.info?.userDept || [];
      },
      isBDRM() {
        return this.$HOME_HP == 'bdrm';
      },
      isSzse() {
        return this.$HOME_HP?.startsWith('se2');
      },
      isGzbj() {
        return this.$HOME_HP == 'gzbj';
      },
      canExport() {
        return hasExportPermission('export-ApplyPlan-slddc');
      }
    },
    watch: {
      canViewAllAuthDept(enabled) {
        this.where.deptScope = enabled ? DEPT_SCOPE_ALL : DEPT_SCOPE_CURRENT;
        this.search();
      }
    },
    methods: {
      /* 搜索 */
      search() {
        this.$emit('search', this.where);
      },
      /* 导出 */
      exportData() {
        this.$emit('exportData', { ...this.where });
      },
      /*  重置 */
      reset() {
        this.where = defaultWhere(this.canViewAllAuthDept);
        this.search();
      },
      /* 创建申领单 */
      CreatApplicationForm() {
        if (this.applyPlanBlocked) {
          this.$message.warning('当月消耗已超过计划限额，无法创建申领单');
          return;
        }
        if (this.isBDRM || this.isSzse || this.isGzbj) {
          // bdrm、se2、gzbj环境显示项目类型选择对话框
          this.showProjectTypeDialog = true;
        } else {
          // 非上述环境，直接创建
          this.createApplicationDirectly();
        }
      },

      /* 创建成功后把日期拉到含今天，再刷新列表 */
      refreshAfterCreate() {
        const today = moment().format('YYYY-MM-DD');
        if (!this.where.End || this.where.End < today) {
          this.where.End = today;
        }
        if (this.where.Start && this.where.Start > today) {
          this.where.Start = moment().subtract(3, 'months').format('YYYY-MM-DD');
        }
        if (this.canViewAllAuthDept) {
          const currentDept = String(
            this.$store.state.user.info?.DeptNow?.Dept_Two_Code ?? ''
          ).trim();
          const scope = this.where.deptScope;
          if (
            scope &&
            scope !== DEPT_SCOPE_ALL &&
            scope !== DEPT_SCOPE_CURRENT &&
            String(scope).trim() !== currentDept
          ) {
            this.where.deptScope = DEPT_SCOPE_CURRENT;
          }
        }
        this.$emit('created', { ...this.where });
      },
      /* 直接创建申领单（非bdrm环境） */
      createApplicationDirectly() {
        const loading = this.$loading({ lock: true });
        var data = {
          BZ: this.BZ,
          DeptCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
          State: '2',
          Operater: this.$store.state.user.info.UserName
        };
        CreatList(data).then((res) => {
          loading.close();
          if (!(res && (res.code == 200 || res.code === '200'))) {
            this.$message.error((res && res.msg) || '创建失败');
            return;
          }
          this.$message.success(res.msg || '创建成功');
          this.refreshAfterCreate();
        }).catch((error) => {
          loading.close();
          this.$message.error(error.message || '创建失败');
        });
      },

      /* 处理对话框确认 */
      handleDialogConfirm(createData) {
        const loading = this.$loading({ lock: true });
        CreatList(createData).then((res) => {
          loading.close();
          this.showProjectTypeDialog = false;
          if (!(res && (res.code == 200 || res.code === '200'))) {
            this.$message.error((res && res.msg) || '创建失败');
            return;
          }
          this.$message.success(res.msg || '创建成功');
          this.refreshAfterCreate();
        }).catch((error) => {
          loading.close();
          this.$message.error(error.message || '创建失败');
        });
      },

      /* 处理对话框取消 */
      handleDialogCancel() {
        this.showProjectTypeDialog = false;
      },

      /** 由主表统计加载后调用：消耗超限则禁止创建 */
      async checkApplyLimit(consumedCost, purchaseCost) {
        if (!purchaseCost || purchaseCost <= 0) {
          this.applyPlanBlocked = false;
          return;
        }
        try {
          await getApplyPlanIsCanAdd(consumedCost, purchaseCost);
          this.applyPlanBlocked = false;
        } catch (e) {
          this.applyPlanBlocked = true;
          this.$alert(e.message || '不可创建申领单', '提示');
        }
      }
    }
  };
</script>

<style scoped lang="scss">
.plan-date-filter.el-date-editor {
  width: 110px;
}

.plan-date-filter ::v-deep .el-input__inner {
  padding-left: 20px;
  padding-right: 12px;
}

.plan-date-filter ::v-deep .el-input__icon,
.plan-state-filter ::v-deep .el-input__icon {
  width: 16px;
}

.plan-date-filter ::v-deep .el-input__suffix,
.plan-state-filter ::v-deep .el-input__suffix {
  right: 3px;
}

.plan-state-filter.el-select {
  width: 80px;
}

.plan-dept-filter.el-select {
  width: 150px;
}

.plan-state-filter ::v-deep .el-input__inner {
  padding-left: 10px;
  padding-right: 12px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.ele-form-search :deep(.el-form-item) {
  flex-shrink: 0;
  margin: 0 6px 0 0;
}

.ele-form-search :deep(.el-form-item__label) {
  padding: 0 4px 0 0;
  font-size: 12px;
  color: #606266;
}

.ele-form-search :deep(.el-button) {
  margin: 0;
  padding: 5px 8px;
}
</style>
