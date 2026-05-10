import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, deleteDocument, addDocument, uploadFile, analyzeDocument } from '../services/documentService'
import { getDoctors } from '../services/doctorService'
import { getTasks, toggleTask, deleteTask, addTask } from '../services/tasksService'
import { getMembers } from '../services/familyService'
import Navbar from '../components/Navbar'

function CategoryPage() {
  const { category } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [newDoc, setNewDoc] = useState({ name: '', date: '', notes: '', fileUrl: '', subFolder: '', memberId: '', memberName: '' })
  const [doctors, setDoctors] = useState([])
  const [members, setMembers] = useState([])
  const [showDoctorShare, setShowDoctorShare] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [activeSubFolder, setActiveSubFolder] = useState(null)
  const [newSubFolder, setNewSubFolder] = useState('')
  const [showNewSubFolder, setShowNewSubFolder] = useState(false)
  const [tasks, setTasks] = useState([])

  const catDecoded = decodeURIComponent(category)
  const location = useLocation()
  const urlParams = new URLSearchParams(location.search)
  const activeMember = urlParams.get('member')
  const activeMemberName = urlParams.get('name') || ''

  useEffect(() => {
    const fetchAll = async () => {
      const [docs, docsList, allTasks, membersList] = await Promise.all([
        getDocuments(user.uid), getDoctors(user.uid), getTasks(user.uid), getMembers(user.uid)
      ])
      const filtered = docs.filter(d => {
        if (d.type !== catDecoded) return false
        if (!activeMember) return true
        if (activeMember === 'self') return !d.memberId
        return d.memberId === activeMember
      })
      setDocuments(filtered)
      setDoctors(docsList)
      setMembers(membersList)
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

  // Sub-folders derived from documents
  const subFolders = [...new Set(documents.map(d => d.subFolder).filter(Boolean))].sort()
  const hasSubFolders = subFolders.length > 0

  // Docs shown in the current view
  const visibleDocs = documents
    .filter(d => {
      if (!activeSubFolder) return true
      if (activeSubFolder === '__none__') return !d.subFolder
      return d.subFolder === activeSubFolder
    })
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))

  // Docs without any subFolder (shown under "כללי" or directly)
  const docsWithoutSub = documents.filter(d => !d.subFolder)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setAnalyzing(true)
    setAiResult(null)
    const url = await uploadFile(file)
    const analysis = await analyzeDocument(file)
    setAiResult(analysis)
    setNewDoc(prev => ({
      ...prev,
      fileUrl: url,
      name: analysis.name || file.name,
      date: analysis.date || '',
      notes: analysis.summary || '',
      analysis: analysis.analysis || '',
      subFolder: analysis.subFolder || prev.subFolder || '',
    }))
    setUploading(false)
    setAnalyzing(false)
  }

  const handleAdd = async () => {
    if (!newDoc.name || !newDoc.date) { alert('אנא מלאי שם ותאריך'); return }
    const docToSave = { ...newDoc, type: catDecoded }
    if (activeSubFolder && !newDoc.subFolder) docToSave.subFolder = activeSubFolder
    if (activeMember) { docToSave.memberId = activeMember; docToSave.memberName = activeMemberName }
    await addDocument(user.uid, docToSave)
    if (aiResult?.tasks?.length) {
      for (const task of aiResult.tasks) {
        await addTask(user.uid, { text: task.text, urgent: task.urgent, documentName: docToSave.name })
      }
    }
    const docs = await getDocuments(user.uid)
    setDocuments(docs.filter(d => {
      if (d.type !== catDecoded) return false
      if (!activeMember) return true
      if (activeMember === 'self') return !d.memberId
      return d.memberId === activeMember
    }))
    setShowAddForm(false)
    setAiResult(null)
    setNewDoc({ name: '', date: '', notes: '', fileUrl: '', subFolder: activeSubFolder || '', memberId: '', memberName: '' })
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
              className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">הורד</button>
            <button onClick={() => handleShare(selectedDoc)}
              className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">מייל</button>
            <button onClick={() => handleWhatsApp(selectedDoc)}
              className="bg-[#25D366] text-white px-4 py-2 rounded-full text-sm font-medium hover:brightness-105 transition-colors">WhatsApp</button>
            {doctors.length > 0 && (
              <button onClick={() => setShowDoctorShare(v => !v)}
                className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">
                שלח לרופא {showDoctorShare ? '▲' : '▼'}
              </button>
            )}
            <button onClick={() => handleCopy(selectedDoc)}
              className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">העתק קישור</button>
            <button onClick={() => handleDelete(selectedDoc.id)}
              className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-600 transition-colors">מחק</button>
            <button onClick={closeModal}
              className="bg-gray-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-600 transition-colors">סגור</button>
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
                <p className="text-sm text-[#3A3A3A]/70 mb-4 leading-relaxed border-b border-[#CBBBAA]/30 pb-4">{selectedDoc.notes}</p>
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

      {/* כותרת + breadcrumb */}
      <div className="flex items-center gap-2 mb-1 text-sm text-[#A89582]/70">
        <button onClick={() => navigate('/documents' + (activeMember ? '?member=' + activeMember : ''))} className="hover:text-[#A89582] transition-colors">מסמכים</button>
        <span>/</span>
        {activeSubFolder ? (
          <>
            <button onClick={() => setActiveSubFolder(null)} className="hover:text-[#A89582] transition-colors">{catDecoded}</button>
            <span>/</span>
            <span className="text-[#3A3A3A] font-medium">{activeSubFolder === '__none__' ? 'כללי' : activeSubFolder}</span>
          </>
        ) : (
          <span className="text-[#3A3A3A] font-medium">{catDecoded}</span>
        )}
      </div>

      <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">
        {activeSubFolder === '__none__' ? 'כללי' : activeSubFolder || catDecoded}
      </h2>
      <p className="text-sm text-[#A89582] mb-5">{visibleDocs.length} מסמכים</p>

      {/* כפתורים */}
      <div className="flex gap-3 mb-6 flex-wrap justify-center">
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md transition-all">
          ➕ הוסף מסמך
        </button>
        {activeSubFolder ? (
          <button onClick={() => setActiveSubFolder(null)}
            className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
            ← חזרה לתיקיות
          </button>
        ) : (
          <button onClick={() => navigate('/documents' + (activeMember ? '?member=' + activeMember : ''))}
            className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
            ← חזרה
          </button>
        )}
      </div>

      {/* טופס הוספה */}
      {showAddForm && (
        <div className="w-full max-w-md bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md px-7 py-6 mb-8">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) handleFileChange({ target: { files: [file] } }) }}
            onClick={() => document.getElementById('catFileInput').click()}
            className="border-2 border-dashed border-[#CBBBAA] rounded-2xl p-6 text-center cursor-pointer mb-4 text-[#A89582] bg-[#CBBBAA]/10 hover:bg-[#CBBBAA]/20 transition-colors"
          >
            {analyzing ? (
              <div><p className="text-3xl mb-2">🤖</p><p className="font-medium text-[#A89582]">מנתח מסמך עם AI...</p></div>
            ) : uploading ? (
              <p className="font-medium text-[#A89582]">⏳ מעלה קובץ...</p>
            ) : aiResult ? (
              <div className="text-right">
                <p className="text-green-600 font-medium mb-1">✅ הקובץ הועלה ונותח!</p>
                <p className="text-sm text-[#3A3A3A] font-medium">📁 {aiResult.category || catDecoded}</p>
                {aiResult.summary && <p className="text-sm text-[#3A3A3A]/60 mt-1">{aiResult.summary}</p>}
              </div>
            ) : (
              <div><p className="text-3xl mb-2">📁</p><p className="text-sm">גרור קובץ לכאן או לחץ לבחירה</p></div>
            )}
            <input id="catFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={handleFileChange} className="hidden" />
          </div>

          <input placeholder="שם המסמך" value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} className={inputClass} />

          <div className="mb-3">
            {subFolders.length > 0 && !showNewSubFolder && (
              <select value={newDoc.subFolder} onChange={(e) => setNewDoc({ ...newDoc, subFolder: e.target.value })} className={inputClass + ' mb-1'}>
                <option value="">סוג בדיקה (אופציונלי)</option>
                {subFolders.map(sf => <option key={sf} value={sf}>{sf}</option>)}
              </select>
            )}
            {showNewSubFolder ? (
              <div className="flex gap-2 items-center">
                <input autoFocus placeholder="סוג בדיקה חדש (למשל: MRI)"
                  value={newSubFolder} onChange={(e) => setNewSubFolder(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && newSubFolder.trim()) { setNewDoc(p => ({ ...p, subFolder: newSubFolder.trim() })); setShowNewSubFolder(false) } }}
                  className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60" />
                <button onClick={() => { if (newSubFolder.trim()) { setNewDoc(p => ({ ...p, subFolder: newSubFolder.trim() })); setShowNewSubFolder(false) } }}
                  className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors">אישור</button>
                <button onClick={() => setShowNewSubFolder(false)} className="text-[#A89582]/60 text-sm px-2 hover:text-[#A89582]">ביטול</button>
              </div>
            ) : (
              <button onClick={() => setShowNewSubFolder(true)} className="text-xs text-[#A89582] hover:underline">+ הוסף סוג בדיקה חדש</button>
            )}
            {newDoc.subFolder && !showNewSubFolder && (
              <p className="text-xs text-[#A89582] mt-1">נבחר: <strong>{newDoc.subFolder}</strong></p>
            )}
          </div>

          <input type="date" value={newDoc.date} onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })} className={inputClass} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes} onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })} className={inputClass} />

          {activeMember && activeMember !== 'self' ? (
            <div className="mb-3 flex items-center gap-2 bg-[#A89582]/10 border border-[#A89582]/30 rounded-2xl px-4 py-2.5">
              <span className="text-sm text-[#A89582]">👤</span>
              <span className="text-sm text-[#A89582] font-medium">מסמך עבור: <strong>{activeMemberName}</strong></span>
            </div>
          ) : members.length > 0 && activeMember !== 'self' && (
            <div className="mb-3">
              <label className="text-xs text-[#A89582] font-medium block mb-1.5">עבור מי?</label>
              <select
                value={newDoc.memberId || ''}
                onChange={(e) => {
                  const m = members.find(x => x.id === e.target.value)
                  setNewDoc(p => ({ ...p, memberId: e.target.value || '', memberName: m?.name || '' }))
                }}
                className={inputClass}
              >
                <option value="">אני (עצמי)</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name} · {m.relation}</option>)}
              </select>
            </div>
          )}

          <div className="flex gap-3 justify-center mt-2">
            <button onClick={handleAdd} disabled={uploading || analyzing}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">שמור</button>
            <button onClick={() => { setShowAddForm(false); setShowNewSubFolder(false); setNewSubFolder(''); setAiResult(null); setNewDoc({ name: '', date: '', notes: '', fileUrl: '', subFolder: activeSubFolder || '', memberId: '', memberName: '' }) }}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">ביטול</button>
          </div>
        </div>
      )}

      {/* תצוגת תת-תיקיות (רמה 2) */}
      {!activeSubFolder && hasSubFolders ? (
        <div className="w-full max-w-3xl">
          <div className="flex gap-6 flex-wrap justify-center">
            {subFolders.map(sf => {
              const count = documents.filter(d => d.subFolder === sf).length
              const latest = documents.filter(d => d.subFolder === sf).sort((a,b) => new Date(b.date||0)-new Date(a.date||0))[0]
              return (
                <div key={sf}
                  onClick={() => setActiveSubFolder(sf)}
                  className="w-[170px] h-[170px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
                >
                  <span className="text-2xl mb-2">📂</span>
                  <p className="text-sm font-bold text-[#3A3A3A] mb-1">{sf}</p>
                  <p className="text-xs text-[#A89582]">{count} מסמכים</p>
                  {latest && <p className="text-[10px] text-[#3A3A3A]/40 mt-1">{latest.date}</p>}
                </div>
              )
            })}
            {docsWithoutSub.length > 0 && (
              <div
                onClick={() => setActiveSubFolder('__none__')}
                className="w-[170px] h-[170px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
              >
                <span className="text-2xl mb-2">📄</span>
                <p className="text-sm font-bold text-[#3A3A3A] mb-1">כללי</p>
                <p className="text-xs text-[#A89582]">{docsWithoutSub.length} מסמכים</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* תצוגת מסמכים ממוינים לפי תאריך (רמה 3) */
        <div className="w-full max-w-2xl">
          {visibleDocs.length === 0 ? (
            <div className="bg-white/75 border border-[#CBBBAA] rounded-[30px] shadow-md p-10 text-center">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-[#A89582] font-medium">אין מסמכים</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visibleDocs.map(doc => (
                <div key={doc.id}
                  onClick={() => { setSelectedDoc(doc); setShowAnalysis(false) }}
                  className="flex items-center gap-4 bg-white/80 border border-[#CBBBAA] rounded-2xl px-5 py-4 cursor-pointer hover:bg-[#E8DED2] hover:shadow-sm transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-[#CBBBAA]/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">📄</span>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-sm font-semibold text-[#3A3A3A]">{doc.name}</p>
                    {doc.memberName && <p className="text-xs text-[#A89582]/80 mt-0.5">עבור: {doc.memberName}</p>}
                    {doc.notes && <p className="text-xs text-[#3A3A3A]/50 mt-0.5 line-clamp-1">{doc.notes}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-medium text-[#A89582]">{doc.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* משימות לביצוע */}
      {tasks.length > 0 && (
        <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-7 py-6 shadow-md mt-8">
          <h3 className="text-base font-bold text-[#A89582] mb-4">משימות לביצוע</h3>
          <div className="flex flex-col gap-2">
            {tasks.map(task => (
              <div key={task.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors ${
                  task.completed ? 'bg-gray-50 opacity-60' : task.urgent ? 'bg-red-50 border border-red-100' : 'bg-[#CBBBAA]/10'
                }`}
              >
                <button onClick={() => handleToggleTask(task)}
                  className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    task.completed ? 'bg-[#A89582] border-[#A89582] text-white' : 'border-[#CBBBAA] hover:border-[#A89582]'
                  }`}>
                  {task.completed && <span className="text-xs">✓</span>}
                </button>
                <div className="flex-1 text-right">
                  <p className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-[#3A3A3A]'}`}>{task.text}</p>
                  {task.documentName && <p className="text-xs text-[#A89582]/70 mt-0.5">מתוך: {task.documentName}</p>}
                </div>
                {task.urgent && !task.completed && <span className="text-xs text-red-400 font-medium flex-shrink-0">דחוף</span>}
                <button onClick={() => handleDeleteTask(task.id)} className="text-gray-300 hover:text-red-400 transition-colors text-sm flex-shrink-0">✕</button>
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
