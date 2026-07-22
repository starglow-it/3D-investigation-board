import { CanvasTexture, SRGBColorSpace } from 'three'
import type { EvidenceNode } from '../types'

const ink = '#252522'
const mutedInk = '#5e5b54'

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
  const paragraphs = text.split('\n')
  let lineIndex = 0
  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ')
    let line = ''
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y + lineIndex * lineHeight)
        line = word
        lineIndex += 1
        if (lineIndex >= maxLines) return
      } else {
        line = test
      }
    }
    if (lineIndex < maxLines) {
      ctx.fillText(line, x, y + lineIndex * lineHeight)
      lineIndex += 1
    }
  }
}

function addPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, dark = false) {
  const image = ctx.getImageData(0, 0, width, height)
  const pixels = image.data
  for (let index = 0; index < pixels.length; index += 4) {
    const noise = (Math.random() - 0.5) * (dark ? 8 : 14)
    pixels[index] += noise
    pixels[index + 1] += noise
    pixels[index + 2] += noise
  }
  ctx.putImageData(image, 0, 0)
}

function drawTags(ctx: CanvasRenderingContext2D, node: EvidenceNode, y: number) {
  let x = 48
  ctx.font = '600 18px Inter, sans-serif'
  for (const tag of node.metadata.tags.slice(0, 3)) {
    const width = ctx.measureText(tag).width + 30
    ctx.fillStyle = node.type === 'fingerprint' ? '#d4b886' : '#292a27'
    roundedRect(ctx, x, y, width, 34, 17)
    ctx.fill()
    ctx.fillStyle = node.type === 'fingerprint' ? '#1b1d1c' : '#f2eee4'
    ctx.fillText(tag, x + 15, y + 23)
    x += width + 10
  }
}

function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height)
  gradient.addColorStop(0, '#9e9c94')
  gradient.addColorStop(0.55, '#444844')
  gradient.addColorStop(1, '#1d2220')
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)

  ctx.save()
  ctx.globalAlpha = 0.92
  ctx.fillStyle = '#171a18'
  ctx.beginPath()
  ctx.ellipse(x + width * 0.53, y + height * 0.34, width * 0.16, height * 0.18, -0.05, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x + width * 0.22, y + height)
  ctx.quadraticCurveTo(x + width * 0.26, y + height * 0.56, x + width * 0.52, y + height * 0.54)
  ctx.quadraticCurveTo(x + width * 0.82, y + height * 0.58, x + width * 0.88, y + height)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = 'rgba(235,230,214,.4)'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 10, y + 10, width - 20, height - 20)
}

function drawObjectPhoto(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const gradient = ctx.createRadialGradient(x + width * 0.5, y + height * 0.48, 8, x + width * 0.5, y + height * 0.5, width * 0.7)
  gradient.addColorStop(0, '#8d8b82')
  gradient.addColorStop(0.48, '#4f534f')
  gradient.addColorStop(1, '#1c211f')
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)
  ctx.save()
  ctx.translate(x + width * 0.52, y + height * 0.48)
  ctx.rotate(-0.16)
  ctx.shadowColor = 'rgba(0,0,0,.65)'
  ctx.shadowBlur = 25
  ctx.strokeStyle = '#c4c0b1'
  ctx.lineWidth = 18
  ctx.beginPath()
  ctx.arc(0, 0, width * 0.16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#817c70'
  ctx.beginPath()
  ctx.moveTo(-width * 0.13, -height * 0.08)
  ctx.lineTo(width * 0.11, height * 0.11)
  ctx.stroke()
  ctx.restore()
}

function photoBackdrop(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const gradient = ctx.createLinearGradient(x, y, x, y + height)
  gradient.addColorStop(0, '#4b4a43')
  gradient.addColorStop(0.56, '#262927')
  gradient.addColorStop(1, '#111413')
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = 'rgba(222,182,111,.16)'
  ctx.beginPath()
  ctx.ellipse(x + width * 0.22, y + height * 0.18, width * 0.22, height * 0.28, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawVehicle(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  photoBackdrop(ctx, x, y, width, height)
  ctx.fillStyle = '#0c1112'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.14, y + height * 0.67)
  ctx.lineTo(x + width * 0.25, y + height * 0.48)
  ctx.lineTo(x + width * 0.68, y + height * 0.43)
  ctx.lineTo(x + width * 0.86, y + height * 0.65)
  ctx.lineTo(x + width * 0.82, y + height * 0.78)
  ctx.lineTo(x + width * 0.18, y + height * 0.8)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#a8b0a9'
  ctx.beginPath(); ctx.arc(x + width * 0.28, y + height * 0.79, height * 0.09, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x + width * 0.72, y + height * 0.77, height * 0.09, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#f3d19a'
  ctx.shadowColor = '#ffdca7'; ctx.shadowBlur = 18
  ctx.fillRect(x + width * 0.12, y + height * 0.64, width * 0.07, height * 0.05)
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(215,221,213,.42)'; ctx.lineWidth = 3
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath(); ctx.moveTo(x, y + height * (0.82 + index * 0.04)); ctx.lineTo(x + width, y + height * (0.77 + index * 0.04)); ctx.stroke()
  }
}

function drawBuilding(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  photoBackdrop(ctx, x, y, width, height)
  ctx.fillStyle = '#181c1b'; ctx.fillRect(x + width * 0.14, y + height * 0.12, width * 0.72, height * 0.88)
  ctx.fillStyle = '#4a4941'
  for (let row = 0; row < 3; row += 1) for (let column = 0; column < 4; column += 1) {
    ctx.fillRect(x + width * (0.2 + column * 0.15), y + height * (0.2 + row * 0.22), width * 0.085, height * 0.115)
  }
  ctx.strokeStyle = '#888275'; ctx.lineWidth = 6
  ctx.beginPath(); ctx.moveTo(x + width * 0.74, y + height * 0.08); ctx.lineTo(x + width * 0.74, y + height); ctx.stroke()
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath(); ctx.moveTo(x + width * 0.62, y + height * (0.22 + row * .18)); ctx.lineTo(x + width * .78, y + height * (0.3 + row * .18)); ctx.stroke()
  }
}

function drawInterior(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  photoBackdrop(ctx, x, y, width, height)
  ctx.fillStyle = '#20211e'
  ctx.beginPath(); ctx.moveTo(x, y + height * .2); ctx.lineTo(x + width * .5, y + height * .38); ctx.lineTo(x + width, y + height * .2); ctx.lineTo(x + width, y + height); ctx.lineTo(x, y + height); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#090b0b'; ctx.fillRect(x + width * .34, y + height * .2, width * .33, height * .52)
  ctx.fillStyle = '#8b6a3b'; ctx.shadowColor = '#cf9b51'; ctx.shadowBlur = 25
  ctx.fillRect(x + width * .39, y + height * .26, width * .1, height * .16)
  ctx.fillRect(x + width * .54, y + height * .3, width * .08, height * .12)
  ctx.shadowBlur = 0
  ctx.fillStyle = '#111412'; ctx.fillRect(x + width * .18, y + height * .65, width * .64, height * .14)
  ctx.strokeStyle = '#54544c'; ctx.lineWidth = 5
  ctx.beginPath(); ctx.moveTo(x + width * .28, y + height * .79); ctx.lineTo(x + width * .22, y + height); ctx.moveTo(x + width * .72, y + height * .79); ctx.lineTo(x + width * .79, y + height); ctx.stroke()
}

function drawFiber(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const gradient = ctx.createRadialGradient(x + width / 2, y + height / 2, 5, x + width / 2, y + height / 2, width * .6)
  gradient.addColorStop(0, '#74766f'); gradient.addColorStop(1, '#222624')
  ctx.fillStyle = gradient; ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = '#111513'; ctx.lineCap = 'round'
  for (let index = 0; index < 42; index += 1) {
    ctx.lineWidth = 2 + Math.random() * 5
    ctx.beginPath(); ctx.moveTo(x + width * (.22 + Math.random() * .2), y + height * (.28 + Math.random() * .42));
    ctx.bezierCurveTo(x + width * .42, y + Math.random() * height, x + width * .61, y + Math.random() * height, x + width * (.62 + Math.random() * .18), y + height * (.3 + Math.random() * .42)); ctx.stroke()
  }
}

function drawKey(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  photoBackdrop(ctx, x, y, width, height)
  ctx.save(); ctx.translate(x + width * .52, y + height * .45); ctx.rotate(-.16)
  ctx.fillStyle = '#9d7445'; ctx.strokeStyle = '#d0a56b'; ctx.lineWidth = 6
  ctx.beginPath(); ctx.roundRect(-width * .2, -height * .26, width * .4, height * .48, 18); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#221c16'; ctx.font = `700 ${Math.round(height * .22)}px Georgia`; ctx.textAlign = 'center'; ctx.fillText('4B', 0, height * .04)
  ctx.strokeStyle = '#8b8172'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, height * .23); ctx.lineTo(0, height * .44); ctx.lineTo(width * .13, height * .44); ctx.stroke()
  ctx.restore()
}

function drawBlueprint(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = '#c9c0ad'; ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = 'rgba(62,59,52,.65)'; ctx.lineWidth = 4
  ctx.strokeRect(x + width * .08, y + height * .1, width * .84, height * .78)
  ctx.beginPath(); ctx.moveTo(x + width * .42, y + height * .1); ctx.lineTo(x + width * .42, y + height * .88); ctx.moveTo(x + width * .08, y + height * .53); ctx.lineTo(x + width * .92, y + height * .53); ctx.stroke()
  ctx.lineWidth = 2
  for (let index = 0; index < 6; index += 1) {
    ctx.strokeRect(x + width * (.13 + index * .12), y + height * .18, width * .07, height * .12)
  }
  ctx.fillStyle = '#8f2830'; ctx.beginPath(); ctx.arc(x + width * .68, y + height * .67, 13, 0, Math.PI * 2); ctx.fill()
}

function drawMap(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = '#aeb7a6'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = 'rgba(50,67,58,.25)'
  ctx.lineWidth = 2
  for (let column = 0; column < 9; column += 1) {
    const xPos = x + (column / 8) * width
    ctx.beginPath()
    ctx.moveTo(xPos, y)
    ctx.lineTo(xPos - 30, y + height)
    ctx.stroke()
  }
  for (let row = 0; row < 7; row += 1) {
    const yPos = y + (row / 6) * height
    ctx.beginPath()
    ctx.moveTo(x, yPos)
    ctx.lineTo(x + width, yPos + 18)
    ctx.stroke()
  }
  ctx.strokeStyle = '#782b31'
  ctx.lineWidth = 9
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.12, y + height * 0.76)
  ctx.bezierCurveTo(x + width * 0.32, y + height * 0.4, x + width * 0.58, y + height * 0.72, x + width * 0.84, y + height * 0.2)
  ctx.stroke()
  for (const point of [[0.12, 0.76], [0.84, 0.2]]) {
    ctx.fillStyle = '#772832'
    ctx.beginPath()
    ctx.arc(x + width * point[0], y + height * point[1], 14, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawFingerprint(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = '#1e2220'
  ctx.fillRect(x, y, width, height)
  ctx.save()
  ctx.translate(x + width / 2, y + height / 2)
  ctx.strokeStyle = 'rgba(216,202,168,.8)'
  ctx.lineWidth = 4
  for (let index = 0; index < 16; index += 1) {
    ctx.beginPath()
    const rx = 30 + index * 12
    const ry = 42 + index * 14
    ctx.ellipse(0, 14, rx, ry, -0.12, Math.PI * 0.12, Math.PI * 1.9)
    ctx.stroke()
  }
  ctx.restore()
}

function drawBase(ctx: CanvasRenderingContext2D, node: EvidenceNode, width: number, height: number) {
  const dark = node.type === 'fingerprint'
  ctx.fillStyle = node.color
  ctx.fillRect(0, 0, width, height)
  addPaperGrain(ctx, width, height, dark)

  if (node.type === 'suspect') {
    drawPerson(ctx, 48, 54, width - 96, Math.round(height * 0.52))
  } else if (node.type === 'photo') {
    ctx.fillStyle = '#f0ede4'
    ctx.fillRect(42, 42, width - 84, Math.round(height * 0.6))
    const photoArgs = [ctx, 60, 60, width - 120, Math.round(height * 0.6) - 36] as const
    if (node.visual === 'vehicle') drawVehicle(...photoArgs)
    else if (node.visual === 'building') drawBuilding(...photoArgs)
    else if (node.visual === 'interior') drawInterior(...photoArgs)
    else if (node.visual === 'fiber') drawFiber(...photoArgs)
    else if (node.visual === 'key') drawKey(...photoArgs)
    else drawObjectPhoto(...photoArgs)
  } else if (node.type === 'location') {
    if (node.visual === 'blueprint') drawBlueprint(ctx, 40, 44, width - 80, Math.round(height * 0.58))
    else drawMap(ctx, 40, 44, width - 80, Math.round(height * 0.58))
  } else if (node.type === 'fingerprint') {
    drawFingerprint(ctx, 40, 44, width - 80, Math.round(height * 0.6))
  } else if (node.type === 'clipping') {
    ctx.fillStyle = ink
    ctx.font = '700 23px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('THE BLACKWOOD CHRONICLE', width / 2, 58)
    ctx.fillRect(44, 72, width - 88, 2)
    ctx.font = '600 46px Georgia, serif'
    wrapText(ctx, node.subtitle, 52, 125, width - 104, 49, 2)
    ctx.textAlign = 'left'
    ctx.font = '400 21px Georgia, serif'
    wrapText(ctx, node.body ?? '', 52, 232, width - 104, 30, 4)
    drawTags(ctx, node, height - 66)
    return
  } else if (node.type === 'document') {
    ctx.strokeStyle = 'rgba(38,38,35,.32)'
    ctx.lineWidth = 2
    ctx.strokeRect(40, 42, width - 80, height - 84)
    ctx.fillStyle = '#922735'
    ctx.fillRect(40, 42, 14, height - 84)
    ctx.fillStyle = ink
    ctx.font = '700 33px DM Mono, monospace'
    ctx.fillText(node.title, 88, 112)
    ctx.fillStyle = mutedInk
    ctx.font = '500 20px DM Mono, monospace'
    ctx.fillText(node.subtitle.toUpperCase(), 88, 153)
    ctx.fillStyle = ink
    ctx.font = '400 24px DM Mono, monospace'
    wrapText(ctx, node.body ?? '', 88, 226, width - 148, 42, 7)
    drawTags(ctx, node, height - 86)
    return
  } else if (node.type === 'note') {
    ctx.strokeStyle = 'rgba(100,76,19,.18)'
    ctx.lineWidth = 2
    for (let y = 120; y < height - 40; y += 48) {
      ctx.beginPath()
      ctx.moveTo(36, y)
      ctx.lineTo(width - 36, y)
      ctx.stroke()
    }
    ctx.fillStyle = '#27251e'
    ctx.font = 'italic 600 42px Georgia, serif'
    ctx.fillText(node.title, 45, 90)
    ctx.font = 'italic 30px Georgia, serif'
    wrapText(ctx, node.body ?? '', 45, 158, width - 90, 46, 6)
    return
  }

  const textY = Math.round(height * 0.69)
  ctx.fillStyle = dark ? '#e3d8c0' : ink
  ctx.textAlign = 'left'
  ctx.font = '700 29px DM Mono, monospace'
  ctx.fillText(node.title, 48, textY)
  ctx.fillStyle = dark ? '#a99c82' : mutedInk
  ctx.font = '500 19px DM Mono, monospace'
  ctx.fillText(node.subtitle.toUpperCase(), 48, textY + 38)
  ctx.fillStyle = dark ? '#d0c5ae' : '#45433e'
  ctx.font = '400 21px Inter, sans-serif'
  wrapText(ctx, node.body ?? '', 48, textY + 83, width - 96, 30, 3)
  drawTags(ctx, node, height - 55)
}

export function createEvidenceTexture(node: EvidenceNode, onReady?: (texture: CanvasTexture) => void) {
  const ratio = node.size[0] / node.size[1]
  const height = 768
  const width = Math.max(640, Math.round(height * ratio))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  drawBase(ctx, node, width, height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true

  if (node.image) {
    const image = new Image()
    image.onload = () => {
      const padding = 58
      const photoHeight = Math.round(height * 0.55)
      const scale = Math.max((width - padding * 2) / image.width, photoHeight / image.height)
      const drawWidth = image.width * scale
      const drawHeight = image.height * scale
      ctx.save()
      ctx.beginPath()
      ctx.rect(padding, padding, width - padding * 2, photoHeight)
      ctx.clip()
      ctx.drawImage(image, (width - drawWidth) / 2, padding + (photoHeight - drawHeight) / 2, drawWidth, drawHeight)
      ctx.restore()
      texture.needsUpdate = true
      onReady?.(texture)
    }
    image.src = node.image
  }
  return texture
}
