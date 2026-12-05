# 🎀 Regalo de cumpleaños para Vaal

Sitio web mobile-first (Vite + React + HashRouter + Framer Motion) con 2 experiencias:

| Ruta | Experiencia |
|------|-------------|
| `/` | Portada con 2 puertas |
| `/mundo` | Mi mundo: un solo recorrido tipo mapa del tesoro que alterna foto + texto y mezcla mar, mariquita, moños, leopardo y globos |
| `/cabina` | Cabina de fotos (entran, flashes y la cabina imprime tiras con TUS fotos) |

Antes de cada experiencia se muestra una secuencia de pantallas de carga (una vez por sesión, con botón "Saltar").
Si hoy es 6 de diciembre dice "¡Hoy es tu día, Vaal!"; en otra fecha, "¡Feliz cumpleaños, Vaal!".

## Correrlo en local

```bash
npm install
npm run dev        # http://localhost:5173 (y en tu red local, para probar en el celular)
npm run build      # build de producción en /dist
npm run preview    # servir el build
```


## Cambiar el contenido

**Todo** el texto sale de `src/content/config.js`: nombre, cumpleaños (`day`/`month`, sin año), mensajes de las
pantallas de carga por ruta, textos de cada sección, cartas, vales, lista de fotos y textos de la cabina.

## Poner tus fotos

Copia tus imágenes a `public/media/` con estos nombres (o cambia las rutas en `config.js`):

- `foto-1.jpg` … `foto-6.jpg`: las 6 paradas del recorrido de "Mi mundo" (`config.mundo.recorrido.items`, una foto por parada; al tocarlas se abren en grande).

- `cabina-1-1.jpg` … `cabina-1-4.jpg`, `cabina-2-1.jpg` … `cabina-2-4.jpg`, `cabina-3-1.jpg` … `cabina-3-4.jpg`: las 3 tiras de la cabina (4 fotos cada una). Cada "Otra tira" imprime la siguiente. Puedes agregar más tiras en `config.js` (`cabina.strips`) y elegir su marco.

Mientras no existan, se ven placeholders tipo "fondo de estudio" con luz suave, grano y un moño de satén. Recomendado: JPG, ~1200 px de lado largo,
formato vertical/cuadrado.

## Decoraciones realistas

"Mi mundo" usa decoraciones dibujadas en SVG con luz, texturas y volumen (`src/theme/decor/real/`).
Cualquiera se puede **reemplazar por una imagen real**: copia un PNG (fondo transparente, ~600-1000 px)
a `public/media/decor/` con uno de estos nombres y se usará en lugar del dibujo:

| Archivo | Reemplaza a |
|---------|-------------|
| `mapa.png` | Mapa del tesoro (pergamino quemado con sello de cera) — `MapaReal` |
| `brujula.png` | Brújula de latón — `BrujulaReal` |
| `mariquita.png` | Mariquita — `MariquitaReal` |
| `mono.png` | Moño de satén (todos los moños, también el del placeholder de fotos) — `MonioSatinReal` |
| `leopardo.png` | Retazo de tela leopardo — `TelaLeopardo` |
| `sombrero.png` | Sombrero de paja — `SombreroPaja` |
| `globos.png` | Ramo de globos — `GlobosReales` |
| `confeti.png` | Capa de confeti (se muestra a pantalla completa sobre el hero y el cierre) — `ConfetiReal` |
| `olas.png` | Franja de mar al final del recorrido (se recorta tipo *cover*, ideal horizontal ~1600×300) — `OlasReales` |

Solo se intenta cargar el PNG si el archivo existe (Vite genera la lista al arrancar/compilar, sin errores 404);
si falla al cargar, vuelve al SVG. En `npm run dev` se detecta al momento; para producción vuelve a correr `npm run build`.
Qué decoración acompaña a cada parada se elige con `decor` en `config.mundo.recorrido.items`
(`mapa | mariquita | mono | leopardo | sombrero | globos`).

## Desplegar (estático, sin backend)

El sitio usa `HashRouter` y rutas relativas, así que funciona en cualquier hosting estático.

- **Vercel**: importa el repo (o `npx vercel`). Ya existe `vercel.json`.
- **Netlify**: importa el repo (o arrastra la carpeta `dist`). Ya existe `netlify.toml`.
- **GitHub Pages**: sube el repo a GitHub y activa *Settings → Pages → Source: GitHub Actions*. El workflow
  `.github/workflows/deploy.yml` publica en cada push a `main`.

## Generar los QR

```bash
SITE_URL=https://tu-sitio.vercel.app npm run qr
```

Crea 3 PNG en `/qr`: `qr-general.png` (`/`), `qr-mundo.png`, y `qr-cabina.png`.
Si publicas en GitHub Pages, incluye el subdirectorio: `SITE_URL=https://usuario.github.io/vaal-regalo`.

## Estructura

```
src/content/config.js      ← TODO el contenido editable
src/theme/decor/           ← componentes decorativos (SVG/CSS)
src/theme/decor/real/      ← decoraciones realistas (reemplazables por PNG en public/media/decor)
src/theme/tokens.css       ← paleta y tipografías
src/components/            ← Intro (pantallas de carga), Img, Reveal
src/pages/                 ← Home, Mundo, Cabina
src/lib/strip.js           ← composición de la tira de fotos en <canvas>
scripts/qr.mjs             ← generador de QR
```
