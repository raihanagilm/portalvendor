import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { TenantInspectorPanel } from './TenantInspectorPanel'

export function TenantDetailView({
  tenant,
  onBack,
  onEditTenant,
  onSaved,
  onTokenRotated,
}) {
  if (!tenant) {
    return (
      <div className="w-full space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="btn bg-white border-slate-900/40 hover:border-slate-900 text-slate-800 gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Direktori Web ISP</span>
        </button>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn bg-white border-slate-900 hover:bg-slate-100 text-slate-900 font-semibold gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Daftar Web ISP</span>
        </button>

        <div className="font-mono text-xs text-slate-600">
          DIREKTORI / <span className="font-bold text-slate-900">{tenant.kode_urutan}</span>
        </div>
      </div>

      <TenantInspectorPanel
        tenant={tenant}
        onEditTenant={onEditTenant}
        onSaved={onSaved}
        onTokenRotated={onTokenRotated}
      />
    </div>
  )
}
