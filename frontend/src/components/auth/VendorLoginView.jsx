import React, { useState } from 'react'
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { AuthApi } from '../../services/api'

export function VendorLoginView({ onAuthenticated }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)
    try {
      const res = await AuthApi.login(username.trim(), password)
      if (res.ok && res.user) {
        onAuthenticated(res.user)
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal masuk. Periksa username dan kata sandi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <main className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#026AA7]">
            <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              PortalVendor : Masuk Super Admin
            </h1>
          </div>
          <p className="text-sm text-slate-600">
            Kelola daftar web ISP klien, metadata server maintenance, dan hak akses fitur berbayar.
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="vendor-username" className="block text-sm font-medium text-slate-700">
              Username Vendor
            </label>
            <input
              id="vendor-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              placeholder="vendor_admin"
              className="w-full px-3.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="vendor-password" className="block text-sm font-medium text-slate-700">
              Kata Sandi
            </label>
            <div className="relative flex items-center">
              <input
                id="vendor-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errorMsg) setErrorMsg('')
                }}
                placeholder="Masukkan kata sandi vendor"
                className="w-full pl-3.5 pr-12 min-h-[44px] rounded-lg border border-slate-300 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 inline-flex items-center justify-center w-10 h-10 rounded-md text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#026AA7] text-white text-sm font-semibold hover:bg-[#035388] cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Pusat Kendali'}</span>
          </button>
        </form>
      </main>
    </div>
  )
}
