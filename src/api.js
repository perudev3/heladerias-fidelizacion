const baseURL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
let accessToken = null

export function setAccessToken(token) {
  accessToken = token || null
}

export function getApiBaseUrl() {
  return baseURL
}

export async function apiRequest(path, options = {}) {
  if (!baseURL) throw new Error('Falta configurar VITE_API_BASE_URL en Vercel.')

  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {}),
  }

  const response = await fetch(`${baseURL}/${path.replace(/^\//, '')}`, {
    ...options,
    headers,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(payload.message || `Error HTTP ${response.status}`)
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload
}

export const apiConfig = { baseURL }