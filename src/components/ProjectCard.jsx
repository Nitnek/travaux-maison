import StatusBadge from './StatusBadge'

const STATUS_ORDER = ['planifié', 'en cours', 'en pause', 'terminé']

export default function ProjectCard({ project, onClick, onCycleStatus }) {
  const total = project.materials?.length ?? 0
  const purchased = project.materials?.filter(m => m.purchased).length ?? 0
  const totalPrice = project.materials?.reduce((sum, m) => sum + (m.unitPrice ?? 0) * (m.quantity ?? 1), 0) ?? 0
  const purchasedPrice = project.materials?.filter(m => m.purchased).reduce((sum, m) => sum + (m.unitPrice ?? 0) * (m.quantity ?? 1), 0) ?? 0
  const pct = total ? Math.round((purchased / total) * 100) : 0

  function cycleStatus(e) {
    e.stopPropagation()
    const idx = STATUS_ORDER.indexOf(project.status)
    onCycleStatus(project.id, STATUS_ORDER[(idx + 1) % STATUS_ORDER.length])
  }

  return (
    <div onClick={onClick} className="bg-slate-800 rounded-2xl p-4 active:scale-[0.98] transition-transform cursor-pointer">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{project.name}</h3>
          <p className="text-slate-500 text-xs mt-0.5">{project.type}</p>
        </div>
        <StatusBadge status={project.status} onClick={cycleStatus} />
      </div>

      {total > 0 && (
        <>
          <div className="w-full bg-slate-700 rounded-full h-1.5 mb-2">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>{purchased}/{total} article{total > 1 ? 's' : ''} acheté{purchased > 1 ? 's' : ''}</span>
            <span className="text-slate-400">
              {purchasedPrice.toFixed(2)} / {totalPrice.toFixed(2)} €
            </span>
          </div>
        </>
      )}

      {total === 0 && (
        <p className="text-xs text-slate-600 italic">Aucun matériau défini</p>
      )}
    </div>
  )
}
