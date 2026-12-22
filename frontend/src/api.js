// Every server call goes through this file.
// ponytail: right now each function is an in-memory fake of the README API, with the same
// inputs, outputs and error messages. When a real endpoint is ready, replace that one body
// with request(); pages don't change.
import * as db from './fakeData.js'
import { PART_KEYS, PART_STATUS, PART_ACTION, JOB_STATUS } from './parts.js'

// Real version, ready to use:
// async function request(method, path, body) {
//   const res = await fetch(import.meta.env.VITE_API_URL + path, {
//     method,
//     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.token}` },
//     body: body && JSON.stringify(body),
//   })
//   const data = await res.json().catch(() => ({}))
//   if (res.status === 401) { localStorage.clear(); location.hash = '#/login' }
//   if (!res.ok) throw new Error(data.error || 'Server problem')
//   return data
// }

const reply = (value) => new Promise((r) => setTimeout(() => r(structuredClone(value)), 150))
const nextId = (rows) => Math.max(0, ...rows.map((r) => r.id)) + 1
const byId = (rows, id, what) => rows.find((r) => r.id === Number(id)) ?? fail(`${what} not found`)
function fail(message) { throw new Error(message) }

export const today = () => new Date().toLocaleDateString('sv') // local YYYY-MM-DD
export const isOverdue = (j) => !!j.due_date && j.due_date < today() && ['received', 'in_repair'].includes(j.status)

const isPrice = (v) => Number.isInteger(v) && v >= 0
const checkPrice = (v, what) => isPrice(v) || fail(`${what} must be a whole number, 0 or more`)
const text = (v) => String(v ?? '').trim()
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]))

const partsOf = (jobId) => db.job_parts.filter((p) => p.job_id === jobId)
const notesOf = (jobId) => db.notes.filter((n) => n.job_id === jobId)
const totalOf = (j) => j.labor_price + partsOf(j.id).reduce((sum, p) => sum + p.price, 0)
const carOf = (j) => db.cars.find((c) => c.id === j.car_id)
const customerOf = (car) => {
  const { id, name, phone } = db.customers.find((c) => c.id === car.customer_id)
  return { id, name, phone }
}

// ---- Auth

export async function login(email, password) {
  const user = db.users.find((u) => u.email === text(email).toLowerCase())
  if (!user || password !== 'demo') fail('Wrong email or password') // ponytail: fake password
  return reply({ token: 'fake-token', user: { id: user.id, name: user.name } })
}

// ---- Customers and cars

export async function getCustomers(search = '') {
  const q = text(search).toLowerCase()
  const rows = db.customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q))
  return reply(rows.toSorted((a, b) => b.created_at.localeCompare(a.created_at)))
}

export async function addCustomer(body) {
  const c = { name: text(body.name), phone: text(body.phone), email: text(body.email) }
  if (!c.name) fail('Name is required')
  if (!c.phone) fail('Phone number is required')
  const row = { id: nextId(db.customers), ...c, created_at: new Date().toISOString() }
  db.customers.push(row)
  return reply(row)
}

export async function getCustomer(id) {
  const c = byId(db.customers, id, 'Customer')
  return reply({ ...c, cars: db.cars.filter((car) => car.customer_id === c.id) })
}

export async function addCar(customerId, body) {
  const c = byId(db.customers, customerId, 'Customer')
  const car = {
    make: text(body.make), model: text(body.model), year: Number(body.year),
    plate: text(body.plate).toUpperCase().replace(/\s+/g, ''), color: text(body.color),
  }
  if (!car.make || !car.model) fail('Make and model are required')
  if (!car.plate) fail('Plate is required')
  if (!Number.isInteger(car.year) || car.year < 1950 || car.year > new Date().getFullYear() + 1) fail('Year is not valid')
  const row = { id: nextId(db.cars), customer_id: c.id, ...car }
  db.cars.push(row)
  return reply(row)
}

export async function getCar(id) {
  const car = byId(db.cars, id, 'Car')
  const jobs = db.jobs.filter((j) => j.car_id === car.id).map((j) => ({ ...j, total: totalOf(j) }))
  return reply({ ...car, customer: customerOf(car), jobs: jobs.toSorted((a, b) => b.created_at.localeCompare(a.created_at)) })
}

// ---- Jobs

// Response shape for the list is not in README yet: agree it with the back end.
// Each job has: car, customer, total, parts_count, notes_count.
export async function getJobs(status) {
  const rows = db.jobs.filter((j) => !status || j.status === status).map((j) => {
    const car = carOf(j)
    return { ...j, total: totalOf(j), car, customer: customerOf(car), parts_count: partsOf(j.id).length, notes_count: notesOf(j.id).length }
  })
  return reply(rows)
}

export async function addJob(body) {
  const car = byId(db.cars, body.car_id, 'Car')
  const j = { problem: text(body.problem), labor_price: Number(body.labor_price || 0), due_date: body.due_date || null }
  if (!j.problem) fail('Problem is required')
  checkPrice(j.labor_price, 'Labor price')
  const row = { id: nextId(db.jobs), car_id: car.id, ...j, status: 'received', created_at: new Date().toISOString(), collected_at: null }
  db.jobs.push(row)
  return reply(row)
}

export async function getJob(id) {
  const j = byId(db.jobs, id, 'Job')
  const car = carOf(j)
  const notes = notesOf(j.id).map(({ id, text, created_at, user_id }) =>
    ({ id, text, created_at, user_name: db.users.find((u) => u.id === user_id)?.name ?? 'Staff' }))
  const parts = partsOf(j.id).map(({ job_id, ...p }) => p)
  return reply({ ...j, total: totalOf(j), car, customer: customerOf(car), parts, notes })
}

export async function updateJob(id, body) {
  const j = byId(db.jobs, id, 'Job')
  const patch = pick(body, ['status', 'labor_price', 'due_date', 'problem'])
  if ('status' in patch && !(patch.status in JOB_STATUS)) fail('Status is not valid')
  if ('labor_price' in patch) checkPrice((patch.labor_price = Number(patch.labor_price)), 'Labor price')
  if ('problem' in patch && !(patch.problem = text(patch.problem))) fail('Problem is required')
  if ('due_date' in patch) patch.due_date ||= null
  if ('status' in patch && patch.status !== j.status)
    patch.collected_at = patch.status === 'collected' ? new Date().toISOString() : null
  Object.assign(j, patch)
  return getJob(j.id)
}

// ---- Parts

function checkPart(p) {
  if ('action' in p && !(p.action in PART_ACTION)) fail('Action is not valid')
  if ('status' in p && !(p.status in PART_STATUS)) fail('Status is not valid')
  if ('price' in p) checkPrice((p.price = Number(p.price)), 'Price')
  if ('note' in p) p.note = text(p.note)
}

export async function addPart(jobId, body) {
  const j = byId(db.jobs, jobId, 'Job')
  const p = { note: '', price: 0, ...pick(body, ['part_key', 'action', 'status', 'price', 'note']) }
  if (!PART_KEYS.includes(p.part_key)) fail('Part is not valid')
  if (!p.action || !p.status) fail('Action and status are required')
  checkPart(p)
  if (partsOf(j.id).some((x) => x.part_key === p.part_key)) fail('That part is already on this job') // 409
  const row = { id: nextId(db.job_parts), job_id: j.id, ...p }
  db.job_parts.push(row)
  return reply(row)
}

export async function updatePart(id, body) {
  const p = byId(db.job_parts, id, 'Part')
  const patch = pick(body, ['action', 'status', 'price', 'note'])
  checkPart(patch)
  Object.assign(p, patch)
  return reply(p)
}

export async function deletePart(id) {
  const p = byId(db.job_parts, id, 'Part')
  db.job_parts.splice(db.job_parts.indexOf(p), 1)
  return reply({})
}

// ---- Notes

export async function addNote(jobId, body) {
  const j = byId(db.jobs, jobId, 'Job')
  const t = text(body.text)
  if (!t) fail('Note is empty')
  const row = { id: nextId(db.notes), job_id: j.id, user_id: 1, text: t, created_at: new Date().toISOString() }
  db.notes.push(row)
  return reply(row)
}

// ---- Dashboard

export async function getDashboard() {
  const month = today().slice(0, 7)
  const collected = db.jobs.filter((j) => j.collected_at && new Date(j.collected_at).toLocaleDateString('sv').startsWith(month))
  return reply({
    open_jobs: db.jobs.filter((j) => j.status !== 'collected').length,
    overdue_jobs: db.jobs.filter(isOverdue).length,
    income_this_month: collected.reduce((sum, j) => sum + totalOf(j), 0),
  })
}
