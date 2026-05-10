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
import ForumPage from './pages/ForumPage'
import ForumGroupPage from './pages/ForumGroupPage'
import TimelinePage from './pages/TimelinePage'
import FamilyPage from './pages/FamilyPage'
import HealthPage from './pages/HealthPage'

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
          element={user ? <DashboardPage /> : <Navigate to="/" />}
        />
        <Route
          path="/documents"
          element={user ? <DocumentsPage /> : <Navigate to="/" />}
        />
        <Route
          path="/doctors"
          element={user ? <DoctorsPage /> : <Navigate to="/" />}
        />
        <Route
          path="/personal"
          element={user ? <PersonalArea /> : <Navigate to="/" />}
        />
        <Route
          path="/category/:category"
          element={user ? <CategoryPage /> : <Navigate to="/" />}
        />
        <Route
          path="/forum"
          element={user ? <ForumPage /> : <Navigate to="/" />}
        />
        <Route
          path="/forum/:groupId"
          element={user ? <ForumGroupPage /> : <Navigate to="/" />}
        />
        <Route
          path="/timeline"
          element={user ? <TimelinePage /> : <Navigate to="/" />}
        />
        <Route
          path="/family"
          element={user ? <FamilyPage /> : <Navigate to="/" />}
        />
        <Route
          path="/health"
          element={user ? <HealthPage /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App