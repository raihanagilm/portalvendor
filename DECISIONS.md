# DECISIONS.md : Architecture Decision Records (ADR)

## ADR-001: Pemisahan Ekosistem Menjadi 3 Repositori
- **Status:** Diterima
- **Konteks:** Produk ingin dijual secara terpisah (Admin NOC saja, Portal Pelanggan saja, atau paket keduanya) dengan pengaturan fitur ON/OFF, status aktif/suspend, dan branding per klien ISP.
- **Keputusan:** Memecah sistem menjadi 3 repo: `portalnoc` (Data Plane NOC), `portalpelanggan` (Data Plane Customer Portal), dan `portalvendor` (Vendor Control Plane).

## ADR-002: Pola Control Plane vs Data Plane per ISP (Mengakomodasi Perbedaan Modem)
- **Status:** Diterima
- **Konteks:** Tiap ISP memiliki topologi jaringan privat, MikroTik, dan merek modem ONT yang berbeda-beda (sehingga backend NOC/Portal perlu berada di jaringan/VPS ISP serta memakai driver/adapter modem yang sesuai).
- **Keputusan:**
  - Setiap ISP menjalankan instance `portalnoc` dan/atau `portalpelanggan` masing-masing dengan driver modem berbasis `driver_registry` (atau adapter khusus per ISP bila perlu).
  - `portalvendor` bertindak sebagai **Control Plane** direktori dan lisensi status tanpa ikut mengakses IP lokal ONT/MikroTik klien.

## ADR-003: Pembagian Hak Kustomisasi (Vendor vs Admin ISP)
- **Status:** Diterima
- **Konteks:** Mencegah klien ISP menyalakan sendiri fitur berbayar yang belum dibeli, namun tetap memberi fleksibilitas identitas perusahaan.
- **Keputusan:**
  - **Status Langganan (`ACTIVE/SUSPENDED`) & Tema:** Dikelola Vendor melalui `portalvendor` dan diverifikasi tanda tangan kriptografisnya (`Ed25519`).
  - **Sakelar ON/OFF 16 Fitur Modul:** Dikelola Vendor melalui gerbang login Vendor terpisah di dalam `portalnoc` & `portalpelanggan`.
  - **Logo & Nama Brand Lokal:** Boleh diunggah/diubah langsung oleh Admin ISP di instance lokal mereka.

## ADR-004: Isolasi Blok Port (`:9000` / `:5175`) & Metadata Maintenance Tanpa Kredensial SSH
- **Status:** Diterima
- **Konteks:** `portalnoc` memakai port `:7890/:7891` dan `portalpelanggan` memakai `:8001/:7891`. Selain itu, tiap ISP bisa memiliki repo Git, cabang kode, VPS, dan folder deployment berbeda akibat perbedaan modem dan VPN.
- **Keputusan:**
  - Menetapkan port default terpisah untuk `portalvendor`: Backend FastAPI **`:9000`**, Frontend Vite **`:5175`**, dan Database **`portalvendor`** (tetap dapat diubah via `.env`).
  - Menyediakan tabel `deployment_tenant` untuk mencatat metadata **Repo, Branch, Host VPS, User & Port SSH, dan Path Folder VPS** guna mempermudah maintenance, dengan larangan mutlak menyimpan password atau private key SSH.

## ADR-005: Protokol Sinkronisasi Dokumentasi Lintas-Repo (`ECOSYSTEM_SYNC.md`)
- **Status:** Diterima
- **Konteks:** Perubahan spesifikasi di satu repo berisiko membuat dua repo lainnya tertinggal (*stale docs*).
- **Keputusan:** Menempatkan `ECOSYSTEM_SYNC.md` yang identik di root ketiga repo (`portalvendor` sebagai Master Contract) dan mewajibkan pembaruan sinkron di ketiganya setiap kali ada perubahan kontrak atau milestone.

## ADR-006: Simplifikasi PortalVendor sebagai Direktori + Catatan VPS/SSH + Status Kill-Switch, Pemindahan 16 Sakelar Fitur ke Tiap Web ISP
- **Status:** Diterima (`2026-11-27`)
- **Konteks:** Menampilkan 16 sakelar sub-fitur langsung di panel `portalvendor` membuat antarmuka pusat direktori terasa padat dan tidak selaras dengan kebutuhan alur kerja harian yang menjadikan `portalvendor` sebagai direktori ringkas semua web ISP, catatan maintenance VPS/Repo/SSH, dan pengontrol status `ACTIVE`/`SUSPENDED`.
- **Keputusan:**
  - Membersihkan `portalvendor` UI dari daftar 16 toggle sub-fitur (`FeatureSwitchList`): halaman utama berfokus pada **Gabungan 1B (Grid Kartu Swiss kiri + Inspector Ringkasan Web, Catatan VPS/SSH, & Status `ACTIVE/TRIAL/SUSPENDED` kanan + Bottom Sheet mobile)**.
  - Tetap mempertahankan sinkronisasi API status lisensi `Ed25519` (`GET /api/v1/tenants/{slug}/policy`) agar Vendor tetap dapat menangguhkan (`SUSPENDED`) web ISP dari jarak jauh.
  - Memindahkan pengaturan ON/OFF 8 fitur `portalnoc` dan 8 fitur `portalpelanggan` ke **route/gerbang khusus Super Admin Vendor terpisah** di dalam masing-masing aplikasi Data Plane (Tahap 2).

## ADR-007: Pemindahan Kontrol Tema Warna ke Gerbang Vendor Internal `portalnoc` & `portalpelanggan` (`Contract v1.3`)
- **Status:** Diterima (`2026-11-27`)
- **Konteks:** Tombol `Tema Warna` (`warna_primer`, `warna_aksen`) dan field `"theme"` di payload lisensi `portalvendor` membuat tanggung jawab `portalvendor` tumpang tindih dengan tampilan lokal tiap website Data Plane (`portalnoc` & `portalpelanggan`).
- **Keputusan:**
  - Menghapus seluruh kontrol UI, field API/Pydantic, kolom database `warna_primer` & `warna_aksen` di `tenant_isp`, serta blok `"theme"` dari *Signed Policy* `Ed25519` di `portalvendor`.
  - Menempatkan pengaturan **Tema Warna (`primary_color`, `accent_color`)** di **Gerbang Khusus Super Admin Vendor (`/vendor-admin` dan `/portal/vendor-admin`)** di dalam masing-masing web `portalnoc` dan `portalpelanggan`, berdampingan dengan sakelar ON/OFF 8 fitur (Tahap 2).
  - Mengesahkan `Contract Version: v1.3` pada [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md) di ketiga repositori.
