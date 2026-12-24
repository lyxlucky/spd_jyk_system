<!-- 品种所有资质文件（只读列表） -->
<template>
  <el-dialog
    title="品种图片"
    :visible="visible"
    width="96%"
    top="4vh"
    append-to-body
    :close-on-click-modal="false"
    custom-class="variety-quali-dialog"
    @update:visible="updateVisible"
    @open="onOpen"
    @closed="onClosed"
  >
    <ele-pro-table
      ref="table"
      size="mini"
      border
      :stripe="true"
      height="calc(85vh - 150px)"
      :page-size="30"
      :page-sizes="[30, 50, 100, 200, 500, 99999]"
      :columns="columns"
      :datasource="datasource"
    >
      <template v-slot:type="{ row }">
        {{ picTypeLabel(row.TYPE) }}
      </template>
      <template v-slot:picUrl="{ row }">
        <div v-if="row.PIC_URL" class="pic-cell">
          <img
            v-if="!isPdf(row.PIC_URL)"
            class="pic-thumb"
            :src="picFullUrl(row.PIC_URL)"
            alt=""
            @click="showImage(row.PIC_URL)"
          />
          <el-link v-else type="primary" :underline="false" @click="openPdf(row.PIC_URL)">
            pdf 文件
          </el-link>
        </div>
        <span v-else class="pic-empty">无图片</span>
      </template>
      <template v-slot:state="{ row }">
        <el-tag v-if="row.STATE == '0' || row.STATE == 0" type="primary" size="mini">新增</el-tag>
        <el-tag v-else-if="row.STATE == '1' || row.STATE == 1" type="success" size="mini">已审批</el-tag>
        <el-tag v-else-if="row.STATE == '2' || row.STATE == 2" type="danger" size="mini">审批未通过</el-tag>
        <span v-else>{{ row.STATE }}</span>
      </template>
    </ele-pro-table>
  </el-dialog>
</template>

<script>
  import { BACK_BASE_URL } from '@/config/setting';
  import { getVarPicList } from '@/api/Inventory/picVarCode';
  import { picTypeLabel } from '@/utils/aiReviewDisplay';

  function fmtTime(v) {
    return v ? String(v).replace('T', ' ').substring(0, 19) : '';
  }

  export default {
    name: 'VarietyQualiDialog',
    props: {
      visible: { type: Boolean, default: false },
      row: { type: Object, default: null }
    },
    data() {
      return {
        columns: [
          { slot: 'type', prop: 'TYPE', label: '类型', width: 110, align: 'left' },
          {
            prop: 'VARIETIE_CODE_NEW',
            label: '品种编码',
            width: 120,
            showOverflowTooltip: true
          },
          {
            prop: 'VARIETIE_NAME',
            label: '品种名称',
            minWidth: 180,
            showOverflowTooltip: true
          },
          {
            prop: 'SPECIFICATION_OR_TYPE',
            label: '规格型号',
            minWidth: 160,
            showOverflowTooltip: true
          },
          {
            prop: 'APPROVAL_NUMBER',
            label: '注册证',
            minWidth: 130,
            showOverflowTooltip: true
          },
          {
            prop: 'MANUFACTURING_ENT_NAME',
            label: '生产企业',
            minWidth: 190,
            showOverflowTooltip: true
          },
          { slot: 'picUrl', label: '图片', width: 120, align: 'center' },
          {
            prop: 'REMARK',
            label: '备注/说明',
            minWidth: 110,
            showOverflowTooltip: true
          },
          { slot: 'state', label: '状态', width: 96, align: 'center' },
          {
            prop: 'CREATE_TIME',
            label: '创建时间',
            width: 155,
            formatter: (_r, _c, v) => fmtTime(v)
          }
        ]
      };
    },
    methods: {
      picTypeLabel,
      updateVisible(v) {
        this.$emit('update:visible', v);
      },
      onOpen() {
        this.$nextTick(() => this.$refs.table && this.$refs.table.reload({ page: 1 }));
      },
      onClosed() {
        this.$emit('closed');
      },
      isPdf(path) {
        return String(path || '').toLowerCase().includes('pdf');
      },
      picFullUrl(path) {
        if (!path) return '';
        if (/^https?:\/\//i.test(path)) return path;
        const base = (BACK_BASE_URL || '').replace(/\/$/, '');
        return `${base}/Upload/ProPic/${path}`;
      },
      openPdf(path) {
        window.open(this.picFullUrl(path));
      },
      showImage(path) {
        this.$viewerApi({ images: [this.picFullUrl(path)] });
      },
      datasource({ page, limit }) {
        const row = this.row;
        if (!row || !row.Varietie_Code) {
          return Promise.resolve({ list: [], count: 0 });
        }
        return getVarPicList({
          page,
          limit,
          where: {
            varietieCode: row.Varietie_Code,
            prodRegistrationCode:
              row.PROD_REGISTRATION_CODE != null ? String(row.PROD_REGISTRATION_CODE) : '',
            isUse: '1'
          }
        }).then((res) => ({ list: res.result || [], count: res.total || 0 }));
      }
    }
  };
</script>

<style scoped>
  .pic-cell {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .pic-thumb {
    max-width: 80px;
    max-height: 60px;
    cursor: pointer;
    object-fit: contain;
  }

  .pic-empty {
    color: #909399;
    font-size: 12px;
  }
</style>

<style>
  .variety-quali-dialog .el-dialog__body {
    padding: 8px 12px 16px;
    max-height: calc(90vh - 54px);
    overflow: auto;
  }
</style>
