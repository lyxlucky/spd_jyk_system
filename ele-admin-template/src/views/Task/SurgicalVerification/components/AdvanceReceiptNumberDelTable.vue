<template>
  <div class="ele-box">
    <!-- 数据表格 -->
    <ele-pro-table
      size="mini"
      class="style-table"
      ref="table"
      height="12vh"
      highlight-current-row
      :stripe="true"
      :pageSize="pageSize"
      :pageSizes="pageSizes"
      :columns="columns"
      :datasource="datasource"
      :selection.sync="selection"
      @selection-change="onSelectionChange"
      @current-change="onCurrentChange"
      :default-sort="{ prop: 'VARIETIE_NAME', order: 'ascending' }"
      cache-key="ApplyTempDataTable"
    >
      <!-- 左表头 -->
      <template v-slot:toolbar>
        <!-- 搜索表单 -->
        <!-- <el-button size="small" type="danger" icon="el-icon-delete" class="ele-btn-icon" @click="removebatch">
          删除
        </el-button> -->

        <AdvanceReceiptNumberDelSearch
          @search="reload"
          @handleCatTransferLog="TransferedLogVisible = true"
          @handleAddConsumeItem="handleAddConsumeItem"
          @handleUdiScanAdd="handleUdiScanAdd"
          :ApplyTempTableDataSearch="ApplyTempTableDataSearch"
          :ApplyTempTableData="ApplyTempTableData"
          :AdvanceReceiptDelcurrent="current"
          :selection="selection"
          @handleSelectAdd="handleSelectAdd"
          :VarietyConsumeptionDataList="VarietyConsumeptionDataList"
        />
      </template>
      <template v-slot:toolkit>
        <div>
          <span
            >耗材总数量:<el-tag type="success">{{ totalCount }}</el-tag></span
          >
        </div>
      </template>

      <!-- <template v-slot:ACTION="{ row }">
        <el-button size="mini" type="primary" @click="handleUpdateCount(row)"
          >修改数量</el-button
        >
      </template> -->
    </ele-pro-table>
    <UDIScanAddDialog
      :AdvanceReceiptNumberCurrent="ApplyTempTableDataSearch"
      :AdvanceReceiptDelcurrent="current"
      :visible.sync="UDIScanAddDialogVisiable"
      @udiScanDialogClose="handleClosed"
    >
    </UDIScanAddDialog>

    <SelectionAddDialog
      :ApplyTempTableData="ApplyTempTableData"
      :visible.sync="selectionDialogVisible"
    ></SelectionAddDialog>

    <TransferedLog :visible.sync="TransferedLogVisible"></TransferedLog>

  </div>
</template>

<style scoped lang="scss">
  @import '@/styles/common.scss';
  // .ele-box {
  //   background-color: white;
  //   //height: 100%;
  //   box-sizing: border-box;
  //   max-height: 100%;
  // }
  // .ele-box .ele-box {
  //   padding: 10px;
  // }

  // .ele-box,
  // .ele-box .ele-pro-table {
  //   height: 100%;
  //   display: flex;
  //   flex-direction: column;
  // }
  // .ele-box .el-table {
  //   flex: 1;
  //   display: flex;
  //   flex-direction: column;
  //   flex-basis: 0;
  // }
  // .ele-box .el-table .el-table__body-wrapper {
  //   flex: 1;
  //   overflow: auto;
  //   max-height: calc(100vh - 200px);
  // }
  // .ele-box .ele-pro-table .el-pagination {
  //   margin-top: 7px !important;
  //   padding: 0px 0;
  //   box-sizing: border-box;
  // }
</style>

<script>
import TransferedLog from './TransferedLog';
  import UDIScanAddDialog from './UDIScanAddDialog.vue';
  import AdvanceReceiptNumberDelSearch from './AdvanceReceiptNumberDelSearch.vue';
  import SelectionAddDialog from './SelectionAddDialog';
  import { addBdszZqsjMainPsDelUse } from '@/api/Task/SurgicalVerification';
  import {
    getBdszZgsjMainPsDel,
    updateBdszZqsjMainPsDelUse
  } from '@/api/Task/SurgicalVerification';
  export default {
    name: 'ApplyTempDataTable',
    props: ['ApplyTempTableData'],
    components: {
      AdvanceReceiptNumberDelSearch,
      UDIScanAddDialog,
      SelectionAddDialog,
      TransferedLog
    },
    data() {
      return {
        // 表格列配置
        columns: [
          {
            prop: 'VARIETIE_NAME',
            label: '品种名称',
            align: 'center',
            minWidth: 192,
            sortable: 'custom',
            showOverflowTooltip: true
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '规格型号',
            align: 'center',
            minWidth: 160,
            sortable: 'custom',
            showOverflowTooltip: true
          },
          {
            prop: 'UNIT',
            label: '单位',
            align: 'center',
            width: 76, showOverflowTooltip: true,
            sortable: 'custom'
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业',
            align: 'center',
            minWidth: 208,
            sortable: 'custom',
            showOverflowTooltip: true
          },
          {
            prop: 'TRUE_PS_QTY',
            label: '配送数量',
            align: 'center',
            minWidth: 80,
            sortable: 'custom',
            showOverflowTooltip: true
          },
          {
            prop: 'CHARGING_CODE',
            label: '计费编码',
            align: 'center',
            width: 120,
            sortable: 'custom'
          },
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            align: 'center',
            width: 130,
            sortable: 'custom'
          },
          {
            prop: 'DEF_USE_QTY',
            label: '使用数量',
            align: 'center',
            width: 100,
            sortable: 'custom'
          }
        ],
        //耗材总数量
        totalCount: 0,
        toolbar: false,
        pageSize: 50,
        pagerCount: 2,
        pageSizes: [10, 20, 50, 100, 9999999],
        // 表格选中数据
        selection: [],
        // 当前编辑数据
        current: null,
        TransferedLogVisible: false,
        // 是否显示编辑弹窗
        showEdit: false,
        // 是否显示导入弹窗
        showImport: false,
        // datasource: [],
        data: [],
        VarietyConsumeptionDataList: [],
        UDIScanAddDialogVisiable: false,
        selectionDialogVisible: false
      };
    },
    methods: {
      /* 表格数据源 */
      async datasource({ page, limit, where, order }) {
        where.BDSZ_ZQSJ_ID = this.ApplyTempTableData?.ID;
        where.SSBH = where.SSBH || this.ApplyTempTableData?.SSBH;
        let data = await getBdszZgsjMainPsDel({
          page,
          limit,
          where,
          order
        }).then((res) => {
          var tData = {
            count: res.total,
            list: res.data
          };
          return tData;
        });
        //计算总数量
        this.totalCount = data.list.reduce((pre, cur) => {
          return pre + cur.TRUE_PS_QTY;
        }, 0);
        return data;
      },
      handleClosed() {
        this.$bus.$emit('UdiScanDialogClosed');
      },

      //勾选添加
      handleSelectAdd() {
        this.selectionDialogVisible = true;
      },

      handleUpdateCount(data) {
        if (data?.TYPE == '1')
          return this.$message.warning('此类型不允许修改数量');
        //prompt
        this.$prompt('请输入数量', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPattern: /^[0-9]*$/,
          inputErrorMessage: '请输入数字'
        })
          .then(({ value }) => {
            data.USE_COUNT = value;
            addBdszZqsjMainPsDelUse({
              USE_COUNT: value,
              BDSZ_ZQSJ_PS_ID: data.ID
            })
              .then((res) => {})
              .catch((err) => {
                this.$message.error(err);
              })
              .finally(() => {
                this.reload();
              });
            this.$message.success('修改成功');
            this.reload();
          })
          .catch(() => {
            this.$message.info('取消输入');
          });
      },
      handleUdiScanAdd() {
        if (this.ApplyTempTableData == null) {
          return this.$message.warning('请先选择一条数据');
        }
        this.UDIScanAddDialogVisiable = true;
      },
      /* 刷新表格 */
      reload(where) {
        this.$refs.table.reload({ page: 1, where: where });
      },

      onSelectionChange(selection) {
        this.selection = selection;
        this.$emit('selectionData', selection);
      },
      onCurrentChange(current) {
        this.$bus.$emit('AdVanceReceiptNumberDelTableCurrentChange', current);
        this.current = current;
      },

      handleAddConsumeItem() {
        const loading = this.$messageLoading('修改中...');
        updateBdszZqsjMainPsDelUse(this.selection)
          .then((res) => {
            this.reload();
            this.$message.success(res.msg);
          })
          .catch((err) => {
            this.$message.error(err);
          })
          .finally(() => {
            loading.close();
          });
      }
    },
    computed: {
      ApplyTempTableDataSearch() {
        return this.ApplyTempTableData;
      },
      isUpdateCountEnable() {
        return this?.current?.TYPE == '1';
      }
      // pageSize(){
      //   return localStorage.getItem('SerachTempletDetaPageSize')?localStorage.getItem('SerachTempletDetaPageSize'):10
      // }
    },
    watch: {
      ApplyTempTableDataSearch() {
        var where = {
          deliveryNumber: this.ApplyTempTableData?.Delivery_Note_Number,
          SSBH: this.ApplyTempTableData?.SSBH
        };
        this.$refs.table.reload({ page: 1, where: where });
      }
    },
    mounted() {
      this.$bus.$on('LoadDeliveryConsumedVarietie', (data) => {
        this.VarietyConsumeptionDataList = data.list;
      });

      this.$bus.$on('AdvanceReceiptNumberTableCurrent', (data) => {
        this.reload(data);
      });

      this.$bus.$on('UdiScanDialogClosed', (current) => {
        this.reload();
      });

      this.$bus.$on('SelectionAddDialogRefresh', () => {
        this.reload();
      });
    },
    created() {
      // this.getdatasource();
    },
    beforeDestroy() {
      this.$bus.$off('LoadDeliveryConsumedVarietie');
      this.$bus.$off('AdVanceReceiptNumberDelTableCurrentChange');
    }
  };
</script>
