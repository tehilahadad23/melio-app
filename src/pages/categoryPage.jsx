import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, deleteDocument, addDocument, uploadFile } from '../services/documentService'
import { getDoctors } from '../services/doctorService'
import { getTasks, toggleTask, deleteTask } from '../services/tasksService'
import Navbar from '../components/Navbar'

function CategoryPage() {
  const { category } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [newDoc, setNewDoc] = useState({ name: '', date: '', notes: '', fileUrl: '', subFolder: '' })
  const [doctors, setDoctors] = useState([])
  const [showDoctorShare, setShowDoctorShare] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [activeSubFolder, setActiveSubFolder] = useState(null)
  const [dateSort, setDateSort] = useState('desc')
  const [newSubFolder, setNewSubFolder] = useState('')
  const [showNewSubFolder, setShowNewSubFolder] = useState(false)
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    const fetchAll = async () => {
      const [docs, docsList, allTasks] = await Promise.all([
        getDocuments(user.uid), getDoctors(user.uid), getTasks(user.uid)
      ])
      const filtered = docs.filter(d => d.type === decodeURIComponent(category))
      setDocuments(filtered)
      setDoctors(docsList)
      const docNames = new Set(filtered.map(d => d.name))
      setTasks(allTasks.filter(t => docNames.has(t.documentName)))
    }
    fetchAll()
  }, [user, category])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeModal() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const subFolders = [...new Set(documents.map(d => d.subFolder).filter(Boolean))].sort()

  const filteredDocs = documents
    .filter(d => {
      const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || (d.date || '').includes(search)
      const matchSub = !activeSubFolder || d.subFolder === activeSubFolder
      return matchSearch && matchSub
    })
    .sort((a, b) => {
      const da = new Date(a.date || 0), db = new Date(b.date || 0)
      return dateSort === 'desc' ? db - da : da - db
    })

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const url = await uploadFile(file)
    setNewDoc(prev => ({ ...prev, fileUrl: url, name: file.name }))
    setUploading(false)
  }

  const handleAdd = async () => {
    if (!newDoc.name || !newDoc.date) { alert('אנא מלאי שם ותאריך'); return }
    await addDocument(user.uid, { ...newDoc, type: decodeURIComponent(category) })
    const docs = await getDocuments(user.uid)
    setDocuments(docs.filter(d => d.type === decodeURIComponent(category)))
    setShowAddForm(false)
    setNewDoc({ name: '', date: '', notes: '', fileUrl: '', subFolder: '' })
    setShowNewSubFolder(false)
    setNewSubFolder('')
  }

  const handleDelete = async (docId) => {
    await deleteDocument(docId)
    setDocuments(documents.filter(d => d.id !== docId))
    setSelectedDoc(null)
  }

  const handleDownload = async (fileUrl, fileName) => {
    const response = await fetch(fileUrl)
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = fileName; a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleShare = (doc) => {
    window.open('mailto:?subject=' + encodeURIComponent('מסמך מ-Melio') + '&body=' + encodeURIComponent(doc.name + ': ' + doc.fileUrl))
  }

  const handleWhatsApp = (doc) => {
    window.open('https://wa.me/?text=' + encodeURIComponent('מסמך מ-Melio\n' + doc.name + ': ' + doc.fileUrl))
  }

  const handleDoctorShare = (doc, doctor) => {
    window.open('mailto:' + doctor.email + '?subject=' + encodeURIComponent('מסמך רפואי מ-Melio') + '&body=' + encodeURIComponent(doc.name + ': ' + doc.fileUrl))
    setShowDoctorShare(false)
  }

  const handleCopy = (doc) => {
    navigator.clipboard.writeText(doc.fileUrl)
    alert('הקישור הועתק!')
  }

  const closeModal = () => { setSelectedDoc(null); setShowDoctorShare(false); setShowAnalysis(false) }

  const handleToggleTask = async (task) => {
    await toggleTask(task.id, !task.completed)
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
  }

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId)
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all mb-3"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">

      {/* מודל צפייה */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col" onClick={closeModal}>
          <div className="flex gap-2 p-4 bg-white/10 justify-center flex-wrap" onClick={e => e.stopPropagation()}>
            <button onClick={() => handleDownload(selectedDoc.fileUrl, selectedDoc.name)}
              className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
              הורד
            </button>
            <button onClick={() => handleShare(selectedDoc)}
              className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
              מייל
            </button>
            <button onClick={() => handleWhatsApp(selectedDoc)}
              className="bg-[#25D366] text-white px-4 py-2 rounded-full text-sm font-medium hover:brightness-105 transition-colors">
              WhatsApp
            </button>
            {doctors.length > 0 && (
              <button onClick={() => setShowDoctorShare(v => !v)}
                className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">
                שלח לרופא {showDoctorShare ? '▲' : '▼'}
              </button>
            )}
            <button onClick={() => handleCopy(selectedDoc)}
              className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">
              העתק קישור
            </button>
            <button onClick={() => handleDelete(selectedDoc.id)}
              className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-600 transition-colors">
              מחק
            </button>
            <button onClick={closeModal}
              className="bg-gray-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-600 transition-colors">
              סגור
            </button>
          </div>

          {showDoctorShare && (
            <div className="flex justify-center px-4 py-2 bg-white/5" onClick={e => e.stopPropagation()}>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {doctors.map(d => (
                  <button key={d.id} onClick={() => handleDoctorShare(selectedDoc, d)}
                    className="bg-white/90 text-[#3A3A3A] px-4 py-2 rounded-full text-sm hover:bg-white transition-colors">
                    {d.name}{d.specialty ? ` · ${d.specialty}` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 flex items-center justify-center overflow-y-auto py-6" onClick={e => e.stopPropagation()}>
            <div className="bg-white/90 border border-[#CBBBAA] rounded-[30px] p-7 shadow-xl w-full max-w-lg mx-4" dir="rtl">
              <p className="text-lg text-[#A89582] font-semibold mb-1">📄 {selectedDoc.name}</p>
              {selectedDoc.subFolder && (
                <span className="inline-block text-xs bg-[#CBBBAA]/30 text-[#A89582] px-3 py-0.5 rounded-full mb-2">{selectedDoc.subFolder}</span>
              )}
              <p className="text-[#3A3A3A]/50 text-sm mb-4">{selectedDoc.date}</p>

              {selectedDoc.notes && (
                <p className="text-sm text-[#3A3A3A]/70 mb-4 leading-relaxed border-b border-[#CBBBAA]/30 pb-4">
                  {selectedDoc.notes}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => window.open('https://docs.google.com/viewer?url=' + encodeURIComponent(selectedDoc.fileUrl), '_blank')}
                  className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2 rounded-full text-sm font-medium hover:shadow-md transition-all">
                  פתח לצפייה
                </button>
                {selectedDoc.analysis && (
                  <button onClick={() => setShowAnalysis(v => !v)}
                    className="border border-[#A89582] text-[#A89582] px-5 py-2 rounded-full text-sm font-medium hover:bg-[#A89582]/10 transition-all">
                    {showAnalysis ? 'הסתר ניתוח' : 'ניתוח מסמך'}
                  </button>
                )}
              </div>

              {showAnalysis && selectedDoc.analysis && (
                <div className="bg-[#F5F1EC] rounded-2xl p-4 text-sm text-[#3A3A3A] leading-relaxed">
                  <p className="font-semibold text-[#A89582] mb-2 text-xs uppercase tracking-wide">ניתוח AI</p>
                  {selectedDoc.analysis}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* כותרת */}
      <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">
        {decodeURIComponent(category)}
      </h2>
      <p className="text-sm text-[#A89582] mb-5">{documents.length} מסמכים</p>

      {/* חיפוש + כפתורים */}
      <div className="flex gap-3 mb-4 flex-wrap justify-center">
        <input
          type="text"
          placeholder="חיפוש לפי שם או תאריך..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-[#CBBBAA] rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 min-w-[200px] transition-all"
        />
        <button onClick={() => setDateSort(s => s === 'desc' ? 'asc' : 'desc')}
          className="border border-[#CBBBAA] text-[#A89582] px-4 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
          {dateSort === 'desc' ? 'חדש → ישן' : 'ישן → חדש'}
        </button>
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md transition-all">
          ➕ הוסף
        </button>
        <button onClick={() => navigate(-1)}
          className="border border-[#CBBBAA] text-[#3A3A3A] px-4 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
          ← חזרה
        </button>
      </div>

      {/* פילטר תת-תיקיות */}
      {subFolders.length > 0 && (
        <div className="flex gap-2 flex-wrap justify-center mb-5">
          <button
            onClick={() => setActiveSubFolder(null)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              !activeSubFolder ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'
            }`}
          >
            הכל
          </button>
          {subFolders.map(sf => (
            <button
              key={sf}
              onClick={() => setActiveSubFolder(sf === activeSubFolder ? null : sf)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeSubFolder === sf ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'
              }`}
            >
              {sf}
            </button>
          ))}
        </div>
      )}

      {/* טופס הוספה */}
      {showAddForm && (
        <div className="w-full max-w-md bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md px-7 py-6 mb-8">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) handleFileChange({ target: { files: [file] } }) }}
            onClick={() => document.getElementById('catFileInput').click()}
            className="border-2 border-dashed border-[#CBBBAA] rounded-2xl p-6 text-center cursor-pointer mb-4 text-[#A89582] bg-[#CBBBAA]/10 hover:bg-[#CBBBAA]/20 transition-colors"
          >
            {uploading ? '⏳ מעלה קובץ...' : newDoc.fileUrl ? '✅ הקובץ הועלה!' : '📁 גרור קובץ לכאן או לחץ לבחירה'}
            <input id="catFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileChange} className="hidden" />
          </div>

          <input placeholder="שם המסמך" value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} className={inputClass} />

          {/* בחירת תת-תיקייה */}
          <div className="mb-3">
            {subFolders.length > 0 && !showNewSubFolder && (
              <select
                value={newDoc.subFolder}
                onChange={(e) => setNewDoc({ ...newDoc, subFolder: e.target.value })}
                className={inputClass + ' mb-1'}
              >
                <option value="">סוג בדיקה (אופציונלי)</option>
                {subFolders.map(sf => <option key={sf} value={sf}>{sf}</option>)}
              </select>
            )}
            {showNewSubFolder ? (
              <div className="flex gap-2 items-center">
                <input
                  autoFocus
                  placeholder="סוג בדיקה חדש (למשל: MRI)"
                  value={newSubFolder}
                  onChange={(e) => setNewSubFolder(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newSubFolder.trim()) {
                      setNewDoc(prev => ({ ...prev, subFolder: newSubFolder.trim() }))
                      setShowNewSubFolder(false)
                    }
                  }}
                  className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60"
                />
                <button
                  onClick={() => { if (newSubFolder.trim()) { setNewDoc(prev => ({ ...prev, subFolder: newSubFolder.trim() })); setShowNewSubFolder(false) } }}
                  className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors"
                >אישור</button>
                <button onClick={() => setShowNewSubFolder(false)} className="text-[#A89582]/60 text-sm px-2 hover:text-[#A89582]">ביטול</button>
              </div>
            ) : (
              <button onClick={() => setShowNewSubFolder(true)} className="text-xs text-[#A89582] hover:underline">
                + הוסף סוג בדיקה חדש
              </button>
            )}
            {newDoc.subFolder && !showNewSubFolder && (
              <p className="text-xs text-[#A89582] mt-1">נבחר: <strong>{newDoc.subFolder}</strong></p>
            )}
          </div>

          <input type="date" value={newDoc.date}
            onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })} className={inputClass} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
            onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })} className={inputClass} />

          <div className="flex gap-3 justify-center mt-2">
            <button onClick={handleAdd} disabled={uploading}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">
              שמור
            </button>
            <button onClick={() => { setShowAddForm(false); setShowNewSubFolder(false); setNewSubFolder('') }}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* רשימת מסמכים */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white/75 border border-[#CBBBAA] rounded-[30px] shadow-md p-10 text-center">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-[#A89582] font-medium">אין מסמכים בקטגוריה זו</p>
        </div>
      ) : (
        <div className="flex gap-5 flex-wrap justify-center">
          {filteredDocs.map(doc => (
            <div key={doc.id}
              onClick={() => { setSelectedDoc(doc); setShowAnalysis(false) }}
              className="w-[160px] h-[160px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-4 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
            >
              <span className="text-xl mb-1">📄</span>
              <p className="text-xs font-semibold text-[#3A3A3A] leading-tight mb-1 line-clamp-2">{doc.name}</p>
              {doc.subFolder && <p className="text-[10px] text-[#A89582] mb-0.5">{doc.subFolder}</p>}
              <p className="text-[10px] text-[#3A3A3A]/50">{doc.date}</p>
            </div>
          ))}
        </div>
      )}

      {/* משימות לביצוע */}
      {tasks.length > 0 && (
        <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-7 py-6 shadow-md mt-8">
          <h3 className="text-base font-bold text-[#A89582] mb-4">משימות לביצוע</h3>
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
                    task.completed ? 'bg-[#A89582] border-[#A89582] text-white' : 'border-[#CBBBAA] hover:border-[#A89582]'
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

export default CategoryPage
