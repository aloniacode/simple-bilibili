<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { formatTime } from '@/lib/utils'
import type { TimeOfDay } from '@/types'
import { Icon } from '@iconify/vue'
import clockIcon from '@iconify-icons/tabler/clock'
import chartBarIcon from '@iconify-icons/tabler/chart-bar'
import eyeIcon from '@iconify-icons/tabler/eye'
import calendarIcon from '@iconify-icons/tabler/calendar'
import sunIcon from '@iconify-icons/tabler/sun'
import moonIcon from '@iconify-icons/tabler/moon'
import githubIcon from '@iconify-icons/tabler/brand-github'
import downloadIcon from '@iconify-icons/tabler/download'
import uploadIcon from '@iconify-icons/tabler/upload'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Chart } from '@antv/g2'

const { theme, toggle } = useTheme()

const timeData = ref<TimeOfDay[]>([])
const chartRef = ref<HTMLDivElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const importStatus = ref<'idle' | 'success' | 'error'>('idle')
const startDate = ref('')
const endDate = ref('')
let chart: Chart | null = null

const chartData = computed(() => {
  if (!startDate.value || !endDate.value) return timeData.value
  return timeData.value.filter(
    (item) => item.date >= startDate.value && item.date <= endDate.value
  )
})

const total = computed(() => chartData.value.reduce((acc, cur) => acc + cur.value, 0))

const average = computed(() => {
  if (chartData.value.length === 0) return 0
  return total.value / chartData.value.length
})

const maxDay = computed(() => {
  if (chartData.value.length === 0) return ''
  let max = chartData.value[0]
  for (let i = 1; i < chartData.value.length; i++) {
    if (chartData.value[i].value > max.value) max = chartData.value[i]
  }
  return max.date
})

function renderChart() {
  if (!chartRef.value || chartData.value.length === 0) return
  if (chart) {
    chart.destroy()
    chart = null
  }

  const isDark = theme.value === 'dark'

  chart = new Chart({
    container: chartRef.value,
    autoFit: true,
  })

  chart.line()
    .data(chartData.value)
    .encode('x', 'date')
    .encode('y', 'value')
    .style('stroke', '#FF6699')
    .style('lineWidth', 2)

  chart.point()
    .data(chartData.value)
    .encode('x', 'date')
    .encode('y', 'value')
    .style('fill', '#FF6699')
    .style('size', 3)

  chart.axis('x', {
    title: false,
    labelFill: isDark ? '#fff' : '#000',
    labelFormatter: (date: string) => date.substring(date.indexOf('-') + 1),
    tickFilter: (_: unknown, i: number, data: unknown[]) => i % 7 === 0 || i === data.length - 1,
  })
  chart.axis('y', {
    title: false,
    labelFill: isDark ? '#fff' : '#000',
    labelFormatter: (v: number) => `${Math.round(v / 60)}`,
  })

  chart.interaction('tooltip', {
    render: (_e: unknown, { title, items }: { title: string; items?: Array<{ value: number }> }) => {
      const value = items?.[0]?.value ?? 0
      return `<div style="padding:8px 12px;background:hsl(var(--card));color:hsl(var(--card-foreground));border-radius:6px;font-size:14px">${title}: ${formatTime(value)}</div>`
    },
  })

  chart.render()
}

function triggerRender() {
  nextTick(renderChart)
}

watch(chartData, triggerRender)
watch(theme, triggerRender)

function exportData() {
  const blob = new Blob([JSON.stringify(timeData.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `simple-bilibili-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function importData() {
  fileInput.value?.click()
}

function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result as string) as TimeOfDay[]
      if (!Array.isArray(imported) || !imported.every((item) => typeof item.date === 'string' && typeof item.value === 'number')) {
        importStatus.value = 'error'
        return
      }

      const merged = new Map<string, number>()
      for (const entry of timeData.value) {
        merged.set(entry.date, entry.value)
      }
      for (const entry of imported) {
        const existing = merged.get(entry.date)
        merged.set(entry.date, existing ? Math.max(existing, entry.value) : entry.value)
      }

      const result = Array.from(merged.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, value]) => ({ date, value }))

      timeData.value = result
      browser.storage.local.set({ time: result })
      startDate.value = result[0]?.date ?? ''
      endDate.value = result[result.length - 1]?.date ?? ''
      importStatus.value = 'success'
    } catch {
      importStatus.value = 'error'
    }
  }
  reader.readAsText(file)
  input.value = ''
}

onMounted(() => {
  browser.storage.local.get('time').then((result) => {
    const data = (result.time || []) as TimeOfDay[]
    if (data.length > 0) {
      startDate.value = data[0].date
      endDate.value = data[data.length - 1].date
    }
    timeData.value = data
  })
})
</script>

<template>
  <div class="h-screen overflow-hidden bg-background">
    <div class="mx-auto max-w-4xl px-6 py-4 h-full flex flex-col gap-4">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" @click="exportData" :disabled="timeData.length === 0">
            <Icon :icon="downloadIcon" class="w-4 h-4 mr-1.5" />导出数据
          </Button>
          <Button variant="outline" size="sm" @click="importData">
            <Icon :icon="uploadIcon" class="w-4 h-4 mr-1.5" />导入数据
          </Button>
          <input ref="fileInput" type="file" accept=".json" class="hidden" @change="handleFileChange" />
          <span v-if="importStatus === 'success'" class="text-xs text-green-600 dark:text-green-400">导入成功</span>
          <span v-else-if="importStatus === 'error'" class="text-xs text-red-600 dark:text-red-400">导入失败，请检查文件格式</span>
        </div>
        <div class="flex items-center gap-3">
          <Button variant="ghost" size="icon" @click="toggle" :title="theme === 'light' ? '切换深色模式' : '切换浅色模式'">
            <Icon :icon="theme === 'light' ? sunIcon : moonIcon" class="w-5 h-5" />
          </Button>
          <a href="https://github.com/Time1sMoney/simple-bilibili" target="_blank">
            <Button variant="ghost" size="icon">
              <Icon :icon="githubIcon" class="w-5 h-5" />
            </Button>
          </a>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card class="p-4 flex items-center gap-3">
          <Icon :icon="clockIcon" class="w-7 h-7 text-primary shrink-0" />
          <div class="min-w-0">
            <p class="text-xs text-muted-foreground">总时长</p>
            <p class="text-lg font-bold truncate">{{ formatTime(total) }}</p>
          </div>
        </Card>
        <Card class="p-4 flex items-center gap-3">
          <Icon :icon="chartBarIcon" class="w-7 h-7 text-primary shrink-0" />
          <div class="min-w-0">
            <p class="text-xs text-muted-foreground">平均每天浏览</p>
            <p class="text-lg font-bold truncate">{{ formatTime(average) }}</p>
          </div>
        </Card>
        <Card class="p-4 flex items-center gap-3">
          <Icon :icon="eyeIcon" class="w-7 h-7 text-primary shrink-0" />
          <div class="min-w-0">
            <p class="text-xs text-muted-foreground">浏览最久的一天</p>
            <p class="text-lg font-bold truncate">{{ maxDay || '-' }}</p>
          </div>
        </Card>
        <Card class="p-4 flex items-center gap-3">
          <Icon :icon="calendarIcon" class="w-7 h-7 text-primary shrink-0" />
          <div class="min-w-0">
            <p class="text-xs text-muted-foreground">统计天数</p>
            <p class="text-lg font-bold">{{ chartData.length }}</p>
          </div>
        </Card>
      </div>

      <!-- Date Range Filter -->
      <div class="flex items-center justify-center gap-2">
        <label class="text-sm text-muted-foreground shrink-0">日期筛选</label>
        <input
          type="date"
          v-model="startDate"
          :max="endDate"
          class="rounded-md border px-2 py-1 text-sm bg-background text-foreground"
        />
        <span class="text-sm text-muted-foreground">至</span>
        <input
          type="date"
          v-model="endDate"
          :min="startDate"
          class="rounded-md border px-2 py-1 text-sm bg-background text-foreground"
        />
      </div>

      <!-- Chart -->
      <Card class="p-4 flex flex-col flex-1 min-h-0">
        <div v-if="chartData.length === 0" class="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          暂无数据
        </div>
        <template v-else>
          <div class="text-center text-xs text-muted-foreground mb-2 shrink-0">
            {{ chartData[0].date }} 至 {{ chartData[chartData.length - 1].date }}
            &middot; {{ chartData.length }} 天
          </div>
          <div class="flex-1 min-h-0">
            <div ref="chartRef" class="w-full h-full"></div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
