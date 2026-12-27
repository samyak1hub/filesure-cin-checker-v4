import test from 'node:test'
import assert from 'node:assert/strict'
import { checkBatch, validate } from '../src/validation/check.ts'
import { serialize, select } from '../src/utils/results.ts'

test('MCA 1990 OR and GAT record', () => {
  const r = validate('U45206OR1990GAT002456',2026)
  assert.ok(r.status === 'valid' && r.kind === 'CIN')
  assert.equal(r.state,'Odisha')
  assert.equal(r.registration,'002456')
})
test('invisible and lookalike characters do not silently become valid', () => {
  for (const c of ['\u200B','\u200D','\u2060','\u00AD','\u202e','\ufeff','\u00a0','\u0000','\u2028']) {
    assert.equal(validate('AA'+c+'A-1234',2026).status,'invalid')
  }
  for (const id of ['АAA-1234','AAA–1234','ＡAA-1234','AAA-１２３４','F01234','L-1234']) {
    assert.equal(validate(id,2026).status,'invalid')
  }
})
test('Excel multiline cell cannot create a phantom valid row', () => {
  const data = checkBatch('"note\r\nAAA-1234\r\nend"\tAAB-0001\r\n\taab-0001',2026)
  assert.equal(data.length,3)
  assert.equal(data[0]?.result.status,'invalid')
  assert.deepEqual(data[2]?.duplicateOf,{line:1,column:2})
  assert.equal(data[2]?.line,2)
})
test('embedded Excel tab and escaped quotes stay in their cell', () => {
  const data = checkBatch('"a""b\tC"\tAAA-0001',2026)
  assert.equal(data.length,2)
  assert.equal(data[0]?.id,'A"B\tC')
  assert.equal(data[1]?.column,2)
})
test('misplaced hyphen describes wrong prefix length', () => {
  const r=validate('AA-1234',2026)
  assert.ok(r.status==='invalid')
  assert.match(r.errors[0]!,/three letters/)
})
test('avoid diagnosing arbitrary prose as a missing LLPIN hyphen',()=>{
  const r=validate('INVALID',2026)
  assert.ok(r.status==='invalid')
  assert.match(r.errors[0]!,/CIN.*LLPIN/)
})
test('zero width prefix does not defeat spreadsheet formula guard',()=>{
  for (const sep of [',','\t'] as const)
    assert.ok(serialize(checkBatch('\u200b=1+1',2026),sep).includes("'\u200b=1+1"))
})
test('invalid prefix highlights only the digit',()=>{
  const r=validate('A1A-1234',2026)
  assert.ok(r.status==='invalid')
  assert.deepEqual(r.ranges,[[1,2]])
})
test('CSV field order, duplicates, review and leading zeros',()=>{
  const data=checkBatch('U45206OR1990GAT002456\tAAA-0001\nAAA-0001\nU45206ZZ1990GAT002456',2026)
  const csv=serialize(data).split('\r\n')
  assert.equal(csv.length,5)
  assert.match(csv[1]!,/"45206","002456"/)
  assert.match(csv[3]!,/"R2C1","AAA-0001","Valid format","R1C2"/)
  assert.match(csv[3]!,/"AAA","0001"/)
  assert.equal(select(data,'review').length,1)
})
test('50000 cells retain order, first occurrence and last exported row',()=>{
  const rows=checkBatch('AAA-1234\tAaA-1234\r\n'.repeat(25000),2026)
  assert.equal(rows.length,50000)
  assert.deepEqual(rows.at(-1)?.duplicateOf,{line:1,column:1})
  assert.equal(select(rows,'duplicates').length,49999)
  assert.match(serialize(rows).split('\r\n').at(-1)!,/^"R25000C2"/)
})
