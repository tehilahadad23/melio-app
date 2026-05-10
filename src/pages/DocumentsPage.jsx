import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDocuments, addDocument, deleteDocument, uploadFile, analyzeDocument } from '../services/documentService'
import { useNavigate, useLocation } from 'react-router-dom'
import { getDoctors } from '../services/doctorService'
import { addTask } from '../services/tasksService'
import { getMembers } from '../services/familyService'
import Navbar from '../components/Navbar'

const DEFAULT_TYPES = ["בדיקות דם", "דימות", "תרופות", "סיכומי ביקורים", "הפניות", "אחר"]

const TYPE_ICONS = {
  "בדיקות דם": "🩸", "דימות": "🔬", "תרופות": "💊",
  "סיכומי ביקורים": "📋", "הפניות": "📨", "אחר": "📄"
}

function ShareMenu({ urls, names, onClose, doctors = [] }) {
  const [showDoctors, setShowDoctors] = useState(false)
  const allLinks = urls.map((url, i) => names[i] + ': ' + url).join('\n')
  const text = 'מסמכים רפואיים מ-Melio:\n' + allLinks

  const handleEmail = () => {
    window.open('mailto:?subject=' + encodeURIComponent('מסמכים רפואיים מ-Melio') + '&body=' + encodeURIComponent(text))
    onClose()
  }
  const handleWhatsApp = () => {
    window.open('https://wa.me/?text=' + encodeURIComponent(text))
    onClose()
  }
  const handleDoctorShare = (doctor) => {
    window.open('mailto:' + doctor.email + '?subject=' + encodeURIComponent('מסמכים רפואיים מ-Melio') + '&body=' + encodeURIComponent(text))
    onClose()
  }
  const handleCopy = () => {
    navigator.clipboard.writeText(allLinks)
    alert('הקישורים הועתקו!')
    onClose()
  }

  const btnClass = "w-full py-3 rounded-full font-medium transition-all text-sm"

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white/97 border border-[#CBBBAA] rounded-[30px] p-7 flex flex-col gap-3 min-w-[280px] text-center shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="text-base font-bold text-[#3A3A3A] mb-1">שיתוף מסמכים</h3>

        <button onClick={handleWhatsApp}
          className={btnClass + " bg-[#25D366] text-white hover:brightness-105 hover:shadow-md"}>
          WhatsApp שתף ב
        </button>
        <button onClick={handleEmail}
          className={btnClass + " bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white hover:shadow-md"}>
          שלח במייל
        </button>

        {doctors.length > 0 && (
          <div>
            <button
              onClick={() => setShowDoctors(v => !v)}
              className={btnClass + " border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]"}
            >
              שלח לרופא {showDoctors ? '▲' : '▼'}
            </button>
            {showDoctors && (
              <div className="mt-2 flex flex-col gap-1.5 text-right">
                {doctors.map(d => (
                  <button
                    key={d.id}
                    onClick={() => handleDoctorShare(d)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F1EC] hover:bg-[#E8DED2] transition-colors text-sm"
                  >
                    <span className="font-medium text-[#3A3A3A]">{d.name}</span>
                    {d.specialty && <span className="text-[#A89582] text-xs mr-2">{d.specialty}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button onClick={handleCopy}
          className={btnClass + " border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]"}>
          העתק קישור
        </button>
        <button onClick={onClose}
          className="text-sm text-[#A89582]/60 hover:text-[#A89582] pt-1 transition-colors">
          ביטול
        </button>
      </div>
    </div>
  )
}

function DocumentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [shareData, setShareData] = useState(null)
  const [newDoc, setNewDoc] = useState({ name: '', type: '', date: '', notes: '', fileUrl: '', memberId: '', memberName: '' })
  const [docTypes, setDocTypes] = useState(() => {
    const saved = localStorage.getItem('docTypes')
    return saved ? JSON.parse(saved) : DEFAULT_TYPES
  })
  const [newCategory, setNewCategory] = useState('')
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [doctors, setDoctors] = useState([])
  const [members, setMembers] = useState([])
  const [activeMember, setActiveMember] = useState(null)
  const [activeMemberName, setActiveMemberName] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const memberParam = params.get('member')
    const nameParam = params.get('name')
    if (memberParam) { setActiveMember(memberParam); setActiveMemberName(nameParam || '') }

    const fetchAll = async () => {
      const [docs, docs2, membersList] = await Promise.all([
        getDocuments(user.uid), getDoctors(user.uid), getMembers(user.uid)
      ])
      setDocuments(docs)
      setDoctors(docs2)
      setMembers(membersList)
      if (memberParam) {
        const found = membersList.find(m => m.id === memberParam)
        if (found) setActiveMemberName(found.name)
      }
    }
    fetchAll()
  }, [user])

  const handleAddCategory = () => {
    if (!newCategory.trim()) return
    const updated = [...docTypes, newCategory.trim()]
    setDocTypes(updated)
    localStorage.setItem('docTypes', JSON.stringify(updated))
    setNewCategory('')
    setShowAddCategory(false)
  }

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
      ...prev, fileUrl: url,
      name: analysis.name || file.name,
      type: analysis.category,
      date: analysis.date,
      notes: analysis.summary,
      analysis: analysis.analysis || '',
      subFolder: analysis.subFolder || ''
    }))
    setUploading(false)
    setAnalyzing(false)
  }

  const handleAdd = async () => {
    if (!newDoc.name || !newDoc.type || !newDoc.date) { alert('אנא מלאי את כל השדות'); return }
    const docToSave = activeMember && activeMember !== 'self'
      ? { ...newDoc, memberId: activeMember, memberName: activeMemberName }
      : newDoc
    await addDocument(user.uid, docToSave)
    if (aiResult?.tasks?.length) {
      for (const task of aiResult.tasks) {
        await addTask(user.uid, { text: task.text, urgent: task.urgent, documentName: docToSave.name })
      }
    }
    const docs = await getDocuments(user.uid)
    setDocuments(docs)
    setShowAddForm(false)
    setAiResult(null)
    setNewDoc({ name: '', type: '', date: '', notes: '', fileUrl: '', memberId: '', memberName: '' })
  }

  const shareCategory = (type) => {
    const docs = filteredDocs.filter(d => d.type === type && d.fileUrl)
    if (docs.length === 0) { alert('אין מסמכים לשיתוף'); return }
    setShareData({ urls: docs.map(d => d.fileUrl), names: docs.map(d => d.name) })
  }

  const filteredDocs = documents.filter(d => {
    const nameMatch = d.name.toLowerCase().includes(search.toLowerCase())
    if (!nameMatch) return false
    if (!activeMember) return true
    if (activeMember === 'self') return !d.memberId
    return d.memberId === activeMember
  })

  const groupedDocs = docTypes.reduce((acc, type) => {
    acc[type] = filteredDocs.filter(d => d.type === type)
    return acc
  }, {})

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      {shareData && (
        <ShareMenu urls={shareData.urls} names={shareData.names} doctors={doctors} onClose={() => setShareData(null)} />
      )}

      <div className="flex flex-col items-center px-5 pt-8 pb-20">
      <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">המסמכים שלי</h2>
      <p className="text-sm text-[#A89582] mb-6">{documents.length} מסמכים במערכת</p>

      {/* שורת חיפוש + כפתורים */}
      <div className="flex gap-3 mb-6 flex-wrap justify-center">
        <input
          id="searchInput"
          type="text"
          placeholder="🔍 חיפוש מסמך..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-[#CBBBAA] rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 min-w-[220px] transition-all"
        />
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md hover:scale-105 transition-all">
          ➕ הוסף מסמך
        </button>
      </div>

      {/* טופס הוספת מסמך */}
      {showAddForm && (
        <div className="w-full max-w-md bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md px-7 py-6 mb-8">
          <h3 className="text-lg font-bold text-[#A89582] mb-4">הוספת מסמך חדש</h3>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFileChange({ target: { files: [f] } }) }}
            onClick={() => document.getElementById('fileInput').click()}
            className="border-2 border-dashed border-[#CBBBAA] rounded-2xl p-6 text-center cursor-pointer mb-4 text-[#A89582] bg-[#CBBBAA]/10 hover:bg-[#CBBBAA]/20 transition-colors"
          >
            <input id="fileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileChange} className="hidden" />
            {analyzing ? (
              <div><p className="text-3xl mb-2">🤖</p><p className="font-medium">מנתח מסמך עם AI...</p></div>
            ) : uploading ? (
              <p className="font-medium">⏳ מעלה קובץ...</p>
            ) : aiResult ? (
              <div className="text-right">
                <p className="text-green-600 font-medium mb-1">✅ הקובץ הועלה ונותח!</p>
                <p className="text-sm text-[#3A3A3A] font-medium">📁 {aiResult.category}</p>
                <p className="text-sm text-[#3A3A3A]/60 mt-1">{aiResult.summary}</p>
              </div>
            ) : (
              <div><p className="text-3xl mb-2">📁</p><p className="text-sm">גרור קובץ לכאן או לחץ לבחירה</p></div>
            )}
          </div>

          <input placeholder="שם המסמך" value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} className={inputClass + ' mb-3'} />

          <div className="mb-3">
            <select value={newDoc.type} onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })} className={inputClass + ' mb-1.5'}>
              <option value="">בחר תיקייה</option>
              {docTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
            {showAddCategory ? (
              <div className="flex gap-2 items-center">
                <input
                  autoFocus
                  placeholder="שם התיקייה החדשה"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                  className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60"
                />
                <button onClick={handleAddCategory} className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors">שמור</button>
                <button onClick={() => setShowAddCategory(false)} className="text-[#A89582]/60 text-sm px-2 py-2 hover:text-[#A89582] transition-colors">ביטול</button>
              </div>
            ) : (
              <button onClick={() => setShowAddCategory(true)} className="text-xs text-[#A89582] hover:underline">
                + הוסף תיקייה חדשה
              </button>
            )}
          </div>

          <input type="date" value={newDoc.date}
            onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })} className={inputClass + ' mb-3'} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
            onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })} className={inputClass + ' mb-3'} />

          {activeMember && activeMember !== 'self' ? (
            <div className="mb-4 flex items-center gap-2 bg-[#A89582]/10 border border-[#A89582]/30 rounded-2xl px-4 py-2.5">
              <span className="text-sm text-[#A89582]">👤</span>
              <span className="text-sm text-[#A89582] font-medium">מסמך עבור: <strong>{activeMemberName}</strong></span>
            </div>
          ) : members.length > 0 && (
            <div className="mb-4">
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

          <div className="flex gap-3 justify-center">
            <button onClick={handleAdd} disabled={uploading || analyzing}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">
              שמור
            </button>
            <button onClick={() => { setShowAddForm(false); setAiResult(null); setNewDoc({ name: '', type: '', date: '', notes: '', fileUrl: '', memberId: '', memberName: '' }) }}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* פילטר בני משפחה */}
      {members.length > 0 && (
        <div className="flex gap-2 flex-wrap justify-center mb-4">
          <button onClick={() => setActiveMember(null)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!activeMember ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
            הכל
          </button>
          <button onClick={() => setActiveMember('self')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeMember === 'self' ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
            שלי
          </button>
          {members.map(m => (
            <button key={m.id} onClick={() => setActiveMember(m.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeMember === m.id ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}`}>
              {m.name}
            </button>
          ))}
        </div>
      )}

      {/* עיגולי קטגוריות */}
      <div className="flex gap-8 flex-wrap justify-center mt-4">
        {docTypes.map(type => (
          <div
            key={type}
            onClick={() => navigate('/category/' + encodeURIComponent(type) + (activeMember ? '?member=' + activeMember : ''))}
            className="w-[190px] h-[190px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
          >
            <span className="text-3xl mb-1">{TYPE_ICONS[type] || '📂'}</span>
            <h3 className="font-bold text-[#3A3A3A] text-sm mb-1">{type}</h3>
            <p className="text-xs text-[#A89582]">{groupedDocs[type].length} מסמכים</p>
            <button
              className="mt-2 text-xs bg-[#CBBBAA]/30 hover:bg-[#CBBBAA]/60 text-[#A89582] px-3 py-1 rounded-full transition-colors"
              onClick={(e) => { e.stopPropagation(); shareCategory(type) }}
            >
              📤 שתף
            </button>
            {groupedDocs[type].length === 0
              ? <p className="text-xs text-[#3A3A3A]/40 mt-1">אין מסמכים</p>
              : <p className="text-xs text-[#A89582]/70 mt-1">לחץ לצפייה</p>
            }
          </div>
        ))}
      </div>

      </div>
    </div>
  )
}

export default DocumentsPage
