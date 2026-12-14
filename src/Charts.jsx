import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { rp } from './lib'
import { Chart, balance } from './Finance'

const colors = ['#A8432F', '#3F6B4C', '#D9A21B', '#4A6FA5', '#7D5BA6', '#C8755D', '#5F8A8B', '#8C7B6B']
const short = v => Math.abs(v) >= 1e6 ? v / 1e6 + 'jt' : v / 1e3 + 'rb'

// per hari; kalau rentangnya lebih dari 62 hari, digabung per bulan
function series(trx, from, to) {
  const perBulan = (Date.parse(to) - Date.parse(from)) / 864e5 > 62
  const key = d => d.slice(0, perBulan ? 7 : 10)
  const map = new Map()
  for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) {
    const k = key(new Date(t).toISOString())
    map.set(k, { name: perBulan ? k : k.slice(8) + '/' + k.slice(5, 7), Masuk: 0, Keluar: 0 })
  }
  for (const x of trx) {
    if (x.trx_date >= from && x.trx_date <= to) map.get(key(x.trx_date))[x.type === 'income' ? 'Masuk' : 'Keluar'] += x.amount
  }
  let saldo = balance(trx.filter(x => x.trx_date < from))
  return [...map.values()].map(d => ({ ...d, Saldo: saldo += d.Masuk - d.Keluar }))
}

export default function Charts({ trx, from, to, share }) {
  const data = series(trx, from, to)
  const pie = Object.entries(share).map(([name, value]) => ({ name, value }))
  return <>
    <section className="card"><h2>Pemasukan vs pengeluaran</h2><Chart data={data} /></section>
    <section className="card"><h2>Pergerakan saldo</h2>
      <ResponsiveContainer width="100%" height={230}>
        <LineChart data={data}>
          <XAxis dataKey="name" /><YAxis width={50} tickFormatter={short} /><Tooltip formatter={rp} />
          <Line dataKey="Saldo" stroke="#4A6FA5" strokeWidth={3} dot={data.length < 2} />
        </LineChart>
      </ResponsiveContainer>
    </section>
    <section className="card"><h2>Pengeluaran per kategori</h2>
      {pie.length ? <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={pie} dataKey="value" innerRadius={50} outerRadius={90}>
            {pie.map((p, i) => <Cell key={p.name} fill={colors[i % colors.length]} />)}
          </Pie>
          <Tooltip formatter={rp} /><Legend />
        </PieChart>
      </ResponsiveContainer> : <p>Belum ada pengeluaran di tanggal ini.</p>}
    </section>
  </>
}
