import {
  CircleDashed,
  FileUp,
  ImageUp,
  Link2,
  MapPin,
  MessageSquareText,
  MousePointer2,
  PanelLeftClose,
  StickyNote,
  UserRound,
} from 'lucide-react'
import { useRef } from 'react'
import { useBoardStore } from '../../store/useBoardStore'

export function ToolRail() {
  const interactionMode = useBoardStore((state) => state.interactionMode)
  const imageInput = useRef<HTMLInputElement>(null)
  const documentInput = useRef<HTMLInputElement>(null)

  const upload = (file?: File) => {
    if (!file) return
    const store = useBoardStore.getState()
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => store.addNode('photo', {
        title: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
        subtitle: `Uploaded image · ${(file.size / 1024).toFixed(0)} KB`,
        image: String(reader.result),
        metadata: { confidence: 50, status: 'unverified', source: 'User upload', addedBy: 'Det. Parker', tags: ['upload', 'image'], notes: '' },
      })
      reader.readAsDataURL(file)
    } else {
      store.addNode('document', {
        title: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
        subtitle: `Uploaded document · ${(file.size / 1024).toFixed(0)} KB`,
        body: 'Uploaded to the Blackwood dossier. Add a summary from the item inspector.',
      })
    }
  }

  const setMode = (mode: 'select' | 'lasso' | 'connect') => {
    if (mode === 'connect') useBoardStore.getState().toggleConnectionMode(interactionMode !== 'connect')
    else useBoardStore.getState().setInteractionMode(mode)
  }

  return (
    <aside className="tool-rail" aria-label="Casebook tools">
      <div className="tool-section">
        <button className={`rail-tool ${interactionMode === 'select' ? 'active' : ''}`} onClick={() => setMode('select')}><MousePointer2 size={17} /><span>Select</span></button>
        <button className={`rail-tool ${interactionMode === 'lasso' ? 'active' : ''}`} onClick={() => setMode('lasso')}><CircleDashed size={17} /><span>Lasso</span></button>
        <button className={`rail-tool ${interactionMode === 'connect' ? 'active' : ''}`} onClick={() => setMode('connect')}><Link2 size={17} /><span>Connect</span>{interactionMode === 'connect' && <i />}</button>
      </div>

      <div className="rail-divider" />

      <div className="tool-section evidence-tools">
        <button className="rail-tool" onClick={() => imageInput.current?.click()}><ImageUp size={17} /><span>Upload<br />Image</span></button>
        <button className="rail-tool" onClick={() => documentInput.current?.click()}><FileUp size={17} /><span>Upload<br />Document</span></button>
        <button className="rail-tool" onClick={() => useBoardStore.getState().addNode('document')}><MessageSquareText size={17} /><span>Note</span></button>
        <button className="rail-tool" onClick={() => useBoardStore.getState().addNode('note')}><StickyNote size={17} /><span>Sticky Note</span></button>
        <button className="rail-tool" onClick={() => useBoardStore.getState().addNode('suspect')}><UserRound size={17} /><span>Suspect<br />Card</span></button>
        <button className="rail-tool" onClick={() => useBoardStore.getState().addNode('location')}><MapPin size={17} /><span>Location<br />Card</span></button>
      </div>

      <button className="rail-collapse" aria-label="Collapse toolbar"><PanelLeftClose size={15} /></button>
      <input ref={imageInput} hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => upload(event.target.files?.[0])} />
      <input ref={documentInput} hidden type="file" accept="application/pdf,.doc,.docx,.txt" onChange={(event) => upload(event.target.files?.[0])} />
    </aside>
  )
}
