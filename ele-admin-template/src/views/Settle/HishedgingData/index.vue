<template>
  <div class="ele-body spd-page hishedging-data">
    <el-card shadow="never" class="tabs-card">
      <el-tabs v-model="activeTab" type="card" class="hishedging-data-tabs">
        <el-tab-pane label="对冲成功的HIS计费数据" name="success">
          <HedgeSuccessPanel v-if="activeTab === 'success'" />
        </el-tab-pane>
        <el-tab-pane label="对冲失败的HIS计费数据" name="failure">
          <HedgeFailurePanel v-if="activeTab === 'failure'" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import HedgeSuccessPanel from './components/HedgeSuccessPanel.vue';
import HedgeFailurePanel from './components/HedgeFailurePanel.vue';

export default {
  name: 'HishedgingData',
  components: { HedgeSuccessPanel, HedgeFailurePanel },
  data() {
    return { activeTab: 'success' };
  }
};
</script>

<style scoped lang="scss">
.hishedging-data {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  min-width: 0 !important;
  gap: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  overflow: hidden;
  box-sizing: border-box;
}

.tabs-card {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: none;
  border-radius: 0;
  box-shadow: none !important;

  :deep(.el-card__body) {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
  }
}

.hishedging-data-tabs {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-tabs__header) {
    flex: none;
    margin: 0;
  }

  :deep(.el-tabs__content) {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
  }

  :deep(.el-tab-pane) {
    height: 100%;
    overflow: hidden;
  }

  :deep(.el-tabs__item) {
    height: 32px;
    line-height: 32px;
    font-size: 13px;
    padding: 0 16px;
  }
}

.hishedging-data >>> .el-table {
  width: 100% !important;
  max-width: 100%;
}

.hishedging-data >>> .el-table th .cell {
  white-space: nowrap;
}
</style>
