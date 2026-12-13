import { createClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'

export const db = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
export const rp = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
export const ymd = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })

export function useTable(table, order = 'created_at') {
  const [rows, setRows] = useState([])
  const load = useCallback(async () => {
    let all = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from(table).select('*').order(order).order('id').range(from, from + 999)
      if (error) return alert('Gagal memuat: ' + error.message)
      all = all.concat(data)
      if (data.length < 1000) break
    }
    setRows(all)
  }, [table, order])
  useEffect(() => { load() }, [load])
  const run = async query => {
    const { error } = await query
    if (error) alert('Gagal menyimpan: ' + error.message)
    await load()
    return !error
  }
  return {
    rows,
    add: v => run(db.from(table).insert(v)),
    update: (id, v) => run(db.from(table).update(v).eq('id', id)),
    remove: id => confirm('Hapus data ini?') && run(db.from(table).delete().eq('id', id))
  }
}
// ambil isi form lalu kosongkan setelah berhasil
export const submit = fn => async e => {
  e.preventDefault()
  const form = e.target
  if (await fn(Object.fromEntries(new FormData(form)))) form.reset()
}
