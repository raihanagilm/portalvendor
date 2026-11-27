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
    <div className="min-h-screen bg-swiss-grid flex flex-col justify-between">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <main className="w-full max-w-md pv-frame-card overflow-hidden">
          <header className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
              <span className="font-bold text-base tracking-tight uppercase">PortalVendor</span>
            </div>
            <span className="font-mono text-[11px] text-slate-300">SUPER ADMIN AUTH</span>
          </header>

          <div className="p-6 space-y-5">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Masuk Pusat Kendali Vendor
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Direktori semua web ISP klien, catatan maintenance VPS/Repo/SSH, dan status lisensi langganan.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-white px-3.5 py-2.5 text-sm font-medium text-red-700"
              >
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
                  placeholder="vendoradmin"
                  className="form-input w-full font-mono"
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
                    className="form-input w-full pr-12"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-0.5 inline-flex items-center justify-center w-11 h-10 rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn w-full bg-[#026AA7] text-white hover:bg-[#035388] gap-2 disabled:opacity-60"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Pusat Kendali'}</span>
              </button>
            </form>
          </div>
        </main>
      </div>

      <footer className="bg-slate-900 text-slate-200 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-mono">
          <span>&copy; PT EDTEKNO INOVASI INDONESIA</span>
          <span className="text-slate-400">API :9000 &middot; UI :5175 &middot; SISTEM OPERASIONAL NORMAL</span>
        </div>
      </footer>
    </div>
  )
}
