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
      :needPage="!loading && !errorText"
    >
      <template v-slot:empty>
        <div v-if="errorText" class="summary-error" role="alert">
          <div><i class="el-icon-warning-outline"></i> {{ errorText }}</div>
          <div class="summary-trace">查询编号 {{ traceId }}</div>
          <el-button size="small" type="primary" icon="el-icon-refresh" @click="loadSummary">
            重新查询
          </el-button>
        </div>
        <span v-else>{{ loading ? '' : '所选手术暂无预约耗材' }}</span>
      </template>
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
  import { GetGuid } from '@/utils/formdataify';

  function summaryError(error) {
    if (error?.code === 301 || error?.msg === '请重新登录') {
      return '登录已失效，请重新登录后查询';
    }
    if (error?.response?.status === 504) return '网关等待汇总结果超时，请稍后重试';
    if (error?.response?.status) {
      return `汇总请求失败（HTTP ${error.response.status}），请稍后重试`;
    }
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
      return '查询超时，未收到汇总结果。请检查网络连接后重试';
    }
    if (
      ['ERR_NETWORK', 'ECONNRESET', 'ECONNREFUSED'].includes(error?.code) ||
      error?.message === 'Network Error'
    ) {
      return '网络连接异常，未收到汇总结果。请恢复连接后重试';
    }
    if (error?.msg === '无此权限') return '当前账号没有汇总查询权限';
    return '汇总查询失败，请稍后重试';
  }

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
        pageSizes: [10, 20, 50, 100, 99999],
        rows: [],
        loading: false,
        loadingText: '',
        errorText: '',
        traceId: '',
        slowTimer: null,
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
        clearTimeout(this.slowTimer);
        this.controller?.abort();
        this.controller = null;
        this.loading = false;
      },
      async loadSummary() {
        this.cancelSummary();
        this.rows = [];
        this.errorText = '';
        if (!this.visible || !this.selectedSSBH.length) return;
        const id = this.requestId;
        const ids = [...new Set(this.selectedSSBH)];
        this.traceId = GetGuid().toLowerCase();
        if (typeof AbortController !== 'undefined') {
          this.controller = new AbortController();
        }
        this.loadingText = `正在查询 ${ids.length} 台手术的汇总数据…`;
        this.loading = true;
        this.slowTimer = setTimeout(() => {
          this.loadingText = `仍在等待 ${ids.length} 台手术的汇总结果，可关闭弹窗停止等待。查询编号 ${this.traceId}`;
        }, 15000);
        try {
          const res = await getBdSzYyHisSsHz({
            traceId: this.traceId,
            signal: this.controller?.signal,
            page: 1,
            limit: 999999,
            where: {
              SSBH: ids.map((item) => `'${item}'`).join(','),
              DEF_UP_SHELF_STATE: this.upShelfState
            }
          });
          // 切换区域或关闭后，旧请求不得覆盖当前汇总。
          if (id !== this.requestId) return;
          if (
            !Array.isArray(res?.data) ||
            !/^\d+$/.test(String(res.total)) ||
            Number(res.total) !== res.data.length
          ) {
            this.errorText = '汇总数据不完整，请重新查询';
            return;
          }
          // 只读快照供表格本地分页和全量导出共用。
          this.$refs.table?.reload({ page: 1 });
          this.rows = Object.freeze(res.data);
        } catch (e) {
          if (id === this.requestId) this.errorText = summaryError(e);
        } finally {
          if (id === this.requestId) {
            clearTimeout(this.slowTimer);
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
  .summary-error {
    color: #c45656;
    line-height: 1.6;
    padding: 20px;
  }
  .summary-trace {
    margin: 6px 0 14px;
    color: #606266;
    font-size: 12px;
    overflow-wrap: anywhere;
  }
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
