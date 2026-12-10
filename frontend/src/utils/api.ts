export const apiFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const token = localStorage.getItem('admin_token')

  const headers = new Headers(options.headers || {})

  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(url, {
    ...options,
    headers
  })

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('admin_token')
    window.location.href = '/admin/login'
    throw new Error('No autorizado')
  }

  return response
}
