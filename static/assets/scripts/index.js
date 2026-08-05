window.addEventListener('load', () => {
  navigator.serviceWorker.register('../sw.js?v=4', {
    scope: '/a/',
  })
})

const form = document.getElementById('fs')
const input = document.getElementById('is')

if (form && input) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    processUrl(input.value, '/p')
  })
}

function processUrl(value, path) {
  let url = value.trim()
  const engine = localStorage.getItem('engine')
  const searchUrl = engine ? engine : 'https://www.google.com/search?q='

  if (!isUrl(url)) {
    url = searchUrl + url
  } else if (!(url.startsWith('https://') || url.startsWith('http://'))) {
    url = 'https://' + url
  }

  sessionStorage.setItem('GoUrl', __uv$config.encodeUrl(url))
  const dy = localStorage.getItem('dy')

  if (shouldOpenGoogleTopLevel(url)) {
    window.location.href = '/a/q/' + __uv$config.encodeUrl(url)
    return
  }

  if (path) {
    location.href = path
  } else {
    const prefix = shouldUseDynamicProxy(url) || dy === 'true' ? '/a/q/' : '/a/'
    window.location.href = prefix + __uv$config.encodeUrl(url)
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

function go(value) {
  processUrl(value, '/p')
}

function blank(value) {
  processUrl(value)
}

function dy(value) {
  processUrl(value, '/a/q/' + __uv$config.encodeUrl(value))
}

function isUrl(val = '') {
  if (/^http(s?):\/\//.test(val) || (val.includes('.') && val.substr(0, 1) !== ' ')) return true
  return false
}
