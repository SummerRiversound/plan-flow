import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fontScaleOf } from '../client/font'

const sizes = (base: number) => ({ sm: base - 2, base, lg: base + 2, xl: base + 4, '2xl': base + 6, '3xl': base + 8, '4xl': base + 10, content: base, code: base - 1 })

test("the panel's text grows and shrinks with Paseo's interface size, and keeps its own sizes on a host that gives none", () => {
  assert.equal(fontScaleOf({})(13), 13)
  assert.equal(fontScaleOf({ fontSize: sizes(14) })(13), 13)
  assert.equal(fontScaleOf({ fontSize: sizes(18) })(13), 17)
  assert.equal(fontScaleOf({ fontSize: sizes(12) })(15), 13)
})
