import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logout } from '../services/authService'
import { getDocuments } from '../services/documentService'
import Navbar from '../components/Navbar'

function DashboardPage() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  const today = new Date().toLocaleDateString('he-IL', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  useEffect(() => {
    const fetchDocuments = async () => {
      if (user) {
        const docs = await getDocuments(user.uid)
        setDocuments(docs)
        setLoading(false)
      }
    }
    fetchDocuments()
  }, [user])

  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3)

  const lastUpload = documents.length > 0
    ? new Date(Math.max(...documents.map(d => new Date(d.createdAt)))).toLocaleDateString('he-IL')
    : '—'

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      <div className="flex flex-col items-center px-5 pt-8 pb-20">
      <p className="text-[#3A3A3A]/60 text-sm mb-6">{today}</p>

      {/* ברכה */}
      <div className="w-full max-w-xl bg-white/75 border border-[#CBBBAA] rounded-[35px] px-10 py-8 shadow-md text-center mb-8">
        <h2 className="text-2xl font-bold text-[#A89582] mb-1">
          שלום, {userProfile?.firstName || 'משתמש'} 👋
        </h2>
        <p className="text-gray-500 text-sm">ברוכה הבאה לאזור האישי שלך</p>
      </div>

      {/* כרטיסי סטטיסטיקה */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl mb-8">

        <div className="bg-white/75 border border-[#CBBBAA] rounded-[25px] p-5 text-center shadow-sm">
          <div className="text-3xl mb-2">📋</div>
          <div className="text-3xl font-bold text-[#A89582]">
            {loading ? '...' : documents.length}
          </div>
          <div className="text-xs text-gray-500 mt-1">מסמכים במערכת</div>
        </div>

        <div className="bg-white/75 border border-[#CBBBAA] rounded-[25px] p-5 text-center shadow-sm">
          <div className="text-3xl mb-2">📅</div>
          <div className="text-base font-bold text-[#A89582] leading-tight">
            {loading ? '...' : lastUpload}
          </div>
          <div className="text-xs text-gray-500 mt-1">העלאה אחרונה</div>
        </div>

        <div
          onClick={() => navigate('/documents')}
          className="bg-gradient-to-br from-[#A89582] to-[#8f7d6d] rounded-[25px] p-5 text-center shadow-md cursor-pointer hover:scale-105 transition-transform"
        >
          <div className="text-3xl mb-2">➕</div>
          <div className="text-base font-bold text-white">הוסף מסמך</div>
          <div className="text-xs text-white/80 mt-1">בדיקה, מרשם, סיכום</div>
        </div>

        <div
          onClick={() => navigate('/doctors')}
          className="bg-white/75 border border-[#CBBBAA] rounded-[25px] p-5 text-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
        >
          <div className="text-3xl mb-2">👨‍⚕️</div>
          <div className="text-base font-bold text-[#A89582]">הרופאים שלי</div>
          <div className="text-xs text-gray-500 mt-1">אנשי קשר רפואיים</div>
        </div>

      </div>

      {/* מסמכים אחרונים */}
      <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-7 py-6 shadow-md">

        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-[#A89582]">מסמכים אחרונים</h3>
          <button
            onClick={() => navigate('/documents')}
            className="text-xs text-[#A89582] hover:text-[#8f7d6d] transition-colors"
          >
            לכל המסמכים ←
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-5">⏳ טוען...</p>
        ) : recentDocs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500 mb-4">אין מסמכים עדיין</p>
            <button
              onClick={() => navigate('/documents')}
              className="bg-[#A89582] hover:bg-[#8f7d6d] text-white px-6 py-2 rounded-full text-sm transition-colors"
            >
              העלאת מסמך ראשון
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {recentDocs.map(doc => (
              <div
                key={doc.id}
                onClick={() => navigate('/documents')}
                className="flex items-center gap-3 px-4 py-3 rounded-[18px] bg-[#CBBBAA]/20 hover:bg-[#CBBBAA]/40 cursor-pointer transition-colors"
              >
                <span className="text-2xl">📄</span>
                <div className="flex-1 text-right">
                  <div className="font-semibold text-[#3A3A3A] text-sm">
                    {doc.name || 'מסמך רפואי'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {doc.type} · {new Date(doc.createdAt).toLocaleDateString('he-IL')}
                  </div>
                </div>
                <span className="text-xs text-[#A89582]">צפייה ←</span>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* ניווט תחתון */}
      <div className="flex gap-4 flex-wrap justify-center mt-10">
        {[
          { icon: '📁', label: 'מסמכים', path: '/documents' },
          { icon: '👨‍⚕️', label: 'רופאים', path: '/doctors' },
          { icon: '👤', label: 'פרופיל', path: '/personal' },
        ].map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="w-[75px] h-[75px] rounded-full bg-[#CBBBAA] hover:bg-[#A89582] hover:text-white text-[#3A3A3A] flex flex-col items-center justify-center text-xs font-medium transition-all hover:scale-110 shadow-sm"
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
        <button
          onClick={logout}
          className="w-[75px] h-[75px] rounded-full bg-gray-300 hover:bg-gray-400 text-gray-700 flex flex-col items-center justify-center text-xs font-medium transition-all hover:scale-110 shadow-sm"
        >
          <span className="text-lg">🚪</span>
          יציאה
        </button>
      </div>

      </div>
    </div>
  )
}

export default DashboardPage
