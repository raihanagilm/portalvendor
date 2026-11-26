# DESIGN.md : PortalVendor Design System

- **Mode:** `Operate` (Strictly Light Mode)
- **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 1`
- **Identity:** Pusat kendali komersial multi-tenant ISP. Tampilan tenang, terstruktur, kontras tinggi, dan mudah dipindai untuk mengelola daftar web ISP, catatan maintenance VPS/Repo/SSH, serta sakelar fitur.

## Palet Warna (WCAG AA Terverifikasi)
- **Kanvas Halaman:** `#F8FAFC` (`bg-slate-50`)
- **Permukaan Kartu & Dialog:** `#FFFFFF` (`bg-white`) dengan border tipis `#E2E8F0` (`border-slate-200`)
- **Aksen Primer Tunggal:** `#026AA7` (hover `#035388`) dengan teks putih `#FFFFFF`
- **Tipografi:** `#0F172A` (judul & nilai utama), `#475569` (deskripsi & metadata), `#64748B` (label pembantu di atas `#FFFFFF`)
- **Status Semantik (Teks + Ikon, Tanpa Pill Berulang/Dot Kosong):**
  - `ACTIVE`: `#047857`
  - `TRIAL`: `#B45309`
  - `SUSPENDED`: `#BE123C`

## Aturan Antislop & Ergonomi
1. **Zero Emojis, Zero Em Dash, Zero Decorative Dots:** Seluruh status memakai teks tegas dan ikon SVG relevan (`lucide-react`), tanpa titik dekoratif berdenyut maupun karakter emoji.
2. **Card Parity:** Seluruh kartu tenant ISP memakai `bg-white border border-slate-200 rounded-xl p-5 shadow-xs`.
3. **Typography:** Sans-serif untuk label dan judul; `font-mono tabular-nums` khusus untuk URL, perintah SSH, kode urutan, path folder VPS, dan payload JSON.
4. **Native Top-Layer & Forms:** Seluruh modal memakai elemen `<dialog>` native (`showModal()`, `overscroll-behavior: contain`, tutup dengan `Esc`). Setiap kontrol sentuh minimal `44px`, input minimal `16px` pada viewport ponsel, serta batas `10s` timeout permintaan jaringan.
