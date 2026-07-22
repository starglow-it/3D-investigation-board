export type EvidenceType =
  | 'photo'
  | 'document'
  | 'note'
  | 'suspect'
  | 'location'
  | 'clipping'
  | 'fingerprint'

export type PinColor = 'crimson' | 'gold' | 'blue' | 'black' | 'ivory'

export interface EvidenceMetadata {
  date?: string
  location?: string
  source?: string
  status?: 'verified' | 'unverified' | 'conflicting'
  confidence: number
  notes?: string
  tags: string[]
}

export interface EvidenceNode {
  id: string
  type: EvidenceType
  title: string
  subtitle: string
  body?: string
  image?: string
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
