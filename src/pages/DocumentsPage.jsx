import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDocuments, addDocument, deleteDocument, uploadFile, analyzeDocument } from '../services/documentService'
import { useNavigate } from 'react-router-dom'
import { identifyDocument } from '../services/aiService'
import { getDoctors } from '../services/doctorService'

const DOCUMENT_TYPES = [
  "בדיקות דם", "דימות", "תרופות",
  "סיכומי ביקורים", "הפניות", "אחר"
]

const TYPE_ICONS = {
  "בדיקות דם": "🩸",
  "דימות": "🔬",
  "תרופות": "💊",
  "סיכומי ביקורים": "📋",
  "הפניות": "📨",
  "אחר": "📄"
}

function DocumentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [searchDate, setSearchDate] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [openFolders, setOpenFolders] = useState({})
  const [shareDoc, setShareDoc] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [showDoctors, setShowDoctors] = useState(false)
  const [newDoc, setNewDoc] = useState({
    name: '', type: '', subFolder: '', date: '', summary: '', fileUrl: ''
  })

  useEffect(() => {
    const fetchData = async () => {
      const docs = await getDocuments(user.uid)
      setDocuments(docs)
      const docsList = await getDoctors(user.uid)
      setDoctors(docsList)
    }
    fetchData()
  }, [user])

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
      name: file.name,
      type: analysis.category,
      subFolder: analysis.subFolder,
      date: analysis.date,
      summary: analysis.summary
    }))

    setUploading(false)
    setAnalyzing(false)
  }

  const handleAdd = async () => {
    if (!newDoc.name || !newDoc.type || !newDoc.date) {
      alert('אנא מלאי את כל השדות')
      return
    }
    await addDocument(user.uid, newDoc)
    const docs = await getDocuments(user.uid)
    setDocuments(docs)
    setShowAddForm(false)
    setAiResult(null)
    setNewDoc({ name: '', type: '', subFolder: '', date: '', summary: '', fileUrl: '' })
  }

  const handleDelete = async (docId) => {
    if (!window.confirm('האם את בטוחה שרוצה למחוק את המסמך?')) return
    await deleteDocument(docId)
    setDocuments(documents.filter(d => d.id !== docId))
  }

  const handleDownload = async (fileUrl, fileName) => {
    const response = await fetch(fileUrl)
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleCopyLink = (fileUrl) => {
    navigator.clipboard.writeText(fileUrl)
    alert('הקישור הועתק! 📋')
    setShareDoc(null)
  }

  const handleShareWhatsApp = (doc) => {
    const text = `שלום, מצרף/ת לך מסמך רפואי: ${doc.name}\n${doc.fileUrl}`
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
    setShareDoc(null)
  }

  const handleShareEmail = (doc) => {
    const subject = `מסמך רפואי: ${doc.name}`
    const body = `שלום,\n\nמצרף/ת לך מסמך רפואי: ${doc.name}\n\nקישור לקובץ: ${doc.fileUrl}\n\nתודה`
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.location.href = url
    setShareDoc(null)
  }
  const handleShareToDoctor = (doctor, doc) => {
    const subject = `מסמך רפואי: ${doc.name}`
    const body = `שלום ${doctor.name},\n\nמצרפת לעיונך מסמך רפואי: ${doc.name}\n\nקישור לקובץ: ${doc.fileUrl}\n\nתודה רבה`
    const url = `mailto:${doctor.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.location.href = url
    setShareDoc(null)
    setShowDoctors(false)
  }

  const toggleFolder = (key) => {
    setOpenFolders(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const filteredDocs = documents.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase())
    const matchDate = searchDate ? d.date === searchDate : true
    return matchSearch && matchDate
  })

  const groupedDocs = DOCUMENT_TYPES.reduce((acc, type) => {
    const typeDocs = filteredDocs.filter(d => d.type === type)
    const subFolders = {}
    typeDocs.forEach(doc => {
      const folder = doc.subFolder || 'כללי'
      if (!subFolders[folder]) subFolders[folder] = []
      subFolders[folder].push(doc)
    })
    acc[type] = subFolders
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">

      {/* סרגל ניווט */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-teal-700">Melio</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-slate-500 hover:text-teal-600 transition-colors"
          >
            חזרה לאזור האישי
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* כותרת + חיפוש */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">המסמכים שלי</h2>
            <p className="text-slate-500 mt-1">{documents.length} מסמכים במערכת</p>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="חיפוש מסמך..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 w-full md:w-48"
            />
            <input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            {searchDate && (
              <button
                onClick={() => setSearchDate('')}
                className="text-sm text-red-400 hover:text-red-600"
              >
                נקה תאריך
              </button>
            )}
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-teal-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors whitespace-nowrap"
            >
              + הוסף מסמך
            </button>
          </div>
        </div>

        {/* טופס הוספת מסמך */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
            <h3 className="text-lg font-bold text-slate-800 mb-4">הוספת מסמך חדש</h3>

            <div className="grid md:grid-cols-2 gap-4">

              {/* העלאת קובץ */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1">קובץ</label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-teal-400 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    id="fileInput"
                  />
                  <label htmlFor="fileInput" className="cursor-pointer">
                    {analyzing ? (
                      <div>
                        <p className="text-4xl mb-2">🤖</p>
                        <p className="text-teal-600 font-medium">מנתח מסמך עם AI...</p>
                        <p className="text-slate-400 text-xs mt-1">זה עלול לקחת כמה שניות</p>
                      </div>
                    ) : uploading ? (
                      <p className="text-teal-600 font-medium">מעלה קובץ...</p>
                    ) : aiResult ? (
                      <div className="text-right">
                        <p className="text-emerald-600 font-medium mb-2">✅ הקובץ הועלה !</p>
                        <p className="text-sm text-slate-700 font-medium">
                          📁 {aiResult.category} ← {aiResult.subFolder}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">{aiResult.summary}</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-4xl mb-2">📎</p>
                        <p className="text-slate-500 text-sm">לחצי להעלאת קובץ</p>
                        <p className="text-slate-400 text-xs mt-1">PDF, JPG, PNG, DOC</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* שם המסמך */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">שם המסמך</label>
                <input
                  placeholder="למשל: בדיקת דם שגרתית"
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* סוג מסמך */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">קטגוריה</label>
                <select
                  value={newDoc.type}
                  onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">בחרי קטגוריה</option>
                  {DOCUMENT_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* תיקיית משנה */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">תיקיית משנה</label>
                <input
                  placeholder="למשל: MRI, CT, כללי..."
                  value={newDoc.subFolder}
                  onChange={(e) => setNewDoc({ ...newDoc, subFolder: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* תאריך */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">תאריך</label>
                <input
                  type="date"
                  value={newDoc.date}
                  onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* סיכום */}
              {newDoc.summary && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-600 mb-1">סיכום AI</label>
                  <p className="w-full border border-slate-100 bg-slate-50 rounded-xl px-4 py-2 text-sm text-slate-600">
                    {newDoc.summary}
                  </p>
                </div>
              )}

            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAdd}
                disabled={uploading || analyzing}
                className="bg-teal-600 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50"
              >
                שמירה
              </button>
              <button
                onClick={() => { setShowAddForm(false); setAiResult(null) }}
                className="bg-slate-100 text-slate-600 px-6 py-2 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        )}

        {/* תיקיות מסמכים */}
        <div className="space-y-4">
          {DOCUMENT_TYPES.map(type => {
            const subFolders = groupedDocs[type]
            const totalDocs = Object.values(subFolders).flat().length
            if (totalDocs === 0) return null

            return (
              <div key={type} className="bg-white rounded-2xl shadow-sm border border-slate-100">

                {/* כותרת קטגוריה */}
                <button
                  onClick={() => toggleFolder(type)}
                  className="w-full flex items-center justify-between p-5 hover:bg-slate-50 rounded-2xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{TYPE_ICONS[type]}</span>
                    <span className="font-bold text-slate-800">{type}</span>
                    <span className="bg-teal-50 text-teal-700 text-xs font-medium px-2 py-1 rounded-full">
                      {totalDocs}
                    </span>
                  </div>
                  <span className="text-slate-400 text-lg">
                    {openFolders[type] ? '▲' : '▼'}
                  </span>
                </button>

                {/* תיקיות משנה */}
                {openFolders[type] && (
                  <div className="px-5 pb-5 space-y-3">
                    {Object.entries(subFolders).map(([folder, docs]) => (
                      <div key={folder} className="border border-slate-100 rounded-xl overflow-hidden">

                        {/* כותרת תיקיית משנה */}
                        <button
                          onClick={() => toggleFolder(`${type}-${folder}`)}
                          className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span>📂</span>
                            <span className="font-medium text-slate-700 text-sm">{folder}</span>
                            <span className="bg-white text-slate-500 text-xs px-2 py-0.5 rounded-full border border-slate-200">
                              {docs.length}
                            </span>
                          </div>
                          <span className="text-slate-400 text-sm">
                            {openFolders[`${type}-${folder}`] ? '▲' : '▼'}
                          </span>
                        </button>

                        {/* מסמכים בתיקייה */}
                        {openFolders[`${type}-${folder}`] && (
                          <div className="divide-y divide-slate-100">
                            {docs
                              .sort((a, b) => new Date(b.date) - new Date(a.date))
                              .map(doc => (
                                <div
                                  key={doc.id}
                                  className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-lg">
                                      📄
                                    </div>
                                    <div className="text-right">
                                      <p className="font-medium text-slate-800 text-sm">{doc.name}</p>
                                      <p className="text-xs text-slate-500">{doc.date}</p>
                                      {doc.summary && (
                                        <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">
                                          {doc.summary}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex gap-2">
                                    {doc.fileUrl && (
                                      <a
                                        href={doc.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs bg-sky-50 text-sky-600 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                      >
                                        צפייה
                                      </a>
                                    )}
                                    {doc.fileUrl && (
                                      <button
                                        onClick={() => handleDownload(doc.fileUrl, doc.name)}
                                        className="text-xs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                      >
                                        הורדה
                                      </button>
                                    )}
                                    {doc.fileUrl && (
                                      <button
                                        onClick={() => setShareDoc(doc)}
                                        className="text-xs bg-purple-50 text-purple-600 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                      >
                                        שיתוף
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleDelete(doc.id)}
                                      className="text-xs bg-red-50 text-red-500 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                    >
                                      מחיקה
                                    </button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {filteredDocs.length === 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-medium text-slate-600 mb-1">
                {search || searchDate ? 'לא נמצאו מסמכים' : 'אין מסמכים עדיין'}
              </p>
              <p className="text-sm text-slate-400">
                {search || searchDate ? 'נסי חיפוש אחר' : 'התחילי בהוספת המסמך הראשון שלך'}
              </p>
            </div>
          )}
        </div>
      </div>
      {/* חלון שיתוף */}
      {shareDoc && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShareDoc(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-800 mb-2">שיתוף מסמך</h3>
            <p className="text-slate-500 text-sm mb-6">{shareDoc.name}</p>

            <div className="space-y-3">
              <button
                onClick={() => handleCopyLink(shareDoc.fileUrl)}
                className="w-full flex items-center gap-3 bg-slate-50 hover:bg-slate-100 p-4 rounded-xl transition-colors"
              >
                <span className="text-2xl">📋</span>
                <div className="text-right">
                  <p className="font-medium text-slate-800">העתק קישור</p>
                  <p className="text-xs text-slate-500">העתק את הלינק ללוח</p>
                </div>
              </button>

              <button
                onClick={() => handleShareWhatsApp(shareDoc)}
                className="w-full flex items-center gap-3 bg-green-50 hover:bg-green-100 p-4 rounded-xl transition-colors"
              >
                <span className="text-2xl">💬</span>
                <div className="text-right">
                  <p className="font-medium text-slate-800">שיתוף בוואטסאפ</p>
                  <p className="text-xs text-slate-500">שלחי דרך WhatsApp</p>
                </div>
              </button>

              <button
                onClick={() => handleShareEmail(shareDoc)}
                className="w-full flex items-center gap-3 bg-blue-50 hover:bg-blue-100 p-4 rounded-xl transition-colors"
              >
                <span className="text-2xl">📧</span>
                <div className="text-right">
                  <p className="font-medium text-slate-800">שלח במייל</p>
                  <p className="text-xs text-slate-500">שלחי במייל לכל אחד</p>
                </div>
              </button>
            </div>

            <button
              onClick={() => setShareDoc(null)}
              className="w-full mt-4 text-slate-500 hover:text-slate-700 text-sm py-2"
            >
              <button
                onClick={() => setShowDoctors(!showDoctors)}
                className="w-full flex items-center gap-3 bg-purple-50 hover:bg-purple-100 p-4 rounded-xl transition-colors"
              >
                <span className="text-2xl">🩺</span>
                <div className="text-right">
                  <p className="font-medium text-slate-800">שלח לרופא</p>
                  <p className="text-xs text-slate-500">בחירת רופא מהרשימה</p>
                </div>
              </button>

              {showDoctors && (
                <div className="bg-slate-50 rounded-xl p-3 max-h-60 overflow-y-auto">
                  {doctors.length === 0 ? (
                    <p className="text-center text-sm text-slate-500 py-4">
                      אין רופאים שמורים. הוסיפי רופאים בדף "הרופאים שלי"
                    </p>
                  ) : (
                    doctors.map(doctor => (
                      <button
                        key={doctor.id}
                        onClick={() => handleShareToDoctor(doctor, shareDoc)}
                        className="w-full flex items-center gap-3 hover:bg-white p-3 rounded-lg transition-colors mb-1"
                      >
                        <span className="text-xl">👨‍⚕️</span>
                        <div className="text-right flex-1">
                          <p className="font-medium text-slate-800 text-sm">{doctor.name}</p>
                          {doctor.specialty && (
                            <p className="text-xs text-slate-500">{doctor.specialty}</p>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
              ביטול
            </button>
          </div>
        </div>
      )}
    </div>

  )
}

export default DocumentsPage