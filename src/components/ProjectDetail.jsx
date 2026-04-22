import StatusBadge from './StatusBadge'

const STATUS_ORDER = ['planifié', 'en cours', 'en pause', 'terminé']

export default function ProjectDetail({ project, onBack, onCycleStatus, onToggleMaterial, onDelete }) {
  const materials = project.materials ?? []
  const purchased = materials.filter(m => m.purchased).length
  const totalPrice = materials.reduce((sum, m) => sum + (m.unitPrice ?? 0) * (m.quantity ?? 1), 0)
  const remainingPrice = materials.filter(m => !m.purchased).reduce((sum, m) => sum + (m.unitPrice ?? 0) * (m.quantity ?? 1), 0)
  const pct = materials.length ? Math.round((purchased / materials.length) * 100) : 0

  function cycleStatus() {
    const idx = STATUS_ORDER.indexOf(project.status)
    onCycleStatus(project.id, STATUS_ORDER[(idx + 1) % STATUS_ORDER.length])
  }

  const byCategory = materials.reduce((acc, m) => {
    const cat = m.category || 'Matériaux'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(m)
    return acc
  }, {})

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100 max-w-lg mx-auto">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <button onClick={onBack} className="text-slate-400 text-sm mb-3 flex items-center gap-1">
          ← Retour
        </button>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">{project.name}</h1>
            <p className="text-slate-500 text-sm">{project.type}</p>
          </div>
          <StatusBadge status={project.status} onClick={cycleStatus} />
        </div>

        {/* Dimensions */}
        {project.dimensions && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {Object.entries(project.dimensions).map(([key, val]) => (
              <span key={key} className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-lg">
                {key} : <span className="text-white font-medium">{val}</span>
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Stats */}
      {materials.length > 0 && (
        <div className="px-4 mb-4">
          <div className="bg-slate-800 rounded-2xl p-4">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm text-slate-400">Achats</span>
              <span className="text-sm font-semibold text-white">{pct}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
              <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>{purchased}/{materials.length} articles achetés</span>
              <span>Reste : <span className="text-white font-medium">{remainingPrice.toFixed(2)} €</span> / {totalPrice.toFixed(2)} €</span>
            </div>
          </div>
        </div>
      )}

      {/* Liste matériaux */}
      <main className="flex-1 px-4 pb-24 space-y-4">
        {materials.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <p className="text-3xl mb-2">📋</p>
            <p>Aucun matériau pour ce projet</p>
            <p className="text-xs mt-1">Demande à Claude de générer la liste</p>
          </div>
        )}

        {Object.entries(byCategory).map(([category, items]) => (
          <div key={category}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{category}</p>
            <div className="space-y-2">
              {items.map(m => (
                <div
                  key={m.id}
                  onClick={() => onToggleMaterial(project.id, m.id)}
                  className={`bg-slate-800 rounded-xl p-3 flex items-start gap-3 cursor-pointer active:scale-[0.98] transition-transform ${m.purchased ? 'opacity-50' : ''}`}
                >
                  <div className={`mt-0.5 flex-none w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    m.purchased ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'
                  }`}>
                    {m.purchased && <span className="text-white text-xs">✓</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${m.purchased ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {m.name}
                    </p>
                    {m.reference && <p className="text-xs text-slate-500 mt-0.5">Réf. {m.reference}</p>}
                    {m.notes && <p className="text-xs text-slate-500 mt-0.5 italic">{m.notes}</p>}
                  </div>
                  <div className="flex-none text-right">
                    <p className="text-sm font-semibold text-white">{m.quantity} {m.unit}</p>
                    {m.unitPrice != null && (
                      <p className="text-xs text-slate-400">{(m.unitPrice * m.quantity).toFixed(2)} €</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </main>

      {/* Footer actions */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto p-4 bg-slate-900/95 backdrop-blur border-t border-slate-800">
        <button
          onClick={() => { if (confirm('Supprimer ce projet ?')) onDelete(project.id) }}
          className="w-full py-3 rounded-xl bg-red-900/40 text-red-400 text-sm font-medium active:scale-95 transition-transform"
        >
          Supprimer le projet
        </button>
      </div>
    </div>
  )
}
