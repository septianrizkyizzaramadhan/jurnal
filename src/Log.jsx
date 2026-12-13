import { useState } from 'react'
import { ymd } from './lib'

const day = 864e5
const nama = d => new Date(d + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function Log({ sources }) {
  const [pick, setPick] = useState(ymd())
  const log = {}
  for (const [label, rows] of Object.entries(sources))
    for (const r of rows) {
      const d = ymd(new Date(r.created_at))
      log[d] ??= {}
      log[d][label] = (log[d][label] || 0) + 1
    }
  const total = d => Object.values(log[d] || {}).reduce((a, n) => a + n, 0)

  const today = Date.parse(ymd())
  const iso = t => new Date(t).toISOString().slice(0, 10)
  const start = today - ((new Date(today).getUTCDay() + 6) % 7 + 25 * 7) * day
  const days = Array.from({ length: (today - start) / day + 1 }, (_, i) => iso(start + i * day))
  // streak tetap dihitung walau hari ini belum diisi
  let streak = 0
  for (let t = total(ymd()) ? today : today - day; total(iso(t)); t -= day) streak++

  return (
    <section className="card">
      <h2>Log harian</h2>
      <p>{total(ymd()) ? '✅ Hari ini udah nyatet.' : '✏️ Hari ini belum nyatet apa-apa.'} Streak <b>{streak} hari</b> 🔥</p>
      <div className="heat-wrap" ref={el => { if (el) el.scrollLeft = el.scrollWidth }}>
        <div className="heat">
          {days.map(d => <button key={d} data-level={Math.min(total(d), 4)} aria-pressed={pick === d}
            title={`${nama(d)}: ${total(d)} catatan`} aria-label={`${nama(d)}: ${total(d)} catatan`} onClick={() => setPick(d)} />)}
        </div>
      </div>
      <p>{nama(pick)}: {Object.entries(log[pick] || {}).map(([k, v]) => `${v} ${k}`).join(', ') || 'kosong'}</p>
    </section>
  )
}
