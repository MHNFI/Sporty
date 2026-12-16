// Helper bersama: alamat API + header token + fetch yang aman.
// Dimuat SEBELUM auth.js / admin.js
(function () {
    // Jika halaman dibuka lewat server Express (http://localhost:3000) pakai alamat relatif.
    // Jika dibuka dari Live Server / file langsung, arahkan ke backend di port 3000.
    const sameOrigin = location.protocol.startsWith('http') && location.port === '3000';
    window.API_BASE = sameOrigin ? '/api' : 'http://localhost:3000/api';

    window.getToken = () => localStorage.getItem('token');
    window.getRole = () => localStorage.getItem('roleAkses');

    window.authHeaders = (extra = {}) => {
        const t = getToken();
        return t ? { ...extra, Authorization: 'Bearer ' + t } : extra;
    };

    window.hapusSesi = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('roleAkses');
        localStorage.removeItem('username');
    };

    // Escape teks dari database sebelum masuk innerHTML (cegah XSS & tanda kutip yang merusak onclick)
    window.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    // fetch ke API; jika token kedaluwarsa (401) otomatis kembali ke halaman login
    window.apiFetch = async (path, options = {}) => {
        const res = await fetch(API_BASE + path, options);
        let body = {};
        try { body = await res.json(); } catch (e) { /* respons bukan JSON */ }
        if (res.status === 401 && getToken()) {
            hapusSesi();
            alert(body.message || 'Sesi berakhir, silakan login ulang.');
            location.href = '../../login.html';
            throw new Error('Sesi berakhir');
        }
        return { ok: res.ok, status: res.status, body };
    };
})();
