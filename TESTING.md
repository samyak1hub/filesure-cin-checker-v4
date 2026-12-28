# V4 verification record

## 28 December 2026 · Redesigned checker

[Release e0dd430](https://github.com/samyak1hub/filesure-cin-checker-v4/commit/e0dd430cbb4580bc6c0ef0a52f99fb5dd9997a77) passed 56 local tests with no failures or skips. The production build passed TypeScript and Vite checks. These are local results.

- Three additional tests cover comma-separated cells, quoted commas, blank cells and precise space or non-breaking space positions in CINs and LLPINs.
- The export test now quotes the formula input `"=SUM(1,2)"` so the comma stays in one cell. The CSV and TSV formula-protection assertions remain in place.
- Headless Chrome exercised the input and results views at 320, 375, 768 and 1440 CSS pixels without horizontal page overflow. The checks included the keyboard shortcut, invalid filter, sample loading and pagination across 102 rows. See [screenshots](README.md#screenshots).
- On the public website, pasting the following input returned two valid formats and one invalid row. The first row highlighted the space at position 7.

```text
L17110 MH1973PLC019786
L17110MH1973PLC019786, AAA-1234
```

The earlier accessibility, clipboard and network observations below apply to the previous build. They were not repeated in full for this release.

## 27 December 2026 · Earlier build

## Reproduce

Use Node 24.24.0 or a compatible version with native TypeScript stripping. Run npm ci, npm test, npx tsc --strict --noEmit, npm run build and node tests/benchmark.ts. For the optional browser suite, install playwright and axe-core in a disposable checkout without saving dependency changes, install Chromium using Playwright, start npm run preview, then run node tests/browser.mjs. PREVIEW_URL can point at the isolated preview.

Local Windows Node 26.13.0 could execute the validation tests. Local registry requests failed with EACCES and the offline cache lacked the Tailwind Vite plugin. The Vercel sandbox ran the build and browser checks using Node 24.24.0, TypeScript 5.9.3, Vite 7.3.8, Playwright Core and a separate Chromium binary. Browser dependencies were isolated from the application. The sandbox harness adjusted browser launch and axe paths, captured screenshots and wrote the downloaded CSV for independent inspection.

## Results

- 43 baseline tests passed. With 10 new tests, 47 passed and 6 failed before corrections. All 53 passed locally and in the sandbox after corrections.
- Strict TypeScript and production build passed. SHA-256 comparison matched all 21 local source, test, configuration and lock files to the remote build inputs.
- Chromium exercised keyboard sample loading, Ctrl+Enter, row expansion, malformed characters, duplicate links to original cells, filtering, pagination, clipboard, CSV, empty input, reduced motion and quoted Excel cells.
- No page overflow at 320, 375, 768, 820 or 1440 CSS pixels. No axe violations in the expanded sample at 375, 768 and 1440. Exact PNG hashes matched the approved V4 sample at all three widths. This tests a specific state in one browser.
- 10,000 duplicate rows pasted at 320px. A separate 50,000-row mixed paste at 1280px produced 25,000 valid formats, 12,500 invalid, 12,500 review and 24,998 duplicates overlapping those categories. Python csv.reader independently parsed the actual UTF-8 BOM download in strict mode and checked all 50,000 source positions, normalized IDs, statuses, first duplicate references, 14-column widths and relevant zero-padded registration or sequence fields.
- A separate automated case used 25,000 two-column spreadsheet rows, checking the last exported coordinate and 49,999 duplicates.

## Benchmark

tests/benchmark.ts generates 50,000 distinct synthetic inputs before timing. Equal groups cover PN CINs, LLPINs, future years and unrecognized states. The year parameter is fixed at 2026. One warmup precedes 11 timed runs using performance.now. Each run checks all statuses, absence of duplicates and applicable decoded numbers or error reasons outside the timer. Median checkBatch time was 121.03 ms locally and 125.59 ms in the sandbox. The timer includes splitting, normalization, duplicate tracking, validation, decoding and row creation. It excludes clipboard, input rendering, React, CSV, assertions and network. The browser runs verify completion, not a latency target. Hardware, garbage collection and workload affect timing.

## Privacy

Source inspection found no lookup service, analytics, persistent input store or outbound data submission. Fonts are bundled. In a fresh Chromium context, after assets loaded, the monitor observed zero HTTP(S) requests or new WebSockets through input, checks, filtering, copy and download. Local and session storage, IndexedDB database lists, readable cookies, URL query and fragment were empty at completion. This concerns application behavior in this run. Explicit copy writes to the system clipboard and CSV creates a local file. Clipboard sync, browser extensions, history restoration and downloaded-file handling are outside this guarantee.

## Reference and interpretation limits

- [MCA 1990 register](https://www.mca.gov.in/Ministry/pdf/llpreg_1990.pdf) includes U45206OR1990GAT002456 and U29230TZ1990PTC002571. [Pune notice](https://www.mca.gov.in/Ministry/pdf/ROCPuneSTK5Notice_24072018.pdf) includes U72900PN2011PTC140285. [LLP notice](https://www.mca.gov.in/Ministry/pdf/NoticeOfStrikingLLP_13032019.pdf) includes AAE-6759. Presence in a notice does not prove active registration.
- [Government ASI manual, section 3.3.3](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf) documents CIN fields. [MCA Form 3 FAQ](https://mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) distinguishes domestic and foreign identifiers.
- Known aliases and ownership codes are incomplete. Unknown codes and pre-1850 years produce review. The 1000 floor and review threshold are application heuristics. Only a year is encoded. The UI uses the device year. A syntactically valid ID can be unissued, inactive or inconsistent with current records. Industry assignments and serial allocation are not checked.
- ASCII lowercase is normalized and boundary whitespace trimmed. Embedded non-ASCII characters are rejected. Quoted TSV fields with tabs, newlines or escaped quotes are supported. Arbitrary malformed spreadsheets and CSV import are outside scope. Exports contain normalized values. Formula-like values receive an apostrophe. Import numeric codes as text to preserve zeros. No native Excel or assistive-technology session was run.
