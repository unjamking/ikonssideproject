import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Mail, Phone, Plus } from 'lucide-react'
import * as api from '../api.js'
import { Empty, Form, Loaded, Modal, useLoad } from '../ui.jsx'

export default function Customer() {
  const { id } = useParams()
  const nav = useNavigate()
  const state = useLoad(() => api.getCustomer(id), [id])
  const [adding, setAdding] = useState(false)

  async function add(body) {
    const car = await api.addCar(id, body)
    nav(`/cars/${car.id}`)
  }

  return (
    <Loaded state={state}>
      {(c) => (
        <section className="page">
          <nav className="crumbs"><Link to="/customers">Customers</Link> / {c.name}</nav>
          <header className="page-head">
            <div>
              <h1>{c.name}</h1>
              <p className="contact">
                <a href={`tel:${c.phone}`}><Phone size={16} aria-hidden />{c.phone}</a>
                {c.email && <a href={`mailto:${c.email}`}><Mail size={16} aria-hidden />{c.email}</a>}
              </p>
            </div>
            <button className="btn btn-dark" onClick={() => setAdding(true)}><Plus size={18} />Add car</button>
          </header>
          <h2 className="section-title">Cars</h2>
          {c.cars.length ? (
            <div className="grid-cards">
              {c.cars.map((car) => (
                <Link key={car.id} to={`/cars/${car.id}`} className="card car-card">
                  <div className="job-card-title">{car.make} {car.model}<span className="plate">{car.plate}</span></div>
                  <p className="muted">{car.year} · {car.color}</p>
                </Link>
              ))}
            </div>
          ) : <Empty>No cars yet.</Empty>}
          <Modal open={adding} onClose={() => setAdding(false)} title="Add car">
            <Form onSubmit={add} submit="Add car" className="form-2col">
              <label>Make<input name="make" required autoFocus /></label>
              <label>Model<input name="model" required /></label>
              <label>Year<input name="year" type="number" required min="1950" max={new Date().getFullYear() + 1} /></label>
              <label>Plate<input name="plate" required /></label>
              <label>Color<input name="color" /></label>
            </Form>
          </Modal>
        </section>
      )}
    </Loaded>
  )
}
