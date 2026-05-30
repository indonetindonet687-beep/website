# 🛍️ BRIx Shop

Marketplace produk digital premium — **HTML5 + CSS3 + JavaScript Vanilla**, tanpa backend. Semua data tersimpan di **LocalStorage**.

## Cara Menjalankan

Karena memakai banyak file & navigasi antar-halaman, jalankan lewat server lokal (bukan `file://`):

```bash
cd brix-shop
python3 -m http.server 8080
```

Lalu buka **http://localhost:8080** → otomatis diarahkan ke halaman login.

> Alternatif: VS Code "Live Server", atau `npx serve`.

## Akun

- **Admin:** username `brix128` / password `brix2020` (akses Dashboard Admin)
- **User:** daftar sendiri di halaman Register — dapat **bonus saldo Rp 50.000**.

## Struktur File

| File | Isi |
|------|-----|
| `index.html` | Beranda: slider banner, kategori, produk unggulan/terbaru/terlaris |
| `login.html` / `register.html` | Autentikasi + validasi |
| `products.html` | Katalog: pencarian, filter kategori, urutkan |
| `product-detail.html` | Detail produk, rating, qty, beli/keranjang/wishlist |
| `cart.html` | Keranjang + checkout pakai saldo |
| `wallet.html` | Saldo, top up, riwayat transaksi, statistik |
| `profile.html` | Profil + riwayat pembelian + statistik |
| `wishlist.html` | Produk favorit |
| `admin.html` | CRUD produk, kelola kategori & banner, statistik |
| `style.css` | Tema (dark/light), glassmorphism, animasi |
| `script.js` | Semua logika aplikasi |

## Fitur

✅ Login/Register wajib • ✅ Slider otomatis • ✅ 5 kategori + 16 produk • ✅ Keranjang • ✅ Wishlist • ✅ Dompet & top up simulasi • ✅ Riwayat & statistik • ✅ Dashboard admin (CRUD) • ✅ Dark/Light mode • ✅ Loading screen, skeleton, toast • ✅ Responsive
