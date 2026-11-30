# Spot-check — run 20261130T173257Z-w7q2 — CONFIDENTIAL
Fixed sample: first BP of S01 and of the shards at positions ceil(i x 37 / 10) for i = 2..10 (S08, S12, S15, S19, S23, S26, S30, S34, S37). No web_fetch rows and no page_unreadable rows exist, so none were added. Checked by the reviewing agent against fresh reads (agent-checked, not machine-verified).

| BP ID | shard | outcome quote found | tail quote found | total_length row / now | pass |
| --- | --- | --- | --- | --- | --- |
| SEC11-BP01 | S01 | yes | yes | 7217 / 7217 | pass |
| OPS01-BP01 | S08 | yes | yes | 9944 / 9944 | pass |
| OPS02-BP04 | S12 | yes | yes | 10188 / 10188 | pass |
| OPS07-BP01 | S15 | yes | yes | 11401 / 11401 | pass |
| SEC04-BP01 | S19 | yes | yes | 8573 / 8573 | pass |
| SEC08-BP01 | S23 | yes | yes | 6610 / 6610 | pass |
| REL01-BP04 | S26 | yes | yes | 6277 / 6277 | pass |
| REL06-BP01 | S30 | yes | yes | 6580 / 6580 | pass |
| REL11-BP01 | S34 | yes | yes | 7996 / 7996 | pass |
| REL13-BP01 | S37 | yes | yes | 6340 / 6340 | pass |

Totals: 10 sampled, 10 passed, 0 shards redone, 0 unreadable lines.
