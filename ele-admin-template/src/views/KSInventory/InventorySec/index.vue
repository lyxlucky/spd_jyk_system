<template>
  <main class="ele-body spd-page inventory-page" v-loading="busy">
    <section class="spd-panel"
      ><header class="spd-panel__head">盘点单列表</header
      ><div class="spd-panel__body">
        <div class="bar">
          <label class="field"
            ><span>创建日期</span
            ><el-date-picker
              size="mini"
              v-model="dates"
              type="daterange"
              value-format="yyyy-MM-dd"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
          /></label>
          <el-button
            size="mini"
            type="primary"
            icon="el-icon-search"
            @click="loadOrders(1)"
            >查询</el-button
          >
          <el-button
            size="mini"
            icon="el-icon-plus"
            :disabled="!dept"
            @click="createOrder"
            >创建</el-button
          >
          <el-button size="mini" :disabled="!checked.length" @click="submit"
            >提交</el-button
          >
        </div>
        <ele-pro-table
          size="mini"
          :need-page="false"
          :toolkit="['columns']"
          tool-class="inventory-column-tool"
          cache-key="InventorySecOrders"
          :columns="orderColumns"
          style="width: 100%"
          :datasource="orders"
          height="clamp(145px, 21vh, 240px)"
          border
          highlight-current-row
          @row-click="choose"
          @selection-change="checked = $event"
        >
          <template #range="{ row }"
            >{{ day(row.START_TIME) }} 至 {{ day(row.END_TIME) }}</template
          ><template #state="{ row }">{{ states[row.STATE] }}</template
          ><template #action="{ row }"
            ><el-button
              size="mini"
              type="text"
              :disabled="!draft(row)"
              @click.stop="removeOrder(row)"
              >删除</el-button
            ></template
          ></ele-pro-table
        >
        <el-pagination
          :total="count"
          :current-page="page"
          :page-size="30"
          layout="total,prev,pager,next"
          @current-change="loadOrders"
        /> </div
    ></section>
    <section class="spd-panel"
      ><header class="spd-panel__head"
        >盘点明细
        <span v-if="order" class="spd-panel__head-meta"
          >单号 {{ order.ID }}</span
        ></header
      ><div class="spd-panel__body">
        <div class="bar">
          <label class="field" v-for="(label, key) in filters" :key="key">
            <span>{{ label }}</span
            ><el-input
              size="mini"
              v-model.trim="form[key]"
              clearable
              @keyup.enter.native="loadDetails(1)"
            />
          </label>
          <label class="field" v-for="(label, key) in flags" :key="key">
            <span>{{ label }}</span>
            <el-select size="mini" v-model="form[key]" @change="loadDetails(1)">
              <el-option label="全部" value="" /><el-option
                label="是"
                value="1"
              /><el-option label="否" value="0" />
            </el-select>
          </label>
          <el-button
            size="mini"
            type="primary"
            icon="el-icon-search"
            @click="loadDetails(1)"
            >查询</el-button
          >
        </div>
        <div class="bar">
          <el-button
            size="mini"
            :disabled="!editable"
            @click="source = 'catalog'"
            >添加科室明细</el-button
          >
          <el-button
            size="mini"
            :disabled="!editable"
            @click="source = 'history'"
            >引用历史明细</el-button
          >
          <el-button
            size="mini"
            :disabled="!editable"
            @click="
              change('yrDeptTwoKc', {}, '引用二级库库存并覆盖当前盘点库存数？')
            "
            >引用二级库库存</el-button
          >
          <el-dropdown
            :key="order && order.STATE"
            :disabled="!order"
            trigger="click"
            placement="bottom-start"
          >
            <el-button size="mini" :disabled="!order">
              导入/导出<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                :disabled="!editable"
                @click.native="editable && $refs.file.click()"
              >
                导入
              </el-dropdown-item>
              <el-dropdown-item @click.native="order && download()">
                导出 Excel
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <input
            ref="file"
            hidden
            type="file"
            accept=".xls,.xlsx"
            @change="upload"
          />
          <el-button
            size="mini"
            :disabled="!editable || !selected.length"
            @click="
              change(
                'DelInventorySecDetail',
                { ID: ids(selected) },
                '剔除选中的明细？'
              )
            "
            >剔除</el-button
          >
          <el-link
            class="guide"
            type="primary"
            icon="el-icon-download"
            :href="guide"
            target="_blank"
            >下载操作指引</el-link
          >
        </div>
        <ele-pro-table
          size="mini"
          :need-page="false"
          :toolkit="['columns']"
          tool-class="inventory-column-tool"
          cache-key="InventorySecDetails"
          :columns="lineColumns"
          style="width: 100%"
          :datasource="lines"
          border
          :empty-text="order ? '暂无盘点明细' : '请先选择上方盘点单'"
          height="clamp(180px, 30vh, 360px)"
          @selection-change="selected = $event"
        >
          <template #action="{ row }">
            <el-button
              size="mini"
              type="text"
              :disabled="!editable"
              @click="startEdit(row)"
              >修改</el-button
            >
            <el-button
              size="mini"
              type="text"
              :disabled="!editable"
              @click="correct(row)"
              >修正</el-button
            >
          </template></ele-pro-table
        >
        <el-pagination
          :total="lineCount"
          :current-page="linePage"
          :page-size="30"
          layout="total,prev,pager,next"
          @current-change="loadDetails"
        /> </div
    ></section>
    <detail-source
      v-if="source && editable"
      :order="order"
      :dept="dept"
      :history="source === 'history'"
      @close="source = ''"
      @saved="
        source = '';
        loadDetails(1);
      "
    />
    <el-dialog v-if="edit" title="修改盘点明细" visible @close="edit = null">
      <el-form label-width="145px">
        <el-form-item label="已结算未使用库存"
          ><el-input-number v-model="edit.NO_USE_COUNT" :precision="0"
        /></el-form-item>
        <el-form-item label="修正数量"
          ><el-input-number v-model="edit.XZ_COUNT" :precision="0"
        /></el-form-item>
        <el-form-item label="出入库是否相符"
          ><el-radio-group v-model="edit.IS_WAREHOUS"
            ><el-radio label="1">是</el-radio
            ><el-radio label="0">否</el-radio></el-radio-group
          ></el-form-item
        >
        <el-form-item label="说明"
          ><el-input v-model="edit.REARKS"
        /></el-form-item>
      </el-form>
      <el-button
        size="mini"
        slot="footer"
        type="primary"
        :loading="busy"
        @click="change('UpInventorySecDetail', edit)"
        >保存</el-button
      >
    </el-dialog>
  </main>
</template>
<script>
  import DetailSource from './DetailSource.vue';
  import { post, ids, detailColumns, displayDetail } from './inventory';
  import { getStaticBaseUrl } from '@/config/setting';

  function detailAlign(prop) {
    if (['INVENTORYSEC_ID', 'UNIT', 'matchesStock'].includes(prop))
      return 'center';
    if (
      [
        'MATERIAL_CODE',
        'CONSUMABLENAME',
        'MODEL',
        'MANUFACTUR_ENTERPRISE',
        'REARKS'
      ].includes(prop)
    )
      return 'left';
    return 'right';
  }

  export default {
    name: 'InventorySec',
    components: { DetailSource },
    data() {
      const filters = {
        MATERIAL_CODE: '耗材编码',
        CONSUMABLENAME: '耗材名称',
        MANUFACTUR_ENTERPRISE: '生产企业'
      };
      const flags = { IS_WAREHOUS: '出入库相符', InSecStock_All0: '数据为零' };
      return {
        filters,
        flags,
        form: Object.fromEntries(
          Object.keys({ ...filters, ...flags }).map((key) => [key, ''])
        ),
        dates: [],
        orders: [],
        lines: [],
        checked: [],
        selected: [],
        order: null,
        edit: null,
        source: '',
        busy: false,
        count: 0,
        lineCount: 0,
        page: 1,
        linePage: 1,
        headVersion: 0,
        detailVersion: 0,
        states: ['新建', '已提交', '已审核', '审核未通过'],
        columns: detailColumns,
        orderColumns: [
          {
            type: 'selection',
            columnKey: 'selection',
            label: '选择',
            width: 45,
            align: 'center',
            selectable: this.draft
          },
          { prop: 'ID', label: '单号', align: 'right' },
          { prop: 'DEPT_TWO_NAME', label: '科室名称' },
          {
            prop: 'START_TIME',
            slot: 'range',
            label: '库存时间范围',
            minWidth: 180,
            align: 'center'
          },
          { prop: 'REARKS', label: '备注', showOverflowTooltip: true },
          {
            prop: 'CREATE_DATE',
            label: '创建日期',
            minWidth: 150,
            align: 'center'
          },
          { prop: 'CREATE_MAN', label: '创建人', align: 'center' },
          { prop: 'STATE', slot: 'state', label: '状态', align: 'center' },
          {
            columnKey: 'action',
            slot: 'action',
            label: '操作',
            align: 'center',
            width: 100
          }
        ],
        lineColumns: [
          {
            type: 'selection',
            columnKey: 'selection',
            label: '选择',
            width: 45,
            align: 'center'
          },
          ...detailColumns.map(([prop, label]) => {
            const column = {
              prop,
              label,
              align: detailAlign(prop),
              showOverflowTooltip: true
            };
            if (prop === 'INVENTORYSEC_ID') return { ...column, width: 80 };
            return {
              ...column,
              minWidth: Math.max(
                90,
                label.length * 14 + 30,
                ['CONSUMABLENAME', 'MANUFACTUR_ENTERPRISE'].includes(prop)
                  ? 168
                  : 0
              )
            };
          }),
          {
            columnKey: 'action',
            slot: 'action',
            label: '操作',
            align: 'center',
            width: 100,
            fixed: 'right'
          }
        ],
        guide: getStaticBaseUrl() + '/SLZY/pdbzy.zip'
      };
    },
    computed: {
      dept() {
        return this.$store.state.user.info?.DeptNow?.Dept_Two_Code;
      },
      editable() {
        return this.order && this.draft(this.order);
      }
    },
    watch: {
      dept: {
        immediate: true,
        handler() {
          this.loadOrders(1);
        }
      }
    },
    methods: {
      ids,
      day(value) {
        return String(value || '').slice(0, 10);
      },
      draft(row) {
        return String(row.STATE) === '0';
      },
      choose(row) {
        this.order = row;
        this.source = '';
        this.edit = null;
        this.loadDetails(1);
      },
      async loadOrders(page) {
        const version = ++this.headVersion;
        this.orders = [];
        this.count = 0;
        this.checked = [];
        this.page = page;
        this.choose(null);
        if (!this.dept) return;
        const [startTime, endTime] = this.dates || [];
        try {
          const data = await post('GetInventorySec', {
            DEPT_TWO_CODE: this.dept,
            startTime,
            endTime,
            page,
            size: 30
          });
          if (version === this.headVersion) {
            this.orders = data.result;
            this.count = Number(data.total);
          }
        } catch (err) {
          this.$message.error(err.message);
        }
      },
      queryDetails(page, size) {
        return post('GetInventorySecDetail', {
          ...this.form,
          INVENTORYSEC_ID: this.order.ID,
          page,
          size
        });
      },
      async loadDetails(page) {
        const version = ++this.detailVersion;
        this.lines = [];
        this.selected = [];
        this.lineCount = 0;
        this.linePage = page;
        if (!this.order) return;
        try {
          const data = await this.queryDetails(page, 30);
          if (version === this.detailVersion) {
            this.lines = data.result.map(displayDetail);
            this.lineCount = Number(data.total);
          }
        } catch (err) {
          this.$message.error(err.message);
        }
      },
      async change(action, params, question, header = false) {
        if (this.busy || !this.dept || (!header && !this.editable)) return;
        const dept = this.dept,
          order = this.order;
        this.busy = true;
        try {
          if (question) await this.$confirm(question, '确认');
          if (dept !== this.dept || (!header && order !== this.order)) return;
          const data = await post(action, {
            DEPT_TWO_CODE: dept,
            INVENTORYSEC_ID: order?.ID,
            STATE: header ? undefined : order?.STATE,
            ...params
          });
          this.$message.success(data.msg || '操作成功');
          this.edit = null;
          if (header) await this.loadOrders(1);
          else await this.loadDetails(this.linePage);
        } catch (err) {
          if (err instanceof Error) this.$message.error(err.message);
        } finally {
          this.busy = false;
        }
      },
      async createOrder() {
        const dept = this.dept;
        try {
          const { value } = await this.$prompt('备注', '创建盘点单');
          if (dept === this.dept)
            await this.change(
              'AddInventory',
              { REARKS: value || '', INVENTORYSEC_DATE: '2023-01-01' },
              null,
              true
            );
        } catch (err) {
          if (err instanceof Error) this.$message.error(err.message);
        }
      },
      submit() {
        return this.change(
          'InSec_Audit',
          { ID: ids(this.checked), state: '1' },
          '提交选中的盘点单？',
          true
        );
      },
      removeOrder(row) {
        return this.change(
          'DelInventorySec',
          { ID: row.ID, state: row.STATE },
          '删除盘点单 ' + row.ID + '？',
          true
        );
      },
      startEdit(row) {
        this.edit = { ...row, IS_WAREHOUS: String(row.IS_WAREHOUS) };
      },
      async correct(row) {
        const order = this.order;
        try {
          const { value } = await this.$prompt('修正数量', '修正', {
            inputValue: String(row.XZ_COUNT || 0),
            inputPattern: /^-?\d+$/,
            inputErrorMessage: '请输入整数'
          });
          if (order === this.order)
            await this.change('UpXZ_Count', { ID: row.ID, XZ_COUNT: value });
        } catch (err) {
          if (err instanceof Error) this.$message.error(err.message);
        }
      },
      upload(event) {
        const file = event.target.files[0];
        event.target.value = '';
        if (file)
          this.change(
            'ImportInventorySecDetail',
            { file },
            '将文件导入当前盘点单？'
          );
      },
      async download() {
        try {
          const { result } = await this.queryDetails(1, 999999);
          const XLSX = await import('xlsx');
          const rows = result
            .map(displayDetail)
            .map((row) => this.columns.map(([key]) => row[key]));
          const sheet = XLSX.utils.aoa_to_sheet([
            this.columns.map(([, label]) => label),
            ...rows
          ]);
          const book = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(book, sheet, '二级库明细');
          XLSX.writeFile(book, '二级库明细.xlsx');
        } catch (err) {
          this.$message.error(err.message);
        }
      }
    }
  };
</script>
<style scoped>
  .spd-panel {
    position: relative;
  }
  .spd-panel__head {
    padding-right: 48px;
  }
  .inventory-page ::v-deep .ele-pro-table {
    position: static;
  }
  .inventory-page ::v-deep .inventory-column-tool {
    position: absolute;
    top: 0;
    right: 12px;
    height: 34px;
    margin: 0;
    padding: 0;
    z-index: 2;
  }
  .inventory-page ::v-deep .ele-pro-table .el-table {
    width: 100%;
  }

  .inventory-page {
    min-width: 0;
    padding: 10px;
  }
  .field {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .field .el-select {
    width: 82px;
  }
  .field .el-date-editor {
    width: 245px;
  }
  .guide {
    margin-left: auto;
    font-size: 12px;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .bar .el-input {
    width: 136px;
  }
  .bar .el-button {
    margin-left: 0;
  }
</style>
