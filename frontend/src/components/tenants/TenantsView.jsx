import React, { useCallback, useEffect, useState } from 'react'
import { TenantApi } from '../../services/api'
import {
  EmptyState,
  ErrorState,
  SkeletonCardGrid,
  TokenNoticeBanner,
} from '../common/CommonUI'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { FeaturePolicyModal } from './FeaturePolicyModal'
import { TenantCard } from './TenantCard'
import { TenantFilterBar } from './TenantFilterBar'
import { TenantFormModal } from './TenantFormModal'

export function TenantsView() {
  const [tenants, setTenants] = useState([])
  const [counts, setCounts] = useState({ ALL: 0, ACTIVE: 0, TRIAL: 0, SUSPENDED: 0 })
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingTenant, setEditingTenant] = useState(null)
  const [featureTenant, setFeatureTenant] = useState(null)
  const [confirmDeleteTenant, setConfirmDeleteTenant] = useState(null)
  const [busy, setBusy] = useState(false)
  const [issuedTokenInfo, setIssuedTokenInfo] = useState(null)

  const loadTenants = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await TenantApi.list({ status: statusFilter, search: searchQuery })
      setTenants(res.items || [])
      setCounts(res.counts || { ALL: 0, ACTIVE: 0, TRIAL: 0, SUSPENDED: 0 })
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat daftar tenant ISP.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, searchQuery])

  useEffect(() => {
    const timer = window.setTimeout(loadTenants, 150)
    return () => window.clearTimeout(timer)
  }, [loadTenants])

  const handleSaveTenant = async (payload) => {
    setBusy(true)
    try {
      if (editingTenant) {
        await TenantApi.update(editingTenant.slug_tenant, payload)
      } else {
        const res = await TenantApi.create(payload)
        if (res.tenant?.issued_sync_token) {
          setIssuedTokenInfo({
            tenantName: res.tenant.nama_isp,
            slug: res.tenant.slug_tenant,
            token: res.tenant.issued_sync_token,
          })
        }
      }
      setFormOpen(false)
      setEditingTenant(null)
      await loadTenants()
    } finally {
      setBusy(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmDeleteTenant) return
    setBusy(true)
    try {
      await TenantApi.remove(confirmDeleteTenant.slug_tenant)
      setConfirmDeleteTenant(null)
      setFormOpen(false)
      setEditingTenant(null)
      await loadTenants()
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus tenant ISP.')
      setConfirmDeleteTenant(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <TokenNoticeBanner
        tokenInfo={issuedTokenInfo}
        onDismiss={() => setIssuedTokenInfo(null)}
      />

      <TenantFilterBar
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        counts={counts}
        onRefresh={loadTenants}
        onCreateNew={() => {
          setEditingTenant(null)
          setFormOpen(true)
        }}
      />

      {loading ? (
        <SkeletonCardGrid />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadTenants} />
      ) : tenants.length === 0 ? (
        <EmptyState
          hasFilter={statusFilter !== 'ALL' || Boolean(searchQuery.trim())}
          onResetFilter={() => {
            setStatusFilter('ALL')
            setSearchQuery('')
          }}
          onCreate={() => {
            setEditingTenant(null)
            setFormOpen(true)
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tenants.map((tenant) => (
            <TenantCard
              key={tenant.id_tenant}
              tenant={tenant}
              onEdit={(item) => {
                setEditingTenant(item)
                setFormOpen(true)
              }}
              onManageFeatures={(item) => setFeatureTenant(item)}
            />
          ))}
        </div>
      )}

      <TenantFormModal
        open={formOpen}
        tenant={editingTenant}
        busy={busy}
        onClose={() => {
          setFormOpen(false)
          setEditingTenant(null)
        }}
        onSave={handleSaveTenant}
        onRequestDelete={(item) => setConfirmDeleteTenant(item)}
      />

      <FeaturePolicyModal
        open={Boolean(featureTenant)}
        tenant={featureTenant}
        onClose={() => setFeatureTenant(null)}
        onSaved={(updatedTenant) => {
          setFeatureTenant(updatedTenant)
          loadTenants()
        }}
        onTokenRotated={(info) => {
          setIssuedTokenInfo(info)
          loadTenants()
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteTenant)}
        title="Hapus Tenant ISP?"
        message={`Menghapus '${confirmDeleteTenant?.nama_isp || ''}' akan menghapus seluruh catatan deployment, flag fitur, dan log audit tenant tersebut.`}
        busy={busy}
        onCancel={() => setConfirmDeleteTenant(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
