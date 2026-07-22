import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Cloud, Download, Redo2, Share2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useBoardStore } from '../../store/useBoardStore'

function exportCase() {
  const { nodes, connections } = useBoardStore.getState()
  const blob = new Blob([JSON.stringify({
    format: 'nocturne-case-v1',
    case: { id: '0472', name: 'Blackwood', exportedAt: new Date().toISOString() },
    nodes,
    connections,
  }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `case-0472-blackwood-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function TopBar() {
  const historyLength = useBoardStore((state) => state.history.length)
  const futureLength = useBoardStore((state) => state.future.length)
  const undo = useBoardStore((state) => state.undo)
  const redo = useBoardStore((state) => state.redo)
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1700)
  }

  return (
    <header className="topbar glass-panel">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
        <div>
          <strong>NOCTURNE</strong>
          <small>INVESTIGATION SYSTEMS</small>
        </div>
      </div>

      <div className="case-heading">
        <span className="case-kicker">CASE 0472</span>
        <button className="case-name" type="button">
          BLACKWOOD <ChevronDown size={14} strokeWidth={1.8} />
        </button>
        <span className="status-pill"><i /> ACTIVE</span>
      </div>

      <div className="topbar-actions">
        <div className="sync-state"><Cloud size={14} /> SAVED LOCALLY</div>
        <div className="history-controls">
          <button className="icon-button" onClick={undo} disabled={!historyLength} aria-label="Undo"><Undo2 size={17} /></button>
          <button className="icon-button" onClick={redo} disabled={!futureLength} aria-label="Redo"><Redo2 size={17} /></button>
        </div>
        <button className="text-button" onClick={exportCase}><Download size={15} /> EXPORT</button>
        <button className="primary-button" onClick={copyLink}>
          <AnimatePresence mode="wait" initial={false}>
            {copied
              ? <motion.span key="copied" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Check size={15} /> COPIED</motion.span>
              : <motion.span key="share" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Share2 size={15} /> SHARE</motion.span>}
          </AnimatePresence>
        </button>
        <div className="avatar-stack" aria-label="Three collaborators">
          <span>RV</span><span>MK</span><span>+1</span>
        </div>
      </div>
    </header>
  )
}

