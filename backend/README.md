# SPORTIFY — Cara menjalankan

1. Nyalakan MySQL (Laragon -> Start All).
2. Buka terminal di folder `backend`:
   ```
   npm install
   npm run db:setup     # membuat database db_sportify, tabel, produk contoh, akun awal
   npm start
   ```
3. Buka http://localhost:3000/login.html
   - Admin: `admin` / `admin123`  (user biasa: `user` / `user123`)

Konfigurasi database ada di `backend/.env` (salin dari `.env.example`).
Jika MySQL Laragon kamu pakai password, isi `DB_PASSWORD`.
