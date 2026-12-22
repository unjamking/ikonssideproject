import { HashRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom'
import { House, Users, LogOut, Search, Plus } from 'lucide-react'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Customers from './pages/Customers.jsx'
import Customer from './pages/Customer.jsx'
import Car from './pages/Car.jsx'
import Job from './pages/Job.jsx'

// HashRouter: works from a plain file server and inside a desktop shell (Electron/Tauri) with no server rewrites.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/:id" element={<Customer />} />
          <Route path="/cars/:id" element={<Car />} />
          <Route path="/jobs/:id" element={<Job />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

function RequireAuth() {
  if (!localStorage.token) return <Navigate to="/login" replace />
  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        <Topbar />
        <Outlet />
      </main>
    </div>
  )
}

function Sidebar() {
  const nav = useNavigate()
  const user = JSON.parse(localStorage.user || '{}')
  const logout = () => { localStorage.clear(); nav('/login') }
  return (
    <aside className="sidebar">
      <div className="brand">Garage CRM</div>
      <nav className="nav">
        <NavLink to="/" end><House size={20} />Dashboard</NavLink>
        <NavLink to="/customers"><Users size={20} />Customers</NavLink>
      </nav>
      <div className="sidebar-user">
        <span className="avatar" aria-hidden>{user.name?.[0] ?? '?'}</span>
        <span>{user.name}</span>
        <button className="btn-icon" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={20} /></button>
      </div>
    </aside>
  )
}

function Topbar() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  function search(e) {
    e.preventDefault()
    nav(`/customers?search=${encodeURIComponent(new FormData(e.currentTarget).get('q'))}`)
  }
  return (
    <header className="topbar">
      <form className="search" onSubmit={search} role="search">
        <Search size={20} aria-hidden />
        <input name="q" placeholder="Search customer…" aria-label="Search customers" defaultValue={params.get('search') ?? ''} key={params.get('search')} />
      </form>
      <button className="btn btn-dark" onClick={() => nav('/customers?new=1')}><Plus size={18} />Add customer</button>
    </header>
  )
}
