/** 按面板剩余高度算表格高度；分页留在面板底，不盖住表体 */
function measurePane(pane) {
  if (!pane || pane.clientHeight < 80) return null;

  const pro = pane.querySelector('.ele-pro-table');
  if (!pro || pro.classList.contains('ele-pro-table-fullscreen')) {
    return null;
  }

  let used = 0;
  Array.from(pane.children).forEach((child) => {
    if (child.classList.contains('spd-table-panel') || child.querySelector?.('.ele-pro-table')) {
      return;
    }
    if (child.classList.contains('ele-pro-table')) {
      return;
    }
    const s = window.getComputedStyle(child);
    used +=
      child.offsetHeight +
      (parseFloat(s.marginTop) || 0) +
      (parseFloat(s.marginBottom) || 0);
  });

  const head = pane.querySelector('.spd-table-panel > .spd-panel__head');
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
      mainTableHeight: 160,
      detailTableHeight: 160
    };
  },
  mounted() {
    this.schedulePaneTableHeight();
    if (typeof ResizeObserver !== 'undefined') {
      this._paneRo = new ResizeObserver(() => this.schedulePaneTableHeight());
      const mainPane = this.$el && this.$el.querySelector('.ks-query-pane--top .ks-query-pane__body');
      const detailPane =
        this.$el && this.$el.querySelector('.ks-query-pane--bottom .ks-query-pane__body');
      if (mainPane) this._paneRo.observe(mainPane);
      if (detailPane) this._paneRo.observe(detailPane);
      if (!mainPane && !detailPane && this.$el) this._paneRo.observe(this.$el);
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
      if (!this.$el) return;
      const mainPane = this.$el.querySelector('.ks-query-pane--top .ks-query-pane__body');
      const detailPane = this.$el.querySelector('.ks-query-pane--bottom .ks-query-pane__body');
      const nextMain = measurePane(mainPane);
      const nextDetail = measurePane(detailPane);
      let changed = false;
      if (nextMain != null && nextMain !== this.mainTableHeight) {
        this.mainTableHeight = nextMain;
        changed = true;
      }
      if (nextDetail != null && nextDetail !== this.detailTableHeight) {
        this.detailTableHeight = nextDetail;
        changed = true;
      }
      if (changed) {
        this.$nextTick(() => {
          const main = this.$refs.mainTable;
          const detail = this.$refs.detailTable;
          if (main && typeof main.doLayout === 'function') main.doLayout();
          if (detail && typeof detail.doLayout === 'function') detail.doLayout();
          if (!followUp) this.updatePaneTableHeight(true);
        });
      }
    }
  }
};
