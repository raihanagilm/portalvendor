const REQUEST_TIMEOUT_MS = Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS || 10000)

function extractErrorMessage(data, status) {
  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail
  }
    if (Array.isArray(data?.detail) && data.detail.length > 0) {
    const first = data.detail[0]
    return first?.msg || 'Data input tidak valid.'
  }
  if ((status === 500 || status === 502 || status === 504) && (!data || Object.keys(data).length === 0)) {
    return 'Server backend (:9000) tidak merespons. Pastikan python -m app.main sedang berjalan.'
  }
  return `Permintaan gagal (HTTP ${status})`
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const res = await fetch(path, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
      ...options,
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const err = new Error(extractErrorMessage(data, res.status))
      err.status = res.status
      throw err
    }
    return data
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Koneksi ke server melebihi batas 10 detik. Silakan coba lagi.')
    }
    throw err
  } finally {
    window.clearTimeout(timer)
  }
}

export const AuthApi = {
  me: () => request('/api/auth/me'),
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
}

export const TenantApi = {
  list: ({ status = 'ALL', search = '' } = {}) => {
    const params = new URLSearchParams()
    if (status && status !== 'ALL') params.set('status', status)
    if (search.trim()) params.set('search', search.trim())
    const qs = params.toString()
    return request(`/api/tenants${qs ? `?${qs}` : ''}`)
  },
  create: (payload) =>
    request('/api/tenants', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (slug, payload) =>
    request(`/api/tenants/${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  rotateToken: (slug) =>
    request(`/api/tenants/${encodeURIComponent(slug)}/rotate-token`, {
      method: 'POST',
    }),
  previewPolicy: (slug) =>
    request(`/api/tenants/${encodeURIComponent(slug)}/policy-preview`),
  remove: (slug) =>
    request(`/api/tenants/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    }),
}
