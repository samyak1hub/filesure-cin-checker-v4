# CIN & LLPIN Checker

[Open the live checker](https://filesure-cin-checker-v4.vercel.app) · [Testing evidence](TESTING.md) · [AI review](AI-REVIEW.md)

[Download the walkthrough (MP4, 8:03)](https://github.com/samyak1hub/filesure-cin-checker-v4/releases/download/demo-v1/FileSure-Demo.mp4) · [English captions (SRT)](https://github.com/samyak1hub/filesure-cin-checker-v4/releases/download/demo-v1/FileSure-Captions.srt)

An independent FileSure internship assessment. Paste Indian company and LLP identifiers to check their format and decode the fields they contain. No account, API key or backend is required.

**A valid format does not confirm registration, active status or current listing information.** Consult MCA master data for official records.

## Using the checker

Separate identifiers with new lines, tabs or commas. Wrap a cell containing a comma in double quotes. The checker flags internal spaces, including non-breaking spaces, at their exact position.

Paste a column or rectangular spreadsheet range, then select **Check** or press Ctrl / Cmd + Enter. Try these examples.

~~~text
L17110MH1973PLC019786
AAA-1234
AAA-12X4
aaa-1234
~~~

The first row decodes a listed public limited company in Maharashtra incorporated in 1973. The second has LLPIN syntax. The third identifies a misplaced X at position seven. The last points back to the second as a duplicate.

- Expand a row for details. R2C1 means row 2, column 1 of the pasted range.
- Filter by format, review status or duplicates. Repeats retain their original positions and count toward format totals.
- Copy or download every matching row across all pages. Import code columns as text to preserve leading zeros.

## Screenshots

| View | Input and format guide | Validation results |
| --- | --- | --- |
| Desktop (1440 px) | [Input](docs/FileSure-1440-empty.png) | [Results](docs/FileSure-1440-results.png) |
| Mobile (375 px) | [Input](docs/FileSure-375-empty.png) | [Results](docs/FileSure-375-results.png) |

## Architecture and validation

React renders 50 results per page. Vite builds a static site with Tailwind CSS, Geist and Lucide. The application processes input in browser memory. Copy and download explicitly transfer results to the clipboard or a local file.

| Module | Responsibility |
| --- | --- |
| src/utils/cells.ts and normalize.ts | Parse spreadsheet cells, skip blanks, trim edges and uppercase ASCII letters |
| src/validation | Pure TypeScript checks, error positions, decoding and first-occurrence tracking |
| src/data/codes.ts | State aliases and company classifications |
| src/components and src/main.tsx | Input, filters, accessible feedback and expandable results |
| src/utils/results.ts | Selection and spreadsheet-safe formatting |

A CIN contains L or U, five industry digits, a two-letter jurisdiction, four year digits, a three-letter ownership code and six registration digits. Malformed fields and future years are invalid. Years below 1000 are rejected by policy. Pre-1850 years and unknown codes go to review. The mapping includes historical examples such as PN, TZ and OR but is not exhaustive. Industry allocation and serial issuance are unchecked.

A domestic LLPIN contains three letters, a hyphen and four digits. It does not encode state or incorporation year. Foreign identifiers and arbitrary CSV import are outside scope.

## Local development

Use Node.js 24 and npm. The lockfile fixes dependency versions.

~~~sh
git clone https://github.com/samyak1hub/filesure-cin-checker-v4.git
cd filesure-cin-checker-v4
npm ci
npm run dev
~~~

## Verification and release

~~~sh
npm test
npx tsc --noEmit
npm run build
node tests/benchmark.ts
npm run preview
~~~

GitHub Actions runs the locked install, tests, strict TypeScript check and Vite build on pushes and pull requests. Vercel serves the generated dist directory. See [TESTING.md](TESTING.md) for optional browser dependencies and reproduction steps.

The audited Node runs processed 50,000 mixed identifiers in median times of 121 ms locally and 126 ms in an isolated sandbox. These are validation-only observations across 11 measured runs after warmup. They exclude browser input, rendering and export. A separate browser test verified a 50,000-row CSV.

## Sources and attribution

- [Government ASI manual, section 3.3.3](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf) documents CIN fields and ownership codes.
- [MCA register for 1990](https://www.mca.gov.in/Ministry/pdf/llpreg_1990.pdf) and [Pune registrar notice](https://www.mca.gov.in/Ministry/pdf/ROCPuneSTK5Notice_24072018.pdf) provide historical examples.
- [MCA Form 3 guidance](https://mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) distinguishes LLPINs from other identifiers.
- [Geist font licence](OFL-Geist.txt) covers the bundled typeface under SIL OFL 1.1.

[AI conversations](ai-chats/) include a development snapshot, an Antigravity export and selected release excerpts. The excerpts are incomplete. [AI review](AI-REVIEW.md) describes engineering decisions separately.
