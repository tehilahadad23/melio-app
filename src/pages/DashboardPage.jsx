import { useAuth } from '../context/AuthContext'
import { logout } from '../services/authService'
import { useNavigate } from 'react-router-dom'
import '../dashboard.css'

function DashboardPage() {
  const { userProfile } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="personal-page">
      <button className="menu-btn" onClick={logout}>☰</button>
      <div className="personal-main">
        <div className="hero-card">
          <h1 className="logo">Melio</h1>
          <h2>שלום, {userProfile?.firstName || 'משתמש'} 👋</h2>
          <p>ברוכה הבאה לאזור האישי שלך</p>
          <button className="main-btn" onClick={() => navigate('/personal')}>
            האזור האישי שלי
          </button>
          <button className="main-btn" style={{marginRight:'10px'}} onClick={() => navigate('/documents')}>
            המסמכים שלי
          </button>
          <button className="main-btn" style={{background:'#aaa', marginRight:'10px'}} onClick={logout}>
            התנתקי
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage