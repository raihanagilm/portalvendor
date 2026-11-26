import React, { useEffect, useRef, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import { DeploymentFieldsSection } from './DeploymentFieldsSection'
import { TenantBasicFields } from './TenantBasicFields'

const EMPTY_DEP = (produk) => ({
  produk,
  repo_url: '',
  branch_name: 'main',
  vps_host: '',
  ssh_user: 'root',
  ssh_port: 22,
  vps_folder_path: '',
  catatan_maintenance: '',
})

const INITIAL_FORM = {
  slug_tenant: '',
  kode_urutan: '02. ISP-002',
  nama_isp: '',
  paket_langganan: 'FULL_SUITE',
  status_langganan: 'ACTIVE',
  url_portalnoc: '',
  url_portalpelanggan: '',
  warna_primer: '#026AA7',
  warna_aksen: '#0EA5E9',
  kontak_pic: '',
  deskripsi: '',
}

export function TenantFormModal({ open, tenant, busy, onClose, onSave, onRequestDelete }) {
  const dialogRef = useRef(null)
  const isEdit = Boolean(tenant)
  const [form, setForm] = useState(INITIAL_FORM)
  const [nocDep, setNocDep] = useState(EMPTY_DEP('portalnoc'))
  const [portalDep, setPortalDep] = useState(EMPTY_DEP('portalpelanggan'))
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open && !el.open) el.showModal()
    else if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    setErrorMsg('')
    if (tenant) {
      setForm({
        slug_tenant: tenant.slug_tenant || '',
        kode_urutan: tenant.kode_urutan || '',
        nama_isp: tenant.nama_isp || '',
        paket_langganan: tenant.paket_langganan || 'FULL_SUITE',
        status_langganan: tenant.status_langganan || 'ACTIVE',
        url_portalnoc: tenant.url_portalnoc || '',
        url_portalpelanggan: tenant.url_portalpelanggan || '',
        warna_primer: tenant.warna_primer || '#026AA7',
        warna_aksen: tenant.warna_aksen || '#0EA5E9',
        kontak_pic: tenant.kontak_pic || '',
        deskripsi: tenant.deskripsi || '',
      })
      const existingNoc = tenant.deployments?.find((d) => d.produk === 'portalnoc')
      const existingPortal = tenant.deployments?.find((d) => d.produk === 'portalpelanggan')
      setNocDep(existingNoc ? { ...EMPTY_DEP('portalnoc'), ...existingNoc } : EMPTY_DEP('portalnoc'))
      setPortalDep(existingPortal ? { ...EMPTY_DEP('portalpelanggan'), ...existingPortal } : EMPTY_DEP('portalpelanggan'))
    } else {
      setForm(INITIAL_FORM)
      setNocDep(EMPTY_DEP('portalnoc'))
      setPortalDep(EMPTY_DEP('portalpelanggan'))
    }
  }, [tenant, open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    const normalizeDep = (dep) => ({
      ...dep,
      repo_url: dep.repo_url?.trim() || null,
      branch_name: dep.branch_name?.trim() || 'main',
      vps_host: dep.vps_host?.trim() || null,
      ssh_user: dep.ssh_user?.trim() || null,
      ssh_port: Number(dep.ssh_port || 22),
      vps_folder_path: dep.vps_folder_path?.trim() || null,
      catatan_maintenance: dep.catatan_maintenance?.trim() || null,
    })

    const payload = {
      ...form,
      url_portalnoc: form.url_portalnoc.trim() || null,
      url_portalpelanggan: form.url_portalpelanggan.trim() || null,
      kontak_pic: form.kontak_pic.trim() || null,
      deskripsi: form.deskripsi.trim() || null,
      deployments: [normalizeDep(nocDep), normalizeDep(portalDep)],
    }
    if (isEdit) delete payload.slug_tenant

    try {
      await onSave(payload)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan data tenant ISP.')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tenant-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !busy) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl max-h-[90dvh] rounded-xl bg-white border border-slate-200 p-0 shadow-lg"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 sticky top-0 bg-white">
        <h2 id="tenant-modal-title" className="text-base font-bold text-slate-900">
          {isEdit ? `Edit & Catatan Server: ${tenant.nama_isp}` : 'Tambah Web ISP Baru'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Tutup dialog tenant"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto max-h-[calc(90dvh-73px)]">
        {errorMsg && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <TenantBasicFields form={form} isEdit={isEdit} onChange={setForm} />
        <DeploymentFieldsSection label="Catatan Maintenance PortalNOC" state={nocDep} onChange={setNocDep} />
        <DeploymentFieldsSection label="Catatan Maintenance PortalPelanggan" state={portalDep} onChange={setPortalDep} />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
          {isEdit ? (
            <button
              type="button"
              onClick={() => onRequestDelete(tenant)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg border border-rose-200 text-rose-700 text-sm font-semibold hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Hapus ISP</span>
            </button>
          ) : (
            <span className="text-xs text-slate-500">Password dan private key SSH tidak disimpan di sini.</span>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 min-h-[44px] rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 min-h-[44px] rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Menyimpan...' : 'Simpan Data ISP'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
