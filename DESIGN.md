# DESIGN.md : PortalVendor Design System (`UI3 Mosaic Lite` + Portal Edtekno Grid)

- **Mode:** `Operate` (Strictly Light Mode, tanpa sidebar kiri dan tanpa modal popup CRUD)
- **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 1`
- **Source UI Reference:** `D:\UI_Panduan\UI3\mosaic-lite\src\` (utilitas `.btn`/`.form-input`/`.form-select`, `Header.jsx`, `DropdownProfile.jsx`, dan pola kartu) dikombinasikan dengan tata letak portal berbingkai `portal.edteknoinovasi.com` (latar dot-grid `.bg-swiss-grid`, header berbingkai `.pv-frame-card`, grid kartu 4 kolom di halaman utama, dan footer status gelap).

## Alur Layar & Hierarki Halaman
1. **Halaman Utama (Direktori Web ISP):** Tanpa sidebar kiri; menampilkan header berbingkai `PT EDTEKNO INOVASI INDONESIA`, bilah filter status + pencarian, grid kartu 1 sampai 4 kolom (`.pv-frame-card` berlatar putih `#FFFFFF` dengan kode urut tanpa kotak warna, teks status unboxed `ACTIVE`/`TRIAL`/`SUSPENDED` + ikon SVG semantik, tautan cepat `NOC` & `PORTAL`, tombol `DETAIL ->`), serta footer status gelap `bg-slate-900`.
2. **Halaman Detail Tenant (Saat Klik `DETAIL`):** Membuka halaman detail terpusat bergaya kartu `UI3/mosaic-lite` berlatar `#FFFFFF` lengkap dengan tautan `Buka PortalNOC`/`PortalPelanggan`, tabel catatan server (`Repo`, `Folder`, `SSH` + `Salin SSH`), kontrol status langganan (`ACTIVE`/`TRIAL`/`SUSPENDED`), rotasi sync token, dan pratinjau JSON lisensi `Ed25519` (tanpa pengaturan Tema Warna maupun 16 toggle sub-fitur).
3. **Halaman Wizard Tambah / Edit ISP (In-Page 3-Step):** Formulir bertahap di dalam halaman (*3-Step Connected Stepper* berlatar putih `#FFFFFF` tanpa kotak nomor berwarna: Identitas & Web -> Server PortalNOC -> Server PortalPelanggan, lengkap dengan tombol salin host/SSH serta konfirmasi hapus inline) tanpa jendela modal popup.

## Utilitas & Aturan Antislop (Zero Colored Text Boxes)
- **Larangan Mutlak Teks Berlatar Warna / Pill / Card Berwarna:** Dilarang menempatkan teks non-tombol (status langganan, kode urut, branch, nomor langkah, maupun alert/status box) di dalam kotak, pill `rounded-full`, chip, atau latar warna/pastel (`bg-green-*`, `bg-yellow-*`, `bg-red-*`, `bg-sky-*`, `bg-gray-100`). Status wajib dirender sebagai tipografi bersih + ikon SVG (`text-emerald-700`, `text-amber-700`, `text-rose-700`) langsung di atas permukaan `#FFFFFF`.
- Mengadopsi token dan `.btn`, `.btn-sm`, `.btn-xs`, `.form-input`, `.form-select` dari `UI3/mosaic-lite` (khusus *Light Mode* tanpa varian `dark:` dan tanpa class pill badge demo).
- Minimal target sentuh `44px`, font input `16px` di layar ponsel (`text-base sm:text-sm`), tanpa emoji, tanpa *em dash*, dan tanpa titik dekoratif berdenyut.
