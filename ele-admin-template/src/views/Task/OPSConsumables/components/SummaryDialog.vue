<template>
  <el-dialog
    title="汇总信息"
    :visible="dialogVisible"
    width="80%"
    top="5vh"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    destroy-on-close
  >
    <ele-pro-table
      v-if="visible"
      v-loading="loading"
      :element-loading-text="loadingText"
      size="mini"
      ref="table"
      :columns="columns"
      height="60vh"
      :datasource="rows"
      @refresh="loadSummary"
      :pageSize="pageSize"
      :pageSizes="pageSizes"
      highlight-current-row
      :stripe="true"
      :needPage="true"
    >
      <template v-slot:toolbar>
        <el-form :inline="true" size="mini">
          <el-form-item label="定数包库存区域">
            <el-select
              v-model="upShelfState"
              placeholder="定数包库存区域"
              style="width: 120px"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="合格区" value="1"></el-option>
              <el-option label="拣配区" value="2"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              size="mini"
              type="primary"
              icon="el-icon-download"
              :disabled="loading || !rows.length"
              @click="handleExport"
              >导出</el-button
            >
          </el-form-item>
        </el-form>
      </template>
    </ele-pro-table>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关 闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
  import { utils, writeFile } from 'xlsx';
  import { getBdSzYyHisSsHz } from '@/api/Task/OPSConsumables';

  export default {
    name: 'SummaryDialog',
    props: {
      visible: {
        type: Boolean,
        default: false
      },
      selectedSSBH: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        columns: [
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            align: 'center',
            width: 120
          },
          {
            prop: 'VARIETIE_NAME',
            label: '品种名称',
            align: 'center',
            minWidth: 192,
            showOverflowTooltip: true
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '规格型号',
            align: 'center',
            minWidth: 160,
            showOverflowTooltip: true
          },
          {
            prop: 'UNIT',
            label: '单位',
            align: 'center',
            width: 76,
            showOverflowTooltip: true
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业',
            align: 'center',
            minWidth: 208,
            showOverflowTooltip: true
          },
          {
            prop: 'FYSL',
            label: '预约数量',
            align: 'center',
            width: 100
          },
          {
            prop: 'SH_QTY',
            label: '散货库存',
            align: 'center',
            width: 90
          },
          {
            prop: 'DEF_QTY',
            label: '定数包库存',
            align: 'center',
            width: 90
          }
        ],
        pageSize: 50,
        pageSizes: [10, 20, 50, 100],
        rows: [],
        loading: false,
        loadingText: '',
        controller: null,
        requestId: 0,
        // 定数包库存区域：1-合格区，2-拣配区，空-全部，默认合格区
        upShelfState: '1'
      };
    },
    computed: {
      queryKey() {
        if (!this.visible) return '';
        return JSON.stringify([this.upShelfState, this.selectedSSBH]);
      },
      dialogVisible: {
        get() {
          return this.visible;
        },
        set(val) {
          this.$emit('update:visible', val);
        }
      }
    },
    watch: {
      queryKey: {
        immediate: true,
        handler() {
          this.loadSummary();
        }
      }
    },
    beforeDestroy() {
      this.cancelSummary();
    },
    methods: {
      handleClose() {
        this.dialogVisible = false;
      },
      cancelSummary() {
        this.requestId++;
        this.controller?.abort();
        this.controller = null;
        this.loading = false;
      },
      async loadSummary() {
        this.cancelSummary();
        this.rows = [];
        if (!this.visible || !this.selectedSSBH.length) return;
        const id = this.requestId;
        const ids = [...new Set(this.selectedSSBH)];
        if (typeof AbortController !== 'undefined') {
          this.controller = new AbortController();
        }
        this.loadingText = `正在提交 ${ids.length} 台手术的汇总请求…`;
        this.loading = true;
        try {
          const res = await getBdSzYyHisSsHz({
            signal: this.controller?.signal,
            onUploadProgress: (event) => {
              if (id !== this.requestId || !this.loading) return;
              if (event.total > 0 && event.loaded >= event.total) {
                this.loadingText = `已发送 ${ids.length} 台手术，等待汇总结果…`;
              }
            },
            page: 1,
            limit: 999999,
            where: {
              SSBH: ids.map((item) => `'${item}'`).join(','),
              DEF_UP_SHELF_STATE: this.upShelfState
            }
          });
          // 切换区域或关闭后，旧请求不得覆盖当前汇总。
          if (id !== this.requestId) return;
          if (!Array.isArray(res.data) || res.total > res.data.length) {
            this.$message.error('汇总数据不完整，请刷新后重试');
            return;
          }
          // 只读快照供表格本地分页和全量导出共用。
          this.$refs.table?.reload({ page: 1 });
          this.rows = Object.freeze(res.data);
        } catch (e) {
          // 登录失效及请求超时已有统一拦截器提示。
          if (id === this.requestId && e?.code !== 301 && e?.code !== 'ECONNABORTED') {
            this.$message.error('汇总查询失败，请刷新后重试');
          }
        } finally {
          if (id === this.requestId) {
            this.controller = null;
            this.loading = false;
          }
        }
      },
      handleExport() {
        if (this.loading || !this.rows.length) return;
        try {
          const data = [
            [
              '品种编码',
              '品种名称',
              '规格型号',
              '预约数量',
              '单位',
              '生产企业',
              '散货库存',
              '定数包库存'
            ]
          ];
          this.rows.forEach((item) => {
            data.push([
              item.VARIETIE_CODE_NEW,
              item.VARIETIE_NAME,
              item.SPECIFICATION_OR_TYPE,
              item.FYSL,
              item.UNIT,
              item.MANUFACTURING_ENT_NAME,
              item.SH_QTY,
              item.DEF_QTY
            ]);
          });
          const book = utils.book_new();
          utils.book_append_sheet(book, utils.aoa_to_sheet(data), 'Sheet1');
          writeFile(book, '查看汇总.xlsx');
          this.$message.success('导出成功');
        } catch (e) {
          this.$message.error('导出失败！');
        }
      }
    }
  };
</script>

<style lang="scss" scoped>
  .el-dialog {
    display: flex;
    flex-direction: column;
    margin: 0 !important;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    max-height: calc(100vh - 30px);
    max-width: calc(100vw - 30px);
  }
</style>
