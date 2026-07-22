import { lazy, Suspense } from 'react'
import { Inspector } from './components/ui/Inspector'
import { ToolRail } from './components/ui/ToolRail'
import { TopBar } from './components/ui/TopBar'
import { WorkspaceChrome } from './components/ui/WorkspaceChrome'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

const InvestigationScene = lazy(() => import('./components/scene/InvestigationScene').then((module) => ({ default: module.InvestigationScene })))

export default function App() {
  useKeyboardShortcuts()

  return (
    <main className="app-shell">
      <Suspense fallback={<div className="scene-loader"><span className="brand-mark"><i /><i /><i /></span><strong>OPENING CASE 0472</strong><small>Assembling evidence graph…</small></div>}>
        <InvestigationScene />
      </Suspense>
      <div className="ambient-overlay" aria-hidden="true" />
      <TopBar />
      <ToolRail />
      <Inspector />
      <WorkspaceChrome />
    </main>
  )
}
