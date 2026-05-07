import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logout } from '../services/authService'
import { getDocuments } from '../services/documentService'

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

  const recentDocs = documents.slice(-3).reverse()

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">

      {/* סרגל ניווט עליון */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-teal-700">Melio</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">{today}</span>
            <button
              onClick={logout}
              className="text-sm text-slate-500 hover:text-red-500 transition-colors"
            >
              התנתקות
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* ברכה */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-slate-800 mb-1">
            שלום, {userProfile?.firstName} 👋
          </h2>
          <p className="text-slate-500">ברוכה הבאה לאזור האישי שלך</p>
        </div>

        {/* כרטיסי סטטיסטיקה */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-2xl">
                📋
              </div>
              <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded-full">
                סה"כ
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-800 mb-1">
              {loading ? '...' : documents.length}
            </div>
            <div className="text-sm text-slate-500">מסמכים במערכת</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-2xl">
                📅
              </div>
              <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded-full">
                אחרון
              </span>
            </div>
            <div className="text-lg font-bold text-slate-800 mb-1">
              {loading ? '...' : documents.length > 0
                ? new Date(documents[documents.length - 1].createdAt)
                  .toLocaleDateString('he-IL')
                : 'אין מסמכים'}
            </div>
            <div className="text-sm text-slate-500">מסמך אחרון שהועלה</div>
          </div>

          <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl p-6 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl mb-4">
              ➕
            </div>
            <div className="text-white font-bold text-lg mb-1">
              הוספת מסמך חדש
            </div>
            <div className="text-teal-100 text-sm mb-4">
              העלי בדיקה, מרשם או סיכום רופא
            </div>
            <button
              onClick={() => navigate('/documents')}
              className="bg-white text-teal-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-teal-50 transition-colors"
            >
              להעלאה ←
            </button>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-2xl">
                👨‍⚕️
              </div>
            </div>
            <div className="text-lg font-bold text-slate-800 mb-1">
              הרופאים שלי
            </div>
            <div className="text-sm text-slate-500 mb-4">
              ניהול אנשי הקשר הרפואיים
            </div>
            <button
              onClick={() => navigate('/doctors')}
              className="bg-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-purple-700 transition-colors"
            >
              לרופאים ←
            </button>
          </div>

        </div>

        {/* מסמכים אחרונים */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800">מסמכים אחרונים</h3>
            <button
              onClick={() => navigate('/documents')}
              className="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              לכל המסמכים ←
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400">
              <div className="text-4xl mb-3">⏳</div>
              <p>טוען מסמכים...</p>
            </div>
          ) : recentDocs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="font-medium text-slate-600 mb-1">אין מסמכים עדיין</p>
              <p className="text-sm">התחילי בהעלאת המסמך הרפואי הראשון שלך</p>
              <button
                onClick={() => navigate('/documents')}
                className="mt-4 bg-teal-600 text-white text-sm font-semibold px-6 py-2 rounded-xl hover:bg-teal-700 transition-colors"
              >
                העלאת מסמך ראשון
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-2xl flex-shrink-0">
                    📄
                  </div>
                  <div className="flex-1 text-right">
                    <div className="font-semibold text-slate-800">
                      {doc.name || doc.title || 'מסמך רפואי'}
                    </div>
                    <div className="text-sm text-slate-500">
                      {new Date(doc.createdAt).toLocaleDateString('he-IL')}
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('/documents')}
                    className="text-sm text-teal-600 hover:text-teal-700 font-medium flex-shrink-0"
                  >
                    צפייה ←
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default DashboardPage