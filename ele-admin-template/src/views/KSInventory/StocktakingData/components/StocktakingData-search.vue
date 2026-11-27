<!-- 搜索工具栏：全部横排 -->
<template>
  <div class="spd-panel__body stocktaking-data-search">
    <div
      class="stocktaking-data-toolbar"
      @keyup.enter="search"
    >
      <span class="stocktaking-data-toolbar__label">生成日期</span>
      <el-date-picker
        v-model="where.GENERATE_DATE"
        type="date"
        size="mini"
        style="width: 140px"
        value-format="yyyy-MM-dd"
        placeholder="申领开始日期"
      />
      <el-button size="mini" type="primary" icon="el-icon-search" @click="search">查询</el-button>
      <el-button size="mini" icon="el-icon-refresh" @click="reset">重置</el-button>
      <el-button size="mini" type="primary" icon="el-icon-paperclip" @click="syncData()">同步PDA盘点数据</el-button>
      <el-button size="mini" type="primary" icon="el-icon-refresh" @click="generateData()">生成盘点数据</el-button>
    </div>
  </div>
</template>

<script>
import {
  GenerateStockData,
  syncStocktakingData
} from '@/api/KSInventory/KSInventoryQuery';

const defaultWhere = () => ({
  GENERATE_DATE: ''
});

export default {
  components: {},
  data() {
    return {
      where: defaultWhere(),
      BZ: ''
    };
  },
  computed: {
    styleResponsive() {
      return this.$store.state.theme.styleResponsive;
    }
  },
  methods: {
    search() {
      this.$emit('search', this.where);
    },
    reset() {
      this.where = defaultWhere();
      this.search();
    },
    syncData() {
      const deptCode =
        this.$store.state.user.info?.DeptNow?.Dept_Two_Code || '';
      if (!deptCode) {
        this.$message.warning('未获取到当前科室，请重新登录或切换科室后再试');
        return;
      }
      syncStocktakingData()
        .then((res) => {
          if (res.code != 200) return this.$message.error(res.msg);
          this.$message.success(res.msg);
          this.search();
        })
        .catch((err) => {
          this.$message.error(err?.message || err);
        });
    },
    generateData() {
      const deptCode =
        this.$store.state.user.info?.DeptNow?.Dept_Two_Code || '';
      if (!deptCode) {
        this.$message.warning('未获取到当前科室，请重新登录或切换科室后再试');
        return;
      }
      this.where.TYPE = 1;
      this.where.COUNT = 1;
      this.where.DeptCode = deptCode;
      let data = {
        where: this.where,
        limit: 999999,
        page: 1,
        order: {},
        Nickname: this.$store.state.user.info.Nickname
      };
      this.$confirm('是否生成盘点数据（默认生成当前科室）', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          let loading = this.$messageLoading('正在生成盘点数据...');
          GenerateStockData(data)
            .then((res) => {
              loading.close();
              this.$message.success(res.msg);
              this.reset();
            })
            .catch((err) => {
              loading.close();
              this.$message.error(err?.message || err);
            });
        })
        .catch(() => {});
    }
  }
};
</script>

<style scoped>
.stocktaking-data-search {
  padding: 2px 8px !important;
  width: 100%;
  box-sizing: border-box;
  overflow: visible !important;
}

.stocktaking-data-toolbar {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
}

.stocktaking-data-toolbar__label {
  flex-shrink: 0;
  font-size: 12px;
  color: #606266;
  line-height: 28px;
}

.stocktaking-data-toolbar >>> .el-button {
  flex-shrink: 0;
  margin: 0 !important;
}

.stocktaking-data-toolbar >>> .el-date-editor {
  flex-shrink: 0;
}
</style>
