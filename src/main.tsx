import '@fontsource-variable/geist'
import { FileCheck2, LockKeyhole, ListChecks, Sheet, CheckCheck, X, CircleCheck, CircleAlert, Keyboard, ArrowUpRight } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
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
  const count = useMemo(() => countCells(text), [text])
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
      <p>Check one or more identifiers for format errors. This tool does not verify MCA registration.</p>
      <div className="workspace">
      <form aria-busy={busy} onSubmit={e => {e.preventDefault(); check()}}>
        <div className="bar">
          <label htmlFor="ids"><ListChecks/>Identifiers</label>
          <button type="button" className="link" hidden={!!text.trim()} onClick={() => {
            edit(sample, 'Sample loaded. Select Check to see the results.'); input.current?.focus()
          }}><Sheet/>Load sample</button>
        </div>
        <p id="hint">Separate entries with line breaks, tabs or commas.</p>
        <div className="input-box"><textarea ref={input} id="ids" aria-describedby="hint" spellCheck={false} autoCapitalize="characters"
          placeholder={sample.split('\n').slice(0,3).join('\n')} rows={8} value={text}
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
      {!rows.length && <aside aria-label="Format guide">
        <h2>Format guide</h2>
        <h3>CIN <span>21 characters</span></h3>
        <code className="example" aria-label="L17110MH1973PLC019786">
          {['L','17110','MH','1973','PLC','019786'].map(part => <span key={part}>{part}</span>)}
        </code>
        <ol>{['L · Listing','17110 · Industry','MH · State','1973 · Year','PLC · Type','019786 · Registration'].map(part => <li key={part}>{part}</li>)}</ol>
        <h3>LLPIN <span>8 characters</span></h3>
        <code>AAA-1234</code>
        <p>Three letters, a hyphen and four digits.</p>
      </aside>}
      </div>
      <p className={message.startsWith('Enter') ? 'notice error' : 'notice'} role="status" aria-atomic="true">
        {rows.length ? <CircleCheck/> : message.startsWith('Enter') ? <CircleAlert/> : <Keyboard/>}
        {busy ? 'Checking identifiers locally.' : message || 'Press Ctrl + Enter or ⌘ + Enter to check.'}
      </p>
      {!!rows.length && <Results rows={rows}/>}
      <footer>Built by Samyak Dhawale <a href="https://github.com/samyak1hub/filesure-cin-checker-v4">View on GitHub <ArrowUpRight/></a></footer>
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
