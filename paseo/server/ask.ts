/// <reference types="node" />
import { execFile } from 'node:child_process'
import { spawnProcess, terminateProcess } from '@getpaseo/plugin/server'
import { type FailureKind, failureKindOf } from '../shared/failure'
import type { Ask } from './look'

// The small model the planner runs on, at low effort, as the mod's planner does.
const PLANNER_MODEL = 'claude-haiku-5-5'
// The design reads the whole session's log: a mid-size model, at low effort. Measured on two long
// recorded sessions: about 37K input tokens, $0.12 and 30-45 s a design.
const DESIGN_MODEL = 'claude-sonnet-5-5'
// A look given up on after this long; the call is killed, so it never answers late.
const LOOK_TIMEOUT_MS = 90_000
const DESIGN_TIMEOUT_MS = 120_000
// The printed JSON is the answer and a few counters; more than this is not a planner answer.
const MAX_OUTPUT = 4 * 1024 * 1024

// A one-shot Claude Code print with none of the person's setup (CLAUDE.md, settings, skills, plugins
// and hooks, MCP servers), no tools, and no saved session: the model reads the prompt and answers.
// A full Paseo agent per look measured about 175K input tokens and 7-15 s; this measured about 4.3K.
// The prompt itself goes on stdin.
export const plannerArgs = (system: string, model = PLANNER_MODEL): string[] => [
  '--print',
  '--safe-mode',
  // Safe mode still applies the settings' `language`, which would set the plan's language.
  '--setting-sources', '',
  '--strict-mcp-config',
  '--no-session-persistence',
  '--tools', '',
  '--model', model,
  '--effort', 'low',
  '--output-format', 'json',
  '--system-prompt', system,
]

// What a print gave: its answer, what it cost, and the tokens it read and wrote.
export type Printed = { text: string; cost: number; input: number; output: number }

// The answer in a print's JSON and its counters, or null when the call failed or printed something else.
export const printedOf = (stdout: string): Printed | null => {
  let out: unknown
  try {
    out = JSON.parse(stdout)
  } catch {
    return null
  }
  if (typeof out !== 'object' || out === null) return null
  const r = out as { is_error?: unknown; result?: unknown; total_cost_usd?: unknown; usage?: Record<string, unknown> }
  if (r.is_error !== false || typeof r.result !== 'string') return null
  const n = (v: unknown): number => (typeof v === 'number' ? v : 0)
  const u = r.usage ?? {}

  return { text: r.result, cost: n(r.total_cost_usd), input: n(u.input_tokens) + n(u.cache_creation_input_tokens) + n(u.cache_read_input_tokens), output: n(u.output_tokens) }
}

export const answerOf = (stdout: string): string | null => printedOf(stdout)?.text ?? null

// The variables that pick a Claude account. Account plugins set them on the agent in hooks that can
// run after this plugin's (Paseo runs them in plugin id order), so they are read off the agent's process.
const ACCOUNT_KEYS = ['CLAUDE_CONFIG_DIR', 'CLAUDE_SECURESTORAGE_CONFIG_DIR'] as const

// The account variables of the agent's process in a `ps axeww` table, or null when the agent has none.
// shortcut: a value with a space in it is cut at the space; read /proc or the SDK once Paseo exposes an agent's env.
export const accountEnvOf = (table: string, agentId: string): Record<string, string> | null => {
  const line = table.split('\n').find(l => ` ${l} `.includes(` PASEO_AGENT_ID=${agentId} `))
  if (line === undefined) return null
  const env: Record<string, string> = {}
  for (const key of ACCOUNT_KEYS) {
    const m = ` ${line}`.match(new RegExp(` ${key}=(\\S*)`))
    if (m) env[key] = m[1] ?? ''
  }

  return env
}

const agentAccountEnv = (agentId: string): Promise<Record<string, string> | null> =>
  new Promise(resolve =>
    execFile('ps', ['axeww', '-o', 'command='], { maxBuffer: 64 * 1024 * 1024 }, (err, stdout) => resolve(err ? null : accountEnvOf(stdout, agentId))),
  )

// Why a call gave no answer, as the panel shows it: the CLI's own error line (a usage limit, a sign-in), else stderr's.
export const reasonOf = (stdout: string, stderr: string): string => {
  let why = stderr.split('\n')[0]?.trim() || 'printed no answer'
  try {
    const r = JSON.parse(stdout) as { is_error?: unknown; result?: unknown }
    if (r.is_error === true && typeof r.result === 'string') why = r.result.split('\n')[0] ?? why
  } catch {}

  return why.slice(0, 200)
}

// The same reason for the log, with the exit code.
export const failureOf = (code: number | null, stdout: string, stderr: string): string => `exit ${code ?? 'killed'}: ${reasonOf(stdout, stderr)}`

// A call that gave no answer: why, in the words it gave, and what kind of failure that is.
export type Failed = { error: string; kind: FailureKind }

// Why the `claude` process could not start: a missing command is a setup the panel can name.
export const spawnFailure = (e: Error & { code?: string }): Failed => ({ error: e.message, kind: e.code === 'ENOENT' ? 'not_installed' : 'other' })

// After this many failed calls in a row an account's calls pause, so a broken setup cannot spawn Claude every turn.
const FAILS_BEFORE_PAUSE = 3
const PAUSE_MS = 15 * 60_000

// Failures stay counted through a pause: one more failure after it pauses again, a success clears it.
// `why` keeps the last failure's reason, so a paused call still says what failed.
export const callGate = (now: () => number) => {
  const state = new Map<string, { fails: number; until: number; why?: string }>()
  return {
    paused: (account: string) => now() < (state.get(account)?.until ?? 0),
    why: (account: string) => state.get(account)?.why,
    record: (account: string, ok: boolean, why?: string) => {
      if (ok) return void state.delete(account)
      const fails = (state.get(account)?.fails ?? 0) + 1
      const until = fails >= FAILS_BEFORE_PAUSE ? now() + PAUSE_MS : 0
      if (until > 0) console.error(`[plan-flow] ${fails} model calls failed in a row; pausing calls for ${PAUSE_MS / 60_000} min`)
      state.set(account, { fails, until, why })
    },
  }
}

const gate = callGate(Date.now)

// shortcut: through the `claude` on the daemon's PATH, whatever the agent's provider; a daemon without Claude Code plans nothing.
const print = async (cwd: string, agentId: string, args: string[], prompt: string, timeoutMs: number, extra: Record<string, string> = {}): Promise<Printed | Failed> => {
  const account = await agentAccountEnv(agentId)
  const key = account?.CLAUDE_CONFIG_DIR ?? ''
  if (gate.paused(key)) return { error: gate.why(key) ?? `calls paused for ${PAUSE_MS / 60_000} min after ${FAILS_BEFORE_PAUSE} failures in a row`, kind: 'paused' }
  const env: NodeJS.ProcessEnv = { ...process.env }
  if (account !== null) for (const k of ACCOUNT_KEYS) delete env[k]
  Object.assign(env, account, extra)
  return new Promise(resolve => {
    const child = spawnProcess('claude', args, { cwd, stdio: 'pipe', env })
    let out = ''
    let err = ''
    let done = false
    // `failed` is what the panel shows; `logged` adds what only the log needs, such as the exit code.
    const stop = (answer: Printed | null, failed?: Failed, logged = failed?.error) => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (logged !== undefined) console.error(`[plan-flow] model call failed (${logged})`)
      gate.record(key, answer !== null, failed?.error)
      resolve(answer ?? failed ?? { error: 'printed no answer', kind: 'other' })
    }
    const timer = setTimeout(() => {
      void terminateProcess(child)
      stop(null, { error: `timed out after ${timeoutMs} ms`, kind: 'timeout' })
    }, timeoutMs)
    child.stdout.on('data', (chunk: Buffer) => {
      out += chunk.toString()
      if (out.length > MAX_OUTPUT) {
        void terminateProcess(child)
        stop(null, { error: 'printed too much', kind: 'other' })
      }
    })
    child.stderr.on('data', (chunk: Buffer) => {
      if (err.length < 4096) err += chunk.toString()
    })
    child.on('error', e => stop(null, spawnFailure(e)))
    child.on('close', code => {
      const answer = printedOf(out)
      const why = answer === null ? reasonOf(out, err) : undefined
      stop(answer, why === undefined ? undefined : { error: why, kind: failureKindOf(why) }, answer === null ? failureOf(code, out, err) : undefined)
    })
    child.stdin.end(prompt)
  })
}

export const claudeAsk =
  (cwd: string, agentId: string): Ask =>
  async (system, prompt) => {
    const r = await print(cwd, agentId, plannerArgs(system), prompt, LOOK_TIMEOUT_MS)
    return 'error' in r ? r : r.text
  }

// The design is asked once and its prompt differs every time, so a cache write would be paid and never read.
export const designAsk =
  (cwd: string, agentId: string) =>
  (system: string, prompt: string): Promise<Printed | Failed> =>
    print(cwd, agentId, plannerArgs(system, DESIGN_MODEL), prompt, DESIGN_TIMEOUT_MS, { DISABLE_PROMPT_CACHING: '1' })
