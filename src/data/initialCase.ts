import type { EvidenceConnection, EvidenceNode } from '../types'

const meta = (
  confidence: number,
  tags: string[],
  extras: Partial<EvidenceNode['metadata']> = {},
): EvidenceNode['metadata'] => ({
  confidence,
  tags,
  status: confidence >= 80 ? 'verified' : confidence >= 55 ? 'unverified' : 'conflicting',
  addedBy: 'Det. Parker',
  notes: '',
  ...extras,
})

export const initialNodes: EvidenceNode[] = [
  {
    id: 'motive-note', type: 'note', title: 'MOTIVE?', subtitle: 'Financial pressure',
    body: 'Motive\nFinancial?', position: [-6.15, 3.35, 0.51], size: [1.22, 1.14], rotation: -0.035,
    color: '#d2ad4e', pinColor: 'gold', metadata: meta(48, ['motive', 'financial']),
  },
  {
    id: 'vehicle', type: 'photo', visual: 'vehicle', title: 'BLACK SEDAN', subtitle: 'Camera 07 · 9:41 PM',
    body: 'Vehicle idling outside the south entrance seven minutes before the victim arrived.',
    position: [-4.48, 3.3, 0.5], size: [2.02, 1.56], rotation: -0.012, color: '#ddd7ca', pinColor: 'crimson',
    metadata: meta(81, ['vehicle', 'cctv'], { date: 'Oct 11, 2023 · 9:41 PM', location: 'South entrance', source: 'Traffic camera 07' }),
  },
  {
    id: 'fingerprints', type: 'fingerprint', title: 'PRINT COMPARISON', subtitle: 'F-12 / #E-211',
    body: 'Two partial impressions recovered from the interior stair rail.',
    position: [-2.28, 3.35, 0.5], size: [1.62, 1.4], rotation: 0.024, color: '#d9d0bb', pinColor: 'black',
    metadata: meta(68, ['forensics', 'partial'], { date: 'Oct 12, 2023', location: 'Loft stairwell', source: 'Forensics Unit' }),
  },
  {
    id: 'newspaper', type: 'clipping', title: 'THE DAILY HERALD', subtitle: 'CEO FOUND DEAD IN DOWNTOWN LOFT',
    body: 'Police question associates after Lowell Tech founder is discovered in a locked fourth-floor loft.',
    position: [0.0, 3.37, 0.49], size: [2.62, 1.62], rotation: -0.018, color: '#cfc3aa', pinColor: 'ivory',
    metadata: meta(57, ['press', 'public'], { date: 'Oct 13, 2023', source: 'The Daily Herald' }),
  },
  {
    id: 'loft-exterior', type: 'photo', visual: 'building', title: 'EAST ALLEY', subtitle: 'Service entrance',
    body: 'Exterior view of the unmonitored service door and fire escape.',
    position: [2.86, 3.23, 0.5], size: [2.08, 1.55], rotation: 0.036, color: '#ded8cb', pinColor: 'crimson',
    metadata: meta(89, ['crime scene', 'exterior'], { date: 'Oct 12, 2023', location: 'Blackwood Lofts · East alley', source: 'Scene Photography' }),
  },
  {
    id: 'marcus-lowell', type: 'suspect', visual: 'person', title: 'MARCUS LOWELL', subtitle: 'Person of interest',
    body: 'Victim’s business partner. Claims he left the building at 8:30 PM.',
    position: [5.35, 3.16, 0.52], size: [1.55, 2.0], rotation: -0.01, color: '#d6cdbb', pinColor: 'crimson',
    metadata: meta(72, ['person', 'poi', 'partner'], { date: 'Interviewed Oct 13', location: 'Lowell Tech', source: 'Major Crimes Unit' }),
  },
  {
    id: 'downtown-map', type: 'location', visual: 'map', title: 'DOWNTOWN DISTRICT', subtitle: 'Route analysis',
    body: 'Victim’s route and the sedan camera sightings intersect within three blocks.',
    position: [-5.28, 1.15, 0.49], size: [2.35, 1.95], rotation: 0.018, color: '#b9b39e', pinColor: 'gold',
    metadata: meta(84, ['map', 'route'], { location: 'Downtown district', source: 'Geo Analysis' }),
  },
  {
    id: 'crime-scene', type: 'photo', visual: 'interior', title: 'CRIME SCENE', subtitle: 'Loft 4B',
    body: 'Primary scene. Victim found beside the west desk; no obvious sign of forced entry.',
    position: [-0.56, 0.82, 0.54], size: [2.84, 2.34], rotation: -0.008, color: '#e4ddd0', pinColor: 'crimson',
    metadata: meta(78, ['crime scene', 'loft', 'interior', 'evidence'], { date: 'Oct 12, 2023', location: 'Blackwood Lofts · 4B', source: 'Scene Photography', notes: 'Entry log confirms the building key was used at 9:47 PM.' }),
  },
  {
    id: 'witness-statement', type: 'document', visual: 'document', title: 'WITNESS STATEMENT', subtitle: 'N. Carter · signed',
    body: '“I heard a loud thud around 10 PM. Thought it was furniture.”',
    position: [2.48, 1.2, 0.51], size: [1.9, 1.82], rotation: -0.02, color: '#cfc2a5', pinColor: 'ivory',
    metadata: meta(76, ['witness', 'statement'], { date: 'Oct 12, 2023 · 10:00 PM', location: 'Loft 4A', source: 'Nadia Carter' }),
  },
  {
    id: 'last-seen', type: 'note', title: 'LAST SEEN', subtitle: 'Oct 11 · 9:47 PM',
    body: 'Last seen\nOct 11\n9:47 PM', position: [5.5, 1.3, 0.53], size: [1.18, 1.1], rotation: 0.04,
    color: '#c8a656', pinColor: 'gold', metadata: meta(91, ['timeline', 'last seen'], { date: 'Oct 11, 2023 · 9:47 PM' }),
  },
  {
    id: 'evidence-bag', type: 'document', visual: 'document', title: 'EVIDENCE BAG', subtitle: 'Bag no. 14-8397',
    body: 'Collected: black synthetic fiber\nLocation: north window latch\nOfficer: Det. R. Parker',
    position: [-5.4, -1.12, 0.49], size: [2.18, 1.8], rotation: -0.025, color: '#c8c0ad', pinColor: 'black',
    metadata: meta(94, ['evidence', 'chain of custody'], { date: 'Oct 12, 2023', location: 'North window latch', source: 'Evidence Control' }),
  },
  {
    id: 'black-fiber', type: 'photo', visual: 'fiber', title: 'BLACK FIBER', subtitle: '14-8397',
    body: 'Synthetic blend not present in the victim’s clothing or the loft furnishings.',
    position: [-3.0, -0.98, 0.53], size: [1.55, 1.5], rotation: 0.045, color: '#d8d0c0', pinColor: 'crimson',
    metadata: meta(63, ['fiber', 'forensics'], { date: 'Oct 12, 2023', location: 'North window', source: 'Materials Lab' }),
  },
  {
    id: 'loft-key', type: 'photo', visual: 'key', title: '4B KEY', subtitle: 'Recovered item',
    body: 'Unregistered duplicate key recovered from a storm drain behind the loft.',
    position: [1.55, -0.82, 0.56], size: [1.28, 1.5], rotation: -0.04, color: '#a88c5b', pinColor: 'gold',
    metadata: meta(88, ['key', 'access'], { date: 'Oct 13, 2023', location: 'East alley drain', source: 'Search Team 2' }),
  },
  {
    id: 'nadia-carter', type: 'suspect', visual: 'person', title: 'NADIA CARTER', subtitle: 'Witness',
    body: 'Neighbor in Loft 4A. Her timeline is consistent with hallway audio.',
    position: [4.48, -0.68, 0.52], size: [1.53, 1.95], rotation: 0.028, color: '#d5ccba', pinColor: 'blue',
    metadata: meta(82, ['person', 'witness', 'neighbor'], { date: 'Interviewed Oct 12', location: 'Blackwood Lofts · 4A', source: 'Major Crimes Unit' }),
  },
  {
    id: 'richard-blackwood', type: 'suspect', visual: 'person', title: 'RICHARD BLACKWOOD', subtitle: 'Deceased',
    body: 'Founder and CEO of Lowell Tech. Cause of death: blunt-force trauma.',
    position: [-4.55, -3.07, 0.51], size: [1.6, 1.98], rotation: -0.018, color: '#d6ccba', pinColor: 'crimson',
    metadata: meta(100, ['person', 'victim', 'deceased'], { date: 'DOB Mar 18, 1971', location: 'Blackwood Lofts · 4B', source: 'Medical Examiner' }),
  },
  {
    id: 'family-interview', type: 'note', title: 'INTERVIEW FAMILY', subtitle: 'Priority follow-up',
    body: 'Interview\nfamily', position: [-2.73, -3.05, 0.51], size: [1.28, 1.02], rotation: 0.035,
    color: '#d3b253', pinColor: 'gold', metadata: meta(42, ['task', 'family']),
  },
  {
    id: 'floor-plan', type: 'location', visual: 'blueprint', title: 'LOFT 4B FLOOR PLAN', subtitle: 'Access paths',
    body: 'Window, service stair, desk, and primary entry positions mapped by Scene Unit.',
    position: [-0.62, -2.96, 0.49], size: [2.34, 1.72], rotation: -0.03, color: '#c2b9a5', pinColor: 'black',
    metadata: meta(93, ['floor plan', 'layout'], { location: 'Blackwood Lofts · 4B', source: 'Building Records' }),
  },
  {
    id: 'broken-lock', type: 'note', title: 'BROKEN LOCK', subtitle: 'No forced entry',
    body: 'Broken lock\nNo signs of\nforced entry', position: [1.67, -3.02, 0.51], size: [1.54, 1.16], rotation: 0.02,
    color: '#cdb04f', pinColor: 'blue', metadata: meta(61, ['lock', 'contradiction']),
  },
  {
    id: 'dylan-mercer', type: 'suspect', visual: 'person', title: 'DYLAN MERCER', subtitle: 'Associate',
    body: 'Former security contractor with access to the duplicate-key inventory.',
    position: [3.38, -2.78, 0.52], size: [1.55, 1.98], rotation: 0.018, color: '#d4c9b5', pinColor: 'crimson',
    metadata: meta(66, ['person', 'associate', 'security'], { date: 'Interviewed Oct 14', source: 'Major Crimes Unit' }),
  },
  {
    id: 'financial-review', type: 'clipping', title: 'FINANCIAL REVIEW', subtitle: 'LOWELL TECH STOCK PLUMMETS',
    body: 'Shares fell after an internal audit revealed unexplained transfers totaling $2.4 million.',
    position: [5.62, -2.72, 0.5], size: [2.05, 1.68], rotation: -0.015, color: '#cbc0a7', pinColor: 'black',
    metadata: meta(74, ['financial', 'company', 'motive'], { date: 'Oct 10, 2023', source: 'City Ledger' }),
  },
]

const link = (id: string, from: string, to: string, label: string, confidence: number): EvidenceConnection => ({
  id, from, to, label, confidence, type: 'custom', color: confidence > 80 ? '#a41f2e' : confidence > 60 ? '#8f2631' : '#70262d', createdAt: '2023-10-14T09:00:00Z',
})

export const initialConnections: EvidenceConnection[] = [
  link('c01', 'crime-scene', 'richard-blackwood', 'primary scene', 100),
  link('c02', 'crime-scene', 'loft-key', 'access to 4B', 88),
  link('c03', 'crime-scene', 'black-fiber', 'trace recovery', 91),
  link('c04', 'crime-scene', 'floor-plan', 'scene layout', 96),
  link('c05', 'crime-scene', 'witness-statement', 'audible event', 76),
  link('c06', 'crime-scene', 'loft-exterior', 'alternate entry', 84),
  link('c07', 'crime-scene', 'vehicle', 'arrival window', 78),
  link('c08', 'crime-scene', 'fingerprints', 'stair rail', 68),
  link('c09', 'crime-scene', 'downtown-map', 'location anchor', 87),
  link('c10', 'crime-scene', 'nadia-carter', 'adjacent witness', 82),
  link('c11', 'crime-scene', 'marcus-lowell', 'business partner', 72),
  link('c12', 'crime-scene', 'dylan-mercer', 'key inventory', 66),
  link('c13', 'black-fiber', 'evidence-bag', 'item 14-8397', 97),
  link('c14', 'loft-key', 'dylan-mercer', 'duplicate access', 74),
  link('c15', 'witness-statement', 'nadia-carter', 'statement author', 96),
  link('c16', 'vehicle', 'downtown-map', 'camera route', 81),
  link('c17', 'vehicle', 'last-seen', 'seven-minute gap', 79),
  link('c18', 'marcus-lowell', 'financial-review', 'stock exposure', 77),
  link('c19', 'marcus-lowell', 'motive-note', 'possible motive', 52),
  link('c20', 'richard-blackwood', 'family-interview', 'next of kin', 65),
  link('c21', 'richard-blackwood', 'financial-review', 'company audit', 71),
  link('c22', 'floor-plan', 'broken-lock', 'entry contradiction', 61),
  link('c23', 'fingerprints', 'dylan-mercer', 'partial match', 58),
  link('c24', 'newspaper', 'richard-blackwood', 'public report', 54),
]
