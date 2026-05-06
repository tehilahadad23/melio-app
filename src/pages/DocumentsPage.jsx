import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDocuments, addDocument, deleteDocument, uploadFile } from '../services/documentService'

const DOCUMENT_TYPES = [
  "בדיקות דם", "דימות", "תרופות", 
  "סיכומי ביקורים", "הפניות", "אחר"
]

function DocumentsPage() {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [newDoc, setNewDoc] = useState({
    name: '', type: '', date: '', notes: '', fileUrl: ''
  })

  useEffect(() => {
    const fetchDocs = async () => {
      const docs = await getDocuments(user.uid)
      setDocuments(docs)
    }
    fetchDocs()
  }, [user])

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const url = await uploadFile(file)
    setNewDoc(prev => ({ ...prev, fileUrl: url, name: file.name }))
    setUploading(false)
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
    setNewDoc({ name: '', type: '', date: '', notes: '', fileUrl: '' })
  }

  const handleDelete = async (docId) => {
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

  const filteredDocs = documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
  )

  const groupedDocs = DOCUMENT_TYPES.reduce((acc, type) => {
    acc[type] = filteredDocs.filter(d => d.type === type)
    return acc
  }, {})

  return (
    <div>
      <h1>המסמכים שלי 📁</h1>

      <input
        type="text"
        placeholder="🔍 חיפוש מסמך..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={() => setShowAddForm(!showAddForm)}>
        ➕ הוסף מסמך
      </button>

      {showAddForm && (
        <div>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFileChange}
          />
          {uploading && <p>מעלה קובץ... ⏳</p>}
          {newDoc.fileUrl && <p>✅ הקובץ הועלה בהצלחה!</p>}
          <input
            placeholder="שם המסמך"
            value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
          />
          <select
            value={newDoc.type}
            onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
          >
            <option value="">בחר סוג</option>
            {DOCUMENT_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <input
            type="date"
            value={newDoc.date}
            onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })}
          />
          <input
            placeholder="הערות (אופציונלי)"
            value={newDoc.notes}
            onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
          />
          <button onClick={handleAdd} disabled={uploading}>שמור</button>
          <button onClick={() => setShowAddForm(false)}>ביטול</button>
        </div>
      )}

      {DOCUMENT_TYPES.map(type => (
        <div key={type}>
          <h2>📂 {type} ({groupedDocs[type].length})</h2>
          {groupedDocs[type].length === 0 ? (
            <p>אין מסמכים</p>
          ) : (
            groupedDocs[type].map(doc => (
              <div key={doc.id}>
                <span>📄 {doc.name}</span>
                <span>{doc.date}</span>
                {doc.fileUrl && (
                  <>
                    <a href={doc.fileUrl} target="_blank" rel="noreferrer">
                      👁️ צפייה
                    </a>
                    <button onClick={() => handleDownload(doc.fileUrl, doc.name)}>
                      ⬇️ הורדה
                    </button>
                  </>
                )}
                <button onClick={() => handleDelete(doc.id)}>🗑️ הסר</button>
              </div>
            ))
          )}
        </div>
      ))}
    </div>
  )
}

export default DocumentsPage