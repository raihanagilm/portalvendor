-- Skema Awal PortalVendor (MySQL 8.0 / InnoDB / utf8mb4_unicode_ci)

CREATE TABLE IF NOT EXISTS pengguna_vendor (
    id_pengguna VARCHAR(24) PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nama_lengkap VARCHAR(120) NOT NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'super_admin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tenant_isp (
    id_tenant VARCHAR(24) PRIMARY KEY,
    slug_tenant VARCHAR(64) NOT NULL UNIQUE,
    kode_urutan VARCHAR(32) NOT NULL,
    nama_isp VARCHAR(150) NOT NULL,
    paket_langganan VARCHAR(40) NOT NULL DEFAULT 'FULL_SUITE',
    status_langganan VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    url_portalnoc VARCHAR(255) NULL,
    url_portalpelanggan VARCHAR(255) NULL,
    warna_primer VARCHAR(16) NOT NULL DEFAULT '#026AA7',
    warna_aksen VARCHAR(16) NOT NULL DEFAULT '#0EA5E9',
    token_sync_hash VARCHAR(128) NOT NULL,
    token_sync_prefix VARCHAR(24) NOT NULL,
    deskripsi TEXT NULL,
    kontak_pic VARCHAR(120) NULL,
    masa_aktif_hingga DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_status_kode (status_langganan, kode_urutan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS deployment_tenant (
    id_deployment VARCHAR(24) PRIMARY KEY,
    id_tenant VARCHAR(24) NOT NULL,
    produk VARCHAR(32) NOT NULL,
    repo_url VARCHAR(255) NULL,
    branch_name VARCHAR(80) NOT NULL DEFAULT 'main',
    vps_host VARCHAR(120) NULL,
    ssh_user VARCHAR(64) NULL,
    ssh_port INT NOT NULL DEFAULT 22,
    vps_folder_path VARCHAR(255) NULL,
    catatan_maintenance TEXT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_deployment_tenant_produk (id_tenant, produk),
    INDEX idx_deployment_tenant (id_tenant),
    CONSTRAINT fk_deployment_tenant FOREIGN KEY (id_tenant)
        REFERENCES tenant_isp(id_tenant) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS fitur_tenant (
    id_fitur VARCHAR(24) PRIMARY KEY,
    id_tenant VARCHAR(24) NOT NULL,
    produk VARCHAR(32) NOT NULL,
    kode_fitur VARCHAR(64) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_fitur_tenant_kode (id_tenant, produk, kode_fitur),
    INDEX idx_fitur_tenant_produk (id_tenant, produk),
    CONSTRAINT fk_fitur_tenant FOREIGN KEY (id_tenant)
        REFERENCES tenant_isp(id_tenant) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kebijakan_tenant (
    id_kebijakan VARCHAR(24) PRIMARY KEY,
    id_tenant VARCHAR(24) NOT NULL,
    versi_policy INT NOT NULL DEFAULT 1,
    payload_json JSON NOT NULL,
    signature_ed25519 TEXT NOT NULL,
    key_id VARCHAR(40) NOT NULL,
    issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    INDEX idx_kebijakan_tenant_versi (id_tenant, versi_policy),
    CONSTRAINT fk_kebijakan_tenant FOREIGN KEY (id_tenant)
        REFERENCES tenant_isp(id_tenant) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS log_audit_kebijakan (
    id_audit VARCHAR(24) PRIMARY KEY,
    id_tenant VARCHAR(24) NOT NULL,
    id_pengguna VARCHAR(24) NULL,
    aksi VARCHAR(64) NOT NULL,
    ringkasan_perubahan TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_tenant (id_tenant),
    INDEX idx_audit_pengguna (id_pengguna),
    INDEX idx_audit_aksi (aksi),
    INDEX idx_audit_created (created_at),
    CONSTRAINT fk_audit_tenant FOREIGN KEY (id_tenant)
        REFERENCES tenant_isp(id_tenant) ON DELETE CASCADE,
    CONSTRAINT fk_audit_pengguna FOREIGN KEY (id_pengguna)
        REFERENCES pengguna_vendor(id_pengguna) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
