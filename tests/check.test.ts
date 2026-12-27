import test from 'node:test'
import assert from 'node:assert/strict'
import { checkBatch, validate } from '../src/validation/check.ts'

const cin = 'L17110MH1973PLC019786'
test('decode CIN and retain zeros', () => {
  assert.deepEqual(validate(cin.toLowerCase(), 2026), {
    status: 'valid', kind: 'CIN', listed: true, industry: '17110', state: 'Maharashtra',
    year: 1973, companyType: 'Public limited', registration: '019786', warnings: []
  })
})
test('LLPIN carries no inferred company data', () => {
  assert.deepEqual(validate(' aaa-0001 ', 2026), {
    status: 'valid', kind: 'LLPIN', series: 'AAA', sequence: '0001'
  })
})
for (const bad of ['', 'AAA1234', 'AAA–1234', 'A1A-0000', 'AAA-12345', 'AAA-12A4',
  'AAA-１２３４', 'AAA-12 4', cin.slice(1), 'X' + cin.slice(1), cin.replace('1973','2027'),
  cin.replace('1973','0000'), cin.replace('MH','M1'), cin.replace('PLC','PL1'),
  cin.replace('17110','17A10'), cin.slice(0,-1)+'A']) {
  test('reject ' + bad, () => assert.equal(validate(bad, 2026).status, 'invalid'))
}
test('unrecognized state and type are flagged', () => {
  const r = validate(cin.replace('MH','ZZ').replace('PLC','XYZ'), 2026)
  assert.ok(r.status === 'review')
  assert.equal(r.warnings.length, 2)
})
test('preserve duplicates and line numbers', () => {
  assert.deepEqual(checkBatch('aaa-1234\r\n  \r\nAAA-1234', 2026).map(r => r.line), [1,3])
})
test('large batch', () => assert.equal(checkBatch((cin+'\n').repeat(10000), 2026).length, 10000))
