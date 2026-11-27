import { useCallback, useEffect, useState } from 'react'
import { TenantApi } from '../services/api'

export function useTenantsDirectory() {
  const [tenants, setTenants] = useState([])
  const [counts, setCounts] = useState({ ALL: 0, ACTIVE: 0, TRIAL: 0, SUSPENDED: 0 })
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSlug, setSelectedSlug] = useState('')

  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const loadTenants = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true)
      }
      setErrorMsg('')

      try {
        const res = await TenantApi.list({ status: statusFilter, search: searchQuery })
        const items = res.items || []
        setTenants(items)
        setCounts(res.counts || { ALL: 0, ACTIVE: 0, TRIAL: 0, SUSPENDED: 0 })
        setSelectedSlug((prev) =>
          items.some((item) => item.slug_tenant === prev) ? prev : items[0]?.slug_tenant || ''
        )
      } catch (err) {
        setErrorMsg(err.message || 'Gagal memuat daftar tenant ISP.')
      } finally {
        setInitialLoading(false)
        setRefreshing(false)
      }
    },
    [statusFilter, searchQuery]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => loadTenants(), 150)
    return () => window.clearTimeout(timer)
  }, [loadTenants])

  return {
    tenants,
    setTenants,
    counts,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedSlug,
    setSelectedSlug,
    initialLoading,
    refreshing,
    errorMsg,
    setErrorMsg,
    loadTenants,
  }
}
