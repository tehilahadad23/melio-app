import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments } from '../services/documentService'
import { getTasks, toggleTask, deleteTask } from '../services/tasksService'
import Navbar from '../components/Navbar'

function DashboardPage() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])

  const today = new Date().toLocaleDateString('he-IL', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  useEffect(() => {
    const fetchAll = async () => {
      if (user) {
        const [docs, taskList] = await Promise.all([getDocuments(user.uid), getTasks(user.uid)])
        setDocuments(docs)
        setTasks(taskList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
        setLoading(false)
      }
    }
    fetchAll()
  }, [user])

  const handleToggleTask = async (task) => {
    await toggleTask(task.id, !task.completed)
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
  }

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId)
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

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
      <div className="w-full max-w-3xl mb-6 text-right">
        <h2 className="text-2xl font-bold text-[#3A3A3A]">
          שלום, <span className="text-[#A89582]">{userProfile?.firstName || 'משתמש'}</span>
        </h2>
        <p className="text-sm text-[#A89582]/70 mt-0.5">ברוכה הבאה לאזור האישי שלך</p>
      </div>

      {/* סטטיסטיקות */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-3xl mb-4">
        <div className="bg-white/80 border-r-4 border-[#A89582] rounded-2xl px-5 py-4 shadow-sm flex items-center gap-4">
          <div className="flex-1 text-right">
            <div className="text-2xl font-bold text-[#3A3A3A]">{loading ? '—' : documents.length}</div>
            <div className="text-xs text-[#A89582] mt-0.5 font-medium">מסמכים במערכת</div>
          </div>
        </div>
        <div className="bg-white/80 border-r-4 border-[#CBBBAA] rounded-2xl px-5 py-4 shadow-sm flex items-center gap-4">
          <div className="flex-1 text-right">
            <div className="text-sm font-bold text-[#3A3A3A] leading-snug">{loading ? '—' : lastUpload}</div>
            <div className="text-xs text-[#A89582] mt-0.5 font-medium">העלאה אחרונה</div>
          </div>
        </div>
      </div>

      {/* פעולות מהירות */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-3xl mb-8">
        <button
          onClick={() => navigate('/documents')}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white rounded-2xl px-5 py-4 text-right shadow-sm hover:shadow-md hover:brightness-105 transition-all"
        >
          <div className="text-sm font-semibold">הוסף מסמך</div>
          <div className="text-xs text-white/70 mt-0.5">בדיקה, מרשם, סיכום</div>
        </button>
        <button
          onClick={() => navigate('/doctors')}
          className="bg-white/80 border border-[#CBBBAA] text-right rounded-2xl px-5 py-4 shadow-sm hover:shadow-md hover:bg-white transition-all"
        >
          <div className="text-sm font-semibold text-[#3A3A3A]">הרופאים שלי</div>
          <div className="text-xs text-[#A89582] mt-0.5">אנשי קשר רפואיים</div>
        </button>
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

      {/* משימות */}
      {tasks.length > 0 && (
        <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-7 py-6 shadow-md mt-6">
          <h3 className="text-lg font-bold text-[#A89582] mb-4">משימות לביצוע</h3>
          <div className="flex flex-col gap-2">
            {tasks.map(task => (
              <div
                key={task.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors ${
                  task.completed ? 'bg-gray-50 opacity-60' : task.urgent ? 'bg-red-50 border border-red-100' : 'bg-[#CBBBAA]/10'
                }`}
              >
                <button
                  onClick={() => handleToggleTask(task)}
                  className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    task.completed
                      ? 'bg-[#A89582] border-[#A89582] text-white'
                      : 'border-[#CBBBAA] hover:border-[#A89582]'
                  }`}
                >
                  {task.completed && <span className="text-xs">✓</span>}
                </button>
                <div className="flex-1 text-right">
                  <p className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-[#3A3A3A]'}`}>
                    {task.text}
                  </p>
                  {task.documentName && (
                    <p className="text-xs text-[#A89582]/70 mt-0.5">מתוך: {task.documentName}</p>
                  )}
                </div>
                {task.urgent && !task.completed && (
                  <span className="text-xs text-red-400 font-medium flex-shrink-0">דחוף</span>
                )}
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors text-sm flex-shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      </div>
    </div>
  )
}

export default DashboardPage
