import React, { useState } from 'react'
import { ExternalLink, FolderGit2, Wrench } from 'lucide-react'
import { CopyButton } from '../common/CommonUI'

export function TenantMaintenanceBox({ tenant, onEditServerNotes }) {
  const deployments = tenant?.deployments || []
  const configured = deployments.filter(
    (d) => d.repo_url || d.vps_folder_path || d.ssh_command || d.catatan_maintenance
  )
  const [activeProduct, setActiveProduct] = useState('portalnoc')

  const selectedDep =
    configured.find((d) => d.produk === activeProduct) ||
    configured[0] ||
    null

  return (
    <section className="border border-gray-200 rounded-xl bg-gray-50/70 overflow-hidden">
      <header className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <FolderGit2 className="w-3.5 h-3.5 text-[#026AA7]" aria-hidden="true" />
          <span>Catatan Server &amp; Repo</span>
        </div>

        <div className="flex items-center gap-1.5">
          {configured.length > 1 &&
            configured.map((dep) => (
              <button
                key={dep.produk}
                type="button"
                onClick={() => setActiveProduct(dep.produk)}
                className={`btn-xs font-mono font-semibold cursor-pointer ${
                  selectedDep?.produk === dep.produk
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {dep.produk}
              </button>
            ))}
          <button
            type="button"
            onClick={() => onEditServerNotes(tenant)}
            className="btn-xs bg-white border border-gray-200 text-gray-700 hover:border-gray-300 gap-1"
          >
            <Wrench className="w-3 h-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
      </header>

      {selectedDep ? (
        <div className="bg-white divide-y divide-gray-100 text-xs">
          {selectedDep.repo_url && (
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="font-medium text-gray-400 w-14 shrink-0">Repo</span>
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <a
                  href={selectedDep.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#026AA7] hover:underline truncate inline-flex items-center gap-1"
                >
                  <span className="truncate">{selectedDep.repo_url}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
                {selectedDep.branch_name && (
                  <span className="font-mono text-[11px] font-medium text-gray-500 shrink-0">
                    {selectedDep.branch_name}
                  </span>
                )}
              </div>
            </div>
          )}

          {selectedDep.vps_folder_path && (
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="font-medium text-gray-400 w-14 shrink-0">Folder</span>
              <code className="flex-1 min-w-0 font-mono text-gray-800 truncate">
                {selectedDep.vps_folder_path}
              </code>
            </div>
          )}

          {selectedDep.ssh_command && (
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="font-medium text-gray-400 w-14 shrink-0">SSH</span>
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <code className="font-mono text-gray-800 truncate">
                  {selectedDep.ssh_command}
                </code>
                <CopyButton value={selectedDep.ssh_command} label="Salin SSH" compact />
              </div>
            </div>
          )}

          {selectedDep.catatan_maintenance && (
            <div className="px-4 py-2.5 text-gray-600 leading-relaxed">
              <span className="font-medium text-gray-400">Catatan: </span>
              {selectedDep.catatan_maintenance}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <span className="text-gray-500">Belum ada catatan repo Git, folder VPS, atau host SSH.</span>
          <button
            type="button"
            onClick={() => onEditServerNotes(tenant)}
            className="btn-sm bg-white border-gray-200 hover:border-gray-300 text-gray-700 shrink-0"
          >
            Isi Catatan
          </button>
        </div>
      )}
    </section>
  )
}
