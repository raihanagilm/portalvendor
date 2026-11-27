import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import { TenantApi } from '../../services/api'
import {
  EmptyState,
  ErrorState,
  SkeletonWorkspace,
  TokenNoticeBanner,
} from '../common/CommonUI'
import { TenantCard } from './TenantCard'
import { TenantDetailView } from './TenantDetailView'
import { TenantFilterBar } from './TenantFilterBar'
import { TenantWizardView } from './TenantWizardView'

export function TenantsView({
  dir,
  viewMode,
  setViewMode,
  wizardTenant,
  onOpenCreate,
  onOpenEdit,
}) {
  const [busy, setBusy] = useState(false)
  const [issuedTokenInfo, setIssuedTokenInfo] = useState(null)

  const selectedTenant =
    dir.tenants.find((item) => item.slug_tenant === dir.selectedSlug) || dir.tenants[0] || null

  const openDetail = (item) => {
    dir.setSelectedSlug(item.slug_tenant)
    setViewMode('detail')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveTenant = async (payload) => {
    setBusy(true)
    try {
      let savedSlug = wizardTenant?.slug_tenant
      if (wizardTenant) {
        await TenantApi.update(wizardTenant.slug_tenant, payload)
      } else {
        const res = await TenantApi.create(payload)
        savedSlug = res.tenant?.slug_tenant
        if (res.tenant?.issued_sync_token) {
          setIssuedTokenInfo({
            tenantName: res.tenant.nama_isp,
            slug: res.tenant.slug_tenant,
            token: res.tenant.issued_sync_token,
          })
        }
      }
      if (savedSlug) dir.setSelectedSlug(savedSlug)
      await dir.loadTenants({ silent: true })
      setViewMode(savedSlug ? 'detail' : 'list')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteTenant = async (item) => {
    setBusy(true)
    try {
      await TenantApi.remove(item.slug_tenant)
      setViewMode('list')
      await dir.loadTenants({ silent: true })
    } catch (err) {
      dir.setErrorMsg(err.message || 'Gagal menghapus tenant ISP.')
    } finally {
      setBusy(false)
    }
  }

  const handleInspectorSaved = (updatedTenant) => {
    if (!updatedTenant) return
    dir.setTenants((prev) =>
      prev.map((item) => (item.slug_tenant === updatedTenant.slug_tenant ? updatedTenant : item))
    )
    dir.loadTenants({ silent: true })
  }

  const handleTokenRotated = (info) => {
    setIssuedTokenInfo(info)
    dir.loadTenants({ silent: true })
  }

  return (
    <div className="space-y-5">
      <TokenNoticeBanner tokenInfo={issuedTokenInfo} onDismiss={() => setIssuedTokenInfo(null)} />

      {viewMode === 'detail' ? (
        <TenantDetailView
          tenant={selectedTenant}
          onBack={() => setViewMode('list')}
          onEditTenant={onOpenEdit}
          onSaved={handleInspectorSaved}
          onTokenRotated={handleTokenRotated}
        />
      ) : viewMode === 'wizard' ? (
        <TenantWizardView
          tenant={wizardTenant}
          busy={busy}
          onCancel={() => setViewMode(wizardTenant ? 'detail' : 'list')}
          onSave={handleSaveTenant}
          onDelete={handleDeleteTenant}
        />
      ) : (
        <>
          <TenantFilterBar
            statusFilter={dir.statusFilter}
            onStatusChange={dir.setStatusFilter}
            searchQuery={dir.searchQuery}
            onSearchChange={dir.setSearchQuery}
            counts={dir.counts}
            refreshing={dir.refreshing}
            onRefresh={() => dir.loadTenants({ silent: true })}
          />

          {dir.initialLoading ? (
            <SkeletonWorkspace />
          ) : dir.errorMsg ? (
            <ErrorState message={dir.errorMsg} onRetry={() => dir.loadTenants()} />
          ) : dir.tenants.length === 0 ? (
            <EmptyState
              hasFilter={dir.statusFilter !== 'ALL' || Boolean(dir.searchQuery.trim())}
              onResetFilter={() => {
                dir.setStatusFilter('ALL')
                dir.setSearchQuery('')
              }}
              onCreate={onOpenCreate}
            />
          ) : (
            <section
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              aria-label="Direktori Web ISP"
            >
              {dir.tenants.map((tenant) => (
                <TenantCard key={tenant.id_tenant} tenant={tenant} onOpenDetail={openDetail} />
              ))}

              <button
                type="button"
                onClick={onOpenCreate}
                className="min-h-[210px] rounded-md border-[1.5px] border-dashed border-slate-500 bg-white/80 hover:bg-white hover:border-[#026AA7] p-5 flex flex-col items-center justify-center gap-2 text-slate-700 hover:text-[#026AA7] transition cursor-pointer"
              >
                <Plus className="w-6 h-6" aria-hidden="true" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Tambah Web ISP
                </span>
              </button>
            </section>
          )}
        </>
      )}
    </div>
  )
}
