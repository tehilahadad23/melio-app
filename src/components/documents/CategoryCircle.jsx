export default function CategoryCircle({ type, icon, count, onClick, onShare }) {
  return (
    <div
      onClick={onClick}
      className="w-[190px] h-[190px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all"
    >
      <span className="text-3xl mb-1">{icon}</span>
      <h3 className="font-bold text-[#3A3A3A] text-sm mb-1">{type}</h3>
      <p className="text-xs text-[#A89582]">{count} מסמכים</p>
      <button
        onClick={e => { e.stopPropagation(); onShare() }}
        className="mt-2 text-xs bg-[#CBBBAA]/30 hover:bg-[#CBBBAA]/60 text-[#A89582] px-3 py-1 rounded-full transition-colors"
      >
        📤 שתף
      </button>
      <p className="text-xs mt-1 text-[#3A3A3A]/40">{count === 0 ? 'אין מסמכים' : 'לחץ לצפייה'}</p>
    </div>
  )
}
