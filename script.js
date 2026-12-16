document.addEventListener('DOMContentLoaded', () => {
    const Store = window.SportifyStore;

    /* --- STATE --- */
    let currentSlide = 0;
    let sliderTimer = null;
    let activeDetailProductId = null;
    let selectedDetailSize = 40;
    const filterState = {
        brands: new Set(),
        categories: new Set(),
        size: null
    };

    /* --- ELEMENTS --- */
    const themeToggle = document.getElementById('theme-toggle');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const backdrop = document.getElementById('drawer-backdrop');

    const filterSidebar = document.getElementById('filter-sidebar');
    const inlineFilterBtn = document.getElementById('inline-filter-btn');
    const closeFilterBtn = document.getElementById('close-filter');
    const resetFilterBtn = document.getElementById('reset-filter-btn');

    const cartDrawer = document.getElementById('cart-drawer');
    const cartToggleBtn = document.getElementById('cart-toggle');
    const closeCartBtn = document.getElementById('close-cart');
    const cartCountBadge = document.getElementById('cart-count');
    const drawerCartCount = document.getElementById('drawer-cart-count');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const checkoutBtn = document.getElementById('checkout-btn');

    const productGrid = document.getElementById('product-grid');
    const catalogCountLabel = document.getElementById('catalog-count-label');

    const detailModal = document.getElementById('product-detail-modal');
    const closeDetailModalBtn = document.getElementById('close-detail-modal');
    const detailAddCartBtn = document.getElementById('detail-add-cart-btn');
    const toastEl = document.getElementById('toast-notif');

    /* --- TOAST --- */
    let toastTimeout;
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    /* --- THEME --- */
    const savedTheme = localStorage.getItem(Store.KEYS.THEME) || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    themeToggle?.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(Store.KEYS.THEME, next);
        themeToggle.innerHTML = next === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    /* --- MOBILE MENU --- */
    menuToggle?.addEventListener('click', () => {
        navMenu?.classList.toggle('open');
    });

    /* --- DRAWERS --- */
    function closeAllDrawers() {
        filterSidebar?.classList.remove('open');
        cartDrawer?.classList.remove('open');
        backdrop?.classList.remove('active');
    }
    function openDrawer(drawerEl) {
        closeAllDrawers();
        drawerEl?.classList.add('open');
        backdrop?.classList.add('active');
    }

    inlineFilterBtn?.addEventListener('click', () => openDrawer(filterSidebar));
    closeFilterBtn?.addEventListener('click', closeAllDrawers);
    cartToggleBtn?.addEventListener('click', () => openDrawer(cartDrawer));
    closeCartBtn?.addEventListener('click', closeAllDrawers);
    backdrop?.addEventListener('click', closeAllDrawers);

    /* --- BANNER SLIDER (INFINITE SEAMLESS LOOP) --- */
    const heroSlider = document.getElementById('hero-slider');
    const sliderTrack = document.getElementById('slider-track');
    const originalSlides = sliderTrack ? Array.from(sliderTrack.children) : [];
    const dotsContainer = document.getElementById('slider-dots');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    let isTransitioning = false;

    if (originalSlides.length > 1) {
        const firstClone = originalSlides[0].cloneNode(true);
        const lastClone = originalSlides[originalSlides.length - 1].cloneNode(true);
        sliderTrack.appendChild(firstClone);
        sliderTrack.insertBefore(lastClone, originalSlides[0]);
        currentSlide = 1;
        sliderTrack.style.transition = 'none';
        sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    const totalSlides = sliderTrack ? sliderTrack.children.length : 0;

    function getRealIndex() {
        if (originalSlides.length <= 1) return 0;
        if (currentSlide === 0) return originalSlides.length - 1;
        if (currentSlide === totalSlides - 1) return 0;
        return currentSlide - 1;
    }

    function renderDots() {
        if (!dotsContainer) return;
        const realIdx = getRealIndex();
        dotsContainer.innerHTML = '';
        originalSlides.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'slider-dot' + (idx === realIdx ? ' active' : '');
            dot.setAttribute('aria-label', `Slide ${idx + 1}`);
            dot.addEventListener('click', () => {
                if (isTransitioning) return;
                goToSlide(originalSlides.length > 1 ? idx + 1 : idx);
                startSlider();
            });
            dotsContainer.appendChild(dot);
        });
    }

    function goToSlide(index) {
        if (!totalSlides || isTransitioning) return;
        isTransitioning = true;
        currentSlide = index;
        sliderTrack.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        renderDots();
    }

    sliderTrack?.addEventListener('transitionend', () => {
        isTransitioning = false;
        if (originalSlides.length <= 1) return;
        if (currentSlide === totalSlides - 1) {
            sliderTrack.style.transition = 'none';
            currentSlide = 1;
            sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        } else if (currentSlide === 0) {
            sliderTrack.style.transition = 'none';
            currentSlide = totalSlides - 2;
            sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        }
    });

    function startSlider() {
        stopSlider();
        sliderTimer = setInterval(() => goToSlide(currentSlide + 1), 4500);
    }

    function stopSlider() {
        if (sliderTimer) clearInterval(sliderTimer);
    }

    if (originalSlides.length) {
        renderDots();
        startSlider();
        prevBtn?.addEventListener('click', () => { goToSlide(currentSlide - 1); startSlider(); });
        nextBtn?.addEventListener('click', () => { goToSlide(currentSlide + 1); startSlider(); });
        heroSlider?.addEventListener('mouseenter', stopSlider);
        heroSlider?.addEventListener('mouseleave', startSlider);
    }

    /* --- FILTER LOGIC --- */
    document.querySelectorAll('#filter-sidebar input[name="brand"]').forEach(cb => {
        cb.addEventListener('change', () => {
            cb.checked ? filterState.brands.add(cb.value) : filterState.brands.delete(cb.value);
            renderProducts();
        });
    });

    document.querySelectorAll('#filter-sidebar input[name="category"]').forEach(cb => {
        cb.addEventListener('change', () => {
            cb.checked ? filterState.categories.add(cb.value) : filterState.categories.delete(cb.value);
            renderProducts();
        });
    });

    document.querySelectorAll('#filter-size-grid .size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const size = Number(btn.dataset.size);
            if (filterState.size === size) {
                filterState.size = null;
                btn.classList.remove('active');
            } else {
                document.querySelectorAll('#filter-size-grid .size-btn').forEach(b => b.classList.remove('active'));
                filterState.size = size;
                btn.classList.add('active');
            }
            renderProducts();
        });
    });

    resetFilterBtn?.addEventListener('click', () => {
        filterState.brands.clear();
        filterState.categories.clear();
        filterState.size = null;
        document.querySelectorAll('#filter-sidebar input[type="checkbox"]').forEach(cb => { cb.checked = false; });
        document.querySelectorAll('#filter-size-grid .size-btn').forEach(b => b.classList.remove('active'));
        renderProducts();
    });

    /* --- RENDER PRODUCTS --- */
    function getFilteredProducts() {
        return Store.getProducts().filter(p => {
            if (filterState.brands.size && !filterState.brands.has(p.brand)) return false;
            if (filterState.categories.size && !filterState.categories.has(p.category)) return false;
            if (filterState.size && Array.isArray(p.sizes) && !p.sizes.includes(filterState.size)) return false;
            return true;
        });
    }

    function renderProducts() {
        if (!productGrid) return;
        const products = getFilteredProducts();
        if (catalogCountLabel) {
            catalogCountLabel.textContent = `Menampilkan ${products.length} produk`;
        }

        if (!products.length) {
            productGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>Belum ada produk yang sesuai</h3>
                    <p>Coba reset filter atau tambahkan produk baru melalui Panel Admin.</p>
                </div>
            `;
            return;
        }

        productGrid.innerHTML = products.map(product => {
            const effectivePrice = Store.getEffectivePrice(product);
            const hasDiscount = Number(product.discountPercent) > 0;
            const imgSrc = Store.resolveImagePath(product.image, false);
            const outOfStock = Number(product.stock) <= 0;

            return `
                <article class="product-card" data-id="${product.id}">
                    <div class="product-image">
                        <img src="${imgSrc}" alt="${product.name}" loading="lazy">
                        ${hasDiscount ? `<span class="discount-badge">-${product.discountPercent}%</span>` : ''}
                        <button type="button" class="wishlist-btn" aria-label="Favorit"><i class="far fa-heart"></i></button>
                    </div>
                    <div class="product-info">
                        <div class="product-meta">
                            <span>${product.brand || 'SPORTIFY'}</span>
                            <span>Stok: ${product.stock}</span>
                        </div>
                        <h3>${product.name}</h3>
                        <p class="category">${product.category}</p>
                        <div class="price-row">
                            <span class="price">${Store.formatRupiah(effectivePrice)}</span>
                            ${hasDiscount ? `<span class="price-old">${Store.formatRupiah(product.price)}</span>` : ''}
                        </div>
                        <button type="button" class="btn btn-primary w-100 add-to-cart-btn" data-id="${product.id}" ${outOfStock ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i> ${outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
                        </button>
                    </div>
                </article>
            `;
        }).join('');

        // Bind card click -> detail modal, and button clicks
        productGrid.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.add-to-cart-btn') || e.target.closest('.wishlist-btn')) return;
                openDetailModal(card.dataset.id);
            });
        });

        productGrid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                if (Store.addToCart(id, 1, 40)) {
                    showToast('Produk ditambahkan ke keranjang');
                }
            });
        });

        productGrid.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                btn.classList.toggle('active');
                const icon = btn.querySelector('i');
                icon.classList.toggle('far');
                icon.classList.toggle('fas');
            });
        });
    }

    /* --- PRODUCT DETAIL MODAL --- */
    function openDetailModal(productId) {
        const product = Store.getProductById(productId);
        if (!product || !detailModal) return;
        activeDetailProductId = product.id;

        const effectivePrice = Store.getEffectivePrice(product);
        const hasDiscount = Number(product.discountPercent) > 0;
        const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : [39, 40, 41, 42, 43];
        selectedDetailSize = sizes[0];

        document.getElementById('detail-img').src = Store.resolveImagePath(product.image, false);
        document.getElementById('detail-brand').textContent = product.brand || 'SPORTIFY';
        document.getElementById('detail-name').textContent = product.name;
        document.getElementById('detail-category').textContent = product.category;
        document.getElementById('detail-price').textContent = Store.formatRupiah(effectivePrice);

        const oldPriceEl = document.getElementById('detail-price-old');
        const badgeEl = document.getElementById('detail-discount-badge');
        if (hasDiscount) {
            oldPriceEl.textContent = Store.formatRupiah(product.price);
            oldPriceEl.style.display = 'inline';
            badgeEl.textContent = `-${product.discountPercent}%`;
            badgeEl.style.display = 'inline-block';
        } else {
            oldPriceEl.style.display = 'none';
            badgeEl.style.display = 'none';
        }

        document.getElementById('detail-stock').textContent = product.stock > 0 ? `Tersedia (${product.stock} pasang)` : 'Stok Habis';
        document.getElementById('detail-desc').textContent = product.description || 'Sepatu lari berkualitas tinggi.';

        const sizesWrap = document.getElementById('detail-sizes');
        sizesWrap.innerHTML = sizes.map(s => `
            <button type="button" class="size-btn ${s === selectedDetailSize ? 'active' : ''}" data-size="${s}">${s}</button>
        `).join('');
        sizesWrap.querySelectorAll('.size-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedDetailSize = Number(btn.dataset.size);
                sizesWrap.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        detailAddCartBtn.disabled = Number(product.stock) <= 0;
        detailModal.classList.add('active');
        detailModal.setAttribute('aria-hidden', 'false');
    }

    function closeDetailModal() {
        detailModal?.classList.remove('active');
        detailModal?.setAttribute('aria-hidden', 'true');
        activeDetailProductId = null;
    }

    closeDetailModalBtn?.addEventListener('click', closeDetailModal);
    detailModal?.addEventListener('click', (e) => {
        if (e.target === detailModal) closeDetailModal();
    });

    detailAddCartBtn?.addEventListener('click', () => {
        if (!activeDetailProductId) return;
        if (Store.addToCart(activeDetailProductId, 1, selectedDetailSize)) {
            showToast('Produk ditambahkan ke keranjang');
            closeDetailModal();
            openDrawer(cartDrawer);
        }
    });

    /* --- RENDER CART --- */
    function renderCart() {
        const summary = Store.getCartSummary();
        if (cartCountBadge) cartCountBadge.textContent = summary.totalItems;
        if (drawerCartCount) drawerCartCount.textContent = summary.totalItems;
        if (cartSubtotalEl) cartSubtotalEl.textContent = Store.formatRupiah(summary.subtotal);

        if (!cartItemsContainer) return;
        if (!summary.items.length) {
            cartItemsContainer.innerHTML = `
                <div class="empty-state" style="border:none;">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Keranjang belanja Anda masih kosong.</p>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = summary.items.map(item => `
            <div class="cart-item">
                <img src="${Store.resolveImagePath(item.product.image, false)}" alt="${item.product.name}">
                <div class="cart-item-info">
                    <h4>${item.product.name}</h4>
                    <p class="cart-item-meta">Ukuran ${item.size} ${item.discountPercent > 0 ? `• Diskon ${item.discountPercent}%` : ''}</p>
                    <div class="cart-item-price">${Store.formatRupiah(item.unitPrice)} &times; ${item.quantity} = <strong>${Store.formatRupiah(item.lineTotal)}</strong></div>
                    <div class="cart-qty-controls">
                        <button type="button" class="qty-btn cart-dec" data-id="${item.productId}" data-size="${item.size}">-</button>
                        <span>${item.quantity}</span>
                        <button type="button" class="qty-btn cart-inc" data-id="${item.productId}" data-size="${item.size}">+</button>
                        <button type="button" class="cart-remove-btn" data-id="${item.productId}" data-size="${item.size}" aria-label="Hapus item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        cartItemsContainer.querySelectorAll('.cart-dec').forEach(btn => {
            btn.addEventListener('click', () => Store.updateCartQty(btn.dataset.id, btn.dataset.size, -1));
        });
        cartItemsContainer.querySelectorAll('.cart-inc').forEach(btn => {
            btn.addEventListener('click', () => Store.updateCartQty(btn.dataset.id, btn.dataset.size, 1));
        });
        cartItemsContainer.querySelectorAll('.cart-remove-btn').forEach(btn => {
            btn.addEventListener('click', () => Store.removeFromCart(btn.dataset.id, btn.dataset.size));
        });
    }

    checkoutBtn?.addEventListener('click', () => {
        const summary = Store.getCartSummary();
        if (!summary.items.length) {
            showToast('Keranjang masih kosong');
            return;
        }
        showToast(`Total belanja Anda: ${Store.formatRupiah(summary.subtotal)}`);
    });

    /* --- REAL-TIME SYNC --- */
    window.addEventListener('sportify:data-changed', (e) => {
        renderProducts();
        renderCart();
        if (activeDetailProductId && (!e.detail || e.detail.type === 'products')) {
            const updated = Store.getProductById(activeDetailProductId);
            if (updated) {
                openDetailModal(activeDetailProductId);
            } else {
                closeDetailModal();
            }
        }
    });

    /* --- INIT --- */
    renderProducts();
    renderCart();
});
