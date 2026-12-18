import type { PluginTheme } from '@getpaseo/plugin'

// Paseo's base interface size, which the panel's sizes were set against.
const BASE_FONT = 14

// Text follows Settings > Appearance: every size scales with the theme's base size. Hosts before
// Paseo 0.21 give no sizes, so the panel keeps the ones it was drawn with.
export const fontScaleOf = (theme: Pick<PluginTheme, 'fontSize'>): ((px: number) => number) => {
  const scale = (theme.fontSize?.base ?? BASE_FONT) / BASE_FONT
  return px => Math.round(px * scale)
}
