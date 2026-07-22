import { useEffect } from 'react'
import { useBoardStore } from '../store/useBoardStore'

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (target.matches('input, textarea, [contenteditable="true"]')) return

      const store = useBoardStore.getState()
      const command = event.metaKey || event.ctrlKey

      if (command && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        event.shiftKey ? store.redo() : store.undo()
      } else if (command && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        store.duplicateSelected()
      } else if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        store.deleteSelected()
      } else if (event.key.toLowerCase() === 'c') {
        store.toggleConnectionMode()
      } else if (event.key.toLowerCase() === 'l') {
        store.setInteractionMode('lasso')
      } else if (event.key.toLowerCase() === 't') {
        store.setViewMode(store.viewMode === 'timeline' ? 'board' : 'timeline')
      } else if (event.key.toLowerCase() === 'g') {
        store.setViewMode(store.viewMode === 'graph' ? 'board' : 'graph')
      } else if (event.key === 'Escape') {
        store.toggleConnectionMode(false)
        store.setInteractionMode('select')
        store.setViewMode('board')
        store.setLassoRect(null)
        store.clearSelection()
      } else if (event.key === '?') {
        store.setHelpOpen(!store.helpOpen)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
