export default function DocList({ docs, onSelect }) {
  if (docs.length === 0) {
    return (
      <div className="bg-white/75 border border-[#CBBBAA] rounded-[30px] shadow-md p-10 text-center w-full max-w-2xl">
        <p className="text-4xl mb-3">📭</p>
        <p className="text-[#A89582] font-medium">אין מסמכים</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 w-full max-w-2xl">
      {docs.map(doc => (
        <div key={doc.id} onClick={() => onSelect(doc)}
          className="flex items-center gap-4 bg-white/80 border border-[#CBBBAA] rounded-2xl px-5 py-4 cursor-pointer hover:bg-[#E8DED2] hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-full bg-[#CBBBAA]/30 flex items-center justify-center flex-shrink-0">
            <span className="text-lg">📄</span>
          </div>
          <div className="flex-1 text-right">
            <p className="text-sm font-semibold text-[#3A3A3A]">{doc.name}</p>
            {doc.memberName && <p className="text-xs text-[#A89582]/80 mt-0.5">עבור: {doc.memberName}</p>}
            {doc.notes && <p className="text-xs text-[#3A3A3A]/50 mt-0.5 line-clamp-1">{doc.notes}</p>}
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs font-medium text-[#A89582]">{doc.date}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
