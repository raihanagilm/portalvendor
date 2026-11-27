import React from 'react'

export function DeploymentFieldsSection({ label, state, onChange }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-bold uppercase tracking-wider text-slate-700">{label}</legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`repo-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
            URL Repo Git
          </label>
          <input
            id={`repo-${state.produk}`}
            type="url"
            value={state.repo_url || ''}
            onChange={(e) => onChange({ ...state, repo_url: e.target.value })}
            placeholder="https://github.com/raihanagilm/portalnoc"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`branch-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
              Branch
            </label>
            <input
              id={`branch-${state.produk}`}
              type="text"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={state.branch_name || 'main'}
              onChange={(e) => onChange({ ...state, branch_name: e.target.value })}
              className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor={`port-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
              SSH Port
            </label>
            <input
              id={`port-${state.produk}`}
              type="number"
              min="1"
              max="65535"
              value={state.ssh_port ?? 22}
              onChange={(e) => onChange({ ...state, ssh_port: e.target.value })}
              className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor={`vps-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
            Host / IP VPS
          </label>
          <input
            id={`vps-${state.produk}`}
            type="text"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={state.vps_host || ''}
            onChange={(e) => onChange({ ...state, vps_host: e.target.value })}
            placeholder="103.x.x.x atau domain VPS"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor={`sshuser-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
            User SSH (Tanpa Password)
          </label>
          <input
            id={`sshuser-${state.produk}`}
            type="text"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={state.ssh_user || ''}
            onChange={(e) => onChange({ ...state, ssh_user: e.target.value })}
            placeholder="root"
            className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor={`folder-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
          Folder Aplikasi di VPS
        </label>
        <input
          id={`folder-${state.produk}`}
          type="text"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={state.vps_folder_path || ''}
          onChange={(e) => onChange({ ...state, vps_folder_path: e.target.value })}
          placeholder="/var/www/portalnoc"
          className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white font-mono text-base sm:text-sm"
        />
      </div>
      <div>
        <label htmlFor={`notes-${state.produk}`} className="block text-xs font-medium text-slate-700 mb-1">
          Catatan Teknis (Modem / VPN)
        </label>
        <input
          id={`notes-${state.produk}`}
          type="text"
          value={state.catatan_maintenance || ''}
          onChange={(e) => onChange({ ...state, catatan_maintenance: e.target.value })}
          placeholder="Misal: Driver ONT Huawei HG8546M via WireGuard"
          className="w-full px-3 min-h-[44px] rounded-lg border border-gray-200 hover:border-gray-300 focus:border-[#026AA7] bg-white text-base sm:text-sm"
        />
      </div>
    </fieldset>
  )
}
