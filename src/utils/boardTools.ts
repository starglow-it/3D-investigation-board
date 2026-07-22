import type { EvidenceNode, EvidenceType, LassoRect } from '../types'

export interface EvidenceFilters {
  status: EvidenceNode['metadata']['status'] | 'all'
  type: EvidenceType | 'all'
  query: string
}

export function matchesEvidenceFilters(node: EvidenceNode, filters: EvidenceFilters) {
  if (filters.status !== 'all' && node.metadata.status !== filters.status) return false
  if (filters.type !== 'all' && node.type !== filters.type) return false
  if (!filters.query.trim()) return true
  const searchText = `${node.title} ${node.subtitle} ${node.body ?? ''} ${node.metadata.tags.join(' ')}`.toLowerCase()
  return searchText.includes(filters.query.trim().toLowerCase())
}

export function pointInRect(x: number, y: number, rect: LassoRect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height
}
