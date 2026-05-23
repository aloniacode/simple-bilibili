<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { formatTime } from '@/lib/utils'
import type { TimeOfDay } from '@/types'
import { Icon } from '@iconify/vue'
import clockIcon from '@iconify-icons/tabler/clock'
import chartBarIcon from '@iconify-icons/tabler/chart-bar'
import eyeIcon from '@iconify-icons/tabler/eye'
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
let chart: Chart | null = null

const total = computed(() => timeData.value.reduce((acc, cur) => acc + cur.value, 0))

const average = computed(() => {
  if (timeData.value.length === 0) return 0
  return total.value / timeData.value.length
})

const maxDay = computed(() => {
  if (timeData.value.length === 0) return ''
  let max = timeData.value[0]
  for (let i = 1; i < timeData.value.length; i++) {
    if (timeData.value[i].value > max.value) max = timeData.value[i]
  }
  return max.date
})

const dateRange = computed(() => {
  if (timeData.value.length === 0) return ''
  return `${timeData.value[0].date} 至 ${timeData.value[timeData.value.length - 1].date}`
})

function renderChart() {
  if (!chartRef.value) return
  if (chart) chart.destroy()

  const isDark = theme.value === 'dark'

  chart = new Chart({
    container: chartRef.value,
    autoFit: true,
    height: 500,
  })

  chart.data(timeData.value)

  chart.interval()
    .encode('x', 'date')
    .encode('y', 'value')
    .style('fill', '#FF6699')
    .style('maxWidth', 40)

  chart.axis('x', {
    title: false,
    labelFill: isDark ? '#fff' : '#000',
    labelFormatter: (date: string) => date.substring(date.indexOf('-') + 1),
  })
  chart.axis('y', {
    title: false,
    labelFill: isDark ? '#fff' : '#000',
    labelFormatter: (v: number) => `${Math.round(v / 60)}`,
  })

  chart.interaction('tooltip', {
    render: (_e: unknown, { title, items }: { title: string; items?: Array<{ value: number }> }) => {
      const v = items?.[0]?.value ?? 0
      const mins = Math.floor(v / 60)
      const secs = v % 60
      const time = mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
      return `<div style="padding:8px 12px;background:hsl(var(--card));color:hsl(var(--card-foreground));border-radius:6px;font-size:14px">${title}: ${time}</div>`
    },
  })

  chart.render()
}

watch(timeData, () => {
  nextTick(renderChart)
})

watch(theme, () => {
  if (timeData.value.length > 0) renderChart()
})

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
        .slice(-30)
        .map(([date, value]) => ({ date, value }))

      timeData.value = result
      browser.storage.local.set({ time: result })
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
    timeData.value = result.time || []
    nextTick(renderChart)
  })
})
</script>

<template>
  <div class="min-h-full bg-background">
    <div class="container mx-auto max-w-4xl px-6 py-8 space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" @click="exportData" :disabled="timeData.length === 0">
            <Icon :icon="uploadIcon" class="w-4 h-4 mr-1.5" />导出数据
          </Button>
          <Button variant="outline" size="sm" @click="importData">
            <Icon :icon="downloadIcon" class="w-4 h-4 mr-1.5" />导入数据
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
      <div class="grid grid-cols-3 gap-4">
        <Card class="p-5 flex items-center gap-4">
          <Icon :icon="clockIcon" class="w-8 h-8 text-primary shrink-0" />
          <div>
            <p class="text-sm text-muted-foreground">总时长</p>
            <p class="text-xl font-bold">{{ formatTime(total) }}</p>
          </div>
        </Card>
        <Card class="p-5 flex items-center gap-4">
          <Icon :icon="chartBarIcon" class="w-8 h-8 text-primary shrink-0" />
          <div>
            <p class="text-sm text-muted-foreground">平均每天浏览</p>
            <p class="text-xl font-bold">{{ formatTime(average) }}</p>
          </div>
        </Card>
        <Card v-if="timeData.length > 0" class="p-5 flex items-center gap-4">
          <Icon :icon="eyeIcon" class="w-8 h-8 text-primary shrink-0" />
          <div>
            <p class="text-sm text-muted-foreground">浏览最久的一天</p>
            <p class="text-xl font-bold">{{ maxDay }}</p>
          </div>
        </Card>
      </div>

      <!-- Chart placeholder -->
      <Card class="p-6">
        <div v-if="timeData.length > 0" class="text-center text-sm text-muted-foreground mb-4">
          <span class="font-semibold text-foreground">{{ dateRange }}</span>
          总计 <span class="font-semibold text-foreground">{{ timeData.length }}</span> 天统计数据
          <span>（单位：秒）</span>
        </div>
        <div class="h-[500px]">
          <div ref="chartRef"></div>
        </div>
      </Card>

      <p class="text-center text-sm text-muted-foreground pb-8">
        *仅显示最近30天的数据
      </p>
    </div>
  </div>
</template>
