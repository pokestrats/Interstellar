import express from 'express'
import basicAuth from 'express-basic-auth'
import http from 'node:http'
import { createBareServer } from '@tomphttp/bare-server-node'
import path from 'node:path'
import cors from 'cors'
import config from './config.js'
const __dirname = process.cwd()
const server = http.createServer()
const app = express(server)
const bareServer = createBareServer('/o/')
const PORT = process.env.PORT || 8080
const proxyHeaders = config.proxyHeaders || {}
const proxyHeaderBlocklist = new Set(config.proxyHeaderBlocklist || [])
const proxyHeaderBlocklistPrefixes = config.proxyHeaderBlocklistPrefixes || []

const shouldStripProxyHeader = (header) => {
  const lowerHeader = header.toLowerCase()
  return (
    proxyHeaderBlocklist.has(lowerHeader) ||
    proxyHeaderBlocklistPrefixes.some((prefix) => lowerHeader.startsWith(prefix))
  )
}

const setHeader = (headers, name, value) => {
  for (const header of Object.keys(headers)) {
    if (header.toLowerCase() === name.toLowerCase()) {
      delete headers[header]
    }
  }

  headers[name] = value
}

const setProxyHeaders = (req) => {
  if (!Object.keys(proxyHeaders).length || !req.headers['x-bare-headers']) return

  try {
    const headers = JSON.parse(req.headers['x-bare-headers'])
    for (const header of Object.keys(headers)) {
      if (shouldStripProxyHeader(header)) {
        delete headers[header]
      }
    }

    for (const [name, value] of Object.entries(proxyHeaders)) {
      setHeader(headers, name, value)
    }
    req.headers['x-bare-headers'] = JSON.stringify(headers)
  } catch {
    // Let the Bare server report invalid protocol headers normally.
  }
}

if (config.challenge) {
  console.log('Password protection is enabled. Usernames are: ' + Object.keys(config.users))
  console.log('Passwords are: ' + Object.values(config.users))

  app.use(
    basicAuth({
      users: config.users,
      challenge: true,
    })
  )
}
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors())

app.use('/sw.js', (_req, res, next) => {
  res.setHeader('Service-Worker-Allowed', '/')
  next()
})

app.use(express.static(path.join(__dirname, 'static')))

app.get('/a/*', (req, res) => {
  const target = JSON.stringify(req.originalUrl)

  res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Starting proxy</title>
  </head>
  <body>
    <script>
      (async () => {
        const target = ${target};
        const retryKey = 'sw-retry:' + target;

        if (!('serviceWorker' in navigator)) {
          document.body.textContent = 'Service workers are required to load this proxy page.';
          return;
        }

        try {
          await navigator.serviceWorker.register('/sw.js?v=4', { scope: '/a/' });
          await navigator.serviceWorker.ready;

          if (sessionStorage.getItem(retryKey)) {
            sessionStorage.removeItem(retryKey);
            document.body.textContent = 'The proxy service worker started, but this request still reached the server. Try reloading this tab.';
            return;
          } else {
            sessionStorage.setItem(retryKey, '1');
          }

          location.replace(target);
        } catch (error) {
          document.body.textContent = 'Unable to start the proxy service worker: ' + error.message;
        }
      })();
    </script>
  </body>
</html>`)
})

if (config.routes !== false) {
  const routes = [
    { path: '/ap', file: 'apps.html' },
    { path: '/g', file: 'games.html' },
    { path: '/s', file: 'settings.html' },
    { path: '/t', file: 'tabs.html' },
    { path: '/p', file: 'go.html' },
    { path: '/', file: 'index.html' },
  ]

  routes.forEach((route) => {
    app.get(route.path, (req, res) => {
      res.sendFile(path.join(__dirname, 'static', route.file))
    })
  })
}

if (config.local !== false) {
  app.get('/e/*', (req, res, next) => {
    const baseUrls = [
      'https://raw.githubusercontent.com/v-5x/x/fixy',
      'https://raw.githubusercontent.com/ypxa/y/main',
      'https://raw.githubusercontent.com/ypxa/w/master',
    ]
    fetchData(req, res, next, baseUrls)
  })
}

const fetchData = async (req, res, next, baseUrls) => {
  try {
    const reqTarget = baseUrls.map((baseUrl) => `${baseUrl}/${req.params[0]}`)
    let data
    let asset

    for (const target of reqTarget) {
      asset = await fetch(target, {
        headers: Object.keys(proxyHeaders).length ? proxyHeaders : undefined,
      })
      if (asset.ok) {
        data = await asset.arrayBuffer()
        break
      }
    }

    if (data) {
      res.end(Buffer.from(data))
    } else {
      next()
    }
  } catch (error) {
    console.error('Error fetching:', error)
    next(error)
  }
}

server.on('request', (req, res) => {
  if (bareServer.shouldRoute(req)) {
    setProxyHeaders(req)
    bareServer.routeRequest(req, res)
  } else {
    app(req, res)
  }
})

server.on('upgrade', (req, socket, head) => {
  if (bareServer.shouldRoute(req)) {
    bareServer.routeUpgrade(req, socket, head)
  } else {
    socket.end()
  }
})

server.on('listening', () => {
  console.log(`Running at http://localhost:${PORT}`)
})

server.listen({
  port: PORT,
})
