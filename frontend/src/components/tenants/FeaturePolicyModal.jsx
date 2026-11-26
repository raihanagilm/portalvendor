import React, { useEffect, useRef, useState } from 'react'
import { KeyRound, RefreshCw, X } from 'lucide-react'
import { TenantApi } from '../../services/api'

export function FeaturePolicyModal({ open, tenant, onClose, onSaved, onTokenRotated }) {
  const dialogRef = useRef(null)
  const [nocFeatures, setNocFeatures] = useState({})
  const [portalFeatures, setPortalFeatures] = useState({})
  const [statusVal, setStatusVal] = useState('ACTIVE')
  const [warnaPrimer, setWarnaPrimer] = useState('#026AA7')
  const [warnaAksen, setWarnaAksen] = useState('#0EA5E9')
  const [policyPreview, setPolicyPreview] = useState(null)
  const [audits, setAudits] = useState([])
  const [previewLoading, setPreviewLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [rotating, setRotating] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open && !el.open) el.showModal()
    else if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    if (!open || !tenant) return
    setErrorMsg('')
    setNocFeatures({ ...tenant.features?.portalnoc })
    setPortalFeatures({ ...tenant.features?.portalpelanggan })
    setStatusVal(tenant.status_langganan || 'ACTIVE')
    setWarnaPrimer(tenant.warna_primer || '#026AA7')
    setWarnaAksen(tenant.warna_aksen || '#0EA5E9')
    setPreviewLoading(true)

    TenantApi.previewPolicy(tenant.slug_tenant)
      .then((res) => {
        setPolicyPreview(res.signed_policy || null)
        setAudits(res.audits || [])
      })
      .catch((err) => setErrorMsg(err.message))
      .finally(() => setPreviewLoading(false))
  }, [open, tenant])

  const handleSave = async () => {
    if (!tenant) return
    setSaving(true)
    setErrorMsg('')
    try {
      const res = await TenantApi.updateFeatures(tenant.slug_tenant, {
        portalnoc: nocFeatures,
        portalpelanggan: portalFeatures,
        status_langganan: statusVal,
        warna_primer: warnaPrimer,
        warna_aksen: warnaAksen,
      })
      setPolicyPreview(res.signed_policy)
      const freshAudit = await TenantApi.previewPolicy(tenant.slug_tenant)
      setAudits(freshAudit.audits || [])
      onSaved(res.tenant)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui fitur.')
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="feature-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!saving) onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !saving) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl max-h-[90dvh] rounded-xl bg-white border border-slate-200 p-0 shadow-lg"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 sticky top-0 bg-white">
        <h2 id="feature-modal-title" className="text-base font-bold text-slate-900">
          Pengaturan Fitur &amp; Policy: {tenant?.nama_isp}{' '}
          <span className="font-mono text-xs font-normal text-slate-500">({tenant?.kode_urutan})</span>
        </h2>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Tutup pengaturan fitur"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 space-y-5 overflow-y-auto max-h-[calc(90dvh-77px)]">
        {errorMsg && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="policy-status" className="block text-xs font-medium text-slate-700 mb-1">Status Langganan</label>
            <select
              id="policy-status"
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value)}
              className="w-full px-3 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="TRIAL">TRIAL</option>
              <option value="SUSPENDED">SUSPENDED (Kunci Modul)</option>
            </select>
          </div>
          <div>
            <label htmlFor="policy-primer" className="block text-xs font-medium text-slate-700 mb-1">Warna Primer Tenant</label>
            <input
              id="policy-primer"
              type="text"
              value={warnaPrimer}
              onChange={(e) => setWarnaPrimer(e.target.value)}
              className="w-full px-3 min-h-[44px] rounded-lg border border-slate-300 bg-white font-mono text-sm"
            />
          </div>
          <div>
            <label htmlFor="policy-aksen" className="block text-xs font-medium text-slate-700 mb-1">Warna Aksen Tenant</label>
            <input
              id="policy-aksen"
              type="text"
              value={warnaAksen}
              onChange={(e) => setWarnaAksen(e.target.value)}
              className="w-full px-3 min-h-[44px] rounded-lg border border-slate-300 bg-white font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Modul PortalNOC', state: nocFeatures, setter: setNocFeatures },
            { title: 'Modul PortalPelanggan', state: portalFeatures, setter: setPortalFeatures },
          ].map(({ title, state, setter }) => (
            <div key={title} className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#026AA7]">{title}</div>
              <div className="divide-y divide-slate-200">
                {Object.entries(state).map(([key, enabled]) => (
                  <label key={key} className="flex items-center justify-between gap-2 min-h-[44px] cursor-pointer text-sm">
                    <span className="font-mono text-xs text-slate-800">{key}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(enabled)}
                      onChange={() => setter({ ...state, [key]: !enabled })}
                      className="w-4 h-4 accent-[#026AA7] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <KeyRound className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span className="font-mono">Sync Prefix: {tenant?.token_sync_prefix}</span>
            <button
              type="button"
              onClick={handleRotateToken}
              disabled={rotating}
              className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{rotating ? 'Merotasi...' : 'Rotasi Token'}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Menerbitkan...' : 'Simpan & Terbitkan Policy'}
          </button>
        </div>

        {previewLoading ? (
          <div className="text-xs text-slate-600 py-2">Memuat signed policy dan riwayat audit...</div>
        ) : (
          <>
            {policyPreview && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">
                  Pratinjau Signed Policy JSON (Ed25519)
                </div>
                <pre className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto max-h-52 text-slate-800">
                  {JSON.stringify(policyPreview, null, 2)}
                </pre>
              </div>
            )}

            {audits.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">Riwayat Audit Terakhir</div>
                <ul className="border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {audits.slice(0, 5).map((item) => (
                    <li key={item.id_audit} className="px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-slate-800">
                        <strong className="font-mono text-[#026AA7]">{item.aksi}</strong>: {item.ringkasan_perubahan}
                      </span>
                      <span className="font-mono text-slate-500 shrink-0">{item.created_at}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
