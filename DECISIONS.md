# DECISIONS.md — Architecture Decision Records (ADR)

## ADR-001: Pemisahan Ekosistem Menjadi 3 Repositori
- **Status:** Diterima
- **Konteks:** Produk ingin dijual secara terpisah (Admin NOC saja, Portal Pelanggan saja, atau paket keduanya) dengan fitur yang dapat dinyalakan/dimatikan dan branding per klien ISP.
- **Keputusan:** Memecah sistem menjadi 3 repo: `portalnoc` (Data Plane NOC), `portalpelanggan` (Data Plane Customer Portal), dan `portalvendor` (Vendor Control Plane).

## ADR-002: Pola Control Plane vs Data Plane per ISP (Mengakomodasi Perbedaan Modem)
- **Status:** Diterima
- **Konteks:** Tiap ISP memiliki topologi jaringan privat, MikroTik, dan merek modem ONT yang berbeda-beda (sehingga backend NOC/Portal perlu berada di jaringan/VPS ISP serta memakai driver/adapter modem yang sesuai).
- **Keputusan:**
  - Setiap ISP menjalankan instance `portalnoc` dan/atau `portalpelanggan` masing-masing dengan driver modem berbasis `driver_registry` (atau adapter khusus per ISP bila perlu).
  - `portalvendor` bertindak sebagai **Control Plane** terpusat yang menerbitkan *signed feature & theme policy* tanpa ikut mengakses IP lokal ONT/MikroTik klien.

## ADR-003: Pembagian Hak Kustomisasi (Vendor vs Admin ISP)
- **Status:** Diterima
- **Konteks:** Mencegah klien ISP menyalakan sendiri fitur berbayar yang belum dibeli, namun tetap memberi fleksibilitas identitas perusahaan.
- **Keputusan:**
  - **Fitur ON/OFF & Warna/Tema:** Dikelola eksklusif oleh Vendor melalui `portalvendor` dan diverifikasi tanda tangan kriptografisnya (`Ed25519`) di backend `portalnoc` & `portalpelanggan`.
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
