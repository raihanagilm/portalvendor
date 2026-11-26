import React from 'react'
import { ExternalLink, FolderGit2, Settings2, Sliders, Terminal } from 'lucide-react'
import { CopyButton, StatusText } from '../common/CommonUI'

export function TenantCard({ tenant, onEdit, onManageFeatures }) {
  const configuredDeps = (tenant.deployments || []).filter(
    (d) => d.repo_url || d.vps_folder_path || d.ssh_command || d.catatan_maintenance
  )

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-sky-300 transition-colors duration-150 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-slate-700">{tenant.kode_urutan}</span>
          <StatusText status={tenant.status_langganan} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">{tenant.nama_isp}</h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            {tenant.slug_tenant} &middot; {tenant.paket_langganan}
          </p>
          {tenant.deskripsi && (
            <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-2">{tenant.deskripsi}</p>
          )}
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-600 shrink-0">PortalNOC</span>
            {tenant.url_portalnoc ? (
              <a
                href={tenant.url_portalnoc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[#026AA7] hover:underline truncate max-w-[230px]"
              >
                <span className="truncate">{tenant.url_portalnoc}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-slate-400">Tidak disetel</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-600 shrink-0">PortalPelanggan</span>
            {tenant.url_portalpelanggan ? (
              <a
                href={tenant.url_portalpelanggan}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[#026AA7] hover:underline truncate max-w-[230px]"
              >
                <span className="truncate">{tenant.url_portalpelanggan}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-slate-400">Tidak dibeli</span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
          <div className="font-semibold text-slate-700 flex items-center gap-1.5">
            <FolderGit2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Catatan Server &amp; Repo Maintenance</span>
          </div>

          {configuredDeps.length > 0 ? (
            <div className="space-y-2 text-slate-600">
              {configuredDeps.map((dep) => (
                <div key={dep.produk} className="space-y-1 bg-slate-50 rounded-lg p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-800">{dep.produk}</span>
                    {dep.branch_name && (
                      <span className="font-mono text-slate-500">branch: {dep.branch_name}</span>
                    )}
                  </div>
                  {dep.repo_url && (
                    <div className="font-mono text-slate-700 truncate">{dep.repo_url}</div>
                  )}
                  {dep.vps_folder_path && (
                    <div className="truncate">
                      <span className="text-slate-500">Folder: </span>
                      <span className="font-mono text-slate-800">{dep.vps_folder_path}</span>
                    </div>
                  )}
                  {dep.ssh_command && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 font-mono text-slate-800 truncate min-w-0">
                        <Terminal className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                        <span className="truncate">{dep.ssh_command}</span>
                      </div>
                      <CopyButton value={dep.ssh_command} label="SSH" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400">Belum ada catatan deployment VPS atau repo.</div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onEdit(tenant)}
          className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit &amp; Catatan VPS</span>
        </button>

        <button
          type="button"
          onClick={() => onManageFeatures(tenant)}
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-xs font-semibold hover:bg-[#035388] cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kelola Fitur</span>
        </button>
      </div>
    </article>
  )
}
