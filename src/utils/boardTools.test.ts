import { describe, expect, it } from 'vitest'
import { initialNodes } from '../data/initialCase'
import { matchesEvidenceFilters, pointInRect } from './boardTools'

describe('board tools', () => {
  it('filters evidence across status, type, and text metadata', () => {
    const crimeScene = initialNodes.find((node) => node.id === 'crime-scene')!
    expect(matchesEvidenceFilters(crimeScene, { status: 'all', type: 'photo', query: 'loft' })).toBe(true)
    expect(matchesEvidenceFilters(crimeScene, { status: 'verified', type: 'photo', query: 'loft' })).toBe(false)
    expect(matchesEvidenceFilters(crimeScene, { status: 'all', type: 'suspect', query: '' })).toBe(false)
  })

  it('uses inclusive lasso bounds', () => {
    const rect = { x: 100, y: 60, width: 220, height: 140 }
    expect(pointInRect(100, 60, rect)).toBe(true)
    expect(pointInRect(320, 200, rect)).toBe(true)
    expect(pointInRect(321, 200, rect)).toBe(false)
  })
})
