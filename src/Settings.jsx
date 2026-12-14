import { db, submit } from './lib'

export default function Settings() {
  const change = async ({ old, password, again }) => {
    if (password !== again) return alert('Ulangan password baru tidak sama')
    const { data } = await db.auth.getUser()
    const check = await db.auth.signInWithPassword({ email: data.user?.email, password: old })
    if (check.error) return alert('Password lama salah atau koneksi bermasalah')
    const { error } = await db.auth.updateUser({ password })
    alert(error ? error.message : 'Password diganti')
    return !error
  }
  return <>
    <h1>Pengaturan</h1>
    <form className="card row" onSubmit={submit(change)}>
      <input name="old" type="password" placeholder="Password lama" autoComplete="current-password" required />
      <input name="password" type="password" minLength="8" placeholder="Password baru" autoComplete="new-password" required /><input name="again" type="password" minLength="8" placeholder="Ulangi password baru" autoComplete="new-password" required />
      <button>Ganti password</button>
    </form>
    <button onClick={() => db.auth.signOut()}>Keluar</button>
  </>
}
