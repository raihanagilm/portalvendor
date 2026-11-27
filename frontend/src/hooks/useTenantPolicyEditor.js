import { useEffect, useMemo, useRef, useState } from 'react'
import { TenantApi } from '../services/api'

export function useTenantPolicyEditor(tenant, { onSaved, onTokenRotated }) {
  const [statusVal, setStatusVal] = useState('ACTIVE')

  const [policyPreview, setPolicyPreview] = useState(null)
  const [audits, setAudits] = useState([])
  const [previewLoading, setPreviewLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [rotating, setRotating] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const prevTenantIdRef = useRef('')

  useEffect(() => {
    if (!tenant) return undefined
    let active = true

    const tenantChanged = prevTenantIdRef.current !== tenant.id_tenant
    prevTenantIdRef.current = tenant.id_tenant
    if (tenantChanged) {
      setSuccessMsg('')
    }

    setErrorMsg('')
    setStatusVal(tenant.status_langganan || 'ACTIVE')
    setPreviewLoading(true)

    TenantApi.previewPolicy(tenant.slug_tenant)
      .then((res) => {
        if (!active) return
        setPolicyPreview(res.signed_policy || null)
        setAudits(res.audits || [])
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Gagal memuat pratinjau lisensi.')
      })
      .finally(() => {
        if (active) setPreviewLoading(false)
      })

    return () => {
      active = false
    }
  }, [tenant])

  const hasUnsavedChanges = useMemo(() => {
    if (!tenant) return false
    return statusVal !== (tenant.status_langganan || 'ACTIVE')
  }, [tenant, statusVal])

  const handleSave = async () => {
    if (!tenant) return
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const updated = await TenantApi.update(tenant.slug_tenant, {
        status_langganan: statusVal,
      })
      const freshAudit = await TenantApi.previewPolicy(tenant.slug_tenant)
      setPolicyPreview(freshAudit.signed_policy || null)
      setAudits(freshAudit.audits || [])
      setSuccessMsg('Status langganan & lisensi Ed25519 berhasil diperbarui.')
      onSaved(updated.tenant)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui status langganan.')
    } finally {
      setSaving(false)
    }
  }

  const handleRotateToken = async () => {
    if (!tenant) return
    setRotating(true)
    setErrorMsg('')
    try {
      const res = await TenantApi.rotateToken(tenant.slug_tenant)
      onTokenRotated({
        tenantName: tenant.nama_isp,
        slug: tenant.slug_tenant,
        token: res.sync_token,
      })
    } catch (err) {
      setErrorMsg(err.message || 'Gagal merotasi sync token.')
    } finally {
      setRotating(false)
    }
  }

  return {
    statusVal,
    setStatusVal,
    policyPreview,
    audits,
    previewLoading,
    saving,
    rotating,
    errorMsg,
    successMsg,
    hasUnsavedChanges,
    handleSave,
    handleRotateToken,
  }
}
