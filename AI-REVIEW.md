# AI review of the independent V4 build

27 December 2026

This follows the development conversation, execution logs and saved tests. The project began without Git commits. The first snapshot, cdbf6ac (v4-approved), preserves the approved design. Earlier steps are conversational evidence, not reconstructed commits. The separate earlier implementation was excluded. This account does not replace the original AI transcripts.

## What the assistant got wrong

| Stage | Observed mistake | Discovery and correction | Verification |
| --- | --- | --- | --- |
| Setup | The initial shell sequence continued after directory creation failed. It attempted initialization in the parent directory. | Permission errors exposed the wrong working directory. Subsequent operations used a checked project directory and stop-on-error behavior. | Local Git root and tracked project files were checked. Local npm registry access remained blocked. |
| First validator | The reference map missed PN and TZ. Four numeric year characters also admitted 0001 and 0999. The code interpreted Excel tabs as part of one ID. | Six failing checks after the initial 21 tests exposed those gaps, including classification of 1800. Added MCA-backed mappings, a year plausibility policy, cell coordinates and first-occurrence references. | The run went from 32 passes and 6 failures to 38 passes. See tests/audit.test.ts. |
| Error highlighting | AAA-12X4 highlighted 12X4. Three correct digits looked wrong. | The rendered row showed the issue. A regression test failed before the change. Digit checks now locate the incorrect character. | 42 passes and 1 failure became 43 passes. Chromium confirmed X at position 7. |
| Browser harness | An unscoped selector for small text matched both the privacy notice and duplicate reference. A direct fill of 10,000 rows timed out. | Scoped the selector to the row. Tested a real clipboard paste separately. A later wording change also left an outdated wait for “checked locally”. | The corrected checks passed. The direct-fill timeout was not evidence of validator failure. |
| Benchmark | The initial timing measured one repeated ID and only asserted the row count. | Replaced it with varied input and assertions on each result. The latest benchmark uses 50,000 unique IDs. | See TESTING.md for boundaries and separate browser evidence. |

## Failures reproduced against the approved V4 snapshot

Commit 147a844 adds only tests. Running npm test there produced 47 passes and 6 failures. The following are the six observed regressions.

1. Quoted multiline spreadsheet text split into extra rows and promoted an embedded AAA-1234 to a valid standalone result.
2. A quoted tab with an escaped double quote introduced an extra column. The new shared cell reader handles both cases and keeps the input count aligned with the validation results.
3. AA-1234 reported a missing hyphen even though the prefix was short. The diagnostic now explains the three-letter requirement.
4. INVALID was treated as an LLPIN missing a hyphen. Unrecognized text now gets a general format explanation.
5. A zero-width prefix before an equals sign escaped formula neutralization. The guard now recognizes leading Unicode format and control characters in both exports.
6. A1A-1234 marked all three prefix characters. It now identifies the digit alone.

All six tests pass with the corrections. The frozen sample screenshots matched byte for byte. These corrections change parsing or diagnostics for affected inputs only. They do not establish that an identifier was issued.

## Evidence boundaries

The V4 design scores were subjective assessments. Automated accessibility checks do not establish screen-reader compatibility. The official brand reference was measured on the public homepage. This is an independent assessment. No production deployment was made.
