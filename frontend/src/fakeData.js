// Placeholder data, shaped like the database tables in README.md.
// Dates are relative to today so the dashboard always has something to show.

const at = (days, hour = 9) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, 30, 0, 0)
  return d
}
const ts = (days, hour) => at(days, hour).toISOString()
const day = (days) => at(days).toLocaleDateString('sv') // local YYYY-MM-DD

export const users = [{ id: 1, name: 'Staff Member', email: 'staff@example.com' }]

export const customers = [
  { id: 1, name: 'Arben Hoxha', phone: '0691234567', email: 'arben@example.com', created_at: ts(-40) },
  { id: 2, name: 'Elira Kola', phone: '0682345678', email: 'elira@example.com', created_at: ts(-30) },
  { id: 3, name: 'Test Customer', phone: '0600000000', email: 'customer@example.com', created_at: ts(-21) },
  { id: 4, name: 'Dritan Shehu', phone: '0673456789', email: '', created_at: ts(-14) },
  { id: 5, name: 'Mira Basha', phone: '0694567890', email: 'mira@example.com', created_at: ts(-6) },
  { id: 6, name: 'Klodian Leka', phone: '0685678901', email: '', created_at: ts(-2) },
]

export const cars = [
  { id: 1, customer_id: 1, make: 'Volkswagen', model: 'Golf', year: 2015, plate: 'AA000AA', color: 'black' },
  { id: 2, customer_id: 1, make: 'Mercedes-Benz', model: 'C 220', year: 2012, plate: 'AB123CD', color: 'silver' },
  { id: 3, customer_id: 2, make: 'Toyota', model: 'Yaris', year: 2019, plate: 'AC456EF', color: 'red' },
  { id: 4, customer_id: 3, make: 'Fiat', model: 'Punto', year: 2010, plate: 'AD789GH', color: 'white' },
  { id: 5, customer_id: 4, make: 'BMW', model: '320d', year: 2016, plate: 'AE012IJ', color: 'blue' },
  { id: 6, customer_id: 5, make: 'Renault', model: 'Clio', year: 2018, plate: 'AF345KL', color: 'grey' },
  { id: 7, customer_id: 6, make: 'Audi', model: 'A4', year: 2014, plate: 'AG678MN', color: 'black' },
  { id: 8, customer_id: 6, make: 'Opel', model: 'Astra', year: 2011, plate: 'AH901OP', color: 'green' },
]

const job = (id, car_id, problem, status, labor_price, due, created, collected) => ({
  id, car_id, problem, status, labor_price,
  due_date: due == null ? null : day(due),
  created_at: ts(created),
  collected_at: collected == null ? null : ts(collected, 16),
})

export const jobs = [
  job(1, 1, 'Front collision', 'in_repair', 5000, 3, -1),
  job(2, 2, 'Brake pads and discs', 'received', 3000, 1, 0),
  job(3, 3, 'Battery not charging', 'ready', 1500, -1, -3),
  job(4, 4, 'Rear bumper scrape', 'received', 2500, -2, -6),
  job(5, 5, 'Engine misfire on cold start', 'in_repair', 8000, -1, -5),
  job(6, 6, 'Dent in front right door', 'received', 2000, null, -2),
  job(7, 7, 'Windshield crack', 'ready', 1000, 0, -4),
  job(8, 8, 'Full service', 'collected', 4000, -8, -12, -3),
  job(9, 1, 'Headlight replacement', 'collected', 1500, -15, -20, -10),
  job(10, 3, 'Tyre change', 'collected', 1000, -1, -2, -1),
]

let partId = 0
const part = (job_id, part_key, action, status, price, note = '') =>
  ({ id: ++partId, job_id, part_key, action, status, price, note })

export const job_parts = [
  part(1, 'bumper_front', 'replace', 'needs_work', 15000, 'Cracked on the left side'),
  part(1, 'hood', 'repair', 'done', 3000),
  part(1, 'headlights', 'replace', 'in_progress', 6000, 'Left unit broken'),
  part(1, 'wheel_front_left', 'repair', 'needs_work', 1500, 'Bent rim'),
  part(2, 'wheel_front_left', 'repair', 'needs_work', 2500, 'Pads + disc'),
  part(2, 'wheel_front_right', 'repair', 'needs_work', 2500, 'Pads + disc'),
  part(3, 'battery', 'replace', 'done', 9000),
  part(4, 'bumper_rear', 'repair', 'needs_work', 4000, 'Scrape, paint needed'),
  part(5, 'engine', 'repair', 'in_progress', 12000, 'Ignition coil 2'),
  part(5, 'battery', 'repair', 'done', 0, 'Terminals cleaned'),
  part(6, 'door_front_right', 'repair', 'needs_work', 5000, 'Paintless dent repair'),
  part(7, 'windshield', 'replace', 'done', 18000),
  part(8, 'engine', 'repair', 'done', 6000, 'Oil + filters'),
  part(9, 'headlights', 'replace', 'done', 7000),
  part(10, 'wheel_rear_left', 'replace', 'done', 6000),
  part(10, 'wheel_rear_right', 'replace', 'done', 6000),
]

export const notes = [
  { id: 1, job_id: 1, user_id: 1, text: 'Customer called, wants it before New Year', created_at: ts(0, 11) },
  { id: 2, job_id: 1, user_id: 1, text: 'Bumper ordered from supplier', created_at: ts(0, 14) },
  { id: 3, job_id: 5, user_id: 1, text: 'Waiting for coil delivery', created_at: ts(-2, 10) },
  { id: 4, job_id: 3, user_id: 1, text: 'Customer notified, ready for pickup', created_at: ts(-1, 15) },
]
