# PROGRESS.md — PortalVendor

## Current State
- Branch aktif: `feat/phase1-control-plane`
- Status: **Tahap 1 (`portalvendor` Control Plane)** selesai dibangun dan terverifikasi 3 lapis (`oxlint` 0 error/0 warning, `vite build` 686ms, `pytest` 4 passed, dan smoke test `uvicorn` port `9000` sukses dengan seeder `PT Tekno Indo Jaya`).
- Catatan environment lokal: MySQL `127.0.0.1:33070` sedang offline saat pengujian; skema DDL MySQL tersedia di [001_init_schema.sql](database/migrations/001_init_schema.sql) dan suite test terverifikasi menggunakan SQLite terisolasi.

## Agreed Concepts
- **3-Repo Split & Master Contract:** `portalnoc` (Admin NOC), `portalpelanggan` (Customer Portal MyTekno), `portalvendor` (Vendor Control Plane). Acuan bersama disimpan identik di [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md).
- **Isolasi Port & Database:** `portalvendor` berjalan pada Backend **`:9000`**, Frontend Vite **`:5175`**, Database MySQL **`portalvendor`** (terpisah dari `portalnoc` `:7890/:7891` dan `portalpelanggan` `:8001/:7891`).
- **Akses, Visual & Metadata Maintenance:** Wajib login Super Admin Vendor di depan; tampilan **Light Mode bersih** (`slate-200`, standar `antislop` diterapkan selama pengerjaan); 1 kartu per ISP dengan tautan cepat NOC/Portal, **Catatan Maintenance (`Repo Git`, `Branch`, `Host VPS`, `SSH User/Port`, `Folder VPS` tanpa password SSH)**, dan tombol **Kelola Fitur**.
- **Control Plane vs Data Plane & Keamanan:** Penandatanganan *Signed Policy* memakai **Ed25519**; penamaan tabel DB memakai Bahasa Indonesia (`pengguna_vendor`, `tenant_isp`, `deployment_tenant`, `fitur_tenant`, `kebijakan_tenant`, `log_audit_kebijakan`) dengan PK terstruktur.
- **Privilege Separation:**
  - Vendor (`portalvendor`): Kontrol fitur ON/OFF (via signed policy), status langganan, dan warna/tema.
  - Admin ISP (`portalnoc`): Hanya boleh mengubah logo & nama brand lokal.

## Next Steps
- [x] Sinkronkan kontrak & rencana pembahasan `.md` di `portalvendor`, `portalnoc`, dan `portalpelanggan` (`ECOSYSTEM_SYNC.md`).
- [x] **Tahap 1 (`portalvendor`):** Bangun skema DB `portalvendor` + seeder `PT Tekno Indo Jaya` (`https://portal.teknoindo.net/` & `/portal/`).
- [x] **Tahap 1 (`portalvendor`):** Bangun Backend FastAPI (`:9000`) termasuk auth vendor, CRUD tenant + `deployment_tenant`, toggle fitur, dan penerbit `Ed25519` signed policy.
- [x] **Tahap 1 (`portalvendor`):** Bangun UI Frontend Light Mode bersih (`:5175`).
- [ ] Merge `feat/phase1-control-plane` ke `main`, sinkronkan `ECOSYSTEM_SYNC.md` ke `portalnoc` & `portalpelanggan`, dan verifikasi koneksi MySQL `:33070`.
- [ ] **Tahap 2 (`portalnoc` & `portalpelanggan`):** Refaktor fitur statik menjadi dinamis dengan `FeatureGuard` + *Policy Sync* + *Upload Logo Lokal* sesuai daftar tugas di `ECOSYSTEM_SYNC.md`.
- [ ] **Tahap 3 (E2E):** Uji alur lengkap 3 repo tanpa menyentuh server live `portal.teknoindo.net`.
