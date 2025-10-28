import { Provider } from 'react-redux'
import { store } from './app/store'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import StatusPage from './pages/StatusPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import StyleGuidePage from './pages/StyleGuidePage'
import ProtectedRoute from './components/ProtectedRoute'


export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/status" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/status" element={
            <ProtectedRoute>
              <StatusPage />
            </ProtectedRoute>
          } />
          <Route path="/style" element={
            <ProtectedRoute>
              <StyleGuidePage />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}
