import React from 'react'
import { Plus, RefreshCw, Search } from 'lucide-react'

const STATUS_TABS = [
  { id: 'ALL', label: 'Semua ISP' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'TRIAL', label: 'Trial' },
  { id: 'SUSPENDED', label: 'Suspended' },
]

export function TenantFilterBar({
  statusFilter,
  onStatusChange,
  searchQuery,
  onSearchChange,
  counts = {},
  onRefresh,
  onCreateNew,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter status langganan ISP">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.id
          const count = counts[tab.id] ?? 0
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(tab.id)}
              className={`px-3.5 min-h-[44px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#026AA7] text-white border-[#026AA7]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label} ({count})
            </button>
          )
        })}
      </div>

      <search className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1 sm:w-64">
          <label htmlFor="tenant-search-input" className="sr-only">
            Cari nama, slug, atau domain web ISP
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="tenant-search-input"
            type="search"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari ISP atau domain..."
            className="w-full pl-9 pr-3 min-h-[44px] rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Segarkan daftar ISP"
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Web ISP</span>
          </button>
        </div>
      </search>
    </div>
  )
}
