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
4. **Zero ISP Network Credentials:** `portalvendor` tidak menyimpan password router MikroTik, IP privat ONT, atau data lalu lintas mentah pelanggan ISP. Data tersebut tetap terisolasi di Data Plane masing-masing ISP.

## 3. Dokumen Rujukan
- [README.md](README.md) — Ringkasan ekosistem 3-repo.
- [PRODUCT.md](PRODUCT.md) — Ruang lingkup fitur dan persona pengguna.
- [DECISIONS.md](DECISIONS.md) — Architecture Decision Records (ADR).
- [docs/architecture.md](docs/architecture.md) — Kontrak API policy, alur sinkronisasi, dan arsitektur driver ISP.
- [PROGRESS.md](PROGRESS.md) — Status sesi dan langkah pengembangan berikutnya.
