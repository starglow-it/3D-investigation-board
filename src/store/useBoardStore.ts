import { create } from 'zustand'
import { initialConnections, initialNodes } from '../data/initialCase'
import type { BoardSnapshot, EvidenceConnection, EvidenceNode, EvidenceType, InteractionMode, LassoRect, ViewMode } from '../types'

const STORAGE_KEY = 'casebook-blackwood-v2'
const MAX_HISTORY = 60

const cloneSnapshot = (nodes: EvidenceNode[], connections: EvidenceConnection[]): BoardSnapshot => ({
  nodes: structuredClone(nodes),
  connections: structuredClone(connections),
})

const readSavedBoard = (): BoardSnapshot | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as BoardSnapshot
    return Array.isArray(saved.nodes) && Array.isArray(saved.connections) ? saved : null
  } catch {
    return null
  }
}

const savedBoard = readSavedBoard()

const defaults: Record<EvidenceType, Pick<EvidenceNode, 'title' | 'subtitle' | 'body' | 'size' | 'color' | 'pinColor'>> = {
  photo: { title: 'NEW PHOTOGRAPH', subtitle: 'Uncatalogued image', body: 'Add a description in the inspector.', size: [2.15, 2.05], color: '#e4dfd5', pinColor: 'crimson' },
  document: { title: 'CASE DOCUMENT', subtitle: 'Document extract', body: 'Review and annotate this document.', size: [2.4, 2.15], color: '#d4d0c5', pinColor: 'ivory' },
  note: { title: 'FIELD NOTE', subtitle: 'New lead', body: 'Double-click the inspector fields to add context.', size: [2.05, 1.75], color: '#d6b84a', pinColor: 'blue' },
  suspect: { title: 'UNIDENTIFIED PERSON', subtitle: 'Person of interest', body: 'Identity and relationship are not yet confirmed.', size: [2.45, 2.65], color: '#e8e0d2', pinColor: 'crimson' },
  location: { title: 'NEW LOCATION', subtitle: 'Area of interest', body: 'Add route, address, and timing details.', size: [2.85, 2.2], color: '#b8c0ae', pinColor: 'gold' },
  clipping: { title: 'PRESS CLIPPING', subtitle: 'Source unverified', body: 'Summarize the relevant claim from this article.', size: [3.35, 1.85], color: '#d9d0bd', pinColor: 'black' },
  fingerprint: { title: 'LATENT PRINT', subtitle: 'Awaiting comparison', body: 'Add collection point and match confidence.', size: [2.05, 1.9], color: '#242726', pinColor: 'crimson' },
}

interface BoardState {
  nodes: EvidenceNode[]
  connections: EvidenceConnection[]
  selectedIds: string[]
  connectionMode: boolean
  connectingFrom: string | null
  history: BoardSnapshot[]
  future: BoardSnapshot[]
  inspectorOpen: boolean
  helpOpen: boolean
  interactionMode: InteractionMode
  viewMode: ViewMode
  filterStatus: EvidenceNode['metadata']['status'] | 'all'
  filterType: EvidenceType | 'all'
  filterQuery: string
  zoomLevel: number
  lassoRect: LassoRect | null
  checkpoint: () => void
  selectNode: (id: string, additive?: boolean) => void
  selectMany: (ids: string[]) => void
  clearSelection: () => void
  moveNode: (id: string, position: [number, number, number]) => void
  updateNode: (id: string, patch: Partial<EvidenceNode>) => void
  addNode: (type: EvidenceType, overrides?: Partial<EvidenceNode>) => string
  duplicateSelected: () => void
  deleteSelected: () => void
  deleteConnection: (id: string) => void
  toggleConnectionMode: (force?: boolean) => void
  choosePin: (nodeId: string) => void
  undo: () => void
  redo: () => void
  resetBoard: () => void
  setInspectorOpen: (open: boolean) => void
  setHelpOpen: (open: boolean) => void
  setInteractionMode: (mode: InteractionMode) => void
  setViewMode: (mode: ViewMode) => void
  setFilterStatus: (status: BoardState['filterStatus']) => void
  setFilterType: (type: BoardState['filterType']) => void
  setFilterQuery: (query: string) => void
  clearFilters: () => void
  setZoomLevel: (level: number) => void
  setLassoRect: (rect: LassoRect | null) => void
}

const makeId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`

export const useBoardStore = create<BoardState>((set, get) => ({
  nodes: savedBoard?.nodes ?? initialNodes,
  connections: savedBoard?.connections ?? initialConnections,
  selectedIds: ['crime-scene'],
  connectionMode: false,
  connectingFrom: null,
  history: [],
  future: [],
  inspectorOpen: true,
  helpOpen: false,
  interactionMode: 'select',
  viewMode: 'board',
  filterStatus: 'all',
  filterType: 'all',
  filterQuery: '',
  zoomLevel: 100,
  lassoRect: null,

  checkpoint: () => {
    const { nodes, connections, history } = get()
    set({
      history: [...history, cloneSnapshot(nodes, connections)].slice(-MAX_HISTORY),
      future: [],
    })
  },

  selectNode: (id, additive = false) => set((state) => ({
    selectedIds: additive
      ? state.selectedIds.includes(id)
        ? state.selectedIds.filter((selectedId) => selectedId !== id)
        : [...state.selectedIds, id]
      : [id],
    inspectorOpen: true,
  })),

  selectMany: (ids) => set({ selectedIds: ids, inspectorOpen: ids.length > 0 }),

  clearSelection: () => set({ selectedIds: [] }),

  moveNode: (id, position) => set((state) => ({
    nodes: state.nodes.map((node) => node.id === id ? { ...node, position } : node),
  })),

  updateNode: (id, patch) => {
    get().checkpoint()
    set((state) => ({
      nodes: state.nodes.map((node) => node.id === id ? { ...node, ...patch } : node),
    }))
  },

  addNode: (type, overrides = {}) => {
    const id = makeId(type)
    const base = defaults[type]
    const offset = (get().nodes.length % 5) * 0.28
    const node: EvidenceNode = {
      id,
      type,
      title: base.title,
      subtitle: base.subtitle,
      body: base.body,
      position: [-0.5 + offset, 0.25 - offset, 0.52],
      size: base.size,
      rotation: (Math.random() - 0.5) * 0.07,
      color: base.color,
      pinColor: base.pinColor,
      metadata: {
        confidence: 50,
        status: 'unverified',
        tags: ['NEW'],
        notes: '',
      },
      ...overrides,
    }
    get().checkpoint()
    set((state) => ({ nodes: [...state.nodes, node], selectedIds: [id], inspectorOpen: true }))
    return id
  },

  duplicateSelected: () => {
    const { selectedIds, nodes } = get()
    if (!selectedIds.length) return
    get().checkpoint()
    const copies = nodes
      .filter((node) => selectedIds.includes(node.id))
      .map((node) => ({
        ...structuredClone(node),
        id: makeId(node.type),
        title: `${node.title} · COPY`,
        position: [node.position[0] + 0.42, node.position[1] - 0.42, node.position[2]] as [number, number, number],
      }))
    set((state) => ({ nodes: [...state.nodes, ...copies], selectedIds: copies.map((node) => node.id) }))
  },

  deleteSelected: () => {
    const selectedIds = get().selectedIds
    if (!selectedIds.length) return
    get().checkpoint()
    set((state) => ({
      nodes: state.nodes.filter((node) => !selectedIds.includes(node.id)),
      connections: state.connections.filter((connection) => !selectedIds.includes(connection.from) && !selectedIds.includes(connection.to)),
      selectedIds: [],
      connectingFrom: selectedIds.includes(state.connectingFrom ?? '') ? null : state.connectingFrom,
    }))
  },

  deleteConnection: (id) => {
    get().checkpoint()
    set((state) => ({ connections: state.connections.filter((connection) => connection.id !== id) }))
  },

  toggleConnectionMode: (force) => set((state) => {
    const enabled = force ?? !state.connectionMode
    return {
      connectionMode: enabled,
      connectingFrom: enabled ? state.connectingFrom : null,
      interactionMode: enabled ? 'connect' : 'select',
    }
  }),

  choosePin: (nodeId) => {
    const state = get()
    if (!state.connectionMode) {
      set({ connectionMode: true, connectingFrom: nodeId, selectedIds: [nodeId], interactionMode: 'connect' })
      return
    }
    if (!state.connectingFrom) {
      set({ connectingFrom: nodeId, selectedIds: [nodeId] })
      return
    }
    if (state.connectingFrom === nodeId) {
      set({ connectingFrom: null })
      return
    }
    const exists = state.connections.some((connection) =>
      (connection.from === state.connectingFrom && connection.to === nodeId)
      || (connection.to === state.connectingFrom && connection.from === nodeId),
    )
    if (exists) {
      set({ connectingFrom: null, connectionMode: false })
      return
    }
    state.checkpoint()
    const connection: EvidenceConnection = {
      id: makeId('thread'),
      from: state.connectingFrom,
      to: nodeId,
      label: 'new connection',
      type: 'custom',
      confidence: 50,
      color: '#9d2433',
      createdAt: new Date().toISOString(),
    }
    set((current) => ({
      connections: [...current.connections, connection],
      connectingFrom: null,
      connectionMode: false,
      interactionMode: 'select',
      selectedIds: [nodeId],
    }))
  },

  undo: () => {
    const { history, nodes, connections } = get()
    const previous = history.at(-1)
    if (!previous) return
    set({
      nodes: structuredClone(previous.nodes),
      connections: structuredClone(previous.connections),
      history: history.slice(0, -1),
      future: [cloneSnapshot(nodes, connections), ...get().future].slice(0, MAX_HISTORY),
      selectedIds: [],
    })
  },

  redo: () => {
    const { future, nodes, connections, history } = get()
    const next = future[0]
    if (!next) return
    set({
      nodes: structuredClone(next.nodes),
      connections: structuredClone(next.connections),
      history: [...history, cloneSnapshot(nodes, connections)].slice(-MAX_HISTORY),
      future: future.slice(1),
      selectedIds: [],
    })
  },

  resetBoard: () => {
    get().checkpoint()
    set({
      nodes: structuredClone(initialNodes),
      connections: structuredClone(initialConnections),
      selectedIds: ['crime-scene'],
      connectionMode: false,
      connectingFrom: null,
      interactionMode: 'select',
      viewMode: 'board',
      filterStatus: 'all',
      filterType: 'all',
      filterQuery: '',
      zoomLevel: 100,
    })
  },

  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setInteractionMode: (interactionMode) => set({
    interactionMode,
    connectionMode: interactionMode === 'connect',
    connectingFrom: interactionMode === 'connect' ? get().connectingFrom : null,
  }),
  setViewMode: (viewMode) => set({ viewMode }),
  setFilterStatus: (filterStatus) => set({ filterStatus }),
  setFilterType: (filterType) => set({ filterType }),
  setFilterQuery: (filterQuery) => set({ filterQuery }),
  clearFilters: () => set({ filterStatus: 'all', filterType: 'all', filterQuery: '' }),
  setZoomLevel: (zoomLevel) => set({ zoomLevel: Math.max(55, Math.min(165, zoomLevel)) }),
  setLassoRect: (lassoRect) => set({ lassoRect }),
}))

let saveTimer: number | undefined
useBoardStore.subscribe((state) => {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes: state.nodes, connections: state.connections }))
  }, 250)
})
