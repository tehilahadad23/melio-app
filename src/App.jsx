import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import DocumentsPage from './pages/DocumentsPage'
import RegisterPage from './pages/RegisterPage'
import { useAuth } from './context/AuthContext'
import DoctorsPage from './pages/DoctorsPage'
import PersonalArea from './pages/personalArea'
import CategoryPage from './pages/categoryPage'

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
          path="/register"
          element={user ? <Navigate to="/dashboard" /> : <RegisterPage />}
        />
        <Route
          path="/dashboard"
          element={user ? <DashboardPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/documents"
          element={user ? <DocumentsPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/doctors"
          element={user ? <DoctorsPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/personal"
          element={user ? <PersonalArea /> : <Navigate to="/login" />}
        />
        <Route
          path="/category/:category"
          element={user ? <CategoryPage /> : <Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App