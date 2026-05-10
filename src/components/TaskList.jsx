export default function TaskList({ tasks, onToggle, onDelete }) {
  if (!tasks.length) return null

  return (
    <div className="w-full max-w-2xl bg-white/75 border border-[#CBBBAA] rounded-[30px] px-7 py-6 shadow-md mt-6">
      <h3 className="text-base font-bold text-[#A89582] mb-4">משימות לביצוע</h3>
      <div className="flex flex-col gap-2">
        {tasks.map(task => (
          <div key={task.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors ${
            task.completed ? 'bg-gray-50 opacity-60' : task.urgent ? 'bg-red-50 border border-red-100' : 'bg-[#CBBBAA]/10'
          }`}>
            <button onClick={() => onToggle(task)} className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
              task.completed ? 'bg-[#A89582] border-[#A89582] text-white' : 'border-[#CBBBAA] hover:border-[#A89582]'
            }`}>
              {task.completed && <span className="text-xs">✓</span>}
            </button>
            <div className="flex-1 text-right">
              <p className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-[#3A3A3A]'}`}>{task.text}</p>
              {task.documentName && <p className="text-xs text-[#A89582]/70 mt-0.5">מתוך: {task.documentName}</p>}
            </div>
            {task.urgent && !task.completed && <span className="text-xs text-red-400 font-medium flex-shrink-0">דחוף</span>}
            <button onClick={() => onDelete(task.id)} className="text-gray-300 hover:text-red-400 transition-colors text-sm flex-shrink-0">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}
