const jwt = require('jsonwebtoken');

// Verifikasi token JWT dari header "Authorization: Bearer <token>".
// Role diambil dari token yang ditandatangani server, bukan dari header yang bisa dipalsukan.
const verifikasiRole = (role, pesanAksesDitolak) => (req, res, next) => {
    const auth = req.headers['authorization'] || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;

    if (!token) {
        return res.status(401).json({ status: 'fail', message: 'Silakan login terlebih dahulu.' });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ status: 'fail', message: 'Sesi berakhir, silakan login ulang.' });
    }

    if (payload.role !== role) {
        return res.status(403).json({ status: 'fail', message: pesanAksesDitolak });
    }

    req.user = payload;
    next();
};

const verifikasiAdmin = verifikasiRole(
    'admin',
    'Akses ditolak! Hanya Admin yang boleh melakukan aksi ini.'
);
const verifikasiUser = verifikasiRole(
    'user',
    'Akses ditolak! Hanya pelanggan yang boleh mengakses bagian ini.'
);

module.exports = { verifikasiAdmin, verifikasiUser };
