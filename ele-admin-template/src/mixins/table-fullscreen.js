/**
 * ele-pro-table 全屏的兜底处理（表头工具栏里的「全屏」按钮）
 *
 * pro-table 的全屏只给根节点加 .ele-pro-table-fullscreen（position: fixed），
 * 节点仍然留在页面 DOM 里。页面处在布局容器的层叠上下文内，全屏层会被
 * 顶栏、左侧菜单、同页其它面板盖住 —— 表现就是「全屏后表格被遮住、内容错位、
 * 看着像被压扁」，实际行高是正常的，只是被别的元素叠上去了。
 *
 * 处理方式：
 *   1. 进入全屏时把节点临时挂到 document.body，脱离页面层叠上下文；
 *      退出时按插入的注释锚点还原到原位。
 *   2. 给 pro-table 一个「数字」型的 full-height，而不是 calc() 字符串。
 *      el-table 内部要拿高度做减法算表体高度，calc() 会算成 NaN，
 *      表体拿不到高度就无法内部滚动，内容会被硬裁掉。
 *
 * 用法：
 *   import tableFullscreen from '@/mixins/table-fullscreen';
 *   mixins: [tableFullscreen]
 *   <ele-pro-table ref="table" :full-height="fsHeight" @fullscreen-change="onTableFullscreen">
 */
export default {
  data() {
    return {
      // 全屏时表格可视高度；非全屏保持 0，pro-table 会回落到 :height
      fsHeight: 0
    };
  },
  beforeDestroy() {
    this._unbindFsResize();
    this._restoreFullscreenNode();
  },
  methods: {
    /** 全屏切换回调，绑定在 ele-pro-table 的 @fullscreen-change */
    onTableFullscreen(fullscreen) {
      const pro = this.$refs.table && this.$refs.table.$el;
      if (!pro) return;

      if (fullscreen) {
        if (!this._fsAnchor) {
          this._fsAnchor = document.createComment('spd-table-fullscreen');
          pro.parentNode.insertBefore(this._fsAnchor, pro);
        }
        if (pro.parentNode !== document.body) {
          document.body.appendChild(pro);
        }
        this.fsHeight = this._calcFsHeight();
        this._bindFsResize();
      } else {
        this._unbindFsResize();
        this._restoreFullscreenNode();
        this.fsHeight = 0;
      }

      this.$nextTick(() => {
        if (this.$refs.table && this.$refs.table.doLayout) {
          this.$refs.table.doLayout();
        }
      });
    },

    /** 全屏时的表格高度 = 视口高 - 内边距 - 工具栏 - 分页器 */
    _calcFsHeight() {
      const pro = this.$refs.table && this.$refs.table.$el;
      const tool = pro && pro.querySelector('.ele-table-tool');
      const pager = pro && pro.querySelector('.ele-pagination');
      const chrome =
        16 + // 上下 padding 各 8
        (tool ? tool.offsetHeight : 44) +
        (pager ? pager.offsetHeight : 0);
      return Math.max(240, window.innerHeight - chrome);
    },

    /** 全屏期间窗口尺寸变化要重算，否则拉窗口会出现空白或内滚 */
    _bindFsResize() {
      this._unbindFsResize();
      this._fsResizeHandler = () => {
        this.fsHeight = this._calcFsHeight();
        this.$nextTick(() => {
          if (this.$refs.table && this.$refs.table.doLayout) {
            this.$refs.table.doLayout();
          }
        });
      };
      window.addEventListener('resize', this._fsResizeHandler);
    },

    _unbindFsResize() {
      if (this._fsResizeHandler) {
        window.removeEventListener('resize', this._fsResizeHandler);
        this._fsResizeHandler = null;
      }
    },

    /** 把全屏节点放回页面原来的位置（退出全屏、组件销毁时都要调） */
    _restoreFullscreenNode() {
      const pro = this.$refs.table && this.$refs.table.$el;
      if (!pro || pro.parentNode !== document.body) return;
      const anchor = this._fsAnchor;
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(pro, anchor);
        anchor.parentNode.removeChild(anchor);
      }
      this._fsAnchor = null;
    }
  }
};
