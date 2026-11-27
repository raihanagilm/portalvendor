import React from 'react'
import { ExternalLink, Terminal } from 'lucide-react'
import { StatusText } from '../common/CommonUI'

function formatDomainPreview(url) {
  if (!url) return ''
  return url.replace(/^https?:\/\//i, '')
}

/* Kartu grid bergaya portal.edteknoinovasi.com (tanpa pill atau kotak status berwarna) */
export function TenantCard({ tenant, onOpenDetail }) {
  const primaryDep = (tenant.deployments || []).find((d) => d.ssh_command || d.vps_folder_path)

  return (
    <article
      onClick={() => onOpenDetail(tenant)}
      className="pv-frame-card p-4 flex flex-col justify-between gap-3.5 hover:border-[#026AA7] hover:shadow-[3px_3px_0_0_#026AA7] transition cursor-pointer"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tracking-wide text-slate-900">
            {tenant.kode_urutan}
          </span>
          <StatusText status={tenant.status_langganan} />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-tight leading-snug">
            {tenant.nama_isp}
          </h2>
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {tenant.deskripsi || `${tenant.slug_tenant} · ${tenant.paket_langganan}`}
          </p>
        </div>

        <div className="space-y-1 pt-2 border-t border-slate-200 font-mono text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 shrink-0">NOC</span>
            <span className="text-slate-700 truncate">
              {tenant.url_portalnoc ? formatDomainPreview(tenant.url_portalnoc) : 'Belum disetel'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 shrink-0">PORTAL</span>
            <span className="text-slate-700 truncate">
              {tenant.url_portalpelanggan ? formatDomainPreview(tenant.url_portalpelanggan) : 'Tidak dibeli'}
            </span>
          </div>
          {primaryDep?.ssh_command && (
            <div className="flex items-center gap-1 text-slate-500 pt-0.5 truncate">
              <Terminal className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{primaryDep.ssh_command}</span>
            </div>
          )}
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          {tenant.url_portalnoc && (
            <a
              href={tenant.url_portalnoc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 min-h-[44px] rounded border border-slate-300 bg-white font-mono text-[11px] font-bold text-slate-800 hover:border-slate-900"
            >
              <span>NOC</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          {tenant.url_portalpelanggan && (
            <a
              href={tenant.url_portalpelanggan}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 min-h-[44px] rounded border border-slate-300 bg-white font-mono text-[11px] font-bold text-slate-800 hover:border-slate-900"
            >
              <span>PORTAL</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(tenant)}
          className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded bg-slate-900 text-white font-mono text-[11px] font-bold hover:bg-[#026AA7] transition cursor-pointer ml-auto"
        >
          <span>DETAIL &rarr;</span>
        </button>
      </div>
    </article>
  )
}
