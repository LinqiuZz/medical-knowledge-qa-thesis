<script setup>
import { ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { getCoreRowModel, getSortedRowModel, useVueTable } from '@tanstack/vue-table'
import { ToggleGroupRoot, ToggleGroupItem } from 'reka-ui'
import { ArrowUpDown, ArrowUp, ArrowDown } from '@lucide/vue'

const props = defineProps({ rows: { type: Array, required: true } })
const compact = useMediaQuery('(max-width: 760px)')
const metric = ref('coverage')
const columns = [
  { accessorKey: 'method', header: '评分方法', enableSorting: false },
  { accessorKey: 'rate', header: '完整回答率' },
  { accessorKey: 'two', header: '两跳', enableSorting: false },
  { accessorKey: 'three', header: '三跳', enableSorting: false },
  { accessorKey: 'map', header: 'MAP' },
  { accessorKey: 'p50', header: 'P50' },
  { accessorKey: 'p95', header: 'P95' },
]
const table = useVueTable({
  get data() {
    return props.rows
  },
  columns,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  enableMultiSort: false,
})
watch(
  [compact, metric],
  () => {
    const coverage = !compact.value || metric.value === 'coverage'
    const timing = !compact.value || metric.value === 'timing'
    table.setColumnVisibility({
      rate: coverage,
      two: coverage,
      three: coverage,
      map: timing,
      p50: timing,
      p95: timing,
    })
    table.resetSorting()
  },
  { immediate: true },
)
watch(
  () => props.rows,
  () => table.resetSorting(),
)
function format(cell) {
  const value = cell.getValue()
  if (cell.column.id === 'map') return value.toFixed(4)
  if (['p50', 'p95'].includes(cell.column.id)) return value.toFixed(2) + ' ms'
  return value
}
</script>
<template>
  <ToggleGroupRoot
    v-if="compact"
    type="single"
    class="workspace-switch"
    aria-label="显示指标"
    :model-value="metric"
    @update:model-value="metric = $event || metric"
  >
    <ToggleGroupItem value="coverage">回答完整度</ToggleGroupItem>
    <ToggleGroupItem value="timing">排序与耗时</ToggleGroupItem>
  </ToggleGroupRoot>
  <div class="tablewrap">
    <table aria-label="评分方法对照">
      <thead>
        <tr v-for="group in table.getHeaderGroups()" :key="group.id">
          <th
            v-for="{ column } in group.headers"
            :key="column.id"
            scope="col"
            :aria-sort="
              column.getIsSorted() === 'asc'
                ? 'ascending'
                : column.getIsSorted() === 'desc'
                  ? 'descending'
                  : undefined
            "
          >
            <button v-if="column.getCanSort()" type="button" @click="column.toggleSorting()">
              {{ column.columnDef.header }}
              <component
                :is="
                  column.getIsSorted() === 'asc' ? ArrowUp : column.getIsSorted() ? ArrowDown : ArrowUpDown
                "
                :size="13"
              />
            </button>
            <template v-else>{{ column.columnDef.header }}</template>
          </th>
        </tr>
      </thead>
      <tbody id="scores">
        <tr
          v-for="row in table.getRowModel().rows"
          :key="row.id"
          :class="{ trained: row.original.arm === 'trained' }"
        >
          <td v-for="cell in row.getVisibleCells()" :key="cell.id">
            <div v-if="cell.column.id === 'rate'" class="rate-cell">
              <progress
                :max="row.original.count"
                :value="row.original.complete"
                aria-label="完整回答数"
              ></progress>
              <span
                >{{ ((100 * row.original.complete) / row.original.count).toFixed(1) }}%　{{
                  row.original.total
                }}</span
              >
            </div>
            <template v-else>{{ format(cell) }}</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
