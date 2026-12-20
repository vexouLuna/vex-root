import { expect, test } from 'vitest'
import { describeChange } from '@/lib/permissions'

test('describeChange', () => {
  const labels = new Map([['upload', 'Add photos']])
  const none = { permissions: [], comment: true }
  expect(describeChange({ before: none, after: { permissions: ['upload', 'gone'], comment: true } }, labels)).toBe('+ Add photos, + gone')
  expect(describeChange({ before: { permissions: ['upload'], comment: true }, after: { permissions: [], comment: false } }, labels)).toBe(
    '− Add photos, blocked from commenting',
  )
  expect(describeChange({ before: { permissions: [], comment: false }, after: none }, labels)).toBe('can comment again')
})
