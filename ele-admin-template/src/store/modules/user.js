/**
 * 登录状态管理
 */
import { formatMenus, toTreeData, formatTreeData, deepClone } from 'ele-admin';
import { USER_MENUS, BLACK_LIST_ROUTERS } from '@/config/setting';
import { getUserInfo, getConfig } from '@/api/layout';
import { isMenuRoutePermission } from '@/utils/permissionType';
import { ensureMenuIcons, normalizePermissionIcons } from '@/utils/menu-icon';
import {
  MENU_ICON_MAP,
  MENU_ICON_RULES,
  ICON_POOLS,
  DEFAULT_TOP_MENU_ICON,
  DEFAULT_SUB_MENU_ICON
} from '@/config/menu-icons';

function menuSortNumber(item) {
  const raw = item && item.SORT != null ? String(item.SORT).trim() : '';
  if (!/^\d+$/.test(raw)) {
    return Number.MAX_SAFE_INTEGER;
  }
  return parseInt(raw, 10);
}

function sortPermissionMenus(list) {
  const source = Array.isArray(list) ? list : [];
  const menus = [];
  const rest = [];
  source.forEach((item, index) => {
    if (isMenuRoutePermission(item)) {
      menus.push({ item, index });
    } else {
      rest.push(item);
    }
  });
  const isTop = (item) =>
    item.PID == null || item.PID === '' || item.PID === '0';
  const parents = menus.filter(({ item }) => isTop(item));
  const childrenByPid = {};
  menus.forEach((entry) => {
    if (isTop(entry.item)) {
      return;
    }
    const key = String(entry.item.PID);
    if (!childrenByPid[key]) {
      childrenByPid[key] = [];
    }
    childrenByPid[key].push(entry);
  });
  const bySort = (a, b) => {
    const diff = menuSortNumber(a.item) - menuSortNumber(b.item);
    if (diff !== 0) {
      return diff;
    }
    return a.index - b.index;
  };
  Object.keys(childrenByPid).forEach((key) => {
    childrenByPid[key].sort(bySort);
  });
  const used = new Set();
  const sorted = [];
  parents.forEach(({ item }) => {
    sorted.push(item);
    const kids = childrenByPid[String(item.ID)] || [];
    kids.forEach((entry) => sorted.push(entry.item));
    used.add(String(item.ID));
  });
  Object.keys(childrenByPid).forEach((key) => {
    if (used.has(key)) {
      return;
    }
    childrenByPid[key].forEach((entry) => sorted.push(entry.item));
  });
  return sorted.concat(rest);
}

/**
 * 将 PRIMARY_ROUT / PERMISSION 扁平菜单转为可建树结构（menuKey / parentKey 全局唯一）
 */
function normalizeMenuForTree(list) {
  return list.map((item) => {
    if (item.menuKey) {
      return {
        ...item,
        menuKey: item.menuKey,
        parentKey: item.parentKey ?? null
      };
    }
    const isPrimaryRoute = item.PID == null || item.PID === '';
    return {
      ...item,
      menuKey: isPrimaryRoute ? `R_${item.ID}` : `P_${item.ID}`,
      parentKey: isPrimaryRoute ? null : `R_${item.PID}`
    };
  });
}

export default {
  namespaced: true,
  state: {
    // 院区
    storage: null,
    // 当前登录用户信息
    info: null,
    // 当前登录用户的菜单
    menus: null,
    // 当前登录用户的权限
    authorities: [],
    // 当前登录用户的角色
    roles: [],
    // 登录账号密码
    loginInfo: [],
    //接口返参是否加密
    isEncrypt: false,
    // 加密参数
    encrypted: {
      // 密钥
      KEY: "19941120240000001994112024000000",
      // 偏移量
      IV: "1994112024000000"
      // IV: "2019062500000000"
    },
    deptPlanNewMainId: "",
    DeptDeclarAndApprovalMainId: ""

  },
  mutations: {
    // 设置登录用户的信息
    setUserInfo(state, info) {
      state.info = deepClone(info)
    },
    setStorage(state, storage) {
      state.storage = storage;
    },
    // 设置登录用户的菜单
    setMenus(state, menus) {
      state.menus = menus;
    },
    // 设置登录用户的权限
    setAuthorities(state, authorities) {
      state.authorities = authorities;
    },
    // 设置登录用户的角色
    setRoles(state, roles) {
      state.roles = roles;
    },
    // 设置登录账号密码
    setLoginInfo(state, loginInfo) {
      state.loginInfo = loginInfo;
    },

    // 设置科室计划申报下表单ID参数
    setDeptPlanNewMainId(state, deptPlanNewMainId) {
      state.deptPlanNewMainId = deptPlanNewMainId;
    },

    setDeptNowInfoName(state, info) {
      state.info.DeptNow.Dept_Two_Name = info;
    },

    setDeptNowInfoCode(state, info) {
      state.info.DeptNow.Dept_Two_Code = info;
    },
    setViewAllDeptPlan(state, value) {
      if (state.info) {
        state.info = {
          ...state.info,
          IS_VIEW_ALL_DEPT_PLAN: String(value) === '1' ? '1' : '0'
        };
      }
    },
    // 设置科室申报审批上表格ID
    setDeptDeclarAndApprovalMainId(state, info) {
      state.DeptDeclarAndApprovalMainId = info;
    },
    setIsEncrypt(state, info) {
      state.isEncrypt = info;
    }
  },
  actions: {
    //获取接口反参是否加密
    async fetchIsEncrypt({ commit }) {
      await getConfig("IS_ENCRYPT").then((res) => {
        commit('setIsEncrypt', res?.data?.data == 1)
      })
    },
    /**
     * 请求用户信息、权限、角色、菜单
     */
    async fetchUserInfo({ commit }) {
      var data = this.state.user.loginInfo;
      // data.Token = sessionStorage.getItem('Token') ? sessionStorage.getItem('Token') : "0";
      const result = await getUserInfo(data).catch(() => undefined);
      if (!result) {
        return {};
      }
      result.permission_group = sortPermissionMenus(result.permission_group);
      if (result.userDept?.length) {
        result.DeptNow = result.userDept[0];
      }
      // 数据入口统一补齐图标：主页读 state.info.permission_group、侧栏读格式化后的
      // menus、最近使用读路由，三者同源，此处规范化一次即可全端生效
      const iconConfig = {
        map: MENU_ICON_MAP,
        rules: MENU_ICON_RULES,
        pools: ICON_POOLS,
        topIcon: DEFAULT_TOP_MENU_ICON,
        subIcon: DEFAULT_SUB_MENU_ICON
      };
      const filledIcons = normalizePermissionIcons(
        result.permission_group,
        iconConfig
      );
      if (process.env.NODE_ENV !== 'production' && filledIcons.length) {
        console.warn(
          '[menu-icon] ' + filledIcons.length + ' 个菜单图标由前端补齐，示例：',
          filledIcons.slice(0, 10)
        );
      }
      // 用户信息
      commit('setUserInfo', result);
      // 用户权限（component + path 等，兼容旧系统 Permission_Url 类按钮权限）
      const authoritySet = new Set();
      (result.permission_group || []).forEach((item) => {
        [
          item.component,
          item.path,
          item.title,
          item.Permission_Url,
          item.PERMISSION_URL,
          item.permission_name,
          item.PERMISSION_NAME,
          item.Permission_Name
        ].forEach((v) => {
          if (v) {
            authoritySet.add(v);
          }
        });
      });
      commit('setAuthorities', [...authoritySet]);

      // 用户角色
      // const roles = result.Group_Name?.map((d) => d.Group_ID) ?? [];
      const roles = result.Group_Name;
      commit('setRoles', roles);
      // 用户菜单：TYPE=1 为按钮权限，不注入路由；其余过滤黑名单后转树
      const childrens = normalizeMenuForTree(
        result.permission_group.filter((d) => {
          if (!isMenuRoutePermission(d)) {
            return false;
          }
          return !BLACK_LIST_ROUTERS.includes(d.component);
        })
      );

      const { menus, homePath } = formatMenus(
        USER_MENUS ??
        toTreeData({
          data: childrens,
          idField: 'menuKey',
          parentIdField: 'parentKey'
        })
      );
      // 二级防御：覆盖 USER_MENUS 静态菜单等不经过 permission_group 的入口
      ensureMenuIcons(menus, iconConfig);
      commit('setMenus', menus);
      return { menus, homePath };
    },
    /**
     * 更新用户信息
     */
    setInfo({ commit }, value) {
      commit('setUserInfo', value);
    },
    /**
     * 更新菜单数据
     */
    setMenus({ commit }, value) {
      commit('setMenus', value);
    },
    /**
     * 更新菜单的badge
     */
    setMenuBadge({ commit, state }, { path, value, color }) {
      const menus = formatTreeData(state.menus, (m) => {
        if (path === m.path) {
          return {
            ...m,
            meta: {
              ...m.meta,
              badge: value,
              badgeColor: color
            }
          };
        }
        return m;
      });
      commit('setMenus', menus);
    }
  }
};
