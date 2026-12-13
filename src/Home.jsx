import { Link } from 'react-router-dom'
import { useTable, rp } from './lib'
import { Chart, weekly, balance } from './Finance'
import Log from './Log'

export default function Home() {
  const trx = useTable('transactions', 'trx_date').rows
  const notes = useTable('notes').rows
  const items = useTable('plan_items', 'position').rows
  const plans = useTable('plans').rows
  const week = weekly(trx)
  return <>
    <h1>Halo, selamat menulis!</h1>
    <p className="row"><Link className="btn" to="/catatan">+ Catatan</Link><Link className="btn" to="/finance">+ Transaksi</Link><Link className="btn" to="/rencana">+ Rencana</Link></p>
    <Log sources={{ catatan: notes, transaksi: trx, rencana: plans }} />
    <div className="grid">
      <section className="card"><h2>Rencana jalan</h2>
        {items.filter(i => i.status === 'ongoing').slice(0, 5).map(i => <p key={i.id}>☐ {i.title}</p>)}</section>
      <section className="card yellow"><h2>Catatan terakhir</h2>
        {notes.slice(-3).reverse().map(n => <p key={n.id}>{n.title}</p>)}</section>
    </div>
    <section className="card"><h2>Minggu ini</h2>
      <p>Saldo <b>{rp(balance(trx))}</b>, keluar minggu ini <b>{rp(week.reduce((a, d) => a + d.Keluar, 0))}</b></p>
      <Chart data={week} /></section>
  </>
}
