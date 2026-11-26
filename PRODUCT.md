# PRODUCT.md — PortalVendor

## 1. Product Identity & Mission
- **Product Name:** PortalVendor (Multi-Tenant SaaS Control Plane)
- **Domain:** Manajemen komersial white-label untuk penjualan terpisah produk **TeknoGuard (`portalnoc`)** dan **MyTekno (`portalpelanggan`)** ke berbagai klien ISP.
- **Core Mission:** Memberikan kendali terpusat bagi vendor untuk mengelola klien ISP (tenant), paket fitur (hidup/mati fitur per modul), skema warna/tema, dan status langganan secara aman meskipun backend masing-masing ISP berjalan terpisah.

## 2. Target User & Surface Mode
- **Platform Owner / Vendor Super Admin:** Satu-satunya peran yang masuk ke dashboard PortalVendor (wajib login di gerbang paling depan sebelum melihat direktori web ISP maupun mengatur fitur).
- **Surface Mode & Visual Direction:** `Operate` dengan **Light Mode bersih** (kartu putih, border tipis `slate-200`, ringkas, fokus pada direktori web ISP, catatan maintenance server, status lisensi, matriks fitur, dan audit penerbitan policy).

## 3. Modul Inti yang Direncanakan
1. **Tenant ISP Registry & Web Launcher:** Pendaftaran klien ISP (`id_tenant`, `slug_tenant`, kode urut, nama ISP, URL `portalnoc` & `portalpelanggan`, status langganan, dan daftar driver modem yang digunakan) dalam tampilan kartu akses cepat.
2. **Deployment & Maintenance Notes per Web ISP:** Pencatatan metadata operasional untuk setiap aplikasi web ISP (`repo_url`, `branch_name`, `vps_host`, `ssh_user`, `ssh_port`, `vps_folder_path`, serta catatan teknis perbedaan modem/VPN) tanpa menyimpan password atau private key SSH.
3. **Feature Flag Matrix (Per Produk):**
   - Kontrol modul **`portalnoc`**: `monitoring_ont`, `mikrotik_sync`, `billing_overview`, `quota_fup`, `tickets`, `multi_office`, `customer_logs`, `push_notifications`.
   - Kontrol modul **`portalpelanggan`**: `dashboard_ont`, `billing_va`, `quota_fup`, `wifi_management`, `connected_devices`, `speedtest`, `tickets`, `gps_lock`.
4. **Theme & White-Label Policy:** Konfigurasi warna primer, aksen, dan mode tampilan bawaan per tenant (sementara upload **Logo & Nama Brand** dikelola oleh Admin ISP di instance lokalnya).
5. **Signed Policy & License Issuer (`Ed25519`):** Endpoint sync + generator token/JSON bertanda tangan kriptografis untuk dibaca instance `portalnoc` dan `portalpelanggan`.
6. **Vendor Audit Log:** Pencatatan perubahan paket fitur, suspensi tenant, dan rotasi kunci penandatangan.
