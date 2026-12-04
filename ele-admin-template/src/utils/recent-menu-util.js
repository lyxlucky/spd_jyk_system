/**
 * 最近使用菜单（已停用，调用处已注释）。
 * 按用户隔离，存 localStorage。
 */
import { HOME_PATH, LAYOUT_PATH, REDIRECT_PATH, WHITE_LIST } from '@/config/setting';
import { resolveMenuIcon } from '@/utils/menu-icon';
import {
  MENU_ICON_MAP,
  MENU_ICON_RULES,
  ICON_POOLS,
  DEFAULT_SUB_MENU_ICON
} from '@/config/menu-icons';

export const RECENT_MENU_STORE_NAME = 'spd-recent-menus';
export const RECENT_MENU_MAX = 10;
/** 最近使用子项的跳转前缀：避免与真实菜单 path 重复导致激活态落在「最近使用」 */
export const RECENT_MENU_GO_PREFIX = '/__recent_go__';

/** 最近使用记录与侧栏/主页共用同一套图标解析规则 */
const RECENT_ICON_CONFIG = {
  map: MENU_ICON_MAP,
  rules: MENU_ICON_RULES,
  pools: ICON_POOLS,
  topIcon: DEFAULT_SUB_MENU_ICON,
  subIcon: DEFAULT_SUB_MENU_ICON
};
/** 与 layout / 首页同步用的事件名 */
export const RECENT_MENUS_CHANGED = 'recent-menus-changed';

const EXCLUDE_PATHS = new Set([
  LAYOUT_PATH,
  HOME_PATH,
  REDIRECT_PATH,
  '/login',
  '/forget',
  '/404',
  '/403',
  '/__recent_menus__',
  RECENT_MENU_GO_PREFIX
]);

/**
 * 真实菜单树中，按 path 找所属一级目录（不含「最近使用」）
 */
export function findRootMenuByPath(path, menus) {
  if (!path || !menus?.length) {
    return null;
  }
  for (const item of menus) {
    if (item.path === path) {
      return item;
    }
    if (item.children?.length && findMenuByPath(path, item.children)) {
      return item;
    }
  }
  return null;
}

/** 最近使用菜单项的唯一跳转 path（再由路由 redirect 到真实页面） */
export function toRecentGoPath(realPath) {
  if (!realPath) {
    return '';
  }
  const normalized = realPath.startsWith('/') ? realPath : `/${realPath}`;
  return `${RECENT_MENU_GO_PREFIX}${normalized}`;
}

function getUserKey(userInfo) {
  const id =
    userInfo?.ID ||
    userInfo?.Id ||
    userInfo?.id ||
    userInfo?.UserName ||
    userInfo?.userName ||
    userInfo?.username ||
    userInfo?.User_Code ||
    userInfo?.user_code ||
    userInfo?.UserCode ||
    userInfo?.LoginName ||
    userInfo?.loginName ||
    'anonymous';
  return String(id);
}

function readAll() {
  try {
    const raw = localStorage.getItem(RECENT_MENU_STORE_NAME);
    if (!raw) {
      return {};
    }
    const data = JSON.parse(raw);
    return typeof data === 'object' && data !== null ? data : {};
  } catch (e) {
    return {};
  }
}

function writeAll(data) {
  localStorage.setItem(RECENT_MENU_STORE_NAME, JSON.stringify(data));
}

/** 侧栏当前目录，和最近使用一样不能带到下一个账号 */
const ACTIVE_MENU_GROUP_KEY = 'SPD_ACTIVE_MENU_GROUP';

/**
 * 退出、打开登录页时清掉上一账号的菜单缓存。
 * 整份删除：取账号字段对不上时所有人会写进同一份，只删当前 key 清不干净。
 */
export function clearRecentMenus() {
  try {
    localStorage.removeItem(RECENT_MENU_STORE_NAME);
  } catch (e) {
    /* 存不下就忽略 */
  }
  try {
    sessionStorage.removeItem(ACTIVE_MENU_GROUP_KEY);
  } catch (e) {
    /* 存不下就忽略 */
  }
}

function saveUserList(userInfo, list) {
  const all = readAll();
  all[getUserKey(userInfo)] = list;
  writeAll(all);
  return list;
}

/**
 * 从菜单树中按 path 查找菜单项
 */
export function findMenuByPath(path, menus) {
  if (!path || !menus?.length) {
    return null;
  }
  for (const item of menus) {
    if (item.path === path) {
      return item;
    }
    const child = findMenuByPath(path, item.children);
    if (child) {
      return child;
    }
  }
  return null;
}

/**
 * 展平叶子菜单（可选添加）
 */
export function flattenLeafMenus(menus, result = []) {
  if (!menus?.length) {
    return result;
  }
  menus.forEach((item) => {
    if (EXCLUDE_PATHS.has(item.path) || item.path?.startsWith('/__')) {
      return;
    }
    if (item.children?.length) {
      flattenLeafMenus(item.children, result);
      return;
    }
    const title = item.meta?.title || item.title;
    if (!title || !item.path) {
      return;
    }
    result.push({
      path: item.path,
      title,
      icon: item.meta?.icon || item.icon || ''
    });
  });
  return result;
}

/**
 * 读取当前用户最近使用菜单
 */
export function getRecentMenus(userInfo) {
  const all = readAll();
  const list = all[getUserKey(userInfo)];
  if (!Array.isArray(list)) {
    return [];
  }
  // localStorage 里可能存着补齐图标之前的历史记录，读出时统一兜底；
  // 历史上限调整后旧数据可能超量，读取时也截断，保证「最多 10 个」立即生效
  return list.slice(0, RECENT_MENU_MAX).map((item) => ({
    ...item,
    icon: resolveMenuIcon(item.icon, {
      title: item.title || '',
      path: item.path || '',
      level: 1,
      config: RECENT_ICON_CONFIG
    }).icon
  }));
}

/**
 * 手动添加菜单到最近使用
 * @returns {{ list: Array, ok: boolean, message?: string }}
 */
export function addRecentMenu(item, userInfo) {
  if (!item?.path || !item?.title) {
    return { list: getRecentMenus(userInfo), ok: false, message: '菜单无效' };
  }
  if (EXCLUDE_PATHS.has(item.path)) {
    return {
      list: getRecentMenus(userInfo),
      ok: false,
      message: '该菜单不可添加'
    };
  }
  const prev = getRecentMenus(userInfo);
  if (prev.some((m) => m.path === item.path)) {
    return { list: prev, ok: false, message: '已在最近使用中' };
  }
  if (prev.length >= RECENT_MENU_MAX) {
    return {
      list: prev,
      ok: false,
      message: `最多保留 ${RECENT_MENU_MAX} 个，请先移除再添加`
    };
  }
  const next = [
    {
      path: item.path,
      title: item.title,
      icon: item.icon || '',
      time: Date.now(),
      pinned: true
    },
    ...prev
  ];
  return { list: saveUserList(userInfo, next), ok: true };
}

/**
 * 从最近使用中移除
 */
export function removeRecentMenu(path, userInfo) {
  const prev = getRecentMenus(userInfo);
  if (!path) {
    return prev;
  }
  const next = prev.filter((m) => m.path !== path);
  return saveUserList(userInfo, next);
}

/**
 * 访问页面时自动记录（已存在则提到最前；手动添加的 pinned 仍保留）
 * @returns {Array}
 */
export function pushRecentMenu(route, userInfo, menus) {
  if (!route?.path) {
    return getRecentMenus(userInfo);
  }
  const path = route.path;
  if (
    EXCLUDE_PATHS.has(path) ||
    WHITE_LIST.includes(path) ||
    path.includes(REDIRECT_PATH) ||
    path.startsWith(RECENT_MENU_GO_PREFIX)
  ) {
    return getRecentMenus(userInfo);
  }
  const matched = findMenuByPath(path, menus);
  const title =
    route.meta?.title || matched?.meta?.title || matched?.title || '';
  if (!title || matched?.children?.length) {
    return getRecentMenus(userInfo);
  }
  const icon = route.meta?.icon || matched?.meta?.icon || matched?.icon || '';
  const prev = getRecentMenus(userInfo);
  const existed = prev.find((m) => m.path === path);
  const item = {
    path,
    title,
    icon,
    time: Date.now(),
    pinned: !!existed?.pinned
  };
  const next = [item, ...prev.filter((m) => m.path !== path)].slice(
    0,
    RECENT_MENU_MAX
  );
  return saveUserList(userInfo, next);
}

/**
 * 组装「最近使用」虚拟菜单组（挂在菜单树末尾）。
 * 子项 path 使用 RECENT_MENU_GO_PREFIX，避免与真实业务 path 重复；
 * 否则 ele-admin / el-menu 激活匹配会落到「最近使用」目录下。
 */
export function buildRecentMenuGroup(recentList) {
  if (!recentList?.length) {
    return null;
  }
  return {
    path: '/__recent_menus__',
    meta: {
      title: '最近使用',
      icon: 'el-icon-time',
      hide: false
    },
    children: recentList.map((m) => ({
      path: toRecentGoPath(m.path),
      meta: {
        title: m.title,
        icon: m.icon || 'el-icon-document',
        // 真实业务 path，仅作标记；路由跳转靠 /__recent_go__ 前缀 redirect
        realPath: m.path
      }
    }))
  };
}
