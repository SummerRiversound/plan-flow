import assert from 'node:assert/strict'
import { chmod, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { test } from 'node:test'
import { spawn } from 'node:child_process'
import { accountEnvOf, answerOf, callGate, claudeAsk, designAsk, failureOf, plannerArgs, spawnFailure } from '../server/ask'
import { failureKindOf } from '../shared/failure'

// The top-level shape `claude -p --output-format json` printed in Claude Code 2.1.332, trimmed.
const printed = (over: Record<string, unknown>) =>
  JSON.stringify({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, stop_reason: 'end_turn', result: '[{"op":"next"}]', total_cost_usd: 0.0013, usage: { input_tokens: 2, cache_read_input_tokens: 3465, output_tokens: 1871 }, ...over })

test("the planner's answer is the result of a successful print", () => {
  assert.equal(answerOf(printed({})), '[{"op":"next"}]')
})

test('an error, a cut-off print or output that is not JSON gives no answer', () => {
  assert.equal(answerOf(printed({ is_error: true, subtype: 'error_during_execution' })), null)
  assert.equal(answerOf(printed({ result: undefined })), null)
  assert.equal(answerOf('{"type":"res'), null)
  assert.equal(answerOf(''), null)
})

test('the planner runs with none of the person\'s setup, no tools, the small model at low effort, and saves no session', () => {
  const args = plannerArgs('SYSTEM')

  for (const flag of ['--print', '--safe-mode', '--strict-mcp-config', '--no-session-persistence']) assert.ok(args.includes(flag), flag)
  const value = (flag: string) => args[args.indexOf(flag) + 1]
  assert.equal(value('--tools'), '')
  // No settings file either: safe mode still applies the person's `language`, so an English session got a Korean plan.
  assert.equal(value('--setting-sources'), '')
  assert.equal(value('--model'), 'claude-haiku-5-5')
  assert.equal(value('--effort'), 'low')
  assert.equal(value('--output-format'), 'json')
  assert.equal(value('--system-prompt'), 'SYSTEM')
  // The prompt goes on stdin: as an argument, the CLI waits 3 s for stdin that never comes.
  assert.equal(args.at(-1), 'SYSTEM')
})

test("the planner runs on the Claude account the agent's own process runs on, found by its Paseo agent id", () => {
  const table = [
    'node /x/vitest run PASEO_AGENT_ID=other CLAUDE_CONFIG_DIR=/homes/b CLAUDE_SECURESTORAGE_CONFIG_DIR=/homes/b',
    'claude --print HOME=/Users/me PASEO_AGENT_ID=a1 CLAUDE_CONFIG_DIR=/homes/a CLAUDE_SECURESTORAGE_CONFIG_DIR= PATH=/bin',
  ].join('\n')

  assert.deepEqual(accountEnvOf(table, 'a1'), { CLAUDE_CONFIG_DIR: '/homes/a', CLAUDE_SECURESTORAGE_CONFIG_DIR: '' })
  // The CLI's own login: the agent sets neither, so the planner sets neither.
  assert.deepEqual(accountEnvOf('claude PASEO_AGENT_ID=a2 PATH=/bin', 'a2'), {})
  // No process for the agent (closed, or another platform): nothing to follow.
  assert.equal(accountEnvOf(table, 'a'), null)
})

test('a failed call names its reason: the exit code and the CLI\'s error line, or its first stderr line', () => {
  assert.equal(failureOf(1, printed({ is_error: true, result: "You've hit your weekly limit · resets Dec 7\nmore" }), ''), "exit 1: You've hit your weekly limit · resets Dec 7")
  assert.equal(failureOf(2, '', 'error: unknown option --effort\nusage: ...'), 'exit 2: error: unknown option --effort')
  assert.equal(failureOf(0, 'not json', ''), 'exit 0: printed no answer')
})

test('a failure is sorted into a kind the panel explains: no claude command, a usage limit, a sign-in, a time-out, or something else', async () => {
  // What Node gives when the daemon's PATH has no such command.
  const missing = await new Promise<Error>(resolve => spawn('plan-flow-no-such-command').on('error', resolve))
  assert.deepEqual(spawnFailure(missing), { error: 'spawn plan-flow-no-such-command ENOENT', kind: 'not_installed' })
  assert.equal(spawnFailure(Object.assign(new Error('spawn claude EACCES'), { code: 'EACCES' })).kind, 'other')

  assert.equal(failureKindOf("You've hit your weekly limit · resets Dec 21 at 8am"), 'usage_limit')
  assert.equal(failureKindOf('Claude AI usage limit reached|1765000000'), 'usage_limit')
  assert.equal(failureKindOf('Credit balance is too low'), 'usage_limit')
  assert.equal(failureKindOf('Invalid API key · Please run /login'), 'signed_out')
  assert.equal(failureKindOf('Not logged in · Please run /login'), 'signed_out')
  assert.equal(failureKindOf('OAuth token has expired'), 'signed_out')
  // Saved before failures had kinds: the words alone still tell a missing command and a time-out.
  assert.equal(failureKindOf('spawn claude ENOENT'), 'not_installed')
  assert.equal(failureKindOf('timed out after 90000 ms'), 'timeout')
  assert.equal(failureKindOf('error: unknown option --safe-mode'), 'other')
  // Words that only look like a missing command or a sign-in.
  assert.equal(failureKindOf("ENOENT: no such file or directory, open '/repo/.claude/settings.json'"), 'other')
  assert.equal(failureKindOf('The design input was empty while assigning steps'), 'other')
})

test('after three failed calls in a row an account pauses for 15 minutes, a failure after the pause pauses it again, and a success clears it', () => {
  let now = 0
  const gate = callGate(() => now)

  for (let i = 0; i < 3; i++) {
    assert.equal(gate.paused('/homes/a'), false)
    gate.record('/homes/a', false)
  }
  assert.equal(gate.paused('/homes/a'), true)
  // Another account is not held back by this one.
  assert.equal(gate.paused('/homes/b'), false)
  now = 15 * 60_000
  assert.equal(gate.paused('/homes/a'), false)
  gate.record('/homes/a', false)
  assert.equal(gate.paused('/homes/a'), true)
  now = 30 * 60_000
  gate.record('/homes/a', true)
  gate.record('/homes/a', false)
  assert.equal(gate.paused('/homes/a'), false)
})

// A stand-in `claude` first on PATH: the calls below start a real process and read what it prints.
// They share the module's pause, so they run in this order: two failures, a third that pauses, then a paused call.
const bin = await mkdtemp(join(tmpdir(), 'plan-flow-claude-'))
process.env.PATH = `${bin}${delimiter}${process.env.PATH ?? ''}`
const fakeClaude = async (script: string) => {
  await writeFile(join(bin, 'claude'), `#!/bin/sh\ncat > /dev/null\n${script}\n`)
  await chmod(join(bin, 'claude'), 0o755)
}
const LIMIT = "You've hit your weekly limit · resets Dec 7 at 8am (Asia/Seoul)"

test('a call that hit a usage limit gives the reason Claude Code printed, without the exit code', async () => {
  // The shape Claude Code 2.1.334 printed for an account past its weekly limit, trimmed.
  await fakeClaude(`printf '%s' '${JSON.stringify({ type: 'result', subtype: 'success', is_error: true, api_error_status: 429, result: LIMIT, total_cost_usd: 0, usage: {} }).replaceAll("'", "'\"'\"'")}'; exit 1`)

  assert.deepEqual(await claudeAsk(tmpdir(), 'no-such-agent')('SYSTEM', 'PROMPT'), { error: LIMIT, kind: 'usage_limit' })
  assert.deepEqual(await designAsk(tmpdir(), 'no-such-agent')('SYSTEM', 'PROMPT'), { error: LIMIT, kind: 'usage_limit' })
})

test('a call that prints no answer gives its stderr line, and a paused account says it paused, with the last reason, without running claude', async () => {
  await fakeClaude(`echo 'error: unknown option --safe-mode' >&2; exit 2`)
  assert.deepEqual(await claudeAsk(tmpdir(), 'no-such-agent')('SYSTEM', 'PROMPT'), { error: 'error: unknown option --safe-mode', kind: 'other' })

  await fakeClaude(`printf '%s' '{"type":"result","is_error":false,"result":"[]","total_cost_usd":0,"usage":{}}'`)
  assert.deepEqual(await claudeAsk(tmpdir(), 'no-such-agent')('SYSTEM', 'PROMPT'), { error: 'error: unknown option --safe-mode', kind: 'paused' })
})
