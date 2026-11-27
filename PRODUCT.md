# PRODUCT.md : PortalVendor

## 1. Product Identity & Mission
- **Product Name:** PortalVendor (Multi-Tenant ISP Directory & License Control Plane)
- **Domain:** Pusat kendali direktori semua aplikasi klien **TeknoGuard (`portalnoc`)** dan **MyTekno (`portalpelanggan`)**, catatan server deployment, serta status lisensi `ACTIVE` / `TRIAL` / `SUSPENDED` lintas ISP.
- **Core Mission:** Memberikan satu gerbang aman bagi Vendor untuk membuka cepat semua web ISP klien, menyalin catatan akses maintenance server (Repo/VPS/SSH/Folder), dan mengaktifkan atau menangguhkan layanan klien dari jarak jauh secara kriptografis (`Ed25519`), sementara pengaturan sakelar ON/OFF 16 sub-fitur modul serta tema warna dikelola di gerbang Vendor internal (`/vendor-admin`) pada masing-masing website ISP.

## 2. Target User & Surface Mode
- **Platform Owner / Vendor Super Admin:** Satu-satunya peran yang masuk ke dashboard PortalVendor (wajib login di gerbang paling depan sebelum melihat direktori web ISP maupun catatan server).
- **Surface Mode & Visual Direction:** `Operate` dengan **Light Mode Gabungan 1B** tanpa sidebar (kanvas dot-grid `#F8FAFC`, header & kartu berbingkai `portal.edteknoinovasi.com`, aksen tunggal `#026AA7`, halaman Detail bergaya `UI3/mosaic-lite`, dan wizard 3-langkah in-page tanpa modal popup).

## 3. Modul Inti PortalVendor
1. **Tenant ISP Registry & Web Launcher:** Pendaftaran klien ISP (`id_tenant`, `slug_tenant`, kode urut, nama ISP, URL `portalnoc` & `portalpelanggan`, paket, PIC) dalam tampilan kartu akses cepat + halaman detail terpusat.
2. **Deployment & Maintenance Notes per Web ISP:** Pencatatan metadata operasional untuk setiap aplikasi web ISP (`repo_url`, `branch_name`, `vps_host`, `ssh_user`, `ssh_port`, `vps_folder_path`, tombol `Salin SSH`, serta catatan teknis perbedaan modem/VPN) tanpa menyimpan password atau private key SSH.
3. **Subscription Status & Remote License Issuer (`Ed25519`):** Kontrol status langganan (`ACTIVE` / `TRIAL` / `SUSPENDED`), paket produk, sync token, dan penerbitan JSON lisensi bertanda tangan `Ed25519` untuk dibaca instance `portalnoc` dan `portalpelanggan`.
4. **Vendor Audit Log:** Pencatatan perubahan status langganan, metadata server, dan rotasi kunci/token sinkronisasi.
