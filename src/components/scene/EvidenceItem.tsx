import { RoundedBox } from '@react-three/drei'
import { ThreeEvent, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Group, Mesh, Plane, Vector3 } from 'three'
import { createEvidenceTexture } from '../../rendering/evidenceTexture'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceNode, PinColor } from '../../types'

const pinColors: Record<PinColor, { base: string; emissive: string }> = {
  crimson: { base: '#9f2433', emissive: '#35040b' },
  gold: { base: '#c29535', emissive: '#3b2603' },
  blue: { base: '#315b70', emissive: '#071b24' },
  black: { base: '#202322', emissive: '#040505' },
  ivory: { base: '#d8d0bd', emissive: '#2d2920' },
}

interface EvidenceItemProps {
  node: EvidenceNode
}

export function EvidenceItem({ node }: EvidenceItemProps) {
  const group = useRef<Group>(null)
  const pin = useRef<Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const dragging = useRef(false)
  const dragOffset = useRef(new Vector3())
  const dragPlane = useRef(new Plane(new Vector3(0, 0, 1), -node.position[2]))
  const intersection = useMemo(() => new Vector3(), [])
  const selected = useBoardStore((state) => state.selectedIds.includes(node.id))
  const connectionMode = useBoardStore((state) => state.connectionMode)
  const connectingFrom = useBoardStore((state) => state.connectingFrom)
  const interactionMode = useBoardStore((state) => state.interactionMode)
  const texture = useMemo(() => createEvidenceTexture(node), [node])
  const pinMaterial = pinColors[node.pinColor]

  useEffect(() => () => texture.dispose(), [texture])

  useEffect(() => {
    document.body.style.cursor = hovered ? (connectionMode ? 'crosshair' : 'grab') : 'default'
    return () => { document.body.style.cursor = 'default' }
  }, [hovered, connectionMode])

  useFrame((state, delta) => {
    if (!group.current) return
    const targetZ = node.position[2] + (hovered || selected ? 0.12 : 0)
    const ease = 1 - Math.exp(-delta * 13)
    group.current.position.x += (node.position[0] - group.current.position.x) * ease
    group.current.position.y += (node.position[1] - group.current.position.y) * ease
    group.current.position.z += (targetZ - group.current.position.z) * ease
    const targetRotation = node.rotation + (hovered ? 0.012 : 0)
    group.current.rotation.z += (targetRotation - group.current.rotation.z) * ease
    if (pin.current) pin.current.rotation.y = state.clock.elapsedTime * 0.18
  })

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0 || interactionMode !== 'select') return
    event.stopPropagation()
    dragging.current = true
    useBoardStore.getState().checkpoint()
    useBoardStore.getState().selectNode(node.id, event.shiftKey)
    dragPlane.current.constant = -node.position[2]
    if (event.ray.intersectPlane(dragPlane.current, intersection)) {
      dragOffset.current.set(intersection.x - node.position[0], intersection.y - node.position[1], 0)
    }
    ;(event.target as Element).setPointerCapture(event.pointerId)
    document.body.style.cursor = 'grabbing'
  }

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return
    event.stopPropagation()
    if (event.ray.intersectPlane(dragPlane.current, intersection)) {
      const x = Math.max(-7.1, Math.min(7.1, intersection.x - dragOffset.current.x))
      const y = Math.max(-4.15, Math.min(4.15, intersection.y - dragOffset.current.y))
      useBoardStore.getState().moveNode(node.id, [x, y, node.position[2]])
    }
  }

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return
    event.stopPropagation()
    dragging.current = false
    ;(event.target as Element).releasePointerCapture(event.pointerId)
    document.body.style.cursor = hovered ? 'grab' : 'default'
  }

  const handlePinClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    useBoardStore.getState().choosePin(node.id)
  }

  return (
    <group
      ref={group}
      position={node.position}
      rotation={[0, 0, node.rotation]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        if (interactionMode === 'select') useBoardStore.getState().selectNode(node.id, event.shiftKey)
      }}
    >
      {selected && (
        <RoundedBox args={[node.size[0] + 0.12, node.size[1] + 0.12, 0.052]} radius={0.075} smoothness={4} position={[0, 0, -0.01]}>
          <meshBasicMaterial color="#d9b86c" transparent opacity={0.68} />
        </RoundedBox>
      )}

      <RoundedBox args={[node.size[0], node.size[1], 0.105]} radius={0.055} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color={node.color}
          roughness={node.type === 'photo' ? 0.43 : 0.82}
          metalness={0.01}
          emissive={selected ? '#241b0d' : '#000000'}
          emissiveIntensity={selected ? 0.35 : 0}
        />
      </RoundedBox>

      <mesh position={[0, 0, 0.058]} castShadow receiveShadow>
        <planeGeometry args={[node.size[0] - 0.08, node.size[1] - 0.08, 24, 18]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={node.type === 'photo' ? 0.36 : 0.78}
          clearcoat={node.type === 'photo' ? 0.42 : 0.05}
          clearcoatRoughness={0.5}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      <group position={[0, node.size[1] / 2 - 0.14, 0.16]} onClick={handlePinClick}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.08]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.2, 12]} />
          <meshStandardMaterial color="#7f7a71" metalness={0.85} roughness={0.24} />
        </mesh>
        <mesh ref={pin} castShadow>
          <sphereGeometry args={[0.12, 24, 16]} />
          <meshPhysicalMaterial
            color={pinMaterial.base}
            emissive={connectingFrom === node.id ? '#7d1723' : pinMaterial.emissive}
            emissiveIntensity={connectingFrom === node.id ? 1.8 : 0.15}
            metalness={0.42}
            roughness={0.2}
            clearcoat={0.9}
          />
        </mesh>
        {connectionMode && (
          <mesh scale={connectingFrom === node.id ? 1.55 : 1.35}>
            <sphereGeometry args={[0.13, 18, 12]} />
            <meshBasicMaterial color={connectingFrom === node.id ? '#ef6d78' : '#e7c879'} wireframe transparent opacity={0.72} />
          </mesh>
        )}
      </group>
    </group>
  )
}
