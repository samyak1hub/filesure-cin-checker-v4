import { states, types } from '../data/codes.ts'
import { cells } from '../utils/cells.ts'
import { normalize } from '../utils/normalize.ts'
import type { Position, Result, Row } from './types.ts'

function invalid(message: string, start = 0, end = Infinity): Result {
  return { status: 'invalid', errors: [message], ranges: [[start, end]] }
}

function checkLLPIN(id: string): Result {
  if (/^[A-Z]{3}[0-9]{4}$/.test(id)) return invalid('Missing hyphen after the first three letters.', 2, 4)
  if (id.includes('-') && id.indexOf('-') !== 3)
    return invalid('Expected three letters before the hyphen.', 0, id.indexOf('-')+1)
  if (id[3] !== '-') return invalid('Expected a hyphen at position 4.', 3, 4)
  const prefixError = id.slice(0,3).search(/[^A-Z]/)
  if (prefixError >= 0) return invalid('Expected three letters before the hyphen.', prefixError, prefixError+1)
  if (id.length === 8) {
    const bad = id.slice(4).search(/[^0-9]/)
    if (bad >= 0) return invalid(`Expected a digit at position ${bad+5}.`, bad+4, bad+5)
  }
  if (!/^[0-9]{4}$/.test(id.slice(4))) return invalid('Expected four digits after the hyphen.', 4)
  return { status: 'valid', kind: 'LLPIN', series: id.slice(0, 3), sequence: id.slice(4) }
}

function checkCIN(id: string, currentYear: number): Result {
  if (id.length !== 21) return invalid(`Expected 21 CIN characters, received ${id.length}.`)
  const industry = id.slice(1, 6)
  const stateCode = id.slice(6, 8)
  const yearText = id.slice(8, 12)
  const typeCode = id.slice(12, 15)
  const registration = id.slice(15)
  const errors: string[] = []
  const ranges: [number, number][] = []
  function flag(start: number, end: number, message: string) {
    const pattern = start === 6 || start === 12 ? /[A-Z]/ : /[0-9]/
    const offsets = Array.from(id.slice(start,end), (c,i) => pattern.test(c) ? -1 : start+i)
    if (start === 0 || offsets.every(i => i < 0)) ranges.push([start,end])
    else for (const i of offsets) if (i >= 0) ranges.push([i,i+1])
    errors.push(message)
  }
  if (!/^[LU]/.test(id)) flag(0, 1, 'Position 1 must be L or U.')
  if (!/^[0-9]{5}$/.test(industry)) flag(1, 6, 'Industry must be five digits at positions 2-6.')
  if (!/^[A-Z]{2}$/.test(stateCode)) flag(6, 8, 'State must be two letters at positions 7-8.')
  if (!/^[0-9]{4}$/.test(yearText) || yearText.startsWith('0')) flag(8, 12, 'Expected a four-digit (1000 or later) year at positions 9-12.')
  else if (Number(yearText) > currentYear) flag(8, 12, 'Incorporation year is in the future.')
  if (!/^[A-Z]{3}$/.test(typeCode)) flag(12, 15, 'Company type must be three letters at positions 13-15.')
  if (!/^[0-9]{6}$/.test(registration)) flag(15, 21, 'Registration must be six digits at positions 16-21.')
  if (errors.length) return { status: 'invalid', errors, ranges }

  const state = states[stateCode]
  const companyType = types[typeCode]
  const warnings: string[] = []
  // Pre-1850 dates need registry confirmation. Do not impose a modern statutory cutoff.
  if (Number(yearText) < 1850) warnings.push('Unusual incorporation year before 1850')
  if (!state) warnings.push('Unrecognized state code ' + stateCode)
  if (!companyType) warnings.push('Unrecognized company type ' + typeCode)
  return {
    status: warnings.length ? 'review' : 'valid', kind: 'CIN', listed: id[0] === 'L',
    industry, state: state ?? stateCode, year: Number(yearText),
    companyType: companyType ?? typeCode, registration, warnings
  }
}

export function validate(raw: string, currentYear: number): Result {
  const id = normalize(raw)
  if (!id) return invalid('Enter a CIN or LLPIN.')
  const bad = id.search(/[^A-Z0-9-]/)
  if (bad >= 0) return invalid(`Unexpected character at position ${bad + 1}. Use ASCII letters, digits or a standard LLPIN hyphen.`, bad, bad + 1)
  if (id.length <= 12 && (/^[A-Z0-9]{1,5}-/.test(id) || /^[A-Z]{3}[0-9]/.test(id))) return checkLLPIN(id)
  if (id.length === 21 || /^[LU][0-9]/.test(id)) return checkCIN(id, currentYear)
  return invalid('Expected a 21-character CIN or an LLPIN like AAA-1234.')
}

export function checkBatch(text: string, currentYear: number): Row[] {
  const rows: Row[] = []
  const seen = new Map<string, Position>()
  for (const {line, column, raw} of cells(text)) {
    const id = normalize(raw)
    if (!id) continue
    const position = {line, column}
    const duplicateOf = seen.get(id)
    if (!duplicateOf) seen.set(id, position)
    rows.push({ ...position, id, duplicateOf, result: validate(id, currentYear) })
  }
  return rows
}
