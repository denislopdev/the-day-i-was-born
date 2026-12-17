import { copyFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const indexHtml = path.join(dist, 'index.html')
const notFound = path.join(dist, '404.html')

try {
  await access(indexHtml)
  await copyFile(indexHtml, notFound)
  console.log('Copied dist/index.html → dist/404.html for GitHub Pages SPA routing')
} catch (err) {
  console.error('postbuild copy-404 failed:', err)
  process.exit(1)
}
