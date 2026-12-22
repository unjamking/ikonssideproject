import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpDown, Calendar, MessageSquare, Wrench } from 'lucide-react'
import * as api from '../api.js'
import { JOB_STATUS } from '../parts.js'
import { Loaded, useLoad, money, fmtDate } from '../ui.jsx'

export default function Dashboard() {
  const state = useLoad(() => Promise.all([api.getDashboard(), api.getJobs()]), [])
  return (
    <Loaded state={state}>
      {([stats, jobs]) => (
        <>
          <section className="hero">
            <WeekChart jobs={jobs} />
            <Gauge jobs={jobs} />
            <div className="stats">
              <Stat value={stats.open_jobs} label="Open jobs" />
              <Stat value={stats.overdue_jobs} label="Overdue jobs" tone={stats.overdue_jobs ? 'red' : ''} />
              <Stat value={<>{stats.income_this_month.toLocaleString('en-US')}<small>ALL</small></>} label="Income this month" />
            </div>
          </section>
          <Board jobs={jobs} />
        </>
      )}
    </Loaded>
  )
}

function Stat({ value, label, tone = '' }) {
  return (
    <div className="stat">
      <div className={`stat-value ${tone}`}>{value}</div>
      <div className="stat-label">{label}<ArrowRight size={20} aria-hidden /></div>
    </div>
  )
}

const localDay = (iso) => new Date(iso).toLocaleDateString('sv')

function WeekChart({ jobs }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 6 + i)
    const key = d.toLocaleDateString('sv')
    return {
      label: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      opened: jobs.filter((j) => localDay(j.created_at) === key).length,
      collected: jobs.filter((j) => j.collected_at && localDay(j.collected_at) === key).length,
    }
  })
  const max = Math.max(3, ...days.flatMap((d) => [d.opened, d.collected]))
  return (
    <div className="chart">
      <h2>Last 7 days</h2>
      <div className="chart-bars" role="img" aria-label={days.map((d) => `${d.label}: ${d.opened} opened, ${d.collected} collected`).join('; ')}>
        {days.map((d) => (
          <div key={d.label} className="chart-day">
            <div className="chart-pair">
              <span className="bar bar-hatch" style={{ height: `${(d.collected / max) * 100}%` }} />
              <span className="bar" style={{ height: `${(d.opened / max) * 100}%` }} />
            </div>
            <span className="chart-label">{d.label}</span>
          </div>
        ))}
      </div>
      <div className="legend"><span className="key" />Opened<span className="key key-hatch" />Collected</div>
    </div>
  )
}

/** Share of open jobs that are ready for pickup, drawn as a tick arc like the reference. */
function Gauge({ jobs }) {
  const open = jobs.filter((j) => j.status !== 'collected')
  const ready = open.filter((j) => j.status === 'ready').length
  const pct = open.length ? ready / open.length : 0
  const N = 44, cx = 170, cy = 160, r1 = 120, r2 = 150
  return (
    <div className="gauge">
      <svg viewBox="0 0 340 170" aria-hidden>
        {Array.from({ length: N }, (_, i) => {
          const t = i / (N - 1), a = Math.PI * (1 - t)
          return <line key={i} x1={cx + r1 * Math.cos(a)} y1={cy - r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy - r2 * Math.sin(a)}
            className={t <= pct ? 'tick on' : 'tick'} />
        })}
      </svg>
      <div className="gauge-text">
        <strong>{Math.round(pct * 100)}%</strong>
        <span>Open jobs ready</span>
      </div>
    </div>
  )
}

function Board({ jobs }) {
  return (
    <section className="board">
      {Object.entries(JOB_STATUS).map(([status, title]) => (
        <Column key={status} title={title} jobs={jobs.filter((j) => j.status === status)} collected={status === 'collected'} />
      ))}
    </section>
  )
}

function Column({ title, jobs, collected }) {
  const [asc, setAsc] = useState(true)
  // No due date sorts last. Collected column: newest first.
  const key = (j) => (collected ? j.collected_at : j.due_date) ?? '9999'
  const sorted = jobs.toSorted((a, b) => (asc !== collected ? 1 : -1) * key(a).localeCompare(key(b)))
  return (
    <div className="column">
      <header className="column-head">
        <h2>{title}</h2>
        <button className="count" onClick={() => setAsc(!asc)} aria-label={`${title}: ${jobs.length} jobs, reverse sort`}>
          {jobs.length}<ArrowUpDown size={18} aria-hidden />
        </button>
      </header>
      {/* ponytail: renders every job; paginate when a column passes ~50 */}
      {sorted.map((j) => <JobCard key={j.id} job={j} />)}
      {!jobs.length && <p className="column-empty">No jobs</p>}
    </div>
  )
}

function JobCard({ job }) {
  const overdue = api.isOverdue(job)
  return (
    <Link to={`/jobs/${job.id}`} className={`card job-card ${job.status === 'collected' ? 'muted-card' : ''}`}>
      <div className="job-card-title">{job.car.make} {job.car.model}<span className="plate">{job.car.plate}</span></div>
      <p className="job-card-desc">{job.problem}</p>
      <p className="job-card-sub">{job.customer.name} · {money(job.total)}</p>
      <footer className="job-card-foot">
        <span className={`chip ${overdue ? 'chip-red' : ''}`}>
          <Calendar size={16} aria-hidden />{job.due_date ? fmtDate(job.due_date) : 'No due date'}
        </span>
        <span className="meta" title="Parts"><Wrench size={16} aria-hidden />{job.parts_count}</span>
        <span className="meta" title="Notes"><MessageSquare size={16} aria-hidden />{job.notes_count}</span>
      </footer>
    </Link>
  )
}
