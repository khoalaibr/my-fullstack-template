import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../services/api'

type AuthState = { token?: string; loading: boolean; error?: string }
const initialState: AuthState = { token: localStorage.getItem('token') || undefined, loading: false }

// 👇 ahora recibimos tenant
export const login = createAsyncThunk(
  'auth/login',
  async (cred: { username: string; password: string; tenant: string }, { rejectWithValue }) => {
    try {
      const body = new URLSearchParams()
      body.set('username', cred.username)
      body.set('password', cred.password)

      // 👇 importante: pasar tenant en query
      const { data } = await api.post(`/auth/token?tenant=${encodeURIComponent(cred.tenant)}`, body.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      return data?.access_token as string
    } catch (err: any) {
      const detail = err?.response?.data?.detail
      return rejectWithValue(detail || err.message || 'Login failed')
    }
  }
)

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (s) => { s.token = undefined; localStorage.removeItem('token') }
  },
  extraReducers: (b) => {
    b.addCase(login.pending,  (s) => { s.loading = true; s.error = undefined })
     .addCase(login.fulfilled,(s,a)=>{ s.loading = false; s.token = a.payload; localStorage.setItem('token', a.payload) })
     // 👇 usa el mensaje del rejectWithValue si lo hay
     .addCase(login.rejected, (s,a)=>{ s.loading = false; s.error = (a.payload as string) ?? a.error.message })
  }
})

export const { logout } = slice.actions
export default slice.reducer
