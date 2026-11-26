# PortalVendor — Multi-Tenant SaaS Control Plane

**PortalVendor** adalah pusat kendali (*Vendor Control Plane*) untuk ekosistem produk SaaS ISP yang terdiri dari 3 repositori terpisah:

| Repo | Peran | URL |
| :--- | :--- | :--- |
| **`portalvendor`** | **Control Plane (Vendor Only)** — Manajemen tenant ISP, paket langganan, lisensi bertanda tangan, *feature flags* (hidup/mati fitur), dan konfigurasi tema/warna per klien. | https://github.com/raihanagilm/portalvendor |
| **`portalnoc`** | **Data Plane (Admin NOC ISP)** — Aplikasi pemantauan modem ONT, MikroTik, penagihan, tiket, dan log aktivitas untuk tim NOC masing-masing ISP. | https://github.com/raihanagilm/portalnoc |
| **`portalpelanggan`** | **Data Plane (Portal Pelanggan MyTekno)** — Aplikasi layanan mandiri warga/pelanggan ISP (cek koneksi, tagihan VA, kuota FUP, kelola WiFi, speedtest, tiket). | https://github.com/raihanagilm/portalpelanggan |

---

## Mengapa 3 Repo & Pola Control Plane vs Data Plane?

Setiap ISP pembeli memiliki jaringan lokal, router MikroTik, alamat IP privat modem ONT, serta kombinasi merek modem yang berbeda-beda. Karena itu:
1. **`portalnoc` & `portalpelanggan` (Data Plane)** di-deploy terpisah per ISP (atau menggunakan driver/adapter modem di `app/services/scraper/driver_registry.py` sesuai perangkat ISP tersebut) agar bisa menjangkau IP lokal jaringan masing-masing ISP secara aman.
2. **`portalvendor` (Control Plane)** berjalan terpusat khusus untuk **Vendor / Pemilik Produk** untuk mengontrol aspek komersial lintas ISP:
   - **Feature Toggles (Hanya Vendor):** Menyalakan/mematikan modul berbayar pada `portalnoc` maupun `portalpelanggan` per tenant ISP.
   - **Tema & Warna (Vendor):** Menetapkan palet warna/branding default per tenant ISP.
   - **Status Langganan & Lisensi:** Mengaktifkan, menangguhkan (*suspend*), atau memperbarui masa aktif tenant secara bertanda tangan kriptografis (sehingga tidak bisa dipalsukan oleh Admin ISP meskipun backend mereka berjalan di server terpisah).
   - **Kustomisasi Logo (Admin ISP):** Admin ISP di `portalnoc` hanya diperbolehkan mengganti **logo & nama brand** lokal mereka, bukan membuka fitur berbayar.

---

## Menjalankan Aplikasi Secara Lokal (Tahap 1)
1. Pastikan MySQL Laragon menyala (default `127.0.0.1:3306`), salin `.env.example` menjadi `.env`, lalu isi `SECRET_KEY`, `VENDOR_INITIAL_PASSWORD`, serta kredensial MySQL (`DB_NAME=portalvendor`).
2. Pasang dependensi dan jalankan backend (`:9000`) — database dan tabel `portalvendor` akan dibuat otomatis saat startup:
   ```bash
   python -m pip install -r requirements-dev.txt
   python -m app.main
   ```
3. Pasang dependensi dan jalankan frontend Vite (`:5175`):
   ```bash
   cd frontend && npm install && npm run dev
   ```
4. Jalankan pengujian backend dan lint/build frontend:
   ```bash
   python -m pytest tests/ -v
   cd frontend && npm run lint && npm run build
   ```

---

## Navigasi Dokumentasi
- [Kontrak & Sinkronisasi 3-Repo (ECOSYSTEM_SYNC.md)](ECOSYSTEM_SYNC.md)
- [Pedoman AI Agent (AGENTS.md)](AGENTS.md)
- [Identitas & Ruang Lingkup Produk (PRODUCT.md)](PRODUCT.md)
- [Keputusan Arsitektur (DECISIONS.md)](DECISIONS.md)
- [Arsitektur Control Plane & Kontrak Policy (docs/architecture.md)](docs/architecture.md)
- [Status & Rencana Pengembangan (PROGRESS.md)](PROGRESS.md)
