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

export function StatusText({ status }) {
  const normalized = String(status || 'ACTIVE').toUpperCase()
  if (normalized === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ACTIVE
      </span>
    )
  }
  if (normalized === 'TRIAL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        TRIAL
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      SUSPENDED
    </span>
  )
}

export function CopyButton({ value, label = 'Salin' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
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
      className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-md border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
      aria-label={copied ? `${label} tersalin` : label}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>Tersalin</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}

export function SkeletonCardGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Memuat daftar web ISP">
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 bg-slate-200 rounded" />
            <div className="h-4 w-16 bg-slate-200 rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
          </div>
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <div className="h-4 w-3/4 bg-slate-100 rounded" />
            <div className="h-4 w-2/3 bg-slate-100 rounded" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <div className="h-11 w-28 bg-slate-100 rounded-lg" />
            <div className="h-11 w-28 bg-slate-200 rounded-lg" />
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
      className="bg-white border border-rose-200 rounded-xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Gagal memuat daftar web ISP</h2>
          <p className="text-sm text-slate-600 mt-1">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer shrink-0"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        Coba Lagi
      </button>
    </div>
  )
}

export function EmptyState({ hasFilter, onResetFilter, onCreate }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-xs space-y-3">
      <Server className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
      <h2 className="text-base font-semibold text-slate-900">
        {hasFilter ? 'Tidak ada ISP yang cocok dengan filter' : 'Belum ada web ISP terdaftar'}
      </h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto">
        {hasFilter
          ? 'Ubah kata kunci pencarian atau pilih tab status lain untuk melihat tenant ISP.'
          : 'Daftarkan klien ISP pertama beserta tautan PortalNOC, PortalPelanggan, dan catatan VPS-nya.'}
      </p>
      <div className="pt-2 flex justify-center gap-2">
        {hasFilter ? (
          <button
            type="button"
            onClick={onResetFilter}
            className="px-4 min-h-[44px] rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Reset Filter
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreate}
            className="px-4 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer"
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
      className="bg-white border border-sky-300 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-[#026AA7] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <div className="text-sm font-semibold text-slate-900">
            Token Sync untuk {tokenInfo.tenantName} (ditampilkan satu kali)
          </div>
          <p className="text-xs text-slate-600">
            Salin token ini ke file .env instance Data Plane ISP untuk otorisasi GET /api/v1/tenants/{tokenInfo.slug}/policy.
          </p>
          <code className="block font-mono text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 break-all">
            {tokenInfo.token}
          </code>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <CopyButton value={tokenInfo.token} label="Salin Token" />
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
          aria-label="Tutup pemberitahuan token"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
