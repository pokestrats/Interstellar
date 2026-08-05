const iframe = document.getElementById('ifra')
let shouldShowEruda = false

if (navigator.userAgent.includes('Chrome')) {
  window.addEventListener('resize', function () {
    navigator.keyboard.lock(['Escape'])
  })
}

// Iframe
window.onload = function () {
  let GoUrl = sessionStorage.getItem('GoUrl')
  let dyValue = localStorage.getItem('dy')

  if (shouldOpenGoogleTopLevel(decodeXor(GoUrl))) {
    window.location.replace('/a/q/' + GoUrl)
    return
  }

  if (!GoUrl.startsWith('/e/')) {
    if (shouldUseDynamicProxy(decodeXor(GoUrl)) || dyValue === 'true' || dyValue === 'auto') {
      GoUrl = '/a/q/' + GoUrl
    } else {
      GoUrl = '/a/' + GoUrl
    }
  }
  console.log(GoUrl)
  if (iframe) {
    iframe.src = GoUrl
  }
}

function shouldOpenGoogleTopLevel(url) {
  try {
    const hostname = new URL(url).hostname
    return hostname === 'google.com' || hostname.endsWith('.google.com')
  } catch (_error) {
    return false
  }
}

function shouldUseDynamicProxy(url) {
  try {
    const hostname = new URL(url).hostname
    return /(^|\.)(google\.com|googleusercontent\.com|gstatic\.com|youtube\.com|youtu\.be|ytimg\.com|reddit\.com|redd\.it)$/.test(hostname)
  } catch (_error) {
    return false
  }
}

// Decode URL
function decodeXor(input) {
  if (!input) return input
  let [str, ...search] = input.split('?')

  return (
    decodeURIComponent(str)
      .split('')
      .map((char, ind) => (ind % 2 ? String.fromCharCode(char.charCodeAt(NaN) ^ 2) : char))
      .join('') + (search.length ? '?' + search.join('?') : '')
  )
}

function iframeLoad() {
  if (document.readyState === 'complete') {
    const website = iframe.contentWindow?.location.href.replace(window.location.origin, '')

    if (website.includes('/a/')) {
      const website = iframe.contentWindow?.location.href.replace(window.location.origin, '').replace('/a/', '')
      document.getElementById('is').value = decodeXor(website)
      localStorage.setItem('decoded', decodeXor(website))
    } else if (website.includes('/a/q/')) {
      const website = iframe.contentWindow?.location.href.replace(window.location.origin, '').replace('/a/q/', '')
      document.getElementById('is').value = decodeXor(website)
      localStorage.setItem('decoded', decodeXor(website))
    }
  }

  if (shouldShowEruda) {
    setTimeout(openEruda, 250)
  }
}

// Reload
function reload() {
  if (iframe) {
    iframe.src = iframe.src
  }
}
// Popout
function popout() {
  const newWindow = window.open('about:blank', '_blank')

  if (newWindow) {
    const name = localStorage.getItem('name') || 'My Drive - Google Drive'
    const icon = localStorage.getItem('icon') || 'https://ssl.gstatic.com/docs/doclist/images/drive_2022q3_32dp.png'

    newWindow.document.title = name

    const link = newWindow.document.createElement('link')
    link.rel = 'icon'
    link.href = encodeURI(icon)
    newWindow.document.head.appendChild(link)

    const newIframe = newWindow.document.createElement('iframe')
    const style = newIframe.style
    style.position = 'fixed'
    style.top = style.bottom = style.left = style.right = 0
    style.border = style.outline = 'none'
    style.width = style.height = '100%'

    newIframe.src = iframe.src

    newWindow.document.body.appendChild(newIframe)
  }
}

function sendEscapeKey() {
  if (!iframe) return

  let frameWindow
  let frameDocument

  try {
    frameWindow = iframe.contentWindow
    frameDocument = iframe.contentDocument
  } catch (_error) {
    return
  }

  if (!frameWindow || !frameDocument) return

  iframe.focus()
  frameWindow.focus()

  const eventOptions = {
    key: 'Escape',
    code: 'Escape',
    keyCode: 27,
    which: 27,
    bubbles: true,
    cancelable: true,
    composed: true,
  }
  const target = frameDocument.activeElement || frameDocument.body || frameDocument

  target.dispatchEvent(new KeyboardEvent('keydown', eventOptions))
  target.dispatchEvent(new KeyboardEvent('keyup', eventOptions))
  frameWindow.dispatchEvent(new KeyboardEvent('keydown', eventOptions))
  frameWindow.dispatchEvent(new KeyboardEvent('keyup', eventOptions))
}
// Eruda
const ERUDA_CDN_URL = 'https://cdn.jsdelivr.net/npm/eruda'

function getErudaUrl() {
  if (!window.__uv$config?.encodeUrl) return ERUDA_CDN_URL

  const dyValue = localStorage.getItem('dy')
  const prefix = dyValue === 'true' || dyValue === 'auto' ? '/a/q/' : '/a/'
  return prefix + window.__uv$config.encodeUrl(ERUDA_CDN_URL)
}

function loadEruda(erudaWindow, erudaDocument, url = getErudaUrl()) {
  const script = erudaDocument.createElement('script')
  script.src = url
  script.dataset.erudaLoader = 'true'
  script.onload = function () {
    if (!erudaWindow.eruda) return
    erudaWindow.eruda.init()
    erudaWindow.eruda.show()
  }
  script.onerror = function () {
    if (url === ERUDA_CDN_URL) return
    script.remove()
    loadEruda(erudaWindow, erudaDocument, ERUDA_CDN_URL)
  }
  erudaDocument.head.appendChild(script)
}

function getFrameContext() {
  if (!iframe) return

  try {
    return {
      erudaWindow: iframe.contentWindow,
      erudaDocument: iframe.contentDocument,
    }
  } catch (_error) {
    return
  }
}

function openEruda() {
  const frameContext = getFrameContext()
  if (!frameContext) return

  const { erudaWindow, erudaDocument } = frameContext
  if (!erudaWindow || !erudaDocument) return

  if (erudaWindow.eruda?._isInit) {
    erudaWindow.eruda.show()
  } else if (erudaDocument.querySelector('script[data-eruda-loader="true"]')) {
    erudaWindow.eruda?.show()
  } else {
    loadEruda(erudaWindow, erudaDocument)
  }
}

function erudaToggle() {
  const frameContext = getFrameContext()
  if (!frameContext) return

  const { erudaWindow, erudaDocument } = frameContext

  if (!erudaWindow || !erudaDocument) return

  if (erudaWindow.eruda?._isInit) {
    shouldShowEruda = false
    erudaWindow.eruda.destroy()
  } else {
    shouldShowEruda = true
    openEruda()
  }
}
// Fullscreen
const fullscreenButton = document.getElementById('fullscreen-button')
fullscreenButton.addEventListener('click', function () {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
})
// Home
const homeButton = document.getElementById('home-page')
homeButton.addEventListener('click', function () {
  window.location.href = './'
})
// Back
function goBack() {
  if (iframe) {
    iframe.contentWindow.history.back()
  } else {
    console.error('No iframe found')
  }
}
// Forward
function goForward() {
  if (iframe) {
    iframe.contentWindow.history.forward()
  } else {
    console.error('No iframe found')
  }
}

// Remove Nav
document.addEventListener('fullscreenchange', function () {
  const isFullscreen = Boolean(document.fullscreenElement)
  document.body.classList.toggle('fullscreen', isFullscreen)
})

/*
// Now
let decodedSet = false
const decoded = localStorage.getItem('decoded')
const key = ['nowgg', 'now.gg']

if (localStorage.getItem('decoded') !== null) {
  decodedSet = true
  console.log('Starting process.')
  now()
} else {
  decodedSet = false
  console.log('Decoded not found.')
}

function now() {
  console.log('Executing now() function.')
  if (decoded) {
    let found = false
    for (const keyword of key) {
      if (decoded.includes(keyword)) {
        console.log(`${keyword} found`)
        found = true
        break
      }
    }
    if (found) {
      let count = 0
      let notfound = 0
      const limit = 10
      const max = 45
      const reloadInterval = setInterval(() => {
        if (count < limit && iframe) {
          const iframeDocument = iframe.contentDocument || iframe.contentWindow.document
          const element = iframeDocument.querySelector('.sc-hGPBjI.gGkQpt')
          if (element) {
            console.log('Class found inside the iframe.')
            document.querySelector('.overlay').style.display = 'block'
            document.getElementById('ifra').style.display = 'none'
            iframeDocument.location.reload()
            count += 1
            notfound = 0
          } else {
            console.log('Class not found inside the iframe.')
            notfound += 1
            if (notfound >= max) {
              clearInterval(reloadInterval)
              document.getElementById('ifra').style.display = 'block'
              document.querySelector('.overlay').style.display = 'none'
            }
          }
        } else {
          clearInterval(reloadInterval)
        }
      }, 500)
    }
  } else {
    console.log('Decoded not found in localStorage.')
  }
} */
