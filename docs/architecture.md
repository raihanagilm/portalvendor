# Arsitektur Ekosistem 3-Repo & Multi-Tenant Control Plane

Dokumen ini menjelaskan bagaimana **`portalvendor`**, **`portalnoc`**, dan **`portalpelanggan`** bekerja bersama untuk mendukung direktori terpusat, kontrol status langganan jarak jauh (`ACTIVE/SUSPENDED`), pengaturan ON/OFF fitur per aplikasi di gerbang Vendor internal, dan perbedaan perangkat modem antar-ISP.

---

## 1. Diagram Relasi 3 Repositori (`Contract v1.3`)

> Acuan kontrak lengkap, pemetaan port terpisah, dan daftar refaktor fitur statik Tahap 2 tercatat di [ECOSYSTEM_SYNC.md](../ECOSYSTEM_SYNC.md).

```text
                  +--------------------------------------------------+
                  |        PORTALVENDOR (Control Plane :9000/:5175)  |
                  |  - Login Super Admin Vendor (Gerbang Depan)      |
                  |  - Tenant ISP Directory & Maintenance Notes      |
                  |    (Repo Git, Host VPS, SSH User/Port, Folder)   |
                  |  - Subscription Status (ACTIVE/TRIAL/SUSPENDED)  |
                  |  - Ed25519 Signed License Status & Package Issuer|
                  +-------------------+------------------------------+
                                      |
          Signed License Status (Ed25519 + key_id + TTL Cache)
                   +------------------+------------------+
                   |                                     |
                   v                                     v
+-----------------------------------+   +-----------------------------------+
|  PORTALNOC (Data Plane :7890)     |   | PORTALPELANGGAN (Data Plane :8001)|
|  - Sync Status ACTIVE/SUSPENDED   |   |  - Sync Status ACTIVE/SUSPENDED   |
|  - Gerbang Vendor (/vendor-admin) |   |  - Gerbang Vendor (/vendor-admin) |
|    ON/OFF 8 Fitur + Tema Warna NOC|   |    ON/OFF 8 Fitur + Tema Warna    |
|  - Upload Logo Lokal (Admin ISP)  |   |  - Dynamic Theme & Logo Loader    |
|  - Driver Registry Modem ISP      |   |  - Driver/ONT & Network Bill API  |
+-----------------------------------+   +-----------------------------------+
                   |                                     |
                   +------------------+------------------+
                                      v
                 Jaringan Lokal ISP (MikroTik & Modem ONT)
```

---

## 2. Mengapa Modem Tiap ISP Bisa Berbeda Tanpa Harus Menulis Ulang Semua Sistem

1. **Core Platform Tetap Satu:** Alur autentikasi, RBAC, tiket, penagihan, pencatatan log, UI dashboard, dan *feature guard* sama untuk semua ISP.
2. **Layer Adapter / Driver Perangkat:** Di sisi Data Plane (`portalnoc` & `portalpelanggan`), komunikasi ke modem ONT dipisahkan melalui `app/services/scraper/driver_registry.py` (`ZTE`, `Huawei`, `FiberHome`, `ZL2113X`, `Generic XPON`, atau driver baru khusus ISP tertentu).
3. **Deployment Terpisah per ISP:** Setiap ISP pembeli memiliki container/server sendiri yang hanya mengaktifkan driver & integrasi yang dibutuhkan di jaringan mereka, sementara **status lisensi aktif/suspend tetap dikontrol oleh `portalvendor`** dan **sakelar 8 fitur modul + Tema Warna diatur dari gerbang Vendor internal masing-masing web**.

---

## 3. Rancangan Kontrak Sync Status Lisensi (`GET /api/v1/tenants/{tenant_id}/policy`)

Contoh struktur payload lisensi bertanda tangan `Ed25519` yang diterbitkan oleh `portalvendor` untuk dibaca oleh backend `portalnoc` & `portalpelanggan` (tanpa menyertakan konfigurasi Tema Warna):

```json
{
  "tenant_id": "isp-teknoindo",
  "status": "active",
  "products": {
    "portalnoc": {
      "enabled": true
    },
    "portalpelanggan": {
      "enabled": true
    }
  },
  "allow_local_logo_override": true,
  "key_id": "kid-2026-01",
  "issued_at": "2026-11-27T09:30:00+07:00",
  "expires_at": "2026-11-28T09:30:00+07:00",
  "signature": "<Ed25519 base64 signature>"
}
```

### Aturan Penegakan di Data Plane (`portalnoc` & `portalpelanggan`)
- **Remote Kill-Switch Status (`portalvendor`):** Jika status dari `portalvendor` bernilai `suspended` (atau `products.<app>.enabled == false`), backend Data Plane mengembalikan `HTTP 403` dan menampilkan halaman status layanan ditangguhkan.
- **Pengaturan ON/OFF Fitur & Tema Warna Lokal (Gerbang Vendor Terpisah):** Di dalam masing-masing web (`portalnoc` & `portalpelanggan`), hanya akun **Super Admin Vendor** (kredensial `.env` terpisah dari Admin ISP biasa) yang boleh menyalakan/mematikan 8 feature flag modul (`require_feature("<feature_key>")`) serta mengatur **Tema Warna** web tersebut.
- **Resilience / Offline Grace Period:** Instance Data Plane menyimpan cache lisensi terakhir yang terverifikasi tanda tangannya agar sistem ISP tidak mendadak mati bila koneksi ke `portalvendor` terganggu sementara (hingga batas `expires_at`).
- **Branding Logo & Tema Lokal:** Frontend memanggil endpoint konfigurasi lokal (`GET /api/config/branding` atau `/portal/api/config/branding`), yang menggabungkan status fitur lokal + tema warna Vendor lokal dengan `logo_url` + `brand_name` hasil unggahan Admin ISP lokal.
