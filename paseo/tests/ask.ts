import assert from 'node:assert/strict'
import { test } from 'node:test'
import { accountEnvOf, answerOf, callGate, failureOf, plannerArgs } from '../server/ask'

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
