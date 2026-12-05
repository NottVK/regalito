import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { readdirSync } from 'node:fs'

// Lista (en tiempo de build/dev) las imágenes opcionales de public/media/decor/*.png.
// Así las decoraciones solo intentan cargar un PNG real cuando existe, sin 404 en consola.
function decorManifest() {
  const dir = fileURLToPath(new URL('./public/media/decor', import.meta.url))
  const id = 'virtual:decor-manifest'
  const rid = '\0' + id
  const list = () => {
    try { return readdirSync(dir).filter((f) => /\.png$/i.test(f)).map((f) => f.replace(/\.png$/i, '')) } catch { return [] }
  }
  return {
    name: 'decor-manifest',
    resolveId: (i) => (i === id ? rid : null),
    load: (i) => (i === rid ? `export default ${JSON.stringify(list())}` : null),
    configureServer(server) {
      const refresh = (file) => {
        if (!file.startsWith(dir)) return
        const mod = server.moduleGraph.getModuleById(rid)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add(dir)
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), decorManifest()],
  base: './',
  resolve: { alias: { src: fileURLToPath(new URL('./src', import.meta.url)) } },
})
