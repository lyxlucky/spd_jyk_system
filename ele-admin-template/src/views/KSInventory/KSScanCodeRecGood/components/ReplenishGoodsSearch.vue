<!-- 搜索表单：单行紧凑，避免窄列里乱折行覆盖 -->
<template>
  <el-form
    size="mini"
    :inline="true"
    class="ks-scan-toolbar-form"
    @keyup.enter.native="search"
    @submit.native.prevent
  >
    <el-form-item label="单号">
      <el-input
        clearable
        class="ks-scan-input-no"
        v-model="where.stock_out_distribute_number"
        placeholder="补货单号"
      />
    </el-form-item>
    <el-form-item label="日期">
      <el-date-picker
        v-model="where.delivery_start_date"
        type="date"
        class="ks-scan-date"
        value-format="yyyy-MM-dd"
        placeholder="开始"
        :clearable="false"
      />
    </el-form-item>
    <el-form-item label="-">
      <el-date-picker
        v-model="where.delivery_end_date"
        type="date"
        class="ks-scan-date"
        value-format="yyyy-MM-dd"
        placeholder="结束"
        :clearable="false"
      />
    </el-form-item>
    <el-form-item class="ks-scan-toolbar-actions">
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <el-button type="primary" plain @click="openScanDialog">扫码入库</el-button>
    </el-form-item>

    <el-dialog
      title="扫码入库"
      :visible.sync="scanDialogVisible"
      width="400px"
      append-to-body
      @close="closeScanDialog"
    >
      <el-form size="mini" :model="scanForm" label-width="80px">
        <el-form-item label="扫码内容">
          <el-input
            id="idDistributeNumber"
            clearable
            v-model="DistributeNumber"
            placeholder="请扫码入库"
            ref="scanInput"
          />
        </el-form-item>
        <el-form-item label="库区">
          <el-select
            v-model="scanForm.region"
            placeholder="请选择库区"
            style="width: 100%"
            :loading="regionLoading"
            :disabled="!regions.length"
            clearable
          >
            <el-option
              v-for="region in regions"
              :key="region.value"
              :label="region.label"
              :value="region.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" @click="closeScanDialog">取消</el-button>
        <el-button size="mini" type="primary" @click="confirmScan">确定</el-button>
      </div>
    </el-dialog>
  </el-form>
</template>

<script>
  import { DeptReceivingScanOrder } from '@/api/KSInventory/KSInventoryQuery';
  import { getDeptTwoRegion } from '@/api/KSInventory/KSDepartmentalPlan';

  const getDefaultDateRange = () => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 14);
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    return [formatDate(startDate), formatDate(today)];
  };

  export default {
    data() {
      const range = getDefaultDateRange();
      return {
        where: {
          stock_out_distribute_number: '',
          delivery_start_date: range[0],
          delivery_end_date: range[1]
        },
        DistributeNumber: null,
        scanDialogVisible: false,
        scanForm: {
          region: ''
        },
        regions: [],
        regionLoading: false
      };
    },
    methods: {
      search() {
        this.$emit('search', { ...this.where });
      },
      reset() {
        const range = getDefaultDateRange();
        this.where = {
          stock_out_distribute_number: '',
          delivery_start_date: range[0],
          delivery_end_date: range[1]
        };
        this.search();
      },
      async fetchRegions() {
        this.regionLoading = true;
        try {
          const res = await getDeptTwoRegion({
            deptTwoCode: this.$store.state.user.info.DeptNow.Dept_Two_Code,
            type: 0,
            account: this.$store.state.user.info.UserName
          });
          if (res && res.result) {
            this.regions = res.result.map((item) => ({
              label: item.REGION_NAME,
              value: item.REGION_CODE
            }));
          }
        } catch (error) {
          this.$message.error('获取库区列表失败');
          console.error('获取库区列表失败:', error);
        } finally {
          this.regionLoading = false;
        }
      },
      openScanDialog() {
        this.scanDialogVisible = true;
        this.fetchRegions();
        this.$nextTick(() => {
          if (this.$refs.scanInput) this.$refs.scanInput.focus();
        });
      },
      closeScanDialog() {
        this.scanDialogVisible = false;
        this.DistributeNumber = '';
        this.scanForm.region = '';
      },
      confirmScan() {
        if (!this.DistributeNumber) {
          this.$message.warning('请输入扫码内容');
          return;
        }
        this.onSubmit();
      },
      onSubmit() {
        const loading = this.$messageLoading('正在处理中...');
        var data = {
          DistributeNumber: this.DistributeNumber,
          REGION_CODE: this.scanForm.region || ''
        };
        DeptReceivingScanOrder(data)
          .then((res) => {
            loading.close();
            this.scanDialogVisible = false;
            this.$emit('search', { ...this.where });
            this.$alert(res.msg, '提示', {
              confirmButtonText: '确定',
              type: 'success'
            });
            this.DistributeNumber = '';
          })
          .catch((err) => {
            loading.close();
            this.$alert(err, '提示', {
              confirmButtonText: '确定',
              type: 'error'
            });
            this.DistributeNumber = '';
          });
      }
    }
  };
</script>

<style scoped lang="scss">
.ks-scan-toolbar-form {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  width: 100%;
  min-width: 0;
  margin: 0;
}

.ks-scan-toolbar-form :deep(.el-form-item) {
  display: inline-flex;
  align-items: center;
  margin: 0 6px 0 0;
  flex-shrink: 0;
}

.ks-scan-toolbar-form :deep(.el-form-item__label) {
  padding: 0 4px 0 0;
  line-height: 28px;
  font-size: 12px;
  color: #606266;
}

.ks-scan-toolbar-form :deep(.el-form-item__content) {
  line-height: 28px;
}

.ks-scan-input-no {
  width: 100px;
}

.ks-scan-date {
  width: 118px;
}

.ks-scan-date :deep(.el-input__inner) {
  padding-left: 28px;
  padding-right: 8px;
}

.ks-scan-toolbar-actions :deep(.el-form-item__content) {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;
}

.ks-scan-toolbar-actions :deep(.el-button) {
  margin: 0;
  padding: 5px 8px;
}
</style>
