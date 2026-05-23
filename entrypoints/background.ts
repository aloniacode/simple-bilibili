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
