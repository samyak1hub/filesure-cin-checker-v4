import { Copy, Download, Check } from 'lucide-react'
import { useState, useRef } from 'react'
import { labels, select, serialize, ref, type Filter } from '../utils/results.ts'
import type { Row } from '../validation/types.ts'
import { ResultRow } from './ResultRow'

const size = 50
export function Results({rows}: {rows: Row[]}) {
  const [filter, setFilter] = useState<Filter>('all')
  const [offset, setOffset] = useState(0)
  const [feedback, setFeedback] = useState('')
  const panel = useRef<HTMLElement>(null)
  function changePage(next: number) {
    setOffset(next)
    requestAnimationFrame(() => {
      panel.current?.querySelector('summary')?.focus({preventScroll:true})
      panel.current?.scrollIntoView({block:'start'})
    })
  }
  const visible = select(rows, filter)
  const counts = { all: rows.length, valid: 0, invalid: 0, review: 0, duplicates: 0 }
  for (const row of rows) {
    counts[row.result.status]++
    if (row.duplicateOf) counts.duplicates++
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(serialize(visible, '\t'))
      setFeedback('Copied ' + visible.length + ' rows with column headings.')
    } catch {
      setFeedback('Clipboard access unavailable. Download CSV instead.')
    }
  }
  function download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['\ufeff',serialize(visible)], {type:'text/csv;charset=utf-8'}))
    link.download = 'identifiers-' + filter + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    setFeedback('CSV prepared for ' + visible.length + ' rows. Import code columns as text to retain zeros.')
  }
  return <section ref={panel} aria-label="Results">
    <div className="bar">
      <h2>Results</h2>
      <button onClick={copy} disabled={!visible.length} aria-label="Copy results" data-copied={feedback.startsWith('Copied')}>
        {feedback.startsWith('Copied') ? <><Check/>Copied</> : <><Copy/>Copy results</>}
      </button>
      <button onClick={download} disabled={!visible.length}><Download/>Download CSV</button>
    </div>
    <div className="filters" role="group" aria-label="Filter results">
      {(Object.keys(labels) as Filter[]).map(key =>
        <button data-filter={key} key={key} aria-pressed={filter === key} onClick={() => {
          setFilter(key); setOffset(0); setFeedback('')
        }}>{labels[key]} <b>{counts[key]}</b></button>)}
    </div>
    <p role="status" aria-atomic="true">{feedback || (visible.length
      ? 'Showing ' + (offset + 1) + '–' + Math.min(offset + size, visible.length) + ' of ' + visible.length + '. Copy and CSV include all matching rows.'
      : 'No matching rows. Select All to return to the full list.')}</p>
    {!!visible.length && <>
      <div className="columns" aria-hidden="true"><span>Cell</span><span>Identifier</span><span>Format</span><span>Details or issue</span></div>
      {visible.slice(offset, offset + size).map(row => <ResultRow key={ref(row)} row={row}/>)}
      {visible.length > size && <div className="bar pages">
        <span aria-live="polite">{offset+1}-{Math.min(offset+size,visible.length)} of {visible.length}</span>
        <button disabled={!offset} onClick={() => changePage(offset-size)}>Previous</button>
        <button disabled={offset+size >= visible.length} onClick={() => changePage(offset+size)}>Next</button>
      </div>}
    </>}
  </section>
}
