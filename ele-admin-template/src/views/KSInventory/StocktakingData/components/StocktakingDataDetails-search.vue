<!-- 搜索表单：筛选与功能同一行 -->
<template>
  <div class="spd-panel__body stocktaking-detail-search">
    <el-form
      size="mini"
      :inline="true"
      class="ele-form-search stocktaking-detail-toolbar"
      @keyup.enter.native="search"
      @submit.native.prevent
    >
      <el-form-item label="品种">
        <el-input
          v-model="where.VARIETIE_CODE_NEW"
          placeholder="请输入品种名称/品种编码"
          clearable
          style="width: 180px"
        />
      </el-form-item>
      <el-form-item class="stocktaking-detail-toolbar-actions">
        <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
        <el-button icon="el-icon-refresh" @click="reset">重置</el-button>
        <el-popconfirm class="ele-action" title="确定删除？" @confirm="removeBatch()">
          <template v-slot:reference>
            <el-button type="danger" icon="el-icon-delete-solid">删除</el-button>
          </template>
        </el-popconfirm>
        <el-button type="primary" icon="el-icon-download" @click="exportData">导出</el-button>
        <el-button type="primary" icon="el-icon-data-analysis" @click="createBatchData()">盘点汇总</el-button>
        <el-button type="primary" icon="el-icon-_scan" :disabled="IsScanVisiable" @click="scanTotal()">扫码盘点</el-button>
        <el-button type="primary" icon="el-icon-circle-check" :disabled="selection == 0" @click="updateStatuById(1)">标记一致</el-button>
        <el-button type="primary" icon="el-icon-circle-close" :disabled="selection == 0" @click="updateStatuById(0)">标记缺失</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import {
  DelBatchStockDataDel,
  updateStatu
} from '@/api/KSInventory/StocktakingData';

const defaultWhere = () => ({
  Token: '',
  PlanNum: '',
  is_second_app: '',
  VARIETIE_CODE_NEW: '',
  dateFrom: '',
  dateTo: ''
});

export default {
  props: [
    'KSDepartmentalPlanDataSearch',
    'selection',
    'datasourceList',
    'current',
    'KSDepartmentalPlanData'
  ],
  components: {},
  data() {
    return {
      where: defaultWhere(),
      showEdit: false,
      showEdit2: false,
      ApplyTempPage: false,
      centerDialogVisible: false,
      BidListShowEdit: false,
      ApplyOperateTipShow: false,
      VarietyDataLzhLookShow: false,
      DpetOneAuthWithDeptShow: false,
      HidesubToExamine: false,
      visibleLine: 'none'
    };
  },
  computed: {
    // 是否开启响应式布局
    styleResponsive() {
      return this.$store.state.theme.styleResponsive;
    },

    /* 保存提交 */
    IsDisabled() {
      if (this.KSDepartmentalPlanDataSearch) {
        return this.KSDepartmentalPlanDataSearch.State == '0';
      } else {
        return false;
      }
      // return (
      //   this.KSDepartmentalPlanDataSearch.State == '0' &&
      //   (this.KSDepartmentalPlanDataSearch.PlanNum != null ||
      //     this.KSDepartmentalPlanDataSearch.PlanNum != undefined ||
      //     this.KSDepartmentalPlanDataSearch.PlanNum.length != 0)
      // );
    },
    IsDisabledIsNot() {
      return false;
    },
    /* 删除键 */
    // IsCreatBatchDataDisable(){
    //   return this.current != 0;
    // }
    IsScanVisiable() {
      return Object.keys(this.KSDepartmentalPlanData).length == 0;
    }
  },
  watch: {
    showEdit() {
      if (this.showEdit == false) {
        this.$emit('showEditReoad', false);
      }
    }
  },
  methods: {
    updateStatuById(data) {
      const ids = this.selection
        .map((item) => {
          return item.ID;
        })
        .join(',');
      const loading = this.$messageLoading('更新中..');
      updateStatu({ ids: ids, state: data })
        .then((res) => {
          this.$message.success(res.msg);
        })
        .catch((err) => {
          this.$message.error(err);
        })
        .finally(() => {
          loading.close();
          this.search();
        });
    },
    createBatchData() {
      this.$emit('createBatchData', '');
    },
    scanTotal() {
      this.$emit('scanItem', '');
    },
    /* 搜索 */
    search() {
      this.$emit('search', this.where);
    },
    /*  重置 */
    reset() {
      this.where = defaultWhere();
      this.search();
    },
    /* 批量删除 */
    removeBatch() {
      console.log(this.selection);
      var ID = '';
      this.selection.forEach((item) => {
        ID += item.ID + ',';
      });
      ID = ID.substring(0, ID.length - 1);
      var data = {
        ID
      };
      const loading = this.$messageLoading('删除中..');

      DelBatchStockDataDel(data)
        .then((res) => {
          loading.close();
          this.search();
          // var where = {
          //   PlanNum: this.KSDepartmentalPlanDataSearch.PlanNum
          // };
          // this.$emit('search', where);
          this.$message.success(res.msg);
        })
        .catch((err) => {
          loading.close();
          this.$message.error(err);
        });
    },
    exportData() {
      this.$emit('exportData', this.where);
    }
  },
  created() {}
};
</script>

<style scoped lang="scss">
.stocktaking-detail-search {
  padding: 2px 8px !important;
  overflow: visible !important;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

.stocktaking-detail-toolbar.ele-form-search.el-form--inline {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  max-width: 100%;
  margin: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.stocktaking-detail-toolbar :deep(.el-form-item) {
  flex-shrink: 0;
  margin: 0 8px 0 0;
}

.stocktaking-detail-toolbar-actions :deep(.el-form-item__content) {
  display: inline-flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  gap: 6px;
  max-width: none !important;
}

.stocktaking-detail-toolbar-actions :deep(.el-button) {
  margin: 0;
}

.stocktaking-detail-toolbar-actions :deep(.ele-action) {
  display: inline-flex;
  flex: 0 0 auto;
}
</style>
