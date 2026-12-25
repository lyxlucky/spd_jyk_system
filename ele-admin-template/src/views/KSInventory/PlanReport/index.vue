<template>
  <div class="plan-report-page">
    <div class="plan-report-top">
      <PlanInfoPanel
        class="plan-report-info"
        :dept-code="deptCode"
        :dept-name="deptName"
        :order="currentOrder"
        :staff="staff"
        @created="onOrderCreated"
      />
      <PlanHistoryPanel
        ref="history"
        class="plan-report-history"
        :dept-code="deptCode"
        :staff="staff"
        @select="onOrderSelected"
      />
    </div>
    <PlanDetailPanel
      class="plan-report-detail"
      :dept-code="deptCode"
      :order="currentOrder"
      :staff="staff"
      :user-dept-codes="userDeptCodes"
      @details-changed="refreshCurrentOrder"
      @order-state-changed="onOrderStateChanged"
    />
  </div>
</template>

<script>
import PlanInfoPanel from './components/PlanInfoPanel.vue';
import PlanHistoryPanel from './components/PlanHistoryPanel.vue';
import PlanDetailPanel from './components/PlanDetailPanel.vue';

export default {
  name: 'KSPlanReport',
  components: {
    PlanInfoPanel,
    PlanHistoryPanel,
    PlanDetailPanel
  },
  data() {
    return {
      currentOrder: null
    };
  },
  computed: {
    userInfo() {
      return this.$store.state.user.info || {};
    },
    deptCode() {
      return String(
        (this.userInfo.DeptNow && this.userInfo.DeptNow.Dept_Two_Code) || ''
      );
    },
    deptName() {
      return (this.userInfo.DeptNow && this.userInfo.DeptNow.Dept_Two_Name) || '';
    },
    staff() {
      return this.userInfo.UserName || this.userInfo.Nickname || '';
    },
    userDeptCodes() {
      const list = this.userInfo.userDept || [];
      return list
        .map((item) => item.Dept_Two_Code)
        .filter((item) => item != null && item !== '');
    }
  },
  created() {
    if (!this.deptCode) {
      this.$message.warning('请用户与科室先进行绑定');
    }
  },
  methods: {
    onOrderSelected(row) {
      this.currentOrder = row || null;
    },
    onOrderCreated() {
      this.currentOrder = null;
      this.$nextTick(() => {
        if (this.$refs.history) {
          this.$refs.history.reloadAfterCreate();
        }
      });
    },
    refreshCurrentOrder() {
      this.$nextTick(() => {
        if (this.$refs.history) {
          this.$refs.history.refreshPreserveCurrent();
        }
      });
    },
    onOrderStateChanged(state) {
      if (this.currentOrder) {
        this.currentOrder = {
          ...this.currentOrder,
          State: state
        };
      }
      this.refreshCurrentOrder();
    }
  }
};
</script>

<style scoped lang="scss">
.plan-report-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 10px;
  background: #f2f4f8;
  overflow: auto;
  box-sizing: border-box;
}

.plan-report-top {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}

// 两栏最小宽度加上页面内边距、区块间距，约 1050px 时自动换行。
.plan-report-top > .plan-report-info {
  flex: 4 1 0;
  min-width: min(100%, 408px);
}

.plan-report-top > .plan-report-history {
  flex: 6 1 0;
  min-width: min(100%, 612px);
}

.plan-report-page > .plan-report-detail {
  flex: 1 0 auto;
  min-width: 0;
}
</style>
