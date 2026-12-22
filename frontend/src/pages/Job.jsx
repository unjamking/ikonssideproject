import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import * as api from '../api.js'
import { PARTS, PART_KEYS, PART_STATUS, PART_ACTION, JOB_STATUS } from '../parts.js'
import { Form, Loaded, useLoad, money, fmtDate } from '../ui.jsx'
import CarViewer from '../components/CarViewer.jsx'

export default function Job() {
  const { id } = useParams()
  const state = useLoad(() => api.getJob(id), [id])
  const [selected, setSelected] = useState(null)
  return (
    <Loaded state={state}>
      {(job) => (
        <section className="page">
          <nav className="crumbs">
            <Link to={`/customers/${job.customer.id}`}>{job.customer.name}</Link> / <Link to={`/cars/${job.car.id}`}>{job.car.plate}</Link> / Job #{job.id}
          </nav>
          <JobHead job={job} reload={state.reload} />
          <div className="job-grid">
            <CarViewer parts={job.parts} selected={selected} onSelect={setSelected} />
            <aside className="card part-panel">
              {selected
                ? <PartEditor key={selected} job={job} partKey={selected} reload={state.reload} onClose={() => setSelected(null)} />
                : <p className="muted">Click a part on the car, or pick one below.</p>}
              <PartList parts={job.parts} selected={selected} onSelect={setSelected} />
            </aside>
          </div>
          <div className="job-bottom">
            <JobDetails job={job} reload={state.reload} />
            <Notes job={job} reload={state.reload} />
          </div>
        </section>
      )}
    </Loaded>
  )
}

function JobHead({ job, reload }) {
  const [error, setError] = useState('')
  async function setStatus(e) {
    setError('')
    try { await api.updateJob(job.id, { status: e.target.value }); reload() } catch (err) { setError(err.message) }
  }
  return (
    <header className="page-head">
      <div>
        <h1>{job.car.make} {job.car.model} <span className="plate plate-lg">{job.car.plate}</span></h1>
        <p className="muted">{job.car.year} · {job.car.color} · {job.customer.name}, <a href={`tel:${job.customer.phone}`}>{job.customer.phone}</a></p>
      </div>
      <div className="head-right">
        {api.isOverdue(job) && <span className="chip chip-red">Overdue</span>}
        <label className="inline">Status
          <select className="input" value={job.status} onChange={setStatus}>
            {Object.entries(JOB_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <div className="total"><span className="muted">Total</span><strong>{money(job.total)}</strong></div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
    </header>
  )
}

function PartEditor({ job, partKey, reload, onClose }) {
  const record = job.parts.find((p) => p.part_key === partKey)
  const [error, setError] = useState('')
  async function save(body) {
    const p = { ...body, price: Number(body.price) }
    if (record) await api.updatePart(record.id, p)
    else await api.addPart(job.id, { ...p, part_key: partKey })
    reload()
  }
  async function remove() {
    setError('')
    try { await api.deletePart(record.id); reload() } catch (err) { setError(err.message) }
  }
  return (
    <div className="part-editor">
      <header className="part-editor-head">
        <h2>{PARTS[partKey]}</h2>
        <button className="btn-icon" onClick={onClose} aria-label="Close part">✕</button>
      </header>
      {!record && <p className="muted">Not on this job yet.</p>}
      <Form onSubmit={save} submit={record ? 'Save part' : 'Add to job'} className="form-2col">
        <label>Action
          <select name="action" defaultValue={record?.action ?? 'repair'}>
            {Object.entries(PART_ACTION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Status
          <select name="status" defaultValue={record?.status ?? 'needs_work'}>
            {Object.entries(PART_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="span-2">Price (ALL)<input name="price" type="number" min="0" step="1" required defaultValue={record?.price ?? 0} /></label>
        <label className="span-2">Note<textarea name="note" rows="2" defaultValue={record?.note ?? ''} /></label>
      </Form>
      {record && <button className="btn btn-danger" onClick={remove}><Trash2 size={16} />Remove from job</button>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  )
}

/** Same selection as the viewer, as a list: keyboard and screen-reader path to every part. */
function PartList({ parts, selected, onSelect }) {
  const byKey = Object.fromEntries(parts.map((p) => [p.part_key, p]))
  return (
    <ul className="part-list" aria-label="All parts">
      {PART_KEYS.map((key) => {
        const p = byKey[key]
        return (
          <li key={key}>
            <button className={selected === key ? 'is-selected' : ''} onClick={() => onSelect(key)} aria-pressed={selected === key}>
              <span className={`dot dot-${p?.status ?? 'none'}`} aria-hidden />
              <span className="part-name">{PARTS[key]}</span>
              <span className="muted">{p ? `${PART_STATUS[p.status]} · ${money(p.price)}` : '—'}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function JobDetails({ job, reload }) {
  return (
    <div className="card">
      <h2 className="section-title">Job details</h2>
      <Form key={job.id + job.labor_price + job.problem + job.due_date} submit="Save details" className="form-2col"
        onSubmit={async (body) => { await api.updateJob(job.id, body); reload() }}>
        <label className="span-2">Problem<input name="problem" required defaultValue={job.problem} /></label>
        <label>Labor price (ALL)<input name="labor_price" type="number" min="0" step="1" required defaultValue={job.labor_price} /></label>
        <label>Due date<input name="due_date" type="date" defaultValue={job.due_date ?? ''} /></label>
      </Form>
      <p className="muted small">
        Opened {fmtDate(job.created_at, true)}{job.collected_at && ` · Collected ${fmtDate(job.collected_at, true)}`}
      </p>
    </div>
  )
}

function Notes({ job, reload }) {
  return (
    <div className="card">
      <h2 className="section-title">Notes</h2>
      <ul className="notes">
        {job.notes.map((n) => (
          <li key={n.id}><p>{n.text}</p><span className="muted small">{n.user_name} · {fmtDate(n.created_at)}</span></li>
        ))}
        {!job.notes.length && <li className="muted">No notes yet.</li>}
      </ul>
      <Form submit="Add note" onSubmit={async (body, form) => { await api.addNote(job.id, body); form.reset(); reload() }}>
        <label className="sr-only" htmlFor="note-text">New note</label>
        <textarea id="note-text" name="text" rows="2" required placeholder="Write a note…" />
      </Form>
    </div>
  )
}
