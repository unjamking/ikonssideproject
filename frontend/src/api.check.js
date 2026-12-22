// Run: npm run check. Fails loudly if the fake API's rules break.
import assert from 'node:assert/strict'
import * as api from './api.js'

const job = await api.getJob(1)
assert.equal(job.total, job.labor_price + job.parts.reduce((s, p) => s + p.price, 0), 'total = labor + parts')

await assert.rejects(api.addPart(1, { part_key: 'hood', action: 'repair', status: 'done' }), /already on this job/)
await assert.rejects(api.addPart(1, { part_key: 'roof', action: 'repair', status: 'done' }), /Part is not valid/)
await assert.rejects(api.addPart(1, { part_key: 'trunk', action: 'repair', status: 'done', price: -5 }), /whole number/)
await assert.rejects(api.addCustomer({ name: 'X' }), /Phone number is required/)

const added = await api.addPart(1, { part_key: 'trunk', action: 'repair', status: 'needs_work', price: '2000' })
assert.equal((await api.getJob(1)).total, job.total + 2000, 'added part counts in total')
await api.deletePart(added.id)
assert.equal((await api.getJob(1)).total, job.total, 'removed part leaves total')

const before = await api.getDashboard()
const done = await api.updateJob(2, { status: 'collected' })
assert.ok(done.collected_at, 'collected_at set')
const after = await api.getDashboard()
assert.equal(after.income_this_month, before.income_this_month + done.total)
assert.equal(after.open_jobs, before.open_jobs - 1)
assert.equal((await api.updateJob(2, { status: 'ready' })).collected_at, null, 'reopened job clears collected_at')

assert.equal(api.isOverdue({ status: 'received', due_date: '2000-01-01' }), true)
assert.equal(api.isOverdue({ status: 'ready', due_date: '2000-01-01' }), false)
assert.equal(api.isOverdue({ status: 'received', due_date: api.today() }), false, 'due today is not overdue')

console.log('api check ok')
