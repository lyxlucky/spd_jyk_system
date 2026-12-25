<template>
  <div class="plan-template-page">
    <aside class="plan-template-left">
      <TemplateListPanel
        :dept-code="deptCode"
        :staff="staff"
        @select="onTemplateSelected"
      />
      <AuthVarPanel
        :dept-code="deptCode"
        :selected-template="selectedTemplate"
        @added="onAuthVarAdded"
      />
    </aside>
    <div class="plan-template-right">
      <TemplateDetailPanel
        ref="detail"
        :dept-code="deptCode"
        :template="selectedTemplate"
      />
    </div>
  </div>
</template>

<script>
import TemplateListPanel from './components/TemplateListPanel.vue';
import AuthVarPanel from './components/AuthVarPanel.vue';
import TemplateDetailPanel from './components/TemplateDetailPanel.vue';

export default {
  name: 'KSPlanTemplate',
  components: {
    TemplateListPanel,
    AuthVarPanel,
    TemplateDetailPanel
  },
  data() {
    return {
      selectedTemplate: null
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
    staff() {
      return this.userInfo.UserName || this.userInfo.Nickname || '';
    }
  },
  created() {
    if (!this.deptCode) {
      this.$message.warning('请用户与科室先进行绑定');
    }
  },
  methods: {
    onTemplateSelected(row) {
      this.selectedTemplate = row || null;
    },
    onAuthVarAdded() {
      if (this.$refs.detail) {
        this.$refs.detail.search();
      }
    }
  }
};
</script>

<style scoped lang="scss">
.plan-template-page {
  display: flex;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-width: 1280px;
  min-height: 600px;
  padding: 10px;
  background: #f2f4f8;
  overflow: hidden;
  box-sizing: border-box;
}

.plan-template-left {
  flex: 0 0 39%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  height: 100%;
}

.plan-template-right {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
}
</style>
