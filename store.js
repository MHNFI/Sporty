/**
 * SPORTIFY Centralized Data Store & Real-Time Sync
 * Shared between index.html and frontend/admin/*.html
 */
(function (global) {
    'use strict';

    const KEYS = {
        PRODUCTS: 'sportify_products_v1',
        CART: 'sportify_cart_v1',
        THEME: 'sportify_theme_v1'
    };

    const SEED_PRODUCTS = [
        {
            id: 'prod-1',
            name: 'Haze Vision 1.0',
            brand: '910 Nineten',
            category: 'Daily Trainer',
            price: 549000,
            stock: 24,
            discountPercent: 15,
            description: 'Sepatu lari harian dengan bantalan responsif dan upper mesh breathable yang ringan untuk jarak 5K hingga half marathon.',
            image: 'assets/sepatu-1.jpg',
            sizes: [39, 40, 41, 42, 43],
            createdAt: Date.now() - 86400000 * 3
        },
        {
            id: 'prod-2',
            name: 'Enerpro Zenith',
            brand: 'Mills',
            category: 'Marathon / Race',
            price: 699000,
            stock: 15,
            discountPercent: 0,
            description: 'Dirancang untuk kecepatan dan efisiensi energi maksimal di hari perlombaan dengan midsole dual-density yang stabil.',
            image: 'assets/sepatu-2.jpg',
            sizes: [39, 40, 41, 42, 43],
            createdAt: Date.now() - 86400000 * 2
        },
        {
            id: 'prod-3',
            name: 'AeroStride Carbon',
            brand: 'Nike',
            category: 'Marathon / Race',
            price: 1299000,
            stock: 8,
            discountPercent: 20,
            description: 'Performa elit dengan pelat karbon penuh untuk dorongan eksplosif dan traksi optimal di lintasan aspal basah maupun kering.',
            image: 'frontend/assetss/img/sepatu-1.jpg',
            sizes: [40, 41, 42, 43],
            createdAt: Date.now() - 86400000
        },
        {
            id: 'prod-4',
            name: 'TerraGrip Trail X',
            brand: 'Adidas',
            category: 'Trail Running',
            price: 899000,
            stock: 12,
            discountPercent: 10,
            description: 'Outsole lug agresif dengan perlindungan ujung kaki yang tangguh untuk medan berbatu, tanah basah, dan tanjakan curam.',
            image: 'frontend/assetss/img/sepatu-2.jpg',
            sizes: [39, 40, 41, 42],
            createdAt: Date.now() - 43200000
        }
    ];

    function safeParse(raw, fallback) {
        try {
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function notifyChange(type) {
        global.dispatchEvent(new CustomEvent('sportify:data-changed', { detail: { type } }));
    }

    function ensureSeeded() {
        const existing = localStorage.getItem(KEYS.PRODUCTS);
        if (!existing) {
            localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
        }
    }

    function getProducts() {
        ensureSeeded();
        return safeParse(localStorage.getItem(KEYS.PRODUCTS), []);
    }

    function saveProducts(products) {
        localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
        notifyChange('products');
    }

    function getProductById(id) {
        return getProducts().find(p => String(p.id) === String(id)) || null;
    }

    function addProduct(data) {
        const products = getProducts();
        const newProduct = {
            id: 'prod-' + Date.now(),
            name: String(data.name || '').trim(),
            brand: String(data.brand || 'Sportify').trim(),
            category: String(data.category || 'Daily Trainer').trim(),
            price: Math.max(0, Number(data.price) || 0),
            stock: Math.max(0, Number(data.stock) || 0),
            discountPercent: Math.min(99, Math.max(0, Number(data.discountPercent) || 0)),
            description: String(data.description || 'Sepatu lari berkualitas tinggi dengan kenyamanan dan performa optimal.').trim(),
            image: data.image || 'assets/sepatu-1.jpg',
            sizes: Array.isArray(data.sizes) && data.sizes.length ? data.sizes : [39, 40, 41, 42, 43],
            createdAt: Date.now()
        };
        products.unshift(newProduct);
        saveProducts(products);
        return newProduct;
    }

    function updateProduct(id, updates) {
        const products = getProducts();
        const idx = products.findIndex(p => String(p.id) === String(id));
        if (idx === -1) return null;
        products[idx] = {
            ...products[idx],
            ...updates,
            price: updates.price !== undefined ? Math.max(0, Number(updates.price) || 0) : products[idx].price,
            stock: updates.stock !== undefined ? Math.max(0, Number(updates.stock) || 0) : products[idx].stock,
            discountPercent: updates.discountPercent !== undefined
                ? Math.min(99, Math.max(0, Number(updates.discountPercent) || 0))
                : products[idx].discountPercent
        };
        saveProducts(products);
        return products[idx];
    }

    function deleteProduct(id) {
        const products = getProducts().filter(p => String(p.id) !== String(id));
        saveProducts(products);
        // Also remove from cart if present
        const cart = getCart().filter(item => String(item.productId) !== String(id));
        saveCart(cart);
    }

    function setDiscount(productId, percent) {
        return updateProduct(productId, {
            discountPercent: Math.min(99, Math.max(0, Number(percent) || 0))
        });
    }

    function removeDiscount(productId) {
        return updateProduct(productId, { discountPercent: 0 });
    }

    function getEffectivePrice(product) {
        if (!product) return 0;
        const price = Number(product.price) || 0;
        const disc = Number(product.discountPercent) || 0;
        if (disc > 0 && disc < 100) {
            return Math.round(price * (1 - disc / 100));
        }
        return price;
    }

    /* --- CART --- */
    function getCart() {
        return safeParse(localStorage.getItem(KEYS.CART), []);
    }

    function saveCart(cart) {
        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        notifyChange('cart');
    }

    function addToCart(productId, quantity = 1, size = 40) {
        const product = getProductById(productId);
        if (!product || product.stock <= 0) return false;
        const cart = getCart();
        const existing = cart.find(item => String(item.productId) === String(productId) && Number(item.size) === Number(size));
        if (existing) {
            existing.quantity = Math.min(product.stock, existing.quantity + quantity);
        } else {
            cart.push({
                productId: String(productId),
                quantity: Math.min(product.stock, Math.max(1, quantity)),
                size: Number(size) || 40
            });
        }
        saveCart(cart);
        return true;
    }

    function updateCartQty(productId, size, delta) {
        const cart = getCart();
        const idx = cart.findIndex(item => String(item.productId) === String(productId) && Number(item.size) === Number(size));
        if (idx === -1) return;
        const product = getProductById(productId);
        const maxStock = product ? product.stock : 99;
        const nextQty = cart[idx].quantity + delta;
        if (nextQty <= 0) {
            cart.splice(idx, 1);
        } else {
            cart[idx].quantity = Math.min(maxStock, nextQty);
        }
        saveCart(cart);
    }

    function removeFromCart(productId, size) {
        const cart = getCart().filter(item => !(String(item.productId) === String(productId) && Number(item.size) === Number(size)));
        saveCart(cart);
    }

    function clearCart() {
        saveCart([]);
    }

    function getCartSummary() {
        const products = getProducts();
        const cart = getCart();
        const items = [];
        let totalItems = 0;
        let subtotal = 0;

        cart.forEach(entry => {
            const product = products.find(p => String(p.id) === String(entry.productId));
            if (!product) return;
            const unitPrice = getEffectivePrice(product);
            const lineTotal = unitPrice * entry.quantity;
            totalItems += entry.quantity;
            subtotal += lineTotal;
            items.push({
                ...entry,
                product,
                unitPrice,
                originalPrice: Number(product.price) || 0,
                discountPercent: Number(product.discountPercent) || 0,
                lineTotal
            });
        });

        return { items, totalItems, subtotal };
    }

    function formatRupiah(amount) {
        return 'Rp ' + (Number(amount) || 0).toLocaleString('id-ID');
    }

    function resolveImagePath(imgPath, isFromAdmin = false) {
        if (!imgPath) return isFromAdmin ? '../../assets/sepatu-1.jpg' : 'assets/sepatu-1.jpg';
        if (imgPath.startsWith('data:') || imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
            return imgPath;
        }
        if (isFromAdmin) {
            return imgPath.startsWith('../../') ? imgPath : '../../' + imgPath.replace(/^\/+/, '');
        }
        return imgPath.replace(/^\.\.\/\.\.\//, '');
    }

    const API_BASE = (global.location && global.location.port === '3000')
        ? '/api'
        : 'http://localhost:3000/api';

    function getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    async function syncFromBackend() {
        try {
            const [prodRes, discRes] = await Promise.all([
                fetch(`${API_BASE}/produk`),
                fetch(`${API_BASE}/diskon`)
            ]);
            if (!prodRes.ok) return false;
            const rawProducts = await prodRes.json();
            const rawDiscounts = discRes.ok ? await discRes.json() : [];

            const discountMap = new Map();
            if (Array.isArray(rawDiscounts)) {
                rawDiscounts.forEach(d => {
                    const pid = d.id_sepatu || d.sepatu_id || d.produk_id;
                    if (pid) discountMap.set(String(pid), Number(d.persen_diskon || d.diskon || 0));
                });
            }

            if (Array.isArray(rawProducts) && rawProducts.length > 0) {
                const mapped = rawProducts.map(p => ({
                    id: String(p.id),
                    name: p.nama || p.name || 'Produk',
                    brand: p.merek || p.brand || 'SPORTIFY',
                    category: p.kategori || p.category || 'Daily Trainer',
                    price: Number(p.harga || p.price) || 0,
                    stock: Number(p.stok || p.stock) || 0,
                    discountPercent: discountMap.get(String(p.id)) || Number(p.diskon) || 0,
                    description: p.deskripsi || p.description || 'Sepatu lari berkualitas tinggi.',
                    image: p.gambar ? (p.gambar.startsWith('http') || p.gambar.startsWith('frontend/') || p.gambar.startsWith('assets/') ? p.gambar : `frontend/assetss/img/${p.gambar}`) : 'assets/sepatu-1.jpg',
                    sizes: [39, 40, 41, 42, 43],
                    createdAt: Date.now()
                }));
                saveProducts(mapped);
                return true;
            }
        } catch (e) {
            // Backend tidak aktif; gunakan localStorage cache
        }
        return false;
    }

    // Cross-tab real-time sync
    global.addEventListener('storage', function (e) {
        if (e.key === KEYS.PRODUCTS) {
            notifyChange('products');
        } else if (e.key === KEYS.CART) {
            notifyChange('cart');
        }
    });

    ensureSeeded();
    syncFromBackend();

    global.SportifyStore = {
        KEYS,
        API_BASE,
        getAuthHeaders,
        syncFromBackend,
        getProducts,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,
        setDiscount,
        removeDiscount,
        getEffectivePrice,
        getCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        getCartSummary,
        formatRupiah,
        resolveImagePath
    };
})(window);
