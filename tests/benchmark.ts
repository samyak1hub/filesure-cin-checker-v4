// Run with node tests/benchmark.ts. Synthetic unique rows, one warmup, 11 timed runs.
// Includes splitting, normalization, duplicate tracking, decoding and validation.
// Excludes input generation, assertions, React rendering, clipboard and registry checks.
// Node timings depend on the machine, JIT and GC. They do not predict browser latency.
import assert from 'node:assert/strict'
import { checkBatch } from '../src/validation/check.ts'

const input = Array.from({ length: 50000 }, (_, i) => {
  const suffix = String(i).padStart(6, '0')
  return ['U72900PN2011PTC'+suffix, 'AA'+String.fromCharCode(65+Math.floor(i/10000))+'-'+suffix.slice(2),
    'U72900MH2099PTC'+suffix, 'U72900ZZ2011PTC'+suffix][i % 4]
}).join('\n')

const times: number[] = []
for (let run = 0; run <= 11; run++) {
  const start = performance.now()
  const rows = checkBatch(input, 2026)
  const elapsed = performance.now() - start
  assert.equal(rows.length, 50000)
  rows.forEach(({ result, duplicateOf }, i) => {
    assert.equal(duplicateOf, undefined)
    assert.equal(result.status, ['valid','valid','invalid','review'][i % 4])
    if (result.status === 'invalid') assert.match(result.errors.join(' '), /future/)
    else if (result.kind === 'LLPIN') assert.equal(Number(result.sequence), i%10000)
    else assert.equal(Number(result.registration), i)
  })
  if (run) times.push(elapsed)
}
console.log(process.version, 'median ms', times.sort((a,b) => a-b)[5])
