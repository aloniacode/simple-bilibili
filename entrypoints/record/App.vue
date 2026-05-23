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
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Chart } from '@antv/g2'

const { theme, toggle } = useTheme()

const timeData = ref<TimeOfDay[]>([])
const chartRef = ref<HTMLCanvasElement | null>(null)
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
  })

  chart.interaction('tooltip', {
    render: (_e: unknown, { title, items }: { title: string; items?: Array<{ value: number }> }) => {
      const value = items?.[0]?.value ?? 0
      return `<div style="padding:8px 12px;background:hsl(var(--card));color:hsl(var(--card-foreground));border-radius:6px;font-size:14px">${title}: ${formatTime(value)}</div>`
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
      <div class="flex justify-end items-center gap-3">
        <Button variant="ghost" size="icon" @click="toggle" :title="theme === 'light' ? '切换深色模式' : '切换浅色模式'">
          <Icon :icon="theme === 'light' ? sunIcon : moonIcon" class="w-5 h-5" />
        </Button>
        <a href="https://github.com/Time1sMoney/simple-bilibili" target="_blank">
          <Button variant="ghost" size="icon">
            <Icon :icon="githubIcon" class="w-5 h-5" />
          </Button>
        </a>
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
          <canvas ref="chartRef"></canvas>
        </div>
      </Card>

      <p class="text-center text-sm text-muted-foreground pb-8">
        *仅显示最近30天的数据
      </p>
    </div>
  </div>
</template>
