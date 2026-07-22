import { MapControls, PerspectiveCamera } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { ACESFilmicToneMapping, MOUSE, PCFSoftShadowMap, TOUCH } from 'three'
import { useBoardStore } from '../../store/useBoardStore'
import { BoardEnvironment } from './BoardEnvironment'
import { EvidenceItem } from './EvidenceItem'
import { EvidenceThread } from './EvidenceThread'

function SceneContent() {
  const nodes = useBoardStore((state) => state.nodes)
  const connections = useBoardStore((state) => state.connections)

  return (
    <>
      <PerspectiveCamera makeDefault fov={29} near={0.1} far={80} position={[0.7, 0.25, 20.4]} />
      <MapControls
        makeDefault
        enableRotate={false}
        enableDamping
        dampingFactor={0.075}
        minDistance={10.5}
        maxDistance={29}
        zoomSpeed={0.7}
        panSpeed={0.75}
        mouseButtons={{ LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }}
        touches={{ ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_PAN }}
      />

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
      {connections.map((connection) => <EvidenceThread key={connection.id} connection={connection} />)}
      {nodes.map((node) => <EvidenceItem key={node.id} node={node} />)}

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
