import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Color, Mesh, ShaderMaterial, TubeGeometry, Vector3 } from 'three'
import { useBoardStore } from '../../store/useBoardStore'
import type { EvidenceConnection } from '../../types'
import { VerletRope } from '../../physics/VerletRope'

const PARTICLE_COUNT = 38

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;
  void main() {
    vUv = uv;
    vec3 displaced = position + normal * sin(uv.y * 150.0) * 0.0018;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vPositionWorld = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uGlow;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 lightDirection = normalize(vec3(-0.55, 0.72, 0.9));
    float diffuse = max(dot(normalize(vNormalWorld), lightDirection), 0.0);
    float fibers = hash(vec2(floor(vUv.y * 680.0), floor(vUv.x * 17.0)));
    float twist = sin(vUv.y * 240.0 + vUv.x * 16.0 + uTime * 0.08) * 0.5 + 0.5;
    float edge = pow(1.0 - abs(dot(normalize(vNormalWorld), normalize(cameraPosition - vPositionWorld))), 2.5);
    vec3 color = uColor * (0.42 + diffuse * 0.75);
    color += uColor * (fibers * 0.14 + twist * 0.08);
    color += vec3(0.82, 0.32, 0.26) * edge * (0.12 + uGlow * 0.45);
    gl_FragColor = vec4(color, 1.0);
  }
`

interface EvidenceThreadProps {
  connection: EvidenceConnection
}

function getPinPosition(nodeId: string) {
  const node = useBoardStore.getState().nodes.find((item) => item.id === nodeId)
  if (!node) return new Vector3()
  return new Vector3(node.position[0], node.position[1] + node.size[1] / 2 - 0.14, node.position[2] + 0.18)
}

export function EvidenceThread({ connection }: EvidenceThreadProps) {
  const mesh = useRef<Mesh>(null)
  const lastUpdate = useRef(0)
  const settledFrames = useRef(0)
  const lastStart = useRef(new Vector3())
  const lastEnd = useRef(new Vector3())
  const selectedIds = useBoardStore((state) => state.selectedIds)
  const highlighted = selectedIds.includes(connection.from) || selectedIds.includes(connection.to)
  const solver = useRef<VerletRope | null>(null)

  const material = useMemo(() => new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new Color(connection.color) },
      uTime: { value: 0 },
      uGlow: { value: 0 },
    },
  }), [connection.color])

  const initialGeometry = useMemo(() => {
    const start = getPinPosition(connection.from)
    const end = getPinPosition(connection.to)
    lastStart.current.copy(start)
    lastEnd.current.copy(end)
    solver.current = new VerletRope(start, end, { particleCount: PARTICLE_COUNT })
    return new TubeGeometry(new CatmullRomCurve3(solver.current.points), PARTICLE_COUNT * 2, 0.027, 6, false)
  }, [connection.from, connection.to])

  useEffect(() => () => {
    initialGeometry.dispose()
    material.dispose()
  }, [initialGeometry, material])

  useFrame((state, delta) => {
    if (!mesh.current || !solver.current) return
    const start = getPinPosition(connection.from)
    const end = getPinPosition(connection.to)
    const endpointsMoved = start.distanceToSquared(lastStart.current) > 0.000002 || end.distanceToSquared(lastEnd.current) > 0.000002
    if (endpointsMoved) {
      settledFrames.current = 0
      lastStart.current.copy(start)
      lastEnd.current.copy(end)
    } else {
      settledFrames.current += 1
    }

    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uGlow.value += ((highlighted ? 1 : 0) - material.uniforms.uGlow.value) * (1 - Math.exp(-delta * 7))
    if (settledFrames.current > 110) return

    solver.current.step(start, end, delta, state.clock.elapsedTime)

    if (state.clock.elapsedTime - lastUpdate.current > 1 / 30) {
      lastUpdate.current = state.clock.elapsedTime
      const curve = new CatmullRomCurve3(solver.current.points, false, 'catmullrom', 0.35)
      const geometry = new TubeGeometry(curve, PARTICLE_COUNT * 2, highlighted ? 0.035 : 0.028, 6, false)
      mesh.current.geometry.dispose()
      mesh.current.geometry = geometry
    }
  })

  return <mesh ref={mesh} geometry={initialGeometry} material={material} castShadow renderOrder={5} />
}
