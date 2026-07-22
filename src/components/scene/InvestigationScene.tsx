import { MapControls, PerspectiveCamera } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useEffect } from 'react'
import { ACESFilmicToneMapping, MOUSE, PCFSoftShadowMap, TOUCH, Vector3 } from 'three'
import { useBoardStore } from '../../store/useBoardStore'
import { BoardEnvironment } from './BoardEnvironment'
import { EvidenceItem } from './EvidenceItem'
import { EvidenceThread } from './EvidenceThread'
import { matchesEvidenceFilters, pointInRect } from '../../utils/boardTools'

function CameraControls() {
  const zoomLevel = useBoardStore((state) => state.zoomLevel)
  const interactionMode = useBoardStore((state) => state.interactionMode)
  const { camera } = useThree()

  useEffect(() => {
    const targetDistance = 20.4 * (100 / zoomLevel)
    camera.position.z = targetDistance
    camera.updateProjectionMatrix()
  }, [camera, zoomLevel])

  return (
    <MapControls
      makeDefault
      target={[0.9, 0, 0]}
      enabled={interactionMode !== 'lasso'}
      enableRotate={false}
      enableDamping
      dampingFactor={0.075}
      minDistance={11.5}
      maxDistance={31}
      zoomSpeed={0.7}
      panSpeed={0.75}
      mouseButtons={{ LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }}
      touches={{ ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_PAN }}
    />
  )
}

function LassoController() {
  const { camera, gl } = useThree()
  const interactionMode = useBoardStore((state) => state.interactionMode)

  useEffect(() => {
    const element = gl.domElement
    if (interactionMode !== 'lasso') return
    let origin: { x: number; y: number } | null = null

    const updateRect = (event: PointerEvent) => {
      if (!origin) return
      useBoardStore.getState().setLassoRect({
        x: Math.min(origin.x, event.clientX),
        y: Math.min(origin.y, event.clientY),
        width: Math.abs(event.clientX - origin.x),
        height: Math.abs(event.clientY - origin.y),
      })
    }

    const pointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      origin = { x: event.clientX, y: event.clientY }
      element.setPointerCapture(event.pointerId)
      useBoardStore.getState().setLassoRect({ x: origin.x, y: origin.y, width: 0, height: 0 })
    }

    const pointerMove = (event: PointerEvent) => updateRect(event)

    const pointerUp = (event: PointerEvent) => {
      if (!origin) return
      updateRect(event)
      const state = useBoardStore.getState()
      const selection = state.lassoRect
      const bounds = element.getBoundingClientRect()
      if (selection && selection.width > 5 && selection.height > 5) {
        const ids = state.nodes.filter((node) => {
          if (!matchesEvidenceFilters(node, { status: state.filterStatus, type: state.filterType, query: state.filterQuery })) return false
          const projected = new Vector3(...node.position).project(camera)
          const x = bounds.left + (projected.x + 1) * bounds.width / 2
          const y = bounds.top + (1 - projected.y) * bounds.height / 2
          return pointInRect(x, y, selection)
        }).map((node) => node.id)
        state.selectMany(ids)
      }
      state.setLassoRect(null)
      state.setInteractionMode('select')
      origin = null
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
    }

    element.addEventListener('pointerdown', pointerDown, { capture: true })
    element.addEventListener('pointermove', pointerMove, { capture: true })
    element.addEventListener('pointerup', pointerUp, { capture: true })
    return () => {
      element.removeEventListener('pointerdown', pointerDown, { capture: true })
      element.removeEventListener('pointermove', pointerMove, { capture: true })
      element.removeEventListener('pointerup', pointerUp, { capture: true })
      useBoardStore.getState().setLassoRect(null)
    }
  }, [camera, gl, interactionMode])

  return null
}

function SceneContent() {
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)
  const filterStatus = useBoardStore((state) => state.filterStatus)
  const filterType = useBoardStore((state) => state.filterType)
  const filterQuery = useBoardStore((state) => state.filterQuery)
  const visibleNodes = nodes.filter((node) => matchesEvidenceFilters(node, { status: filterStatus, type: filterType, query: filterQuery }))
  const visibleIds = new Set(visibleNodes.map((node) => node.id))
  const visibleConnections = connections.filter((connection) => visibleIds.has(connection.from) && visibleIds.has(connection.to))

  return (
    <>
      <PerspectiveCamera makeDefault fov={29} near={0.1} far={80} position={[1.6, 0.15, 20.4]} />
      <CameraControls />
      <LassoController />

      <ambientLight intensity={0.42} color="#89958e" />
      <hemisphereLight args={['#b7c3c0', '#25170e', 0.65]} />
      <spotLight
        position={[-8, 8, 12]}
        angle={0.52}
        penumbra={0.82}
        intensity={92}
        color="#ffd19a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.00012}
      />
      <spotLight position={[9, -2, 8]} angle={0.7} penumbra={1} intensity={26} color="#7895a0" />
      <pointLight position={[0, 0, 9]} intensity={5} color="#b9c3bc" />

      <BoardEnvironment />
      {visibleConnections.map((connection) => <EvidenceThread key={connection.id} connection={connection} />)}
      {visibleNodes.map((node) => <EvidenceItem key={node.id} node={node} />)}

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.28} luminanceThreshold={1.1} luminanceSmoothing={0.5} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.07} />
        <Vignette offset={0.24} darkness={0.72} />
      </EffectComposer>
    </>
  )
}

export function InvestigationScene() {
  return (
    <Canvas
      className="scene-canvas"
      dpr={[1, 1.65]}
      shadows={{ type: PCFSoftShadowMap }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping }}
      onPointerMissed={() => useBoardStore.getState().clearSelection()}
    >
      <SceneContent />
    </Canvas>
  )
}
