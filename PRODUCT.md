# PRODUCT.md — PortalVendor

## 1. Product Identity & Mission
- **Product Name:** PortalVendor (Multi-Tenant SaaS Control Plane)
- **Domain:** Manajemen komersial white-label untuk penjualan terpisah produk **TeknoGuard (`portalnoc`)** dan **MyTekno (`portalpelanggan`)** ke berbagai klien ISP.
- **Core Mission:** Memberikan kendali terpusat bagi vendor untuk mengelola klien ISP (tenant), paket fitur (hidup/mati fitur per modul), skema warna/tema, dan status langganan secara aman meskipun backend masing-masing ISP berjalan terpisah.

## 2. Target User & Surface Mode
- **Platform Owner / Vendor Super Admin:** Satu-satunya peran yang masuk ke dashboard PortalVendor.
- **Surface Mode:** `Operate` (ringkas, fokus pada manajemen tenant, status lisensi, matriks fitur, dan audit penerbitan policy).

## 3. Modul Inti yang Direncanakan
1. **Tenant ISP Registry:** Pendaftaran klien ISP (`tenant_id`, nama ISP, domain/URL `portalnoc` & `portalpelanggan`, paket berlangganan, dan daftar driver modem yang digunakan).
2. **Feature Flag Matrix (Per Produk):**
   - Kontrol modul **`portalnoc`**: `monitoring_ont`, `mikrotik_sync`, `billing_overview`, `quota_fup`, `tickets`, `multi_office`, `customer_logs`, `push_notifications`.
   - Kontrol modul **`portalpelanggan`**: `dashboard_ont`, `billing_va`, `quota_fup`, `wifi_management`, `connected_devices`, `speedtest`, `tickets`, `gps_lock`.
3. **Theme & White-Label Policy:** Konfigurasi warna primer, aksen, dan mode tampilan bawaan per tenant (sementara upload **Logo** dikelola oleh Admin ISP di instance lokalnya).
4. **Signed Policy & License Issuer:** Endpoint sync + generator token/JSON bertanda tangan kriptografis untuk dibaca instance `portalnoc` dan `portalpelanggan`.
5. **Vendor Audit Log:** Pencatatan perubahan paket fitur, suspensi tenant, dan rotasi kunci penandatangan.
