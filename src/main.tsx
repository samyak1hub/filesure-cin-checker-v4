import '@fontsource-variable/geist'
import { FileCheck2, LockKeyhole, ListChecks, Sheet, CheckCheck, X, CircleCheck, CircleAlert, Inbox } from 'lucide-react'
import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Results } from './components/Results'
import { countCells } from './utils/cells.ts'
import { checkBatch } from './validation/check.ts'
import type { Row } from './validation/types.ts'
import './style.css'

const sample = ['L17110MH1973PLC019786','U62013MH2023PTC411571','AAA-1234',
  'U72900PN2011PTC140285','AAA-12X4','U72900ZZ2011PTC140285','aaa-1234'].join('\n')

function App() {
  const input = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [message, setMessage] = useState('')
  const count = countCells(text)
  function edit(value: string, hint = '') {
    version.current++
    setBusy(false)
    setText(value)
    setRows([])
    setMessage(hint)
  }
  const [busy, setBusy] = useState(false)
  const version = useRef(0)
  function check() {
    if (busy) return
    if (text.length < 30000) return finish()
    const token = ++version.current
    setBusy(true)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (token === version.current) {
        finish()
        setBusy(false)
      }
    }))
  }
  function finish() {
    const batch = checkBatch(text, new Date().getFullYear())
    setRows(batch)
    setMessage(batch.length ? batch.length + ' checked. Expand a row for details.' : 'Enter at least one identifier.')
    if (!batch.length) input.current?.focus()
  }
  return <>
    <header><div className="wrap"><b><FileCheck2/>FileSure</b><span>Independent assessment</span><small><LockKeyhole/>Processed on this device</small></div></header>
    <main className="wrap">
      <h1>CIN &amp; LLPIN Checker</h1>
      <p>Bulk format check only. MCA registration is not verified.</p>
      <form aria-busy={busy} onSubmit={e => {e.preventDefault(); check()}}>
        <div className="bar">
          <label htmlFor="ids"><ListChecks/>Identifiers</label>
          <button type="button" className="link" hidden={!!text.trim()} onClick={() => {
            edit(sample, 'Sample loaded. Select Check to see the results.'); input.current?.focus()
          }}><Sheet/>Load sample</button>
        </div>
        <p id="hint">Paste one per line or use spreadsheet cells.</p>
        <div className="input-box"><textarea ref={input} id="ids" aria-describedby="hint" spellCheck={false} autoCapitalize="characters"
          placeholder={sample.split('\n').slice(0,3).join('\n')} rows={4} value={text}
          onChange={event => edit(event.target.value)}
          onKeyDown={event => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {event.preventDefault(); check()}
          }}/></div>
        <div className="bar actions">
          <button disabled={busy} className="primary" aria-keyshortcuts="Control+Enter Meta+Enter"><CheckCheck/>{busy ? "Checking." : "Check"}</button>
          <button type="button" disabled={!text} onClick={() => {
            edit('', 'Cleared.'); input.current?.focus()
          }}><X/>Clear</button>
          <span>{count} {count === 1 ? 'entry' : 'entries'}</span>
        </div>
      </form>
      <p className={message.startsWith('Enter') ? 'notice error' : 'notice'} role="status" aria-atomic="true">
        {rows.length ? <CircleCheck/> : message.startsWith('Enter') ? <CircleAlert/> : <Inbox/>}
        {busy ? 'Checking identifiers locally.' : message || 'Results appear here. Press Ctrl or Cmd + Enter to check.'}
      </p>
      {!!rows.length && <Results rows={rows}/>}
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)

