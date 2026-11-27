import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'

/* Diadaptasi dari D:\UI_Panduan\UI3\mosaic-lite\src\components\DropdownProfile.jsx (Light Mode) */
export function DropdownProfile({ user, onLogout }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const triggerRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const onClickOutside = ({ target }) => {
      if (!dropdownOpen || !dropdownRef.current || !triggerRef.current) return
      if (dropdownRef.current.contains(target) || triggerRef.current.contains(target)) return
      setDropdownOpen(false)
    }
    const onEsc = ({ key }) => {
      if (dropdownOpen && key === 'Escape') setDropdownOpen(false)
    }
    document.addEventListener('click', onClickOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('click', onClickOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [dropdownOpen])

  const initials = (user?.nama_lengkap || user?.username || 'VA')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={dropdownOpen}
        onClick={() => setDropdownOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 min-h-[44px] px-2 rounded-lg hover:bg-gray-100 cursor-pointer group"
      >
        <span className="w-8 h-8 rounded-full bg-white border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center justify-center shrink-0">
          {initials}
        </span>
        <span className="hidden sm:inline truncate max-w-[140px] text-sm font-medium text-gray-700 group-hover:text-gray-900">
          {user?.nama_lengkap || 'Super Admin'}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
      </button>

      {dropdownOpen && (
        <div
          ref={dropdownRef}
          className="origin-top-right z-30 absolute top-full right-0 min-w-52 bg-white border border-gray-200 py-1.5 rounded-xl shadow-lg mt-1"
        >
          <div className="pt-1 pb-2 px-3 mb-1 border-b border-gray-200">
            <div className="font-semibold text-sm text-gray-800 truncate">
              {user?.nama_lengkap || 'Vendor Super Admin'}
            </div>
            <div className="text-xs font-mono text-gray-500 truncate">{user?.username}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDropdownOpen(false)
              onLogout()
            }}
            className="w-full px-3 py-2 min-h-[44px] text-left text-sm font-medium text-red-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keluar Sesi Vendor</span>
          </button>
        </div>
      )}
    </div>
  )
}
