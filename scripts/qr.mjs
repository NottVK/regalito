// Genera 3 QR en /qr: general (/), /mundo y /cabina.
// Uso:  SITE_URL=https://tu-sitio.vercel.app npm run qr
import QRCode from 'qrcode'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const base = (process.env.SITE_URL || '').trim().replace(/\/+$/, '')

if (!/^https?:\/\//.test(base)) {
  console.error('Falta SITE_URL. Ejemplo:\n  SITE_URL=https://tu-sitio.vercel.app npm run qr')
  process.exit(1)
}

// El sitio usa HashRouter, por eso las rutas van después de "#".
const targets = [
  { file: 'qr-general.png', url: `${base}/#/` },
  { file: 'qr-mundo.png', url: `${base}/#/mundo` },
  { file: 'qr-cabina.png', url: `${base}/#/cabina` },
]

await mkdir(path.join(root, 'qr'), { recursive: true })
for (const t of targets) {
  await QRCode.toFile(path.join(root, 'qr', t.file), t.url, {
    width: 1024, margin: 2, errorCorrectionLevel: 'M',
    color: { dark: '#1a1a1a', light: '#ffffff' },
  })
  console.log(`✔ qr/${t.file}  →  ${t.url}`)
}
