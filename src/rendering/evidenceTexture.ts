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
    drawObjectPhoto(ctx, 60, 60, width - 120, Math.round(height * 0.6) - 36)
  } else if (node.type === 'location') {
    drawMap(ctx, 40, 44, width - 80, Math.round(height * 0.58))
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

