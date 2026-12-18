/// <reference types="node" />
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { emptyBoard } from '../shared/board'
import type { FailureKind } from '../shared/failure'
import type { Board } from '../shared/types'
import type { DesignState } from './turn'

// Where Paseo plugins keep their own files: under the home of the daemon that runs the plugin, which
// passes it as PASEO_HOME (`paseo --home` runs a second daemon on the same machine).
const DIR = join(process.env.PASEO_HOME ?? join(homedir(), '.paseo'), 'plugin-data', 'plan-flow')
const FILE = join(DIR, 'boards.json')
// Written once the plugin has introduced itself, so it does so once per daemon.
const INTRODUCED = join(DIR, 'introduced.json')
// The newest boards kept; an agent past this many starts from an empty board.
const KEPT = 50

// `workspaceId` lets a workspace's sidebar row find its agents' boards; null when Paseo gave none.
// `design`: where the agent's designs stand, and the plugin's model calls for it.
// `failure`: why the newest model call for it gave no answer, until one answers; `kind` is missing
// on boards saved before 0.3.0.
export type Failure = { at: number; reason: string; kind?: FailureKind }
export type SavedBoard = { board: Board; savedAt: number; workspaceId?: string | null; design?: DesignState; failure?: Failure }
type Saved = Record<string, SavedBoard>

const readAll = async (): Promise<Saved> => {
  try {
    return JSON.parse(await readFile(FILE, 'utf8')) as Saved
  } catch {
    return {}
  }
}

export const loadBoard = async (agentId: string): Promise<{ board: Board; savedAt: number | null; design?: DesignState; failure?: Failure }> => {
  const saved = (await readAll())[agentId]
  return saved === undefined ? { board: emptyBoard(), savedAt: null } : saved
}

// Every saved board by agent id.
export const loadBoards = (): Promise<Readonly<Saved>> => readAll()

// Saves run one after another: two agents ending their turns at once would otherwise both read
// the file, and the second write would drop the first one's board.
let writing: Promise<unknown> = Promise.resolve()

export const saveBoard = (agentId: string, board: Board, now: number, workspaceId: string | null, design?: DesignState, failure?: Failure): Promise<void> => {
  const next = writing.then(() => write(agentId, { board, savedAt: now, workspaceId, ...(design === undefined ? {} : { design }), ...(failure === undefined ? {} : { failure }) }))
  writing = next.catch(() => undefined)
  return next
}

// Written to a temporary file and renamed over the old one, so a crash mid-write never leaves half a file.
const write = async (agentId: string, entry: SavedBoard): Promise<void> => {
  const all = { ...(await readAll()), [agentId]: entry }
  const newest = Object.fromEntries(Object.entries(all).sort(([, a], [, b]) => b.savedAt - a.savedAt).slice(0, KEPT))
  await mkdir(DIR, { recursive: true })
  const tmp = `${FILE}.${process.pid}.tmp`
  await writeFile(tmp, JSON.stringify(newest))
  await rename(tmp, FILE)
}

// Whether the plugin introduces itself now: true once, on a daemon where it has neither planned nor
// introduced itself. A daemon that already keeps boards is marked as introduced without a word.
export const takeIntro = (now: number): Promise<boolean> => {
  const next = writing.then(async () => {
    const done = await access(INTRODUCED).then(() => true, () => false)
    if (done) return false
    const fresh = Object.keys(await readAll()).length === 0
    await mkdir(DIR, { recursive: true })
    await writeFile(INTRODUCED, JSON.stringify({ at: now }))
    return fresh
  })
  writing = next.catch(() => undefined)
  return next
}
