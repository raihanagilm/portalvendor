import React from 'react'
import { RefreshCw, Search } from 'lucide-react'

const STATUS_TABS = [
  { id: 'ALL', label: 'Semua' },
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
  refreshing = false,
  onRefresh,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter status langganan ISP">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(tab.id)}
              className={`px-3 min-h-[44px] rounded-md font-mono text-xs font-bold border transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-900'
              }`}
            >
              {tab.label} ({counts[tab.id] ?? 0})
            </button>
          )
        })}
      </div>

      <search className="flex items-center gap-2">
        <div className="relative flex-1 sm:w-64">
          <label htmlFor="tenant-search-input" className="sr-only">
            Cari nama, slug, atau domain web ISP
          </label>
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="tenant-search-input"
            type="search"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari ISP atau domain..."
            className="form-input w-full pl-9 border-slate-900/40"
          />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          aria-label="Segarkan daftar ISP"
          className="btn bg-white border-slate-900/40 hover:border-slate-900 text-slate-700 px-3 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>
      </search>
    </div>
  )
}
