import { HOME_HP } from '@/config/setting';

/** 肿瘤库区库存页路径（运维：自动入库/初始化/对码） */
export const STZL_AREA_INVENTORY_PATH = '/Inventory/WarehouseAreaThreeInventory';

/** 汕头相关院区（肿瘤/中心/市二/中医院/澄海/潮汕等） */
const SHANTOU_HOSPITALS = ['stzl', 'stzx', 'stse', 'stzyyy', 'chrmyy', 'csyy', 'szss'];

export function isStzlHospital() {
  return HOME_HP === 'stzl';
}

export function isShantouHospital() {
  return SHANTOU_HOSPITALS.includes(HOME_HP);
}

/** 肿瘤 / 澄海：三级库按业务类型展示入库/计费/退费 */
export function isStzlOrChrmyyHospital() {
  return HOME_HP === 'stzl' || HOME_HP === 'chrmyy';
}
