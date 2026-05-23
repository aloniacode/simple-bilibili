<script setup lang="ts">
import { formatTime, getDate } from '@/lib/utils'
import type { TimeOfDay } from '@/types'
import { Icon } from '@iconify/vue'
import clockIcon from '@iconify-icons/tabler/clock'
import chartIcon from '@iconify-icons/tabler/chart-bar'
import { ref, onMounted, onUnmounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const columns = ref(4)
const todayTotalTime = ref(0)

function setColumns(cols: number) {
  columns.value = cols
  browser.storage.local.set({ cols })
}

function openRecordPage() {
  browser.tabs.create({ url: browser.runtime.getURL('record/index.html') })
}

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  browser.storage.local.get('cols').then(({ cols }) => {
    if (cols) columns.value = cols
  })

  const date = getDate()
  timer = setInterval(() => {
    browser.storage.local.get('time').then(({ time }) => {
      if (time) {
        const target = (time as TimeOfDay[]).find((item) => item.date === date)
        if (target) todayTotalTime.value = target.value
      }
    })
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const colOptions = [3, 4, 5]
</script>

<template>
  <div class="w-72 bg-background">
    <!-- Header -->
    <div class="flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-rose-400 to-fuchsia-500">
      <span class="text-lg font-bold text-white">Simple Bilibili</span>
      <code class="text-xs text-white/70">v1.0</code>
    </div>

    <!-- Today's time -->
    <Card class="mx-4 mt-4 p-4">
      <div class="flex items-center gap-3">
        <Icon :icon="clockIcon" class="w-6 h-6 text-primary" />
        <span class="text-sm text-muted-foreground">今日浏览时长</span>
      </div>
      <p class="mt-2 text-2xl font-bold text-center tabular-nums">
        {{ formatTime(todayTotalTime) }}
      </p>
    </Card>

    <!-- Column selector -->
    <Card class="mx-4 mt-3 p-4">
      <div class="flex items-center gap-3 mb-3">
        <Icon :icon="chartIcon" class="w-5 h-5 text-primary" />
        <span class="text-sm text-muted-foreground">首页显示列数</span>
      </div>
      <div class="inline-flex items-center rounded-md border bg-muted p-1 gap-1 w-full">
        <button
          v-for="n in colOptions"
          :key="n"
          :class="cn(
            'flex-1 inline-flex items-center justify-center rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
            columns === n
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )"
          @click="setColumns(n)"
        >
          {{ n }}
        </button>
      </div>
    </Card>

    <!-- Actions -->
    <div class="p-4">
      <Button variant="outline" class="w-full" @click="openRecordPage">
        查看浏览时间记录
      </Button>
    </div>
  </div>
</template>
