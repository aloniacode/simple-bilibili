# WXT + Vue + shadcn-vue 重构设计文档

## 概述

将现有 Simple Bilibili Chrome 插件从 React + Vite 重构为 WXT + Vue 3，UI 采用 shadcn-vue 风格，CSS 使用 Tailwind CSS v4。保留所有现有功能。

## 技术栈

| 项 | 旧 | 新 |
|---|----|----|
| 框架 | React 18 | Vue 3 (Composition API) |
| 构建工具 | Vite (手动配置) | WXT (自动管理) |
| UI 组件 | 自定义 + Tailwind | shadcn-vue (Radix Vue) |
| CSS | Tailwind CSS v3 | Tailwind CSS v4 |
| 图表 | Recharts | Recharts (保留，React 兼容层或替换) |
| 图标 | @iconify/react + Tabler | @iconify/vue + Tabler |
| 类型 | TypeScript | TypeScript |

## 项目结构

```
simple-bilibili/
├── entrypoints/
│   ├── background.ts             # Service Worker
│   ├── popup/                    # 插件弹窗
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── App.vue
│   ├── record/                   # 浏览记录页
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── App.vue
│   ├── homepage.content.ts      # 首页 DOM 修改
│   ├── recorder.content.ts      # 浏览时长记录
│   └── homepage_inject.css      # 首页注入样式
├── components/
│   └── ui/                      # shadcn-vue 组件
├── composables/
│   ├── useStorage.ts            # chrome.storage 封装
│   └── useTheme.ts              # 深色模式
├── lib/
│   └── utils.ts                 # formatTime, getDate
├── types/
│   └── index.ts
├── wxt.config.ts
├── tailwind.config.ts
└── package.json
```

## Entrypoints 映射

| WXT Entrypoint | Manifest 字段 | 说明 |
|---------------|--------------|------|
| `background.ts` | `background.service_worker` | 计时、webRequest 监听 |
| `popup/index.html` | `action.default_popup` | 弹出窗口 |
| `record/index.html` | (无，通过 `browser.tabs.create` 打开) | 独立记录页 |
| `homepage.content.ts` | `content_scripts[0]` | match: `https://www.bilibili.com/` |
| `recorder.content.ts` | `content_scripts[1]` | match: `https://*.bilibili.com/*` |
| `homepage_inject.css` | `content_scripts[0].css` | 首页样式注入 |

## Composable 设计

### useStorage

```ts
// 对 chrome.storage.local 的响应式封装
function useStorage<T>(key: string, defaultValue: T): Ref<T>
```

- 初始化时从 chrome.storage.local 读取
- 监听 `onChanged` 事件自动同步
- 通过 `watch` 自动写回 storage

### useTheme

```ts
function useTheme(): { theme: Ref<'light' | 'dark'>, toggle: () => void }
```

- 读写 chrome.storage.local 中的 theme
- 自动操作 `document.documentElement.classList`

## UI 设计

### Popup 页面

- 顶部：标题 "Simple Bilibili" + 版本号
- 今日浏览时长卡片：大号数字突出显示，使用 Tabler `clock` 图标
- 列数选择器：使用 shadcn-vue ToggleGroup（3/4/5）
- 跳转按钮：shadcn-vue Button variant="outline"，跳转到记录页
- tailwindcss 容器 w-72

### Record 页面

- Header：主题切换按钮 + GitHub 链接
- 三张统计卡片（Card 组件）：
  - 总时长（clock 图标）
  - 日均时长（chart-bar 图标）
  - 最长浏览日期（eye 图标）
- 图表区域（Card 组件包裹）：
  - 日期范围说明文字
  - Recharts BarChart，保留原有高度和交互
- 底部提示文字

## 图表方案

Recharts 是 React 组件，无法直接在 Vue 中使用。采用 **@antv/g2** 替代 — 阿里的可视化库，API 简洁，社区活跃，原生支持 Vue 3，无需引入 React 运行时。

## 数据流

```
Content Script (recorder.ts)
  ──→ chrome.runtime.sendMessage("PAGE_RECORD_TIME")
      ──→ Background (background.ts)
          ──→ 累加 totalTime
          ──→ 每10秒写入 chrome.storage.local

Popup/Record 页面
  ←── chrome.storage.local.get("time")
  ←── chrome.storage.onChanged 监听
```

## 功能清单

- [x] 首页布局重写（CSS 注入 + DOM 操作）
- [x] 快捷刷新推荐视频（Shift+F）
- [x] 快捷搜索输入（/ 键聚焦搜索框）
- [x] 可调首页视频列数（3/4/5）
- [x] 过滤空的视频卡片
- [x] 浏览时长统计（全站，每秒计时）
- [x] 浏览时长数据可视化（柱状图，最近30天）
- [x] 深色模式切换
- [x] 浏览时长实时显示在 Popup

## 不使用的内容

以下现有依赖将被移除：

- `react`, `react-dom` — 替换为 Vue 3
- `@vitejs/plugin-react-swc` — WXT 内置 Vue 支持
- `@iconify/react` — 替换为 `@iconify/vue`
- `@types/react`, `@types/react-dom` — 不再需要
- `vite` — WXT 内置
- 手动 `vite.config.js` rollup 配置 — WXT 自动管理

## 保留的依赖

- `recharts` → 替换为 `@antv/g2`
- `@iconify-icons/tabler` — 图标包保留
- `tailwindcss` — 升级到 v4
- `typescript` — 保留
