import { useAuth } from '../context/AuthContext'
import { logout } from '../services/authService'
import { useNavigate } from 'react-router-dom'

function DashboardPage() {
  const { userProfile } = useAuth()
  const navigate = useNavigate()

  return (
    <div>
      <h1>שלום, {userProfile?.firstName}! 👋</h1>
      <p>ברוכה הבאה לאזור האישי שלך</p>
      <button onClick={() => navigate('/documents')}>המסמכים שלי</button>
      <button onClick={logout}>התנתקי</button>
    </div>
  )
}

export default DashboardPage