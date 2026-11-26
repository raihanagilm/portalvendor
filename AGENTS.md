# AGENTS.md — PortalVendor (Vendor Control Plane)

## 1. Peran Repositori dalam Ekosistem 3-Repo
`portalvendor` adalah **Vendor Control Plane** yang terpisah dari kedua Data Plane (`portalnoc` dan `portalpelanggan`).
Repositori ini **hanya boleh diakses oleh Vendor / Platform Super Admin** (pemilik produk), bukan oleh Admin ISP ataupun Pelanggan ISP.

## 2. Batas Wewenang & Keamanan Mutlak (Non-Negotiable Boundaries)
1. **Vendor Feature Authority:** Hanya `portalvendor` yang berhak menerbitkan dan menandatangani status fitur aktif (`features`) serta status langganan (`active` / `suspended`) untuk sebuah tenant ISP.
2. **Cryptographic Policy Signing:** Policy/lisensi yang dikirim ke instance `portalnoc` atau `portalpelanggan` wajib ditandatangani secara kriptografis (HMAC/Ed25519) agar Admin ISP tidak dapat memodifikasi flag fitur di server atau database lokalnya.
3. **Pemisahan Kustomisasi Logo vs Fitur:**
   - **Vendor (`portalvendor`):** Mengontrol fitur ON/OFF, masa aktif langganan, batas kuota/pelanggan, dan warna tema default per tenant.
   - **Admin ISP (`portalnoc`):** Hanya boleh mengunggah/mengubah **Logo & Nama Brand** di instancenya sendiri.
4. **Zero ISP Network Credentials & SSH Secrets:** `portalvendor` tidak menyimpan password router MikroTik, IP privat ONT, data lalu lintas mentah pelanggan ISP, maupun **password/private key SSH VPS**. Metadata deployment yang dicatat hanya sebatas URL repo, branch, host/IP VPS, user & port SSH, serta path folder deployment untuk memudahkan maintenance.

## 3. Protokol Sinkronisasi Dokumentasi Lintas-Repo
- **Master Contract:** [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md) di repositori ini adalah sumber kebenaran utama untuk peta port, *feature keys*, kontrak *Signed Policy*, skema database, dan pembagian Tahap 1-3.
- **Wajib Sinkron 3 Repo:** Setiap kali ada perubahan kontrak atau arsitektur lintas-repo di `portalvendor`, `portalnoc`, atau `portalpelanggan`, perbarui `ECOSYSTEM_SYNC.md` dan `PROGRESS.md` di ketiga repositori pada sesi yang sama.

## 4. Dokumen Rujukan
- [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md) : Master contract, peta port (`:9000`/`:5175`), dan checklist integrasi 3 repo.
- [README.md](README.md) : Ringkasan ekosistem 3-repo.
- [PRODUCT.md](PRODUCT.md) : Ruang lingkup fitur dan persona pengguna.
- [DECISIONS.md](DECISIONS.md) : Architecture Decision Records (ADR).
- [docs/architecture.md](docs/architecture.md) : Kontrak API policy, alur sinkronisasi, dan arsitektur driver ISP.
- [PROGRESS.md](PROGRESS.md) : Status sesi dan langkah pengembangan berikutnya.
