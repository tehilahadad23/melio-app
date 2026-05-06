import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, deleteDocument, addDocument, uploadFile } from '../services/documentService'
import '../dashboard.css'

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
    if (!newDoc.name || !newDoc.date) {
      alert('אנא מלאי שם ותאריך')
      return
    }
    await addDocument(user.uid, { ...newDoc, type: decodeURIComponent(category) })
    const docs = await getDocuments(user.uid)
    const filtered = docs
      .filter(d => d.type === decodeURIComponent(category))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    setDocuments(filtered)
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
    a.href = url
    a.download = fileName
    a.click()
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

  return (
    <div className="dashboard">
      {selectedDoc && (
        <div style={{
          position:'fixed', top:0, left:0, right:0, bottom:0,
          background:'rgba(0,0,0,0.85)', zIndex:100,
          display:'flex', flexDirection:'column'
        }}>
          <div style={{
            display:'flex', gap:'10px', padding:'15px',
            background:'rgba(255,255,255,0.1)', justifyContent:'center',
            flexWrap:'wrap'
          }}>
            <button className="main-btn" onClick={() => handleDownload(selectedDoc.fileUrl, selectedDoc.name)}>📥 הורד וצפה</button>
            <button className="main-btn" onClick={() => handleShare(selectedDoc)}>📧 מייל</button>
            <button className="main-btn" onClick={() => handleCopy(selectedDoc)}>🔗 קישור</button>
            <button className="main-btn" style={{background:'#c0392b'}} onClick={() => handleDelete(selectedDoc.id)}>🗑️ מחק</button>
            <button className="main-btn" style={{background:'#aaa'}} onClick={() => setSelectedDoc(null)}>✖️ סגור</button>
          </div>
          <div style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center'}}>
            <div className="hero-card" style={{textAlign:'center'}}>
              <p style={{fontSize:'18px', color:'#A89582'}}>📄 {selectedDoc.name}</p>
              <p style={{color:'#777'}}>{selectedDoc.date}</p>
            <button className="main-btn" onClick={() => window.open('https://docs.google.com/viewer?url=' + encodeURIComponent(selectedDoc.fileUrl), '_blank')}>
  👁️ פתח לצפייה
</button>
            </div>
          </div>
        </div>
      )}

      <h1 className="logo">Melio</h1>
      <h2 style={{marginTop:'20px', fontSize:'22px', color:'#A89582', textAlign:'center', letterSpacing:'1px'}}>
        📂 {decodeURIComponent(category)}
      </h2>

      <div className="upload-box">
        <input
          type="text"
          placeholder="🔍 חיפוש לפי שם או תאריך..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="upload-btn" onClick={() => setShowAddForm(!showAddForm)}>
          ➕ הוסף מסמך
        </button>
        <button className="upload-btn" style={{background:'#aaa'}} onClick={() => navigate(-1)}>
          ← חזרה
        </button>
      </div>

      {showAddForm && (
        <div className="hero-card" style={{marginBottom:'30px', width:'90%', maxWidth:'500px'}}>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const file = e.dataTransfer.files[0]
              if (file) handleFileChange({ target: { files: [file] } })
            }}
            onClick={() => document.getElementById('catFileInput').click()}
            style={{
              border:'2px dashed #CBBBAA', borderRadius:'20px', padding:'25px',
              textAlign:'center', cursor:'pointer', marginBottom:'15px',
              color:'#A89582', background:'rgba(203,187,170,0.1)'
            }}
          >
            {uploading ? '⏳ מעלה קובץ...' : newDoc.fileUrl ? '✅ הקובץ הועלה!' : '📁 גרור קובץ לכאן או לחץ לבחירה'}
            <input id="catFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileChange} style={{display:'none'}} />
          </div>
          <input placeholder="שם המסמך" value={newDoc.name}
            onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
            style={{padding:'10px', borderRadius:'15px', border:'1px solid #CBBBAA', width:'100%', marginBottom:'10px'}} />
          <input type="date" value={newDoc.date}
            onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })}
            style={{padding:'10px', borderRadius:'15px', border:'1px solid #CBBBAA', width:'100%', marginBottom:'10px'}} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
            onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
            style={{padding:'10px', borderRadius:'15px', border:'1px solid #CBBBAA', width:'100%', marginBottom:'15px'}} />
          <div style={{display:'flex', gap:'10px', justifyContent:'center'}}>
            <button className="main-btn" onClick={handleAdd} disabled={uploading}>שמור</button>
            <button className="main-btn" style={{background:'#aaa'}} onClick={() => setShowAddForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      {filteredDocs.length === 0 ? (
        <div className="hero-card"><p>אין מסמכים בקטגוריה זו</p></div>
      ) : (
        <div className="cards">
          {filteredDocs.map(doc => (
            <div key={doc.id} className="circle-card"
              onClick={() => setSelectedDoc(doc)} style={{cursor:'pointer'}}>
              <h3 style={{fontSize:'13px'}}>📄 {doc.name}</h3>
              <p style={{fontSize:'11px', color:'#A89582'}}>{doc.date}</p>
              <p style={{fontSize:'11px'}}>לחץ לפתיחה</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CategoryPage