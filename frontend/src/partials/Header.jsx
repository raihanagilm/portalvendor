import React from 'react'
import { Plus, ShieldCheck } from 'lucide-react'
import { DropdownProfile } from '../components/DropdownProfile'

export function Header({
  vendorUser,
  onLogout,
  onGoHome,
  onCreateNew,
}) {
  return (
    <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5">
      <header className="pv-frame-card px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left cursor-pointer min-w-0"
        >
          <div className="w-10 h-10 rounded-md bg-slate-900 text-white inline-flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight uppercase leading-tight truncate">
              PT EDTEKNO INOVASI INDONESIA
            </div>
            <div className="text-xs font-mono text-slate-600 uppercase tracking-wide truncate">
              PORTALVENDOR &middot; PUSAT KENDALI &amp; DIREKTORI SEMUA WEB ISP
            </div>
          </div>
        </button>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 shrink-0">
          <button
            type="button"
            onClick={onCreateNew}
            className="btn bg-[#026AA7] text-white hover:bg-[#035388] font-mono text-xs font-bold gap-1.5"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>TAMBAH ISP</span>
          </button>

          <DropdownProfile user={vendorUser} onLogout={onLogout} />
        </div>
      </header>
    </div>
  )
}
