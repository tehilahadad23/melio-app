import { useState } from 'react'
import { uploadFile, analyzeDocument } from '../../services/documentService'

const inputClass = 'w-full border border-[#CBBBAA] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60 transition-all mb-3'

export default function CategoryAddForm({ catDecoded, members, activeMember, activeMemberName, subFolders, activeSubFolder, onSave, onCancel }) {
  const [newDoc, setNewDoc] = useState({
    name: '', date: '', notes: '', fileUrl: '',
    subFolder: activeSubFolder && activeSubFolder !== '__none__' ? activeSubFolder : '',
    memberId: '', memberName: ''
  })
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [newSubFolder, setNewSubFolder] = useState('')
  const [showNewSubFolder, setShowNewSubFolder] = useState(false)

  const update = (field, value) => setNewDoc(prev => ({ ...prev, [field]: value }))

  const handleFile = async (file) => {
    if (!file) return
    setUploading(true); setAnalyzing(true); setAiResult(null)
    const [url, analysis] = await Promise.all([uploadFile(file), analyzeDocument(file)])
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
    setUploading(false); setAnalyzing(false)
  }

  const handleSave = () => {
    if (!newDoc.name || !newDoc.date) { alert('אנא מלאי שם ותאריך'); return }
    onSave({ ...newDoc, type: catDecoded }, aiResult?.tasks || [])
  }

  const handleCancel = () => {
    setNewDoc({ name: '', date: '', notes: '', fileUrl: '', subFolder: '', memberId: '', memberName: '' })
    setAiResult(null)
    onCancel()
  }

  const confirmSubFolder = () => {
    if (newSubFolder.trim()) {
      update('subFolder', newSubFolder.trim())
      setShowNewSubFolder(false)
      setNewSubFolder('')
    }
  }

  return (
    <div className="w-full max-w-md bg-white/80 border border-[#CBBBAA] rounded-[30px] shadow-md px-7 py-6 mb-8">
      <div
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
        className="border-2 border-dashed border-[#CBBBAA] rounded-2xl p-6 text-center mb-4 text-[#A89582] bg-[#CBBBAA]/10"
      >
        <input id="catFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={e => handleFile(e.target.files[0])} className="hidden" />
        <input id="catCameraInput" type="file" accept="image/*" capture="environment"
          onChange={e => handleFile(e.target.files[0])} className="hidden" />
        {analyzing ? (
          <div><p className="text-3xl mb-2">🤖</p><p className="font-medium">מנתח מסמך עם AI...</p></div>
        ) : uploading ? (
          <p className="font-medium">⏳ מעלה קובץ...</p>
        ) : aiResult ? (
          <div className="text-right">
            <p className="text-green-600 font-medium mb-1">✅ הקובץ הועלה ונותח!</p>
            <p className="text-sm text-[#3A3A3A] font-medium">📁 {aiResult.category || catDecoded}</p>
            {aiResult.summary && <p className="text-sm text-[#3A3A3A]/60 mt-1">{aiResult.summary}</p>}
          </div>
        ) : (
          <div>
            <p className="text-3xl mb-2">📁</p>
            <p className="text-sm mb-4">גרור קובץ לכאן</p>
            <div className="flex gap-3 justify-center">
              <button type="button"
                onClick={() => document.getElementById('catFileInput').click()}
                className="flex items-center gap-2 bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">
                📂 בחר קובץ
              </button>
              <button type="button"
                onClick={() => document.getElementById('catCameraInput').click()}
                className="flex items-center gap-2 border border-[#A89582] text-[#A89582] px-4 py-2 rounded-full text-sm font-medium hover:bg-[#A89582]/10 transition-colors">
                📷 מצלמה
              </button>
            </div>
          </div>
        )}
      </div>

      <input placeholder="שם המסמך" value={newDoc.name}
        onChange={e => update('name', e.target.value)} className={inputClass} />

      <div className="mb-3">
        {subFolders.length > 0 && !showNewSubFolder && (
          <select value={newDoc.subFolder} onChange={e => update('subFolder', e.target.value)} className={inputClass + ' mb-1'}>
            <option value="">סוג בדיקה (אופציונלי)</option>
            {subFolders.map(sf => <option key={sf} value={sf}>{sf}</option>)}
          </select>
        )}
        {showNewSubFolder ? (
          <div className="flex gap-2 items-center">
            <input autoFocus placeholder="סוג בדיקה חדש (למשל: MRI)"
              value={newSubFolder} onChange={e => setNewSubFolder(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && confirmSubFolder()}
              className="flex-1 border border-[#CBBBAA] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A89582] bg-white/60" />
            <button onClick={confirmSubFolder} className="bg-[#A89582] text-white px-3 py-2 rounded-xl text-sm hover:bg-[#8f7d6d] transition-colors">אישור</button>
            <button onClick={() => setShowNewSubFolder(false)} className="text-[#A89582]/60 text-sm px-2 hover:text-[#A89582]">ביטול</button>
          </div>
        ) : (
          <button onClick={() => setShowNewSubFolder(true)} className="text-xs text-[#A89582] hover:underline">+ הוסף סוג בדיקה חדש</button>
        )}
        {newDoc.subFolder && !showNewSubFolder && (
          <p className="text-xs text-[#A89582] mt-1">נבחר: <strong>{newDoc.subFolder}</strong></p>
        )}
      </div>

      <input type="date" value={newDoc.date}
        onChange={e => update('date', e.target.value)} className={inputClass} />
      <input placeholder="הערות (אופציונלי)" value={newDoc.notes}
        onChange={e => update('notes', e.target.value)} className={inputClass} />

      {activeMember && activeMember !== 'self' ? (
        <div className="mb-3 flex items-center gap-2 bg-[#A89582]/10 border border-[#A89582]/30 rounded-2xl px-4 py-2.5">
          <span className="text-sm text-[#A89582]">👤</span>
          <span className="text-sm text-[#A89582] font-medium">מסמך עבור: <strong>{activeMemberName}</strong></span>
        </div>
      ) : members.length > 0 && activeMember !== 'self' && (
        <div className="mb-3">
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

      <div className="flex gap-3 justify-center mt-2">
        <button onClick={handleSave} disabled={uploading || analyzing}
          className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:shadow-md transition-all disabled:opacity-50">שמור</button>
        <button onClick={handleCancel}
          className="border border-[#CBBBAA] text-[#3A3A3A] px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#E8DED2] transition-colors">ביטול</button>
      </div>
    </div>
  )
}
