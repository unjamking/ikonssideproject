import { Navigate, useNavigate } from 'react-router-dom'
import * as api from '../api.js'
import { Form } from '../ui.jsx'

export default function Login() {
  const nav = useNavigate()
  if (localStorage.token) return <Navigate to="/" replace />
  async function login({ email, password }) {
    const { token, user } = await api.login(email, password)
    localStorage.token = token
    localStorage.user = JSON.stringify(user)
    nav('/')
  }
  return (
    <div className="login">
      <div className="card login-card">
        <div className="brand">Garage CRM</div>
        <p className="muted">Sign in to continue</p>
        <Form onSubmit={login} submit="Sign in">
          <label>Email<input name="email" type="email" required autoComplete="username" autoFocus /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        </Form>
        <p className="hint">Placeholder login: staff@example.com / demo</p>
      </div>
    </div>
  )
}
