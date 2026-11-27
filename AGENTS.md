# AGENTS.md : PortalVendor (Vendor Control Plane)

## 1. Peran Repositori dalam Ekosistem 3-Repo
`portalvendor` adalah **Vendor Control Plane** yang terpisah dari kedua Data Plane (`portalnoc` dan `portalpelanggan`).
Repositori ini **hanya boleh diakses oleh Vendor / Platform Super Admin** (pemilik produk), bukan oleh Admin ISP ataupun Pelanggan ISP.

## 2. Batas Wewenang & Keamanan Mutlak (Non-Negotiable Boundaries)
1. **Direktori & Lisensi Status Terpusat (`portalvendor`):** `portalvendor` mengelola daftar semua web ISP (`PortalNOC` & `PortalPelanggan`), catatan maintenance (`Repo Git`, `Branch`, `Host VPS`, `SSH User/Port`, `Folder VPS`), serta status langganan (`ACTIVE` / `TRIAL` / `SUSPENDED`) & paket via *Signed License Policy* `Ed25519` (tanpa pengaturan 16 fitur dan tanpa Tema Warna).
2. **Penempatan Sakelar ON/OFF 16 Fitur & Tema Warna (`portalnoc` & `portalpelanggan`):** Pengaturan ON/OFF 8 fitur per produk beserta **Tema Warna** ditempatkan pada **gerbang/route terpisah khusus Super Admin Vendor** di dalam masing-masing aplikasi `portalnoc` (`/vendor-admin`) dan `portalpelanggan` (`/portal/vendor-admin`, terkunci kredensial Vendor `.env`, terpisah dari akun Admin ISP biasa).
3. **Pemisahan Kustomisasi Logo vs Kontrol Vendor:**
   - **Vendor:** Mengontrol status langganan `ACTIVE/SUSPENDED` (dari `portalvendor`), serta sakelar fitur ON/OFF & warna tema (dari gerbang Vendor di tiap web ISP).
   - **Admin ISP (`portalnoc`):** Hanya boleh mengunggah/mengubah **Logo & Nama Brand** di instancenya sendiri.
4. **Zero ISP Network Credentials & SSH Secrets:** `portalvendor` tidak menyimpan password router MikroTik, IP privat ONT, data lalu lintas mentah pelanggan ISP, maupun **password/private key SSH VPS**. Metadata deployment yang dicatat hanya sebatas URL repo, branch, host/IP VPS, user & port SSH, serta path folder deployment.

## 3. Protokol Sinkronisasi Dokumentasi Lintas-Repo
- **Master Contract:** [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md) di repositori ini adalah sumber kebenaran utama untuk peta port, *feature keys*, kontrak *Signed License*, skema database, dan pembagian Tahap 1-3.
- **Wajib Sinkron 3 Repo:** Setiap kali ada perubahan kontrak atau arsitektur lintas-repo di `portalvendor`, `portalnoc`, atau `portalpelanggan`, perbarui `ECOSYSTEM_SYNC.md` dan `PROGRESS.md` di ketiga repositori pada sesi yang sama.

## 4. Standar UI Lokal (`D:\UI_Panduan`) & Larangan Mutlak Kotak Teks Berwarna
- Untuk setiap pembuatan atau perombakan antarmuka React + Tailwind CSS di `portalvendor`, **wajib** menggunakan komponen, utility CSS (`.btn`, `.form-input`, `.form-select`), layout Sidebar/Header/Card, dan struktur dari **`D:\UI_Panduan\UI3\mosaic-lite\src\`** (Light Mode only) sebagai acuan utama sebelum referensi eksternal, dengan aset ikon SVG dari `lucide-react` atau `D:\UI_Panduan\UI1\tabler-icons\`.
- **ZERO Teks di Dalam Box / Pill / Card Berwarna (MUTLAK):** DILARANG KERAS membungkus teks non-tombol (status `ACTIVE`/`TRIAL`/`SUSPENDED`, kode urut, nama branch, nomor step wizard, inisial, ataupun pesan alert/status) di dalam kotak berwarna, tag, chip, `rounded-full` pill, atau kartu berlatar pastel (`bg-green-*`, `bg-emerald-*`, `bg-yellow-*`, `bg-amber-*`, `bg-red-*`, `bg-rose-*`, `bg-sky-*`, `bg-gray-100`). Seluruh teks status dan notifikasi WAJIB tampil langsung di atas `#FFFFFF` / `#F8FAFC` dengan murni bobot font, warna teks semantik, dan ikon SVG Lucide satu warna. Setiap class pill berwarna bawaan template `D:\UI_Panduan` wajib dibuang.

## 5. Dokumen Rujukan
- [ECOSYSTEM_SYNC.md](ECOSYSTEM_SYNC.md) : Master contract, peta port (`:9000`/`:5175`), dan checklist integrasi 3 repo.
- [README.md](README.md) : Ringkasan ekosistem 3-repo.
- [PRODUCT.md](PRODUCT.md) : Ruang lingkup fitur dan persona pengguna.
- [DECISIONS.md](DECISIONS.md) : Architecture Decision Records (ADR).
- [DESIGN.md](DESIGN.md) : Standar UI Light Mode Gabungan 1B.
- [docs/architecture.md](docs/architecture.md) : Kontrak API policy status, alur sinkronisasi, dan arsitektur driver ISP.
- [PROGRESS.md](PROGRESS.md) : Status sesi dan langkah pengembangan berikutnya.
