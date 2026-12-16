const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const login = (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
        return res.status(400).json({ status: 'fail', message: 'Username dan password wajib diisi.' });
    }

    db.query('SELECT * FROM tb_user WHERE username = ?', [username], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ status: 'error', message: 'Gagal terhubung ke database' });
        }

        const user = results[0];
        const cocok = user && await bcrypt.compare(password, user.password);
        if (!cocok) {
            return res.status(401).json({ status: 'fail', message: 'Username atau password salah!' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES || '8h' }
        );

        res.status(200).json({
            status: 'success',
            message: `Login ${user.role} berhasil!`,
            token,
            data: { id: user.id, username: user.username, role: user.role }
        });
    });
};

module.exports = { login, loginAdmin: login };
