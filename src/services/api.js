const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

async function request(path, options = {}) {
  const { body, headers, ...rest } = options

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the AVORA API server. Make sure the backend is running.',
      0
    )
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null)
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}.`,
      response.status,
      payload?.details || null
    )
  }

  return payload
}

export const authApi = {
  me: () => request('/auth/me'),
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: credentials,
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: payload,
    }),
  logout: () =>
    request('/auth/logout', {
      method: 'POST',
    }),
}

export const usersApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/users${query ? `?${query}` : ''}`)
  },
  getById: (id) => request(`/users/${encodeURIComponent(id)}`),
}

function buildQuery(params = {}) {
  const clean = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      clean.set(key, String(value))
    }
  })
  const str = clean.toString()
  return str ? `?${str}` : ''
}

export const campaignsApi = {
  list: (params = {}) => request(`/campaigns${buildQuery(params)}`),
  getById: (id) => request(`/campaigns/${encodeURIComponent(id)}`),
  create: (payload) =>
    request('/campaigns', {
      method: 'POST',
      body: payload,
    }),
  update: (id, payload) =>
    request(`/campaigns/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    }),
  updateStatus: (id, status) =>
    request(`/campaigns/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  remove: (id) =>
    request(`/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
}

export const postsApi = {
  list: (params = {}) => request(`/posts${buildQuery(params)}`),
  getById: (id) => request(`/posts/${encodeURIComponent(id)}`),
  create: (payload) =>
    request('/posts', {
      method: 'POST',
      body: payload,
    }),
  update: (id, payload) =>
    request(`/posts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    }),
  remove: (id) =>
    request(`/posts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  submitReview: (id) =>
    request(`/posts/${encodeURIComponent(id)}/submit-review`, {
      method: 'POST',
    }),
  approve: (id, comment = '') =>
    request(`/posts/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: comment ? { comment } : {},
    }),
  reject: (id, comment) =>
    request(`/posts/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: { comment },
    }),
}

export const aiApi = {
  generate: (payload) =>
    request('/ai/generate', {
      method: 'POST',
      body: payload,
    }),
}

