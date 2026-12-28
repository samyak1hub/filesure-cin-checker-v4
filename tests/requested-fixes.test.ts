import test from 'node:test'
import assert from 'node:assert/strict'
import { checkBatch, validate } from '../src/validation/check.ts'
import { cells, countCells } from '../src/utils/cells.ts'

test('comma cells and counts match results, including quoted commas and blanks', () => {
  const input='L17110MH1973PLC019786, AAA-1234\r\n"note, AAA-0001"\t,\tAAB-0002'
  const rows=checkBatch(input,2026)
  assert.equal(countCells(input),rows.length)
  assert.deepEqual(rows.map(r=>[r.line,r.column]),[[1,1],[1,2],[2,1],[2,4]])
  assert.equal(rows[0]?.result.status,'valid')
  assert.equal(rows[1]?.result.status,'valid')
  assert.equal(rows[2]?.result.status,'invalid')
})

test('spaces and NBSP within CIN remain invalid and have exact visible range', () => {
  for (const [space,position] of [[' ',7],['\u00a0',7]] as const) {
    const r=validate('L17110'+space+'MH1973PLC019786',2026)
    assert.ok(r.status==='invalid')
    assert.deepEqual(r.ranges,[[position-1,position]])
    assert.equal(r.errors[0], 'Remove the space at position 7.')
  }
})

test('space and NBSP within LLPIN have specific error and highlight', () => {
  for (const space of [' ','\u00a0']) {
    const r=validate('AAA-'+space+'123',2026)
    assert.ok(r.status==='invalid')
    assert.equal(r.errors[0], 'Remove the space at position 5.')
    assert.deepEqual(r.ranges,[[4,5]])
  }
})
