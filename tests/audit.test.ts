import test from 'node:test'
import assert from 'node:assert/strict'
import { validate, checkBatch } from '../src/validation/check.ts'

// MCA ROCPuneSTK5Notice_24072018.pdf and llpreg_1990.pdf
for (const [id, state] of [
  ['U72900PN2011PTC140285', 'Maharashtra'],
  ['U29230TZ1990PTC002571', 'Tamil Nadu'],
  ['U21012KL1990PTC005606', 'Kerala']
] as const) {
  test(id, () => {
    const r = validate(id, 2026)
    assert.ok(r.status === 'valid' && r.kind === 'CIN')
    assert.equal(r.state, state)
    assert.equal(r.listed, false)
  })
}

for (const [year, expected] of [
  ['0001','invalid'], ['0999','invalid'], ['1800','review'],
  ['1910','valid'], ['2026','valid'], ['2027','invalid']
] as const) {
  test('year ' + year, () => assert.equal(validate('U72900MH'+year+'PTC140285', 2026).status, expected))
}

test('Excel cells preserve line, column and normalized duplicates', () => {
  const rows = checkBatch('\ufeffaae-6759\t\tAAB-5602\r\n\r\n AAE-6759 ', 2026)
  assert.equal(rows.length, 3)
  assert.deepEqual(rows.map(r => [r.line, r.column, r.duplicateOf]), [
    [1,1,undefined], [1,3,undefined], [3,1,{line:1,column:1}]
  ])
  assert.ok(rows.every(r => r.result.status === 'valid'))
})

test('registration is never inferred from format', () => {
  // MCA NoticeOfStrikingLLP_13032019.pdf
  assert.deepEqual(validate('AAE-6759', 2026), {status:'valid', kind:'LLPIN', series:'AAE', sequence:'6759'})
})

for (const id of ['AAA-0001x', '=AAA-1234', 'AAA-12\u200b34', 'U72900PN2011PTC14028O', 'AAA-1234,AAB-1234', 'A'.repeat(10000)]) {
  test('malformed ' + id.slice(0,20), () => assert.equal(validate(id, 2026).status, 'invalid'))
}

test('locate the mistyped digit without marking correct characters', () => {
  for (const [id, start] of [['AAA-12X4',6],['U72900MH2011PTC14028X',20]] as const) {
    const r = validate(id, 2026)
    assert.ok(r.status === 'invalid')
    assert.deepEqual(r.ranges, [[start,start+1]])
  }
})
