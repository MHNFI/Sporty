// Membuat database + tabel + akun awal.  Jalankan: npm run db:setup
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
    const dbName = process.env.DB_NAME || 'db_sportify';
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true
    });

    let sql = fs.readFileSync(path.join(__dirname, 'sportify.sql'), 'utf8');
    sql = sql.replace(/db_sportify/g, dbName);
    await conn.query(sql);
    console.log('[SETUP] Database & tabel siap:', dbName);

    const akun = [
        { username: 'admin', password: 'admin123', role: 'admin' },
        { username: 'user',  password: 'user123',  role: 'user'  }
    ];
    for (const a of akun) {
        const hash = await bcrypt.hash(a.password, 10);
        await conn.query(
            'INSERT INTO tb_user (username, password, role) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE username = username',
            [a.username, hash, a.role]
        );
    }
    console.log('[SETUP] Akun awal -> admin/admin123 (admin), user/user123 (user). Segera ganti password!');
    await conn.end();
})().catch(e => { console.error('[SETUP] Gagal:', e.message); process.exit(1); });
