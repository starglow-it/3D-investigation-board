import {
  FilePlus2,
  Fingerprint,
  ImagePlus,
  Link2,
  MapPinned,
  MousePointer2,
  Newspaper,
  Search,
  StickyNote,
  UserRoundSearch,
} from 'lucide-react'
import { useRef } from 'react'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceType } from '../../types'

const tools: Array<{ type: EvidenceType; label: string; icon: typeof StickyNote }> = [
  { type: 'photo', label: 'Add photo', icon: ImagePlus },
  { type: 'document', label: 'Add document', icon: FilePlus2 },
  { type: 'note', label: 'Add field note', icon: StickyNote },
  { type: 'suspect', label: 'Add person', icon: UserRoundSearch },
  { type: 'location', label: 'Add location', icon: MapPinned },
  { type: 'clipping', label: 'Add clipping', icon: Newspaper },
  { type: 'fingerprint', label: 'Add fingerprint', icon: Fingerprint },
]

export function ToolRail() {
  const connectionMode = useBoardStore((state) => state.connectionMode)
  const addNode = useBoardStore((state) => state.addNode)
  const toggleConnectionMode = useBoardStore((state) => state.toggleConnectionMode)
  const fileInput = useRef<HTMLInputElement>(null)

  const handleFile = (file?: File) => {
    if (!file) return
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => addNode('photo', {
        title: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
        subtitle: `${file.type.replace('image/', '').toUpperCase()} · ${(file.size / 1024).toFixed(0)} KB`,
        image: String(reader.result),
        metadata: {
          confidence: 50,
          status: 'unverified',
          source: 'User upload',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase(),
          tags: ['UPLOAD', 'IMAGE'],
          notes: '',
        },
      })
      reader.readAsDataURL(file)
    } else {
      addNode('document', {
        title: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
        subtitle: `${file.type || 'DOCUMENT'} · ${(file.size / 1024).toFixed(0)} KB`,
        body: 'Uploaded document. Add the relevant extract in the inspector.',
      })
    }
    if (fileInput.current) fileInput.current.value = ''
  }

  return (
    <aside className="tool-rail glass-panel" aria-label="Board tools">
      <button className="tool-button active" data-tooltip="Select & move" aria-label="Select and move">
        <MousePointer2 size={19} />
      </button>
      <button className="tool-button" data-tooltip="Find evidence" aria-label="Search evidence">
        <Search size={19} />
      </button>
      <div className="tool-divider" />
      {tools.map(({ type, label, icon: Icon }) => (
        <button key={type} className="tool-button" data-tooltip={label} aria-label={label} onClick={() => addNode(type)}>
          <Icon size={19} />
        </button>
      ))}
      <div className="tool-divider" />
      <button
        className={`tool-button connection-tool ${connectionMode ? 'active' : ''}`}
        data-tooltip={connectionMode ? 'Cancel connection' : 'Connect evidence'}
        aria-label="Connect evidence"
        onClick={() => toggleConnectionMode()}
      >
        <Link2 size={19} />
        {connectionMode && <i className="tool-pulse" />}
      </button>
      <button className="upload-button" onClick={() => fileInput.current?.click()} aria-label="Upload evidence">
        <span>+</span>
      </button>
      <input
        ref={fileInput}
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.txt"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </aside>
  )
}

