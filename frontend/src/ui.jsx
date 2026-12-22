// Small shared pieces used by every page.
import { useCallback, useEffect, useRef, useState } from 'react'
import { isOverdue } from './api.js'
import { JOB_STATUS } from './parts.js'

export const money = (n) => `${n.toLocaleString('en-US')} ALL`

export function fmtDate(value, withYear = false) {
  if (!value) return ''
  const d = new Date(value.length === 10 ? value + 'T00:00' : value) // date-only strings parse as local, not UTC
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', ...(withYear && { year: 'numeric' }) })
}

/** Load async data. Ignores stale responses; keeps old data visible while reloading. */
export function useLoad(fn, deps) {
  const [state, setState] = useState({ loading: true })
  const reload = useCallback(() => {
    let live = true
    setState((s) => ({ ...s, loading: true, error: null }))
    fn().then((data) => live && setState({ data }), (error) => live && setState({ error }))
    return () => { live = false }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(reload, [reload])
  return { ...state, reload }
}

/** Shows loading / error for a useLoad result, then renders children(data). */
export function Loaded({ state, children }) {
  if (state.error) return (
    <div className="state" role="alert">
      <p>{state.error.message}</p>
      <button className="btn" onClick={state.reload}>Try again</button>
    </div>
  )
  if (!state.data) return <div className="state muted" aria-busy="true">Loading…</div>
  return children(state.data)
}

export function Empty({ children }) {
  return <div className="state muted">{children}</div>
}

/** Native <dialog>: focus trap, Esc to close and backdrop for free. */
export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-label={title}>
      <header><h2>{title}</h2><button className="btn-icon" onClick={onClose} aria-label="Close">✕</button></header>
      {open && children}
    </dialog>
  )
}

/** Form that hands its fields to onSubmit as an object and shows thrown errors. */
export function Form({ onSubmit, submit, children, className = '' }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function handle(e) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    setError('')
    try { await onSubmit(Object.fromEntries(new FormData(form)), form) }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  return (
    <form onSubmit={handle} className={`form ${className}`}>
      {children}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-dark" disabled={busy}>{busy ? 'Saving…' : submit}</button>
    </form>
  )
}

export function JobStatus({ job }) {
  return (
    <span className={`pill pill-${job.status}`}>
      {JOB_STATUS[job.status]}{isOverdue(job) && ' · overdue'}
    </span>
  )
}
