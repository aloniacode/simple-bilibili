# WXT + Vue + shadcn-vue 重构实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Simple Bilibili Chrome 插件从 React + Vite 迁移到 WXT + Vue 3 + shadcn-vue，保留所有现有功能。

**Architecture:** 使用 WXT 框架的 entrypoints 约定管理 Chrome 扩展入口点，Vue 3 Composition API 构建 UI，shadcn-vue 提供组件样式，@antv/g2 替代 Recharts 做数据可视化。

**Tech Stack:** WXT、Vue 3、TypeScript、shadcn-vue、Tailwind CSS v3、@antv/g2、@iconify/vue + Tabler Icons

**注:** Tailwind 使用 v3 版本以确保与 shadcn-vue 的完全兼容性（shadcn-vue 的 CSS 变量主题系统基于 v3 的 @layer 约定）。

---

### Task 1: 清理旧项目文件并初始化 WXT 项目

**Files:**
- Delete: `vite.config.js`, `postcss.config.js`, `tsconfig.json`, `tailwind.config.js`
- Delete: `html/popup.html`, `html/record.html`
- Delete: `src/` 目录（所有 React 文件）
- Create: `wxt.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Modify: `package.json`

- [ ] **Step 1: 删除旧的构建配置和源码**

```bash
rm vite.config.js postcss.config.js tsconfig.json tailwind.config.js
rm -rf html src
```

- [ ] **Step 2: 创建新的 package.json**

```json
{
  "name": "simple-bilibili",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "wxt",
    "dev:firefox": "wxt -b firefox",
    "build": "wxt build",
    "build:firefox": "wxt build -b firefox",
    "zip": "wxt zip",
    "zip:firefox": "wxt zip -b firefox"
  },
  "dependencies": {
    "vue": "^3.5.13",
    "recharts": "^2.12.7"
  },
  "devDependencies": {
    "wxt": "^0.19.0",
    "@wxt-dev/module-vue": "^0.0.3",
    "@iconify/vue": "^4.2.0",
    "@iconify-icons/tabler": "^1.2.95",
    "typescript": "^5.6.0",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.4.47",
    "autoprefixer": "^10.4.20",
    "tailwindcss-animate": "^1.0.7",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0",
    "lucide-vue-next": "^0.460.0",
    "radix-vue": "^1.9.0"
  }
}
```

- [ ] **Step 3: 安装依赖**

```bash
pnpm install
```

Expected: 安装成功，无错误

- [ ] **Step 4: 创建 wxt.config.ts**

```ts
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: 'Simple Bilibili',
    version: '1.0',
    description: "A simple Chrome extension to rewrite bilibili's homepage layout.",
    permissions: ['webRequest', 'storage', 'scripting', 'activeTab', 'tabs'],
    host_permissions: ['https://*.bilibili.com/*'],
    icons: {
      '16': 'public/icons/icon16.png',
      '48': 'public/icons/icon48.png',
      '128': 'public/icons/icon128.png',
    },
    action: {
      default_popup: 'popup/index.html',
      default_icon: 'public/icons/icon48.png',
      default_title: 'Simple Bilibili',
    },
  },
});
```

- [ ] **Step 5: 创建 tsconfig.json**

```json
{
  "extends": "./.wxt/tsconfig.json",
  "compilerOptions": {
    "strict": true,
    "jsx": "preserve",
    "jsxImportSource": "vue",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

- [ ] **Step 6: 创建 tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './entrypoints/**/*.{vue,ts,html}',
    './components/**/*.{vue,ts}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
```

- [ ] **Step 7: 创建 postcss.config.js**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 8: 提交**

```bash
git add -A
git commit -m "chore: initialize WXT + Vue project, remove old React/Vite files"
```

---

### Task 2: 创建类型定义和工具函数

**Files:**
- Create: `types/index.ts`
- Create: `lib/utils.ts`

- [ ] **Step 1: 创建 types/index.ts**

```ts
export interface TimeOfDay {
  date: string
  value: number
}

export type Time = TimeOfDay[]
```

- [ ] **Step 2: 创建 lib/utils.ts**

```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}-${month}-${day}`
}

export function formatTime(time: number): string {
  let h = 0, m = 0, s = 0
  h = Math.floor(time / 3600)
  time %= 3600
  m = Math.floor(time / 60)
  time %= 60
  s = Math.floor(time)
  return (h > 0 ? h + '时' : '') + (m > 0 ? m + '分' : '') + s + '秒'
}
```

- [ ] **Step 3: 提交**

```bash
git add types/index.ts lib/utils.ts
git commit -m "feat: add type definitions and utility functions"
```

---

### Task 3: 创建 composables

**Files:**
- Create: `composables/useStorage.ts`
- Create: `composables/useTheme.ts`

- [ ] **Step 1: 创建 composables/useStorage.ts**

```ts
import { ref, watch, type Ref } from 'vue'

export function useStorage<T>(key: string, defaultValue: T): Ref<T> {
  const data = ref<T>(defaultValue) as Ref<T>

  chrome.storage.local.get(key).then((result) => {
    if (result[key] !== undefined) {
      data.value = result[key]
    }
  })

  const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
    if (key in changes) {
      data.value = changes[key].newValue
    }
  }
  chrome.storage.local.onChanged.addListener(listener)

  watch(data, (newVal) => {
    chrome.storage.local.set({ [key]: newVal })
  }, { deep: true })

  return data
}
```

- [ ] **Step 2: 创建 composables/useTheme.ts**

```ts
import { watchEffect } from 'vue'
import { useStorage } from './useStorage'
import type { Ref } from 'vue'

export function useTheme(): { theme: Ref<'light' | 'dark'>, toggle: () => void } {
  const theme = useStorage<'light' | 'dark'>('theme', 'light')

  watchEffect(() => {
    const root = document.documentElement
    if (theme.value === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  })

  function toggle() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  return { theme, toggle }
}
```

- [ ] **Step 3: 提交**

```bash
git add composables/
git commit -m "feat: add useStorage and useTheme composables"
```

---

### Task 4: 设置 shadcn-vue 的基础样式和组件

**Files:**
- Create: `assets/css/tailwind.css`
- Create: `components/ui/button/Button.vue`
- Create: `components/ui/button/index.ts`
- Create: `components/ui/card/Card.vue`
- Create: `components/ui/card/index.ts`
- Create: `components/ui/toggle/Toggle.vue`
- Create: `components/ui/toggle/index.ts`

- [ ] **Step 1: 创建 assets/css/tailwind.css  (shadcn-vue 主题 CSS 变量)**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 346.8 77.2% 49.8%;
    --primary-foreground: 355.7 100% 97.3%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 346.8 77.2% 49.8%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 20 14.3% 4.1%;
    --foreground: 0 0% 95%;
    --card: 24 9.8% 10%;
    --card-foreground: 0 0% 95%;
    --popover: 0 0% 9%;
    --popover-foreground: 0 0% 95%;
    --primary: 346.8 77.2% 49.8%;
    --primary-foreground: 355.7 100% 97.3%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 15%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 12 6.5% 15.1%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 85.7% 97.3%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 346.8 77.2% 49.8%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 2: 创建 components/ui/button/Button.vue**

```vue
<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface Props {
  variant?: VariantProps<typeof buttonVariants>['variant']
  size?: VariantProps<typeof buttonVariants>['size']
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
})
</script>

<template>
  <button :class="cn(buttonVariants({ variant: props.variant, size: props.size }), props.class)">
    <slot />
  </button>
</template>
```

- [ ] **Step 3: 创建 components/ui/button/index.ts**

```ts
export { default as Button } from './Button.vue'
```

- [ ] **Step 4: 创建 components/ui/card/Card.vue**

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div :class="cn('rounded-lg border bg-card text-card-foreground shadow-sm', props.class)">
    <slot />
  </div>
</template>
```

- [ ] **Step 5: 创建 components/ui/card/index.ts**

```ts
export { default as Card } from './Card.vue'
```

- [ ] **Step 6: 创建 components/ui/toggle/Toggle.vue**

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'
import { Toggle as TogglePrimitive } from 'radix-vue'
import { cva, type VariantProps } from 'class-variance-authority'

const toggleVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-3',
        sm: 'h-9 px-2.5',
        lg: 'h-11 px-5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface Props {
  variant?: VariantProps<typeof toggleVariants>['variant']
  size?: VariantProps<typeof toggleVariants>['size']
  class?: string
  pressed?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
  pressed: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:pressed': [value: boolean]
}>()
</script>

<template>
  <TogglePrimitive
    :class="cn(toggleVariants({ variant: props.variant, size: props.size }), props.class)"
    :pressed="props.pressed"
    :disabled="props.disabled"
    @update:pressed="emit('update:pressed', $event)"
  >
    <slot />
  </TogglePrimitive>
</template>
```

- [ ] **Step 7: 创建 components/ui/toggle/index.ts**

```ts
export { default as Toggle } from './Toggle.vue'
```

- [ ] **Step 8: 提交**

```bash
git add assets/css/tailwind.css components/ui/
git commit -m "feat: set up shadcn-vue base styles and components (Button, Card, Toggle)"
```

---

### Task 5: 实现 Background Service Worker

**Files:**
- Create: `entrypoints/background.ts`

- [ ] **Step 1: 创建 entrypoints/background.ts**

```ts
import { getDate } from '@/lib/utils'
import type { TimeOfDay } from '@/types'

export default defineBackground(() => {
  let totalTime = 0
  const date = getDate()

  function init() {
    const todayDefault = { date, value: 0 }

    browser.storage.local.get('time').then(({ time }) => {
      if (time) {
        const target = (time as TimeOfDay[]).find((item) => item.date === date)
        if (target) {
          totalTime = target.value
          return
        }
        if (time.length >= 30) {
          time.shift()
        }
        time.push(todayDefault)
        browser.storage.local.set({ time })
      } else {
        browser.storage.local.set({ time: [todayDefault] })
      }
    })

    browser.runtime.onMessage.addListener((request) => {
      if ((request as { type: string }).type === 'PAGE_RECORD_TIME') {
        totalTime++
      }
    })

    setInterval(() => {
      browser.storage.local.get('time').then(({ time }) => {
        if (time) {
          const target = (time as TimeOfDay[]).find((item) => item.date === date)
          if (target) {
            target.value = totalTime
            browser.storage.local.set({ time })
          }
        }
      })
    }, 1000 * 10)

    browser.webRequest.onCompleted.addListener(
      (details) => {
        browser.tabs.sendMessage(details.tabId, 'RECOMMEND_REQUEST_COMPLETE')
      },
      {
        urls: ['https://api.bilibili.com/x/web-interface/wbi/index/top/feed/rcmd*'],
      },
    )
  }

  init()
})
```

- [ ] **Step 2: 验证构建**

```bash
pnpm build
```

Expected: 构建成功，dist 目录下生成 background.js

- [ ] **Step 3: 提交**

```bash
git add entrypoints/background.ts
git commit -m "feat: implement background service worker"
```

---

### Task 6: 实现 Content Scripts

**Files:**
- Create: `entrypoints/homepage.content.ts`
- Create: `entrypoints/homepage_inject.css`
- Create: `entrypoints/recorder.content.ts`

- [ ] **Step 1: 创建 entrypoints/homepage.content.ts**

```ts
import './homepage_inject.css'

export default defineContentScript({
  matches: ['https://www.bilibili.com/', 'https://www.bilibili.com/?*'],
  main() {
    let hasFocus = false
    const header = document.querySelector('.bili-header__bar') as HTMLElement
    const logo = document.querySelector('.inner-logo') as HTMLLinkElement
    const feedRollBtn = document.querySelector('.feed-roll-btn') as HTMLElement
    const container = document.querySelector('.container') as HTMLElement
    const input = document.querySelector('.nav-search-input') as HTMLInputElement

    function registerEvent() {
      if (input) {
        input.addEventListener('focusout', () => (hasFocus = false))
        window.addEventListener('keydown', (e) => {
          if (e.key === '/') {
            if (!hasFocus) {
              e.preventDefault()
              input.focus()
              hasFocus = true
            }
          }
        })
      }
    }

    function filterCard() {
      const cards = document.querySelectorAll('.feed-card')
      for (const card of cards) {
        const videoCardElement = card.children[0]
        const videoCardWrapperElement = videoCardElement.children[0]
        if (
          videoCardElement &&
          videoCardWrapperElement &&
          !videoCardWrapperElement.classList.contains('bili-video-card__wrap')
        ) {
          card.classList.add('hidden')
          return
        }
      }
    }

    function layout() {
      if (header && logo) {
        header.insertBefore(logo, header.firstChild)
      }
      if (feedRollBtn) {
        document.body.appendChild(feedRollBtn)
        window.addEventListener('keydown', (e) => {
          if (e.shiftKey && e.code === 'KeyF') {
            ;(feedRollBtn.children[0] as HTMLButtonElement).click()
            e.preventDefault()
          }
        })
      }
    }

    function initChromeEvent() {
      browser.storage.local.get('cols').then(({ cols }) => {
        if (cols) {
          document.documentElement.style.setProperty('--columns', cols)
        } else {
          browser.storage.local.set({ cols: 4 })
        }
      })

      browser.storage.local.onChanged.addListener((changes) => {
        if ('cols' in changes) {
          document.documentElement.style.setProperty('--columns', changes.cols.newValue)
        }
      })

      browser.runtime.onMessage.addListener((message) => {
        if (message === 'RECOMMEND_REQUEST_COMPLETE') {
          filterCard()
        }
      })
    }

    const observer = new MutationObserver(() => {
      if (header && logo && feedRollBtn && container) {
        layout()
        observer.disconnect()
      }
    })

    observer.observe(document.body, { childList: true, subtree: true })

    registerEvent()
    initChromeEvent()
  },
})
```

- [ ] **Step 2: 创建 entrypoints/homepage_inject.css**

```css
:root {
  --columns: 4;
}
.hidden {
  display: none !important;
}
.recommended-swipe {
  display: none !important;
}
.bili-header__bar {
  padding: 0 140px !important;
}
.center-search__bar {
  max-width: 800px !important;
}
.bili-header .bili-header__banner {
  z-index: 1000 !important;
}
.left-entry {
  display: none !important;
}
.right-entry > .right-entry-item {
  display: none !important;
}
.vip-wrap {
  display: none !important;
}
.channel-icons,
.channel-items__right {
  display: none !important;
}
.channel-items__left {
  padding: 0 !important;
  border-right: none !important;
}
.feed-roll-btn {
  position: fixed !important;
  left: unset !important;
  top: unset !important;
  right: 40px !important;
  top: 50% !important;
  z-index: 9999 !important;
  transform: translateY(-50%) !important;
}
.feed-roll-btn::after {
  content: 'Shift + F';
}
.roll-btn {
  width: fit-content !important;
}
.roll-btn > svg {
  width: 32px !important;
  height: 32px !important;
  margin-bottom: 0 !important;
}
.roll-btn > span {
  display: none !important;
}
.palette-button-wrap {
  display: none !important;
}
.container {
  grid-template-columns: repeat(var(--columns), 1fr) !important;
}
.floor-single-card {
  display: none !important;
}
.bili-live-card {
  margin: 0 !important;
}
.feed-card,
.bili-video-card {
  margin: 0 !important;
}
.bili-video-card > *:not(.bili-video-card__wrap) {
  display: none !important;
}
.adblock-tips {
  display: none !important;
}
.header-channel-fixed-left,
.header-channel-fixed-center {
  display: none !important;
}
```

- [ ] **Step 3: 创建 entrypoints/recorder.content.ts**

```ts
export default defineContentScript({
  matches: ['https://*.bilibili.com/*'],
  runAt: 'document_start',
  main() {
    let timer: ReturnType<typeof setInterval> | null = null

    const recordBrowsingTime = () => {
      browser.runtime.sendMessage({ type: 'PAGE_RECORD_TIME' })
    }

    const visibilityHandler = () => {
      if (document.visibilityState === 'visible') {
        timer = setInterval(recordBrowsingTime, 1000)
      } else {
        if (timer) clearInterval(timer)
      }
    }

    document.addEventListener('visibilitychange', visibilityHandler)
    document.addEventListener('DOMContentLoaded', () => {
      timer = setInterval(recordBrowsingTime, 1000)
    })
    window.addEventListener('beforeunload', () => {
      if (timer) clearInterval(timer)
    })
  },
})
```

- [ ] **Step 4: 验证构建**

```bash
pnpm build
```

Expected: 构建成功，dist 目录下生成 content scripts

- [ ] **Step 5: 提交**

```bash
git add entrypoints/homepage.content.ts entrypoints/homepage_inject.css entrypoints/recorder.content.ts
git commit -m "feat: implement content scripts (homepage + recorder)"
```

---

### Task 7: 实现 Popup 页面

**Files:**
- Create: `entrypoints/popup/index.html`
- Create: `entrypoints/popup/main.ts`
- Create: `entrypoints/popup/App.vue`

- [ ] **Step 1: 创建 entrypoints/popup/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Simple Bilibili</title>
    <style>
      html { font-size: 16px; }
      body { margin: 0; padding: 0; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: 创建 entrypoints/popup/main.ts**

```ts
import { createApp } from 'vue'
import App from './App.vue'
import '@/assets/css/tailwind.css'

createApp(App).mount('#app')
```

- [ ] **Step 3: 创建 entrypoints/popup/App.vue**

```vue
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
```

- [ ] **Step 4: 验证构建**

```bash
pnpm build
```

Expected: 构建成功，dist/popup 目录下生成 popup 文件

- [ ] **Step 5: 提交**

```bash
git add entrypoints/popup/
git commit -m "feat: implement Popup page with shadcn-vue components"
```

---

### Task 8: 实现 Record 页面

**Files:**
- Create: `entrypoints/record/index.html`
- Create: `entrypoints/record/main.ts`
- Create: `entrypoints/record/App.vue`

- [ ] **Step 1: 创建 entrypoints/record/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
    <title>Browsing Time Records</title>
    <style>
      html, body { height: 100%; font-size: 16px; margin: 0; padding: 0; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: 创建 entrypoints/record/main.ts**

```ts
import { createApp } from 'vue'
import App from './App.vue'
import '@/assets/css/tailwind.css'

createApp(App).mount('#app')
```

- [ ] **Step 3: 创建 entrypoints/record/App.vue**

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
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

const { theme, toggle } = useTheme()

const timeData = ref<TimeOfDay[]>([])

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

onMounted(() => {
  browser.storage.local.get('time').then((result) => {
    timeData.value = result.time || []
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

      <!-- Chart -->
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
```

- [ ] **Step 4: 验证构建**

```bash
pnpm build
```

Expected: 构建成功，dist/record 目录下生成 record 文件

- [ ] **Step 5: 提交**

```bash
git add entrypoints/record/
git commit -m "feat: implement Record page with stats cards and layout"
```

---

### Task 9: 集成 @antv/g2 图表

**Files:**
- Modify: `entrypoints/record/App.vue`
- Modify: `package.json`

- [ ] **Step 1: 安装 @antv/g2**

```bash
pnpm add @antv/g2
```

- [ ] **Step 2: 更新 entrypoints/record/App.vue — 添加图表逻辑**

在 `<script setup>` 中补充图表相关代码。在现有的 import 之后、现有代码之前插入以下导入和图表逻辑：

```ts
import { Chart } from '@antv/g2'
import { watch, nextTick } from 'vue'

const chartRef = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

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
    render: (_e: any, { title, items }: any) => {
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
}, { deep: false })

onMounted(() => {
  browser.storage.local.get('time').then((result) => {
    timeData.value = result.time || []
    nextTick(renderChart)
  })
})
```

注意：需要移除之前在 `onMounted` 中的 `browser.storage.local.get('time')` 调用，改为上面的版本。

- [ ] **Step 3: 在模板中的 canvas 上绑定 ref**

模板中 `<canvas ref="chartRef"></canvas>` 保持不变（已在前一步创建）。

- [ ] **Step 4: 验证构建**

```bash
pnpm build
```

Expected: 构建成功，输出包含 G2 图表

- [ ] **Step 5: 提交**

```bash
git add entrypoints/record/App.vue package.json pnpm-lock.yaml
git commit -m "feat: integrate @antv/g2 chart in Record page"
```

---

### Task 10: 最终验证和清理

- [ ] **Step 1: 验证完整构建**

```bash
pnpm build
```

Expected: 构建成功，dist 目录结构自包含，manifest.json 自动生成

- [ ] **Step 2: 检查 dist 目录输出**

```bash
ls -R dist/
```

验证：
- `dist/manifest.json` 自动生成且配置正确
- `dist/popup/index.html` 存在
- `dist/record/index.html` 存在
- `dist/background.js` 存在
- `dist/content-scripts/homepage.js` 存在
- `dist/content-scripts/homepage.css`、`dist/content-scripts/recorder.js` 存在

- [ ] **Step 3: 清理多余文件（如有）**

```bash
rm -rf html 2>/dev/null
ls dist/ && echo "Build OK"
```

- [ ] **Step 4: 最终提交**

```bash
git add -A
git commit -m "chore: final cleanup and verification
Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```
