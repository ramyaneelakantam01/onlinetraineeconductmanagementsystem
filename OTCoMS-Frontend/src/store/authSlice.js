import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api, { setAuthToken } from '../api/axiosClient'

// Thunk: fetch authenticated user details from backend
export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/admin/me')
    if (res?.data?.success) {
      return res.data.data
    }
    return rejectWithValue(res?.data?.message || 'Failed to fetch user')
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || err.message)
  }
})

// Thunk: logout from backend then clear local auth
export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { dispatch, rejectWithValue }) => {
    try {
      // call backend logout to clear cookie/session
      const res = await api.post('/auth/logout')
      // Regardless of backend response, clear local auth
      dispatch({ type: 'auth/clearAuth' })
      return res?.data || { success: true }
    } catch (err) {
      // try to clear local state anyway
      try { dispatch({ type: 'auth/clearAuth' }) } catch { /* ignore */ }
      return rejectWithValue(err?.response?.data?.message || err.message)
    }
})

const initialState = {
  token: typeof window !== 'undefined' ? localStorage.getItem('authToken') : null,
  user: null,
  status: 'idle',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setToken(state, action) {
      state.token = action.payload
      if (action.payload) {
        localStorage.setItem('authToken', action.payload)
        setAuthToken(action.payload)
      } else {
        localStorage.removeItem('authToken')
        setAuthToken(null)
      }
    },
    setUser(state, action) {
      state.user = action.payload
      if (action.payload) {
        try {
          localStorage.setItem('user', JSON.stringify(action.payload))
        } catch {
          // ignore
        }
      } else {
        localStorage.removeItem('user')
      }
    },
    clearAuth(state) {
      state.token = null
      state.user = null
      state.status = 'idle'
      state.error = null
      localStorage.removeItem('authToken')
      try { localStorage.removeItem('user') } catch { /* ignore */ }
      setAuthToken(null)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        // exclude sensitive fields if present (prefix unused var with underscore to satisfy eslint)
        const { passwordHash: _passwordHash, ...safeUser } = action.payload || {}
        state.user = safeUser
        try {
          localStorage.setItem('user', JSON.stringify(safeUser))
        } catch {
          // ignore
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
        state.user = null
      })
  },
})

export const { setToken, setUser, clearAuth } = authSlice.actions

export default authSlice.reducer
