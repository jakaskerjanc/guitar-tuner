/**
 * Pure Node.js PWA icon generator — no external dependencies.
 * Produces solid-color PNG icons with a simple needle graphic.
 * Run: node scripts/generate-icons.mjs
 */
import { createDeflate } from 'zlib'
import { writeFileSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { promisify } from 'util'
import { deflate } from 'zlib'

const deflateAsync = promisify(deflate)

const __dir = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dir, '..', 'public', 'icons')
mkdirSync(outDir, { recursive: true })

function crc32(buf) {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[i] = c
  }
  let crc = 0xffffffff
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcInput = Buffer.concat([typeBytes, data])
  const crcVal = Buffer.alloc(4)
  crcVal.writeUInt32BE(crc32(crcInput))
  return Buffer.concat([len, typeBytes, data, crcVal])
}

async function makePng(size, r, g, b) {
  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)   // width
  ihdr.writeUInt32BE(size, 4)   // height
  ihdr[8] = 8                   // bit depth
  ihdr[9] = 2                   // color type: RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  // Raw scanlines: filter byte + RGB * width, per row
  const raw = Buffer.alloc(size * (1 + size * 3))
  for (let y = 0; y < size; y++) {
    const rowOff = y * (1 + size * 3)
    raw[rowOff] = 0 // filter: None
    for (let x = 0; x < size; x++) {
      const px = rowOff + 1 + x * 3

      // Simple graphic: indigo circle on dark background
      const cx = size / 2, cy = size / 2
      const radius = size * 0.4
      const needleW = size * 0.04
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2)

      // Background color
      let pr = 26, pg = 26, pb = 46  // #1a1a2e

      // Arc (indigo)
      const arcR = radius
      const arcThick = size * 0.08
      const angle = Math.atan2(y - cy, x - cx)
      const inArc = Math.abs(dist - arcR) < arcThick / 2
        && angle > Math.PI * 0.6 && angle < Math.PI * 1.4  // bottom arc
      // Flip: we want top arc
      const inTopArc = Math.abs(dist - arcR) < arcThick / 2
        && !(angle > Math.PI * 0.6 && angle < Math.PI * 1.4)

      if (inTopArc) { pr = 99; pg = 102; pb = 241 }  // #6366f1

      // Needle (green, vertical center column going up)
      const inNeedle = Math.abs(x - cx) < needleW && y < cy && y > cy - arcR * 0.9
      if (inNeedle) { pr = 34; pg = 197; pb = 94 }  // #22c55e

      // Center dot (indigo)
      const inDot = dist < size * 0.06
      if (inDot) { pr = 99; pg = 102; pb = 241 }

      raw[px] = pr; raw[px + 1] = pg; raw[px + 2] = pb
    }
  }

  const compressed = await deflateAsync(raw, { level: 9 })

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const sizes = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-maskable-512.png', size: 512 },
]

for (const { name, size } of sizes) {
  const png = await makePng(size)
  writeFileSync(join(outDir, name), png)
  console.log(`Generated ${name} (${size}x${size})`)
}

console.log('Done.')
