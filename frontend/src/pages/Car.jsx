import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import * as api from '../api.js'
import { Empty, Form, JobStatus, Loaded, Modal, useLoad, money, fmtDate } from '../ui.jsx'

export default function Car() {
  const { id } = useParams()
  const nav = useNavigate()
  const state = useLoad(() => api.getCar(id), [id])
  const [opening, setOpening] = useState(false)

  async function open(body) {
    const job = await api.addJob({ ...body, car_id: Number(id) })
    nav(`/jobs/${job.id}`)
  }

  return (
    <Loaded state={state}>
      {(car) => (
        <section className="page">
          <nav className="crumbs">
            <Link to="/customers">Customers</Link> / <Link to={`/customers/${car.customer.id}`}>{car.customer.name}</Link> / {car.plate}
          </nav>
          <header className="page-head">
            <div>
              <h1>{car.make} {car.model} <span className="plate plate-lg">{car.plate}</span></h1>
              <p className="muted">{car.year} · {car.color}</p>
            </div>
            <button className="btn btn-dark" onClick={() => setOpening(true)}><Plus size={18} />Open job</button>
          </header>
          <h2 className="section-title">Jobs</h2>
          {car.jobs.length ? (
            <table className="table">
              <thead><tr><th>Opened</th><th>Problem</th><th>Status</th><th>Due</th><th className="num">Total</th></tr></thead>
              <tbody>
                {car.jobs.map((j) => (
                  <tr key={j.id} onClick={() => nav(`/jobs/${j.id}`)}>
                    <td>{fmtDate(j.created_at, true)}</td>
                    <td><Link to={`/jobs/${j.id}`} onClick={(e) => e.stopPropagation()}>{j.problem}</Link></td>
                    <td><JobStatus job={j} /></td>
                    <td>{j.due_date ? fmtDate(j.due_date) : <span className="muted">—</span>}</td>
                    <td className="num">{money(j.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Empty>No jobs for this car yet.</Empty>}
          <Modal open={opening} onClose={() => setOpening(false)} title="Open job">
            <Form onSubmit={open} submit="Open job">
              <label>Problem<input name="problem" required autoFocus /></label>
              <label>Labor price (ALL)<input name="labor_price" type="number" min="0" step="1" defaultValue="0" required /></label>
              <label>Due date <span className="muted">(optional)</span><input name="due_date" type="date" /></label>
            </Form>
          </Modal>
        </section>
      )}
    </Loaded>
  )
}
