import { useState, useEffect } from 'react'

const STORAGE_KEY = 'travaux-maison'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useProjects() {
  const [projects, setProjects] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  }, [projects])

  function updateProject(id, data) {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
  }

  function toggleMaterial(projectId, materialId) {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      return {
        ...p,
        materials: p.materials.map(m =>
          m.id === materialId ? { ...m, purchased: !m.purchased } : m
        ),
      }
    }))
  }

  function deleteProject(id) {
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  return { projects, setProjects, updateProject, toggleMaterial, deleteProject }
}
