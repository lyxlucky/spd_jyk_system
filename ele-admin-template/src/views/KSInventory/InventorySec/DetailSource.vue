<template>
  <el-dialog
    :title="history ? '引用历史明细' : '添加科室明细'"
    visible
    width="80%"
    append-to-body
    @close="$emit('close')"
  >
    <div class="filters">
      <el-date-picker
        size="mini"
        v-if="history"
        v-model="dates"
        type="daterange"
        value-format="yyyy-MM-dd"
        start-placeholder="起始日期"
        end-placeholder="结束日期"
      />
      <template v-else>
        <el-input
          size="mini"
          v-for="[key, label] in filters"
          :key="key"
          v-model.trim="form[key]"
          :placeholder="label"
          clearable
          @keyup.enter.native="load(1)"
        />
      </template>
      <el-button
        size="mini"
        type="primary"
        icon="el-icon-search"
        @click="load(1)"
        >查询</el-button
      >
    </div>
    <el-table
      size="mini"
      :data="rows"
      border
      height="380"
      v-loading="loading"
      @selection-change="selection = $event"
    >
      <el-table-column align="center" type="selection" width="50" />
      <el-table-column
        :align="
          key === 'ID'
            ? 'right'
            : ['START_TIME', 'END_TIME', 'CREATE_MAN', 'Unit'].includes(key)
            ? 'center'
            : 'left'
        "
        v-for="[key, label] in columns"
        :key="key"
        :prop="key"
        :label="label"
        min-width="105"
        show-overflow-tooltip
      />
    </el-table>
    <el-pagination
      :current-page="page"
      :total="total"
      :page-size="30"
      layout="total, prev, pager, next"
      @current-change="load"
    />
    <div slot="footer">
      <el-button
        size="mini"
        v-if="!history"
        :disabled="busy || loading"
        @click="save(true)"
        >添加全部科室品种</el-button
      >
      <el-button
        size="mini"
        type="primary"
        :disabled="busy || !selection.length"
        @click="save(false)"
        >添加选中明细</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
  import { post, ids } from './inventory';
  export default {
    props: { history: Boolean, order: Object, dept: [String, Number] },
    data() {
      const filters = [
        ['Varietie_Name', '品种名称'],
        ['Specification_Or_Type', '型号规格'],
        ['APPROVAL_NUMBER', '批准文号'],
        ['Manufacturing_Ent_Name', '生产企业']
      ];
      return {
        filters,
        form: Object.fromEntries(filters.map(([key]) => [key, ''])),
        dates: [],
        columns: this.history
          ? [
              ['ID', '单号'],
              ['START_TIME', '开始日期'],
              ['END_TIME', '结束日期'],
              ['CREATE_MAN', '创建人'],
              ['REARKS', '备注']
            ]
          : [['Varietie_Code_New', '材料编码'], ...filters, ['Unit', '单位']],
        page: 1,
        total: 0,
        rows: [],
        selection: [],
        busy: false,
        loading: false,
        version: 0
      };
    },
    created() {
      this.load(1);
    },
    methods: {
      async load(page) {
        const version = ++this.version;
        this.page = page;
        this.loading = true;
        this.rows = [];
        try {
          const params = { page, size: 30 };
          const [startTime, endTime] = this.dates || [];
          const result = this.history
            ? await post('GetInventorySec', {
                ...params,
                DEPT_TWO_CODE: this.dept,
                startTime,
                endTime
              })
            : await post('/DeptOneBulkCargoAuthVar/getOneAuthVarWithDept', {
                ...params,
                ...this.form,
                Dept_Two_Code: this.dept,
                Enable: '1',
                VAR_ENABLE: '1'
              });
          if (version !== this.version) return;
          this.total = Number(result.total);
          this.rows = result.result.filter(
            (row) => !this.history || String(row.ID) !== String(this.order.ID)
          );
        } catch (err) {
          this.$message.error(err.message);
        } finally {
          if (version === this.version) this.loading = false;
        }
      },
      async save(all) {
        if (this.busy) return;
        this.busy = true;
        try {
          await this.$confirm(
            all ? '将本科室全部品种添加到盘点单？' : '将选中明细添加到盘点单？',
            '确认'
          );
          if (this._isDestroyed) return;
          const params = {
            INVENTORYSEC_ID: this.order.ID,
            STATE: this.order.STATE,
            DEPT_TWO_CODE: this.dept
          };
          if (this.history)
            await post('QuoteInSecByDetail', {
              ...params,
              ID: ids(this.selection)
            });
          else if (all) await post('AddInventorySecDetailAll', params);
          else
            await post('AddInventorySecDetail', {
              ...params,
              json: JSON.stringify(this.selection)
            });
          this.$emit('saved');
        } catch (err) {
          if (err instanceof Error) this.$message.error(err.message);
        } finally {
          this.busy = false;
        }
      }
    }
  };
</script>
<style scoped>
  .filters {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }
  .filters .el-input {
    width: 160px;
  }
</style>
