import React from 'react'
import { ExternalLink, Info, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react'
import { useTenantPolicyEditor } from '../../hooks/useTenantPolicyEditor'
import { StatusText } from '../common/CommonUI'
import { TenantMaintenanceBox } from './TenantMaintenanceBox'
import { TenantPolicyAuditBox } from './TenantPolicyAuditBox'

/* Tampilan detail terfokus sesuai Gambar 2 referensi user (struktur Card Mosaic Lite) */
export function TenantInspectorPanel({
  tenant,
  onEditTenant,
  onSaved,
  onTokenRotated,
}) {
  const editor = useTenantPolicyEditor(tenant, { onSaved, onTokenRotated })

  if (!tenant) return null

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
      <header className="px-5 py-4 border-b border-gray-100 bg-white flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#026AA7]">
              {tenant.kode_urutan}
            </span>
            <StatusText status={editor.statusVal} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 tracking-tight truncate">
            {tenant.nama_isp}
          </h2>
          <p className="font-mono text-xs text-gray-400">
            {tenant.slug_tenant} &middot; {tenant.paket_langganan}
            {tenant.kontak_pic ? ` · PIC: ${tenant.kontak_pic}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEditTenant(tenant)}
          className="btn bg-white border-gray-200 hover:border-gray-300 text-gray-700 text-xs font-semibold shrink-0"
        >
          Edit Info
        </button>
      </header>

      <div className="p-5 sm:p-6 space-y-5">
        {editor.errorMsg && (
          <div role="alert" className="rounded-lg border border-red-300 bg-white px-3.5 py-2.5 text-xs font-medium text-red-700">
            {editor.errorMsg}
          </div>
        )}

        {editor.successMsg && (
          <div role="status" className="rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{editor.successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'PortalNOC', url: tenant.url_portalnoc, empty: 'PortalNOC tidak disetel' },
                { label: 'PortalPelanggan', url: tenant.url_portalpelanggan, empty: 'PortalPelanggan tidak dibeli' },
              ].map(({ label, url, empty }) =>
                url ? (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 min-h-[44px] rounded-xl border border-gray-200 bg-white hover:border-[#026AA7] shadow-xs flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-gray-800">Buka {label}</div>
                      <div className="font-mono text-[11px] text-[#026AA7] truncate">{url}</div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <div
                    key={label}
                    className="inline-flex items-center px-4 min-h-[44px] rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-400"
                  >
                    {empty}
                  </div>
                )
              )}
            </div>

            {tenant.deskripsi && (
              <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                {tenant.deskripsi}
              </p>
            )}

            <TenantMaintenanceBox tenant={tenant} onEditServerNotes={onEditTenant} />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <section className="border border-gray-200 rounded-xl p-4 space-y-3 bg-white">
              <div>
                <label htmlFor="inspector-status" className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                  Status Langganan (Remote Sync)
                </label>
                <select
                  id="inspector-status"
                  value={editor.statusVal}
                  onChange={(e) => editor.setStatusVal(e.target.value)}
                  className="form-select w-full font-medium"
                >
                  <option value="ACTIVE">ACTIVE (Layanan Aktif)</option>
                  <option value="TRIAL">TRIAL (Masa Uji Coba)</option>
                  <option value="SUSPENDED">SUSPENDED (Kunci Web Jarak Jauh)</option>
                </select>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-gray-50 border border-gray-200 px-3 py-2 text-xs text-gray-500">
                <Info className="w-4 h-4 text-[#026AA7] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Sakelar ON/OFF 16 modul fitur serta tema warna web dikelola dari gerbang khusus Super Admin Vendor (/vendor-admin) di dalam masing-masing web PortalNOC dan PortalPelanggan.
                </span>
              </div>
            </section>

            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/70 flex items-center justify-between gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 font-mono text-gray-500 truncate">
                <KeyRound className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
                <span className="truncate">Sync: {tenant.token_sync_prefix}</span>
              </div>
              <button
                type="button"
                onClick={editor.handleRotateToken}
                disabled={editor.rotating}
                className="btn-sm bg-white border-gray-200 hover:border-gray-300 text-gray-700 font-mono text-xs gap-1 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${editor.rotating ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{editor.rotating ? 'Merotasi...' : 'Rotasi Token'}</span>
              </button>
            </div>
          </div>
        </div>

        <TenantPolicyAuditBox
          policyPreview={editor.policyPreview}
          audits={editor.audits}
          loading={editor.previewLoading}
        />
      </div>

      <footer className="px-5 py-4 border-t border-gray-100 bg-gray-50/70 space-y-2">
        {editor.hasUnsavedChanges && (
          <div className="text-xs font-medium text-yellow-800">
            Ada perubahan status langganan yang belum disimpan.
          </div>
        )}
        <button
          type="button"
          onClick={editor.handleSave}
          disabled={editor.saving}
          className="btn w-full bg-[#026AA7] text-white hover:bg-[#035388] gap-2 disabled:opacity-60"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{editor.saving ? 'Menyimpan Status...' : 'Simpan Status & Sinkron Lisensi'}</span>
        </button>
      </footer>
    </div>
  )
}
