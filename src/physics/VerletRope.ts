import { Vector3 } from 'three'

export interface RopeOptions {
  particleCount?: number
  slack?: number
  gravity?: number
  damping?: number
  iterations?: number
}

/**
 * A small, allocation-conscious position-based rope solver.
 *
 * Endpoints are kinematic and every interior point is integrated with Verlet
 * motion, then relaxed against distance constraints. The solver intentionally
 * lives outside React/Three rendering so it can later move to a worker or a GPU
 * compute pass without changing board interaction code.
 */
export class VerletRope {
  readonly points: Vector3[]
  private readonly previous: Vector3[]
  private readonly correction = new Vector3()
  private readonly options: Required<RopeOptions>

  constructor(start: Vector3, end: Vector3, options: RopeOptions = {}) {
    this.options = {
      particleCount: options.particleCount ?? 38,
      slack: options.slack ?? 1.055,
      gravity: options.gravity ?? 1.7,
      damping: options.damping ?? 0.984,
      iterations: options.iterations ?? 6,
    }
    this.points = Array.from({ length: this.options.particleCount }, (_, index) =>
      start.clone().lerp(end, index / (this.options.particleCount - 1)),
    )
    this.previous = this.points.map((point) => point.clone())
  }

  step(start: Vector3, end: Vector3, delta: number, elapsed = 0) {
    const timeStep = Math.min(delta, 1 / 30)
    const finalIndex = this.points.length - 1

    for (let index = 1; index < finalIndex; index += 1) {
      const point = this.points[index]
      const old = this.previous[index]
      const velocityX = (point.x - old.x) * this.options.damping
      const velocityY = (point.y - old.y) * this.options.damping
      const velocityZ = (point.z - old.z) * this.options.damping
      old.copy(point)
      point.x += velocityX
      point.y += velocityY - this.options.gravity * timeStep * timeStep
      point.z += velocityZ + Math.sin(elapsed * 0.75 + index * 0.53) * 0.000025
    }

    this.points[0].copy(start)
    this.points[finalIndex].copy(end)
    const segmentLength = Math.max(
      0.045,
      (start.distanceTo(end) * this.options.slack + 0.1) / finalIndex,
    )

    for (let iteration = 0; iteration < this.options.iterations; iteration += 1) {
      for (let index = 0; index < finalIndex; index += 1) {
        const first = this.points[index]
        const second = this.points[index + 1]
        this.correction.subVectors(second, first)
        const length = this.correction.length() || 0.0001
        this.correction.multiplyScalar((length - segmentLength) / length)
        if (index !== 0) first.addScaledVector(this.correction, 0.5)
        if (index + 1 !== finalIndex) second.addScaledVector(this.correction, -0.5)
      }
      this.points[0].copy(start)
      this.points[finalIndex].copy(end)
    }
  }
}

