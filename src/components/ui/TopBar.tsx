import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Check, ChevronDown, Menu, MoreHorizontal, Redo2, Share2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useBoardStore } from '../../store/useBoardStore'

export function TopBar() {
  const historyLength = useBoardStore((state) => state.history.length)
  const futureLength = useBoardStore((state) => state.future.length)
  const [copied, setCopied] = useState(false)

  const share = async () => {
    await navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="bare-icon" aria-label="Open case menu"><Menu size={18} /></button>
        <div className="casebook-wordmark">CASEBOOK <i /></div>
        <span className="crumb-slash">/</span>
        <button className="dossier-picker">Blackwood Dossier <ChevronDown size={11} /></button>
        <span className="case-code">Case #BW-47-0924</span>
      </div>

      <div className="topbar-right">
        <div className="collaborators" aria-label="Four active investigators">
          <span className="portrait p1">RP</span>
          <span className="portrait p2">NC</span>
          <span className="portrait p3">DM</span>
          <span className="portrait p4">ML</span>
          <small>+2</small>
        </div>
        <div className="undo-cluster">
          <button className="bare-icon" aria-label="Undo" disabled={!historyLength} onClick={() => useBoardStore.getState().undo()}><Undo2 size={15} /></button>
          <button className="bare-icon" aria-label="Redo" disabled={!futureLength} onClick={() => useBoardStore.getState().redo()}><Redo2 size={15} /></button>
        </div>
        <button className="share-button" onClick={share}>
          <AnimatePresence mode="wait" initial={false}>
            {copied
              ? <motion.span key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Check size={14} /> Copied</motion.span>
              : <motion.span key="share" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Share2 size={14} /> Share</motion.span>}
          </AnimatePresence>
        </button>
        <button className="notification-button" aria-label="Notifications"><Bell size={17} /><b>3</b></button>
        <button className="bare-icon" aria-label="More options"><MoreHorizontal size={19} /></button>
      </div>
    </header>
  )
}
