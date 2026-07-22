export type EvidenceType =
  | 'photo'
  | 'document'
  | 'note'
  | 'suspect'
  | 'location'
  | 'clipping'
  | 'fingerprint'

export type PinColor = 'crimson' | 'gold' | 'blue' | 'black' | 'ivory'
export type InteractionMode = 'select' | 'lasso' | 'connect' | 'pan'
export type ViewMode = 'board' | 'timeline' | 'graph'
export type EvidenceVisual = 'person' | 'vehicle' | 'building' | 'interior' | 'fiber' | 'key' | 'blueprint' | 'map' | 'document'

export interface EvidenceMetadata {
  date?: string
  location?: string
  source?: string
  status?: 'verified' | 'unverified' | 'conflicting'
  confidence: number
  notes?: string
  addedBy?: string
  tags: string[]
}

export interface EvidenceNode {
  id: string
  type: EvidenceType
  title: string
  subtitle: string
  body?: string
  image?: string
  visual?: EvidenceVisual
  position: [number, number, number]
  size: [number, number]
  rotation: number
  color: string
  pinColor: PinColor
  metadata: EvidenceMetadata
}

export interface EvidenceConnection {
  id: string
  from: string
  to: string
  label: string
  type: 'witness' | 'location' | 'timeline' | 'financial' | 'custom'
  confidence: number
  color: string
  createdAt: string
}

export interface BoardSnapshot {
  nodes: EvidenceNode[]
  connections: EvidenceConnection[]
}

export interface LassoRect {
  x: number
  y: number
  width: number
  height: number
}
