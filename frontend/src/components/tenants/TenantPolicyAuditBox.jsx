import React, { useState } from 'react'
import { ChevronDown, ChevronUp, FileCode2 } from 'lucide-react'
import { CopyButton } from '../common/CommonUI'

export function TenantPolicyAuditBox({ policyPreview, audits = [], loading = false }) {
  const [expanded, setExpanded] = useState(false)
  const jsonText = policyPreview ? JSON.stringify(policyPreview, null, 2) : ''

  return (
    <section className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-4 py-2.5 min-h-[44px] bg-gray-50 flex items-center justify-between gap-2 text-left hover:bg-gray-100 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700">
          <FileCode2 className="w-4 h-4 text-[#026AA7]" aria-hidden="true" />
          <span>Pratinjau Signed Lisensi JSON &amp; Audit ({audits.length})</span>
        </span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="p-4 border-t border-gray-100 space-y-3">
          {loading ? (
            <div className="text-xs text-gray-500">Memuat payload Ed25519 dan log audit...</div>
          ) : (
            <>
              {jsonText && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Payload Signed Ed25519
                    </span>
                    <CopyButton value={jsonText} label="Salin JSON" compact />
                  </div>
                  <pre className="text-[11px] font-mono bg-gray-50 border border-gray-200 rounded-lg p-3 overflow-x-auto max-h-48 text-gray-800">
                    {jsonText}
                  </pre>
                </div>
              )}

              {audits.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Riwayat Audit Terakhir
                  </div>
                  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-100 text-xs">
                    {audits.slice(0, 5).map((item) => (
                      <li key={item.id_audit} className="px-3 py-2 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-[#026AA7]">{item.aksi}</span>
                          <span className="font-mono text-[11px] text-gray-400">{item.created_at}</span>
                        </div>
                        <p className="text-gray-600 leading-snug">{item.ringkasan_perubahan}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
