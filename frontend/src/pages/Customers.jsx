import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import * as api from '../api.js'
import { Empty, Form, Loaded, Modal, useLoad, fmtDate } from '../ui.jsx'

export default function Customers() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  // ponytail: one request per keystroke; debounce when the real API is in
  const state = useLoad(() => api.getCustomers(search), [search])
  const closeNew = () => setParams(search ? { search } : {})

  async function add(body) {
    const c = await api.addCustomer(body)
    nav(`/customers/${c.id}`)
  }

  return (
    <section className="page">
      <header className="page-head">
        <h1>Customers</h1>
        <input className="input" type="search" placeholder="Filter by name or phone" aria-label="Filter customers"
          value={search} onChange={(e) => setParams(e.target.value ? { search: e.target.value } : {}, { replace: true })} />
      </header>
      <Loaded state={state}>
        {(rows) => rows.length ? (
          <table className="table">
            <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Added</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} onClick={() => nav(`/customers/${c.id}`)}>
                  <td><Link to={`/customers/${c.id}`} onClick={(e) => e.stopPropagation()}>{c.name}</Link></td>
                  <td>{c.phone}</td>
                  <td>{c.email || <span className="muted">—</span>}</td>
                  <td>{fmtDate(c.created_at, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>{search ? `No customers match “${search}”.` : 'No customers yet. Add the first one.'}</Empty>}
      </Loaded>
      <Modal open={params.has('new')} onClose={closeNew} title="Add customer">
        <Form onSubmit={add} submit="Add customer">
          <label>Name<input name="name" required autoFocus /></label>
          <label>Phone<input name="phone" type="tel" required /></label>
          <label>Email <span className="muted">(optional)</span><input name="email" type="email" /></label>
        </Form>
      </Modal>
    </section>
  )
}
