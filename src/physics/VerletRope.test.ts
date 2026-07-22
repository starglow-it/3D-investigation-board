import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { VerletRope } from './VerletRope'

describe('VerletRope', () => {
  it('keeps both endpoints pinned while the center sags', () => {
    const start = new Vector3(-2, 1, 0.7)
    const end = new Vector3(2, 1, 0.7)
    const rope = new VerletRope(start, end, { particleCount: 32 })

    for (let frame = 0; frame < 120; frame += 1) {
      rope.step(start, end, 1 / 60, frame / 60)
    }

    expect(rope.points[0].distanceTo(start)).toBeLessThan(0.000001)
    expect(rope.points.at(-1)!.distanceTo(end)).toBeLessThan(0.000001)
    expect(rope.points[Math.floor(rope.points.length / 2)].y).toBeLessThan(0.98)
  })

  it('follows a moving endpoint without producing invalid coordinates', () => {
    const start = new Vector3(-1, 0, 0.7)
    const end = new Vector3(1, 0, 0.7)
    const rope = new VerletRope(start, end)

    for (let frame = 0; frame < 90; frame += 1) {
      end.set(1 + frame * 0.012, Math.sin(frame * 0.08) * 0.5, 0.7)
      rope.step(start, end, 1 / 60, frame / 60)
    }

    expect(rope.points.at(-1)!.distanceTo(end)).toBeLessThan(0.000001)
    expect(rope.points.every((point) => Number.isFinite(point.x + point.y + point.z))).toBe(true)
  })
})

