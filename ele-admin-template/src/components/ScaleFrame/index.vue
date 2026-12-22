<!--
  按比例自适应缩放容器。

  用法：把页面内容放在默认插槽中，并给内容根节点设置 width/height:100%。
  容器根据自身可用宽高与设计稿尺寸计算一个统一比例（宽高同比），
  页面内部仍按设计稿尺寸布局，因此字体、表格、间距都会一起缩放。
  弹窗若希望跟着缩放，不要使用 append-to-body / modal-append-to-body。
-->
<template>
  <div ref="frame" class="spd-scale-frame" :data-scale="scale">
    <div class="spd-scale-frame__canvas" :style="canvasStyle">
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: 'SpdScaleFrame',
  props: {
    // 设计稿宽度
    designWidth: {
      type: Number,
      default: 1600
    },
    // 设计稿高度
    designHeight: {
      type: Number,
      default: 900
    },
    minScale: {
      type: Number,
      default: 0.2
    },
    // 默认不设缩放上限：大屏/浏览器缩小后，页面继续等比放大并铺满容器，
    // 避免出现截图里四周大面积空白、页面像一张小卡片的情况。
    maxScale: {
      type: Number,
      default: Infinity
    }
  },
  data() {
    return {
      scale: 1
    };
  },
  computed: {
    canvasStyle() {
      return {
        width: `${this.designWidth}px`,
        height: `${this.designHeight}px`,
        transform: `translate(-50%, -50%) scale(${this.scale})`
      };
    }
  },
  mounted() {
    this.updateScale();
    this.$nextTick(() => this.updateScale());
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.scheduleUpdate());
      this._resizeObserver.observe(this.$refs.frame);
    }
    window.addEventListener('resize', this.scheduleUpdate);
  },
  activated() {
    this.scheduleUpdate();
  },
  beforeDestroy() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    window.removeEventListener('resize', this.scheduleUpdate);
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  },
  methods: {
    scheduleUpdate() {
      if (this._raf) {
        cancelAnimationFrame(this._raf);
      }
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        this.updateScale();
      });
    },
    updateScale() {
      const frame = this.$refs.frame;
      if (!frame) return;
      const width = frame.clientWidth;
      const height = frame.clientHeight;
      if (!width || !height) return;
      const rawScale = Math.min(
        width / this.designWidth,
        height / this.designHeight
      );
      const nextScale = Math.min(
        this.maxScale,
        Math.max(this.minScale, rawScale)
      );
      this.scale = Number(nextScale.toFixed(4));
    }
  }
};
</script>

<style scoped>
.spd-scale-frame {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #fff;
}

.spd-scale-frame__canvas {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-origin: center center;
  flex: none;
  overflow: hidden;
  background: #fff;
  will-change: transform;
}
</style>
