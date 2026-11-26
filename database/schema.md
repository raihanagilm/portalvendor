# Skema Database PortalVendor (`portalvendor`)

Basis data relasional MySQL 8.0 (`InnoDB`, `utf8mb4_unicode_ci`) dengan penamaan entitas dan kolom berbahasa Indonesia (`snake_case`, 3NF) serta Primary Key terstruktur `<prefix><YYYYMMDD><4_digit>`.

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    PENGGUNA_VENDOR ||--o{ LOG_AUDIT_KEBIJAKAN : mencatat
    TENANT_ISP ||--o{ DEPLOYMENT_TENANT : memiliki
    TENANT_ISP ||--o{ FITUR_TENANT : memiliki
    TENANT_ISP ||--o{ KEBIJAKAN_TENANT : menerbitkan
    TENANT_ISP ||--o{ LOG_AUDIT_KEBIJAKAN : diaudit

    PENGGUNA_VENDOR {
        varchar id_pengguna PK "Prefix: vnd"
        varchar username UK
        varchar password_hash
        varchar nama_lengkap
        varchar role
        boolean is_active
        datetime created_at
    }

    TENANT_ISP {
        varchar id_tenant PK "Prefix: isp"
        varchar slug_tenant UK
        varchar kode_urutan
        varchar nama_isp
        varchar paket_langganan
        varchar status_langganan
        varchar url_portalnoc
        varchar url_portalpelanggan
        varchar warna_primer
        varchar warna_aksen
        varchar token_sync_hash
        varchar token_sync_prefix
        text deskripsi
        varchar kontak_pic
        datetime masa_aktif_hingga
    }

    DEPLOYMENT_TENANT {
        varchar id_deployment PK "Prefix: dep"
        varchar id_tenant FK
        varchar produk "portalnoc | portalpelanggan"
        varchar repo_url
        varchar branch_name
        varchar vps_host
        varchar ssh_user
        int ssh_port
        varchar vps_folder_path
        text catatan_maintenance
    }

    FITUR_TENANT {
        varchar id_fitur PK "Prefix: ftr"
        varchar id_tenant FK
        varchar produk "portalnoc | portalpelanggan"
        varchar kode_fitur
        boolean is_enabled
    }

    KEBIJAKAN_TENANT {
        varchar id_kebijakan PK "Prefix: pol"
        varchar id_tenant FK
        int versi_policy
        json payload_json
        text signature_ed25519
        varchar key_id
        datetime issued_at
        datetime expires_at
    }

    LOG_AUDIT_KEBIJAKAN {
        varchar id_audit PK "Prefix: aud"
        varchar id_tenant FK
        varchar id_pengguna FK
        varchar aksi
        text ringkasan_perubahan
        datetime created_at
    }
```

## 2. Daftar Prefix Primary Key & Indeks
| Tabel | Prefix PK | Contoh ID | Indeks Utama |
| :--- | :--- | :--- | :--- |
| `pengguna_vendor` | `vnd` | `vnd202611264810` | `UNIQUE(username)` |
| `tenant_isp` | `isp` | `isp202611260001` | `UNIQUE(slug_tenant)`, `idx_tenant_status_kode` |
| `deployment_tenant` | `dep` | `dep202611261021` | `UNIQUE(id_tenant, produk)`, `id_tenant` |
| `fitur_tenant` | `ftr` | `ftr202611267712` | `UNIQUE(id_tenant, produk, kode_fitur)`, `idx_fitur_tenant_produk` |
| `kebijakan_tenant` | `pol` | `pol202611265519` | `idx_kebijakan_tenant_versi` |
| `log_audit_kebijakan` | `aud` | `aud202611263314` | `id_tenant`, `id_pengguna`, `aksi`, `created_at` |

> **Catatan Keamanan `deployment_tenant`:** Kolom hanya mencatat metadata pemeliharaan (repo, branch, host VPS, user & port SSH, folder path). Password dan private key SSH dilarang disimpan dalam basis data.
