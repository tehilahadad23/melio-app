export default function SubFolderGrid({ subFolders, documents, docsWithoutSub, onSelect }) {
  return (
    <div className="w-full max-w-3xl">
      <div className="flex gap-6 flex-wrap justify-center">
        {subFolders.map(sf => {
          const count = documents.filter(d => d.subFolder === sf).length
          const latest = documents.filter(d => d.subFolder === sf).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))[0]
          return (
            <div key={sf} onClick={() => onSelect(sf)}
              className="w-[170px] h-[170px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all">
              <span className="text-2xl mb-2">📂</span>
              <p className="text-sm font-bold text-[#3A3A3A] mb-1">{sf}</p>
              <p className="text-xs text-[#A89582]">{count} מסמכים</p>
              {latest && <p className="text-[10px] text-[#3A3A3A]/40 mt-1">{latest.date}</p>}
            </div>
          )
        })}
        {docsWithoutSub.length > 0 && (
          <div onClick={() => onSelect('__none__')}
            className="w-[170px] h-[170px] rounded-full bg-white/75 border border-[#CBBBAA] shadow-md flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:bg-[#E8DED2] hover:scale-105 transition-all">
            <span className="text-2xl mb-2">📄</span>
            <p className="text-sm font-bold text-[#3A3A3A] mb-1">כללי</p>
            <p className="text-xs text-[#A89582]">{docsWithoutSub.length} מסמכים</p>
          </div>
        )}
      </div>
    </div>
  )
}
