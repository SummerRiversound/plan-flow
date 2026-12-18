import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as locales from '../client/locales'
import { LANGUAGES } from '../shared/i18n'

type Tree = { [key: string]: string | Tree }
const leaves = (tree: Tree, at = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) => (typeof value === 'string' ? [[`${at}${key}`, value] as [string, string]] : leaves(value, `${at}${key}.`)))
const holes = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]).sort()

const { en, ...others } = locales as unknown as Record<string, Tree>
const tables = Object.entries(others)

test("the plugin's own words come in every language the mod speaks", () => {
  assert.equal(tables.length + 1, LANGUAGES.length)
})

test('every language has each English entry, filled, with the same placeholders', () => {
  const english = new Map(leaves(en!))
  for (const [name, table] of tables) {
    const mine = new Map(leaves(table))
    assert.deepEqual([...mine.keys()].sort(), [...english.keys()].sort(), name)
    for (const [key, text] of mine) {
      assert.ok(text.trim() !== '', `${name} ${key} is empty`)
      assert.deepEqual(holes(text), holes(english.get(key)!), `${name} ${key}`)
    }
  }
})
