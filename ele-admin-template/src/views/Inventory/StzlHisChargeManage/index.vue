<template>
  <div class="stzl-his-manage-page">
    <StzlHisChargePanel
      variant="admin"
      as-page
      auto-init
      :warehouse-options="warehouseOptions"
      :default-area-codes="defaultAreaCodes"
    />
  </div>
</template>

<script>
import StzlHisChargePanel from '@/views/Inventory/WarehouseAreaThreeInventory/components/StzlHisChargePanel.vue';
import { queryAccessibleWarehouseAreaOptions } from '@/api/Inventory/WarehouseAreaThreeInventory';

export default {
  name: 'StzlHisChargeManage',
  components: { StzlHisChargePanel },
  data() {
    return {
      warehouseOptions: [],
      defaultAreaCodes: []
    };
  },
  created() {
    this.loadWarehouseOptions();
  },
  methods: {
    async loadWarehouseOptions() {
      try {
        const res = await queryAccessibleWarehouseAreaOptions('');
        this.warehouseOptions = res.result || [];
      } catch (e) {
        this.warehouseOptions = [];
      }
    }
  }
};
</script>

<style scoped>
.stzl-his-manage-page {
  height: 100%;
  min-height: 0;
  background: #fff;
  box-sizing: border-box;
  overflow: auto;
}
</style>
