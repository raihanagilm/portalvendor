import React, { useEffect, useState } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { AuthApi } from './services/api'
import { VendorLoginView } from './components/auth/VendorLoginView'
import { TenantsView } from './components/tenants/TenantsView'
import { SkeletonCardGrid } from './components/common/CommonUI'

export default function App() {
  const [authLoading, setAuthLoading] = useState(true)
  const [vendorUser, setVendorUser] = useState(null)

  useEffect(() => {
    let active = true
    AuthApi.me()
      .then((res) => {
        if (active && res.authenticated && res.user) {
          setVendorUser(res.user)
        }
      })
      .catch(() => {
        if (active) setVendorUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleLogout = async () => {
    try {
      await AuthApi.logout()
    } finally {
      setVendorUser(null)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 max-w-6xl mx-auto">
        <SkeletonCardGrid />
      </div>
    )
  }

  if (!vendorUser) {
    return <VendorLoginView onAuthenticated={setVendorUser} />
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#026AA7] shrink-0" aria-hidden="true" />
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                PortalVendor : Pusat Kendali Web ISP
              </h1>
              <p className="text-xs text-slate-600">
                Manajemen direktori web ISP, catatan maintenance server, dan hak akses fitur
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="text-left sm:text-right">
              <div className="text-sm font-semibold text-slate-900">{vendorUser.nama_lengkap}</div>
              <div className="text-xs font-mono text-slate-500">{vendorUser.username}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        <TenantsView />
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-slate-600">
          <span>PT Edtekno Inovasi Indonesia (PortalVendor Tahap 1)</span>
          <span className="font-mono tabular-nums">API :9000 &middot; UI :5175 &middot; Signer Ed25519</span>
        </div>
      </footer>
    </div>
  )
}
