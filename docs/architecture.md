# Arsitektur Ekosistem 3-Repo & Multi-Tenant Control Plane

Dokumen ini menjelaskan bagaimana **`portalvendor`**, **`portalnoc`**, dan **`portalpelanggan`** bekerja bersama untuk mendukung penjualan terpisah, kontrol fitur berbayar, kustomisasi tampilan, dan perbedaan perangkat modem antar-ISP.

---

## 1. Diagram Relasi 3 Repositori

> Acuan kontrak lengkap, pemetaan port terpisah, dan daftar refaktor fitur statik Tahap 2 tercatat di [ECOSYSTEM_SYNC.md](../ECOSYSTEM_SYNC.md).

```text
                  +--------------------------------------------------+
                  |        PORTALVENDOR (Control Plane :9000/:5175)  |
                  |  - Login Super Admin Vendor (Gerbang Depan)      |
                  |  - Tenant ISP Registry & Deployment Notes        |
                  |    (Repo Git, Host VPS, SSH User/Port, Folder)   |
                  |  - Feature Flag Matrix & Theme Color Config      |
                  |  - Ed25519 Signed Policy Issuer                  |
                  +-------------------+------------------------------+
                                      |
             Signed Policy JSON (Ed25519 + key_id + TTL Cache)
                   +------------------+------------------+
                   |                                     |
                   v                                     v
+-----------------------------------+   +-----------------------------------+
|  PORTALNOC (Data Plane :7890)     |   | PORTALPELANGGAN (Data Plane :8001)|
|  - Feature Guard Middleware       |   |  - Feature Guard Middleware       |
|  - Upload Logo Lokal (Admin ISP)  |   |  - Dynamic Theme & Logo Loader    |
|  - Driver Registry Modem ISP      |   |  - Driver/ONT & Network Bill API  |
|  - Database MySQL Tenant ISP      |<->|  - Database MySQL Tenant ISP      |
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
3. **Deployment Terpisah per ISP:** Setiap ISP pembeli memiliki container/server sendiri yang hanya mengaktifkan driver & integrasi yang dibutuhkan di jaringan mereka, sementara **hak akses fitur tetap dikontrol oleh `portalvendor`**.

---

## 3. Rancangan Kontrak Policy (`GET /api/v1/tenants/{tenant_id}/policy`)

Contoh struktur payload bertanda tangan yang diterbitkan oleh `portalvendor` untuk dibaca oleh backend `portalnoc` & `portalpelanggan`:

```json
{
  "tenant_id": "isp-teknoindo",
  "status": "active",
  "products": {
    "portalnoc": {
      "enabled": true,
      "features": {
        "monitoring_ont": true,
        "mikrotik_sync": true,
        "billing_overview": true,
        "quota_fup": true,
        "tickets": true,
        "multi_office": true
      }
    },
    "portalpelanggan": {
      "enabled": true,
      "features": {
        "dashboard_ont": true,
        "billing_va": true,
        "quota_fup": true,
        "wifi_management": true,
        "connected_devices": false,
        "speedtest": true,
        "tickets": true
      }
    }
  },
  "theme": {
    "primary_color": "#026AA7",
    "accent_color": "#0EA5E9"
  },
  "allow_local_logo_override": true,
  "key_id": "kid-2026-01",
  "issued_at": "2026-11-26T15:30:00+07:00",
  "expires_at": "2026-11-27T15:30:00+07:00",
  "signature": "<Ed25519 base64 signature>"
}
```

### Aturan Penegakan di Data Plane (`portalnoc` & `portalpelanggan`)
- **Backend Enforcement:** Setiap router domain mengecek `require_feature("<feature_key>")`. Jika fitur bernilai `false` atau status tenant `suspended`, backend mengembalikan `HTTP 403` (tidak cukup hanya menyembunyikan tombol di frontend).
- **Resilience / Offline Grace Period:** Instance Data Plane menyimpan cache policy terakhir yang terverifikasi tanda tangannya agar sistem ISP tidak mendadak mati bila koneksi ke `portalvendor` terganggu sementara (hingga batas `expires_at`).
- **Branding Logo Lokal:** Frontend memanggil endpoint konfigurasi lokal (`GET /api/config/branding` atau `/portal/api/config/branding`), yang menggabungkan `features` + `theme` dari policy `portalvendor` dengan `logo_url` + `brand_name` hasil unggahan Admin ISP lokal.
