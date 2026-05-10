import { useState } from 'react'

export default function ShareMenu({ urls, names, doctors = [], onClose }) {
  const [showDoctors, setShowDoctors] = useState(false)

  const allLinks = urls.map((url, i) => `${names[i]}: ${url}`).join('\n')
  const text = `מסמכים רפואיים מ-Melio:\n${allLinks}`

  const openWhatsApp = () => { window.open('https://wa.me/?text=' + encodeURIComponent(text)); onClose() }
  const openEmail    = () => { window.open('mailto:?subject=' + encodeURIComponent('מסמכים רפואיים מ-Melio') + '&body=' + encodeURIComponent(text)); onClose() }
  const openDoctor   = (d) => { window.open('mailto:' + d.email + '?subject=' + encodeURIComponent('מסמכים רפואיים מ-Melio') + '&body=' + encodeURIComponent(text)); onClose() }
  const copyLinks    = () => { navigator.clipboard.writeText(allLinks); alert('הקישורים הועתקו!'); onClose() }

  const btn = 'w-full py-3 rounded-full font-medium transition-all text-sm'

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="bg-white/97 border border-[#CBBBAA] rounded-[30px] p-7 flex flex-col gap-3 min-w-[280px] text-center shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="text-base font-bold text-[#3A3A3A] mb-1">שיתוף מסמכים</h3>

        <button onClick={openWhatsApp} className={btn + ' bg-[#25D366] text-white hover:brightness-105 hover:shadow-md'}>שתף ב-WhatsApp</button>
        <button onClick={openEmail}    className={btn + ' bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white hover:shadow-md'}>שלח במייל</button>

        {doctors.length > 0 && (
          <div>
            <button onClick={() => setShowDoctors(v => !v)} className={btn + ' border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}>
              שלח לרופא {showDoctors ? '▲' : '▼'}
            </button>
            {showDoctors && (
              <div className="mt-2 flex flex-col gap-1.5 text-right">
                {doctors.map(d => (
                  <button key={d.id} onClick={() => openDoctor(d)} className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F1EC] hover:bg-[#E8DED2] transition-colors text-sm">
                    <span className="font-medium text-[#3A3A3A]">{d.name}</span>
                    {d.specialty && <span className="text-[#A89582] text-xs mr-2">{d.specialty}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button onClick={copyLinks} className={btn + ' border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'}>העתק קישור</button>
        <button onClick={onClose} className="text-sm text-[#A89582]/60 hover:text-[#A89582] pt-1 transition-colors">ביטול</button>
      </div>
    </div>
  )
}
