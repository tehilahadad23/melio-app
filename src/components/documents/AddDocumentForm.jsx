import { useState } from 'react'
import { uploadFile, analyzeDocument } from '../../services/documentService'

const inputClass = 'w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all'
const EMPTY_DOC  = { name: '', type: '', date: '', notes: '', fileUrl: '', analysis: '', subFolder: '', memberId: '', memberName: '' }

const CATEGORY_KEYWORDS = {
  'בדיקות מעבדה': ['דם', 'המוגלובין', 'ספירת', 'כימיה', 'מעבדה', 'שתן', 'צואה', 'תרבית'],
  'דימות': ['ct', 'mri', 'סיטי', 'רנטגן', 'אולטרה', 'צילום', 'pet', 'דימות', 'סקירה'],
  'תרופות': ['תרופ', 'מרשם', 'מינון', 'כדור'],
  'סיכומי ביקורים': ['סיכום', 'ביקור', 'שחרור', 'דוח'],
  'הפניות': ['הפניה', 'הפנייה', 'מופנה'],
}

const normalizeCategory = (category, docTypes) => {
  if (!category) return ''
  if (docTypes.includes(category)) return category
  const lower = category.trim().toLowerCase()
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return cat
  }
  return 'אחר'
}

export default function AddDocumentForm({ docTypes, members, activeMember, activeMemberName, onAddCategory, onSave, onCancel }) {
  const [newDoc, setNewDoc]               = useState(EMPTY_DOC)
  const [uploading, setUploading]         = useState(false)
  const [analyzing, setAnalyzing]         = useState(false)
  const [aiResult, setAiResult]           = useState(null)
  const [newCategory, setNewCategory]     = useState('')
  const [showNewCategory, setShowNewCategory] = useState(false)

  const update = (field, value) => setNewDoc(prev => ({ ...prev, [field]: value }))

  const handleFile = async (file) => {
    if (!file) return
    setUploading(true); setAnalyzing(true); setAiResult(null)
    const [url, analysis] = await Promise.all([uploadFile(file), analyzeDocument(file)])
    setAiResult(analysis)
    const resolvedType = normalizeCategory(analysis.category, docTypes)
    console.log('AI category:', analysis.category, '→ resolved:', resolvedType)
    setNewDoc(prev => ({
      ...prev,
      fileUrl: url,
      name:      analysis.name     || file.name,
      type:      resolvedType || prev.type,
      date:      analysis.date     || prev.date,
      notes:     analysis.summary  || prev.notes,
      analysis:  analysis.analysis || '',
      subFolder: analysis.subFolder || prev.subFolder,
    }))
    setUploading(false); setAnalyzing(false)
  }

  const handleSave = () => {
  
  if (!newDoc.name || !newDoc.type || !newDoc.date) { alert('אנא מלאי שם, תיקייה ותאריך'); return }
  const doc = activeMember && activeMember !== 'self'
    ? { ...newDoc, memberId: activeMember, memberName: activeMemberName }
    : newDoc
  onSave(doc, aiResult?.tasks || [])
  setNewDoc(EMPTY_DOC); setAiResult(null)
}

  const handleCancel = () => { setNewDoc(EMPTY_DOC); setAiResult(null); onCancel() }

  const handleAddCategory = () => {
    if (!newCategory.trim()) return
    onAddCategory(newCategory.trim())
    update('type', newCategory.trim())
    setNewCategory(''); setShowNewCategory(false)
  }

  return (
    <div className="w-full max-w-md bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md px-7 py-6 mb-8">
      <h3 className="text-lg font-bold text-[#A89582] mb-4">הוספת מסמך חדש</h3>

      {/* אזור גרירת קובץ */}
      <div
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
        className="border-2 border-dashed border-[#CBBBAA] rounded-2xl p-6 text-center mb-4 text-[#A89582] bg-[#CBBBAA]/10"
      >
        <input id="docFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={e => handleFile(e.target.files[0])} className="hidden" />
        <input id="docCameraInput" type="file" accept="image/*" capture="environment"
          onChange={e => handleFile(e.target.files[0])} className="hidden" />
        {analyzing ? (
          <div><p className="text-3xl mb-2">🤖</p><p className="font-medium">מנתח מסמך עם AI...</p></div>
        ) : uploading ? (
          <p className="font-medium">⏳ מעלה קובץ...</p>
        ) : aiResult ? (
          <div className="text-right">
            <p className="text-green-600 font-medium mb-1">✅ הקובץ הועלה ונותח!</p>
            <p className="text-sm text-[#3A3A3A] font-medium">📁 {aiResult.category}</p>
            {aiResult.summary && <p className="text-sm text-[#3A3A3A]/60 mt-1">{aiResult.summary}</p>}
          </div>
        ) : (
          <div>
            <p className="text-3xl mb-2">📁</p>
            <p className="text-sm mb-4">גרור קובץ לכאן</p>
            <div className="flex gap-3 justify-center">
              <button type="button"
                onClick={() => document.getElementById('docFileInput').click()}
                className="flex items-center gap-2 bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
                📂 בחר קובץ
              </button>
              <button type="button"
                onClick={() => document.getElementById('docCameraInput').click()}
                className="flex items-center gap-2 border border-[#A89582] text-[#A89582] px-4 py-2 rounded-full text-sm font-medium hover:bg-[#A89582]/10 transition-colors">
                📷 מצלמה
              </button>
            </div>
          </div>
        )}
      </div>

      {/* שדות */}
      <input placeholder="שם המסמך" value={newDoc.name}
        onChange={e => update('name', e.target.value)} className={inputClass + ' mb-3'} />

      {/* בחירת תיקייה */}
      <div className="mb-3">
        <select value={newDoc.type} onChange={e => update('type', e.target.value)} className={inputClass + ' mb-1.5'}>
          <option value="">בחר תיקייה</option>
          {docTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        {showNewCategory ? (
          <div className="flex gap-2 items-center">
            <input autoFocus placeholder="שם תיקייה חדשה" value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
              className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60" />
            <button onClick={handleAddCategory} className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors">שמור</button>
            <button onClick={() => setShowNewCategory(false)} className="text-[#A89582]/60 text-sm px-2 hover:text-[#A89582]">ביטול</button>
          </div>
        ) : (
          <button onClick={() => setShowNewCategory(true)} className="text-xs text-[#A89582] hover:underline">+ הוסף תיקייה חדשה</button>
        )}
      </div>

      <input type="date" value={newDoc.date}
        onChange={e => update('date', e.target.value)} className={inputClass + ' mb-3'} />
      <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
        onChange={e => update('notes', e.target.value)} className={inputClass + ' mb-3'} />

      {/* עבור מי */}
      {activeMember && activeMember !== 'self' ? (
        <div className="mb-4 flex items-center gap-2 bg-[#A89582]/10 border border-[#A89582]/30 rounded-2xl px-4 py-2.5">
          <span className="text-sm text-[#A89582]">👤</span>
          <span className="text-sm text-[#A89582] font-medium">מסמך עבור: <strong>{activeMemberName}</strong></span>
        </div>
      ) : members.length > 0 && activeMember !== 'self' && (
        <div className="mb-4">
          <label className="text-xs text-[#A89582] font-medium block mb-1.5">עבור מי?</label>
          <select value={newDoc.memberId || ''}
            onChange={e => {
              const m = members.find(x => x.id === e.target.value)
              setNewDoc(p => ({ ...p, memberId: e.target.value || '', memberName: m?.name || '' }))
            }}
            className={inputClass}>
            <option value="">אני (עצמי)</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name} · {m.relation}</option>)}
          </select>
        </div>
      )}

      {/* כפתורים */}
      <div className="flex gap-3 justify-center">
        <button onClick={handleSave} disabled={uploading || analyzing}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">
          שמור
        </button>
        <button onClick={handleCancel}
          className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">
          ביטול
        </button>
      </div>
    </div>
  )
}
