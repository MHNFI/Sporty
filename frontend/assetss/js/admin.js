// ======================================================
//  ADMIN SPORTIFY — terhubung ke backend (Express + MySQL)
//  Membutuhkan fetch.js (dimuat lebih dulu di HTML)
// ======================================================

// --- PROTEKSI HALAMAN & LOGOUT ---
document.addEventListener("DOMContentLoaded", () => {
    if (getRole() !== "admin" || !getToken()) {
        alert("Akses ditolak! Silakan login sebagai Admin.");
        window.location.href = "../../login.html";
        return;
    }

    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) {
        btnLogout.addEventListener("click", (e) => {
            e.preventDefault();
            hapusSesi();
            window.location.href = "../../login.html";
        });
    }

    const nama = localStorage.getItem("username");
    const profil = document.querySelector(".admin-profile");
    if (profil && nama) profil.innerHTML = `<i class="fas fa-user-circle"></i> Halo, ${esc(nama)}!`;

    if (document.getElementById("tabel-produk")) initProduk();
    if (document.getElementById("tabel-diskon")) initDiskon();
});

const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");
const pesan = (body) => body.message || body.error || "Terjadi kesalahan";

// ======================================================
//  CRUD PRODUK KATALOG  (kelola_produk.html)
// ======================================================
function initProduk() {
    const tabel = document.getElementById("tabel-produk");
    const modal = document.getElementById("modal-produk");
    const form = document.getElementById("form-produk");
    let daftar = [];

    async function muatProduk() {
        try {
            const { ok, body } = await apiFetch("/produk");
            if (!ok) throw new Error(pesan(body));
            daftar = body;

            if (!daftar.length) {
                tabel.innerHTML = `<tr><td colspan="5" style="text-align:center;">Belum ada data produk.</td></tr>`;
                return;
            }

            tabel.innerHTML = daftar.map((p, i) => `
                <tr>
                    <td>${i + 1}</td>
                    <td><strong>${esc(p.nama)}</strong></td>
                    <td>${p.stok} Pcs</td>
                    <td>${rupiah(p.harga)}</td>
                    <td>
                        <button class="btn btn-edit" data-aksi="edit" data-id="${p.id}"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-hapus" data-aksi="hapus" data-id="${p.id}"><i class="fas fa-trash"></i> Hapus</button>
                    </td>
                </tr>`).join("");
        } catch (err) {
            console.error("Gagal memuat data produk:", err);
            tabel.innerHTML = `<tr><td colspan="5" style="text-align:center;color:red;">Gagal mengambil data dari server.</td></tr>`;
        }
    }

    // Delegasi klik tombol Edit / Hapus (aman untuk nama berisi tanda kutip)
    tabel.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-aksi]");
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.dataset.aksi === "edit") {
            const p = daftar.find(x => String(x.id) === id);
            if (!p) return;
            document.getElementById("produk-id").value = p.id;
            document.getElementById("nama-produk").value = p.nama;
            document.getElementById("harga-produk").value = p.harga;
            document.getElementById("stok-produk").value = p.stok;
            document.getElementById("gambar-produk").value = "";
            document.getElementById("modal-title-produk").innerText = "Edit Produk";
            modal.classList.add("active");
        } else {
            if (!confirm("Yakin ingin menghapus produk ini dari katalog?")) return;
            try {
                const { body } = await apiFetch(`/produk/${id}`, { method: "DELETE", headers: authHeaders() });
                alert(pesan(body));
                muatProduk();
            } catch (err) { console.error(err); alert("Terjadi kesalahan saat menghapus produk!"); }
        }
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = document.getElementById("produk-id").value;
        const fileInput = document.getElementById("gambar-produk");

        const fd = new FormData();
        fd.append("nama", document.getElementById("nama-produk").value);
        fd.append("harga", document.getElementById("harga-produk").value);
        fd.append("stok", document.getElementById("stok-produk").value);
        if (fileInput.files.length > 0) fd.append("gambar", fileInput.files[0]);

        try {
            // Jangan set Content-Type manual: browser mengisi boundary multipart sendiri
            const { ok, body } = await apiFetch(id ? `/produk/${id}` : "/produk", {
                method: id ? "PUT" : "POST",
                headers: authHeaders(),
                body: fd
            });
            alert(pesan(body));
            if (ok) { modal.classList.remove("active"); muatProduk(); }
        } catch (err) { console.error(err); alert("Terjadi kesalahan saat menyimpan produk!"); }
    });

    document.getElementById("btn-tambah-produk").addEventListener("click", () => {
        form.reset();
        document.getElementById("produk-id").value = "";
        document.getElementById("modal-title-produk").innerText = "Tambah Produk Baru";
        modal.classList.add("active");
    });
    document.getElementById("btn-tutup-produk").addEventListener("click", () => modal.classList.remove("active"));

    muatProduk();
}

// ======================================================
//  CRUD DISKON  (kelola_diskon.html)
// ======================================================
function initDiskon() {
    const tabel = document.getElementById("tabel-diskon");
    const modal = document.getElementById("modal-diskon");
    const form = document.getElementById("form-diskon");
    const select = document.getElementById("select-produk-diskon");
    let daftar = [];

    async function muatDiskon() {
        try {
            const { ok, body } = await apiFetch("/diskon");
            if (!ok) throw new Error(pesan(body));
            daftar = body.data || [];

            if (!daftar.length) {
                tabel.innerHTML = `<tr><td colspan="6" style="text-align:center;">Belum ada promo diskon yang aktif.</td></tr>`;
                return;
            }

            tabel.innerHTML = daftar.map((d, i) => {
                const akhir = d.harga_asli - (d.harga_asli * d.persen_diskon / 100);
                return `
                <tr>
                    <td>${i + 1}</td>
                    <td><strong>${esc(d.nama_produk)}</strong></td>
                    <td>${rupiah(d.harga_asli)}</td>
                    <td><span style="background:#ffe4e6;color:#e11d48;padding:3px 8px;border-radius:4px;font-weight:bold;">${d.persen_diskon}%</span></td>
                    <td style="color:#0d9488;font-weight:bold;">${rupiah(akhir)}</td>
                    <td>
                        <button class="btn btn-edit" data-aksi="edit" data-id="${d.id}"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-hapus" data-aksi="hapus" data-id="${d.id}"><i class="fas fa-trash"></i> Cabut</button>
                    </td>
                </tr>`;
            }).join("");
        } catch (err) {
            console.error("Gagal memuat data diskon:", err);
            tabel.innerHTML = `<tr><td colspan="6" style="text-align:center;color:red;">Gagal mengambil data diskon dari server.</td></tr>`;
        }
    }

    async function muatDropdownProduk() {
        try {
            const { body } = await apiFetch("/produk");
            select.innerHTML = '<option value="">-- Pilih Produk --</option>' +
                body.map(p => `<option value="${p.id}">${esc(p.nama)} - ${rupiah(p.harga)}</option>`).join("");
        } catch (err) { console.error("Gagal memuat dropdown produk:", err); }
    }

    tabel.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-aksi]");
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.dataset.aksi === "edit") {
            const d = daftar.find(x => String(x.id) === id);
            if (!d) return;
            document.getElementById("diskon-id").value = d.id;
            select.value = d.produk_id;
            select.disabled = true;
            document.getElementById("persen-diskon").value = d.persen_diskon;
            document.getElementById("modal-title-diskon").innerText = "Edit Persentase Diskon";
            modal.classList.add("active");
        } else {
            if (!confirm("Yakin ingin mencabut promo diskon dari produk ini?")) return;
            try {
                const { body } = await apiFetch(`/diskon/${id}`, { method: "DELETE", headers: authHeaders() });
                alert(pesan(body));
                muatDiskon();
            } catch (err) { console.error(err); alert("Terjadi kesalahan saat mencabut promo diskon!"); }
        }
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = document.getElementById("diskon-id").value;
        const persen_diskon = parseInt(document.getElementById("persen-diskon").value, 10);
        const payload = id ? { persen_diskon } : { produk_id: select.value, persen_diskon };

        try {
            const { ok, body } = await apiFetch(id ? `/diskon/${id}` : "/diskon", {
                method: id ? "PUT" : "POST",
                headers: authHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify(payload)
            });
            alert(pesan(body));
            if (ok) {
                modal.classList.remove("active");
                select.disabled = false;
                muatDiskon();
            }
        } catch (err) { console.error(err); alert("Terjadi kesalahan saat menyimpan promo diskon!"); }
    });

    document.getElementById("btn-tambah-diskon").addEventListener("click", () => {
        form.reset();
        document.getElementById("diskon-id").value = "";
        select.disabled = false;
        document.getElementById("modal-title-diskon").innerText = "Pasang Diskon Produk";
        modal.classList.add("active");
    });
    document.getElementById("btn-tutup-diskon").addEventListener("click", () => {
        modal.classList.remove("active");
        select.disabled = false;
    });

    muatDiskon();
    muatDropdownProduk();
}
