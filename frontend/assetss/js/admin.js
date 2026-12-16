document.addEventListener('DOMContentLoaded', () => {
    const Store = window.SportifyStore;
    if (!Store) return;

    const toastEl = document.getElementById('admin-toast');
    let toastTimer;

    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    /* --- 1. DASHBOARD STATS --- */
    function renderDashboardStats() {
        const totalProdukEl = document.getElementById('stat-total-produk');
        if (!totalProdukEl) return;

        const products = Store.getProducts();
        const cartSummary = Store.getCartSummary();
        const totalStok = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
        const totalDiskon = products.filter(p => Number(p.discountPercent) > 0).length;

        totalProdukEl.textContent = products.length;
        document.getElementById('stat-total-stok').textContent = totalStok;
        document.getElementById('stat-total-diskon').textContent = totalDiskon;
        document.getElementById('stat-total-cart').textContent = cartSummary.totalItems;
    }

    /* --- 2. KELOLA PRODUK --- */
    const tabelProduk = document.getElementById('tabel-produk');
    const modalProduk = document.getElementById('modal-produk');
    const formProduk = document.getElementById('form-produk');

    function renderTabelProduk() {
        if (!tabelProduk) return;
        const products = Store.getProducts();
        if (!products.length) {
            tabelProduk.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 28px; color: #64748b;">Belum ada produk. Klik "Tambah Produk" untuk memulai.</td></tr>';
            return;
        }

        tabelProduk.innerHTML = products.map((p, idx) => {
            const imgSrc = Store.resolveImagePath(p.image, true);
            const effective = Store.getEffectivePrice(p);
            const hasDisc = Number(p.discountPercent) > 0;
            return `
                <tr>
                    <td>${idx + 1}</td>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <img src="${imgSrc}" alt="${p.name}" class="table-thumb">
                            <div>
                                <strong>${p.name}</strong>
                                <div style="font-size:0.8rem; color:#64748b;">${p.brand || 'SPORTIFY'}</div>
                            </div>
                        </div>
                    </td>
                    <td>${p.category}</td>
                    <td><span class="badge badge-stock">${p.stock}</span></td>
                    <td>
                        <strong>${Store.formatRupiah(effective)}</strong>
                        ${hasDisc ? `<div style="font-size:0.78rem; color:#94a3b8; text-decoration:line-through;">${Store.formatRupiah(p.price)}</div>` : ''}
                    </td>
                    <td>${hasDisc ? `<span class="badge badge-discount">-${p.discountPercent}%</span>` : '-'}</td>
                    <td>
                        <button type="button" class="btn btn-edit btn-edit-produk" data-id="${p.id}" title="Edit"><i class="fas fa-edit"></i></button>
                        <button type="button" class="btn btn-hapus btn-hapus-produk" data-id="${p.id}" title="Hapus"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        }).join('');

        tabelProduk.querySelectorAll('.btn-edit-produk').forEach(btn => {
            btn.addEventListener('click', () => openEditProduk(btn.dataset.id));
        });
        tabelProduk.querySelectorAll('.btn-hapus-produk').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Hapus produk ini dari katalog?')) {
                    Store.deleteProduct(btn.dataset.id);
                    showToast('Produk berhasil dihapus');
                }
            });
        });
    }

    function openEditProduk(id) {
        const p = Store.getProductById(id);
        if (!p || !modalProduk) return;
        document.getElementById('modal-title-produk').textContent = 'Edit Produk';
        document.getElementById('produk-id').value = p.id;
        document.getElementById('nama-produk').value = p.name;
        document.getElementById('merek-produk').value = p.brand || '910 Nineten';
        document.getElementById('kategori-produk').value = p.category || 'Daily Trainer';
        document.getElementById('harga-produk').value = p.price;
        document.getElementById('stok-produk').value = p.stock;
        document.getElementById('diskon-produk').value = p.discountPercent || 0;
        document.getElementById('deskripsi-produk').value = p.description || '';
        document.getElementById('gambar-produk').value = '';
        modalProduk.classList.add('active');
    }

    document.getElementById('btn-tambah-produk')?.addEventListener('click', () => {
        formProduk?.reset();
        document.getElementById('produk-id').value = '';
        document.getElementById('diskon-produk').value = 0;
        document.getElementById('modal-title-produk').textContent = 'Tambah Produk Baru';
        modalProduk?.classList.add('active');
    });

    document.getElementById('btn-tutup-produk')?.addEventListener('click', () => {
        modalProduk?.classList.remove('active');
    });

    formProduk?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('produk-id').value;
        const fileInput = document.getElementById('gambar-produk');
        let imageData = null;

        if (fileInput.files && fileInput.files[0]) {
            imageData = await readFileAsDataURL(fileInput.files[0]);
        }

        const payload = {
            name: document.getElementById('nama-produk').value,
            brand: document.getElementById('merek-produk').value,
            category: document.getElementById('kategori-produk').value,
            price: Number(document.getElementById('harga-produk').value),
            stock: Number(document.getElementById('stok-produk').value),
            discountPercent: Number(document.getElementById('diskon-produk').value) || 0,
            description: document.getElementById('deskripsi-produk').value
        };

        if (imageData) {
            payload.image = imageData;
        }

        if (id) {
            Store.updateProduct(id, payload);
            showToast('Produk berhasil diperbarui');
        } else {
            Store.addProduct(payload);
            showToast('Produk baru berhasil ditambahkan');
        }

        modalProduk?.classList.remove('active');
    });

    /* --- 3. KELOLA DISKON --- */
    const tabelDiskon = document.getElementById('tabel-diskon');
    const modalDiskon = document.getElementById('modal-diskon');
    const formDiskon = document.getElementById('form-diskon');
    const selectProdukDiskon = document.getElementById('select-produk-diskon');

    function renderTabelDiskon() {
        if (!tabelDiskon) return;
        const discounted = Store.getProducts().filter(p => Number(p.discountPercent) > 0);
        if (!discounted.length) {
            tabelDiskon.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 28px; color: #64748b;">Belum ada produk yang sedang diskon.</td></tr>';
            return;
        }

        tabelDiskon.innerHTML = discounted.map((p, idx) => {
            const finalPrice = Store.getEffectivePrice(p);
            return `
                <tr>
                    <td>${idx + 1}</td>
                    <td><strong>${p.name}</strong></td>
                    <td style="text-decoration:line-through; color:#64748b;">${Store.formatRupiah(p.price)}</td>
                    <td><span class="badge badge-discount">-${p.discountPercent}%</span></td>
                    <td><strong style="color:#0D9488;">${Store.formatRupiah(finalPrice)}</strong></td>
                    <td>
                        <button type="button" class="btn btn-edit btn-edit-diskon" data-id="${p.id}" title="Ubah Diskon"><i class="fas fa-edit"></i></button>
                        <button type="button" class="btn btn-hapus btn-hapus-diskon" data-id="${p.id}" title="Hapus Diskon"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        }).join('');

        tabelDiskon.querySelectorAll('.btn-edit-diskon').forEach(btn => {
            btn.addEventListener('click', () => openModalDiskon(btn.dataset.id));
        });
        tabelDiskon.querySelectorAll('.btn-hapus-diskon').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.removeDiscount(btn.dataset.id);
                showToast('Diskon berhasil dihapus');
            });
        });
    }

    function openModalDiskon(preselectId = '') {
        if (!modalDiskon || !selectProdukDiskon) return;
        const products = Store.getProducts();
        selectProdukDiskon.innerHTML = products.map(p =>
            `<option value="${p.id}">${p.name} (${Store.formatRupiah(p.price)})</option>`
        ).join('');

        if (preselectId) {
            selectProdukDiskon.value = preselectId;
            const p = Store.getProductById(preselectId);
            document.getElementById('persen-diskon').value = p ? p.discountPercent || 10 : 10;
        } else {
            document.getElementById('persen-diskon').value = 10;
        }
        modalDiskon.classList.add('active');
    }

    document.getElementById('btn-tambah-diskon')?.addEventListener('click', () => openModalDiskon());
    document.getElementById('btn-tutup-diskon')?.addEventListener('click', () => modalDiskon?.classList.remove('active'));

    formDiskon?.addEventListener('submit', (e) => {
        e.preventDefault();
        const productId = selectProdukDiskon.value;
        const percent = Number(document.getElementById('persen-diskon').value);
        if (productId && percent > 0) {
            Store.setDiscount(productId, percent);
            showToast('Diskon berhasil disimpan');
            modalDiskon?.classList.remove('active');
        }
    });

    /* --- REAL-TIME SYNC --- */
    function refreshAll() {
        renderDashboardStats();
        renderTabelProduk();
        renderTabelDiskon();
    }

    window.addEventListener('sportify:data-changed', refreshAll);
    refreshAll();
});
