import { useEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import { useTable, submit } from './lib'

export default function Notes() {
  const notes = useTable('notes')
  const cats = useTable('study_categories', 'name')
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const list = notes.rows
    .filter(n => (!cat || n.category_id === cat) && (n.title + n.content).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.pinned - a.pinned || b.updated_at.localeCompare(a.updated_at))
  const save = async v => {
    const row = { ...v, category_id: v.category_id || null, updated_at: new Date().toISOString() }
    const ok = edit ? await notes.update(edit.id, row) : await notes.add(row)
    if (ok) setEdit(null)
    return ok
  }
  const [readId, setReadId] = useState(null)
  const dialog = useRef()
  const reading = notes.rows.find(n => n.id === readId)
  useEffect(() => { if (reading && !dialog.current.open) dialog.current.showModal() }, [reading])
  const upload = async e => {
    const input = e.target
    const files = [...input.files]
    if (files.some(f => f.size > 1e6)) alert('Ukuran file maksimal 1 MB')
    else if (files.length) await notes.add(await Promise.all(files.map(async f => ({
      title: f.name.replace(/\.(md|markdown|txt)$/i, ''), content: await f.text(), category_id: cat || null
    }))))
    input.value = ''
  }
  const current = cats.rows.find(c => c.id === cat)
  return <>
    <h1>Catatan belajar</h1>
    <label className="btn upload">⬆ Upload file .md<input type="file" accept=".md,.markdown,.txt" multiple onChange={upload} /></label>
    <form className="row" onSubmit={submit(cats.add)}>
      <input name="name" placeholder="Kategori baru" required /><input name="color" type="color" defaultValue="#f4d35e" aria-label="Warna" /><button>Tambah kategori</button>
    </form>
    <div className="row">
      <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filter kategori"><option value="">Semua kategori</option>{cats.rows.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      {current && <>
        <button onClick={() => { const name = prompt('Nama baru', current.name); if (name) cats.update(cat, { name }) }}>Ganti nama</button>
        <button onClick={async () => { if (await cats.remove(cat)) setCat('') }}>Hapus kategori</button>
      </>}
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari catatan" />
    </div>
    <form key={edit?.id || 'new'} className="card" onSubmit={submit(save)}>
      <input name="title" placeholder="Judul" required defaultValue={edit?.title} />
      <textarea name="content" rows="8" placeholder="Tulis pakai Markdown: # judul, **tebal**, - daftar" defaultValue={edit?.content} />
      <div className="row">
        <select name="category_id" key={cats.rows.length} defaultValue={edit?.category_id || cat}><option value="">Tanpa kategori</option>{cats.rows.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button>{edit ? 'Simpan perubahan' : 'Simpan'}</button>
        {edit && <button type="button" onClick={() => setEdit(null)}>Batal</button>}
      </div>
    </form>
    <div className="grid">{list.map(n => <article className="card" key={n.id} style={{ borderTop: `10px solid ${cats.rows.find(c => c.id === n.category_id)?.color || '#EADFC8'}` }}>
      <h2>{n.pinned && '📌 '}{n.title}</h2>
      <div className="row">
        <button className="primary" onClick={() => setReadId(n.id)}>Baca</button>
        <button onClick={() => notes.update(n.id, { pinned: !n.pinned })}>{n.pinned ? 'Lepas' : 'Pin'}</button>
        <button onClick={() => { setEdit(n); window.scrollTo(0, 0) }}>Ubah</button>
        <button onClick={() => notes.remove(n.id)}>Hapus</button>
      </div>
    </article>)}</div>
    {reading && <dialog ref={dialog} onClose={() => setReadId(null)}>
      <button onClick={() => dialog.current.close()}>✕ Tutup</button>
      <h1>{reading.title}</h1>
      <div className="md"><Markdown remarkPlugins={[gfm]}>{reading.content}</Markdown></div>
    </dialog>}
  </>
}
