import { stat } from 'node:fs/promises'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

// 페럴렉스 섹션(AcademyIntro) 3D 아이콘 PNG → WebP 변환.
// 표시 크기 150px이므로 2배(300px)로 리사이즈, 투명 배경(alpha) 유지.
const folder = new URL('../src/assets/', import.meta.url)
const names = ['notebook', 'targe', 'pencil', 'shield', 'rocket']

let before = 0
let after = 0
for (const base of names) {
  const source = new URL(`${base}.png`, folder)
  const target = new URL(`${base}.webp`, folder)
  const result = await sharp(fileURLToPath(source))
    .resize({ width: 300, withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(fileURLToPath(target))
  const src = (await stat(source)).size
  before += src
  after += result.size
  console.log(`${base}: ${src} -> ${result.size} bytes`)
}
console.log(JSON.stringify({ sourceBytes: before, optimizedBytes: after, reductionPercent: Math.round((1 - after / before) * 100) }))
