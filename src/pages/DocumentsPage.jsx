import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDocuments, addDocument, deleteDocument, uploadFile } from '../services/documentService'
import { useNavigate } from 'react-router-dom'
import '../dashboard.css'

const DEFAULT_TYPES = ["בדיקות דם", "דימות", "תרופות", "סיכומי ביקורים", "הפניות", "אחר"]

function ShareMenu({ urls, names, onClose }) {
  const allLinks = urls.map((url, i) => names[i] + ': ' + url).join('\n')
  const handleEmail = () => {
    const subject = encodeURIComponent('מסמכים רפואיים מ-Melio')
    const body = encodeURIComponent(allLinks)
    window.open('mailto:?subject=' + subject + '&body=' + body)
    onClose()
  }
  const handleCopy = () => {
    navigator.clipboard.writeText(allLinks)
    alert('הקישורים הועתקו!')
    onClose()
  }
  return (
    <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.3)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div style={{background:'white',borderRadius:'25px',padding:'30px',display:'flex',flexDirection:'column',gap:'15px',minWidth:'250px',textAlign:'center',direction:'rtl'}} onClick={e => e.stopPropagation()}>
        <h3 style={{color:'#A89582',margin:0}}>שיתוף מסמכים</h3>
        <button className="main-btn" onClick={handleEmail}>📧 שלח במייל</button>
        <button className="main-btn" onClick={handleCopy}>🔗 העתק קישור</button>
        <button className="main-btn" style={{background:'#aaa'}} onClick={onClose}>ביטול</button>
      </div>
    </div>
  )
}

function DocumentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [shareData, setShareData] = useState(null)
  const [newDoc, setNewDoc] = useState({ name: '', type: '', date: '', notes: '', fileUrl: '' })
  const [docTypes, setDocTypes] = useState(() => {
    const saved = localStorage.getItem('docTypes')
    return saved ? JSON.parse(saved) : DEFAULT_TYPES
  })
  const [newCategory, setNewCategory] = useState('')
  const [showAddCategory, setShowAddCategory] = useState(false)

  useEffect(() => {
    const fetchDocs = async () => {
      const docs = await getDocuments(user.uid)
      setDocuments(docs)
    }
    fetchDocs()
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

  const shareCategory = (type) => {
    const docs = groupedDocs[type].filter(d => d.fileUrl)
    if (docs.length === 0) { alert('אין מסמכים לשיתוף'); return }
    setShareData({ urls: docs.map(d => d.fileUrl), names: docs.map(d => d.name) })
  }

  const filteredDocs = documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
  )

  const groupedDocs = docTypes.reduce((acc, type) => {
    acc[type] = filteredDocs.filter(d => d.type === type)
    return acc
  }, {})

  const focusSearch = () => {
    window.scrollTo(0, 0)
    setTimeout(() => {
      const el = document.getElementById('searchInput')
      if (el) el.focus()
    }, 300)
  }

  return (
    <div className="dashboard">
      {shareData && (
        <ShareMenu urls={shareData.urls} names={shareData.names} onClose={() => setShareData(null)} />
      )}

      <h1 className="logo">Melio</h1>
      <h2 style={{textAlign:'center',color:'#A89582',marginTop:'25px',marginBottom:'30px',fontSize:'20px',letterSpacing:'1px'}}>
        המסמכים שלי
      </h2>

      <div className="upload-box">
        <input
          id="searchInput"
          type="text"
          placeholder="🔍 חיפוש מסמך..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="upload-btn" onClick={() => setShowAddForm(!showAddForm)}>➕ הוסף מסמך</button>
        <button className="upload-btn" onClick={() => setShowAddCategory(!showAddCategory)}>📁 קטגוריה חדשה</button>
      </div>

      {showAddCategory && (
        <div style={{display:'flex',gap:'10px',marginBottom:'20px',justifyContent:'center',flexWrap:'wrap'}}>
          <input placeholder="שם הקטגוריה החדשה" value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            style={{padding:'10px',borderRadius:'15px',border:'1px solid #CBBBAA',minWidth:'200px'}} />
          <button className="main-btn" onClick={handleAddCategory}>שמור</button>
          <button className="main-btn" style={{background:'#aaa'}} onClick={() => setShowAddCategory(false)}>ביטול</button>
        </div>
      )}

      {showAddForm && (
        <div className="hero-card" style={{marginBottom:'30px',width:'90%',maxWidth:'500px'}}>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) handleFileChange({ target: { files: [file] } }) }}
            onClick={() => document.getElementById('fileInput').click()}
            style={{border:'2px dashed #CBBBAA',borderRadius:'20px',padding:'25px',textAlign:'center',cursor:'pointer',marginBottom:'15px',color:'#A89582',background:'rgba(203,187,170,0.1)'}}>
            {uploading ? '⏳ מעלה קובץ...' : newDoc.fileUrl ? '✅ הקובץ הועלה!' : '📁 גרור קובץ לכאן או לחץ לבחירה'}
            <input id="fileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={handleFileChange} style={{display:'none'}} />
          </div>
          <input placeholder="שם המסמך" value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
            style={{padding:'10px',borderRadius:'15px',border:'1px solid #CBBBAA',width:'100%',marginBottom:'10px'}} />
          <select value={newDoc.type} onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
            style={{padding:'10px',borderRadius:'15px',border:'1px solid #CBBBAA',width:'100%',marginBottom:'10px'}}>
            <option value="">בחר סוג</option>
            {docTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
          <input type="date" value={newDoc.date} onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })}
            style={{padding:'10px',borderRadius:'15px',border:'1px solid #CBBBAA',width:'100%',marginBottom:'10px'}} />
          <input placeholder="הערות (אופציונלי)" value={newDoc.notes} onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
            style={{padding:'10px',borderRadius:'15px',border:'1px solid #CBBBAA',width:'100%',marginBottom:'15px'}} />
          <div style={{display:'flex',gap:'10px',justifyContent:'center'}}>
            <button className="main-btn" onClick={handleAdd} disabled={uploading}>שמור</button>
            <button className="main-btn" style={{background:'#aaa'}} onClick={() => setShowAddForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      <div className="cards">
        {docTypes.map(type => (
          <div key={type} className="circle-card" onClick={() => navigate('/category/' + encodeURIComponent(type))} style={{cursor:'pointer'}}>
            <h3>📂 {type}</h3>
            <p>{groupedDocs[type].length} מסמכים</p>
            <button className="main-btn" style={{fontSize:'11px',padding:'6px 12px',marginBottom:'8px'}}
              onClick={(e) => { e.stopPropagation(); shareCategory(type) }}>
              📤 שתף קטגוריה
            </button>
            {groupedDocs[type].length === 0 ? (
              <p style={{fontSize:'11px',color:'#aaa'}}>אין מסמכים</p>
            ) : (
              <p style={{fontSize:'11px',color:'#A89582'}}>לחץ לצפייה</p>
            )}
          </div>
        ))}
      </div>

      <div className="bottom-actions" style={{marginTop:'40px'}}>
        <div className="mini-action" onClick={() => navigate('/dashboard')}>🏠 ראשי</div>
        <div className="mini-action" onClick={() => setShowAddForm(true)}>⬆️ העלאה</div>
        <div className="mini-action" onClick={focusSearch}>🔍 חיפוש</div>
        <div className="mini-action" onClick={() => navigate('/personal')}>👤 פרופיל</div>
      </div>
    </div>
  )
}

export default DocumentsPage