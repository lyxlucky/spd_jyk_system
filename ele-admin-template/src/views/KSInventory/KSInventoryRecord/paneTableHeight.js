/** 按面板剩余高度算表格高度；分页留在面板底，不盖住表体 */
export function measureTableHeight(root) {
  if (!root) return null;
  const pane =
    root.querySelector?.('.ks-inventory-record-pane__body') ||
    root.closest?.('.ks-inventory-record-pane__body') ||
    root;
  if (!pane || pane.clientHeight < 80) return null;

  const pro = pane.querySelector('.ele-pro-table');
  if (!pro || pro.classList.contains('ele-pro-table-fullscreen')) {
    return null;
  }

  let used = 0;
  const head = pane.querySelector('.spd-panel__head');
  if (head) {
    const hs = window.getComputedStyle(head);
    used +=
      head.offsetHeight +
      (parseFloat(hs.marginTop) || 0) +
      (parseFloat(hs.marginBottom) || 0);
  }

  const tool = pro.querySelector('.ele-table-tool');
  const pager = pro.querySelector('.el-pagination');
  [tool, pager].forEach((node) => {
    if (!node) return;
    const nodeStyle = window.getComputedStyle(node);
    if (nodeStyle.position === 'absolute') return;
    used +=
      node.offsetHeight +
      (parseFloat(nodeStyle.marginTop) || 0) +
      (parseFloat(nodeStyle.marginBottom) || 0);
  });

  if (!pager) used += 18;

  return Math.max(36, Math.floor(pane.clientHeight - used - 2));
}

export default {
  data() {
    return {
      tableHeight: 160
    };
  },
  mounted() {
    this.schedulePaneTableHeight();
    if (typeof ResizeObserver !== 'undefined') {
      this._paneRo = new ResizeObserver(() => this.schedulePaneTableHeight());
      const pane =
        this.$el &&
        (this.$el.querySelector('.ks-inventory-record-pane__body') || this.$el);
      this._paneRo.observe(pane);
    }
    window.addEventListener('resize', this.schedulePaneTableHeight);
  },
  beforeDestroy() {
    if (this._paneRo) this._paneRo.disconnect();
    window.removeEventListener('resize', this.schedulePaneTableHeight);
    if (this._paneTimer) cancelAnimationFrame(this._paneTimer);
  },
  methods: {
    schedulePaneTableHeight() {
      if (this._paneTimer) cancelAnimationFrame(this._paneTimer);
      this._paneTimer = requestAnimationFrame(() => this.updatePaneTableHeight(false));
    },
    updatePaneTableHeight(followUp) {
      const next = measureTableHeight(this.$el);
      if (next == null) return;
      if (next !== this.tableHeight) {
        this.tableHeight = next;
        this.$nextTick(() => {
          const vm = this.$refs.table;
          if (vm && typeof vm.doLayout === 'function') vm.doLayout();
          if (!followUp) this.updatePaneTableHeight(true);
        });
      }
    }
  }
};
