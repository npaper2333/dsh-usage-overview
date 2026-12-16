import { computeUsage } from './usage.js'

export const name = 'usage-overview'
export const inject = ['webServer']

const TTL_MS = 15_000
let cache = null
let cacheAt = 0
let inflight = null

async function getUsage() {
  const now = Date.now()
  if (cache && now - cacheAt < TTL_MS) return cache
  if (!inflight) {
    inflight = computeUsage()
      .then((data) => { cache = data; cacheAt = Date.now(); return data })
      .finally(() => { inflight = null })
  }
  return inflight
}

function json(res, status, object, extraHeaders = {}) {
  const body = JSON.stringify(object)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  })
  res.end(body)
}

async function handleData(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    json(res, 405, { error: 'method not allowed' }, { Allow: 'GET, HEAD' })
    return
  }
  try {
    const data = await getUsage()
    if (req.method === 'HEAD') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end()
      return
    }
    json(res, 200, data)
  } catch (error) {
    console.error('[usage-overview] failed to compute usage:', error)
    json(res, 500, { error: 'failed to compute local usage statistics' })
  }
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/usage-overview/data',
    auth: 'required',
    handler: handleData,
  }), 'usage-overview: read-only local data route')
}

export { computeUsage }
