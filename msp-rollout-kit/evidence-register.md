# Pilot evidence register

Use this alongside the [pilot scorecard](pilot-scorecard.md) for observations that help the MSPs interpret results. Use pilot codes and fictional inputs. Keep work files, prompt text, personal information and progress backups out of shared evidence.

## Local product verification

On 10 December 2026 the Cowork baseline production build passed all 33 Playwright checks. This covered the nine first-task routes, 37 practice downloads, printable completion certificate, mobile keyboard focus, saved progress recovery and exclusion of the kit from the learner build. The Cowork lab checks covered all five stages, feedback on unsafe choices, keyboard focus, the corrected draft and completion after reload. The lab ran against fictional records without outbound requests.

The updated production build passed all 38 Playwright checks on 10 December 2026. The five additional checks covered Cowork discovery, progress and drill navigation, distinct practice download names, prompt filtering and reminders for unfinished prompt fields. An automated axe scan found no violations across eight learner routes in Edge at 390 px in light and dark mode. A separate numeric check verified heading and body text contrast on the home hero at six viewport sizes.

In a separate loopback Edge check at 390 px, 14 learner routes produced 30 same-origin GET requests, no external requests and no cookies. A synthetic capstone note survived reload, appeared in an exported backup and cleared on reset. Support note copying used a local clipboard substitute for that check.

## Optional pilot observations

| Date and supplied task link | Pilot code or group | Browser or app and practice route | What the learner checked | Blocker or follow-up |
| --- | --- | --- | --- | --- |
| [Date and route] | [Code or group] | [Browser/app and route] | [Synthetic fact, calculation, missing item or decision] | [Issue and next action] |

If the pilot includes the optional Cowork lab, record whether learners scoped the task, rejected the unauthorised tracker change and send, and verified key details against the fictional records. Keep this observation separate from the assigned task score.
