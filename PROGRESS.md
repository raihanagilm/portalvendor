# PROGRESS.md : PortalVendor

## Current State
- Branch aktif: `feat/phase1-control-plane`
- Status: **Tahap 1 (`portalvendor` Control Plane)** terhubung ke **MySQL Laragon (`127.0.0.1:3306`, database `portalvendor`)** dengan tampilan **Light Mode tanpa sidebar** (halaman utama grid kartu berbingkai gaya `portal.edteknoinovasi.com` di atas dot-grid, halaman Detail bergaya `D:\UI_Panduan\UI3\mosaic-lite`, serta formulir Tambah/Edit ISP 3-langkah *in-page wizard* tanpa modal popup) sesuai `ADR-006`.
- Skema DDL MySQL tersedia di [001_init_schema.sql](database/migrations/001_init_schema.sql) dan diinisialisasi otomatis oleh `ensure_mysql_database_exists()` + `run_seeders()`.

## Agreed Concepts (`Contract Version: v1.3`)
- **3-Repo Split & Master Contract:** `portalnoc` (Admin NOC), `portalpelanggan` (Customer Portal MyTekno), `portalvendor` (Vendor Directory & License Control Plane). Acuan bersama disimpan identik di [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md).
- **Isolasi Port & Database:** `portalvendor` berjalan pada Backend **`:9000`**, Frontend Vite **`:5175`**, Database MySQL **`portalvendor`** (terpisah dari `portalnoc` `:7890/:7891` dan `portalpelanggan` `:8001/:7891`).
- **Peran UI `portalvendor`:** Wajib login Super Admin Vendor di depan; tampilan **Light Mode tanpa sidebar (Grid Kartu berbingkai di depan -> Halaman Detail Mosaic Lite -> Wizard 3-langkah in-page tanpa popup)** menampilkan daftar semua web ISP (`Buka NOC`, `Buka Portal`), **Catatan Maintenance (`Repo Git`, `Branch`, `Host VPS`, `SSH User/Port`, `Folder VPS` + tombol `Salin SSH` tanpa password)**, serta pengontrol **Status Langganan (`ACTIVE`/`TRIAL`/`SUSPENDED`)** via *Signed License Policy* `Ed25519` (tanpa toggle fitur dan tanpa Tema Warna).
- **Pemindahan Sakelar 16 Fitur (`ADR-006`) & Tema Warna (`ADR-007`):** Pengaturan ON/OFF 8 fitur per aplikasi beserta **Tema Warna** ditempatkan di **gerbang/route login terpisah khusus Super Admin Vendor** di dalam masing-masing website `portalnoc` (`/vendor-admin`) dan `portalpelanggan` (`/portal/vendor-admin`) pada Tahap 2.
- **Privilege Separation:**
  - Vendor (`portalvendor` + gerbang Vendor internal tiap web): Kontrol status langganan `ACTIVE/SUSPENDED` dari `portalvendor`, serta sakelar fitur ON/OFF dan Tema Warna dari gerbang Vendor internal tiap web ISP.
  - Admin ISP (`portalnoc`): Hanya boleh mengubah logo & nama brand lokal di modul `settings`.

## Next Steps
- [x] Sinkronkan kontrak & rencana pembahasan `.md` di `portalvendor`, `portalnoc`, dan `portalpelanggan` (`ECOSYSTEM_SYNC.md` v1.3).
- [x] **Tahap 1 (`portalvendor`):** Bangun skema DB `portalvendor` + seeder `PT Tekno Indo Jaya` (`https://portal.teknoindo.net/` & `/portal/`).
- [x] **Tahap 1 (`portalvendor`):** Bangun Backend FastAPI (`:9000`) termasuk auth vendor, CRUD tenant + `deployment_tenant`, dan penerbit `Ed25519` signed policy untuk sinkronisasi status `ACTIVE/SUSPENDED`.
- [x] **Tahap 1 (`portalvendor`):** Bangun & rapikan UI Frontend Light Mode **Gabungan 1B** (`:5175`) tanpa 16 toggle sub-fitur, tanpa Tema Warna, dan tanpa teks di dalam pill/kotak/card berwarna.
- [ ] Commit & merge `feat/phase1-control-plane` ke `main` sesuai izin user.
- [ ] **Tahap 2 (`portalnoc` & `portalpelanggan`):** Tambahkan **gerbang/route login khusus Super Admin Vendor** (`/vendor-admin` dan `/portal/vendor-admin`, terkunci kredensial Vendor `.env`) untuk mengatur ON/OFF 8 fitur per aplikasi **dan Tema Warna**, pasang `FeatureGuard` + sync status `ACTIVE/SUSPENDED` dari `portalvendor` (`Ed25519`), serta fitur *Upload Logo Lokal* untuk Admin ISP.
- [ ] **Tahap 3 (E2E):** Uji alur lengkap 3 repo (suspend jarak jauh dari `portalvendor` `:5175` + toggle ON/OFF 8 fitur dan Tema Warna di gerbang Vendor `portalnoc` `:7890` & `portalpelanggan` `:8001`) tanpa menyentuh server live `portal.teknoindo.net`.
