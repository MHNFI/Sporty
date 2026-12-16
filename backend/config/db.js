require('dotenv').config();
const mysql = require('mysql2');

// Pool koneksi: otomatis reconnect & mendukung banyak request sekaligus
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_sportify',
    waitForConnections: true,
    connectionLimit: 10
});

// Cek koneksi saat server start
db.getConnection((err, conn) => {
    if (err) {
        console.error('[DB] Gagal terhubung ke MySQL:', err.message);
        console.error('[DB] Pastikan MySQL (Laragon) menyala & database sudah dibuat: npm run db:setup');
        return;
    }
    console.log('[DB] Terhubung ke database', process.env.DB_NAME || 'db_sportify');
    conn.release();
});

module.exports = db;
