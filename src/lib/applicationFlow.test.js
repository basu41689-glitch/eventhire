import test from 'node:test'
import assert from 'node:assert/strict'
import { validateApplicationEligibility } from './applicationFlow.js'

test('blocks unverified workers from applying', () => {
  const result = validateApplicationEligibility({
    user: { id: 'user-1' },
    profile: { role: 'worker', full_name: 'Ada', phone: '123', email: 'ada@example.com', otp_verified: false },
    event: { status: 'open', organizer_id: 'org-1' },
    existingApplication: null,
  })

  assert.equal(result.allowed, false)
  assert.match(result.error, /verified/i)
})

test('allows verified workers with no existing application', () => {
  const result = validateApplicationEligibility({
    user: { id: 'user-1' },
    profile: { role: 'worker', full_name: 'Ada', phone: '123', email: 'ada@example.com', otp_verified: true },
    event: { status: 'open', organizer_id: 'org-1' },
    existingApplication: null,
  })

  assert.equal(result.allowed, true)
  assert.equal(result.error, null)
})

test('blocks duplicate applications', () => {
  const result = validateApplicationEligibility({
    user: { id: 'user-1' },
    profile: { role: 'worker', full_name: 'Ada', phone: '123', email: 'ada@example.com', otp_verified: true },
    event: { status: 'open', organizer_id: 'org-1' },
    existingApplication: { id: 'app-1' },
  })

  assert.equal(result.allowed, false)
  assert.match(result.error, /already applied/i)
})
