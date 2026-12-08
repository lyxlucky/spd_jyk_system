import PopupManager from 'element-ui/lib/utils/popup/popup-manager';

/** 侧栏约 102，下拉菜单约 5000。弹层挂到 body，并排在侧栏之上、下拉之下。 */
const FLOOR = 4100;

export function liftFrontDialog(wrap) {
  if (!wrap || !wrap.classList || !wrap.classList.contains('el-dialog__wrapper')) {
    return;
  }
  if (wrap.parentNode !== document.body) {
    document.body.appendChild(wrap);
  }
  const current = Number(PopupManager.zIndex) || 2000;
  if (current < FLOOR) {
    PopupManager.zIndex = FLOOR;
  }
  const z = PopupManager.nextZIndex();
  wrap.style.zIndex = String(z);
  const mask = wrap.previousElementSibling;
  if (mask && mask.classList && mask.classList.contains('v-modal')) {
    if (mask.parentNode !== document.body) {
      document.body.insertBefore(mask, wrap);
    }
    mask.style.zIndex = String(Math.max(FLOOR - 1, z - 1));
  }
}

function topVisibleFrontDialog() {
  const wraps = document.querySelectorAll('.el-dialog__wrapper.ks-dept-plan-front-dialog');
  for (let i = wraps.length - 1; i >= 0; i--) {
    const wrap = wraps[i];
    if (wrap.style.display === 'none') continue;
    return wrap;
  }
  return null;
}

export default {
  methods: {
    liftFrontDialog() {
      this.$nextTick(() => {
        const marked = topVisibleFrontDialog();
        if (marked) {
          liftFrontDialog(marked);
          return;
        }
        const own = this.$el;
        if (own && own.classList && own.classList.contains('el-dialog__wrapper')) {
          liftFrontDialog(own);
        }
      });
    }
  }
};
