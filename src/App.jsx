import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import { useAuth } from './context/AuthContext'
import { logout } from './services/authService'

function App() {
  const { user } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" /> : <LoginPage />} 
        />
        <Route 
          path="/dashboard" 
          element={user ? (
            <div>
              <h1>שלום {user.displayName}! 👋</h1>
              <button onClick={() => logout()}>התנתקי</button>
            </div>
          ) : <Navigate to="/login" />} 
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App