const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');

const authController = require('../controllers/authController');
const produkController = require('../controllers/produkController');
const diskonController = require('../controllers/diskonController');
const pelangganController = require('../controllers/pelangganController');
const { verifikasiAdmin, verifikasiUser } = require('../middlewares/authMiddleware');

// --- KONFIGURASI MULTER (PENYIMPANAN FOTO LOKAL) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../../frontend/assetss/img')),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname).toLowerCase())
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // maks 2 MB
    fileFilter: (req, file, cb) => {
        if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(null, true);
        cb(new Error('File harus berupa gambar (jpg/png/webp/gif).'));
    }
});

// Auth
router.post('/login', authController.login);

// CRUD Produk Katalog
router.get('/produk', produkController.getSemuaProduk);                                                  // Publik
router.post('/produk', verifikasiAdmin, upload.single('gambar'), produkController.tambahProduk);         // Admin
router.put('/produk/:id', verifikasiAdmin, upload.single('gambar'), produkController.editProduk);        // Admin
router.delete('/produk/:id', verifikasiAdmin, produkController.hapusProduk);                             // Admin

// CRUD Diskon
router.get('/diskon', diskonController.getAllDiskon);                                                    // Publik
router.post('/diskon', verifikasiAdmin, diskonController.tambahDiskon);                                  // Admin
router.put('/diskon/:id', verifikasiAdmin, diskonController.editDiskon);                                 // Admin
router.delete('/diskon/:id', verifikasiAdmin, diskonController.hapusDiskon);                             // Admin

// Katalog pelanggan: hanya akun dengan role user yang dapat mengakses endpoint ini.
router.get('/pelanggan/produk', verifikasiUser, pelangganController.getKatalogProduk);
router.get('/pelanggan/diskon', verifikasiUser, pelangganController.getKatalogDiskon);

module.exports = router;
