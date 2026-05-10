import { useState } from 'react'

export default function DocViewerModal({ selectedDoc, doctors, onClose, onDelete }) {
  const [showDoctorShare, setShowDoctorShare] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)

  const handleDownload = async () => {
    const response = await fetch(selectedDoc.fileUrl)
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = selectedDoc.name; a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleShare = () =>
    window.open('mailto:?subject=' + encodeURIComponent('מסמך מ-Melio') + '&body=' + encodeURIComponent(selectedDoc.name + ': ' + selectedDoc.fileUrl))

  const handleWhatsApp = () =>
    window.open('https://wa.me/?text=' + encodeURIComponent('מסמך מ-Melio\n' + selectedDoc.name + ': ' + selectedDoc.fileUrl))

  const handleDoctorShare = (doctor) => {
    window.open('mailto:' + doctor.email + '?subject=' + encodeURIComponent('מסמך רפואי מ-Melio') + '&body=' + encodeURIComponent(selectedDoc.name + ': ' + selectedDoc.fileUrl))
    setShowDoctorShare(false)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedDoc.fileUrl)
    alert('הקישור הועתק!')
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col" onClick={onClose}>
      <div className="flex gap-2 p-4 bg-white/10 justify-center flex-wrap" onClick={e => e.stopPropagation()}>
        <button onClick={handleDownload} className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">הורד</button>
        <button onClick={handleShare} className="bg-[#A89582] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#8f7d6d] transition-colors">מייל</button>
        <button onClick={handleWhatsApp} className="bg-[#25D366] text-white px-4 py-2 rounded-full text-sm font-medium hover:brightness-105 transition-colors">WhatsApp</button>
        {doctors.length > 0 && (
          <button onClick={() => setShowDoctorShare(v => !v)} className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">
            שלח לרופא {showDoctorShare ? '▲' : '▼'}
          </button>
        )}
        <button onClick={handleCopy} className="bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors border border-white/40">העתק קישור</button>
        <button onClick={() => onDelete(selectedDoc.id)} className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-600 transition-colors">מחק</button>
        <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-600 transition-colors">סגור</button>
      </div>

      {showDoctorShare && (
        <div className="flex justify-center px-4 py-2 bg-white/5" onClick={e => e.stopPropagation()}>
          <div className="flex flex-wrap gap-2 justify-center max-w-lg">
            {doctors.map(d => (
              <button key={d.id} onClick={() => handleDoctorShare(d)} className="bg-white/90 text-[#3A3A3A] px-4 py-2 rounded-full text-sm hover:bg-white transition-colors">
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
              <button onClick={() => setShowAnalysis(v => !v)} className="border border-[#A89582] text-[#A89582] px-5 py-2 rounded-full text-sm font-medium hover:bg-[#A89582]/10 transition-all">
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
  )
}
