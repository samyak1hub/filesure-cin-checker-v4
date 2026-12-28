import test from 'node:test'
import assert from 'node:assert/strict'
import { checkBatch } from '../src/validation/check.ts'
import { select, serialize, describe } from '../src/utils/results.ts'

const rows = checkBatch('AAA-1234\taaa-1234\nU72900ZZ2011PTC140285\nX72900MH2011PTC14028X',2026)
test('overlapping duplicate and format filters', () => {
  assert.deepEqual(select(rows,'duplicates'),[rows[1]])
  assert.deepEqual(select(rows,'valid'),rows.slice(0,2))
  assert.equal(select(rows,'review').length,1)
  assert.equal(select(rows,'invalid').length,1)
  assert.match(serialize(rows),/R1C1/)
})
test('mark both incorrect segments', () => {
  const row = rows[3]!
  assert.ok(row.result.status === 'invalid')
  assert.deepEqual(row.result.ranges,[[0,1],[20,21]])
  assert.match(describe(row),/Registration/)
})
test('CSV quotes and formula protection in both formats', () => {
  const data = checkBatch('"=SUM(1,2)"\t"bad"\t+123\t@x',2026)
  assert.ok(serialize(data).includes('"""BAD"""'))
  for (const sep of [',','\t'] as const) {
    const output = serialize(data,sep)
    for (const value of ['=SUM(1,2)','+123','@X']) assert.ok(output.includes("'"+value))
  }
})
test('export all matches beyond first page', () => {
  const data = checkBatch('AAA-0001\n'.repeat(102)+'invalid',2026)
  assert.equal(serialize(select(data,'valid')).split('\r\n').length,103)
  assert.ok(serialize(select(data,'duplicates'),'\t').includes('R102C1\tAAA-0001\tValid format\tR1C1'))
})
