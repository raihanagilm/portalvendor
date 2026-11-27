import React, { useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  RefreshCw,
  Server,
  ShieldAlert,
  X,
} from 'lucide-react'

const STATUS_META = {
  ACTIVE: {
    textClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  TRIAL: {
    textClass: 'text-amber-700',
    Icon: Clock,
  },
  SUSPENDED: {
    textClass: 'text-rose-700',
    Icon: ShieldAlert,
  },
}

export function StatusText({ status }) {
  const normalized = String(status || 'ACTIVE').toUpperCase()
  const { Icon, textClass } = STATUS_META[normalized] || STATUS_META.SUSPENDED

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{normalized}</span>
    </span>
  )
}

export function CopyButton({ value, label = 'Salin', compact = false }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e) => {
    e?.stopPropagation()
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`btn bg-white border-gray-200 hover:border-gray-300 text-gray-700 font-mono text-xs gap-1.5 shrink-0 ${
        compact ? 'btn-sm' : ''
      }`}
      aria-label={copied ? `${label} tersalin` : label}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-green-700 shrink-0" aria-hidden="true" />
          <span>Tersalin</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-gray-500 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}

export function SkeletonWorkspace() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      aria-busy="true"
      aria-label="Memuat daftar web ISP"
    >
      {[1, 2, 3, 4].map((idx) => (
        <div
          key={idx}
          className="bg-white border-[1.5px] border-slate-300 rounded-md p-4 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-20 bg-gray-200 rounded-sm" />
            <div className="h-4 w-16 bg-gray-200 rounded" />
          </div>
          <div className="space-y-1.5">
            <div className="h-5 w-40 bg-gray-200 rounded" />
            <div className="h-3.5 w-28 bg-gray-100 rounded" />
          </div>
          <div className="space-y-1.5 pt-2 border-t border-gray-100">
            <div className="h-3.5 w-full bg-gray-100 rounded" />
            <div className="h-3.5 w-3/4 bg-gray-100 rounded" />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="h-11 bg-gray-100 rounded-md" />
            <div className="h-11 bg-gray-100 rounded-md" />
            <div className="h-11 bg-gray-200 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="pv-frame-card border-red-700 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-slate-900">Gagal memuat daftar web ISP</h2>
          <p className="text-sm text-slate-600 mt-1">{message}</p>
        </div>
      </div>
      <button type="button" onClick={onRetry} className="btn bg-slate-900 text-white hover:bg-slate-800 gap-2 shrink-0">
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>Coba Lagi</span>
      </button>
    </div>
  )
}

export function EmptyState({ hasFilter, onResetFilter, onCreate }) {
  return (
    <div className="pv-frame-card p-8 text-center space-y-3">
      <Server className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
      <h2 className="text-base font-bold text-slate-900">
        {hasFilter ? 'Tidak ada ISP yang cocok dengan filter' : 'Belum ada web ISP terdaftar'}
      </h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto">
        {hasFilter
          ? 'Ubah kata kunci pencarian atau pilih status lain untuk melihat daftar web ISP.'
          : 'Daftarkan klien ISP pertama beserta tautan PortalNOC, PortalPelanggan, dan catatan VPS-nya.'}
      </p>
      <div className="pt-2 flex justify-center gap-2">
        {hasFilter ? (
          <button
            type="button"
            onClick={onResetFilter}
            className="btn bg-white border-slate-900 hover:bg-slate-100 text-slate-900"
          >
            Reset Filter
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreate}
            className="btn bg-[#026AA7] text-white hover:bg-[#035388]"
          >
            Tambah Web ISP
          </button>
        )}
      </div>
    </div>
  )
}

export function TokenNoticeBanner({ tokenInfo, onDismiss }) {
  if (!tokenInfo?.token) return null

  return (
    <div
      role="status"
      className="pv-frame-card border-[#026AA7] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-[#026AA7] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <div className="text-sm font-bold text-slate-900">
            Token Sync untuk {tokenInfo.tenantName} (ditampilkan satu kali)
          </div>
          <p className="text-xs text-slate-600">
            Salin token ini ke file .env instance Data Plane ISP untuk otorisasi GET /api/v1/tenants/{tokenInfo.slug}/policy.
          </p>
          <code className="block font-mono text-xs text-slate-900 bg-gray-50 border border-gray-300 rounded px-2.5 py-1.5 break-all">
            {tokenInfo.token}
          </code>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <CopyButton value={tokenInfo.token} label="Salin Token" />
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 cursor-pointer"
          aria-label="Tutup pemberitahuan token"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
