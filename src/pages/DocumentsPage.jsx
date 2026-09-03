import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, addDocument } from '../services/documentService'
import { getDoctors } from '../services/doctorService'
import { addTask } from '../services/tasksService'
import { getMembers } from '../services/familyService'
import Navbar from '../components/Navbar'
import ShareMenu from '../components/ShareMenu'
import AddDocumentForm from '../components/documents/AddDocumentForm'
import MemberFilter from '../components/documents/MemberFilter'
import CategoryCircle from '../components/documents/CategoryCircle'

const DEFAULT_TYPES = ['בדיקות מעבדה', 'דימות', 'תרופות', 'סיכומי ביקורים', 'הפניות', 'אחר']
const TYPE_ICONS    = { 'בדיקות דם': '🩸', 'דימות': '🔬', 'תרופות': '💊', 'סיכומי ביקורים': '📋', 'הפניות': '📨', 'אחר': '📄' }

export default function DocumentsPage() {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()

  const [documents, setDocuments]         = useState([])
  const [doctors,   setDoctors]           = useState([])
  const [members,   setMembers]           = useState([])
  const [docTypes,  setDocTypes]          = useState(() => JSON.parse(localStorage.getItem('docTypes') || 'null') || DEFAULT_TYPES)
  const [search,    setSearch]            = useState('')
  const [showForm,  setShowForm]          = useState(false)
  const [shareData, setShareData]         = useState(null)
  const [activeMember,     setActiveMember]     = useState(null)
  const [activeMemberName, setActiveMemberName] = useState('')
  const [toast, setToast] = useState(null)

  // סנכרון פילטר משפחה עם URL
  useEffect(() => {
    const p = new URLSearchParams(location.search)
    setActiveMember(p.get('member') || null)
    setActiveMemberName(p.get('name') || '')
  }, [location.search])

  // טעינת נתונים מ-Firebase
  useEffect(() => {
    Promise.all([getDocuments(user.uid), getDoctors(user.uid), getMembers(user.uid)])
      .then(([docs, docs2, membersList]) => {
        setDocuments(docs)
        setDoctors(docs2)
        setMembers(membersList)
      })
  }, [user])

  const addCategory = (name) => {
    const updated = [...docTypes, name]
    setDocTypes(updated)
    localStorage.setItem('docTypes', JSON.stringify(updated))
  }

// Saves the document and returns true on success.
const saveDocument = async (doc) => {
  try {
    await addDocument(user.uid, doc)
    setDocuments(await getDocuments(user.uid))
    return true
  } catch (error) {
    console.error('Failed to save document:', error)
    return false
  }
}

// Tasks are optional - a failure here must not affect the document.
const saveTasks = async (tasks, documentName) => {
  const validTasks = tasks.filter(task => task.text)

  try {
    for (const task of validTasks) {
      await addTask(user.uid, { ...task, documentName })
    }
  } catch (error) {
    console.error('Failed to save tasks:', error)
  }
}

const showToast = (type, message) => {
  setToast({ type, message })
  setTimeout(() => setToast(null), 3000)
}

const handleSave = async (doc, tasks) => {
  const saved = await saveDocument(doc)

  if (!saved) {
    showToast('error', 'שגיאה בשמירת המסמך')
    return
  }

  await saveTasks(tasks, doc.name)
  setShowForm(false)
  showToast('success', 'המסמך נשמר בהצלחה')
}

  const handleShare = (type) => {
    const docs = filteredDocs.filter(d => d.type === type && d.fileUrl)
    if (!docs.length) { alert('אין מסמכים לשיתוף'); return }
    setShareData({ urls: docs.map(d => d.fileUrl), names: docs.map(d => d.name) })
  }

  const filteredDocs = documents.filter(d => {
    if (!d.name.toLowerCase().includes(search.toLowerCase())) return false
    if (!activeMember) return true
    if (activeMember === 'self') return !d.memberId
    return d.memberId === activeMember
  })

  const countByType = (type) => filteredDocs.filter(d => d.type === type).length

  const categoryUrl = (type) =>
    '/category/' + encodeURIComponent(type) + (activeMember ? '?member=' + activeMember : '')

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      {toast && (
  <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50">
    <div className={`px-6 py-3 rounded-full shadow-lg text-sm font-medium ${
      toast.type === 'success'
        ? 'bg-white border border-green-200 text-green-700'
        : 'bg-white border border-red-200 text-red-600'
    }`}>
      {toast.type === 'success' ? '✅' : '❌'} {toast.message}
    </div>
  </div>
)}

      {shareData && <ShareMenu {...shareData} doctors={doctors} onClose={() => setShareData(null)} />}

      <div className="flex flex-col items-center px-5 pt-8 pb-20">

        <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">המסמכים שלי</h2>
        <p className="text-sm text-[#A89582] mb-6">{documents.length} מסמכים במערכת</p>

        {/* חיפוש + כפתור הוספה */}
        <div className="flex gap-3 mb-6 flex-wrap justify-center">
          <input
            type="text" placeholder="🔍 חיפוש מסמך..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="border border-[#CBBBAA] rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 min-w-[220px] transition-all"
          />
          <button onClick={() => setShowForm(v => !v)}
            className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md hover:scale-105 transition-all">
            ➕ הוסף מסמך
          </button>
        </div>

        {showForm && (
          <AddDocumentForm
            docTypes={docTypes}
            members={members}
            activeMember={activeMember}
            activeMemberName={activeMemberName}
            onAddCategory={addCategory}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        )}

        <MemberFilter members={members} activeMember={activeMember} onSelect={setActiveMember} />

        {/* עיגולי קטגוריות */}
        <div className="flex gap-8 flex-wrap justify-center mt-4">
          {docTypes.map(type => (
            <CategoryCircle
              key={type}
              type={type}
              icon={TYPE_ICONS[type] || '📂'}
              count={countByType(type)}
              onClick={() => navigate(categoryUrl(type))}
              onShare={() => handleShare(type)}
            />
          ))}
        </div>

      </div>
    </div>
  )
}
