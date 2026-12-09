<template>
  <ele-modal
    class="ks-dept-plan-front-dialog"
    top="10vh"
    :destroy-on-close="true"
    width="90%"
    height="80%"
    :visible="visible"
    :append-to-body="true"
    :close-on-click-modal="false"
    custom-class="ele-dialog-form"
    title="授权品种目录"
    @update:visible="updateVisible"
    @opened="liftFrontDialog"
  >
    <div class="">
      <el-card shadow="never">
        <!-- 搜索表单 -->
        <user-search @addKSKS="addKSKSDepartmentalPlanData" @search="reload" />
        <!-- 数据表格 -->
        <ele-pro-table
          ref="table"
          height="500px"
          :row-key="(row) => row.VarID"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          @selection-change="onSelectionChange"
          cache-key="DepaStorageQuery"
        >
          <!-- 操作列 -->
          <template v-slot:APPLY_QTY="{ row }">
            <!-- <el-form-item label="">
              <el-input size="mini" v-model="row.APPLY_QTY"></el-input>
            </el-form-item> -->
            <el-input size="mini" v-model="row.APPLY_QTY"></el-input>
          </template>

          <template v-slot:STOCK_QTY="{ row }">
            <el-tag v-if="row.STOCK_QTY == 0" type="danger">{{
              row.STOCK_QTY
            }}</el-tag>
            <el-tag v-else type="success">{{ row.STOCK_QTY }}</el-tag>
          </template>

          <template v-slot:IMAGE_BUTTON="{ row }">
            <el-button type="primary" size="mini" @click="openImageDialog(row)"
              >图片</el-button
            >
          </template>
        </ele-pro-table>
      </el-card>
      <!-- <div class="ele-footer" style="display: flex;justify-content: center;">
        <el-button size="small" type="primary" icon="el-icon-plus" class="ele-btn-icon" @click="addKSKSDepartmentalPlanData()">
          确定添加
        </el-button>
      </div> -->

      <!-- 编辑弹窗 -->
      <user-edit :visible.sync="showEdit" :data="current" @done="reload" />
      <!-- 导入弹窗 -->
      <!-- <user-import :visible.sync="showImport" @done="reload" /> -->

      <!-- 图片对话框 -->
      <el-dialog
        class="ks-dept-plan-front-dialog"
        title="图片查看"
        :visible.sync="imageDialogVisible"
        top="1vh"
        width="90%"
        :append-to-body="true"
        :before-close="closeImageDialog"
        @opened="liftFrontDialog"
      >
        <ImageViewComponent
          v-if="imageDialogVisible"
          :row-data="currentImageRow"
        />
        <span slot="footer" class="dialog-footer">
          <el-button @click="closeImageDialog">关 闭</el-button>
        </span>
      </el-dialog>

      <KeeptListErrorDialog
        :visible.sync="errorDialogVisible"
        :message="errorDialogMessage"
      />
    </div>
  </ele-modal>
</template>

<script>
  import { utils, writeFile } from 'xlsx';
  import UserSearch from './components/user-search.vue';
  import UserEdit from './components/user-edit.vue';
  import ImageViewComponent from '../KSDepartmentalPlan/components/ImageViewComponent.vue';
  import { HOME_HP } from '@/config/setting';
  import { GetDeptInStockDetail } from '@/api/KSInventory/DepaStorageQuery';
  import {
    SerachPlanList,
    KeeptListDeta
  } from '@/api/KSInventory/IntroduceUserDefinedTemp';
  import KeeptListErrorDialog from '../KSDepartmentalPlan/components/KeeptListErrorDialog.vue';
  import liftFrontDialog from '@/views/KSInventory/KSDepartmentalPlan/liftFrontDialog';
  export default {
    name: 'IntroduceUserDefinedTemp',
    mixins: [liftFrontDialog],
    props: {
      // 弹窗是否打开
      visible: Boolean,
      // 修改回显的数据
      data: Object,
      IntroduceUserDefinedTempSearch: Object
    },
    components: {
      UserSearch,
      UserEdit,
      ImageViewComponent,
      KeeptListErrorDialog
      // UserImport
    },
    data() {
      return {
        // 表格列配置
        columns: [
          {
            columnKey: 'selection',
            type: 'selection',
            width: 45,
            align: 'center',
            fixed: 'left',
            reserveSelection: true
          },
          {
            label: '序',
            columnKey: 'index',
            type: 'index',
            width: 45,
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
          },
          {
            prop: 'IMAGE_BUTTON',
            slot: 'IMAGE_BUTTON',
            label: '图片',
            align: 'center',
            width: 80
          },
          {
            prop: 'VAR_REMARK',
            label: '品种备注',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == null) {
                cellValue = '无';
              }
              return cellValue;
            }
          },
          // {
          //   columnKey: 'action',
          //   label: '操作',
          //   width: 220,
          //   align: 'center',
          //   resizable: false,
          //   slot: 'action',
          //   showOverflowTooltip: true
          // },
          {
            prop: 'STOCK_QTY',
            slot: 'STOCK_QTY',
            align: 'center',
            label: '中心库剩余库存',
            minWidth: 120,
          },
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '材料编码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            prop: 'IS_CHARGE',
            label: '是否收费',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == null) {
                cellValue = '未定义';
              }
              return cellValue == 1 ? "是" : "否";
            }
          },
          {
            prop: 'CHARGING_CODE',
            label: '计费编码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            prop: 'DEPT_ZDY_VARIETIE_CODE',
            label: '自定义编码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == null) {
                cellValue = '未定义';
              }
              return cellValue;
            }
          },
          {
            prop: 'VARIETIE_NAME',
            label: '品种全称',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            prop: 'USED_NAME',
            label: '常用名',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '型号/规格',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 180
          },
          {
            prop: 'UNIT',
            label: '单位',
            align: 'center',
            sortable: 'custom',
            showOverflowTooltip: true,
            width: 76
          },
          {
            prop: 'BIG_BOX_COUNT',
            label: '大包装数量',
            width: 100,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'MIDDLE_PACKAGE_COUNT',
            label: '中包装数量',
            width: 100,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'PAG_TYPE',
            label: '包装规格',
            width: 150,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'Supply_Price',
            label: '结算价',
            width: 100,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业名称',
            width: 220,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'SUPPLIER_NAME',
            label: '合同供应商',
            width: 220,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'StockQty',
            label: '散货库存',
            width: 100,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'DEPT_TWO_QTY',
            label: '科室库存',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            prop: 'ZB',
            label: '是否中标',
            width: 220,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              if (cellValue == 0) {
                return '否';
              } else if (cellValue == 1) {
                return '是';
              } else {
                return '未知';
              }
            }
          },
          {
            prop: 'CLASSIFIC_NAME',
            label: '物料分类',
            width: 120,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            slot: 'APPLY_QTY',
            label: '实际申领数量',
            width: 150,
            align: 'center',
            fixed: 'right',
            showOverflowTooltip: true
          },
          {
            prop: 'VARIETIE_CODE',
            label: 'VARIETIE_CODE',
            align: 'center',
            showOverflowTooltip: true,
            show: false
          },
          {
            prop: 'APPLY_TEMPLET_MAIN_ID',
            label: 'APPLY_TEMPLET_MAIN_ID',
            align: 'center',
            showOverflowTooltip: true,
            show: false
          },
          {
            prop: 'Enable',
            label: 'Enable',
            align: 'center',
            showOverflowTooltip: true,
            show: false
          },
          {
            prop: 'PLAN_NUMBER',
            label: '申领单',
            align: 'center',
            showOverflowTooltip: true,
            show: false
          }
        ],
        toolbar: false,
        pageSize: 15,
        pageSizes: [15, 50, 100, 200, 9999999],
        pagerCount: 5,
        // 表格选中数据
        selection: [],
        // 当前编辑数据
        current: null,
        // 是否显示编辑弹窗
        showEdit: false,
        // 是否显示导入弹窗
        showImport: false,
        isUpdate: false,
        // 添加品种数量
        APPLY_QTY: 0,
        // 图片对话框相关
        imageDialogVisible: false,
        currentImageRow: null,
        autoSelectAfterSearch: false,
        accumulatedSelection: {},
        selectedCodeMap: {},
        tableReloading: false,
        errorDialogVisible: false,
        errorDialogMessage: ''
        // datasource: [],
      };
    },
    methods: {
      getRowSelectKey(row) {
        return row && row.VarID != null ? String(row.VarID) : '';
      },
      getRowVarietyCode(row) {
        if (!row) return '';
        const code =
          row.VARIETIE_CODE_NEW ||
          row.varietie_CODE_NEW ||
          row.VarCode ||
          row.varCode ||
          '';
        return String(code).trim();
      },
      getTableInner() {
        return this.$refs.table && this.$refs.table.$refs && this.$refs.table.$refs.table;
      },
      getVisibleRowKeys() {
        const table = this.getTableInner();
        const list = (table && table.data) || [];
        return list.map((row) => this.getRowSelectKey(row)).filter(Boolean);
      },
      rememberSelectedRow(row) {
        const key = this.getRowSelectKey(row);
        if (!key) return;
        this.$set(this.accumulatedSelection, key, row);
        const code = this.getRowVarietyCode(row);
        if (code) {
          this.$set(this.selectedCodeMap, key, code);
        }
      },
      clearAccumulatedSelection() {
        this.accumulatedSelection = {};
        this.selectedCodeMap = {};
        this.selection = [];
        this.autoSelectAfterSearch = false;
        this.tableReloading = false;
        this.$nextTick(() => {
          const table = this.getTableInner();
          if (table && table.clearSelection) {
            table.clearSelection();
          }
        });
      },
      sortSelectionForInsert(rows) {
        const sorted = rows.slice().sort((a, b) => {
          const keyA = this.getRowSelectKey(a);
          const keyB = this.getRowSelectKey(b);
          const codeA = this.selectedCodeMap[keyA] || this.getRowVarietyCode(a);
          const codeB = this.selectedCodeMap[keyB] || this.getRowVarietyCode(b);
          const numA = Number(codeA);
          const numB = Number(codeB);
          if (codeA !== '' && codeB !== '' && !Number.isNaN(numA) && !Number.isNaN(numB)) {
            return numA - numB;
          }
          return String(codeA).localeCompare(String(codeB), 'zh', {
            numeric: true,
            sensitivity: 'base'
          });
        });
        return sorted.reverse();
      },
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        // where.DeptCode = this.$store.state.user.info.DeptNow.Dept_Two_Code;
        where.DeptCode = this.IntroduceUserDefinedTempSearch.PlanDept
          ? this.IntroduceUserDefinedTempSearch.PlanDept
          : this.$store.state.user.info.DeptNow.Dept_Two_Code;
        where.PlanNum = this.IntroduceUserDefinedTempSearch.PlanNum;
        const needAutoSelect = this.autoSelectAfterSearch;
        this.autoSelectAfterSearch = false;
        let data = SerachPlanList({ page, limit, where, order, routePath: this.$route.path }).then((res) => {
          var tData = {
            count: res.total,
            list: res.result
          };
          if (needAutoSelect) {
            this.applySingleResultAutoSelect(res.result, res.total);
          } else if (this.tableReloading) {
            this.tableReloading = false;
          }
          return tData;
        }).catch((err) => {
          this.tableReloading = false;
          return Promise.reject(err);
        });
        return data;
      },
      applySingleResultAutoSelect(list, total) {
        this.$nextTick(() => {
          try {
            const table = this.getTableInner();
            if (!table) return;
            (list || []).forEach((row) => {
              const key = this.getRowSelectKey(row);
              if (key && this.accumulatedSelection[key]) {
                table.toggleRowSelection(row, true);
              }
            });
            if (total === 1 && list && list.length === 1) {
              const row = list[0];
              this.rememberSelectedRow(row);
              table.toggleRowSelection(row, true);
            }
          } finally {
            this.tableReloading = false;
          }
        });
      },
      /* 刷新表格 */
      reload(where) {
        this.autoSelectAfterSearch = true;
        this.tableReloading = true;
        this.$refs.table.reload({ page: 1, where: {...where, PlanNum: this.IntroduceUserDefinedTempSearch.PlanNum} });
      },
      /* 打开编辑弹窗 */
      openEdit(row) {
        this.current = row;
        this.showEdit = true;
      },
      /* 打开导入弹窗 */
      openImport() {
        this.showImport = true;
      },
      /* 更新visible */
      updateVisible(value) {
        this.$emit('update:visible', value);
      },
      addKSKSDepartmentalPlanData() {
        const selectedRows = this.sortSelectionForInsert(Object.values(this.accumulatedSelection || {}));
        if (!selectedRows || selectedRows.length == 0) {
          this.$message.warning('请先选择数据');
          return;
        }
        const loading = this.$messageLoading('添加中..');
        selectedRows.forEach((element) => {
          element.PLAN_NUMBER = this.IntroduceUserDefinedTempSearch.PlanNum;
        });
        KeeptListDeta(selectedRows)
          .then((res) => {
            this.clearAccumulatedSelection();
            this.updateVisible(false);
            this.$message.success(res.msg);
          })
          .catch((err) => {
            this.errorDialogMessage =
              (err && typeof err === 'object' ? err.message : err) ||
              '添加失败，请重试';
            this.errorDialogVisible = true;
          })
          .finally(() => {
            loading.close();
          });
      },
      onSelectionChange(selection) {
        const selected = selection || [];
        if (this.tableReloading && selected.length === 0) {
          return;
        }
        this.selection = selected;
        selected.forEach((row) => {
          this.rememberSelectedRow(row);
        });
        if (this.tableReloading) {
          return;
        }
        const selectedKeys = new Set(selected.map((row) => this.getRowSelectKey(row)).filter(Boolean));
        this.getVisibleRowKeys().forEach((key) => {
          if (!selectedKeys.has(key)) {
            this.$delete(this.accumulatedSelection, key);
            this.$delete(this.selectedCodeMap, key);
          }
        });
      },
      // 打开图片对话框
      openImageDialog(row) {
        this.currentImageRow = row;
        this.imageDialogVisible = true;
      },
      // 关闭图片对话框
      closeImageDialog() {
        this.imageDialogVisible = false;
        this.currentImageRow = null;
      }
    },
    watch: {
      visible(visible) {
        if (visible) {
          this.clearAccumulatedSelection();
          if (this.data) {
            this.$util.assignObject(this.form, this.data);
            this.isUpdate = true;
          } else {
            this.isUpdate = false;
          }
        } else {
          this.clearAccumulatedSelection();
          // this.$refs.form.clearValidate();
          this.form = { ...this.defaultForm };
        }
      },
      'IntroduceUserDefinedTempSearch.PlanNum'() {
        this.clearAccumulatedSelection();
      }
    },
    created() {
      // this.getdatasource();
    }
  };
</script>


<style scoped lang="scss">
  ::v-deep(.el-card__body) {
    padding: 0;
  }
</style>
