import { configureStore } from '@reduxjs/toolkit'
import statusReducer from '../features/status/statusSlice'
import authReducer from '../features/auth/authSlice'

export const store = configureStore({
  reducer: { status: statusReducer, auth: authReducer },
})
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
