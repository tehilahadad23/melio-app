import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./loginPage";
import PersonalArea from "./pages/personalArea";
import Dashboard from "./pages/dashboard";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import DocumentsPage from './pages/DocumentsPage'
import RegisterPage from './pages/RegisterPage'
import { useAuth } from './context/AuthContext'


  const { user } = useAuth()

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/personal" element={<PersonalArea />} />
        <Route path="/dashboard" element={<Dashboard />} />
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
      </Routes>
    </BrowserRouter>
  );
}