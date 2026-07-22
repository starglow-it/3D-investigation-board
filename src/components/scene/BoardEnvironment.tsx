import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, Float32BufferAttribute, Group, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three'
import { useBoardStore } from '../../store/useBoardStore'

function makeCorkTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#76533a'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let index = 0; index < 26000; index += 1) {
    const tone = 58 + Math.random() * 62
    ctx.fillStyle = `rgba(${tone + 36}, ${tone + 15}, ${tone * 0.7}, ${0.08 + Math.random() * 0.18})`
    const radius = Math.random() * 2.2 + 0.25
    ctx.beginPath()
    ctx.ellipse(Math.random() * canvas.width, Math.random() * canvas.height, radius * 2.2, radius, Math.random() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(2.5, 2.5)
  texture.anisotropy = 8
  return texture
}

function makeWoodTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
  gradient.addColorStop(0, '#503520')
  gradient.addColorStop(0.42, '#775037')
  gradient.addColorStop(0.7, '#5c3b27')
  gradient.addColorStop(1, '#352215')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (let index = 0; index < 38; index += 1) {
    ctx.strokeStyle = `rgba(28, 14, 8, ${0.08 + Math.random() * 0.17})`
    ctx.lineWidth = 0.7 + Math.random() * 2
    ctx.beginPath()
    const y = Math.random() * canvas.height
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(130, y + Math.random() * 16 - 8, 340, y + Math.random() * 20 - 10, 512, y + Math.random() * 12 - 6)
    ctx.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(2, 1)
  return texture
}

function Dust() {
  const points = useRef<Group>(null)
  const positions = useMemo(() => {
    const values = new Float32Array(360 * 3)
    for (let index = 0; index < values.length; index += 3) {
      values[index] = (Math.random() - 0.5) * 22
      values[index + 1] = (Math.random() - 0.5) * 14
      values[index + 2] = Math.random() * 7 + 1
    }
    return values
  }, [])

  useFrame((state) => {
    if (!points.current) return
    points.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.055) * 0.02
    points.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.08
  })

  return (
    <group ref={points}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#d8bd8a" size={0.018} transparent opacity={0.28} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  )
}

export function BoardEnvironment() {
  const corkTexture = useMemo(makeCorkTexture, [])
  const woodTexture = useMemo(makeWoodTexture, [])
  const woodMaterial = useMemo(() => new MeshStandardMaterial({ map: woodTexture, roughness: 0.53, metalness: 0.02, color: '#6a4630' }), [woodTexture])

  useEffect(() => () => {
    corkTexture.dispose()
    woodTexture.dispose()
    woodMaterial.dispose()
  }, [corkTexture, woodTexture, woodMaterial])

  return (
    <>
      <color attach="background" args={['#090b0b']} />
      <fog attach="fog" args={['#090b0b', 18, 32]} />

      <mesh position={[0, 0, -1.7]} receiveShadow>
        <planeGeometry args={[42, 28]} />
        <meshStandardMaterial color="#111514" roughness={0.96} />
      </mesh>

      <group position={[0.35, -0.08, -0.08]} rotation={[0.012, -0.016, -0.004]}>
        <RoundedBox args={[16.2, 10.15, 0.52]} radius={0.18} smoothness={6} castShadow receiveShadow>
          <meshStandardMaterial color="#281b12" roughness={0.62} />
        </RoundedBox>

        <RoundedBox
          args={[15.35, 9.3, 0.34]}
          radius={0.1}
          smoothness={5}
          position={[0, 0, 0.29]}
          onClick={(event) => { event.stopPropagation(); useBoardStore.getState().clearSelection() }}
          receiveShadow
        >
          <meshStandardMaterial map={corkTexture} color="#8a6448" roughness={0.96} metalness={0} />
        </RoundedBox>

        <mesh position={[0, 4.76, 0.42]} material={woodMaterial} castShadow receiveShadow>
          <boxGeometry args={[16.08, 0.55, 0.52]} />
        </mesh>
        <mesh position={[0, -4.76, 0.42]} material={woodMaterial} castShadow receiveShadow>
          <boxGeometry args={[16.08, 0.55, 0.52]} />
        </mesh>
        <mesh position={[-7.77, 0, 0.42]} material={woodMaterial} castShadow receiveShadow>
          <boxGeometry args={[0.55, 9.55, 0.52]} />
        </mesh>
        <mesh position={[7.77, 0, 0.42]} material={woodMaterial} castShadow receiveShadow>
          <boxGeometry args={[0.55, 9.55, 0.52]} />
        </mesh>

        <mesh position={[-7.43, 4.42, 0.74]} castShadow>
          <sphereGeometry args={[0.055, 12, 8]} />
          <meshStandardMaterial color="#847968" metalness={0.78} roughness={0.3} />
        </mesh>
        <mesh position={[7.43, 4.42, 0.74]} castShadow>
          <sphereGeometry args={[0.055, 12, 8]} />
          <meshStandardMaterial color="#847968" metalness={0.78} roughness={0.3} />
        </mesh>
      </group>

      <Dust />
    </>
  )
}

