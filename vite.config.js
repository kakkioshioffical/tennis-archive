import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

function releaseDownloadPlugin() {
  const files = {
    '/download/tennis-archive-mp-weixin.zip': '/home/antigravity/releases/tennis-archive-mp-weixin.zip',
    '/download/tennis-life-full-project.zip': '/home/antigravity/releases/tennis-life-full-project.zip'
  }
  return {
    name: 'release-download-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0]
        const target = files[cleanUrl]
        if (target && fs.existsSync(target)) {
          const filename = path.basename(target)
          const stat = fs.statSync(target)
          res.setHeader('Content-Type', 'application/zip')
          res.setHeader('Content-Length', stat.size)
          res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
          fs.createReadStream(target).pipe(res)
          return
        }
        next()
      })
    }
  }
}

export default defineConfig({
  plugins: [releaseDownloadPlugin(), uni()],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
