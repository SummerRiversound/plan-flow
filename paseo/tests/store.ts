import assert from 'node:assert/strict'
import { access, mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { emptyBoard } from '../shared/board'

// The store keeps its file under the daemon's Paseo home, so the test gives it a fresh one.
const home = await mkdtemp(join(tmpdir(), 'plan-flow-store-'))
process.env.PASEO_HOME = home
const { loadBoard, loadBoards, saveBoard } = await import('../server/store')

const titled = (title: string) => ({ ...emptyBoard(), plan: { ...emptyBoard().plan, title } })

test('two agents that end their turns at once both keep their boards, each with its workspace', async () => {
  await Promise.all([saveBoard('a', titled('A'), 1, 'w1'), saveBoard('b', titled('B'), 2, null)])

  const all = await loadBoards()
  assert.equal(all.a?.board.plan.title, 'A')
  assert.equal(all.a?.workspaceId, 'w1')
  assert.equal(all.b?.board.plan.title, 'B')
  assert.equal(all.b?.workspaceId, null)
  assert.equal((await loadBoard('c')).savedAt, null)
})

test("the boards are kept under the daemon's own Paseo home, so two daemons on one machine keep their own", async () => {
  await saveBoard('d', titled('D'), 3, null)
  await access(join(home, 'plugin-data', 'plan-flow', 'boards.json'))
})

test("the reason the last model call failed is kept with the board, and a later save without one drops it", async () => {
  await saveBoard('e', titled('E'), 4, null, undefined, { at: 4, reason: 'weekly limit' })
  assert.deepEqual((await loadBoard('e')).failure, { at: 4, reason: 'weekly limit' })

  await saveBoard('e', titled('E'), 5, null)
  assert.equal((await loadBoard('e')).failure, undefined)
})

test('the plugin introduces itself once on a daemon that has never planned, and never where boards are kept', async () => {
  const fresh = await mkdtemp(join(tmpdir(), 'plan-flow-intro-'))
  process.env.PASEO_HOME = fresh
  // A second copy of the store, which reads its Paseo home when it loads.
  const again = '../server/store?fresh'
  const first = (await import(again)) as typeof import('../server/store')
  assert.deepEqual(await Promise.all([first.takeIntro(1), first.takeIntro(1)]), [true, false])
  assert.equal(await first.takeIntro(2), false)

  // This file's daemon already keeps boards from the tests above.
  process.env.PASEO_HOME = home
  const { takeIntro } = await import('../server/store')
  assert.equal(await takeIntro(3), false)
})
