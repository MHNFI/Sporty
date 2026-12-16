const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const DIR_GAMBAR = path.join(__dirname, '../../frontend/assetss/img');

// Hapus file gambar lama dari disk (abaikan file contoh bawaan)
const hapusFile = (nama) => {
    if (!nama || /^(sepatu-\d+|banner-utama)\.jpg$/.test(nama)) return;
    fs.unlink(path.join(DIR_GAMBAR, nama), () => {});
};

const validasi = ({ nama, harga, stok }) => {
    if (!nama || !String(nama).trim()) return 'Nama produk wajib diisi.';
    if (!Number.isInteger(Number(harga)) || Number(harga) < 0) return 'Harga harus berupa angka bulat >= 0.';
    if (!Number.isInteger(Number(stok)) || Number(stok) < 0) return 'Stok harus berupa angka bulat >= 0.';
    return null;
};

// READ
const getSemuaProduk = (req, res) => {
    db.query('SELECT * FROM tb_sepatu ORDER BY id DESC', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Gagal mengambil data katalog' });
        }
        res.status(200).json(results);
    });
};

// CREATE
const tambahProduk = (req, res) => {
    const salah = validasi(req.body);
    if (salah) { if (req.file) hapusFile(req.file.filename); return res.status(400).json({ error: salah }); }

    const { nama, harga, stok } = req.body;
    const gambar = req.file ? req.file.filename : '';

    db.query('INSERT INTO tb_sepatu (nama, harga, gambar, stok) VALUES (?, ?, ?, ?)',
        [nama.trim(), harga, gambar, stok], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Gagal menyimpan produk baru' });
            }
            res.status(201).json({ message: 'Produk olahraga berhasil ditambahkan!', id_baru: results.insertId });
        });
};

// UPDATE
const editProduk = (req, res) => {
    const id = req.params.id;
    const salah = validasi(req.body);
    if (salah) { if (req.file) hapusFile(req.file.filename); return res.status(400).json({ error: salah }); }

    const { nama, harga, stok } = req.body;

    db.query('SELECT gambar FROM tb_sepatu WHERE id = ?', [id], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Gagal memperbarui data' });
        if (rows.length === 0) {
            if (req.file) hapusFile(req.file.filename);
            return res.status(404).json({ error: 'Produk tidak ditemukan' });
        }

        let sql, params;
        if (req.file) {
            sql = 'UPDATE tb_sepatu SET nama = ?, harga = ?, gambar = ?, stok = ? WHERE id = ?';
            params = [nama.trim(), harga, req.file.filename, stok, id];
        } else {
            sql = 'UPDATE tb_sepatu SET nama = ?, harga = ?, stok = ? WHERE id = ?';
            params = [nama.trim(), harga, stok, id];
        }

        db.query(sql, params, (err2) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ error: 'Gagal memperbarui data' });
            }
            if (req.file) hapusFile(rows[0].gambar);
            res.status(200).json({ message: 'Data produk berhasil diperbarui!' });
        });
    });
};

// DELETE (diskon terkait ikut terhapus lewat ON DELETE CASCADE)
const hapusProduk = (req, res) => {
    const id = req.params.id;
    db.query('SELECT gambar FROM tb_sepatu WHERE id = ?', [id], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Gagal menghapus produk' });
        if (rows.length === 0) return res.status(404).json({ error: 'Produk tidak ditemukan' });

        db.query('DELETE FROM tb_sepatu WHERE id = ?', [id], (err2) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ error: 'Gagal menghapus produk' });
            }
            hapusFile(rows[0].gambar);
            res.status(200).json({ message: 'Produk ditarik dari katalog!' });
        });
    });
};

module.exports = { getSemuaProduk, tambahProduk, editProduk, hapusProduk };
