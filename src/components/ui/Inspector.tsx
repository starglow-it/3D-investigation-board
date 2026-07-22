import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Link2, MapPin, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceNode } from '../../types'

function EditableField({ label, value, multiline = false, onCommit }: { label: string; value: string; multiline?: boolean; onCommit: (value: string) => void }) {
  const common = {
    key: value,
    defaultValue: value,
    onBlur: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (event.currentTarget.value !== value) onCommit(event.currentTarget.value)
    },
  }
  return (
    <label className="inspector-field">
      <span>{label}</span>
      {multiline ? <textarea {...common} rows={4} /> : <input {...common} />}
    </label>
  )
}

function ConfidenceControl({ node }: { node: EvidenceNode }) {
  const [value, setValue] = useState(node.metadata.confidence)
  useEffect(() => setValue(node.metadata.confidence), [node.id, node.metadata.confidence])
  const commit = () => {
    if (value !== node.metadata.confidence) {
      useBoardStore.getState().updateNode(node.id, { metadata: { ...node.metadata, confidence: value } })
    }
  }
  return (
    <div className="confidence-control">
      <div><span>EVIDENCE STRENGTH</span><strong>{value}%</strong></div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        style={{ '--range': `${value}%` } as React.CSSProperties}
        onChange={(event) => setValue(Number(event.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
      />
    </div>
  )
}

export function Inspector() {
  const selectedIds = useBoardStore((state) => state.selectedIds)
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)
  const open = useBoardStore((state) => state.inspectorOpen)
  const node = nodes.find((item) => item.id === selectedIds[0])
  const related = node ? connections.filter((connection) => connection.from === node.id || connection.to === node.id) : []

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="inspector glass-panel"
          initial={{ x: 340, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 340, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        >
          <div className="inspector-header">
            <div><span>CASE INSPECTOR</span><strong>{node ? 'EVIDENCE DETAIL' : 'BOARD OVERVIEW'}</strong></div>
            <button className="icon-button" onClick={() => useBoardStore.getState().setInspectorOpen(false)} aria-label="Close inspector"><X size={17} /></button>
          </div>

          {selectedIds.length > 1 ? (
            <div className="multi-selection">
              <span className="eyebrow">GROUP SELECTION</span>
              <strong>{selectedIds.length} ITEMS SELECTED</strong>
              <p>Move the items together or duplicate this evidence cluster.</p>
              <button className="inspector-action" onClick={() => useBoardStore.getState().duplicateSelected()}><Copy size={15} /> Duplicate group</button>
              <button className="inspector-action danger" onClick={() => useBoardStore.getState().deleteSelected()}><Trash2 size={15} /> Delete group</button>
            </div>
          ) : node ? (
            <div className="inspector-scroll">
              <div className="evidence-identity">
                <span className={`evidence-type type-${node.type}`}>{node.type}</span>
                <span className={`verification ${node.metadata.status}`}><i /> {node.metadata.status}</span>
                <h2>{node.title}</h2>
                <p>{node.subtitle}</p>
              </div>

              <section className="inspector-section">
                <span className="section-label">DETAILS</span>
                <EditableField label="TITLE" value={node.title} onCommit={(title) => useBoardStore.getState().updateNode(node.id, { title })} />
                <EditableField label="SUBTITLE" value={node.subtitle} onCommit={(subtitle) => useBoardStore.getState().updateNode(node.id, { subtitle })} />
                <EditableField label="SUMMARY" value={node.body ?? ''} multiline onCommit={(body) => useBoardStore.getState().updateNode(node.id, { body })} />
                <label className="inspector-field">
                  <span>STATUS</span>
                  <select value={node.metadata.status} onChange={(event) => useBoardStore.getState().updateNode(node.id, { metadata: { ...node.metadata, status: event.target.value as EvidenceNode['metadata']['status'] } })}>
                    <option value="verified">Verified</option>
                    <option value="unverified">Unverified</option>
                    <option value="conflicting">Conflicting</option>
                  </select>
                </label>
                <ConfidenceControl node={node} />
              </section>

              <section className="inspector-section fact-grid">
                <span className="section-label">SOURCE CONTEXT</span>
                <div><span>DATE / TIME</span><strong>{node.metadata.date ?? 'Not recorded'}</strong></div>
                <div><span>LOCATION</span><strong><MapPin size={12} /> {node.metadata.location ?? 'Not recorded'}</strong></div>
                <div><span>SOURCE</span><strong>{node.metadata.source ?? 'Field entry'}</strong></div>
              </section>

              <section className="inspector-section">
                <div className="section-heading"><span className="section-label">CONNECTIONS</span><b>{related.length}</b></div>
                <div className="connection-list">
                  {related.length ? related.map((connection) => {
                    const otherId = connection.from === node.id ? connection.to : connection.from
                    const other = nodes.find((item) => item.id === otherId)
                    return (
                      <button key={connection.id} onClick={() => other && useBoardStore.getState().selectNode(other.id)}>
                        <i style={{ background: connection.color }} />
                        <span><strong>{connection.label}</strong><small>{other?.title ?? 'Unknown evidence'}</small></span>
                        <b>{connection.confidence}%</b>
                      </button>
                    )
                  }) : <p className="empty-state">No linked evidence yet. Select the thread tool, then choose two pins.</p>}
                </div>
                <button className="inspector-action" onClick={() => { useBoardStore.getState().toggleConnectionMode(true); useBoardStore.setState({ connectingFrom: node.id }) }}><Link2 size={15} /> Start connection</button>
              </section>

              <section className="inspector-section">
                <EditableField label="INVESTIGATOR NOTES" value={node.metadata.notes ?? ''} multiline onCommit={(notes) => useBoardStore.getState().updateNode(node.id, { metadata: { ...node.metadata, notes } })} />
              </section>

              <div className="inspector-footer-actions">
                <button onClick={() => useBoardStore.getState().duplicateSelected()}><Copy size={15} /> Duplicate</button>
                <button className="danger" onClick={() => useBoardStore.getState().deleteSelected()}><Trash2 size={15} /> Delete</button>
              </div>
            </div>
          ) : (
            <div className="board-summary">
              <div className="summary-monogram">B</div>
              <span className="eyebrow">OPEN INVESTIGATION</span>
              <h2>THE BLACKWOOD<br />DISAPPEARANCE</h2>
              <p>Trace Eleanor Vance’s movements after she left the Halcyon Hotel. Evidence is saved automatically in this browser.</p>
              <div className="summary-stats">
                <div><strong>{nodes.length}</strong><span>EVIDENCE</span></div>
                <div><strong>{connections.length}</strong><span>THREADS</span></div>
                <div><strong>{nodes.filter((item) => item.metadata.status === 'verified').length}</strong><span>VERIFIED</span></div>
              </div>
              <div className="summary-tip"><Link2 size={17} /><span><strong>Connect the facts</strong>Press C, then select two evidence pins.</span></div>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

