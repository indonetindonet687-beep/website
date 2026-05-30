/* =========================================================
   BRIx Shop — script.js
   Vanilla JS • LocalStorage • No backend
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   1. Storage helpers
--------------------------------------------------------- */
const DB = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};

const KEYS = {
  users: 'brix_users',
  session: 'brix_session',
  products: 'brix_products',
  categories: 'brix_categories',
  banners: 'brix_banners',
  theme: 'brix_theme',
  settings: 'brix_settings',
};

// Data per-user disimpan dengan suffix email agar tiap akun terpisah.
const userScope = (base) => {
  const s = getSession();
  return s ? `${base}_${s.email}` : base;
};

/* ---------------------------------------------------------
   2. Seed data (dijalankan sekali)
--------------------------------------------------------- */
const DEFAULT_CATEGORIES = [
  { id: 'apps', name: 'Apps Premium', icon: '📱' },
  { id: 'gaming', name: 'Gaming', icon: '🎮' },
  { id: 'topup', name: 'Top Up', icon: '💎' },
  { id: 'hosting', name: 'Digital Hosting', icon: '🌐' },
  { id: 'tools', name: 'Tools', icon: '🛠️' },
];

const DEFAULT_BANNERS = [
  { id: 1, title: 'Diskon Apps Premium 50%', text: 'ChatGPT Plus, Netflix, Spotify & lainnya harga termurah!', cls: 'slide-1' },
  { id: 2, title: 'Top Up Game Instan', text: 'Proses otomatis 24 jam, harga bersaing untuk semua game favoritmu.', cls: 'slide-2' },
  { id: 3, title: 'Member Baru? Bonus Saldo!', text: 'Daftar sekarang & nikmati promo eksklusif khusus pengguna BRIx Shop.', cls: 'slide-3' },
];

const DEFAULT_PRODUCTS = [
  { id: 1, name: 'ChatGPT Plus 1 Bulan', cat: 'apps', price: 280000, original: 350000, icon: '🤖', rating: 4.9, sold: 1820, desc: 'Akses GPT-4o, respon prioritas, dan fitur terbaru OpenAI. Garansi aktif penuh 30 hari.', featured: true, newest: true },
  { id: 2, name: 'Gemini Advanced 1 Bulan', cat: 'apps', price: 230000, original: 300000, icon: '✨', rating: 4.8, sold: 940, desc: 'Google Gemini Advanced dengan model terkuat + 2TB penyimpanan Google One.', featured: true, newest: true },
  { id: 3, name: 'CapCut Pro 1 Bulan', cat: 'apps', price: 45000, original: 79000, icon: '🎬', rating: 4.7, sold: 3210, desc: 'Semua efek, template premium, dan ekspor tanpa watermark untuk editing video.', featured: true },
  { id: 4, name: 'Alight Motion Premium', cat: 'apps', price: 35000, original: 60000, icon: '🎞️', rating: 4.6, sold: 2750, desc: 'Buka semua efek & preset premium Alight Motion tanpa watermark.', newest: true },
  { id: 5, name: 'Canva Pro 1 Tahun', cat: 'apps', price: 99000, original: 180000, icon: '🎨', rating: 4.9, sold: 5400, desc: 'Jutaan elemen premium, background remover, brand kit, dan tim hingga 5 orang.', featured: true },
  { id: 6, name: 'Spotify Premium 3 Bulan', cat: 'apps', price: 75000, original: 150000, icon: '🎵', rating: 4.8, sold: 6120, desc: 'Musik tanpa iklan, kualitas tinggi, dan download offline. Akun pribadi garansi.' },
  { id: 7, name: 'YouTube Premium 1 Bulan', cat: 'apps', price: 30000, original: 59000, icon: '▶️', rating: 4.7, sold: 4830, desc: 'Tanpa iklan, putar latar belakang, dan YouTube Music Premium.', newest: true },
  { id: 8, name: 'Netflix Premium 4K 1 Bulan', cat: 'apps', price: 65000, original: 186000, icon: '🍿', rating: 4.9, sold: 7300, desc: 'Kualitas Ultra HD 4K, sharing profil, garansi penuh selama masa aktif.', featured: true },
  { id: 9, name: 'Mobile Legends 86 Diamonds', cat: 'topup', price: 22000, original: 25000, icon: '💎', rating: 4.9, sold: 9800, desc: 'Top up diamond Mobile Legends instan, cukup masukkan User ID & Zone ID.', newest: true },
  { id: 10, name: 'Free Fire 100 Diamonds', cat: 'topup', price: 14000, original: 16000, icon: '🔥', rating: 4.8, sold: 8600, desc: 'Top up diamond Free Fire proses otomatis 24 jam.' },
  { id: 11, name: 'Steam Wallet Rp 120.000', cat: 'gaming', price: 118000, original: 125000, icon: '🎮', rating: 4.9, sold: 1240, desc: 'Saldo Steam Wallet region Indonesia, kode dikirim otomatis.', featured: true },
  { id: 12, name: 'Voucher Genshin Impact', cat: 'gaming', price: 16000, original: 18000, icon: '⚔️', rating: 4.7, sold: 2100, desc: 'Genesis Crystal Genshin Impact, top up cepat & aman.' },
  { id: 13, name: 'Hosting cPanel 1 Tahun', cat: 'hosting', price: 250000, original: 400000, icon: '🌐', rating: 4.6, sold: 320, desc: 'Hosting SSD NVMe, unlimited bandwidth, gratis SSL & domain .my.id.', newest: true },
  { id: 14, name: 'VPS Cloud 2GB RAM', cat: 'hosting', price: 120000, original: 150000, icon: '☁️', rating: 4.7, sold: 210, desc: 'VPS KVM 2GB RAM, 2 vCPU, 40GB SSD, full root access.' },
  { id: 15, name: 'Lisensi Windows 11 Pro', cat: 'tools', price: 85000, original: 150000, icon: '🪟', rating: 4.8, sold: 1560, desc: 'Lisensi retail Windows 11 Pro, aktivasi permanen & legal.', featured: true },
  { id: 16, name: 'Microsoft Office 365', cat: 'tools', price: 95000, original: 200000, icon: '📊', rating: 4.8, sold: 1390, desc: 'Office 365 + 1TB OneDrive, akun pribadi garansi 1 tahun.', newest: true },
];

// Pengaturan global situs yang bisa diubah dari Dashboard Admin.
const DEFAULT_SETTINGS = {
  brandName: 'BRIx Shop',
  logoText: 'B',            // huruf/emoji di kotak logo
  loaderText: 'BRIx Shop',  // teks di loading screen
  loaderIcon: '',           // emoji/gambar opsional di loading screen (kosong = spinner saja)
  loaderStyle: 'spinner',   // 'spinner' | 'dots' | 'pulse'
  footerText: 'Marketplace Produk Digital Premium',
  whatsapp: '6283196415816',
  defaultTheme: 'light',    // tema default untuk pengunjung baru
  primaryColor: '#03ac0e',  // warna utama (hijau)
};

function seedOnce() {
  if (!DB.get(KEYS.categories)) DB.set(KEYS.categories, DEFAULT_CATEGORIES);
  if (!DB.get(KEYS.banners)) DB.set(KEYS.banners, DEFAULT_BANNERS);
  if (!DB.get(KEYS.products)) DB.set(KEYS.products, DEFAULT_PRODUCTS);
  if (!DB.get(KEYS.settings)) DB.set(KEYS.settings, DEFAULT_SETTINGS);
  if (!DB.get(KEYS.users)) {
    // akun admin bawaan (login pakai username)
    DB.set(KEYS.users, [
      { name: 'Admin BRIx', username: 'brix128', email: 'brix128', password: 'brix2020', role: 'admin' },
    ]);
  }
}
seedOnce();

// Pastikan akun admin brix128 selalu ada & buang admin demo lama (admin@brix.com).
// Ini menangani browser yang sudah terlanjur menyimpan data versi lama.
function ensureAdmin() {
  const users = DB.get(KEYS.users, []);
  // buang admin demo lama
  const cleaned = users.filter((u) => u.email !== 'admin@brix.com');
  const admin = cleaned.find((u) => u.username === 'brix128' || u.email === 'brix128');
  if (admin) {
    admin.username = 'brix128';
    admin.email = 'brix128';
    admin.password = 'brix2020';
    admin.role = 'admin';
    if (!admin.name) admin.name = 'Admin BRIx';
  } else {
    cleaned.unshift({ name: 'Admin BRIx', username: 'brix128', email: 'brix128', password: 'brix2020', role: 'admin' });
  }
  DB.set(KEYS.users, cleaned);
}
ensureAdmin();

/* ---------------------------------------------------------
   3. Data accessors
--------------------------------------------------------- */
const getProducts = () => DB.get(KEYS.products, []);
const setProducts = (p) => DB.set(KEYS.products, p);
const getCategories = () => DB.get(KEYS.categories, []);
const setCategories = (c) => DB.set(KEYS.categories, c);
const getBanners = () => DB.get(KEYS.banners, []);
const setBanners = (b) => DB.set(KEYS.banners, b);
// gabungkan dengan default agar setting baru selalu ada walau data lama tersimpan.
const getSettings = () => ({ ...DEFAULT_SETTINGS, ...DB.get(KEYS.settings, {}) });
const setSettings = (s) => DB.set(KEYS.settings, s);
const getProduct = (id) => getProducts().find((p) => p.id === Number(id));
const catName = (id) => (getCategories().find((c) => c.id === id) || {}).name || id;

/* ---------------------------------------------------------
   4. Auth
--------------------------------------------------------- */
function getSession() {
  return DB.get(KEYS.session, null);
}

function registerUser({ name, email, password }) {
  const users = DB.get(KEYS.users, []);
  if (users.some((u) => u.email === email)) {
    return { ok: false, error: 'Email sudah terdaftar.' };
  }
  users.push({ name, email, password, role: 'user' });
  DB.set(KEYS.users, users);
  return { ok: true };
}

// Admin: buat user dengan role pilihan (user/admin).
function adminCreateUser({ name, email, password, role }) {
  const users = DB.get(KEYS.users, []);
  if (users.some((u) => u.email === email)) {
    return { ok: false, error: 'Email sudah terdaftar.' };
  }
  users.push({ name, email, password, role: role === 'admin' ? 'admin' : 'user' });
  DB.set(KEYS.users, users);
  return { ok: true };
}

// Admin: hapus user beserta data per-akunnya (saldo, transaksi, keranjang, dst).
function adminDeleteUser(email) {
  const users = DB.get(KEYS.users, []).filter((u) => u.email !== email);
  DB.set(KEYS.users, users);
  ['brix_balance', 'brix_txns', 'brix_cart', 'brix_wishlist', 'brix_history'].forEach((base) =>
    DB.remove(`${base}_${email}`)
  );
}

function loginUser(idOrEmail, password) {
  const users = DB.get(KEYS.users, []);
  const key = idOrEmail.toLowerCase();
  const found = users.find(
    (u) =>
      (u.email === idOrEmail ||
        (u.username && u.username.toLowerCase() === key)) &&
      u.password === password
  );
  if (!found) return { ok: false, error: 'Email/username atau password salah.' };
  DB.set(KEYS.session, { name: found.name, email: found.email, role: found.role });
  return { ok: true, user: found };
}

function logoutUser() {
  DB.remove(KEYS.session);
  location.href = 'login.html';
}

// Dipanggil di halaman yang butuh login. requireAdmin → khusus admin.
function requireAuth(requireAdmin = false) {
  const s = getSession();
  if (!s) {
    location.href = 'login.html';
    return null;
  }
  if (requireAdmin && s.role !== 'admin') {
    location.href = 'index.html';
    return null;
  }
  return s;
}

/* ---------------------------------------------------------
   5. Cart / Wishlist / Wallet / History (per user)
--------------------------------------------------------- */
const getCart = () => DB.get(userScope('brix_cart'), []);
const setCart = (c) => { DB.set(userScope('brix_cart'), c); updateBadges(); };

const getWishlist = () => DB.get(userScope('brix_wishlist'), []);
const setWishlist = (w) => { DB.set(userScope('brix_wishlist'), w); updateBadges(); };

const getBalance = () => DB.get(userScope('brix_balance'), 0);
const setBalance = (b) => DB.set(userScope('brix_balance'), b);

const getTxns = () => DB.get(userScope('brix_txns'), []);
const setTxns = (t) => DB.set(userScope('brix_txns'), t);

const getHistory = () => DB.get(userScope('brix_history'), []);
const setHistory = (h) => DB.set(userScope('brix_history'), h);

function addTxn(type, amount, label) {
  const txns = getTxns();
  txns.unshift({ id: nextId(txns), type, amount, label, date: nowStr() });
  setTxns(txns);
}

// Admin: tambah saldo ke akun user lain (berdasarkan email) + catat transaksinya.
function adminTopupUser(email, amount, label = 'Top up oleh admin') {
  const balanceKey = `brix_balance_${email}`;
  const txnKey = `brix_txns_${email}`;
  DB.set(balanceKey, DB.get(balanceKey, 0) + amount);
  const txns = DB.get(txnKey, []);
  txns.unshift({ id: nextId(txns), type: 'in', amount, label, date: nowStr() });
  DB.set(txnKey, txns);
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const ex = cart.find((i) => i.id === id);
  if (ex) ex.qty += qty;
  else cart.push({ id, qty });
  setCart(cart);
  toast(`Ditambahkan ke keranjang 🛒`);
}

function toggleWishlist(id) {
  const w = getWishlist();
  const idx = w.indexOf(id);
  if (idx >= 0) { w.splice(idx, 1); toast('Dihapus dari wishlist'); }
  else { w.push(id); toast('Ditambahkan ke wishlist 💚'); }
  setWishlist(w);
  return w.includes(id);
}

/* ---------------------------------------------------------
   6. Utilities
--------------------------------------------------------- */
const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const formatSold = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '').replace('.', ',') + ' rb' : String(n));

const discPercent = (price, original) =>
  original && original > price ? Math.round(((original - price) / original) * 100) : 0;

const starRating = (r) => {
  const full = Math.round(r);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
};

// icon bisa berupa emoji ATAU gambar (data URL hasil upload).
// Helper ini otomatis memilih tampilan yang sesuai.
const isImageIcon = (icon) => typeof icon === 'string' && icon.startsWith('data:image');

function iconMarkup(icon, alt = '') {
  if (isImageIcon(icon)) {
    return `<img src="${icon}" alt="${alt}" style="width:100%;height:100%;object-fit:cover" />`;
  }
  return `<span>${icon || '📦'}</span>`;
}

const nextId = (arr) => (arr.length ? Math.max(...arr.map((x) => x.id || 0)) + 1 : 1);

function nowStr() {
  // tanpa Date.now? di browser Date tersedia normal — aman dipakai di sini.
  const d = new Date();
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const qs = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------------------------------------------------------
   7. Theme
--------------------------------------------------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  DB.set(KEYS.theme, theme);
  const btn = qs('#theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const cur = DB.get(KEYS.theme, 'light');
  applyTheme(cur === 'light' ? 'dark' : 'light');
}

// Terapkan tema secepatnya untuk mencegah flicker.
// Pakai tema tersimpan user; kalau belum ada, pakai default dari settings.
applyTheme(DB.get(KEYS.theme, getSettings().defaultTheme));

/* ---------------------------------------------------------
   7b. Pengaturan global (loader, brand, footer, warna)
--------------------------------------------------------- */
function applySettings() {
  const s = getSettings();

  // Warna utama → override CSS variable.
  document.documentElement.style.setProperty('--green', s.primaryColor);

  // Loading screen: teks + ikon + gaya animasi.
  const loaderText = qs('.loader-logo');
  if (loaderText) loaderText.textContent = s.loaderText || s.brandName;

  const loaderScreen = qs('#loading-screen');
  if (loaderScreen) {
    const spinner = qs('.spinner', loaderScreen);
    // sisipkan ikon kustom (emoji / gambar) di atas spinner bila diisi
    let iconEl = qs('.loader-icon', loaderScreen);
    if (s.loaderIcon) {
      if (!iconEl) {
        iconEl = document.createElement('div');
        iconEl.className = 'loader-icon';
        loaderScreen.insertBefore(iconEl, loaderScreen.firstChild);
      }
      iconEl.innerHTML = isImageIcon(s.loaderIcon)
        ? `<img src="${s.loaderIcon}" alt="" style="width:80px;height:80px;object-fit:contain" />`
        : `<div style="font-size:3.4rem">${s.loaderIcon}</div>`;
    } else if (iconEl) {
      iconEl.remove();
    }
    // gaya animasi loader
    if (spinner) {
      spinner.style.display = s.loaderStyle === 'spinner' ? 'block' : 'none';
    }
    loaderText && loaderText.classList.toggle('animate-pulse', s.loaderStyle === 'pulse');
  }

  // Footer di semua halaman.
  qsa('.footer').forEach((f) => {
    f.innerHTML = `<p><strong>${s.brandName}</strong> — ${s.footerText}</p>
      <p>© 2026 ${s.brandName}. Dibuat dengan HTML, CSS & JavaScript.</p>`;
  });

  // Judul tab browser.
  if (document.title.includes('BRIx Shop')) {
    document.title = document.title.replace('BRIx Shop', s.brandName);
  }
}

/* ---------------------------------------------------------
   8. Toast notifications
--------------------------------------------------------- */
function toast(message, type = 'success') {
  let container = qs('#toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '⚠️', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type] || '✅'}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

/* ---------------------------------------------------------
   9. Loading screen
--------------------------------------------------------- */
function hideLoader() {
  const loader = qs('#loading-screen');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 500);
}
window.addEventListener('load', hideLoader);

/* ---------------------------------------------------------
   10. Navbar (shared) — render & wire
--------------------------------------------------------- */
function renderNavbar() {
  const mount = qs('#navbar');
  if (!mount) return;
  const cfg = getSettings();
  const s = getSession();
  const initial = s ? s.name.charAt(0).toUpperCase() : '?';
  const adminLink = s && s.role === 'admin' ? `<a href="admin.html">🛠️ Dashboard Admin</a>` : '';

  mount.innerHTML = `
    <nav class="navbar">
      <div class="navbar-inner">
        <a href="index.html" class="logo">${
          isImageIcon(cfg.logoText)
            ? `<span class="logo-badge" style="padding:2px 4px"><img src="${cfg.logoText}" alt="" style="height:24px;display:block" /></span>`
            : `<span class="logo-badge">${cfg.logoText}</span>`
        }<span>${cfg.brandName}</span></a>
        <form class="search-bar" id="nav-search">
          <input type="search" id="nav-search-input" placeholder="Cari produk digital..." />
          <button type="submit" aria-label="Cari">🔍</button>
        </form>
        <div class="nav-actions">
          <button class="theme-toggle" id="theme-toggle" title="Ganti tema">🌙</button>
          <a href="wishlist.html" class="nav-icon nav-hide-mobile" title="Wishlist">💚<span class="nav-badge" id="badge-wish" style="display:none">0</span></a>
          <a href="cart.html" class="nav-icon" title="Keranjang">🛒<span class="nav-badge" id="badge-cart" style="display:none">0</span></a>
          <div class="menu-wrap">
            <div class="nav-avatar" id="avatar-btn">${initial}</div>
            <div class="dropdown" id="user-dropdown">
              <a href="profile.html">👤 ${s ? s.name : 'Profil'}</a>
              <a href="wallet.html">💰 Dompet</a>
              <a href="wishlist.html">💚 Wishlist</a>
              <a href="profile.html#history">🧾 Riwayat</a>
              ${adminLink}
              <button id="logout-btn">🚪 Keluar</button>
            </div>
          </div>
        </div>
      </div>
    </nav>`;

  applyTheme(DB.get(KEYS.theme, 'light'));

  qs('#theme-toggle').addEventListener('click', toggleTheme);
  qs('#logout-btn').addEventListener('click', logoutUser);

  const avatar = qs('#avatar-btn');
  const dropdown = qs('#user-dropdown');
  avatar.addEventListener('click', (e) => { e.stopPropagation(); dropdown.classList.toggle('open'); });
  document.addEventListener('click', () => dropdown.classList.remove('open'));

  qs('#nav-search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = qs('#nav-search-input').value.trim();
    location.href = q ? `products.html?q=${encodeURIComponent(q)}` : 'products.html';
  });

  updateBadges();
}

function updateBadges() {
  const cartBadge = qs('#badge-cart');
  const wishBadge = qs('#badge-wish');
  if (cartBadge) {
    const count = getCart().reduce((s, i) => s + i.qty, 0);
    cartBadge.textContent = count;
    cartBadge.style.display = count ? 'inline-block' : 'none';
  }
  if (wishBadge) {
    const count = getWishlist().length;
    wishBadge.textContent = count;
    wishBadge.style.display = count ? 'inline-block' : 'none';
  }
}

/* ---------------------------------------------------------
   11. Product card component
--------------------------------------------------------- */
function productCardHTML(p) {
  const disc = discPercent(p.price, p.original);
  const wished = getWishlist().includes(p.id);
  return `
    <div class="product-card glass slide-up" data-id="${p.id}" onclick="location.href='product-detail.html?id=${p.id}'">
      <div class="product-thumb">
        ${disc ? `<span class="badge-disc">-${disc}%</span>` : ''}
        <button class="btn-wish" onclick="event.stopPropagation(); wishFromCard(this, ${p.id})">${wished ? '💚' : '🤍'}</button>
        ${iconMarkup(p.icon, p.name)}
      </div>
      <div class="product-info">
        <span class="product-cat">${catName(p.cat)}</span>
        <span class="product-name">${p.name}</span>
        <span class="product-price">${rupiah(p.price)}</span>
        ${disc ? `<span class="price-original">${rupiah(p.original)}</span>` : ''}
        <div class="product-meta">
          <span class="stars">★</span> ${p.rating}
          <span>•</span> ${formatSold(p.sold)} terjual
        </div>
      </div>
    </div>`;
}

function wishFromCard(btn, id) {
  const active = toggleWishlist(id);
  btn.textContent = active ? '💚' : '🤍';
}

function renderProductGrid(mountSel, list) {
  const mount = qs(mountSel);
  if (!mount) return;
  if (!list.length) {
    mount.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:30px">Tidak ada produk.</p>`;
    return;
  }
  mount.innerHTML = list.map(productCardHTML).join('');
}

// Skeleton sebelum data "dimuat" (simulasi loading).
function renderSkeletons(mountSel, n = 5) {
  const mount = qs(mountSel);
  if (!mount) return;
  mount.innerHTML = Array.from({ length: n }).map(() => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-thumb"></div>
      <div class="skeleton skeleton-line"></div>
      <div class="skeleton skeleton-line short"></div>
    </div>`).join('');
}

/* =========================================================
   PAGE INITIALIZERS
   ========================================================= */

/* ---------- HOME ---------- */
function initHome() {
  if (!requireAuth()) return;
  renderNavbar();
  renderCategories();
  initSlider();

  // skeleton dulu, lalu render setelah jeda singkat (kesan loading).
  ['#grid-featured', '#grid-newest', '#grid-best'].forEach((s) => renderSkeletons(s));
  setTimeout(() => {
    const products = getProducts();
    renderProductGrid('#grid-featured', products.filter((p) => p.featured));
    renderProductGrid('#grid-newest', products.filter((p) => p.newest));
    renderProductGrid('#grid-best', [...products].sort((a, b) => b.sold - a.sold).slice(0, 10));
  }, 600);
}

function renderCategories() {
  const mount = qs('#category-grid');
  if (!mount) return;
  mount.innerHTML = getCategories().map((c) => `
    <div class="category-card glass" onclick="location.href='products.html?cat=${c.id}'">
      <div class="cat-icon">${c.icon}</div>
      <span>${c.name}</span>
    </div>`).join('');
}

/* ---------- SLIDER ---------- */
let sliderIndex = 0;
let sliderTimer = null;

function initSlider() {
  const slides = qs('#slides');
  const dots = qs('#slider-dots');
  if (!slides) return;
  const banners = getBanners();
  slides.innerHTML = banners.map((b) => `
    <div class="slide ${b.cls}">
      <h2>${b.title}</h2>
      <p>${b.text}</p>
    </div>`).join('');
  dots.innerHTML = banners.map((_, i) => `<button data-i="${i}" class="${i === 0 ? 'active' : ''}"></button>`).join('');

  qsa('button', dots).forEach((d) => d.addEventListener('click', () => goSlide(Number(d.dataset.i))));
  qs('#slide-prev')?.addEventListener('click', () => goSlide(sliderIndex - 1));
  qs('#slide-next')?.addEventListener('click', () => goSlide(sliderIndex + 1));

  startSliderAuto();
}

function goSlide(i) {
  const slides = qs('#slides');
  const banners = getBanners();
  const total = banners.length;
  sliderIndex = (i + total) % total;
  slides.style.transform = `translateX(-${sliderIndex * 100}%)`;
  qsa('#slider-dots button').forEach((d, idx) => d.classList.toggle('active', idx === sliderIndex));
  startSliderAuto();
}

function startSliderAuto() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => goSlide(sliderIndex + 1), 4500);
}

/* ---------- PRODUCTS (catalog) ---------- */
function initProducts() {
  if (!requireAuth()) return;
  renderNavbar();

  const params = new URLSearchParams(location.search);
  let activeCat = params.get('cat') || 'all';
  let query = params.get('q') || '';
  let sort = 'pop';

  const chipRow = qs('#cat-chips');
  const cats = [{ id: 'all', name: 'Semua' }, ...getCategories()];
  chipRow.innerHTML = cats.map((c) => `<button class="chip ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">${c.name}</button>`).join('');

  const searchInput = qs('#prod-search');
  if (searchInput && query) searchInput.value = query;

  function apply() {
    let list = getProducts();
    if (activeCat !== 'all') list = list.filter((p) => p.cat === activeCat);
    if (query) list = list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else list = [...list].sort((a, b) => b.sold - a.sold);

    qs('#result-count').textContent = `${list.length} produk`;
    renderSkeletons('#grid-products', 8);
    setTimeout(() => renderProductGrid('#grid-products', list), 350);
  }

  chipRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    qsa('.chip', chipRow).forEach((c) => c.classList.toggle('active', c === btn));
    apply();
  });

  qs('#sort-select').addEventListener('change', (e) => { sort = e.target.value; apply(); });

  qs('#prod-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    query = searchInput.value.trim();
    apply();
  });

  apply();
}

/* ---------- PRODUCT DETAIL ---------- */
function initProductDetail() {
  if (!requireAuth()) return;
  renderNavbar();

  const id = Number(new URLSearchParams(location.search).get('id'));
  const p = getProduct(id);
  const mount = qs('#detail-mount');

  if (!p) {
    mount.innerHTML = `<div class="empty-state"><div class="emoji">🔍</div><h2>Produk tidak ditemukan</h2><a href="products.html" class="btn btn-primary">Lihat Semua Produk</a></div>`;
    return;
  }

  let qty = 1;
  const disc = discPercent(p.price, p.original);
  const wished = getWishlist().includes(p.id);

  mount.innerHTML = `
    <div class="detail-layout">
      <div class="detail-thumb glass fade-in">${iconMarkup(p.icon, p.name)}</div>
      <div class="detail-info slide-up">
        <span class="product-cat">${catName(p.cat)}</span>
        <h1>${p.name}</h1>
        <div class="detail-meta">
          <span class="stars">${starRating(p.rating)}</span> ${p.rating}
          <span>•</span> ${formatSold(p.sold)} terjual
        </div>
        <div class="detail-price-box glass">
          <span class="price-now">${rupiah(p.price)}</span>
          ${disc ? `&nbsp;<span class="badge-disc" style="position:static">-${disc}%</span> <span class="price-original">${rupiah(p.original)}</span>` : ''}
        </div>
        <div class="detail-section-title">Deskripsi</div>
        <p style="color:var(--muted)">${p.desc}</p>
        <div class="detail-section-title">Jumlah</div>
        <div class="qty-control">
          <button id="qty-minus">−</button>
          <span id="qty-val">1</span>
          <button id="qty-plus">+</button>
        </div>
        <div class="detail-actions">
          <button class="btn btn-ghost" id="btn-wish-detail">${wished ? '💚 Tersimpan' : '🤍 Wishlist'}</button>
          <button class="btn btn-outline" id="btn-add-cart">+ Keranjang</button>
          <button class="btn btn-primary" id="btn-buy">⚡ Beli Sekarang</button>
        </div>
      </div>
    </div>`;

  qs('#qty-minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); qs('#qty-val').textContent = qty; });
  qs('#qty-plus').addEventListener('click', () => { qty += 1; qs('#qty-val').textContent = qty; });
  qs('#btn-add-cart').addEventListener('click', () => addToCart(p.id, qty));
  qs('#btn-wish-detail').addEventListener('click', (e) => {
    const active = toggleWishlist(p.id);
    e.target.textContent = active ? '💚 Tersimpan' : '🤍 Wishlist';
  });
  qs('#btn-buy').addEventListener('click', () => { addToCart(p.id, qty); location.href = 'cart.html'; });
}

/* ---------- WISHLIST ---------- */
function initWishlist() {
  if (!requireAuth()) return;
  renderNavbar();
  const ids = getWishlist();
  const list = getProducts().filter((p) => ids.includes(p.id));
  const mount = qs('#wishlist-mount');
  if (!list.length) {
    mount.innerHTML = `<div class="empty-state"><div class="emoji">💚</div><h2>Wishlist kosong</h2><p>Simpan produk favoritmu di sini.</p><a href="products.html" class="btn btn-primary">Cari Produk</a></div>`;
    return;
  }
  mount.innerHTML = `<div class="product-grid">${list.map(productCardHTML).join('')}</div>`;
}

/* ---------- CART ---------- */
function initCart() {
  if (!requireAuth()) return;
  renderNavbar();
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const products = getProducts();
  const mount = qs('#cart-mount');

  const items = cart.map((c) => ({ ...products.find((p) => p.id === c.id), qty: c.qty })).filter((i) => i.id);

  if (!items.length) {
    mount.innerHTML = `<div class="empty-state"><div class="emoji">🛒</div><h2>Keranjang kosong</h2><p>Yuk belanja produk digital favoritmu.</p><a href="products.html" class="btn btn-primary">Mulai Belanja</a></div>`;
    return;
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  mount.innerHTML = `
    <div class="cart-layout">
      <div>
        ${items.map((i) => `
          <div class="cart-item glass">
            <div class="ci-thumb">${iconMarkup(i.icon, i.name)}</div>
            <div>
              <div style="font-weight:600">${i.name}</div>
              <div style="color:var(--muted);font-size:0.82rem">${rupiah(i.price)}</div>
            </div>
            <div class="qty-control">
              <button onclick="cartQty(${i.id}, ${i.qty - 1})">−</button>
              <span>${i.qty}</span>
              <button onclick="cartQty(${i.id}, ${i.qty + 1})">+</button>
            </div>
            <button class="btn-wish" title="Hapus" onclick="cartRemove(${i.id})">🗑️</button>
          </div>`).join('')}
      </div>
      <aside class="glass" style="padding:20px">
        <h3 style="margin-bottom:14px">Ringkasan</h3>
        <div class="summary-row"><span>Total item</span><span>${items.reduce((s, i) => s + i.qty, 0)}</span></div>
        <div class="summary-row"><span>Saldo kamu</span><span>${rupiah(getBalance())}</span></div>
        <div class="summary-row summary-total"><span>Total bayar</span><span>${rupiah(total)}</span></div>
        <button class="btn btn-primary btn-block" style="margin-top:14px" onclick="checkout(${total})">Bayar dengan Saldo</button>
        <a href="wallet.html" style="display:block;text-align:center;margin-top:10px;color:var(--green);font-size:0.84rem">Saldo kurang? Top up →</a>
      </aside>
    </div>`;
}

function cartQty(id, qty) {
  let cart = getCart();
  if (qty <= 0) cart = cart.filter((i) => i.id !== id);
  else cart = cart.map((i) => (i.id === id ? { ...i, qty } : i));
  setCart(cart);
  renderCart();
}

function cartRemove(id) {
  setCart(getCart().filter((i) => i.id !== id));
  renderCart();
  toast('Item dihapus');
}

function checkout(total) {
  const balance = getBalance();
  if (balance < total) {
    toast('Saldo tidak cukup. Silakan top up dulu.', 'error');
    return;
  }
  // potong saldo, catat transaksi & riwayat
  setBalance(balance - total);
  addTxn('out', total, 'Pembelian produk');

  const cart = getCart();
  const products = getProducts();
  const history = getHistory();
  cart.forEach((c) => {
    const p = products.find((x) => x.id === c.id);
    if (p) history.unshift({ id: nextId(history), name: p.name, icon: p.icon, price: p.price, qty: c.qty, date: nowStr() });
  });
  setHistory(history);

  setCart([]);
  toast('Pembayaran berhasil! 🎉');
  setTimeout(() => (location.href = 'profile.html#history'), 900);
}

/* ---------- WALLET ---------- */
function initWallet() {
  if (!requireAuth()) return;
  renderNavbar();
  renderWallet();

  qsa('.topup-amount').forEach((b) =>
    b.addEventListener('click', () => doTopup(Number(b.dataset.amount)))
  );
  qs('#topup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = Number(qs('#topup-input').value);
    if (!val || val < 10000) return toast('Minimal top up Rp 10.000', 'error');
    doTopup(val);
    qs('#topup-input').value = '';
  });

  const contactBtn = qs('#contact-admin-btn');
  if (contactBtn) contactBtn.addEventListener('click', () => contactAdmin());
}

// Buka chat WhatsApp admin untuk minta tambah saldo manual / bantuan.
function contactAdmin() {
  const s = getSession();
  const cfg = getSettings();
  const pesan =
    `Halo admin ${cfg.brandName} 👋%0A` +
    `Saya mau minta tambah saldo:%0A` +
    `Akun: ${s ? s.name : '-'} (${s ? s.email : '-'})%0A` +
    `Saldo saat ini: ${rupiah(getBalance())}%0A%0A` +
    `Mohon dibantu ya 🙏`;
  toast('Mengarahkan ke WhatsApp admin... 💬', 'info');
  window.open(`https://wa.me/${cfg.whatsapp}?text=${pesan}`, '_blank');
}

// Nomor WhatsApp admin untuk konfirmasi top up (format internasional tanpa +).
const ADMIN_WA = '6283196415816';

function doTopup(amount) {
  const s = getSession();
  const cfg = getSettings();
  const pesan =
    `Halo ${cfg.brandName} 👋%0A` +
    `Saya mau top up saldo:%0A` +
    `Nominal: ${rupiah(amount)}%0A` +
    `Akun: ${s ? s.name : '-'} (${s ? s.email : '-'})%0A%0A` +
    `Mohon info pembayarannya ya 🙏`;
  toast('Mengarahkan ke WhatsApp admin... 💬', 'info');
  window.open(`https://wa.me/${cfg.whatsapp}?text=${pesan}`, '_blank');
}

function renderWallet() {
  qs('#wallet-balance').textContent = rupiah(getBalance());

  const txns = getTxns();
  const history = getHistory();
  const totalSpent = history.reduce((s, h) => s + h.price * h.qty, 0);
  const totalIn = txns.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);

  qs('#stat-spent').textContent = rupiah(totalSpent);
  qs('#stat-orders').textContent = history.length;
  qs('#stat-topup').textContent = rupiah(totalIn);

  const list = qs('#txn-list');
  if (!txns.length) {
    list.innerHTML = `<p style="color:var(--muted);text-align:center;padding:20px">Belum ada transaksi.</p>`;
  } else {
    list.innerHTML = txns.map((t) => `
      <div class="txn-item glass">
        <div>
          <div style="font-weight:600">${t.label}</div>
          <div style="color:var(--muted);font-size:0.78rem">${t.date}</div>
        </div>
        <div class="${t.type === 'in' ? 'txn-in' : 'txn-out'}">${t.type === 'in' ? '+' : '−'} ${rupiah(t.amount)}</div>
      </div>`).join('');
  }
}

/* ---------- PROFILE ---------- */
function initProfile() {
  const s = requireAuth();
  if (!s) return;
  renderNavbar();

  qs('#profile-name').textContent = s.name;
  qs('#profile-email').textContent = s.email;
  qs('#profile-avatar').textContent = s.name.charAt(0).toUpperCase();
  qs('#profile-role').textContent = s.role === 'admin' ? 'Administrator' : 'Member';

  const history = getHistory();
  const totalSpent = history.reduce((sum, h) => sum + h.price * h.qty, 0);
  qs('#p-stat-orders').textContent = history.length;
  qs('#p-stat-spent').textContent = rupiah(totalSpent);
  qs('#p-stat-balance').textContent = rupiah(getBalance());

  const mount = qs('#history-list');
  if (!history.length) {
    mount.innerHTML = `<div class="empty-state"><div class="emoji">🧾</div><h2>Belum ada pembelian</h2><a href="products.html" class="btn btn-primary">Belanja Sekarang</a></div>`;
  } else {
    mount.innerHTML = history.map((h) => `
      <div class="cart-item glass">
        <div class="ci-thumb">${iconMarkup(h.icon, h.name)}</div>
        <div>
          <div style="font-weight:600">${h.name}</div>
          <div style="color:var(--muted);font-size:0.8rem">${h.date} • ${h.qty}x</div>
        </div>
        <div style="font-weight:700">${rupiah(h.price * h.qty)}</div>
        <span style="color:var(--green);font-weight:600;font-size:0.82rem">✓ Selesai</span>
      </div>`).join('');
  }

  if (location.hash === '#history') qs('#history-list').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- ADMIN ---------- */
function initAdmin() {
  if (!requireAuth(true)) return;
  renderNavbar();

  // Tabs
  qsa('.admin-tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      qsa('.admin-tab').forEach((t) => t.classList.remove('active'));
      qsa('.admin-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      qs('#panel-' + tab.dataset.tab).classList.add('active');
    })
  );

  renderAdminStats();
  renderAdminProducts();
  renderAdminCategories();
  renderAdminBanners();
  renderAdminWallets();
  setupProductForm();
  setupCategoryForm();
  setupBannerForm();
  setupWalletForm();
  setupSettingsForm();
}

function renderAdminStats() {
  const products = getProducts();
  const revenue = products.reduce((s, p) => s + p.price * p.sold, 0);
  const totalSold = products.reduce((s, p) => s + p.sold, 0);
  qs('#a-stat-products').textContent = products.length;
  qs('#a-stat-sold').textContent = formatSold(totalSold);
  qs('#a-stat-revenue').textContent = rupiah(revenue);
  qs('#a-stat-users').textContent = DB.get(KEYS.users, []).length;
}

function renderAdminProducts() {
  const body = qs('#admin-product-body');
  body.innerHTML = getProducts().map((p) => `
    <tr>
      <td><span style="display:inline-flex;align-items:center;gap:8px">${
        isImageIcon(p.icon)
          ? `<img src="${p.icon}" alt="" style="width:30px;height:30px;border-radius:6px;object-fit:cover" />`
          : `<span style="font-size:1.2rem">${p.icon || '📦'}</span>`
      }${p.name}</span></td>
      <td>${catName(p.cat)}</td>
      <td>${rupiah(p.price)}</td>
      <td>${formatSold(p.sold)}</td>
      <td class="tag-actions">
        <button class="btn btn-sm btn-ghost" onclick="editProduct(${p.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Hapus</button>
      </td>
    </tr>`).join('');
}

function categoryOptions(selected) {
  return getCategories().map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${c.name}</option>`).join('');
}

let editingProductId = null;

function setupProductForm() {
  qs('#prod-cat').innerHTML = categoryOptions();

  // Upload gambar → kompres ke data URL (max 400px, JPEG) lalu simpan di hidden input.
  qs('#prod-image-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('File harus berupa gambar', 'error');
    compressImage(file, 400, (dataUrl) => {
      qs('#prod-icon').value = dataUrl;
      showProdImagePreview(dataUrl);
    });
  });
  qs('#prod-image-clear').addEventListener('click', clearProdImage);

  qs('#admin-product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      name: qs('#prod-name').value.trim(),
      cat: qs('#prod-cat').value,
      price: Number(qs('#prod-price').value),
      original: Number(qs('#prod-original').value) || 0,
      icon: qs('#prod-icon').value || '📦',
      desc: qs('#prod-desc').value.trim(),
      rating: Number(qs('#prod-rating').value) || 4.5,
    };
    const products = getProducts();
    if (editingProductId) {
      const idx = products.findIndex((p) => p.id === editingProductId);
      products[idx] = { ...products[idx], ...data };
      toast('Produk diperbarui ✏️');
    } else {
      products.push({ id: nextId(products), sold: 0, featured: false, newest: true, ...data });
      toast('Produk ditambahkan ✅');
    }
    try {
      setProducts(products);
    } catch (err) {
      // LocalStorage penuh (gambar terlalu besar / terlalu banyak).
      return toast('Penyimpanan penuh. Coba gambar lebih kecil.', 'error');
    }
    resetProductForm();
    renderAdminProducts();
    renderAdminStats();
  });
  qs('#prod-reset').addEventListener('click', resetProductForm);
}

// Kompres gambar pakai canvas agar hemat ruang LocalStorage.
function compressImage(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > height && width > maxSize) {
        height = Math.round((height * maxSize) / width);
        width = maxSize;
      } else if (height > maxSize) {
        width = Math.round((width * maxSize) / height);
        height = maxSize;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function showProdImagePreview(dataUrl) {
  qs('#prod-image-thumb').src = dataUrl;
  qs('#prod-image-preview').style.display = 'block';
}

function clearProdImage() {
  qs('#prod-icon').value = '';
  qs('#prod-image-file').value = '';
  qs('#prod-image-preview').style.display = 'none';
}

function editProduct(id) {
  const p = getProduct(id);
  if (!p) return;
  editingProductId = id;
  qs('#prod-name').value = p.name;
  qs('#prod-cat').value = p.cat;
  qs('#prod-price').value = p.price;
  qs('#prod-original').value = p.original || '';
  qs('#prod-icon').value = p.icon || '';
  if (isImageIcon(p.icon)) showProdImagePreview(p.icon);
  else qs('#prod-image-preview').style.display = 'none';
  qs('#prod-desc').value = p.desc;
  qs('#prod-rating').value = p.rating;
  qs('#form-title').textContent = 'Edit Produk';
  qs('#prod-submit').textContent = 'Simpan Perubahan';
  qs('#admin-product-form').scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
  if (!confirm('Hapus produk ini?')) return;
  setProducts(getProducts().filter((p) => p.id !== id));
  renderAdminProducts();
  renderAdminStats();
  toast('Produk dihapus 🗑️');
}

function resetProductForm() {
  editingProductId = null;
  qs('#admin-product-form').reset();
  clearProdImage();
  qs('#form-title').textContent = 'Tambah Produk';
  qs('#prod-submit').textContent = 'Tambah Produk';
}

/* categories */
function renderAdminCategories() {
  const body = qs('#admin-cat-body');
  body.innerHTML = getCategories().map((c) => `
    <tr>
      <td style="font-size:1.3rem">${c.icon}</td>
      <td>${c.name}</td>
      <td><code>${c.id}</code></td>
      <td><button class="btn btn-sm btn-danger" onclick="deleteCategory('${c.id}')">Hapus</button></td>
    </tr>`).join('');
}

function setupCategoryForm() {
  qs('#admin-cat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = qs('#cat-name').value.trim();
    const icon = qs('#cat-icon').value.trim() || '📦';
    if (!name) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20);
    const cats = getCategories();
    if (cats.some((c) => c.id === id)) return toast('Kategori sudah ada', 'error');
    cats.push({ id, name, icon });
    setCategories(cats);
    qs('#admin-cat-form').reset();
    renderAdminCategories();
    qs('#prod-cat').innerHTML = categoryOptions();
    toast('Kategori ditambahkan ✅');
  });
}

function deleteCategory(id) {
  if (!confirm('Hapus kategori ini?')) return;
  setCategories(getCategories().filter((c) => c.id !== id));
  renderAdminCategories();
  qs('#prod-cat').innerHTML = categoryOptions();
  toast('Kategori dihapus');
}

/* banners */
function renderAdminBanners() {
  const body = qs('#admin-banner-body');
  body.innerHTML = getBanners().map((b) => `
    <tr>
      <td>${b.title}</td>
      <td style="color:var(--muted)">${b.text}</td>
      <td><button class="btn btn-sm btn-danger" onclick="deleteBanner(${b.id})">Hapus</button></td>
    </tr>`).join('');
}

function setupBannerForm() {
  qs('#admin-banner-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = qs('#banner-title').value.trim();
    const text = qs('#banner-text').value.trim();
    if (!title) return;
    const banners = getBanners();
    const classes = ['slide-1', 'slide-2', 'slide-3'];
    banners.push({ id: nextId(banners), title, text, cls: classes[banners.length % classes.length] });
    setBanners(banners);
    qs('#admin-banner-form').reset();
    renderAdminBanners();
    toast('Banner ditambahkan ✅');
  });
}

function deleteBanner(id) {
  if (!confirm('Hapus banner ini?')) return;
  setBanners(getBanners().filter((b) => b.id !== id));
  renderAdminBanners();
  toast('Banner dihapus');
}

/* wallets (admin isi saldo user) */
function renderAdminWallets() {
  const users = DB.get(KEYS.users, []);
  const me = getSession();
  const select = qs('#wallet-user');
  select.innerHTML = users
    .map((u) => `<option value="${u.email}">${u.name} (${u.email})</option>`)
    .join('');

  const body = qs('#admin-wallet-body');
  body.innerHTML = users.map((u) => {
    const isMe = me && u.email === me.email;
    const roleBadge = u.role === 'admin'
      ? `<span class="chip active" style="padding:3px 10px;font-size:0.72rem">Admin</span>`
      : `<span class="chip" style="padding:3px 10px;font-size:0.72rem">Member</span>`;
    return `
    <tr>
      <td>${u.name}${isMe ? ' <span style="color:var(--muted)">(kamu)</span>' : ''}</td>
      <td style="color:var(--muted)">${u.email}</td>
      <td>${roleBadge}</td>
      <td style="font-weight:700;color:var(--green)">${rupiah(DB.get(`brix_balance_${u.email}`, 0))}</td>
      <td>${
        isMe
          ? '<span style="color:var(--muted);font-size:0.8rem">—</span>'
          : `<button class="btn btn-sm btn-danger" onclick="adminRemoveUser('${u.email}')">Hapus</button>`
      }</td>
    </tr>`;
  }).join('');
}

// dipanggil dari tombol Hapus di tabel
function adminRemoveUser(email) {
  if (!confirm(`Hapus user ${email}? Semua data (saldo, riwayat) ikut terhapus.`)) return;
  adminDeleteUser(email);
  renderAdminWallets();
  renderAdminStats();
  toast('User dihapus 🗑️');
}

function setupWalletForm() {
  // form tambah user baru
  qs('#admin-adduser-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = qs('#newuser-name').value.trim();
    const email = qs('#newuser-email').value.trim();
    const password = qs('#newuser-password').value;
    const role = qs('#newuser-role').value;
    if (name.length < 3) return toast('Nama minimal 3 karakter', 'error');
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) return toast('Email tidak valid', 'error');
    if (password.length < 6) return toast('Password minimal 6 karakter', 'error');

    const res = adminCreateUser({ name, email, password, role });
    if (!res.ok) return toast(res.error, 'error');

    qs('#admin-adduser-form').reset();
    renderAdminWallets();
    renderAdminStats();
    toast(`User ${name} (${role}) berhasil dibuat ✅`);
  });

  // form tambah saldo
  qs('#admin-wallet-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = qs('#wallet-user').value;
    const amount = Number(qs('#wallet-amount').value);
    if (!email || !amount || amount < 1000) return toast('Nominal minimal Rp 1.000', 'error');
    adminTopupUser(email, amount);
    qs('#admin-wallet-form').reset();
    renderAdminWallets();
    toast(`Saldo ${rupiah(amount)} ditambahkan ke ${email} ✅`);
  });
}

/* settings (pengaturan global situs) */
// state sementara untuk gambar logo & ikon loading sebelum disimpan
let pendingLogoImg = null;   // null = belum diubah, '' = dihapus, dataURL = gambar baru
let pendingLoaderImg = null;

function setupSettingsForm() {
  loadSettingsIntoForm();

  // upload logo
  qs('#set-logo-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    compressImage(f, 200, (url) => { pendingLogoImg = url; showImg('#set-logo-preview', '#set-logo-thumb', url); });
  });
  qs('#set-logo-clear').addEventListener('click', () => {
    pendingLogoImg = '';
    qs('#set-logo-file').value = '';
    qs('#set-logo-preview').style.display = 'none';
  });

  // upload ikon loading
  qs('#set-loader-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    compressImage(f, 200, (url) => { pendingLoaderImg = url; showImg('#set-loader-preview', '#set-loader-thumb', url); });
  });
  qs('#set-loader-clear').addEventListener('click', () => {
    pendingLoaderImg = '';
    qs('#set-loader-file').value = '';
    qs('#set-loader-preview').style.display = 'none';
  });

  qs('#admin-settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettingsFromForm();
  });

  qs('#set-reset').addEventListener('click', () => {
    if (!confirm('Kembalikan semua pengaturan ke default?')) return;
    setSettings({ ...DEFAULT_SETTINGS });
    pendingLogoImg = null;
    pendingLoaderImg = null;
    loadSettingsIntoForm();
    applySettings();
    renderNavbar();
    toast('Pengaturan dikembalikan ke default ✅');
  });
}

function showImg(wrapSel, imgSel, url) {
  qs(imgSel).src = url;
  qs(wrapSel).style.display = 'block';
}

function loadSettingsIntoForm() {
  const s = getSettings();
  qs('#set-brand').value = s.brandName;
  qs('#set-loader-text').value = s.loaderText;
  qs('#set-loader-style').value = s.loaderStyle;
  qs('#set-color').value = s.primaryColor;
  qs('#set-theme').value = s.defaultTheme;
  qs('#set-wa').value = s.whatsapp;
  qs('#set-footer').value = s.footerText;

  // logo: gambar → preview, teks/emoji → input teks
  if (isImageIcon(s.logoText)) {
    qs('#set-logo-text').value = '';
    showImg('#set-logo-preview', '#set-logo-thumb', s.logoText);
  } else {
    qs('#set-logo-text').value = s.logoText;
    qs('#set-logo-preview').style.display = 'none';
  }

  // ikon loading
  if (isImageIcon(s.loaderIcon)) {
    qs('#set-loader-icon-text').value = '';
    showImg('#set-loader-preview', '#set-loader-thumb', s.loaderIcon);
  } else {
    qs('#set-loader-icon-text').value = s.loaderIcon;
    qs('#set-loader-preview').style.display = 'none';
  }
}

function saveSettingsFromForm() {
  const prev = getSettings();

  // logo: gambar baru > dihapus > teks input > nilai lama
  let logoText;
  if (pendingLogoImg) logoText = pendingLogoImg;
  else if (pendingLogoImg === '') logoText = qs('#set-logo-text').value.trim() || 'B';
  else logoText = qs('#set-logo-text').value.trim() || (isImageIcon(prev.logoText) ? prev.logoText : 'B');

  // ikon loading: sama polanya, tapi boleh kosong
  let loaderIcon;
  if (pendingLoaderImg) loaderIcon = pendingLoaderImg;
  else if (pendingLoaderImg === '') loaderIcon = qs('#set-loader-icon-text').value.trim();
  else loaderIcon = qs('#set-loader-icon-text').value.trim() || (isImageIcon(prev.loaderIcon) ? prev.loaderIcon : '');

  const next = {
    ...prev,
    brandName: qs('#set-brand').value.trim() || 'BRIx Shop',
    logoText,
    loaderText: qs('#set-loader-text').value.trim() || qs('#set-brand').value.trim() || 'BRIx Shop',
    loaderIcon,
    loaderStyle: qs('#set-loader-style').value,
    primaryColor: qs('#set-color').value,
    defaultTheme: qs('#set-theme').value,
    whatsapp: qs('#set-wa').value.replace(/[^0-9]/g, '') || prev.whatsapp,
    footerText: qs('#set-footer').value.trim() || prev.footerText,
  };

  try {
    setSettings(next);
  } catch (err) {
    return toast('Penyimpanan penuh. Coba gambar lebih kecil.', 'error');
  }
  pendingLogoImg = null;
  pendingLoaderImg = null;

  applySettings();
  renderNavbar();
  toast('Pengaturan disimpan! 🎉');
}

/* ---------- AUTH PAGES ---------- */
function initLogin() {
  // kalau sudah login, langsung ke home
  if (getSession()) { location.href = 'index.html'; return; }
  applyTheme(DB.get(KEYS.theme, 'light'));
  qs('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = qs('#login-email').value.trim();
    const password = qs('#login-password').value;
    const res = loginUser(email, password);
    if (res.ok) {
      toast('Login berhasil! 🎉');
      setTimeout(() => (location.href = 'index.html'), 600);
    } else {
      qs('#login-error').textContent = res.error;
    }
  });
}

function initRegister() {
  if (getSession()) { location.href = 'index.html'; return; }
  applyTheme(DB.get(KEYS.theme, 'light'));
  qs('#register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = qs('#reg-name').value.trim();
    const email = qs('#reg-email').value.trim();
    const password = qs('#reg-password').value;
    const confirm = qs('#reg-confirm').value;

    qsa('.err').forEach((el) => (el.textContent = ''));
    let valid = true;
    if (name.length < 3) { qs('#err-name').textContent = 'Nama minimal 3 karakter'; valid = false; }
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) { qs('#err-email').textContent = 'Email tidak valid'; valid = false; }
    if (password.length < 6) { qs('#err-password').textContent = 'Password minimal 6 karakter'; valid = false; }
    if (password !== confirm) { qs('#err-confirm').textContent = 'Konfirmasi password tidak cocok'; valid = false; }
    if (!valid) return;

    const res = registerUser({ name, email, password });
    if (!res.ok) { qs('#err-email').textContent = res.error; return; }

    // beri bonus saldo awal & langsung login
    loginUser(email, password);
    setBalance(50000);
    addTxn('in', 50000, 'Bonus pendaftaran');
    toast('Akun dibuat! Bonus saldo Rp 50.000 🎁');
    setTimeout(() => (location.href = 'index.html'), 900);
  });
}

/* ---------------------------------------------------------
   12. Router — jalankan init sesuai atribut body[data-page]
--------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  applySettings();
  const page = document.body.dataset.page;
  const routes = {
    home: initHome,
    products: initProducts,
    detail: initProductDetail,
    cart: initCart,
    wishlist: initWishlist,
    wallet: initWallet,
    profile: initProfile,
    admin: initAdmin,
    login: initLogin,
    register: initRegister,
  };
  (routes[page] || (() => {}))();
});
