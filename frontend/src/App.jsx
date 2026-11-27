import React, { useEffect, useState } from 'react'
import { AuthApi } from './services/api'
import { useTenantsDirectory } from './hooks/useTenantsDirectory'
import { VendorLoginView } from './components/auth/VendorLoginView'
import { SkeletonWorkspace } from './components/common/CommonUI'
import { TenantsView } from './components/tenants/TenantsView'
import { Header } from './partials/Header'

function AuthenticatedShell({ vendorUser, onLogout }) {
  const dir = useTenantsDirectory()
  const [viewMode, setViewMode] = useState('list')
  const [wizardTenant, setWizardTenant] = useState(null)

  const handleOpenCreate = () => {
    setWizardTenant(null)
    setViewMode('wizard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenEdit = (tenant) => {
    dir.setSelectedSlug(tenant.slug_tenant)
    setWizardTenant(tenant)
    setViewMode('wizard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-swiss-grid flex flex-col">
      <Header
        vendorUser={vendorUser}
        onLogout={onLogout}
        onGoHome={() => setViewMode('list')}
        onCreateNew={handleOpenCreate}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <TenantsView
          dir={dir}
          viewMode={viewMode}
          setViewMode={setViewMode}
          wizardTenant={wizardTenant}
          onOpenCreate={handleOpenCreate}
          onOpenEdit={handleOpenEdit}
        />
      </main>

      <footer className="bg-slate-900 text-slate-200 border-t border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-mono tabular-nums">
          <span>&copy; PT EDTEKNO INOVASI INDONESIA &middot; PORTALVENDOR</span>
          <span className="text-slate-300">API :9000 &middot; UI :5175 &middot; SISTEM OPERASIONAL NORMAL</span>
        </div>
      </footer>
    </div>
  )
}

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
      <div className="min-h-screen bg-swiss-grid p-6 max-w-[1440px] mx-auto">
        <SkeletonWorkspace />
      </div>
    )
  }

  if (!vendorUser) {
    return <VendorLoginView onAuthenticated={setVendorUser} />
  }

  return <AuthenticatedShell vendorUser={vendorUser} onLogout={handleLogout} />
}
