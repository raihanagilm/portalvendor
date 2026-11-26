# PROGRESS.md — PortalVendor

## Current State
- Status: Inisialisasi repositori & perancangan arsitektur ekosistem 3-repo (`portalvendor`, `portalnoc`, `portalpelanggan`).
- Implementasi kode aplikasi `portalvendor`: Belum dimulai (menunggu kesepakatan kontrak skema DB & API).

## Agreed Concepts
- **3-Repo Split:** `portalnoc` (Admin NOC), `portalpelanggan` (Customer Portal MyTekno), `portalvendor` (Vendor Control Plane).
- **Control Plane vs Data Plane:** Backend ISP berjalan di deployment masing-masing (mengakomodasi jaringan lokal & perbedaan modem/driver ISP), sedangkan kontrol komersial terpusat di `portalvendor`.
- **Privilege Separation:**
  - Vendor (`portalvendor`): Kontrol fitur ON/OFF (via signed policy), status langganan, dan warna/tema.
  - Admin ISP (`portalnoc`): Hanya boleh mengubah logo & nama brand lokal.

## Next Steps
- [ ] Rancang skema database `portalvendor` (`tenants`, `tenant_features`, `tenant_policies`, `vendor_users`, `policy_audit_logs`).
- [ ] Tentukan mekanisme signing (`HMAC-SHA256` / `Ed25519` keypair) untuk policy JSON.
- [ ] Bangun backend API `portalvendor` (CRUD tenant, toggle fitur, penerbitan signed policy).
- [ ] Bangun UI dashboard Vendor (`portalvendor` frontend).
- [ ] Integrasikan *Feature Guard + Policy Sync + Upload Logo Lokal* di `portalnoc` dan `portalpelanggan`.
