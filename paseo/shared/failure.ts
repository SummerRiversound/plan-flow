// Why a model call gave no answer, as a kind the panel explains in the person's language; the
// words Claude Code or the system gave stay beside it, untranslated.
export const FAILURE_KINDS = ['not_installed', 'signed_out', 'usage_limit', 'timeout', 'paused', 'other'] as const
export type FailureKind = (typeof FAILURE_KINDS)[number]

// The kind of a reason Claude Code printed, or of an older saved reason that carries no kind.
export const failureKindOf = (reason: string): FailureKind => {
  // Only a spawn that found no command: Claude Code itself may print ENOENT for a file it could not open.
  if (/\bspawn \S+ ENOENT\b|command not found|not found: claude/i.test(reason)) return 'not_installed'
  if (/usage limit|weekly limit|session limit|limit reached|hit your .*limit|rate.?limit|credit balance|\b429\b/i.test(reason)) return 'usage_limit'
  if (/not logged in|\blog ?in\b|\bsign(ed)? ?in\b|authenticat|oauth|api key|unauthori[sz]ed|\b401\b/i.test(reason)) return 'signed_out'
  if (/timed out/i.test(reason)) return 'timeout'

  return 'other'
}
