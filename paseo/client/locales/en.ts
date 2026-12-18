// What the plugin says on screen. English is the schema: every other table has the same keys
// and the same {{placeholders}}, which the tests check.
export const en = {
  title: 'Plan Flow',
  open: 'Open Plan Flow',
  loading: 'Loading the plan…',
  failed: 'Could not read the plan.',
  retry: 'Try again',
  empty: "The plan appears after this agent's next turn.",
  stalled: 'The plan could not be updated: {{reason}}',
  progress: '{{done}}/{{total}} · {{pct}}%',
  progressLabel: '{{done}} of {{total}} steps done',
  now: {
    running: '{{step}} in progress',
    working: 'Working',
    turn: 'Your turn · {{step}}',
    turnPlain: 'Your turn',
    permission: 'Waiting for permission · {{step}}',
    permissionPlain: 'Waiting for permission',
    error: 'Stopped on an error · {{step}}',
    errorPlain: 'Stopped on an error',
    done: 'Done',
  },
  checks_one: '{{count}} step to check',
  checks_other: '{{count}} steps to check',
  running: 'running',
  waiting: 'Your turn',
  together: 'parallel',
  expected: 'expected',
  finished: 'Done',
  fold: 'Fold {{title}}',
  unfold: 'Open {{title}}',
  status: {
    completed: 'done',
    in_progress: 'running',
    pending: 'waiting',
    blocked: 'blocked',
    skipped: 'skipped',
    needs_check: 'to check',
  },
  badge: 'Plan: {{done}} of {{total}} steps done',
}

export type Messages = typeof en
