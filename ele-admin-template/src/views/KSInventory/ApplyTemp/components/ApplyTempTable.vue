<template>
  <div class="apply-temp-main-table">
    <div v-if="!hideSearch" class="spd-panel spd-panel--search">
      <ApplyTempSearch @search="reload" :rowData="current" />
    </div>

    <div class="spd-panel spd-table-panel">
      <div class="spd-table-panel__wrap">
        <ele-pro-table
          ref="table"
          class="data-table"
          size="mini"
          border
          stripe
          highlight-current-row
          :row-class-name="tableRowClassName"
          :rowClickChecked="true"
          :toolbar="false"
          :header-overflow-hidden="false"
          :height="tableHeight"
          :pageSize="pageSize"
          :pageSizes="pageSizes"
          :pagerCount="pagerCount"
          layout="total, prev, pager, next"
          :columns="columns"
          :datasource="datasource"
          :selection.sync="selection"
          cache-key="ApplyTempMainTable"
          @current-change="onCurrentChange"
        >
          <!-- 表头工具栏 -->
          <template v-slot:toolbar>
            <!-- 搜索表单 -->
          </template>

          <template v-slot:State="{ row }">
            <el-tag size="mini" v-if="row.State == 0" type="success">新增</el-tag>
            <el-tag size="mini" v-if="row.State == 1">已提交</el-tag>
            <el-tag size="mini" v-if="row.State == 2" type="primary">配送中</el-tag>
            <el-tag size="mini" v-if="row.State == 5" type="primary" color="#2ee693">已审核</el-tag>
            <el-tag
              size="mini"
              v-if="row.State == 10"
              type="primary"
              color="#e60000"
              style="color: white"
            >强制结束</el-tag>
            <el-tag
              size="mini"
              v-if="
                (row.State == 6 || row.State == 4) &&
                row.SUM_Left_Apply_Qty == row.SUM_Apply_Qty
              "
              type="success"
            >已审批</el-tag>
            <el-tag
              size="mini"
              v-if="
                row.SUM_Left_Apply_Qty > 0 &&
                row.SUM_Left_Apply_Qty != row.SUM_Apply_Qty
              "
              type="danger"
            >未收全</el-tag>
            <el-tag size="mini" v-if="row.SUM_Left_Apply_Qty == 0" type="success">已收全</el-tag>
            <!-- <el-tag v-for="(item) in row" :key="item.PlanNum" size="mini" type="primary" :disable-transitions="true">
          {{ item.State }}
        </el-tag> -->
          </template>

          <template v-slot:CommonState="{ row }">
            <el-tag size="mini" v-if="row.CommonState == 0" type="success">新增</el-tag>
            <el-tag size="mini" v-if="row.CommonState == 1">已提交</el-tag>
          </template>

          <template v-slot:TempletName="{ row }">
            <span
              style="color: #409eff"
              type="primary"
              @dblclick="editTempletName(row.TempletCode)"
              v-if="row.TempletName"
              :underline="false"
            >{{ row.TempletName }}</span>
            <span
              style="color: #409eff"
              type="primary"
              @dblclick="editTempletName(row.TempletCode)"
              v-else
              :underline="false"
            >无</span>
          </template>

          <!-- 操作列 -->
          <template v-slot:action="{ row }">
            <!-- <el-button type="primary" size="small" @click="search(row)">设置为专属模板</el-button> -->
            <el-popconfirm
              class="ele-action"
              title="确定要删除此用户吗？"
              @confirm="remove(row)"
            >
              <template v-slot:reference>
                <el-link type="danger" :underline="false" icon="el-icon-delete">删除</el-link>
                <el-link
                  @click="editTempletName(row.TempletCode)"
                  type="primary"
                  :underline="false"
                  icon="el-icon-edit"
                >编辑</el-link>
              </template>
            </el-popconfirm>
          </template>
        </ele-pro-table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.apply-temp-main-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.apply-temp-main-table >>> .spd-panel--search {
  flex: none;
}

.apply-temp-main-table >>> .spd-table-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.apply-temp-main-table >>> .spd-table-panel__wrap {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.apply-temp-main-table >>> .ele-pro-table {
  height: 100%;
}

.apply-temp-main-table >>> .el-table th .cell {
  white-space: nowrap;
}

.apply-temp-main-table >>> .action-col .cell {
  line-height: 18px;
  padding-top: 0;
  padding-bottom: 0;
}
</style>

<script>
  import ApplyTempSearch from './ApplyTempSearch.vue';
  import {
    SerachTempletList,
    DeleteTemplet,
    EditTempName
  } from '@/api/KSInventory/ApplyTemp';
  import paneTableHeight from '../paneTableHeight';

  export default {
    name: 'ApplyTempTable',
    mixins: [paneTableHeight],
    components: {
      ApplyTempSearch
    },
    props: {
      hideSearch: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        // 表格列配置
        columns: [
          // {
          //   columnKey: 'selection',
          //   type: 'selection',
          //   width: 45,
          //   align: 'center',
          //   fixed: 'left'
          // },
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
            slot: 'TempletName',
            //prop: 'TempletName',
            label: '模板名称',
            // sortable: 'custom',
            align: 'center',
            // showOverflowTooltip: true,
            minWidth: 100,
            formatter(row, column, cellValue) {
              if (cellValue == null) {
                return '无';
              } else {
                return cellValue;
              }
            }
          },
          {
            prop: 'TempletCode',
            label: '模板编号',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110
          },
          {
            prop: 'CommonState',
            // slot: 'CommonState',
            label: '常规',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            formatter(row, column, cellValue) {
              if (cellValue == 1) {
                return '√';
              } else {
                return '';
              }
            }
          },
          {
            prop: 'Operater',
            label: '创建人',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110
          },
          {
            prop: 'CreateTime',
            label: '模板创建时间',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 180,
            formatter(row, column, cellValue) {
              return cellValue.replace('T', ' ');
            }
          },
          {
            prop: 'LastUpDateTime',
            label: '最近更新时间',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 180,
            formatter: (row, column, cellValue) => {
              return cellValue.replace('T', ' ');
            }
          },
          {
            prop: 'USER_ID',
            label: '是否专属',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 110,
            formatter(row, column, cellValue) {
              if (cellValue != null && cellValue.length > 0) {
                return '是';
              } else {
                return '否';
              }
            }
          },
          {
            columnKey: 'action',
            label: '操作',
            width: 150,
            align: 'center',
            resizable: false,
            slot: 'action',
            showOverflowTooltip: true,
            className: 'action-col',
            fixed: 'right'
          },
          {
            prop: 'ID',
            label: 'ID',
            // sortable: 'custom',
            align: 'center',
            showOverflowTooltip: true,
            minWidth: 180,
            show: false
          }
        ],
        toolbar: false,
        pageSize: 100,
        pagerCount: 5,
        pageSizes: [20, 50, 100],
        selection: [],
        current: null,
        showEdit: false,
        showImport: false,
        data: []
      };
    },
    methods: {
      /* 表格数据源 */
      datasource({ page, limit, where, order }) {
        where.DeptCode = this.$store.state.user.info.DeptNow.Dept_Two_Code;
        where.UserId = this.$store.state.user.info.ID;
        let data = SerachTempletList({ page, limit, where, order }).then(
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
      editTempletName(code) {
        this.$prompt('请输入模板名称', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        })
          .then(({ value }) => {
            EditTempName({
              TempCode: code,
              TempName: value
            })
              .then((res) => {
                if (res?.code != 200) return this.$message.error(res?.msg);
                this.$message.success(res?.msg);
              })
              .catch((err) => {
                this.$message.error(err);
              })
              .finally(() => {
                this.reload(this.where);
              });
          })
          .catch(() => {
            this.$message({
              type: 'info',
              message: '取消输入'
            });
          });
      },
      onDone(res) {
        // console.log('res:', res);
        // 例如选中第一条数据
        if (res.data?.length) {
          this.$refs.table.setCurrentRow(res.data[0]);
        }
      },
      onSelectionChange(selection) {
        this.selection = selection;
        console.log(selection);
      },
      onCurrentChange(current) {
        this.current = current;
        // console.log(current);
        this.$emit('getCurrent', current);
      },

      /* 删除数据 */
      remove(row) {
        // const loading = this.$loading({ lock: true });
        const loading = this.$messageLoading('删除中...');
        DeleteTemplet(row)
          .then((res) => {
            this.$message.success(res.msg);
            loading.close();
            this.reload();
          })
          .catch((err) => {
            loading.close();
            this.$message.error(err);
          });
      },

      tableRowClassName({ row, rowIndex }) {
        if (row.CommonState == 1) {
          return 'success-row';
        } else {
          return '';
        }
      }
    },
    mounted() {
      this.$bus.$on('handleCommand', (data) => {
        this.reload();
      });
    },
    destroyed() {
      this.$bus.$off('handleCommand');
    },
    created() {
      localStorage.setItem('ApplyTempMainTableSize', JSON.stringify('mini'));
      // this.getdatasource();
      // console.log(this.$store.state.user.info.DeptNow.Dept_Two_Code);
    }
  };
</script>
