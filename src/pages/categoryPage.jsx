import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, deleteDocument, addDocument } from '../services/documentService'
import { getDoctors } from '../services/doctorService'
import { getTasks, toggleTask, deleteTask, addTask } from '../services/tasksService'
import { getMembers } from '../services/familyService'
import Navbar from '../components/Navbar'
import TaskList from '../components/TaskList'
import DocViewerModal from '../components/documents/DocViewerModal'
import SubFolderGrid from '../components/documents/SubFolderGrid'
import DocList from '../components/documents/DocList'
import CategoryAddForm from '../components/documents/CategoryAddForm'

const applyFilter = (docs, catDecoded, activeMember) =>
  docs.filter(d => {
    if (d.type !== catDecoded) return false
    if (!activeMember) return true
    if (activeMember === 'self') return !d.memberId
    return d.memberId === activeMember
  })

function CategoryPage() {
  const { category } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [documents, setDocuments] = useState([])
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [doctors, setDoctors] = useState([])
  const [members, setMembers] = useState([])
  const [activeSubFolder, setActiveSubFolder] = useState(null)
  const [tasks, setTasks] = useState([])

  const catDecoded = decodeURIComponent(category)
  const urlParams = new URLSearchParams(location.search)
  const activeMember = urlParams.get('member')
  const activeMemberName = urlParams.get('name') || ''

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [docs, docsList, allTasks, membersList] = await Promise.all([
          getDocuments(user.uid), getDoctors(user.uid), getTasks(user.uid), getMembers(user.uid)
        ])
        const filtered = applyFilter(docs, catDecoded, activeMember)
        setDocuments(filtered)
        setDoctors(docsList)
        setMembers(membersList)
        const docIds = new Set(filtered.map(d => d.id))
        const docNames = new Set(filtered.map(d => d.name))
        setTasks(allTasks.filter(t =>
          (t.documentId && docIds.has(t.documentId)) || (!t.documentId && docNames.has(t.documentName))
        ))
      } catch (err) {
        console.error('שגיאה בטעינת נתונים:', err)
      }
    }
    if (user) fetchAll()
  }, [user, catDecoded, activeMember])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setSelectedDoc(null) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const subFolders = [...new Set(documents.map(d => d.subFolder).filter(Boolean))].sort()
  const hasSubFolders = subFolders.length > 0
  const docsWithoutSub = documents.filter(d => !d.subFolder)
  const visibleDocs = documents
    .filter(d => {
      if (!activeSubFolder) return true
      if (activeSubFolder === '__none__') return !d.subFolder
      return d.subFolder === activeSubFolder
    })
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))

  const handleDelete = async (docId) => {
    await deleteDocument(docId)
    setDocuments(prev => prev.filter(d => d.id !== docId))
    setSelectedDoc(null)
  }

  const handleSaveDoc = async (doc, taskList) => {
    const docId = await addDocument(user.uid, doc)
    const newDoc = { ...doc, id: docId, userId: user.uid, createdAt: new Date().toISOString() }
    setDocuments(prev => [...prev, newDoc])
    const newTasks = []
    for (const task of taskList) {
      const taskId = await addTask(user.uid, { text: task.text, urgent: task.urgent, documentId: docId, documentName: doc.name })
      newTasks.push({ id: taskId, text: task.text, urgent: task.urgent, documentId: docId, documentName: doc.name, completed: false, createdAt: new Date().toISOString() })
    }
    if (newTasks.length > 0) setTasks(prev => [...prev, ...newTasks])
    setShowAddForm(false)
  }

  const handleToggleTask = async (task) => {
    await toggleTask(task.id, !task.completed)
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
  }

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId)
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  const backUrl = '/documents' + (activeMember ? '?member=' + activeMember : '')

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1EC] to-[#E8DED2]" dir="rtl">
      <Navbar />

      {selectedDoc && (
        <DocViewerModal
          selectedDoc={selectedDoc}
          doctors={doctors}
          onClose={() => setSelectedDoc(null)}
          onDelete={handleDelete}
        />
      )}

      <div className="flex flex-col items-center px-5 pt-8 pb-20">
        <div className="flex items-center gap-2 mb-1 text-sm text-[#A89582]/70">
          <button onClick={() => navigate(backUrl)} className="hover:text-[#A89582] transition-colors">מסמכים</button>
          <span>/</span>
          {activeSubFolder ? (
            <>
              <button onClick={() => setActiveSubFolder(null)} className="hover:text-[#A89582] transition-colors">{catDecoded}</button>
              <span>/</span>
              <span className="text-[#3A3A3A] font-medium">{activeSubFolder === '__none__' ? 'כללי' : activeSubFolder}</span>
            </>
          ) : (
            <span className="text-[#3A3A3A] font-medium">{catDecoded}</span>
          )}
        </div>

        <h2 className="text-2xl font-bold text-[#3A3A3A] mb-1">
          {activeSubFolder === '__none__' ? 'כללי' : activeSubFolder || catDecoded}
        </h2>
        <p className="text-sm text-[#A89582] mb-5">{visibleDocs.length} מסמכים</p>

        <div className="flex gap-3 mb-6 flex-wrap justify-center">
          <button onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-[#A89582] to-[#8f7d6d] text-white px-5 py-2.5 rounded-full text-sm font-medium hover:shadow-md transition-all">
            ➕ הוסף מסמך
          </button>
          {activeSubFolder ? (
            <button onClick={() => setActiveSubFolder(null)}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
              ← חזרה לתיקיות
            </button>
          ) : (
            <button onClick={() => navigate(backUrl)}
              className="border border-[#CBBBAA] text-[#3A3A3A] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#E8DED2] transition-colors">
              ← חזרה
            </button>
          )}
        </div>

        {showAddForm && (
          <CategoryAddForm
            catDecoded={catDecoded}
            members={members}
            activeMember={activeMember}
            activeMemberName={activeMemberName}
            subFolders={subFolders}
            activeSubFolder={activeSubFolder}
            onSave={handleSaveDoc}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {!activeSubFolder && hasSubFolders ? (
          <SubFolderGrid
            subFolders={subFolders}
            documents={documents}
            docsWithoutSub={docsWithoutSub}
            onSelect={setActiveSubFolder}
          />
        ) : (
          <DocList docs={visibleDocs} onSelect={setSelectedDoc} />
        )}

        <TaskList tasks={tasks} onToggle={handleToggleTask} onDelete={handleDeleteTask} />
      </div>
    </div>
  )
}

export default CategoryPage
