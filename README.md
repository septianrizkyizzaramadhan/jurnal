# jurnalku
1. Buat project di Supabase, jalankan `supabase.sql` di SQL Editor.
2. Authentication: buat user `namalu@jurnal.local` (auto confirm), matikan "Allow new users to sign up".
3. Daftarkan user itu:
   `insert into public.allowed_users (user_id) values ('ID-USER');`
4. Salin `.env.example` jadi `.env`, isi URL dan publishable key.
5. `npm install` lalu `npm run dev` (butuh Node.js 20 atau lebih baru).
6. Online: upload ke GitHub, import di Vercel, isi dua variabel `.env` di sana.

Login cukup pakai username `namalu`.
