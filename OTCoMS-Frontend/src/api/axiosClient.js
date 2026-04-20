import axios from 'axios'

// Vite uses import.meta.env and requires variables to start with VITE_
// Use `VITE_API_URL` in a .env file (or leave empty to default to localhost)
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// send cookies (HttpOnly) with requests — backend must allow credentials/CORS
api.defaults.withCredentials = true

// Set token to Authorization header for future requests
export function setAuthToken(token) {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  else delete api.defaults.headers.common['Authorization']
}

// Response interceptor (optional: handle 401 globally)
// Response interceptor: auto-logout on 401
import store from '../store'
import { clearAuth } from '../store/authSlice'

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401) {
      try {
        store.dispatch(clearAuth())
      } catch {
        // ignore
      }
      // redirect to login page
      // If the failed request is the login endpoint itself, don't redirect — let the login component handle showing errors.
      const failedUrl = error?.config?.url || ''
      const isLoginRequest = typeof failedUrl === 'string' && failedUrl.includes('/auth/login')
      if (typeof window !== 'undefined' && !isLoginRequest) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
