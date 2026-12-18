import { expect, test } from 'claude-code/testing'
import { LANGUAGES, pickLanguage, setLanguage, t } from '../paseo/shared/i18n'
import { shots, shotText } from './snapshot'
import { DEMO_WORDS, demoList, scenarios } from './scenarios'
import { cells } from './width'

test('the language is the option, else Claude Code language setting, else the locale, else English', () => {
  expect(pickLanguage('ko', 'English', 'en_US.UTF-8')).toBe('ko')
  expect(pickLanguage('auto', '한국어', 'en_US.UTF-8')).toBe('ko')
  expect(pickLanguage('auto', 'Korean', undefined)).toBe('ko')
  expect(pickLanguage('auto', undefined, 'ko_KR.UTF-8')).toBe('ko')
  expect(pickLanguage('auto', 'kotlin', 'C')).toBe('en')
  expect(pickLanguage(undefined, undefined, undefined)).toBe('en')
})

test('auto recognizes each language by its code, its English name and its own name', () => {
  const cases: [string, string[]][] = [
    ['ja', ['ja', 'ja-JP', 'Japanese', '日本語', 'ja_JP.UTF-8']],
    ['zh-CN', ['zh', 'zh-CN', 'zh-Hans', 'Chinese', '中文', '简体中文', 'zh_CN.UTF-8', 'Simplified Chinese']],
    ['zh-TW', ['zh-TW', 'zh-HK', 'zh-Hant', 'zh_TW.UTF-8', '繁體中文', 'Traditional Chinese', 'Chinese (Traditional)']],
    ['es', ['es', 'es-419', 'Spanish', 'Español', 'es_ES.UTF-8']],
    ['pt-BR', ['pt', 'pt-BR', 'Portuguese', 'Português', 'pt_BR.UTF-8']],
    ['de', ['de', 'de-DE', 'German', 'Deutsch', 'de_AT.UTF-8']],
    ['fr', ['fr', 'fr-CA', 'French', 'Français', 'fr_FR.UTF-8']],
  ]
  for (const [language, values] of cases) for (const v of values) expect(pickLanguage('auto', v, undefined)).toBe(language)
  for (const option of LANGUAGES) expect(pickLanguage(option, 'English', 'en_US.UTF-8')).toBe(option)
  for (const v of ['default', 'estonian', 'javascript', 'chip', 'dev']) expect(pickLanguage('auto', v, undefined)).toBe('en')
})

// Every key path, with a function's arity, so a missing or misshapen entry fails here and not on screen.
const shape = (value: unknown, path = ''): string[] =>
  typeof value === 'function'
    ? [`${path}/${value.length}`]
    : typeof value === 'object' && value !== null
      ? Object.entries(value).flatMap(([k, v]) => shape(v, `${path}.${k}`)).sort()
      : [path]

test('every language has the English keys, and each string shows the numbers and names it is given', () => {
  try {
    setLanguage('en')
    const en = t()
    const english = shape(en)
    for (const language of LANGUAGES) {
      setLanguage(language)
      const table = t()
      expect(shape(table)).toEqual(english)
      if (language !== 'en') expect([table.empty, table.pane, table.foot.follow]).not.toEqual([en.empty, en.pane, en.foot.follow])
      const usage = { count: 12, input: 12, cacheRead: 12, output: 12 }
      for (const out of [table.progress(2, 12), table.more(12, 2, 12), table.activity.background(12), table.board.switched('A2', 'v', 'B12'), table.status(true, false, true, 12, usage, usage)]) {
        expect(out).toContain('12')
        expect(out).not.toMatch(/undefined|NaN/)
      }
    }
  } finally {
    setLanguage('ko')
  }
})

test('in English every view and demo reads without Hangul and fits its width', () => {
  setLanguage('en')
  try {
    for (const s of shots()) {
      expect(`${s.key}\n${shotText(s)}`).not.toMatch(/[가-힣]/)
      for (const l of shotText(s).split('\n')) expect(cells(l)).toBeLessThanOrEqual(s.width)
    }
    expect(demoList()).not.toMatch(/[가-힣]/)
    for (const s of scenarios()) for (const f of s.frames) expect(f.label).not.toMatch(/[가-힣]/)
    const basic = shots().find(s => s.key === 'basic drawer 53')
    expect(basic === undefined ? '' : shotText(basic)).toContain('Expand all')
  } finally {
    setLanguage('ko')
  }
})

test('every language has a word for each English demo word', () => {
  const english = Object.keys(DEMO_WORDS.en).sort()
  for (const [language, words] of Object.entries(DEMO_WORDS)) {
    expect(`${language} ${Object.keys(words).sort().join('|')}`).toBe(`${language} ${english.join('|')}`)
    for (const [ko, word] of Object.entries(words)) expect(`${language} ${ko} ${word.includes('{n}')}`).toBe(`${language} ${ko} ${ko.includes('{n}')}`)
  }
})

for (const language of LANGUAGES) {
  test(`in ${language} every view fits its width${language === 'ko' ? '' : ' and every demo reads without Hangul'}`, () => {
    try {
      setLanguage(language)
      for (const s of shots()) {
        for (const l of shotText(s).split('\n')) expect(`${s.key} ${cells(l)}`).toBe(`${s.key} ${Math.min(cells(l), s.width)}`)
        if (language !== 'ko') expect(`${s.key}\n${shotText(s)}`).not.toMatch(/[가-힣]/)
      }
      if (language !== 'ko') {
        expect(demoList()).not.toMatch(/[가-힣]/)
        for (const sc of scenarios()) for (const f of sc.frames) expect(f.label).not.toMatch(/[가-힣]/)
      }
    } finally {
      setLanguage('ko')
    }
  })
}
