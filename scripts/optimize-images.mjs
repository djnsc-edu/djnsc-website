import { readdir, stat } from 'node:fs/promises'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

const folder = new URL('../src/assets/', import.meta.url)
let before = 0
let after = 0
for (const name of await readdir(folder)) {
  if (!/^(hero_slide\d(_m)?|about-(hero|cta)-3d)\.png$/.test(name)) continue
  const source = new URL(name, folder)
  const target = new URL(name.replace('.png', '.webp'), folder)
  const result = await sharp(fileURLToPath(source)).resize({ width: name.includes('_m') ? 900 : 1920, withoutEnlargement: true }).webp({ quality: 82 }).toFile(fileURLToPath(target))
  before += (await stat(source)).size
  after += result.size
}
console.log(JSON.stringify({ sourceBytes: before, optimizedBytes: after, reductionPercent: Math.round((1 - after / before) * 100) }))
