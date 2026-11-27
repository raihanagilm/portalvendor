# PortalVendor — Multi-Tenant SaaS Control Plane

**PortalVendor** adalah pusat kendali (*Vendor Control Plane*) untuk ekosistem produk SaaS ISP yang terdiri dari 3 repositori terpisah:

| Repo | Peran | URL |
| :--- | :--- | :--- |
| **`portalvendor`** | **Control Plane (Vendor Only)** : Direktori semua web ISP, catatan maintenance VPS/Repo/SSH, dan kontrol status langganan (`ACTIVE`/`TRIAL`/`SUSPENDED`) via `Ed25519`. | https://github.com/raihanagilm/portalvendor |
| **`portalnoc`** | **Data Plane (Admin NOC ISP)** — Aplikasi pemantauan modem ONT, MikroTik, penagihan, tiket, dan log aktivitas untuk tim NOC masing-masing ISP. | https://github.com/raihanagilm/portalnoc |
| **`portalpelanggan`** | **Data Plane (Portal Pelanggan MyTekno)** — Aplikasi layanan mandiri warga/pelanggan ISP (cek koneksi, tagihan VA, kuota FUP, kelola WiFi, speedtest, tiket). | https://github.com/raihanagilm/portalpelanggan |

---

## Mengapa 3 Repo & Pola Control Plane vs Data Plane?

Setiap ISP pembeli memiliki jaringan lokal, router MikroTik, alamat IP privat modem ONT, serta kombinasi merek modem yang berbeda-beda. Karena itu:
1. **`portalnoc` & `portalpelanggan` (Data Plane)** di-deploy terpisah per ISP (atau menggunakan driver/adapter modem di `app/services/scraper/driver_registry.py` sesuai perangkat ISP tersebut) agar bisa menjangkau IP lokal jaringan masing-masing ISP secara aman.
2. **`portalvendor` (Control Plane)** berjalan terpusat khusus untuk **Vendor / Pemilik Produk** sebagai direktori akses web & kontrol status komersial lintas ISP:
   - **Direktori & Catatan Maintenance:** Menyimpan URL `PortalNOC` & `PortalPelanggan` plus catatan `Repo Git`, `Branch`, `Host VPS`, `SSH User/Port`, dan `Folder VPS` (tanpa kredensial SSH).
   - **Status Langganan (`Ed25519`):** Mengaktifkan atau menangguhkan (*suspend*) layanan klien ISP dari jarak jauh via *Signed License Policy*.
   - **Feature Toggles ON/OFF & Tema Warna (Gerbang Vendor per Web):** Pengaturan sakelar 8 fitur modul dan Tema Warna berada pada route khusus **Super Admin Vendor** (terkunci kredensial `.env`) di dalam masing-masing web `portalnoc` (`/vendor-admin`) dan `portalpelanggan` (`/portal/vendor-admin`).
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
