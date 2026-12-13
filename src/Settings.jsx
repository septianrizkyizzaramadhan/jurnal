import { db, submit } from './lib'

export default function Settings() {
  const change = async ({ password }) => {
    const { error } = await db.auth.updateUser({ password })
    alert(error ? error.message : 'Password diganti')
    return !error
  }
  return <>
    <h1>Pengaturan</h1>
    <form className="card row" onSubmit={submit(change)}>
      <input name="password" type="password" minLength="8" placeholder="Password baru" autoComplete="new-password" required /><button>Ganti password</button>
    </form>
    <button onClick={() => db.auth.signOut()}>Keluar</button>
  </>
}
