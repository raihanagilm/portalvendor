import React from 'react'

export function TenantBasicFields({ form, isEdit, onChange }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-bold uppercase tracking-wider text-slate-700">
        Identitas &amp; Tautan Web ISP
      </legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="slug-tenant" className="block text-xs font-medium text-slate-700 mb-1">Slug Tenant *</label>
          <input
            id="slug-tenant"
            type="text"
            required
            disabled={isEdit}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={form.slug_tenant}
            onChange={(e) => onChange({ ...form, slug_tenant: e.target.value })}
            placeholder="isp-nusantara"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm disabled:bg-slate-100"
          />
        </div>
        <div>
          <label htmlFor="kode-urutan" className="block text-xs font-medium text-slate-700 mb-1">Kode Urut Kartu *</label>
          <input
            id="kode-urutan"
            type="text"
            required
            value={form.kode_urutan}
            onChange={(e) => onChange({ ...form, kode_urutan: e.target.value })}
            placeholder="02. ISP-002"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="nama-isp" className="block text-xs font-medium text-slate-700 mb-1">Nama Perusahaan ISP *</label>
          <input
            id="nama-isp"
            type="text"
            required
            value={form.nama_isp}
            onChange={(e) => onChange({ ...form, nama_isp: e.target.value })}
            placeholder="PT Nusantara Fiber"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white text-base sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="paket-langganan" className="block text-xs font-medium text-slate-700 mb-1">Paket</label>
            <select
              id="paket-langganan"
              value={form.paket_langganan}
              onChange={(e) => onChange({ ...form, paket_langganan: e.target.value })}
              className="w-full px-2.5 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white text-sm"
            >
              <option value="FULL_SUITE">FULL_SUITE</option>
              <option value="NOC_ONLY">NOC_ONLY</option>
              <option value="PORTAL_ONLY">PORTAL_ONLY</option>
            </select>
          </div>
          <div>
            <label htmlFor="status-langganan" className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              id="status-langganan"
              value={form.status_langganan}
              onChange={(e) => onChange({ ...form, status_langganan: e.target.value })}
              className="w-full px-2.5 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white text-sm"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="TRIAL">TRIAL</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="url-noc" className="block text-xs font-medium text-slate-700 mb-1">URL Web PortalNOC</label>
          <input
            id="url-noc"
            type="url"
            value={form.url_portalnoc}
            onChange={(e) => onChange({ ...form, url_portalnoc: e.target.value })}
            placeholder="https://portal.teknoindo.net/"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="url-portal" className="block text-xs font-medium text-slate-700 mb-1">URL Web PortalPelanggan</label>
          <input
            id="url-portal"
            type="url"
            value={form.url_portalpelanggan}
            onChange={(e) => onChange({ ...form, url_portalpelanggan: e.target.value })}
            placeholder="https://portal.teknoindo.net/portal/"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor="deskripsi-isp" className="block text-xs font-medium text-slate-700 mb-1">Deskripsi Singkat</label>
        <input
          id="deskripsi-isp"
          type="text"
          value={form.deskripsi}
          onChange={(e) => onChange({ ...form, deskripsi: e.target.value })}
          placeholder="Catatan produk dan lingkup ISP"
          className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white text-base sm:text-sm"
        />
      </div>
    </fieldset>
  )
}
