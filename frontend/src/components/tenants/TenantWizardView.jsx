import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Save, Trash2 } from 'lucide-react'
import { DeploymentFieldsSection } from './DeploymentFieldsSection'
import { TenantBasicFields } from './TenantBasicFields'

const STEPS = [
  { id: 1, title: 'Identitas & Web ISP' },
  { id: 2, title: 'Server PortalNOC' },
  { id: 3, title: 'Server PortalPelanggan' },
]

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
  kontak_pic: '',
  deskripsi: '',
}

export function TenantWizardView({ tenant, busy, onCancel, onSave, onDelete }) {
  const formRef = useRef(null)
  const isEdit = Boolean(tenant)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [nocDep, setNocDep] = useState(EMPTY_DEP('portalnoc'))
  const [portalDep, setPortalDep] = useState(EMPTY_DEP('portalpelanggan'))
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  useEffect(() => {
    setErrorMsg('')
    setStep(1)
    setConfirmDeleteOpen(false)
    if (tenant) {
      setForm({
        slug_tenant: tenant.slug_tenant || '',
        kode_urutan: tenant.kode_urutan || '',
        nama_isp: tenant.nama_isp || '',
        paket_langganan: tenant.paket_langganan || 'FULL_SUITE',
        status_langganan: tenant.status_langganan || 'ACTIVE',
        url_portalnoc: tenant.url_portalnoc || '',
        url_portalpelanggan: tenant.url_portalpelanggan || '',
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
  }, [tenant])

  const validateCurrentStep = () => {
    if (formRef.current && !formRef.current.reportValidity()) return false
    return true
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    setStep((prev) => Math.min(3, prev + 1))
  }

  const handleCopyNocServer = () => {
    setPortalDep((prev) => ({
      ...prev,
      vps_host: nocDep.vps_host,
      ssh_user: nocDep.ssh_user,
      ssh_port: nocDep.ssh_port,
      branch_name: nocDep.branch_name,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateCurrentStep()) return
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
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onCancel} disabled={busy} className="btn bg-white border-slate-900 hover:bg-slate-100 text-slate-900 font-semibold gap-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali</span>
        </button>
        <div className="font-mono text-xs text-slate-600">
          {isEdit ? `EDIT : ${tenant.kode_urutan}` : 'WIZARD TAMBAH WEB ISP BARU'}
        </div>
      </div>

      <section className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
        <header className="px-5 py-4 border-b border-gray-100 space-y-4">
          <h1 className="text-lg font-bold text-gray-800">
            {isEdit ? `Edit & Catatan Server: ${tenant.nama_isp}` : 'Daftarkan Web ISP Baru'}
          </h1>

          <nav aria-label="Tahapan formulir ISP" className="grid grid-cols-3 gap-2">
            {STEPS.map((item) => {
              const active = step === item.id
              const completed = step > item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id < step || isEdit || validateCurrentStep()) setStep(item.id)
                  }}
                  className={`px-3 py-2.5 min-h-[44px] rounded-lg border text-left flex items-center gap-2 transition cursor-pointer bg-white ${
                    active
                      ? 'border-[#026AA7] text-[#026AA7] ring-1 ring-[#026AA7]'
                      : completed
                        ? 'border-gray-300 text-emerald-700'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  {completed ? (
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="font-mono text-xs font-bold shrink-0">{item.id}.</span>
                  )}
                  <span className="text-xs font-semibold truncate">{item.title}</span>
                </button>
              )
            })}
          </nav>
        </header>

        <form ref={formRef} onSubmit={handleSubmit} className="p-5 space-y-5">
          {errorMsg && (
            <div role="alert" className="rounded-lg border border-red-300 bg-white px-3.5 py-2.5 text-sm font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          {step === 1 && <TenantBasicFields form={form} isEdit={isEdit} onChange={setForm} />}
          {step === 2 && <DeploymentFieldsSection label="Catatan Server & Repo PortalNOC" state={nocDep} onChange={setNocDep} />}
          {step === 3 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2.5">
                <span className="text-xs text-gray-600">Memakai VPS yang sama dengan PortalNOC?</span>
                <button type="button" onClick={handleCopyNocServer} className="btn-sm bg-white border-gray-300 hover:border-gray-400 text-gray-700 gap-1.5">
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Salin Host &amp; SSH PortalNOC</span>
                </button>
              </div>
              <DeploymentFieldsSection label="Catatan Server & Repo PortalPelanggan" state={portalDep} onChange={setPortalDep} />
            </div>
          )}

          {isEdit && confirmDeleteOpen && (
            <div role="alert" className="rounded-xl border border-red-300 bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs text-red-800">
                <strong>Hapus permanen {tenant.nama_isp}?</strong> Seluruh catatan server &amp; log audit akan ikut terhapus.
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => setConfirmDeleteOpen(false)} disabled={busy} className="btn-sm bg-white border-gray-300 text-gray-700">
                  Batal
                </button>
                <button type="button" onClick={() => onDelete(tenant)} disabled={busy} className="btn-sm bg-red-700 text-white hover:bg-red-800">
                  {busy ? 'Menghapus...' : 'Ya, Hapus Permanen'}
                </button>
              </div>
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {isEdit && !confirmDeleteOpen && (
                <button type="button" onClick={() => setConfirmDeleteOpen(true)} disabled={busy} className="btn bg-white border-red-300 text-red-700 hover:bg-gray-50 gap-1.5">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Hapus ISP</span>
                </button>
              )}
              {step > 1 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} disabled={busy} className="btn bg-white border-gray-200 hover:border-gray-300 text-gray-700 gap-1.5">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {step < 3 && (
                <button type="button" onClick={handleNext} className="btn bg-gray-900 text-white hover:bg-gray-800 gap-1.5">
                  <span>Berikutnya</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              {(step === 3 || isEdit) && (
                <button type="submit" disabled={busy} className="btn bg-[#026AA7] text-white hover:bg-[#035388] gap-1.5 disabled:opacity-60">
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Menyimpan...' : 'Simpan Data ISP'}</span>
                </button>
              )}
            </div>
          </footer>
        </form>
      </section>
    </div>
  )
}
