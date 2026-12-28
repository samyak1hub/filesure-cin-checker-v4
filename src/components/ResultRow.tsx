import { CircleCheck, CircleAlert, TriangleAlert, Copy, ChevronDown } from 'lucide-react'
import type { Row } from '../validation/types.ts'
import { describe, labels, ref } from '../utils/results.ts'

function Identifier({row}: {row: Row}) {
  const {id, result} = row
  if (result.status !== 'invalid') return <code>{id}</code>
  return <code>{id.slice(0, 60).split('').map((char, i) =>
    result.ranges.some(([start,end]) => i >= start && i < end)
      ? <mark key={i}>{/[\s\u200b-\u200f\u202a-\u202e]/.test(char) ? '␣' : char}</mark> : char
  )}{id.length > 60 && '…'}</code>
}

export function ResultRow({row}: {row: Row}) {
  const r = row.result
  const fields = r.status === 'invalid' ? [['Expected CIN','L/U · 5 digits · state · year · type · 6 digits'],['Expected LLPIN','AAA-1234']] :
    r.kind === 'LLPIN' ? [['Series',r.series],['Sequence',r.sequence],['Listing','Not applicable'],['State and year','Not encoded']] :
    [['Listing',r.listed ? 'Listed' : 'Unlisted'],['Industry code',r.industry],['State',r.state],
     ['Incorporated',r.year],['Company type',r.companyType],['Registration',r.registration]]
  return <details>
    <summary>
      <span className="source" title={`Row ${row.line}, column ${row.column}`}><span aria-hidden="true">{ref(row)}</span><span className="sr-only">Row {row.line}, column {row.column}. </span></span>
      <span className="identifier"><Identifier row={row}/>
        {row.duplicateOf && <small><Copy/>Duplicate of <span aria-hidden="true">{ref(row.duplicateOf)}</span><span className="sr-only">row {row.duplicateOf.line}, column {row.duplicateOf.column}</span></small>}
      </span>
      <strong className={r.status}>{r.status === 'valid' ? <CircleCheck/> : r.status === 'review' ? <TriangleAlert/> : <CircleAlert/>}{labels[r.status]}</strong>
      <span className="notes">{describe(row)}</span>
      <ChevronDown className="chevron"/>
    </summary>
    <dl>{fields.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
  </details>
}
