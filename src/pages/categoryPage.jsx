import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, deleteDocument, addDocument, uploadFile } from '../services/documentService'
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
  const [newDoc, setNewDoc] = useState({ name: '', date: '', notes: '', fileUrl: '' })

  useEffect(() => {
    const fetchDocs = async () => {
      const docs = await getDocuments(user.uid)
      const filtered = docs
        .filter(d => d.type === decodeURIComponent(category))
        .sort((a, b) => new Date(b.date) - new Date(a.date))
      setDocuments(filtered)
    }
    fetchDocs()
  }, [user, category])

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
    setDocuments(docs.filter(d => d.type === decodeURIComponent(category)).sort((a, b) => new Date(b.date) - new Date(a.date)))
    setShowAddForm(false)
    setNewDoc({ name: '', date: '', notes: '', fileUrl: '' })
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
    const subject = encodeURIComponent('מסמך מ-Melio')
    const body = encodeURIComponent(doc.name + ': ' + doc.fileUrl)
    window.open('mailto:?subject=' + subject + '&body=' + body)
  }

  const handleCopy = (doc) => {
    navigator.clipboard.writeText(doc.fileUrl)
    alert('הקישור הועתק!')
  }

  const filteredDocs = documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) || d.date.includes(search)
  )

  const inputClass = "w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all mb-3"

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />
      <div className="flex flex-col items-center px-5 pt-8 pb-20">

      {/* מודל צפייה */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col">
          <div className="flex gap-3 p-4 bg-white/10 justify-center flex-wrap">
            <button onClick={() => handleDownload(selectedDoc.fileUrl, selectedDoc.name)}
              className="bg-[#A89582] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
              📥 הורד
            </button>
            <button onClick={() => handleShare(selectedDoc)}
              className="bg-[#A89582] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
              📧 מייל
            </button>
            <button onClick={() => handleCopy(selectedDoc)}
              className="bg-[#A89582] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
              🔗 קישור
            </button>
            <button onClick={() => handleDelete(selectedDoc.id)}
              className="bg-red-500 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-red-600 transition-colors">
              🗑️ מחק
            </button>
            <button onClick={() => setSelectedDoc(null)}
              className="bg-gray-400 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-gray-500 transition-colors">
              ✖️ סגור
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-white/80 border border-[#CBBBAA] rounded-[30px] p-8 text-center shadow-xl">
              <p className="text-xl text-[#A89582] font-semibold mb-2">📄 {selectedDoc.name}</p>
              <p className="text-[#3A3A3A]/60 text-sm mb-5">{selectedDoc.date}</p>
              <button
                onClick={() => window.open('https://docs.google.com/viewer?url=' + encodeURIComponent(selectedDoc.fileUrl), '_blank')}
                className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all">
                👁️ פתח לצפייה
              </button>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">
        📂 {decodeURIComponent(category)}
      </h2>
      <p className="text-sm text-[#A89582] mb-6">{documents.length} מסמכים</p>

      {/* חיפוש + כפתורים */}
      <div className="flex gap-3 mb-6 flex-wrap justify-center">
        <input
          type="text"
          placeholder="🔍 חיפוש לפי שם או תאריך..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-[#CBBBAA] rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 min-w-[220px] transition-all"
        />
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md hover:scale-105 transition-all">
          ➕ הוסף מסמך
        </button>
        <button onClick={() => navigate(-1)}
          className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
          ← חזרה
        </button>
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
            {uploading ? '⏳ מעלה קובץ...' : newDoc.fileUrl ? '✅ הקובץ הועלה!' : '📁 גרור קובץ לכאן או לחץ לבחירה'}
            <input id="catFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileChange} className="hidden" />
          </div>
          <input placeholder="שם המסמך" value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} className={inputClass} />
          <input type="date" value={newDoc.date}
            onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })} className={inputClass} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
            onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })} className={inputClass} />
          <div className="flex gap-3 justify-center mt-2">
            <button onClick={handleAdd} disabled={uploading}
              className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">
              שמור
            </button>
            <button onClick={() => setShowAddForm(false)}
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
        <div className="flex gap-6 flex-wrap justify-center">
          {filteredDocs.map(doc => (
            <div key={doc.id}
              onClick={() => setSelectedDoc(doc)}
              className="w-[170px] h-[170px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
            >
              <span className="text-2xl mb-2">📄</span>
              <p className="text-xs font-semibold text-[#3A3A3A] leading-tight mb-1 line-clamp-2">{doc.name}</p>
              <p className="text-xs text-[#A89582]">{doc.date}</p>
              <p className="text-xs text-[#3A3A3A]/50 mt-1">לחץ לפתיחה</p>
            </div>
          ))}
        </div>
      )}

      </div>
    </div>
  )
}

export default CategoryPage
