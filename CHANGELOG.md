# Changelog

All notable changes to this mod. Versions follow `version` in `.claude-plugin/plugin.json`; installed copies update when it changes.

## 0.4.3 — 2026-12-22

### Changed

- The Paseo plugin 0.3.1 keeps and reshapes the plan on the newest Haiku and Sonnet your Claude Code knows, where it reshaped the plan on Sonnet 5.5. The mod itself is unchanged.

## 0.4.2 — 2026-12-18

### Changed

- When the mod's store cannot be read at session start, the session still follows the `enabled` option and starts with an empty board, where the rest of the start used to be skipped.
- The Paseo plugin 0.3.0 says in your language why its plan stopped updating and what to do (install Claude Code on the daemon machine, sign in, wait for a usage limit to reset), with Claude Code's own words beneath. Before the first plan its panel says when a plan appears, background agents are told they get none, and a new install shows one notice on where to open the panel. A read error shows its cause and a larger Try again button; side-by-side stages lose their lower bracket; labels read Running, Parallel, Expected and Result. Its listing has an icon, current screenshots in English, Korean and Simplified Chinese, and a demo video. Boards the plugin saved before 0.3.0 still read: their failure kind comes from the reason they kept.

## 0.4.1 — 2026-12-18

### Changed

- `/flow demo` shows its sample boards in the language the mod speaks: all nine languages, where 0.4.0 showed them in English outside Korean.
- The README says that Plan Flow is also a Paseo plugin and that it installs from Paseo's plugin list.

## 0.4.0 — 2026-12-18

### Added

- The tree, the drawer and the notices speak Japanese, Simplified and Traditional Chinese, Spanish, Brazilian Portuguese, German and French as well as English and Korean. Pick one with the `language` option; `auto` recognizes each of them in Claude Code's language setting and in the system locale.
- The README comes in the same nine languages.
- The Paseo plugin 0.2.0 shows its panel in those nine languages, following Paseo's own language, and its listing and overview are translated too.

## 0.3.0 — 2026-11-30

### Added

- Plan Flow is also a Paseo plugin, listed at https://paseo.sh/plugins/summerriversound/plan-flow. It keeps a plan board for each Paseo agent and shows it in the Explorer, above the composer and on the workspace row.
- Inside a Claude session that the Paseo plugin opened, the mod rests: it draws no plan and calls no planner model, and `/flow` points to the Paseo panel, so the plan is not made twice.

## 0.2.2 — 2026-11-17

### Changed

- The plan board is back as it was in 0.1.44: the plan tree above the prompt and the card flowchart in the drawer, kept by Haiku with Claude designing the plan.
- The request-list board of 0.2.0 and 0.2.1 is removed, with its state badge, progress rail, timeline drawer, all-sessions list, notifications, tab title and status-block option.

## 0.2.1 — 2026-11-17

### Changed

- The band starts with a state badge: `◐ Your turn N` on the permission colour, `Working` with the turning mark, or a green `✓ Done`.
- A progress rail of one node per chapter replaces the earlier chapters' rows on the band; the current chapter's title has a moving highlight while Claude works.
- Your items sit under a bar in the permission colour; what Claude goes on with and what waits on others fold to one dim line each.
- The drawer draws the chapters as a vertical timeline: the current chapter tinted, what is left branching off it with a tag naming whose it is.

## 0.2.0 — 2026-11-17

The board is now the session's requests instead of a plan.

### Added

- Each request you send is a chapter with what came of it; under the latest one sits what is left by who moves next: your turn (including an unanswered dialog question), what Claude goes on with, and what waits on someone else. Pull requests, releases and running background work show as they happen.
- Sonnet rereads the whole session and writes the board again at each answer that followed work and three minutes after an answer with nothing new; `/flow status` shows the tokens these writes used.
- A note above the band when you come back after three idle minutes: how the latest request ended, what it produced and what waits on you. Typing folds it.
- The session's subject becomes its tab title.
- The drawer (`/flow`, button `Show all ▸`) lists every chapter with its request, result and links, and at its end every other session's state from the last day.
- One notification when a session newly has something waiting on you.
- `statusBlock`, an experimental option, off by default: Claude ends each answer that followed work with a short status block the board reads.

### Removed

- The plan board: stages, tasks and checkpoints, parallel groups, parking, the card flowchart, the progress bar, the Haiku planner, the design call and its `design` option. Boards saved by earlier versions are not shown.

## 0.1.44 — 2026-11-12

### Added

- A `↻` button in the drawer's head, just left of the view switch: the small model looks again at once over what happened lately, even when nothing is new, and a toast says how many places it fixed.

### Changed

- A long goal can be read whole: the band shows it in up to three rows while open and one when folded, and the drawer's head shows all of it.

### Fixed

- The list view no longer hides its first steps under a goal longer than one row.

## 0.1.43 — 2026-11-12

### Changed

- Claude, reshaping the plan, also says where each step stands: it sets which steps are done, adds work the board missed as already done, and leaves what its answer left with you as a step to check or as expected work.
- Claude is asked to reshape the plan only when the board was left off: after an answer that followed work, when the small model looked at it and changed nothing, and at the next answer once a plan comes back after a detour. It is then told what the board is read for and may redraw the plan in hand whole. Asked this way the boards scored the same in replays as when it was asked after every answer, for less than half the cost.
- The small model that keeps the board thinks at low effort: the same boards in replays, with answers about a third shorter.
- Boards are kept for your 100 most recent sessions (20 before), so a session left open for a day finds its plan again after a reload. Call logs stay with the 20 most recent.
- A call to a connected tool reaches the small model with its short fields (a command, a title, a status) instead of a bare tool name.
- Each kept model call also keeps the start of what it answered, so a wrong board can be traced to the answer that drew it.

### Fixed

- An answer after work no longer goes by with the board unchanged.
- A reshape that got no answer, as when the model is busy with many sessions open, is asked again at the next answer after work.
- A redrawn plan whose steps came in separate additions takes the old plan's place; before, the new stages landed after the old ones.
- A step redrawn under the same title keeps its links and a check you already confirmed.
- When the mod's storage refuses a write, the board on screen stays as it is.

## 0.1.42 — 2026-11-09

### Added

- `/flow off` turns plan-flow off in the current session only: the tree and the drawer go away and no model is called. `/flow on` turns it back on and catches up on what happened meanwhile. The choice survives `/reload-plugins`.
- `/flow status` says whether plan-flow is on in this session, how new sessions start, whether Claude designs the plan, and the tokens its recent calls used.
- Option `enabled` (on by default): off, each new session starts with plan-flow off until `/flow on`.
- Option `design` (on by default): off, only Haiku keeps the board and Claude is never asked to reshape the plan.

### Fixed

- A stage marked done or skipped closes the steps still open under it. Before, the whole update was refused, losing the renames and statuses that came with it.

## 0.1.41 — 2026-11-09

### Changed

- Claude reshapes the plan after each answer that followed work, not only when a plan starts or its goal changes, so the title, the goal and the stages still ahead follow the work as it widens. An answer with no tool call behind it asks nothing.
- The plans a session finished stay on the board: listed at the top of the drawer, newest first, each opening to its steps, and named on one muted row under the goal above the prompt. When the work goes back to one, it comes back as the plan in hand.

### Fixed

- A waiting step the work went past (a later step under the same parent already finished) is no longer started on its own and left running.
- A done step keeps no note, even one given with the update that finished it.
- A command with no description reaches the planner cut short, so the text it carries is less likely to read as a request.

### Added

- The call log records each model call's token use, so a design call that missed the conversation's cache shows.

## 0.1.40 — 2026-11-09

### Fixed

- The board no longer stops following a long session partway through. Reshaping the plan with Claude no longer holds the side planner back, and the mod stops waiting for it after two minutes; a look that fails or times out is tried once more 15 seconds later.

### Added

- The mod keeps a short record of its recent model calls for each session in its own store, beside the saved boards: when, which call, how long it took and how it ended. Nothing of it reaches Claude.

## 0.1.39 — 2026-11-06

### Fixed

- A turn that ends while background agents, workflows or shells still run no longer reads `Waiting for your answer`: the line says how many background tasks are running, in plain text, and the running step keeps its usual colour.

## 0.1.38 — 2026-11-06

### Changed

- Work Claude goes on with without asking, the review, merge or release that follows your request included, is a solid step. Only work that waits on your go-ahead or on someone else hangs dotted after the plan.
- A finished plan keeps its dotted work, on the band, after the drawer's closing note, and on the desktop cards.

## 0.1.37 — 2026-11-06

### Changed

- While Claude works, the planner looks at most once every 20 seconds, and what Claude said meanwhile goes with the next look, so many open sessions do not each call it several times a minute. Your messages, Claude's answers and a new plan's design are still looked at at once.

## 0.1.36 — 2026-11-06

### Changed

- Claude designs the plan: when the planner starts a plan or changes its goal, a copy of the conversation asks Claude once, after it has taken your message, for the goal as the end you are after and the stages the whole way there. The working conversation is untouched, and the copy reads it from the session's cache.
- The goal names the end you are after, not the steps, and stages ahead of the work stay on the board instead of being dropped.
- The planner hears what Claude says between its calls and looks again then, so the running step follows the work sooner.

## 0.1.35 — 2026-11-06

### Fixed

- When Claude asks you to approve, choose or say whether to go on, the planner keeps the step waiting on your answer open instead of closing the plan, so the board shows `● 답변 기다리는 중` rather than reading 100% done.

## 0.1.34 — 2026-11-06

### Changed

- When Claude waits on you, the board says so in a third colour, the one Claude Code gives its permission prompts: `● 답변 기다리는 중` under the progress bar, and the running step's mark and `답변 기다림` in place of `진행 중`. Besides an open question or permission, a turn that ended with work still open now counts as waiting, so a step no longer sits at `진행 중` without moving while Claude waits for your reply.

## 0.1.33 — 2026-11-06

### Changed

- A finished plan no longer leaves the band above the prompt after 5 seconds. It folds to its title, goal and full progress bar and stays until the next plan starts; press the title to open it. The fold you set while work runs is kept apart.

## 0.1.32 — 2026-11-06

### Fixed

- Expected work shows in the band above the prompt. It asked for three rows the band seldom had left, so it never appeared there; when rows run short it now drops its lone dotted row, then shares one row (`┆ ◌ PR 올리기 · npm 배포`).

## 0.1.31 — 2026-11-06

### Added

- Work likely to follow the plan, such as review comments once a pull request is open, hangs dim and dotted after the last stage: in the band, in the drawer's flowchart and list, and as faint cards on the desktop app. Two at most; it does not count towards progress, becomes a step when it starts, and goes when the plan finishes.

## 0.1.30 — 2026-11-06

### Changed

- `↺` shows only while a reopened step is still open; once it is done again the mark goes.
- A step that is done drops the note it carried while it waited for a check or was blocked, so a question already answered does not stay on the board.

## 0.1.29 — 2026-11-06

### Fixed

- The running step moves again while Claude works. The side planner often marked steps done without starting the next one, so no step was running and nothing was drawn as running; now, after each look, open work always has a step running.

## 0.1.28 — 2026-11-06

### Changed

- A plan's title and goal name the work by its subject, not "the current PR" or a bare number, so a glance at the board tells one session from another. When the request only says "this" or "current", the planner renames the plan once the work shows what it is about.

## 0.1.27 — 2026-11-05

### Changed

- The board keeps up with what is in progress: the planner hears which calls failed, so a failed test no longer marks its step done; it hears reads and searches and looks once a minute while Claude only investigates; it hears a subagent's calls; and a background task's notice no longer counts as your request.

## 0.1.26 — 2026-11-05

### Changed

- Claude no longer keeps the board. A small model the mod calls itself (Haiku) watches your messages, the calls Claude makes and Claude's answers, and keeps the board from the side. Nothing of plan-flow reaches Claude any more: no `plan` tool, no instruction in the system prompt, no note on your messages or on tool results, so the mod does not change how Claude works.

### Removed

- The `enforce` option, which refused edits until there was a plan.

## 0.1.25 — 2026-11-05

### Changed

- The note Claude reads with each request only says where the board stands; the cases to sort a request into sit once in the system prompt, with nothing telling Claude to update the board before working or to ask first. In a side-by-side run this cut Haiku sessions from 121 to 72 seconds.

### Added

- Press a parked plan at the bottom of the drawer to see its steps; press again to close it.

## 0.1.24 — 2026-11-05

### Fixed

- On the desktop app the band's `동시에` tag keeps its row height, and the fold arrow sits right after the plan title.
- In the desktop list view the tree lines run on beside a picked step's buttons.

## 0.1.23 — 2026-11-05

### Fixed

- On the desktop app the `동시에` tag keeps the height of its row instead of standing taller than it.

## 0.1.22 — 2026-11-05

### Fixed

- In the desktop drawer, opening a step in one of two side-by-side cards no longer stretches the other into an empty box.

## 0.1.21 — 2026-11-05

### Changed

- When Claude adds a new stage at the end of a plan that still has open work, the plan tool asks whether that work is a detour, so it gets parked and comes back instead of piling up as one more stage.

## 0.1.20 — 2026-11-05

### Fixed

- In the desktop drawer, a plan that starts or ends with stages side by side no longer draws a line hanging above or below them.

## 0.1.19 — 2026-11-05

### Changed

- Each request's board note lists the plan's stages with their ids and status, and asks Claude to put continuing work or a fix under the stage it continues, instead of adding a new stage at the end.
- When the goal is rewritten a second time, or work is added to a finished plan, Claude is told to consider closing the plan and starting a new one, so the board stays one piece of work rather than a log of the session.

## 0.1.18 — 2026-11-05

### Fixed

- In the desktop list view the `├─` guides line up with the step titles on every row. Rows are pressable end to end, and a picked step shows its detail, note and primary buttons under it.

## 0.1.17 — 2026-11-05

### Changed

- On the desktop app every pressable row of the drawer, and the band's title row, takes a click or Enter anywhere on the row and lights up under the pointer.
- A step's `확인 완료` and `논의` are primary buttons at the right, with space above them.
- A desktop drawer too narrow for the flowchart shows the list.

### Fixed

- The desktop card's title row spans the card with its count at the right edge. The fill that floated inside the card is gone.

## 0.1.16 — 2026-11-05

### Changed

- The desktop drawer's cards follow the mockup. Each title row sits on a faint fill, rows are split by hairlines and light up under the pointer, and links sit at the end of their row. Done steps are muted, and only running steps are semibold.

## 0.1.15 — 2026-11-05

### Fixed

- In the terminal drawer the box of tasks that run together is closed on its right, and a long note wraps inside it instead of running to the stage box's border.

## 0.1.14 — 2026-11-05

### Fixed

- On the desktop app the count beside the progress bar stays on one line, and cards side by side are the same height.
- `동시에` is a small pill beside each task that runs with its siblings, instead of a tag on its own line.
- The desktop list view keeps the character tree again, under the head in the app's type.

## 0.1.13 — 2026-11-05

### Changed

- On the desktop app and in the editor, the band and the drawer are set in the app's own type instead of monospaced lines. The title is a heading, the goal and details are smaller and muted, the progress bar is a rounded bar with counts beside it, and steps are indented by level.
- Drawer cards set stage titles in semibold and counts in small type. Tasks that run together sit under a small rounded tag, and links show as chips.
- The running step on the desktop shows a small turning circle beside its title.
- The desktop list view is a real indented list whose stages still fold.

## 0.1.12 — 2026-11-05

### Changed

- On the desktop app the lines between the drawer's cards show, cards side by side each fill their half, and every card lines up with the ones above and below.

## 0.1.11 — 2026-11-05

### Changed

- On the desktop app and in the editor, the drawer's flowchart is drawn with real boxes: each stage a rounded card, the running one in text colour, joined by thin lines that split and join around stages side by side. The terminal drawer is unchanged.

## 0.1.10 — 2026-11-05

### Changed

- A step no longer quietly holds several things you check one by one: the instruction asks Claude for one checkpoint per thing you check on its own, and a step that goes through 8 changes with the plan unchanged gets one note asking Claude to split it.

## 0.1.9 — 2026-11-05

### Changed

- The band folds and unfolds by pressing its title, which ends in a muted `▴` or `▾`; the fold buttons are gone. `[ 흐름도 보기 ▸ ]` sits alone at the right edge of the title line as a primary button, in the accent colour in the terminal and the app's primary button on the desktop.

## 0.1.8 — 2026-11-05

### Changed

- The band's `접기 ▴` and `흐름도 보기 ▸` are framed buttons like the drawer's (`[ 접기 ▴ ]`), a native button on the desktop app, so they read as something to press. With review-inbox 0.28.1 or later, the band sits above review-inbox's.

## 0.1.7 — 2026-11-05

### Changed

- The empty drawer says what fills it: a request that takes several steps makes Claude draw its plan there. The message wraps to the drawer's width instead of running past a narrow drawer.

## 0.1.6 — 2026-11-05

### Added

- Each plan carries a goal: one sentence on what the work is for, which Claude gives with the plan and rewrites when follow-up work widens it. The band shows it dim under the title, also when folded; the drawer's head wraps it to three rows.

## 0.1.5 — 2026-11-05

### Added

- The band's title line says when a newer plan-flow is ready: `↑ 0.1.6 installed · /reload-plugins` when a newer copy sits beside this one, or `↑ 0.1.6 is out · update in /plugin` when the repository has one. The repository is read at most once a day, and not at all when `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is set.

## 0.1.4 — 2026-11-05

### Changed

- Stages are named for what this task produces, not for the repo's routine: a stage name that would fit any task (setup, decision record, implement, PR) is a phase, and the issue comment, worktree, tests, commit and pull request go inside the stage they serve. A stage holding most of the tasks is split by what each part delivers.
- When a new plan has a stage named only for the routine, the tool's answer names it back so Claude renames it.

## 0.1.3 — 2026-11-05

### Fixed

- The reminder after Claude's first change no longer says the board has no plan when it holds a finished one; it tells Claude to set a new plan or add steps to the finished one.

## 0.1.2 — 2026-11-05

### Changed

- Steps are checkpoints for following where the work stands, not the edits: titles and details say what is done for the project, without file names, code or commands.

## 0.1.1 — 2026-11-05

### Changed

- The closing note sets its labels (Goal, Result, Links) in one column, wraps each text under its own start and leaves a blank row between parts.
- Claude is nudged to set a plan: each request on an empty board carries a short note, and when Claude first changes something in a turn with no plan, one line after that tool's result reminds it. Nothing is refused unless `enforce` is on.
- Stages are named for what will exist when they are done; setup and wrap-up steps go inside the stage they serve, and a stage holding a single task stays a plain step.
- Steps set without a detail are named back to Claude so it fills them in.

## 0.1.0 — 2026-11-04

First release.

### Added

- A `plan` tool Claude calls to lay out the work as stages, tasks and checkpoints, with steps that run at the same time, and to move through it step by step.
- Above the prompt, a live tree of the plan: title, progress bar, the running step with its one-sentence detail, at most 10 rows around the current step, and a button to fold it to the title and progress bar.
- `/flow` opens a side drawer that draws the plan as a card flowchart, with splits and joins for parallel steps, boxes that unfold one level at a time, and a list view for a narrow drawer. It follows the running step until you scroll.
- Steps carry links to what they produced (a PR, issue, commit, artifact or file), shown in the drawer as short names that open on click.
- Steps only you can confirm wait for your check without holding progress back, gathered on one line; pressing a step in the drawer offers "Checked" and "Discuss", which drafts a message in the prompt box.
- The board follows the session's work: added work joins the plan, a detour parks it until the detour ends, starting over cancels it.
- A finished plan ends the drawer with a closing note on what it was for and how that was reached.
- English and Korean, chosen by the `language` option, else Claude Code's language setting, else the system locale.
- Options: `autoShow` (show the tree as soon as a plan starts, on by default) and `enforce` (refuse edits until there is a plan, off by default).
- `/flow demo` walks through sample boards without touching your own.
