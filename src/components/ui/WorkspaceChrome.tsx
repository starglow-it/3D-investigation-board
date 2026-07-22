import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  CircleHelp,
  Clock3,
  Folder,
  Hand,
  Maximize2,
  Minus,
  MousePointer2,
  Network,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceType } from '../../types'

function MiniMap() {
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)
  const selectedIds = useBoardStore((state) => state.selectedIds)
  const point = (position: [number, number, number]) => ({ x: 5 + ((position[0] + 7.2) / 14.4) * 90, y: 5 + ((4.3 - position[1]) / 8.6) * 45 })
  return (
    <div className="minimap">
      <svg viewBox="0 0 100 55" aria-label="Board minimap">
        {connections.slice(0, 28).map((connection) => {
          const from = nodes.find((node) => node.id === connection.from)
          const to = nodes.find((node) => node.id === connection.to)
          if (!from || !to) return null
          const a = point(from.position); const b = point(to.position)
          return <line key={connection.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        })}
        {nodes.map((node) => { const p = point(node.position); return <circle key={node.id} cx={p.x} cy={p.y} r={selectedIds.includes(node.id) ? 2 : 1.2} className={selectedIds.includes(node.id) ? 'selected' : ''} /> })}
        <rect x="9" y="8" width="79" height="39" rx="2" />
      </svg>
    </div>
  )
}

function FilterPopover({ close }: { close: () => void }) {
  const status = useBoardStore((state) => state.filterStatus)
  const type = useBoardStore((state) => state.filterType)
  const query = useBoardStore((state) => state.filterQuery)
  return (
    <motion.div className="filter-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
      <div className="popover-heading"><span>FILTER EVIDENCE</span><button onClick={close}><X size={12} /></button></div>
      <label className="filter-search"><Search size={13} /><input value={query} placeholder="Search evidence…" onChange={(event) => useBoardStore.getState().setFilterQuery(event.target.value)} /></label>
      <label><span>STATUS</span><select value={status} onChange={(event) => useBoardStore.getState().setFilterStatus(event.target.value as typeof status)}><option value="all">All statuses</option><option value="verified">Verified</option><option value="unverified">Unverified</option><option value="conflicting">Conflicting</option></select></label>
      <label><span>ITEM TYPE</span><select value={type} onChange={(event) => useBoardStore.getState().setFilterType(event.target.value as EvidenceType | 'all')}><option value="all">All item types</option><option value="photo">Photos</option><option value="suspect">People</option><option value="document">Documents</option><option value="note">Sticky notes</option><option value="location">Locations</option><option value="clipping">Clippings</option><option value="fingerprint">Fingerprints</option></select></label>
      <div className="filter-actions"><button onClick={() => useBoardStore.getState().clearFilters()}>Clear all</button><button className="apply-filter" onClick={close}>Apply</button></div>
    </motion.div>
  )
}

function ModeDrawer() {
  const mode = useBoardStore((state) => state.viewMode)
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)
  const degrees = useMemo(() => nodes.map((node) => ({ node, count: connections.filter((connection) => connection.from === node.id || connection.to === node.id).length })).sort((a, b) => b.count - a.count), [connections, nodes])
  if (mode === 'board') return null
  return (
    <motion.section className={`mode-drawer ${mode}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
      <div className="drawer-title"><span>{mode === 'timeline' ? <Clock3 size={14} /> : <Network size={14} />}{mode === 'timeline' ? 'CASE TIMELINE' : 'CONNECTION GRAPH'}</span><button onClick={() => useBoardStore.getState().setViewMode('board')}><X size={13} /></button></div>
      {mode === 'timeline' ? (
        <div className="timeline-track">
          {nodes.filter((node) => node.metadata.date).slice(0, 10).map((node, index) => <button key={node.id} onClick={() => useBoardStore.getState().selectNode(node.id)}><i /><small>{node.metadata.date?.split('·')[0]}</small><strong>{node.title}</strong><span>0{index + 1}</span></button>)}
        </div>
      ) : (
        <div className="graph-summary">
          {degrees.slice(0, 8).map(({ node, count }) => <button key={node.id} onClick={() => useBoardStore.getState().selectNode(node.id)}><i className={`type-${node.type}`} /><span>{node.title}</span><strong>{count} links</strong></button>)}
        </div>
      )}
    </motion.section>
  )
}

export function WorkspaceChrome() {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const connectionMode = useBoardStore((state) => state.connectionMode)
  const connectingFrom = useBoardStore((state) => state.connectingFrom)
  const inspectorOpen = useBoardStore((state) => state.inspectorOpen)
  const helpOpen = useBoardStore((state) => state.helpOpen)
  const lassoRect = useBoardStore((state) => state.lassoRect)
  const viewMode = useBoardStore((state) => state.viewMode)
  const interactionMode = useBoardStore((state) => state.interactionMode)
  const zoom = useBoardStore((state) => state.zoomLevel)
  const filterStatus = useBoardStore((state) => state.filterStatus)
  const filterType = useBoardStore((state) => state.filterType)
  const filterQuery = useBoardStore((state) => state.filterQuery)
  const activeFilters = Number(filterStatus !== 'all') + Number(filterType !== 'all') + Number(Boolean(filterQuery))

  const toggleMode = (mode: 'timeline' | 'graph') => useBoardStore.getState().setViewMode(viewMode === mode ? 'board' : mode)

  return (
    <>
      {lassoRect && <div className="lasso-rect" style={{ left: lassoRect.x, top: lassoRect.y, width: lassoRect.width, height: lassoRect.height }} />}

      <AnimatePresence>
        {connectionMode && (
          <motion.div className="connection-banner" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <i /><span><strong>{connectingFrom ? 'Select the second pin' : 'Select a starting pin'}</strong><small>Physical thread mode</small></span><button onClick={() => useBoardStore.getState().toggleConnectionMode(false)}>ESC <X size={11} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {!inspectorOpen && <button className="open-inspector" onClick={() => useBoardStore.getState().setInspectorOpen(true)}><PanelRightOpen size={15} /> Item inspector</button>}

      <AnimatePresence><ModeDrawer /></AnimatePresence>

      <div className="view-controls">
        <div className="filter-anchor">
          <button className={filtersOpen || activeFilters ? 'active' : ''} onClick={() => setFiltersOpen((value) => !value)}><SlidersHorizontal size={14} /> Filters {activeFilters > 0 && <b>{activeFilters}</b>}</button>
          <AnimatePresence>{filtersOpen && <FilterPopover close={() => setFiltersOpen(false)} />}</AnimatePresence>
        </div>
        <button className={viewMode === 'timeline' ? 'active' : ''} onClick={() => toggleMode('timeline')}><Folder size={14} /> Timeline</button>
        <button className={viewMode === 'graph' ? 'active' : ''} onClick={() => toggleMode('graph')}><Network size={14} /> Graph View <ChevronDown size={11} /></button>
      </div>

      <div className="navigation-controls">
        <MiniMap />
        <div className="nav-divider" />
        <button className={interactionMode === 'pan' ? 'active' : ''} onClick={() => useBoardStore.getState().setInteractionMode('pan')} aria-label="Pan tool"><Hand size={15} /></button>
        <button className={interactionMode === 'select' ? 'active' : ''} onClick={() => useBoardStore.getState().setInteractionMode('select')} aria-label="Select tool"><MousePointer2 size={15} /></button>
        <div className="nav-divider short" />
        <button onClick={() => useBoardStore.getState().setZoomLevel(zoom - 10)} aria-label="Zoom out"><Minus size={14} /></button>
        <span className="zoom-value">{zoom}%</span>
        <button onClick={() => useBoardStore.getState().setZoomLevel(zoom + 10)} aria-label="Zoom in"><Plus size={14} /></button>
        <div className="nav-divider short" />
        <button onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()} aria-label="Toggle fullscreen"><Maximize2 size={14} /></button>
      </div>

      <button className="help-button" onClick={() => useBoardStore.getState().setHelpOpen(true)}><CircleHelp size={14} /></button>

      <AnimatePresence>
        {helpOpen && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => useBoardStore.getState().setHelpOpen(false)}>
            <motion.div className="shortcut-modal" initial={{ scale: .96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .96 }} onMouseDown={(event) => event.stopPropagation()}>
              <button className="modal-close" onClick={() => useBoardStore.getState().setHelpOpen(false)}><X size={15} /></button>
              <span>FIELD MANUAL</span><h2>Casebook controls</h2><p>Move through the dossier without breaking the chain of evidence.</p>
              <div className="shortcut-grid"><div><kbd>C</kbd><span><strong>Connect</strong>Choose two pins</span></div><div><kbd>⇧ CLICK</kbd><span><strong>Multi-select</strong>Add to selection</span></div><div><kbd>⌘ D</kbd><span><strong>Duplicate</strong>Copy evidence</span></div><div><kbd>⌘ Z</kbd><span><strong>Undo</strong>Restore state</span></div><div><kbd>DEL</kbd><span><strong>Delete</strong>Remove items</span></div><div><kbd>ESC</kbd><span><strong>Cancel</strong>Return to select</span></div></div>
              <button className="restore-case" onClick={() => { if (window.confirm('Restore the original Blackwood dossier?')) { useBoardStore.getState().resetBoard(); useBoardStore.getState().setHelpOpen(false) } }}><RotateCcw size={13} /> Restore demo case</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
