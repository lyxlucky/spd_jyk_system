<template>
  <el-dialog
    :visible.sync="visibleSync"
    :title="dialogTitle"
    width="92%"
    top="1vh"
    append-to-body
    :close-on-click-modal="false"
    @open="onOpen"
  >
    <StzlHisChargePanel
      ref="panel"
      :variant="variant"
      :warehouse-options="warehouseOptions"
      :default-area-codes="defaultAreaCodes"
      @success="onSuccess"
    />
    <div slot="footer" class="dialog-footer">
      <el-button size="mini" @click="visibleSync = false">关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import StzlHisChargePanel from './StzlHisChargePanel.vue';

export default {
  name: 'StzlHisChargeSyncDialog',
  components: { StzlHisChargePanel },
  props: {
    visible: { type: Boolean, default: false },
    /** staff=医护查询；admin 一般走独立管理页 */
    variant: { type: String, default: 'staff' },
    warehouseOptions: { type: Array, default: () => [] },
    defaultAreaCodes: { type: Array, default: () => [] }
  },
  computed: {
    visibleSync: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      }
    },
    dialogTitle() {
      return String(this.variant || '').toLowerCase() === 'admin'
        ? '肿瘤HIS计费管理'
        : 'HIS计费查询(肿瘤)';
    }
  },
  methods: {
    onOpen() {
      this.$nextTick(() => {
        if (this.$refs.panel && this.$refs.panel.resetAndLoad) {
          this.$refs.panel.resetAndLoad();
        }
      });
    },
    onSuccess(payload) {
      this.$emit('success', payload);
    }
  }
};
</script>
