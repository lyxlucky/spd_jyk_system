<template>
  <div class="ele-body spd-page ks-inventory-basic-data-page">
    <el-card shadow="never" class="ks-inventory-basic-data-card">
      <!-- 搜索表单 -->
      <user-search
        @search="reload"
        @openEdit2="openEdit2"
        @exportData="exportData"
      />
      <!-- 数据表格 -->
      <div class="spd-panel spd-table-panel">
        <div class="spd-panel__head">科室入库品种列表</div>
        <div class="spd-table-panel__wrap">
          <ele-pro-table
            ref="table"
            class="data-table"
            size="mini"
            border
            stripe
            :toolkit="['columns']"
            :header-overflow-hidden="false"
            :height="tableHeight"
            :pageSize="pageSize"
            @current-change="onCurrentChange"
            :pageSizes="pageSizes"
            :columns="columns"
            :datasource="datasource"
            :selection.sync="selection"
            cache-key="KSInventoryBasicDataTableV2"
          >
        <!-- 表头工具栏 -->
        <!-- <template v-slot:toolbar>
          <el-button size="small" type="primary" icon="el-icon-plus" class="ele-btn-icon" @click="openEdit()">
            新建
          </el-button>
          <el-button size="small" type="danger" icon="el-icon-delete" class="ele-btn-icon" @click="removeBatch">
            删除
          </el-button>
          <el-button size="small" icon="el-icon-upload2" class="ele-btn-icon" @click="openImport">
            导入
          </el-button>
        </template> -->
        <!-- 操作列 -->

        <template v-slot:Varietie_Pic="{ row }">
          <div class="variety-attachments">
            <template v-for="{ field, label } in varietyAttachments">
              <a
                v-if="row[field] && isPdf(row[field])"
                :key="field"
                :href="attachmentUrl(row[field])"
                :title="label"
                :aria-label="label + ' PDF'"
                class="el-link el-link--primary"
                target="_blank"
                rel="noopener noreferrer"
                @click.stop
              >PDF</a>
              <img
                v-else-if="row[field]"
                :key="field"
                class="variety-thumbnail"
                :src="attachmentUrl(row[field])"
                :alt="label"
                @click.stop="showImage(row[field])"
              />
            </template>
          </div>
        </template>

        <template v-slot:quali="{ row }">
          <el-link
            type="primary"
            :underline="false"
            icon="el-icon-document"
            @click.stop="openQuali(row)"
          >
            查看
          </el-link>
        </template>

        <template v-slot:action="{ row }">
          <el-link
            type="primary"
            :underline="false"
            icon="el-icon-edit"
            @click="openEdit(row)"
          >
            修改
          </el-link>
          <!-- <el-button type="primary" size="mini" @click="openEdit2(row)">修改上下限</el-button> -->
          <!-- <el-popconfirm class="ele-action" title="确定要删除此用户吗？" @confirm="remove(row)">
            <template v-slot:reference>
              <el-link type="danger" :underline="false" icon="el-icon-delete">
                删除
              </el-link>
            </template>
          </el-popconfirm> -->
        </template>
          </ele-pro-table>
        </div>
      </div>
    </el-card>
    <!-- 编辑弹窗 -->
    <user-edit :visible.sync="showEdit" :data="current" @done="reload" />
    <user-edit2 :visible.sync="showEdit2" :data="current2" @done="reload" />
    <!-- 所有资质文件弹窗 -->
    <variety-quali-dialog :visible.sync="showQuali" :row="currentQuali" />
    <!-- 导入弹窗 -->
    <!-- <user-import :visible.sync="showImport" @done="reload" /> -->
  </div>
</template>

<script>
  import { BACK_BASE_URL } from '@/config/setting';
  import { reloadPageTab, finishPageTab } from '@/utils/page-tab-util';
  import { utils, writeFile } from 'xlsx';
  import UserSearch from './components/user-search.vue';
  import UserEdit from './components/user-edit.vue';
  import userEdit2 from './components/user-edit2.vue';
  import VarietyQualiDialog from './components/variety-quali-dialog.vue';
  import {
    pageUsers,
    removeUser,
    removeUsers,
    updateUserStatus,
    updateUserPassword
  } from '@/api/system/user';
  import {
    getDeptAuthVarNew,
    UpDownKsQuery
  } from '@/api/KSInventory/KSInventoryBasicData';
  export default {
    name: 'SystemUser',
    components: {
      UserSearch,
      UserEdit,
      userEdit2,
      VarietyQualiDialog
      // UserImport
    },
    data() {
      return {
        varietyAttachments: [
          { field: 'PIC_URL_1', label: '品种注册证' },
          { field: 'PIC_URL_2', label: '品种说明书' },
          { field: 'PIC_URL_3', label: '品种包装' }
        ],
        // 表格列配置
        columns: [
          {
            columnKey: 'selection',
            type: 'selection',
            width: 45,
            align: 'center',
            fixed: 'left'
          },
          {
            columnKey: 'index',
            type: 'index',
            width: 45,
            align: 'right',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'Varietie_Pic',
            slot: 'Varietie_Pic',
            label: '品种图片',
            align: 'center',
            minWidth: 120
          },
          {
            columnKey: 'quali',
            label: '所有资质文件',
            width: 120,
            align: 'center',
            resizable: false,
            slot: 'quali'
          },
          // {
          //   label: '上限 / 下限',
          //   sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 150,
          //   formatter(row, column, cellValue){
          //     return row.up + ' / ' + row.down;
          //   }
          // },
          {
            prop: 'Varietie_Code_New',
            label: '品种编码',
            sortable: 'custom',
            showOverflowTooltip: true,
            width: 132
          },
          {
            prop: 'CHARGING_CODE',
            label: '计费编码',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 120
          },
          // {
          //   prop: 'Varietie_Code',
          //   label: '品种id',
          //   sortable: 'custom',
          //   align: 'center',
          //   showOverflowTooltip: true,
          //   minWidth: 150,
          //   show: false
          // },
          {
            prop: 'Varietie_Name',
            label: '品种名称',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            prop: 'COMMON_NAME',
            label: '常用名',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 140
          },
          {
            prop: 'Specification_Or_Type',
            label: '规格/型号',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 200
          },
          {
            prop: 'MIDDLE_PACKAGE_COUNT',
            label: '中包装数量',
            align: 'right',
            showOverflowTooltip: true,
            minWidth: 110
          },
          {
            prop: 'PAG_TYPE',
            label: '包装规格',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            prop: 'SCOPE_APPLICATION',
            label: '适用范围',
            showOverflowTooltip: true,
            minWidth: 160
          },
          {
            prop: 'PRO_MEDICAL_CONSUMABLE_GRADE',
            label: '级别',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 100
          },
          {
            prop: 'HIGH_OR_LOW_CLASS',
            label: '属性',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 80,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == '0') return '低值';
              if (cellValue == '1') return '高值';
              if (cellValue == '2') return '试剂';
              return cellValue || '';
            }
          },
          {
            prop: 'Manufacturing_Ent_Name',
            label: '生产企业名称',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 180
          },
          {
            prop: 'APPROVAL_NUMBER',
            label: '注册证号',
            sortable: 'custom',
            showOverflowTooltip: true,
            minWidth: 180
          },
          {
            prop: 'Unit',
            label: '单位',
            align: 'center',
            sortable: 'custom',
            showOverflowTooltip: true,
            width: 76
          },
          {
            prop: 'Price',
            label: '中标价',
            align: 'right',
            sortable: 'custom',
            width: 100,
            formatter: (_row, _column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'SOURCE_FROM',
            label: '来源',
            align: 'center',
            sortable: 'custom',
            width: 100,
            showOverflowTooltip: true
          },
          {
            prop: 'CLASS_NUM',
            label: '品种类别',
            width: 120,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == 5) {
                cellValue = '有毒物品';
              } else if (cellValue == 4) {
                cellValue = '质控品';
              } else if (cellValue == 3) {
                cellValue = '校准品';
              } else if (cellValue == 2) {
                cellValue = '耗材';
              } else if (cellValue == 1) {
                cellValue = '试剂';
              } else if (cellValue == 21) {
                cellValue = '手工项目试剂';
              } else {
                cellValue = '未定义';
              }
              return cellValue;
            }
          },
          // {
          //   prop: 'CONVERSION_RATIO',
          //   label: '换算比(试剂)',
          //   width: 100,
          //   align: 'center',
          //   showOverflowTooltip: true
          // },
          // {
          //   prop: 'DEVICE_REMARK',
          //   label: '仪器设备',
          //   width: 100,
          //   align: 'center',
          //   showOverflowTooltip: true
          // },
          {
            prop: 'JYK_ZHB',
            label: '理论人次',
            width: 100,
            align: 'right',
            showOverflowTooltip: true
          },
          {
            prop: 'JYK_YQM',
            label: '仪器设备',
            width: 100,
            showOverflowTooltip: true
          },
          {
            columnKey: 'action',
            label: '操作',
            width: 100,
            align: 'center',
            resizable: false,
            slot: 'action',
            showOverflowTooltip: true,
            className: 'action-col',
            fixed: 'right'
          }
        ],
        tableHeight: 'calc(100vh - 330px)',
        pageSize: 20,
        pageSizes: [10, 20, 50, 100, 9999999],
        pagerCount: 5,
        // 表格选中数据
        selection: [],
        // 当前编辑数据
        current: null,
        current2: null,
        // 是否显示编辑弹窗
        showEdit: false,
        showEdit2: false,
        // 是否显示所有资质文件弹窗
        showQuali: false,
        currentQuali: null,
        // 是否显示导入弹窗
        showImport: false,
        // datasource: [],
        data: [],
        isDeptTwoAuth: null,
        currentpage: 1
      };
    },
    methods: {
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        this.currentpage = page;
        where.Dept_One_Code = this.$store.state.user.info.DeptNow.Dept_Two_Code;
        let data = getDeptAuthVarNew({ page, limit, where, order }).then(
          (res) => {
            var tData = {
              count: res.total,
              list: res.result
            };
            return tData;
          }
        );
        return data;
      },
      isPdf(path) {
        return /\.pdf$/i.test(path.split(/[?#]/, 1)[0]);
      },
      attachmentUrl(path) {
        if (/^https?:\/\//i.test(path)) return path;
        const base = (BACK_BASE_URL || '').replace(/\/$/, '');
        return `${base}/Upload/ProPic/${path}`;
      },
      showImage(src) {
        this.$viewerApi({
          images: [this.attachmentUrl(src)]
        });
      },
      /* 刷新表格 */
      reload(where) {
        // this.isDeptTwoAuth = where.isDeptTwoAuth;
        this.$refs.table.reload({ page: this.currentpage, where: where });
      },
      onCurrentChange(data) {
        this.current = data;
      },
      /* 打开编辑弹窗 */
      openEdit(row) {
        this.current = row;
        this.showEdit = true;
      },
      /* 打开所有资质文件弹窗 */
      openQuali(row) {
        this.currentQuali = row;
        this.showQuali = true;
      },
      // openEdit2(row) {
      //   this.current2 = row;
      //   this.showEdit2 = true;
      // },
      openEdit2() {
        if (this.selection.length == 0) {
          this.$message.error('请至少选择一条数据');
          return;
        }
        this.showEdit2 = true;
        this.$bus.$emit(`${this.$route.path}/handleUpdate`, this.selection);
      },
      /* 打开导入弹窗 */
      openImport() {
        this.showImport = true;
      },
      /* 删除 */
      remove(row) {
        const loading = this.$loading({ lock: true });
        removeUser(row.userId)
          .then((msg) => {
            loading.close();
            this.$message.success(msg);
            this.reload();
          })
          .catch((e) => {
            loading.close();
            this.$message.error(e.message);
          });
      },
      /* 批量删除 */
      removeBatch() {
        if (!this.selection.length) {
          this.$message.error('请至少选择一条数据');
          return;
        }
        this.$confirm('确定要删除选中的用户吗?', '提示', {
          type: 'warning'
        })
          .then(() => {
            const loading = this.$loading({ lock: true });
            removeUsers(this.selection.map((d) => d.userId))
              .then((msg) => {
                loading.close();
                this.$message.success(msg);
                this.reload();
              })
              .catch((e) => {
                loading.close();
                this.$message.error(e.message);
              });
          })
          .catch(() => {});
      },
      /* 重置用户密码 */
      resetPsw(row) {
        this.$confirm('确定要重置此用户的密码为"123456"吗?', '提示', {
          type: 'warning'
        })
          .then(() => {
            const loading = this.$loading({ lock: true });
            updateUserPassword(row.userId)
              .then((msg) => {
                loading.close();
                this.$message.success(msg);
              })
              .catch((e) => {
                loading.close();
                this.$message.error(e.message);
              });
          })
          .catch(() => {});
      },
      /* 更改状态 */
      editStatus(row) {
        const loading = this.$loading({ lock: true });
        updateUserStatus(row.userId, row.status)
          .then((msg) => {
            loading.close();
            this.$message.success(msg);
          })
          .catch((e) => {
            loading.close();
            row.status = !row.status ? 1 : 0;
            this.$message.error(e.message);
          });
      },
      exportData(data) {
        const loading = this.$messageLoading('正在导出数据...');
        this.$refs.table.doRequest(({ where, order }) => {
          where = data;
          where.Dept_One_Code =
            this.$store.state.user.info.DeptNow.Dept_Two_Code;
          getDeptAuthVarNew({
            page: 1,
            limit: 999999,
            where: where,
            order: order
          })
            .then((res) => {
              loading.close();
              const array = [
                [
                  '品种编码',
                  '品种id',
                  '品种名称',
                  '常用名',
                  '规格/型号',
                  '中包装数量',
                  '包装规格',
                  '适用范围',
                  '级别',
                  '属性',
                  '生产企业名称',
                  '注册证号',
                  '单位',
                  '中标价',
                  '品种类别',
                  '换算比(试剂)',
                  '仪器备注'
                ]
              ];
              res.result.forEach((d) => {
                array.push([
                  d.Varietie_Code_New,
                  d.Varietie_Code,
                  d.Varietie_Name,
                  d.COMMON_NAME,
                  d.Specification_Or_Type,
                  d.MIDDLE_PACKAGE_COUNT,
                  d.PAG_TYPE,
                  d.SCOPE_APPLICATION,
                  d.PRO_MEDICAL_CONSUMABLE_GRADE,
                  d.HIGH_OR_LOW_CLASS == '0'
                    ? '低值'
                    : d.HIGH_OR_LOW_CLASS == '1'
                      ? '高值'
                      : d.HIGH_OR_LOW_CLASS == '2'
                        ? '试剂'
                        : d.HIGH_OR_LOW_CLASS || '',
                  d.Manufacturing_Ent_Name,
                  d.APPROVAL_NUMBER,
                  d.UNIT,
                  d.Price,
                  d.CLASS_NUM,
                  d.CONVERSION_RATIO,
                  d.DEVICE_REMARK
                  // this.$util.toDateString(d.createTime)
                ]);
              });
              writeFile(
                {
                  SheetNames: ['Sheet1'],
                  Sheets: {
                    Sheet1: utils.aoa_to_sheet(array)
                  }
                },
                '科室入库品种.xlsx'
              );
              this.$message.success('导出成功');
            })
            .catch((e) => {
              loading.close();
              this.$message.error(e.message);
            });
        });
      }
    },
    watch: {
      isDeptTwoAuth() {
        var length = this.columns.length;
        if (this.isDeptTwoAuth == 1) {
          if (this.columns[length - 1].prop == 'DEVICE_REMARK') {
            this.columns.push({
              prop: 'Coefficient',
              label: '系数',
              width: 80,
              align: 'center',
              showOverflowTooltip: true
            });
            this.columns.push({
              prop: 'up',
              label: '上限',
              width: 80,
              align: 'right',
              showOverflowTooltip: true
            });
            this.columns.push({
              prop: 'down',
              label: '下限',
              width: 80,
              align: 'right',
              showOverflowTooltip: true
            });
          }
        } else {
          this.columns = this.columns.slice(1, 14);
        }
      }
    },
    created() {
      localStorage.setItem('KSInventoryBasicDataTableSize', JSON.stringify('mini'));
      // this.getdatasource();
      // console.log(this.$store.state.user.info)
    },
    beforeDestroy() {
      this.$bus.$off(`${this.$route.path}/handleUpdate`);
    },
    mounted() {
      console.log(1);
      this.$bus.$on('handleCommand', (data) => {
        this.reload();
      });
    },
    destroyed() {
      this.$bus.$off('handleCommand');
    }
  };
</script>

<style scoped>
.variety-attachments {
  display: flex;
  align-items: center;
  gap: 4px;
}

.variety-thumbnail {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.ks-inventory-basic-data-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ks-inventory-basic-data-page >>> .el-table th .cell {
  white-space: nowrap;
}

.ks-inventory-basic-data-page >>> .action-col .cell {
  line-height: 23px;
  padding-top: 0;
  padding-bottom: 0;
}
</style>
