# ECOSYSTEM_SYNC.md : Kontrak Induk & Sinkronisasi Ekosistem 3-Repo

> **Master Source of Truth:** `portalvendor/ECOSYSTEM_SYNC.md` (`Contract Version: v1.3` | Diperbarui: `2026-11-27`)
>
> Berkas ini wajib dipertahankan **identik** di ketiga repositori berikut agar perubahan di satu tempat langsung terpantau di semua repo:
> 1. **`portalvendor`**: `d:\databaru\Magang\portalvendor\ECOSYSTEM_SYNC.md` (`https://github.com/raihanagilm/portalvendor`)
> 2. **`portalnoc`**: `d:\databaru\Magang\portalnoc\ECOSYSTEM_SYNC.md` (`https://github.com/raihanagilm/portalnoc`)
> 3. **`portalpelanggan`**: `d:\databaru\Magang\portalpelanggan\ECOSYSTEM_SYNC.md` (`https://github.com/raihanagilm/portalpelanggan`)

---

## 1. Aturan Sinkronisasi Lintas-Repo (Cross-Repo Doc Sync Protocol)

Karena `portalvendor`, `portalnoc`, dan `portalpelanggan` adalah tiga repositori Git terpisah, perubahan dokumentasi di satu repo tidak otomatis berubah di repo lain tanpa protokol disiplin:
1. **`portalvendor` adalah Master Contract:** Setiap perubahan arsitektur, pemetaan port, *feature keys*, payload *Signed Policy*, atau status milestone lintas-repo dimulai dari `portalvendor/ECOSYSTEM_SYNC.md`.
2. **Wajib Update Ketiga Repo:** Setiap developer atau AI Agent yang mengubah kontrak di salah satu repo wajib memperbarui `ECOSYSTEM_SYNC.md` dan `PROGRESS.md` di ketiga folder repositori pada sesi yang sama.
3. **Isolasi Web Produksi Live:** Web contoh yang sudah live (`https://portal.teknoindo.net/` dan `https://portal.teknoindo.net/portal/`) berjalan independen dan **tidak boleh disentuh langsung** saat pengembangan template/kontrol fitur di ketiga repositori ini.

---

## 2. Peta Repositori, Peran & Isolasi Blok Port

| Repositori | Peran dalam Ekosistem | Port Backend | Port Frontend Dev | Database (`.env`) | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`portalvendor`** | **Control Plane (Vendor Only)** | **`9000`** *(FastAPI)* | **`5175`** *(Vite React)* | `portalvendor` *(MySQL Laragon :3306)* | Direktori semua web ISP, catatan maintenance VPS/Repo/SSH, serta kontrol status `ACTIVE`/`TRIAL`/`SUSPENDED` & paket via `Ed25519`. |
| **`portalnoc`** | **Data Plane Admin NOC** | `7890` *(FastAPI)* | `7891` *(Vite React)* | `edteknoguard` *(MySQL :3306 / :33070)* | Aplikasi Admin NOC ISP, driver modem & VPN terisolasi, upload Logo/Nama lokal Admin ISP, + **Gerbang Terpisah Vendor Super Admin (`/vendor-admin`)** untuk ON/OFF 8 fitur NOC & Tema Warna. |
| **`portalpelanggan`** | **Data Plane Customer Portal** | `8001` *(FastAPI)* | `7891` *(Vite React)* | `edteknoguard` *(MySQL :3306 / :33070)* | Portal layanan mandiri pelanggan ISP + **Gerbang Terpisah Vendor Super Admin (`/portal/vendor-admin`)** untuk ON/OFF 8 fitur Portal Pelanggan & Tema Warna. |

---

## 3. Spesifikasi `portalvendor` (Tahap 1 : Grid Kartu Tanpa Sidebar + Detail Terpusat + Wizard 3-Langkah)

1. **Gerbang Akses:** Wajib **Login Super Admin Vendor** di paling depan sebelum melihat daftar semua web ISP, catatan maintenance server, dan status lisensi.
2. **Arah Visual UI:** **Light Mode Gabungan 1B** tanpa sidebar (kanvas dot-grid `#F8FAFC`, header & kartu berbingkai `portal.edteknoinovasi.com`, aksen `#026AA7`, halaman Detail terpusat bergaya `D:\UI_Panduan\UI3\mosaic-lite`, serta in-page wizard 3-langkah tanpa popup; **ZERO teks di dalam kotak/pill/card berwarna**).
3. **Tata Letak Pusat Kendali Semua Web ISP (Tanpa Sakelar 16 Sub-Fitur & Tanpa Tema Warna):**
   - **Kartu Grid Halaman Utama (`1 Kartu = 1 Tenant ISP`):** Kode urut polos (`01. ISP-001`), nama ISP, status `ACTIVE` / `TRIAL` / `SUSPENDED`, paket, tautan cepat web `PortalNOC` & `PortalPelanggan`, pratinjau SSH, serta tombol `[ NOC ]`, `[ PORTAL ]`, `[ DETAIL ]`.
   - **Halaman Detail Tenant:** Ringkasan web launcher penuh (`Buka PortalNOC`, `Buka PortalPelanggan`), deskripsi/PIC, **Catatan Maintenance & Deployment** per produk (`repo_url`, `branch_name`, `vps_host`, `ssh_user`, `ssh_port`, `vps_folder_path`, `catatan_maintenance`, dan tombol `Salin SSH` satu klik), serta kontrol **Status Langganan (`ACTIVE` / `TRIAL` / `SUSPENDED`)** + rotasi sync token yang menerbitkan *Signed License Policy* `Ed25519`.
   - **Batasan Keamanan Mutlak:** Password SSH dan *private key* SSH dilarang disimpan di database/UI `portalvendor`.
4. **Skema Database `portalvendor` (Bahasa Indonesia, 3NF, Structured Primary Key):**
   - `pengguna_vendor` (`id_pengguna` prefix `vndYYYYMMDDxxxx`)
   - `tenant_isp` (`id_tenant` prefix `ispYYYYMMDDxxxx`, tanpa kolom warna tema)
   - `deployment_tenant` (`id_deployment` prefix `depYYYYMMDDxxxx`, FK ke `tenant_isp`, per produk `portalnoc` / `portalpelanggan`)
   - `fitur_tenant` (`id_fitur` prefix `ftrYYYYMMDDxxxx`, disimpan sebagai baseline skema API kompatibel)
   - `kebijakan_tenant` (`id_kebijakan` prefix `polYYYYMMDDxxxx`, FK ke `tenant_isp`)
   - `log_audit_kebijakan` (`id_audit` prefix `audYYYYMMDDxxxx`, FK ke `tenant_isp` & `pengguna_vendor`)

---

## 4. Kontrak *Signed License Sync* (`Ed25519`) & Pembagian Kontrol Fitur + Tema Warna

### 4.1 Sinkronisasi Status & Lisensi dari `portalvendor`
- **Endpoint Control Plane:** `GET /api/v1/tenants/{tenant_id}/policy` (dilindungi `Authorization: Bearer <tenant_sync_token>`).
- **Kewenangan `portalvendor`:** Mengontrol **status langganan (`active` / `trial` / `suspended`)** dan status aktivasi produk (`products.portalnoc.enabled` & `products.portalpelanggan.enabled`) yang ditandatangani `Ed25519` (`key_id`, `expires_at` default 24 jam). Jika tenant di-`SUSPENDED` dari `portalvendor`, instance `portalnoc` dan `portalpelanggan` otomatis mengunci akses API (`HTTP 403`) dari jarak jauh. Pengaturan **Tema Warna (`primary_color`, `accent_color`)** tidak disimpan di `portalvendor` maupun di payload lisensi ini.

### 4.2 Pengaturan Sakelar Fitur ON/OFF & Tema Warna di Gerbang Khusus Vendor dalam `portalnoc` & `portalpelanggan`
Pengaturan 8 modul fitur per aplikasi maupun **Tema Warna (`Warna Primer` & `Warna Aksen`)** **tidak ditaruh di halaman `portalvendor`**, melainkan ditempatkan di **route/gerbang login terpisah khusus Super Admin Vendor** di dalam masing-masing website Data Plane (`/vendor-admin` di `portalnoc` dan `/portal/vendor-admin` di `portalpelanggan`, terkunci kredensial Vendor `.env`, terpisah total dari login Admin ISP dan Pelanggan agar klien tidak bisa mengubah hak akses fitur berbayar maupun tema Vendor sendiri):

#### Daftar Feature Keys di dalam `portalnoc` (Gerbang Vendor Internal `/vendor-admin`)
| Feature Key | Target Backend (`portalnoc/routes/api.py`) | Target Frontend (`Navigation.jsx` / `App.jsx`) |
| :--- | :--- | :--- |
| `monitoring_ont` | `monitoring`, `optical_logs` | Tab `beranda`, `riwayat` |
| `mikrotik_sync` | `mikrotik` | Tab/aksi `mikrotik` |
| `billing_overview` | `billing` | Tab `pembayaran` |
| `quota_fup` | `quota` | Tab `kuota` |
| `tickets` | `tickets` | Tab `tiket` |
| `multi_office` | Endpoint manajemen cabang/kantor | Tab `manajemen-kantor`, `kantor` |
| `customer_logs` | `activity_logs` | Tab `log` |
| `push_notifications` | `notifications` | Lonceng & push notification |

#### Daftar Feature Keys di dalam `portalpelanggan` (Gerbang Vendor Internal `/portal/vendor-admin`)
| Feature Key | Target Backend (`app/portal/api_router.py`) | Target Frontend (`PortalNavigation.jsx` / `PortalCustomerApp.jsx`) |
| :--- | :--- | :--- |
| `dashboard_ont` | `dashboard` | Tab `beranda` |
| `billing_va` | `payment` | Tab `pembayaran` |
| `quota_fup` | `quota` | Tab `kuota` |
| `wifi_management` | `wifi` (ubah SSID & sandi) | Tab/menu `wifi` |
| `connected_devices` | `wifi` (daftar perangkat & blokir MAC) | Modal perangkat terhubung |
| `speedtest` | `speedtest` | Modal & endpoint speedtest |
| `tickets` | `tickets` | Tab `kendala` |
| `gps_lock` | `auth` / `profile` (sinkronisasi GPS otomatis) | Auto-lock koordinat rumah |

*(Admin ISP biasa di `portalnoc` tetap hanya dapat mengubah **Logo & Nama Brand** lokal mereka di menu `settings`, tanpa akses ke gerbang Vendor maupun daftar feature keys di atas.)*

---

## 5. Rencana Tahap Pengerjaan & Daftar Refaktor Fitur Statik (Tahap 2)

### Tahap 1 : Pembangunan `portalvendor` (Branch `feat/phase1-control-plane`)
- [x] Inisialisasi struktur modular FastAPI (`:9000`) + MySQL Laragon `portalvendor` (`127.0.0.1:3306`) + seeder `PT Tekno Indo Jaya`.
- [x] Implementasi generator & signer `Ed25519` untuk status langganan (`ACTIVE`/`TRIAL`/`SUSPENDED`), paket produk, tema, token sync, dan log audit.
- [x] Bangun UI Light Mode **Gabungan 1B** (`:5175`): Login Vendor, Grid Kartu Web ISP + Panel Inspector Ringkasan Web & Catatan Maintenance (`Repo/VPS/SSH/Folder` + `Salin SSH`) + Kontrol Status `Active/Suspend` & *Mobile Bottom Sheet*.

### Tahap 2 : Perbaikan Fitur Statik, Gerbang Vendor Internal & Sync Lisensi di `portalnoc` & `portalpelanggan`
Saat ini di kedua repo Data Plane, daftar menu dan router API masih bersifat **statik (*hardcoded*)** sehingga belum bisa diatur ON/OFF. Pekerjaan di Tahap 2 meliputi:

- **Daftar Tugas di `portalnoc`:**
  - [ ] Buat `app/core/feature_guard.py` untuk sinkronisasi status langganan `ACTIVE/SUSPENDED` dari `portalvendor` (`Ed25519`), sekaligus membaca toggle 8 fitur & **Tema Warna** lokal dari konfigurasi terproteksi (mengembalikan `HTTP 403` jika fitur `false` atau tenant `suspended`).
  - [ ] Buat **route/gerbang login terpisah khusus Vendor Super Admin (`/vendor-admin`)** (terkunci kredensial Vendor `.env`) untuk menyalakan/mematikan 8 modul `portalnoc` **serta mengatur Tema Warna web**.
  - [ ] Pasang dependency `require_feature("<key>")` pada router di `routes/api.py` dan `app/modules/*/routes.py`.
  - [ ] Tambahkan endpoint konfigurasi lokal (`GET /api/config/branding`) serta fitur upload **Logo & Nama Brand** lokal untuk Admin ISP di modul `settings`.
  - [ ] Refaktor `frontend/src/components/layout/Navigation.jsx` (`menuSections` statis, logo `/tekno-indo-logo.png`, nama `TeknoGuard`, dan warna `#0B2545`) serta `frontend/src/App.jsx` agar dinamis mengikuti status fitur, tema Vendor lokal, dan logo lokal.

- **Daftar Tugas di `portalpelanggan`:**
  - [ ] Buat `app/portal/core/feature_guard.py` untuk sinkronisasi status `ACTIVE/SUSPENDED` dari `portalvendor` (`Ed25519`) + validasi toggle 8 fitur & **Tema Warna** lokal.
  - [ ] Buat **route/gerbang login terpisah khusus Vendor Super Admin (`/portal/vendor-admin`)** (terkunci kredensial Vendor `.env`) untuk menyalakan/mematikan 8 modul `portalpelanggan` **serta mengatur Tema Warna web**.
  - [ ] Pasang guard pada router di `app/portal/api_router.py` dan `app/portal/modules/*/routes.py`.
  - [ ] Tambahkan endpoint publik `GET /portal/api/config/branding` (menggabungkan toggle fitur aktif + tema Vendor lokal dengan `logo_url` + `brand_name` lokal).
  - [ ] Refaktor `src/portal/components/layout/PortalNavigation.jsx` (`PortalBottomNav` `grid-cols-5` statis & `TeknoCust`) serta `src/portal/PortalCustomerApp.jsx` agar merender tab dan tema warna secara dinamis.

### Tahap 3 : Verifikasi End-to-End 3 Repo
- [ ] Uji toggle status `ACTIVE`/`SUSPENDED` dari `portalvendor` (`:5175`) dan sakelar ON/OFF 8 fitur + **Tema Warna** dari gerbang Vendor internal `portalnoc` (`:7890/vendor-admin`) & `portalpelanggan` (`:8001/portal/vendor-admin`), tanpa menyentuh instance produksi `portal.teknoindo.net`.
