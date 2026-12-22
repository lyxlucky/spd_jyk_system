<template>
  <el-dialog
    title="引用自定义模板"
    :visible="visible"
    width="1120px"
    top="60px"
    :append-to-body="false"
    :modal-append-to-body="false"
    :close-on-click-modal="false"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="plan-pick-dialog">
      <div class="plan-pick-dialog__toolbar">
        <el-input
          v-model="searchName"
          size="mini"
          clearable
          class="plan-pick-dialog__search"
          placeholder="请输入品种编码/品种名称/型号规格/生产企业搜索"
          @keyup.enter.native="search"
        />
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-search"
          :loading="loading"
          @click="search"
        >
          查询
        </el-button>
        <span class="plan-pick-dialog__tip">请勾选要加入申报单的品种</span>
      </div>

      <el-table
        ref="table"
        v-loading="loading"
        :data="rows"
        size="mini"
        border
        stripe
        height="460"
        class="data-table"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="46" align="center" />
        <el-table-column type="index" label="序号" width="55" align="center" />
        <el-table-column
          prop="VARIETIE_CODE_NEW"
          label="材料编码"
          width="145"
          align="center"
          show-overflow-tooltip
        />
        <el-table-column
          prop="VARIETIE_NAME"
          label="品种全称"
          min-width="190"
          show-overflow-tooltip
        />
        <el-table-column
          prop="SPECIFICATION_OR_TYPE"
          label="型号/规格"
          min-width="180"
          show-overflow-tooltip
        />
        <el-table-column prop="UNIT" label="单位" width="70" align="center" />
        <el-table-column
          prop="MANUFACTURING_ENT_NAME"
          label="生产企业名称"
          min-width="190"
          show-overflow-tooltip
        />
        <el-table-column
          prop="StockQty"
          label="散货库存"
          width="90"
          align="center"
        />
        <el-table-column label="是否中标" width="80" align="center">
          <template slot-scope="{ row }">
            {{ bidLabel(row.ZB) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="BIG_BOX_COUNT"
          label="大包装数量"
          width="95"
          align="center"
        />
        <el-table-column
          prop="MIDDLE_PACKAGE_COUNT"
          label="中包装数量"
          width="95"
          align="center"
        />
        <el-table-column label="实际申报数量" width="115" align="center">
          <template slot-scope="{ row }">
            <el-input
              v-model="row._applyQty"
              size="mini"
              class="plan-pick-dialog__qty"
              placeholder="0"
            />
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="plan-pick-dialog__pager"
        background
        small
        layout="total, sizes, prev, pager, next"
        :total="total"
        :current-page="page"
        :page-size="limit"
        :page-sizes="[100, 200, 300, 500, 1000]"
        @size-change="onSizeChange"
        @current-change="onPageChange"
      />
    </div>
    <template slot="footer">
      <el-button size="mini" @click="close">取消</el-button>
      <el-button
        type="primary"
        size="mini"
        :loading="submitting"
        @click="confirm"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { searchAuthVar, keepListDeta } from '@/api/KSInventory/PlanTemplate';

export default {
  name: 'CustomAddDialog',
  props: {
    visible: { type: Boolean, default: false },
    planNumber: { type: String, default: '' },
    deptCode: { type: String, default: '' }
  },
  data() {
    return {
      searchName: '',
      rows: [],
      total: 0,
      page: 1,
      limit: 100,
      loading: false,
      submitting: false,
      selection: []
    };
  },
  watch: {
    visible(value) {
      if (value) {
        this.onOpen();
      }
    }
  },
  methods: {
    onOpen() {
      this.searchName = '';
      this.page = 1;
      this.limit = 100;
      this.selection = [];
      this.load();
    },
    close() {
      this.$emit('update:visible', false);
    },
    normalizeRows(list) {
      return (list || []).map((row) => ({
        ...row,
        _applyQty:
          row.APPLY_QTY == null || row.APPLY_QTY === '' ? 0 : row.APPLY_QTY
      }));
    },
    async load() {
      if (!this.deptCode) {
        this.$message.warning('请先绑定科室');
        return;
      }
      this.loading = true;
      try {
        const res = await searchAuthVar({
          deptCode: this.deptCode,
          searchName: this.searchName,
          page: this.page,
          size: this.limit
        });
        this.rows = this.normalizeRows(res.result);
        this.total = Number(res.total) || 0;
      } catch (error) {
        this.rows = [];
        this.total = 0;
        this.$message.error(error.message || '查询授权品种失败');
      } finally {
        this.loading = false;
      }
    },
    search() {
      this.page = 1;
      this.load();
    },
    onPageChange(page) {
      this.page = page;
      this.load();
    },
    onSizeChange(size) {
      this.limit = size;
      this.page = 1;
      this.load();
    },
    onSelectionChange(selection) {
      this.selection = selection || [];
    },
    bidLabel(value) {
      if (String(value) === '1') return '是';
      if (String(value) === '0') return '否';
      return '未知';
    },
    async confirm() {
      if (!this.selection.length) {
        this.$message.warning('请至少选中一条要添加的数据');
        return;
      }
      for (const row of this.selection) {
        const qty = Number(row._applyQty);
        if (!Number.isFinite(qty) || qty < 0) {
          this.$message.warning('申报数量不能输入负数或空值');
          return;
        }
      }
      if (!this.planNumber) {
        this.$message.warning('请先选择采购计划单号');
        return;
      }
      const payload = this.selection.map((row) => ({
        ENABLE: row.Enable != null ? row.Enable : row.ENABLE || '',
        PLAN_NUMBER: this.planNumber,
        VARIETIE_CODE: row.VARIETIE_CODE || '',
        VARIETIE_NAME: row.VARIETIE_NAME || '',
        SPECIFICATION_OR_TYPE: row.SPECIFICATION_OR_TYPE || '',
        UNIT: row.UNIT || '',
        MANUFACTURING_ENT_NAME: row.MANUFACTURING_ENT_NAME || '',
        APPLY_QTY: Number(row._applyQty) || 0
      }));
      this.submitting = true;
      try {
        const res = await keepListDeta(payload);
        this.$message.success(res.msg || '添加成功');
        this.close();
        this.$emit('added');
      } catch (error) {
        this.$message.error(error.message || '添加失败');
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.plan-pick-dialog__toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.plan-pick-dialog__search {
  width: 420px;
}

.plan-pick-dialog__tip {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
}

.plan-pick-dialog__qty {
  width: 90px;
}

.plan-pick-dialog__pager {
  margin-top: 8px;
  text-align: right;
}
</style>
