import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, Navigate } from 'react-router-dom'
import { db } from './lib'
import Home from './Home'
import Notes from './Notes'
import Finance from './Finance'
import Plans from './Plans'
import Settings from './Settings'
import './style.css'

function Login() {
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const login = async e => {
    e.preventDefault()
    const { user, password } = Object.fromEntries(new FormData(e.target))
    const email = user.includes('@') ? user : `${user}@jurnal.local`
    const res = await db.auth.signInWithPassword({ email, password })
    if (res.error) setError('Gagal masuk. Cek username, password, dan koneksi.')
  }
  return (
    <form className="card login" onSubmit={login}>
      <h1>🔒 jurnalku</h1>
      <input name="user" placeholder="Username" autoComplete="username" required />
      <input name="password" type={show ? 'text' : 'password'} placeholder="Password" autoComplete="current-password" required />
      <label><input type="checkbox" onChange={e => setShow(e.target.checked)} /> Lihat password</label>
      <p role="alert">{error}</p>
      <button>Buka jurnal</button>
    </form>
  )
}

function App() {
  const [session, setSession] = useState()
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <p>Memuat…</p>
  if (!session) return <Login />
  return (
    <BrowserRouter>
      <div className="layout">
        <nav>
          <b>jurnalku</b>
          {[['/', 'Beranda'], ['/catatan', 'Catatan'], ['/finance', 'Finance'], ['/rencana', 'Rencana'], ['/pengaturan', 'Atur']]
            .map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catatan" element={<Notes />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/rencana" element={<Plans />} />
            <Route path="/pengaturan" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')).render(<App />)
