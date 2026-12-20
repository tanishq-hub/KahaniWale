import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const IMAGE_MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}

function serveImagesDirPlugin() {
  const imagesRoot = path.resolve(process.cwd(), 'Images')

  return {
    name: 'kw-serve-images-dir',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next()
        }

        const [rawPath, query = ''] = req.url.split('?')
        if (query.includes('import') || !rawPath.startsWith('/Images/')) {
          return next()
        }

        let decodedPath
        try {
          decodedPath = decodeURIComponent(rawPath)
        } catch {
          return next()
        }

        const relPath = decodedPath.slice('/Images/'.length)
        const targetPath = path.resolve(imagesRoot, relPath)
        if (!targetPath.startsWith(imagesRoot + path.sep)) {
          return next()
        }

        const ext = path.extname(targetPath).toLowerCase()
        const mimeType = IMAGE_MIME_TYPES[ext]
        if (!mimeType || !fs.existsSync(targetPath)) {
          return next()
        }

        const stat = fs.statSync(targetPath)
        if (!stat.isFile()) {
          return next()
        }

        res.statusCode = 200
        res.setHeader('Content-Type', mimeType)
        res.setHeader('Content-Length', stat.size)
        if (req.method === 'HEAD') {
          return res.end()
        }
        fs.createReadStream(targetPath).pipe(res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serveImagesDirPlugin()],
})
