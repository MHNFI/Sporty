require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./routes/api');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET belum diisi di backend/.env');
    process.exit(1);
}

const app = express();
const ROOT = path.join(__dirname, '..');

app.use(cors());
app.use(express.json());

// API
app.use('/api', apiRoutes);

// Sajikan frontend dari server yang sama -> buka http://localhost:3000/login.html
app.use(express.static(ROOT));

// Penanganan error (mis. file bukan gambar / terlalu besar)
app.use((err, req, res, next) => {
    const pesan = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran gambar maksimal 2 MB.' : err.message;
    res.status(400).json({ error: pesan, message: pesan });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SPORTIFY berjalan di http://localhost:${PORT}  (login: /login.html)`));
