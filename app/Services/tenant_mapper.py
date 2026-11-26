"""Mapper serialisasi TenantISP dan helper sinkronisasi metadata deployment."""
from typing import Any, Dict, List
from sqlalchemy.orm import Session

from app.Models.models import DeploymentTenant, TenantISP, allocate_unique_id
from app.Services.policy_service import build_features_map
from app.Services.schemas import DeploymentInput


def serialize_tenant(tenant: TenantISP) -> Dict[str, Any]:
    deployments = []
    for dep in sorted(tenant.deployments, key=lambda d: d.produk):
        ssh_cmd = None
        if dep.vps_host and dep.ssh_user:
            port_part = f" -p {dep.ssh_port}" if dep.ssh_port != 22 else ""
            ssh_cmd = f"ssh {dep.ssh_user}@{dep.vps_host}{port_part}"
        deployments.append({
            "id_deployment": dep.id_deployment,
            "produk": dep.produk,
            "repo_url": dep.repo_url,
            "branch_name": dep.branch_name,
            "vps_host": dep.vps_host,
            "ssh_user": dep.ssh_user,
            "ssh_port": dep.ssh_port,
            "vps_folder_path": dep.vps_folder_path,
            "catatan_maintenance": dep.catatan_maintenance,
            "ssh_command": ssh_cmd,
        })

    return {
        "id_tenant": tenant.id_tenant,
        "slug_tenant": tenant.slug_tenant,
        "kode_urutan": tenant.kode_urutan,
        "nama_isp": tenant.nama_isp,
        "paket_langganan": tenant.paket_langganan,
        "status_langganan": tenant.status_langganan,
        "url_portalnoc": tenant.url_portalnoc,
        "url_portalpelanggan": tenant.url_portalpelanggan,
        "warna_primer": tenant.warna_primer,
        "warna_aksen": tenant.warna_aksen,
        "token_sync_prefix": tenant.token_sync_prefix,
        "deskripsi": tenant.deskripsi,
        "kontak_pic": tenant.kontak_pic,
        "created_at": tenant.created_at.isoformat() if tenant.created_at else None,
        "updated_at": tenant.updated_at.isoformat() if tenant.updated_at else None,
        "deployments": deployments,
        "features": build_features_map(tenant),
    }


def upsert_deployments(db: Session, tenant: TenantISP, items: List[DeploymentInput]) -> None:
    by_product = {d.produk: d for d in tenant.deployments}
    reserved: set[str] = set()
    for dep_in in items:
        existing = by_product.get(dep_in.produk)
        if existing:
            existing.repo_url = dep_in.repo_url
            existing.branch_name = dep_in.branch_name
            existing.vps_host = dep_in.vps_host
            existing.ssh_user = dep_in.ssh_user
            existing.ssh_port = dep_in.ssh_port
            existing.vps_folder_path = dep_in.vps_folder_path
            existing.catatan_maintenance = dep_in.catatan_maintenance
        else:
            db.add(
                DeploymentTenant(
                    id_deployment=allocate_unique_id(db, DeploymentTenant.id_deployment, "dep", reserved),
                    id_tenant=tenant.id_tenant,
                    produk=dep_in.produk,
                    repo_url=dep_in.repo_url,
                    branch_name=dep_in.branch_name,
                    vps_host=dep_in.vps_host,
                    ssh_user=dep_in.ssh_user,
                    ssh_port=dep_in.ssh_port,
                    vps_folder_path=dep_in.vps_folder_path,
                    catatan_maintenance=dep_in.catatan_maintenance,
                )
            )
