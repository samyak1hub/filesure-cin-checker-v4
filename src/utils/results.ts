import type { Row, Position } from '../validation/types.ts'

export const labels = { all: 'All', valid: 'Valid format', review: 'Review', invalid: 'Invalid', duplicates: 'Duplicates' }
export type Filter = keyof typeof labels
export const ref = (p: Position) => 'R' + p.line + 'C' + p.column

export function select(rows: Row[], filter: Filter) {
  if (filter === 'all') return rows
  return rows.filter(row => filter === 'duplicates' ? !!row.duplicateOf : row.result.status === filter)
}

export function describe({result: r}: Row) {
  if (r.status === 'invalid') return r.errors.join(' ')
  if (r.kind === 'LLPIN') return 'LLP · Limited liability partnership'
  return r.warnings.join(' · ') || [r.companyType, r.state, r.year, r.listed ? 'Listed' : 'Unlisted'].join(' · ')
}

function cell(value: string, separator: string) {
  const safe = /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(value) ? "'" + value : value
  return separator === '\t' ? safe.replace(/[\x00-\x1f\u2028\u2029]/g, ' ') : '"' + safe.replaceAll('"','""') + '"'
}

export function serialize(rows: Row[], separator: ',' | '\t' = ',') {
  const header = ['Source','Identifier','Format','Duplicate of','Entity','Listing','State','Year','Type','Industry','Registration','Series','Sequence','Notes']
  const lines = [header, ...rows.map(row => {
    const r = row.result
    const fields = r.status === 'invalid' ? Array<string>(9).fill('') :
      r.kind === 'LLPIN' ? ['LLP','N/A','Not encoded','Not encoded','LLP','','',r.series,r.sequence] :
      ['Company',r.listed ? 'Listed' : 'Unlisted',r.state,String(r.year),r.companyType,r.industry,r.registration,'','']
    return [ref(row),row.id,labels[r.status],row.duplicateOf ? ref(row.duplicateOf) : '',...fields,describe(row)]
  })]
  return lines.map(line => line.map(v => cell(v, separator)).join(separator)).join('\r\n')
}
