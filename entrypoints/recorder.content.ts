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
