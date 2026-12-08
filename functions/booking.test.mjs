import test from 'node:test'
import assert from 'node:assert/strict'
import { defaults, kstDate, validDate, validateSettings, slotsFor, existingReservation, expiryAfterYear } from './booking.mjs'
const now = Date.parse('2026-09-06T12:00:00+09:00')
test('30-minute appointments end by 16:00', () => {
  const times = slotsFor('2026-09-07', defaults, [], [], now)
  assert.equal(times.length, 12)
  assert.equal(times[0], '10:00')
  assert.equal(times.at(-1), '15:30')
})
test('both Saturday and Sunday are open', () => {
  for (const day of ['2026-09-12', '2026-09-13']) assert.equal(slotsFor(day, defaults, [], [], now).length, 12)
})
test('holiday and additional closure dates cannot be booked', () => {
  assert.deepEqual(slotsFor('2026-09-07', defaults, ['2026-09-07'], [], now), [])
  assert.deepEqual(slotsFor('2026-09-07', { ...defaults, closedDates: ['2026-09-07'] }, [], [], now), [])
})
test('past, same-day and out-of-horizon dates are rejected', () => {
  for (const day of ['2026-09-05', '2026-09-06', '2026-10-07']) assert.deepEqual(slotsFor(day, defaults, [], [], now), [])
})
test('overlaps blocked even after duration or opening time changes', () => {
  const occupied = [{ startAt: Date.parse('2026-09-07T10:30:00+09:00'), endAt: Date.parse('2026-09-07T11:00:00+09:00') }]
  assert.ok(!slotsFor('2026-09-07', defaults, [], occupied, now).includes('10:30'))
  assert.ok(!slotsFor('2026-09-07', { ...defaults, duration: 60 }, [], occupied, now).includes('10:00'))
  assert.ok(!slotsFor('2026-09-07', { ...defaults, start: '10:15' }, [], occupied, now).includes('10:15'))
})
test('same phone cannot reserve a second future appointment', () => {
  const previous = { id: 'a', date: '2026-09-07', time: '10:00', endAt: now + 86400000 }
  assert.throws(() => existingReservation(previous, '2026-09-08', '10:00', now))
  assert.deepEqual(existingReservation(previous, previous.date, previous.time, now), { id: 'a', date: previous.date, time: previous.time })
  assert.equal(existingReservation({ ...previous, endAt: now - 1 }, '2026-09-08', '10:00', now), null)
})
test('invalid dates and settings are rejected', () => {
  for (const day of ['2026-02-30', '2026-99-01', 'oops', null]) assert.equal(validDate(day), false)
  for (const settings of [{ ...defaults, end: '09:00' }, { ...defaults, duration: 0 }, { ...defaults, start: '25:00' }, { ...defaults, closedDates: ['invalid'] }]) assert.throws(() => validateSettings(settings))
})
test('Korean date does not depend on browser or server timezone', () => {
  assert.equal(kstDate(Date.parse('2026-09-06T15:01:00Z')), '2026-09-07')
})
test('retention expiry is one calendar year', () => {
  const date = Date.parse('2026-09-07T01:30:00Z')
  assert.equal(new Date(expiryAfterYear(date)).toISOString(), '2027-09-07T01:30:00.000Z')
})
