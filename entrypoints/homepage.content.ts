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
