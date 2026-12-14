import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Charts from './Charts'
import { useTable, rp, ymd, submit } from './lib'

export const balance = t => t.reduce((a, x) => a + (x.type === 'income' ? x.amount : -x.amount), 0)
const sum = (list, type) => list.filter(x => x.type === type).reduce((a, x) => a + x.amount, 0)
const bucket = (name, list) => ({ name, Masuk: sum(list, 'income'), Keluar: sum(list, 'expense') })

export function weekly(trx) {
  const monday = new Date(ymd() + 'T00:00:00Z')
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((name, i) => {
    const d = new Date(monday.getTime() + i * 864e5).toISOString().slice(0, 10)
    return bucket(name, trx.filter(x => x.trx_date === d))
  })
}
export const Chart = ({ data }) => (
  <ResponsiveContainer width="100%" height={230}>
    <BarChart data={data}>
      <XAxis dataKey="name" /><YAxis width={45} tickFormatter={v => v >= 1e6 ? v / 1e6 + 'jt' : v / 1e3 + 'rb'} />
      <Tooltip formatter={rp} /><Legend />
      <Bar dataKey="Masuk" fill="#3F6B4C" /><Bar dataKey="Keluar" fill="#A8432F" />
    </BarChart>
  </ResponsiveContainer>
)

export default function Finance() {
  const trx = useTable('transactions', 'trx_date')
  const cats = useTable('finance_categories', 'name')
  const [edit, setEdit] = useState(null)
  const [from, setFrom] = useState(ymd().slice(0, 8) + '01')
  const [to, setTo] = useState(ymd())
  const bulan = to.slice(0, 7)
  const range = (a, b = ymd()) => { setFrom(a); setTo(b) }
  const catName = id => cats.rows.find(c => c.id === id)?.name || 'Lainnya'

  const save = async ({ category, amount, ...v }) => {
    let category_id = null
    const name = category.trim()
    if (name) {
      let c = cats.rows.find(c => c.type === v.type && c.name.toLowerCase() === name.toLowerCase())
      if (!c) {
        const id = '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, d => (d ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> d / 4).toString(16))
        c = { id, name, type: v.type }
        if (!await cats.add(c)) return false
      }
      category_id = c.id
    }
    const row = { ...v, amount: Number(amount), category_id }
    const ok = edit ? await trx.update(edit.id, row) : await trx.add(row)
    if (ok) setEdit(null)
    return ok
  }
  const month = trx.rows.filter(x => x.type === 'expense' && x.trx_date.startsWith(bulan))
  const list = trx.rows.filter(x => x.trx_date >= from && x.trx_date <= to)
  const exportCsv = () => {
    const cell = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const rows = [['Tanggal', 'Jenis', 'Kategori', 'Nominal', 'Keterangan'],
      ...list.map(x => [x.trx_date, x.type === 'income' ? 'Pemasukan' : 'Pengeluaran', catName(x.category_id), x.amount, x.note])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    a.download = `finance-${from}_${to}.csv`
    a.click()
  }
  const share = {}
  list.filter(x => x.type === 'expense').forEach(x => share[catName(x.category_id)] = (share[catName(x.category_id)] || 0) + x.amount)

  return <>
    <h1>Finance</h1>
    <p>Saldo <b>{rp(balance(trx.rows))}</b></p>
    <form key={edit?.id || 'new'} className="card row" onSubmit={submit(save)}>
      <select name="type" defaultValue={edit?.type || 'expense'}><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select>
      <input name="amount" type="number" min="1" step="1" placeholder="Nominal" required defaultValue={edit?.amount} />
      <input name="category" list="cats" placeholder="Kategori" defaultValue={edit?.category_id ? catName(edit.category_id) : ''} />
      <datalist id="cats">{cats.rows.map(c => <option key={c.id} value={c.name} />)}</datalist>
      <input name="trx_date" type="date" required defaultValue={edit?.trx_date || ymd()} />
      <input name="note" placeholder="Keterangan" defaultValue={edit?.note || ''} />
      <button>{edit ? 'Simpan perubahan' : 'Tambah'}</button>
      {edit && <button type="button" onClick={() => setEdit(null)}>Batal</button>}
    </form>
    <div className="row">
      <label>Dari <input type="date" value={from} max={to} onChange={e => { const v = e.target.value; if (v) range(v, v > to ? v : to) }} /></label>
      <label>Sampai <input type="date" value={to} min={from} onChange={e => { const v = e.target.value; if (v) range(v < from ? v : from, v) }} /></label>
      <button onClick={() => range(new Date(Date.parse(ymd()) - 6 * 864e5).toISOString().slice(0, 10))}>7 hari</button>
      <button onClick={() => range(ymd().slice(0, 8) + '01')}>Bulan ini</button>
      <button onClick={() => range(ymd().slice(0, 4) + '-01-01')}>Tahun ini</button>
      <button onClick={exportCsv}>⬇ Export CSV</button>
    </div>
    <div className="stats">
      {[['Masuk', sum(list, 'income')], ['Keluar', sum(list, 'expense')], ['Selisih', balance(list)]].map(([n, v]) =>
        <div className="card" key={n}><small>{n}</small><br /><b>{rp(v)}</b></div>)}
    </div>
    <Charts trx={trx.rows} from={from} to={to} share={share} />
    <section className="card"><h2>Budget bulan {bulan}</h2>
      {cats.rows.filter(c => c.type === 'expense').map(c => {
        const used = sum(month.filter(x => x.category_id === c.id), 'expense')
        return <div className="item" key={c.id}>
          <span>{c.name}: {rp(used)}{c.budget ? ` / ${rp(c.budget)}` : ''}
            {c.budget > 0 && used >= c.budget * .8 && <b className="expense">{used > c.budget ? ' Jebol!' : ' Hampir habis'}</b>}</span>
          <input type="number" min="0" placeholder="Batas" aria-label={'Budget ' + c.name} key={c.budget} defaultValue={c.budget ?? ''}
            onBlur={e => { const v = e.target.value ? Number(e.target.value) : null; if (v !== c.budget) cats.update(c.id, { budget: v }) }} />
          {c.budget > 0 && <progress value={Math.min(used, c.budget)} max={c.budget} />}
        </div>
      })}
    </section>
    <section className="card"><h2>Riwayat</h2>
      {[...list].reverse().map(x => <div className="item" key={x.id}>
        <span>{x.trx_date} · {catName(x.category_id)} {x.note}</span>
        <b className={x.type}>{x.type === 'income' ? '+' : '-'}{rp(x.amount)}</b>
        <button onClick={() => { setEdit(x); window.scrollTo(0, 0) }}>Ubah</button>
        <button onClick={() => trx.remove(x.id)} aria-label="Hapus">✕</button>
      </div>)}
    </section>
  </>
}
