import store from '@/store';
import { HOME_HP, getStaticBaseUrl } from '@/config/setting';

/** 旧系统返回的 ISO 时间 → 可读文本（无效占位日期返回空） */
export function formatDateTime(value) {
  if (value == null || value === '') return '';
  const text = String(value).replace('T', ' ');
  if (text.startsWith('0001-01-01')) return '';
  return text.replace(/\.\d+.*$/, '').slice(0, 19);
}

export function bidLabel(value) {
  if (String(value) === '1') return '是';
  if (String(value) === '0') return '否';
  return '未知';
}

export function openExcelFile(fileName) {
  if (!fileName) return;
  const base = (getStaticBaseUrl() || '').replace(/\/$/, '');
  const url = `${base}/Excel/files/${encodeURIComponent(fileName)}`;
  if (HOME_HP === 'szlh') {
    const link = document.createElement('a');
    link.href = url;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    window.open(url);
  }
}

/**
 * 导出按钮权限（与老系统 export-permission 逻辑对齐）
 * - 非市二：export-* 默认可见
 * - 市二：需要对应 Permission_Url
 * - 开发环境：始终可见
 */
export function hasExportPermission(permissionUrl) {
  if (!permissionUrl) return true;
  const isSzse = String(HOME_HP || '').startsWith('szse');
  if (!isSzse && String(permissionUrl).startsWith('export-')) {
    return true;
  }
  if (process.env.NODE_ENV === 'development') {
    return true;
  }
  const authorities = store?.state?.user?.authorities || [];
  if (authorities.includes(permissionUrl)) return true;
  const list = store?.state?.user?.info?.permission_group || [];
  return list.some((item) =>
    [
      item.Permission_Url,
      item.PERMISSION_URL,
      item.component,
      item.path,
      item.title
    ].some((value) => value === permissionUrl)
  );
}
