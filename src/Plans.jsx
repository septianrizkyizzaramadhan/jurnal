import { useState } from 'react'
import { useTable, submit } from './lib'

function party() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let n = 0; n < 40; n++) {
    const bit = document.body.appendChild(document.createElement('i'))
    bit.className = 'confetti'
    bit.style.background = ['#A8432F', '#3F6B4C', '#F4D35E', '#4A6FA5'][n % 4]
    bit.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 500}px, ${Math.random() * 400 - 100}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
      { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => bit.remove()
  }
}

export default function Plans() {
  const plans = useTable('plans')
  const items = useTable('plan_items', 'position')
  const cats = useTable('plan_categories', 'name')
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState(null)
  const options = cats.rows.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
  const mark = (i, status) => {
    const next = i.status === status ? 'ongoing' : status
    const fail_reason = next === 'failed' ? prompt('Kenapa gagal? (boleh kosong)') : null
    if (next === 'success') party()
    items.update(i.id, { status: next, fail_reason })
  }
  return <>
    <h1>Rencanaku</h1>
    <form className="row" onSubmit={submit(cats.add)}><input name="name" placeholder="Kategori baru" required /><button>Tambah kategori</button></form>
    <div className="row">
      <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filter kategori"><option value="">Semua kategori</option>{options}</select>
      {cat && <button onClick={async () => { if (await cats.remove(cat)) setCat('') }}>Hapus kategori</button>}
    </div>
    <form className="row" onSubmit={submit(v => plans.add({ title: v.title, due_date: v.due_date || null, category_id: v.category_id || null }))}>
      <input name="title" placeholder="Rencana baru" required />
      <select name="category_id" key={cat + cats.rows.length} defaultValue={cat} aria-label="Kategori"><option value="">Tanpa kategori</option>{options}</select>
      <input name="due_date" type="date" aria-label="Tenggat" /><button>Buat rencana</button>
    </form>
    <div className="grid">{plans.rows.filter(p => !cat || p.category_id === cat).map(p => {
      const list = items.rows.filter(i => i.plan_id === p.id)
      const ok = list.filter(i => i.status === 'success').length
      const fail = list.filter(i => i.status === 'failed').length
      const shown = open === p.id
      return <section className="card" key={p.id}>
        <button className="title" aria-expanded={shown} onClick={() => setOpen(shown ? null : p.id)}>{shown ? '▾' : '▸'} {p.title}</button>
        {shown && <div className="detail">
        <div className="row">
          <select value={p.category_id || ''} onChange={e => plans.update(p.id, { category_id: e.target.value || null })} aria-label="Kategori"><option value="">Tanpa kategori</option>{options}</select>
          <button onClick={() => { const title = prompt('Judul baru', p.title); if (title) plans.update(p.id, { title }) }}>Ganti judul</button>
        </div>
        {p.due_date && <small>Tenggat {p.due_date}</small>}
        {list.map(i => <div className={'item ' + i.status} key={i.id}>
          <span><span className="text">{i.title}</span>{i.fail_reason && <small> ({i.fail_reason})</small>}</span>
          {i.status === 'success' && <b className="stamp">BERHASIL</b>}
          <button onClick={() => mark(i, 'success')} aria-pressed={i.status === 'success'} aria-label="Berhasil">✓</button>
          <button onClick={() => mark(i, 'failed')} aria-pressed={i.status === 'failed'} aria-label="Gagal">✕</button>
          <button onClick={() => mark(i, 'postponed')} aria-pressed={i.status === 'postponed'} aria-label="Tunda">⏲</button>
          <button onClick={() => items.remove(i.id)} aria-label="Hapus poin">🗑</button>
        </div>)}
        <progress value={ok} max={list.length || 1} />
        <p>{ok} berhasil, {fail} gagal dari {list.length}</p>
        <form className="row" onSubmit={submit(v => items.add({ ...v, plan_id: p.id, position: Math.max(0, ...list.map(i => i.position)) + 1 }))}>
          <input name="title" placeholder="Poin baru" required /><button>Tambah</button>
        </form>
        <button onClick={() => plans.remove(p.id)}>Hapus rencana</button>
        </div>}
      </section>
    })}</div>
  </>
}
