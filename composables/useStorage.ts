import { ref, watch, onUnmounted, type Ref } from 'vue'

export function useStorage<T>(key: string, defaultValue: T): Ref<T> {
  const data = ref<T>(defaultValue) as Ref<T>

  browser.storage.local.get(key).then((result) => {
    if (result[key] !== undefined) {
      data.value = result[key]
    }
  })

  const listener = (changes: Record<string, browser.storage.StorageChange>) => {
    if (key in changes) {
      data.value = changes[key].newValue
    }
  }
  browser.storage.local.onChanged.addListener(listener)

  onUnmounted(() => {
    browser.storage.local.onChanged.removeListener(listener)
  })

  watch(data, (newVal) => {
    browser.storage.local.set({ [key]: newVal })
  }, { deep: true })

  return data
}
