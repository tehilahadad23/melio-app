const pill = (active) =>
  `px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
    active ? 'bg-[#A89582] text-white' : 'border border-[#CBBBAA] text-[#3A3A3A] hover:bg-[#E8DED2]'
  }`

export default function MemberFilter({ members, activeMember, onSelect }) {
  if (!members.length) return null

  return (
    <div className="flex gap-2 flex-wrap justify-center mb-4">
      <button onClick={() => onSelect(null)}         className={pill(!activeMember)}>הכל</button>
      <button onClick={() => onSelect('self')}       className={pill(activeMember === 'self')}>שלי</button>
      {members.map(m => (
        <button key={m.id} onClick={() => onSelect(m.id)} className={pill(activeMember === m.id)}>
          {m.name}
        </button>
      ))}
    </div>
  )
}
