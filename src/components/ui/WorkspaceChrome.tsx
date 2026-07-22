import { AnimatePresence, motion } from 'framer-motion'
import { CircleHelp, Command, Mouse, PanelRightOpen, RotateCcw, X } from 'lucide-react'
import { useBoardStore } from '../../store/useBoardStore'

export function WorkspaceChrome() {
  const connectionMode = useBoardStore((state) => state.connectionMode)
  const connectingFrom = useBoardStore((state) => state.connectingFrom)
  const inspectorOpen = useBoardStore((state) => state.inspectorOpen)
  const helpOpen = useBoardStore((state) => state.helpOpen)

  return (
    <>
      <AnimatePresence>
        {connectionMode && (
          <motion.div className="connection-banner" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <span className="thread-swatch" />
            <div><strong>{connectingFrom ? 'CHOOSE THE SECOND PIN' : 'CHOOSE A STARTING PIN'}</strong><small>The physical thread will attach automatically</small></div>
            <button onClick={() => useBoardStore.getState().toggleConnectionMode(false)}>ESC <X size={13} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {!inspectorOpen && (
        <button className="open-inspector" onClick={() => useBoardStore.getState().setInspectorOpen(true)}><PanelRightOpen size={18} /> INSPECTOR</button>
      )}

      <div className="workspace-hints glass-panel">
        <span><Mouse size={14} /> DRAG TO PAN</span>
        <span><Mouse size={14} /> SCROLL TO ZOOM</span>
        <span><Command size={14} /> SHIFT + CLICK MULTI-SELECT</span>
        <span className="zoom-indicator">82%</span>
      </div>

      <button className="help-button" onClick={() => useBoardStore.getState().setHelpOpen(true)}><CircleHelp size={17} /> SHORTCUTS</button>

      <AnimatePresence>
        {helpOpen && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => useBoardStore.getState().setHelpOpen(false)}>
            <motion.div className="shortcut-modal glass-panel" initial={{ scale: 0.94, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} onMouseDown={(event) => event.stopPropagation()}>
              <button className="modal-close icon-button" onClick={() => useBoardStore.getState().setHelpOpen(false)}><X size={18} /></button>
              <span className="eyebrow">FIELD MANUAL</span>
              <h2>Board controls</h2>
              <p>Everything on the board is live. Drag evidence and watch every connected thread react.</p>
              <div className="shortcut-grid">
                <div><kbd>C</kbd><span><strong>Connect evidence</strong>Select two physical pins</span></div>
                <div><kbd>⇧ CLICK</kbd><span><strong>Multi-select</strong>Build an evidence group</span></div>
                <div><kbd>⌘ D</kbd><span><strong>Duplicate</strong>Copy selected evidence</span></div>
                <div><kbd>⌘ Z</kbd><span><strong>Undo</strong>Restore the prior state</span></div>
                <div><kbd>DEL</kbd><span><strong>Delete</strong>Remove selected items</span></div>
                <div><kbd>ESC</kbd><span><strong>Cancel</strong>Clear mode and selection</span></div>
              </div>
              <button className="reset-button" onClick={() => {
                if (window.confirm('Restore the original Blackwood investigation? Your current board will be replaced.')) {
                  useBoardStore.getState().resetBoard()
                  useBoardStore.getState().setHelpOpen(false)
                }
              }}><RotateCcw size={15} /> RESTORE DEMO CASE</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
