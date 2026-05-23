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
