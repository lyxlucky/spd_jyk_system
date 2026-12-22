<template>
  <ScaleFrame class="plan-report-scale" :design-width="1600" :design-height="900">
    <div class="plan-report-page">
      <div class="plan-report-layout">
        <aside class="plan-report-left">
          <PlanInfoPanel
            :dept-code="deptCode"
            :dept-name="deptName"
            :order="currentOrder"
            :staff="staff"
            @created="onOrderCreated"
          />
          <PlanHistoryPanel
            ref="history"
            :dept-code="deptCode"
            :staff="staff"
            @select="onOrderSelected"
          />
        </aside>
        <div class="plan-report-right">
          <PlanDetailPanel
            :dept-code="deptCode"
            :order="currentOrder"
            :staff="staff"
            :user-dept-codes="userDeptCodes"
            @details-changed="refreshCurrentOrder"
            @order-state-changed="onOrderStateChanged"
          />
        </div>
      </div>
    </div>
  </ScaleFrame>
</template>

<script>
import ScaleFrame from '@/components/ScaleFrame/index.vue';
import PlanInfoPanel from './components/PlanInfoPanel.vue';
import PlanHistoryPanel from './components/PlanHistoryPanel.vue';
import PlanDetailPanel from './components/PlanDetailPanel.vue';

export default {
  name: 'KSPlanReport',
  components: {
    ScaleFrame,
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
.plan-report-scale {
  background: #f2f4f8;
}

.plan-report-page {
  width: 100%;
  height: 100%;
  min-width: 0;
  background: #f2f4f8;
  overflow: hidden;
  box-sizing: border-box;
}

.plan-report-layout {
  display: flex;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
}

.plan-report-left {
  flex: 0 0 32%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  height: 100%;
}

.plan-report-right {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
}
</style>
