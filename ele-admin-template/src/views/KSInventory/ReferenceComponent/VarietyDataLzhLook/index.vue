<template>
  <ele-modal
    class="ks-dept-plan-front-dialog"
    :destroy-on-close="true"
    width="92%"
    :centered="true"
    :visible="visible"
    :append-to-body="true"
    :close-on-click-modal="true"
    custom-class="ele-dialog-form"
    title="在用目录"
    @update:visible="updateVisible"
    @opened="liftFrontDialog"
  >
    <div class="">
      <el-card shadow="never">
        <!-- 搜索表单 -->
        <!-- 数据表格 -->
        <user-search @search="reload" :selection="selection" :plan-number="planNumber" :catalog-pending="catalogPending" />
        <ele-pro-table
          ref="table"
          height="600px"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :columns="columns"
          :datasource="datasource"
          :rowClickChecked="true"
          :rowClickCheckedIntelligent="false"
          :selection.sync="selection"
          @selection-change="onSelectionChange"
          cache-key="VarietyDataLzhLook"
        >
          <template v-slot:toolbar> </template>
          <!-- 操作列 -->
          <template v-slot:APPLY_QTY="{ row }">
            <el-form-item label="">
              <el-input v-model="row.APPLY_QTY"></el-input>
            </el-form-item>
          </template>
          <template v-slot:PIC_URL="{ row }">
            <span v-if="row.PIC_URL">
              <span
                v-for="(item, index) in picUrlList(row.PIC_URL)"
                :key="index"
              >
                <span v-if="isImage(item)">
                  <el-image
                    style="width: 30px; height: 30px"
                    :preview-src-list="picPreviewList(row.PIC_URL)"
                    :src="picFullUrl(item)"
                  >
                  </el-image>
                </span>
                <span v-else>
                  <el-link
                    style="text-align: center; align-items: center"
                    :underline="false"
                    :href="picFullUrl(item)"
                    target="_blank"
                    type="primary"
                    >pdf 文件
                  </el-link>
                </span>
              </span>
            </span>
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
    </div>
  </ele-modal>
</template>

<script>
  import { utils, writeFile } from 'xlsx';
  import UserSearch from './components/user-search.vue';
  import UserEdit from './components/user-edit.vue';

  import { QueryPageLayUIByJYK } from '@/api/KSInventory/KSDepartmentalPlan';
  import {
    SerachPlanList,
    KeeptListDeta
  } from '@/api/KSInventory/IntroduceUserDefinedTemp';
  import { BACK_BASE_URL } from '@/config/setting';
  import liftFrontDialog from '@/views/KSInventory/KSDepartmentalPlan/liftFrontDialog';
  export default {
    name: 'VarietyDataLzhLook',
    mixins: [liftFrontDialog],
    props: {
      // 弹窗是否打开
      visible: Boolean,
      planNumber: String,
      catalogPending: Boolean,
      // 修改回显的数据
      data: Object,
      IntroduceUserDefinedTempSearch: Object
    },
    components: {
      UserSearch,
      UserEdit
      // UserImport
    },
    data() {
      return {
        //测试数据开始
        testSrcList: [
          'https://fuss10.elemecdn.com/8/27/f01c15bb73e1ef3793e64e6b7bbccjpeg.jpeg',
          'https://fuss10.elemecdn.com/1/8e/aeffeb4de74e2fde4bd74fc7b4486jpeg.jpeg',
          'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
        ],
        testUrlList:
          'https://fuss10.elemecdn.com/8/27/f01c15bb73e1ef3793e64e6b7bbccjpeg.jpeg,https://fuss10.elemecdn.com/1/8e/aeffeb4de74e2fde4bd74fc7b4486jpeg.jpeg,https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        //测试数据结束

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
            align: 'center',
            showOverflowTooltip: true,
            fixed: 'left'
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
            prop: 'Varietie_Code_New',
            label: '品种编码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
          },
          {
            slot: 'PIC_URL',
            label: '图片',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 200
          },
          {
            prop: 'CHARGING_CODE',
            label: '计费编码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 120
            // formatter: (_row, _column, cellValue) => {
            //   if (cellValue == null) {
            //     cellValue = '未定义';
            //   }
            //   return cellValue;
            // }
          },
          {
            prop: 'YG_CODE',
            label: '阳光产品码',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'PROD_REGISTRATION_NAME',
            label: '注册证名称',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 150
          },
          {
            prop: 'Varietie_Name',
            label: '品种全称',
            sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 192
          },
          {
            prop: 'Specification_Or_Type',
            label: '型号/规格',
            width: 150,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'manufacturing_ent_name',
            label: '生产企业名称',
            minWidth: 160,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'Unit',
            label: '单位',
            width: 76,
            align: 'center',
            showOverflowTooltip: true
          },
          {
            prop: 'Price',
            label: '中标价',
            width: 80,
            align: 'center',
            showOverflowTooltip: true,
            formatter: (_row, _column, cellValue) => {
              return Number(cellValue).toFixed(2);
            }
          },
          {
            prop: 'Approval_Number',
            label: '批准文号',
            width: 150,
            align: 'center',
            showOverflowTooltip: true
          },
          // {
          //   prop: 'OLD_PROD_REGISTRATION_CODE',
          //   label: '原注册证',
          //   width: 150,
          //   align: 'center',
          //   showOverflowTooltip: true
          // },
          {
            prop: 'SOURCE_FROM',
            label: '来源',
            width: 80,
            align: 'center',
            showOverflowTooltip: true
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
        APPLY_QTY: 0
        // datasource: [],
      };
    },
    methods: {
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        // console.log(this.$store.state.user.info.userDept);
        // var Dept_Two_CodeArray = this.$store.state.user.info.userDept;

        // var DEPT_TWO_CODEStr = '';
        // for (let i = 0; i < Dept_Two_CodeArray.length; i++) {
        //   DEPT_TWO_CODEStr += Dept_Two_CodeArray[i].Dept_Two_Code + ',';
        // }
        // where.DEPT_TWO_CODE = DEPT_TWO_CODEStr;
        let data = QueryPageLayUIByJYK({ page, limit, where, order }).then(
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
      /* 刷新表格 */
      reload(where) {
        this.$refs.table.reload({ page: 1, where: where });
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
        const loading = this.$messageLoading('添加中..');
        this.selection.forEach((element) => {
          element.PLAN_NUMBER = this.planNumber || (this.IntroduceUserDefinedTempSearch && this.IntroduceUserDefinedTempSearch.PlanNum) || '';
        });
        KeeptListDeta(this.selection).then((res) => {
          loading.close();
          this.updateVisible(false);
          this.$message.success(res.msg);
        });
      },
      onSelectionChange(selection) {
        this.selection = selection;
      },
      picUrlList(picUrl) {
        if (!picUrl) return [];
        return String(picUrl)
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      },
      picFullUrl(path) {
        if (!path) return '';
        if (/^https?:\/\//i.test(path)) return path;
        const base = (BACK_BASE_URL || '').replace(/\/$/, '');
        return `${base}/Upload/ProPic/${path}`;
      },
      picPreviewList(picUrl) {
        return this.picUrlList(picUrl)
          .filter((item) => this.isImage(item))
          .map((item) => this.picFullUrl(item));
      },
      isImage(item) {
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif'];
        const extension = String(item).split('.').pop().toLowerCase();
        return imageExtensions.includes(extension);
      }
    },
    watch: {
      visible(visible) {
        if (visible) {
          if (this.data) {
            this.$util.assignObject(this.form, this.data);
            this.isUpdate = true;
          } else {
            this.isUpdate = false;
          }
        } else {
          // this.$refs.form.clearValidate();
          this.form = { ...this.defaultForm };
        }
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
