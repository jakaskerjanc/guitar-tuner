/**
 * Generates a minimal ICO file (16x16, 1-bit BMP) as a dark square.
 * A proper favicon — just small enough to satisfy browsers.
 */
import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { promisify } from 'util'
import { deflate } from 'zlib'

const deflateAsync = promisify(deflate)
const __dir = dirname(fileURLToPath(import.meta.url))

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

async function makePng(size) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2

  const raw = Buffer.alloc(size * (1 + size * 3))
  for (let y = 0; y < size; y++) {
    const rowOff = y * (1 + size * 3)
    raw[rowOff] = 0
    for (let x = 0; x < size; x++) {
      const px = rowOff + 1 + x * 3
      raw[px] = 26; raw[px + 1] = 26; raw[px + 2] = 46
    }
  }

  const compressed = await deflateAsync(raw, { level: 9 })
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const png = Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))])

  // Wrap PNG in ICO container
  // ICO header: 6 bytes, directory entry: 16 bytes
  const ico = Buffer.alloc(6 + 16 + png.length)
  // ICO header
  ico.writeUInt16LE(0, 0)    // reserved
  ico.writeUInt16LE(1, 2)    // type: ICO
  ico.writeUInt16LE(1, 4)    // count: 1

  // Directory entry
  ico[6] = size              // width (0 = 256)
  ico[7] = size              // height
  ico[8] = 0                 // color count
  ico[9] = 0                 // reserved
  ico.writeUInt16LE(1, 10)   // planes
  ico.writeUInt16LE(32, 12)  // bit count
  ico.writeUInt32LE(png.length, 14)  // size of image data
  ico.writeUInt32LE(22, 18)  // offset to image data

  png.copy(ico, 22)
  return ico
}

const ico = await makePng(16)
writeFileSync(join(__dir, '..', 'public', 'favicon.ico'), ico)
console.log('Generated favicon.ico')
