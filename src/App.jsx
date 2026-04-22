import { useState, useEffect } from 'react'
import { useProjects } from './hooks/useProjects'
import { useGistSync } from './hooks/useGistSync'
import Login from './components/Login'
import ProjectCard from './components/ProjectCard'
import ProjectDetail from './components/ProjectDetail'
import SyncSettings from './components/SyncSettings'

const TABS = [
  { id: 'projects', label: 'Projets', icon: '🔨' },
  { id: 'settings', label: 'Réglages', icon: '⚙️' },
]

export default function App() {
  const { projects, setProjects, updateProject, toggleMaterial, deleteProject } = useProjects()
  const { fetchFromGist, pushToGist, saveCredentials, clearCredentials, hasCredentials, syncing, lastSync, syncError } = useGistSync()
  const [auth, setAuth] = useState(() => sessionStorage.getItem('auth') === '1')
  const [tab, setTab] = useState('projects')
  const [activeProject, setActiveProject] = useState(null)
  const [credsStored, setCredsStored] = useState(hasCredentials)

  useEffect(() => {
    if (!auth || !hasCredentials()) return
    fetchFromGist().then(data => { if (data) setProjects(data) })
  }, [auth, credsStored])

  useEffect(() => {
    if (!auth || !hasCredentials()) return
    pushToGist(projects)
  }, [projects])

  if (!auth) return <Login onSuccess={() => setAuth(true)} />

  if (activeProject) {
    const project = projects.find(p => p.id === activeProject)
    if (project) return (
      <ProjectDetail
        project={project}
        onBack={() => setActiveProject(null)}
        onCycleStatus={(id, status) => updateProject(id, { status })}
        onToggleMaterial={toggleMaterial}
        onDelete={(id) => { deleteProject(id); setActiveProject(null) }}
      />
    )
  }

  const inProgress = projects.filter(p => p.status === 'en cours')
  const others = projects.filter(p => p.status !== 'en cours')

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col max-w-lg mx-auto">
      <header className="px-5 pt-8 pb-4 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Travaux Maison</h1>
          <p className="text-slate-500 text-sm mt-0.5">{projects.length} projet{projects.length > 1 ? 's' : ''}</p>
        </div>
        {credsStored && (
          <div className="mt-1">
            {syncing ? <span className="text-xs text-blue-400">sync…</span>
              : syncError ? <span className="text-xs text-red-400">⚠ sync</span>
              : <span className="text-xs text-emerald-500">✓ sync</span>}
          </div>
        )}
      </header>

      <main className="flex-1 px-4 pb-24 space-y-4 overflow-y-auto">
        {tab === 'projects' && (
          <>
            {projects.length === 0 && (
              <div className="text-center py-16 text-slate-500">
                <p className="text-5xl mb-3">🏠</p>
                <p className="font-medium text-slate-400">Aucun projet pour l'instant</p>
                <p className="text-sm mt-1">Décris ton projet à Claude pour commencer</p>
              </div>
            )}
            {inProgress.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">En cours</p>
                <div className="space-y-3">
                  {inProgress.map(p => (
                    <ProjectCard key={p.id} project={p} onClick={() => setActiveProject(p.id)}
                      onCycleStatus={(id, status) => updateProject(id, { status })} />
                  ))}
                </div>
              </div>
            )}
            {others.length > 0 && (
              <div>
                {inProgress.length > 0 && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Autres projets</p>}
                <div className="space-y-3">
                  {others.map(p => (
                    <ProjectCard key={p.id} project={p} onClick={() => setActiveProject(p.id)}
                      onCycleStatus={(id, status) => updateProject(id, { status })} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {tab === 'settings' && (
          <SyncSettings
            hasCredentials={credsStored}
            onSave={(pat, gistId) => { saveCredentials(pat, gistId); setCredsStored(true) }}
            onClear={() => { clearCredentials(); setCredsStored(false) }}
            syncing={syncing} lastSync={lastSync} syncError={syncError}
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-slate-900/95 backdrop-blur border-t border-slate-800 flex z-40">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors ${tab === t.id ? 'text-blue-400' : 'text-slate-500'}`}>
            <span className="text-xl">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
