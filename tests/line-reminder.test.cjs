/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict')
const { test } = require('node:test')
const Module = require('node:module')
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'CommonJS', moduleResolution: 'node' } })

const calls = []
const load = Module._load
Module._load = function (request, parent, ...args) {
  if (request === '@/lib/user-calendar-events') return { loadUserCalendarEvents: async () => null }
  if (request === '@/lib/account-deletion-server') return { retryAccountDeletions: async () => calls.push('deletions') }
  if (request === '@/lib/inquiry-notifications') return { sendInquiryNotifications: async () => calls.push('notifications') }
  if (request === '@/lib/supabase/server') {
    return { getSupabaseServiceClient: () => ({ from: () => ({ select: async () => ({ data: [] }) }) }) }
  }
  return load.call(this, request, parent, ...args)
}
const { GET } = require('../src/app/api/cron/line-reminder/route.ts')
Module._load = load

test('the cron rejects missing configuration and bad credentials before running any work', async () => {
  const previous = process.env.CRON_SECRET
  const request = (authorization) => new Request('https://example.test/api/cron/line-reminder', {
    headers: authorization ? { authorization } : {},
  })
  try {
    delete process.env.CRON_SECRET
    assert.equal((await GET(request())).status, 503)
    process.env.CRON_SECRET = 'test-secret'
    assert.equal((await GET(request())).status, 401)
    assert.equal((await GET(request('Bearer test-other'))).status, 401)
    assert.deepEqual(calls, [])
    assert.equal((await GET(request('Bearer test-secret'))).status, 200)
    assert.deepEqual(calls, ['deletions', 'notifications'])
  } finally {
    if (previous === undefined) delete process.env.CRON_SECRET
    else process.env.CRON_SECRET = previous
  }
})
