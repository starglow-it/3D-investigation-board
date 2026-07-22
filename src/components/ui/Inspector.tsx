import { AnimatePresence, motion } from 'framer-motion'
import { Camera, ChevronDown, FileText, Fingerprint, MapPinned, Newspaper, Pencil, Plus, Trash2, UserRound, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceNode } from '../../types'

const iconFor = (node: EvidenceNode) => {
  if (node.type === 'suspect') return UserRound
  if (node.type === 'location') return MapPinned
  if (node.type === 'fingerprint') return Fingerprint
  if (node.type === 'clipping') return Newspaper
  if (node.type === 'document' || node.type === 'note') return FileText
  return Camera
}

function ItemPreview({ node }: { node: EvidenceNode }) {
  const Icon = iconFor(node)
  return <div className={`item-preview visual-${node.visual ?? node.type}`}><Icon size={24} /><span>{node.type}</span></div>
}

function strengthLabel(value: number) {
  if (value >= 78) return 'Strong'
  if (value >= 56) return 'Medium'
  return 'Weak'
}

function EditableDetails({ node }: { node: EvidenceNode }) {
  const update = (patch: Partial<EvidenceNode>) => useBoardStore.getState().updateNode(node.id, patch)
  return (
    <details className="edit-details">
      <summary><Pencil size={12} /> Edit item details <ChevronDown size={12} /></summary>
      <label><span>TITLE</span><input key={node.title} defaultValue={node.title} onBlur={(event) => event.target.value !== node.title && update({ title: event.target.value })} /></label>
      <label><span>SUBTITLE</span><input key={node.subtitle} defaultValue={node.subtitle} onBlur={(event) => event.target.value !== node.subtitle && update({ subtitle: event.target.value })} /></label>
      <label><span>SUMMARY</span><textarea key={node.body} defaultValue={node.body} rows={3} onBlur={(event) => event.target.value !== node.body && update({ body: event.target.value })} /></label>
    </details>
  )
}

export function Inspector() {
  const open = useBoardStore((state) => state.inspectorOpen)
  const selectedIds = useBoardStore((state) => state.selectedIds)
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)
  const [showAll, setShowAll] = useState(false)
  const node = nodes.find((item) => item.id === selectedIds[0])
  const related = useMemo(() => node
    ? connections.filter((connection) => connection.from === node.id || connection.to === node.id)
    : [], [connections, node])

  const addTag = () => {
    if (!node) return
    const tag = window.prompt('Add an evidence tag')?.trim().toLowerCase()
    if (tag && !node.metadata.tags.includes(tag)) {
      useBoardStore.getState().updateNode(node.id, { metadata: { ...node.metadata, tags: [...node.metadata.tags, tag] } })
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside className="inspector" initial={{ x: 280, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 280, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
          <div className="inspector-titlebar"><span>ITEM</span><button onClick={() => useBoardStore.getState().setInspectorOpen(false)} aria-label="Close inspector"><X size={14} /></button></div>

          {selectedIds.length > 1 ? (
            <div className="selection-summary">
              <div className="selection-icon">{selectedIds.length}</div>
              <h2>Items selected</h2>
              <p>Move this group together, duplicate it, or remove the cluster from the dossier.</p>
              <button onClick={() => useBoardStore.getState().duplicateSelected()}>Duplicate group</button>
              <button className="danger" onClick={() => useBoardStore.getState().deleteSelected()}><Trash2 size={13} /> Delete group</button>
            </div>
          ) : node ? (
            <div className="inspector-content">
              <section className="item-overview">
                <ItemPreview node={node} />
                <div className="item-heading">
                  <h2>{node.title}</h2>
                  <strong>{node.subtitle}</strong>
                  <small>{node.type === 'photo' ? 'Image' : node.type[0].toUpperCase() + node.type.slice(1)}</small>
                  <p>Added {node.metadata.date?.split('·')[0] ?? 'Oct 12, 2023'}<br />by {node.metadata.addedBy ?? 'Det. Parker'}</p>
                </div>
                <button className="item-edit" aria-label="Edit item"><Pencil size={12} /></button>
              </section>

              <section className="inspector-block">
                <div className="block-heading"><span>CONNECTIONS ({related.length})</span></div>
                <div className="inspector-connections">
                  {(showAll ? related : related.slice(0, 6)).map((connection) => {
                    const otherId = connection.from === node.id ? connection.to : connection.from
                    const other = nodes.find((item) => item.id === otherId)
                    const Icon = other ? iconFor(other) : FileText
                    return (
                      <button key={connection.id} onClick={() => other && useBoardStore.getState().selectNode(other.id)}>
                        <i className={`connection-avatar type-${other?.type}`}><Icon size={10} /></i>
                        <span>{other?.title ?? 'Unknown evidence'}</span>
                        <em style={{ background: connection.color }} />
                        <small>{strengthLabel(connection.confidence)}</small>
                      </button>
                    )
                  })}
                </div>
                {related.length > 6 && <button className="view-all" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Show less' : 'View all'}</button>}
              </section>

              <section className="inspector-block">
                <div className="block-heading"><span>TAGS</span></div>
                <div className="tag-cloud">
                  {node.metadata.tags.map((tag) => <button key={tag} onClick={() => useBoardStore.getState().setFilterQuery(tag)}>{tag}</button>)}
                  <button className="add-tag" onClick={addTag}><Plus size={11} /></button>
                </div>
              </section>

              <section className="inspector-block strength-block">
                <div className="block-heading"><span>EVIDENCE STRENGTH</span></div>
                <div className="strength-row">
                  <div className="strength-meter">{Array.from({ length: 8 }, (_, index) => <i key={index} className={index < Math.round(node.metadata.confidence / 12.5) ? 'filled' : ''} />)}</div>
                  <strong>{strengthLabel(node.metadata.confidence)}</strong>
                  <small>{node.metadata.confidence}%</small>
                </div>
              </section>

              <section className="inspector-block notes-block">
                <div className="block-heading"><span>NOTES</span></div>
                <p>{node.metadata.notes ? 'Investigator note attached' : 'No notes yet'}</p>
                <textarea
                  key={node.metadata.notes}
                  defaultValue={node.metadata.notes}
                  placeholder="Add a note…"
                  rows={3}
                  onBlur={(event) => event.target.value !== node.metadata.notes && useBoardStore.getState().updateNode(node.id, { metadata: { ...node.metadata, notes: event.target.value } })}
                />
              </section>

              <EditableDetails node={node} />
            </div>
          ) : (
            <div className="selection-summary">
              <div className="selection-icon">B</div>
              <h2>Blackwood Dossier</h2>
              <p>Select an item on the board to inspect its source, connections, tags, evidence strength, and notes.</p>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
