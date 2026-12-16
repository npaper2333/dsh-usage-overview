/**
 * Read-only local usage statistics for DSH sessions.
 *
 * - Reads every session log under $DSH_HOME/sessions (zstd multi-frame .zstd,
 *   with plain .jsonl as a fallback).
 * - Sums assistant/message usage with real token counts from the log.
 * - Deduplicates by assistant message id so forked/copied history is not
 *   counted again.
 * - Estimates cost per message from the model's public DeepSeek list price at
 *   the message's Beijing-time peak/idle period.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import zlib from 'node:zlib'

const PER_MILLION = 1_000_000
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000

// CNY per million tokens. peak: Mon-Fri 09:00-12:00, 14:00-18:00 Beijing time.
const RATES = {
  flash: {
    hit: { peak: 0.04, idle: 0.02 },
    miss: { peak: 2.0, idle: 1.0 },
    output: { peak: 8.0, idle: 4.0 },
  },
  pro: {
    hit: { peak: 0.30, idle: 0.15 },
    miss: { peak: 9.0, idle: 4.5 },
    output: { peak: 27.0, idle: 13.5 },
  },
}

function pad2(n) { return String(n).padStart(2, '0') }

function dayKeyOfDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function dayKeyOfTime(ms) {
  return dayKeyOfDate(new Date(ms))
}

/** Monday (local) of the week containing ms, as YYYY-MM-DD. */
export function mondayKeyOfTime(ms) {
  const d = new Date(ms)
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  local.setDate(local.getDate() - ((local.getDay() + 6) % 7))
  return dayKeyOfDate(local)
}

export function priceClassOf(model) {
  return /v4-pro|deepseek-pro/i.test(String(model ?? '')) ? 'pro' : 'flash'
}

/** Peak window in Beijing time (Mon-Fri 09-12, 14-18); statutory holidays are not modelled. */
export function isPeakBeijing(ms) {
  const d = new Date(ms + BEIJING_OFFSET_MS)
  const dow = d.getUTCDay()
  const hour = d.getUTCHours()
  return dow >= 1 && dow <= 5 && ((hour >= 9 && hour < 12) || (hour >= 14 && hour < 18))
}

export function estimateCostCny(model, usage, ms) {
  const rates = RATES[priceClassOf(model)]
  const period = isPeakBeijing(ms) ? 'peak' : 'idle'
  const hit = Number(usage.cacheReadTokens) || 0
  const miss = (Number(usage.inputTokens) || 0) + (Number(usage.cacheWriteTokens) || 0)
  const out = Number(usage.outputTokens) || 0
  return (hit * rates.hit[period] + miss * rates.miss[period] + out * rates.output[period]) / PER_MILLION
}

export function decodeSessionText(buf) {
  const starts = []
  for (let i = 0; i + 4 <= buf.length; i++) {
    if (buf[i] === 0x28 && buf[i + 1] === 0xb5 && buf[i + 2] === 0x2f && buf[i + 3] === 0xfd) starts.push(i)
  }
  if (starts.length === 0) return buf.toString('utf8')
  const parts = []
  for (let i = 0; i < starts.length; i++) {
    const slice = buf.subarray(starts[i], i + 1 < starts.length ? starts[i + 1] : buf.length)
    try { parts.push(zlib.zstdDecompressSync(slice).toString('utf8')) } catch { /* ignore a damaged frame */ }
  }
  return parts.join('')
}

async function listSessionFiles(dir) {
  const out = []
  let entries
  try { entries = await fs.readdir(dir, { withFileTypes: true }) } catch (err) {
    if (err && err.code === 'ENOENT') return out
    throw err
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await listSessionFiles(full))
    else if (entry.isFile() && (entry.name.endsWith('.zstd') || entry.name.endsWith('.jsonl'))) out.push(full)
  }
  return out
}

function emptyStat() {
  return {
    tokens: 0,
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    cost: 0,
    messages: 0,
    byModel: {},
    hours: new Array(24).fill(0),
    sessions: new Set(),
  }
}

function addUsage(rec, model, usage, cost, ms, sessionKey) {
  const total = Number.isFinite(Number(usage.totalTokens))
    ? Number(usage.totalTokens)
    : (Number(usage.inputTokens) || 0) + (Number(usage.outputTokens) || 0) + (Number(usage.cacheReadTokens) || 0) + (Number(usage.cacheWriteTokens) || 0)
  const input = Number(usage.inputTokens) || 0
  const output = Number(usage.outputTokens) || 0
  const cacheRead = Number(usage.cacheReadTokens) || 0
  const cacheWrite = Number(usage.cacheWriteTokens) || 0

  rec.tokens += total
  rec.inputTokens += input
  rec.outputTokens += output
  rec.cacheReadTokens += cacheRead
  rec.cacheWriteTokens += cacheWrite
  rec.cost += cost
  rec.messages += 1
  rec.sessions.add(sessionKey)
  rec.hours[new Date(ms).getHours()] += total

  const key = model || 'unknown'
  const m = rec.byModel[key] ?? (rec.byModel[key] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, cost: 0, messages: 0 })
  m.tokens += total
  m.inputTokens += input
  m.outputTokens += output
  m.cacheReadTokens += cacheRead
  m.cacheWriteTokens += cacheWrite
  m.cost += cost
  m.messages += 1
}

function round(n, digits = 6) {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

function serialize(rec) {
  const byModel = {}
  for (const [model, m] of Object.entries(rec.byModel)) {
    byModel[model] = {
      tokens: m.tokens,
      inputTokens: m.inputTokens,
      outputTokens: m.outputTokens,
      cacheReadTokens: m.cacheReadTokens,
      cacheWriteTokens: m.cacheWriteTokens,
      cost: round(m.cost),
      messages: m.messages,
    }
  }
  return {
    tokens: rec.tokens,
    inputTokens: rec.inputTokens,
    outputTokens: rec.outputTokens,
    cacheReadTokens: rec.cacheReadTokens,
    cacheWriteTokens: rec.cacheWriteTokens,
    cost: round(rec.cost),
    messages: rec.messages,
    sessions: rec.sessions.size,
    byModel,
    hours: rec.hours.map(n => Math.round(n)),
  }
}

export async function computeUsage(home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')) {
  const files = await listSessionFiles(path.join(home, 'sessions'))
  const seenMessageIds = new Set()
  const days = new Map()
  const weeks = new Map()
  let newestMtime = 0

  for (const file of files) {
    let buf
    try { buf = await fs.readFile(file) } catch { continue }
    let text
    if (file.endsWith('.jsonl')) text = buf.toString('utf8')
    else text = decodeSessionText(buf)
    if (!text) continue

    const sessionKey = path.basename(path.dirname(file))
    let model = 'unknown'
    for (const line of text.split('\n')) {
      if (!line || line.charCodeAt(0) !== 123) continue // quick '{' filter
      let ev
      try { ev = JSON.parse(line) } catch { continue }

      if (ev.type === 'request/header') {
        const cfg = ev.data?.header?.config
        if (cfg && typeof cfg === 'object') {
          if (typeof cfg.model === 'string' && cfg.model) model = cfg.model
        }
        continue
      }
      if (ev.type !== 'assistant/message') continue
      const usage = ev.data?.usage
      if (!usage || typeof usage !== 'object') continue
      const id = ev.data?.message?.id ?? ev.data?.message?.source?.id ?? null
      if (typeof id === 'string' && id) {
        if (seenMessageIds.has(id)) continue
        seenMessageIds.add(id)
      }
      const ms = typeof ev.time === 'number' && Number.isFinite(ev.time) ? ev.time : Date.now()
      const cost = estimateCostCny(model, usage, ms)
      const dayKey = dayKeyOfTime(ms)
      const weekKey = mondayKeyOfTime(ms)
      let dayRec = days.get(dayKey)
      if (!dayRec) days.set(dayKey, dayRec = emptyStat())
      let weekRec = weeks.get(weekKey)
      if (!weekRec) weeks.set(weekKey, weekRec = emptyStat())
      addUsage(dayRec, model, usage, cost, ms, sessionKey)
      addUsage(weekRec, model, usage, cost, ms, sessionKey)
      if (ms > newestMtime) newestMtime = ms
    }
  }

  const result = {
    generatedAt: Date.now(),
    latestUsageAt: newestMtime || null,
    files: files.length,
    days: {},
    weeks: {},
    pricing: {
      currency: 'CNY',
      basis: 'deepseek-flash official list price; Beijing-time peak/idle; non-Flash models fall back to Flash rates; statutory holidays ignored',
    },
  }
  for (const [key, rec] of [...days.entries()].sort(([a], [b]) => a.localeCompare(b))) result.days[key] = serialize(rec)
  for (const [key, rec] of [...weeks.entries()].sort(([a], [b]) => a.localeCompare(b))) result.weeks[key] = serialize(rec)
  return result
}
