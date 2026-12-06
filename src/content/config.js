// ============================================================
//  TODO el contenido personalizable del sitio vive aquí.
//  Edita textos, fotos y mensajes sin tocar el resto del código.
//  Las fotos se ponen en /public/media (ver README).
// ============================================================

const photo = (n, caption) => ({
  src: `media/foto-${n}.jpg`, // reemplaza public/media/foto-N.jpg
  alt: caption,
  caption,
})

export const config = {
  name: 'Vaal',
  // Solo día y mes. El año no se usa ni se muestra.
  birthday: { day: 6, month: 12 },

  // ---------- Música de fondo ----------
  // Suelta tu canción en public/media/music/ (mp3/m4a) y pon aquí su nombre. Suena en todo el sitio
  // MENOS en las rutas de silentRoutes (Detallito, donde está el video con su propio sonido).
  // Si el archivo no existe, no aparece el botón ni suena nada. volume va de 0 a 1.
  music: {
    src: 'media/music/fondo.m4a',
    volume: 0.15,
    silentRoutes: ['/detallito'],
    muteLabel: 'Silenciar música',
    unmuteLabel: 'Activar música',
  },

  // ---------- Pantallas de carga (antes de cada experiencia) ----------
  intro: {
    skipLabel: 'Saltar',
    enterLabel: 'Entrar',
    // Mensaje final: si hoy es el cumpleaños se usa "today", si no "other".
    finalToday: '¡Hoy es tu día, Vaal!',
    finalOther: '¡Feliz cumpleaños, Vaal!',
    finalSub: 'Toca para entrar a tu sorpresa',
    // Variantes por ruta: cargando (pantalla 1) + mensajes progresivos (~2 s c/u)
    variants: {
      home: {
        loading: 'Cargando sorpresa...',
        steps: ['Preparando algo especial...', 'Hoy es un día muy importante...', 'Alguien increíble cumple años...'],
      },
      mundo: {
        loading: 'Izando las velas...',
        steps: ['Trazando el rumbo en el mapa del tesoro...', 'Una aventura está por comenzar...', 'La capitana de este mundo cumple años...'],
      },
      cabina: {
        loading: 'Calentando los flashes...',
        steps: ['Corriendo la cortina...', 'Preparando la mejor pose...', 'Alguien muy fotogénica cumple años...'],
      },
      detallito: {
        loading: 'Envolviendo tu detallito...',
        steps: ['Atando el moño con cuidado...', 'Encendiendo la pantallita...', 'Esto es solo para tus ojos...'],
      },
    },
  },

  // ---------- Portada (/) ----------
  // El nombre grande del título sale de `name` (arriba); `titleLead` va antes en letra manuscrita.
  // Cada puerta: to (ruta), scene (ilustración: 'mundo' | 'cabina' | 'detallito'), seal (letra del sello de cera),
  // tag (nota manuscrita), title, text, cta (botón) y label (texto para lectores de pantalla).
  home: {
    kicker: '¡Feliz cumpleaños!',
    titleLead: 'Para',
    title: 'Para Vaal',
    subtitle: 'Hay tres puertas mágicas esperándote. Elige una para empezar tu sorpresa.',
    doorsLabel: 'Elige una puerta',
    doors: [
      {
        to: '/mundo', scene: 'mundo', seal: '1', tag: 'aventura',
        title: 'Mi mundo', text: 'Un mapa del tesoro con todo lo que te encanta',
        cta: 'Zarpar', label: 'Puerta 1, Mi mundo: un mapa del tesoro con todo lo que te encanta',
      },
      {
        to: '/cabina', scene: 'cabina', seal: '2', tag: 'recuerdos',
        title: 'Cabina de fotos', text: 'Posa, sonríe y llévate tu tira de fotos',
        cta: 'Posar', label: 'Puerta 2, Cabina de fotos: posa, sonríe y llévate tu tira de fotos',
      },
      {
        to: '/detallito', scene: 'detallito', seal: '3', tag: 'solo una vez',
        title: 'Detallito', text: 'Un video hecho para ti que solo podrás ver una vez',
        cta: 'Abrir', label: 'Puerta 3, Detallito: un video hecho para ti que solo podrás ver una vez',
      },
    ],
    footer: 'Hecho con mucho cariño, solo para ti',
  },

  // ---------- Experiencia 1: Mi mundo ----------
  mundo: {
    hero: {
      kicker: '¡Feliz cumpleaños!',
      phrase: 'Ojalá este año te regale todo eso que tu corazón lleva tiempo soñando. Que encuentres magia en los pequeños detalles, motivos para sonreír incluso en los días difíciles y muchísimas razones para ser feliz.',
      scroll: 'Desliza para explorar',
    },
    // Recorrido: UNA sola ruta (tipo mapa del tesoro) que alterna foto + texto.
    // Cada parada: tag (nota a mano en la polaroid), title, text, note (apunte a mano),
    // photo (public/media/foto-N.jpg), alt (descripción de la foto) y decor, que elige
    // la decoración realista que la acompaña: mapa | mariquita | mono | leopardo | sombrero | globos.
    recorrido: {
      kicker: 'Tu mapa del tesoro',
      title: 'Un poquito de todo lo que amo de ti',
      subtitle: 'Cada detalle, cada sonrisa y cada pequeño momento cuentan una parte de lo maravillosa que eres.',
      items: [
        {
          tag: 'mar y aventura',
          title: 'Zarpar contigo',
          text: 'A esa chica tan alegre y hermosa, que con su forma de ser consigue alegrarme hasta los días más simples. No sabes lo feliz que me hace tenerte en mi vida, y lo mucho que sueño con seguir compartiendo momentos, aventuras y una vida entera a tu lado..',
          note: 'Mi lugar favorito siempre será donde estés tú.',
          photo: 'media/video-5.mp4', // video (fotos y videos/video-05.mp4)
          alt: 'Un recuerdo de aventura con Vaal',
          decor: 'mapa',
        },
        {
          tag: 'magia y suerte',
          title: 'Mi casualidad más bonita',
          text: 'Qué bonita suerte la mía de haberte encontrado. Tu alegría, tu sonrisa y esa forma tan tuya de ser hacen que mis días sean mucho más felices.',
          note: 'Mi pequeña suerte ✨',
          photo: 'media/foto-7.jpg', // fotos y videos/foto-07.jpeg
          alt: 'Un momento mágico de Vaal',
          decor: 'mariquita',
        },
        {
          tag: 'rosa y kawaii',
          title: 'Tu ternura, mi lugar favorito',
          text: 'Y esa ternura y dulzura que me has regalado, incluso en los pequeños detalles, se han convertido en algunas de mis cosas favoritas. Me encanta esa forma tan tuya de hacerme sentir querido, de sacarme sonrisas y de hacer que todo se sienta un poquito más bonito. No sabes lo feliz que me hace recibir tanto cariño de ti.',
          note: 'nivel de ternura: infinito',
          photo: 'media/foto-8.jpg', // fotos y videos/foto-08.jpeg
          alt: 'Vaal y su lado más tierno',
          decor: 'mono',
        },
        {
          tag: 'estilo leopardo',
          title: 'Una diva en toda regla',
          text: 'Y es que mírate, ¿cómo no voy a quedarme embobado contigo? Tienes una belleza que me encanta, un estilo que te hace destacar y esa manera tan tuya de verte hermosa hasta sin intentarlo. Me encanta lo elegante, coqueta y auténtica que eres. Aunque podría verte mil veces, siempre encontraría algo nuevo que admirar de ti.',
          note: 'Diva por naturaleza',
          photo: 'media/video-3.mp4', // fotos y videos/video-03.mp4
          alt: 'Vaal con todo su estilo',
          decor: 'leopardo',
        },
        {
          tag: 'libre como el mar',
          title: 'Una chica de grandes sueños',
          text: 'Me encanta esa forma que tienes de soñar, de imaginar todo lo que quieres conseguir y de seguir adelante siendo tú misma. Quiero verte cumplir cada uno de tus sueños, verte crecer, descubrir el mundo y alcanzar todo aquello que te propongas. Y ojalá la vida me permita estar a tu lado, acompañarte en cada aventura, celebrar tus logros y construir juntos muchísimos sueños más.',
          note: 'Mi compañera de mil aventuras',
          photo: 'media/foto-14.jpg', // fotos y videos/foto-14.jpeg
          alt: 'Vaal soñando en grande',
          decor: 'sombrero',
        },
        {
          tag: 'Un día tan bonito como tú',
          title: 'Tu día',
          text: 'Que sigas llenando de alegría cada lugar al que llegues, disfrutando de las pequeñas cosas y siendo esa chica tan especial que tanto me encanta. Que nunca pierdas esa esencia tan tuya.',
          note: 'y que vengan muchos más',
          photo: 'media/foto-3.jpg', // fotos y videos/foto-03.jpeg
          alt: 'Vaal celebrando',
          decor: 'globos',
        },
      ],
      final: { title: 'Y el tesoro…', text: '…siempre fuiste tú.' },
    },
    cierre: {
      title: 'Feliz cumpleaños, Vaal',
      message:
        'Gracias por llegar a mi vida y hacerla mucho más bonita con tu forma de ser. Deseo que todos tus sueños encuentren su camino y que nunca te falten razones para sonreír. Ojalá podamos seguir compartiendo aventuras, creciendo juntos y creando recuerdos que duren toda la vida. Te mereces todas las cosas bonitas del mundo.',
      signature: 'Con todo mi amor',
      toBooth: 'Ir a la cabina 📸',
    },
  },

  // ---------- Experiencia 2: Cabina de fotos ----------
  cabina: {
    title: 'Cabina de fotos',
    signText: 'Vaal’s photo booth',
    hint: 'Toca la cortina para entrar',
    enterLabel: 'Entrar a la cabina',
    buttonLabel: 'Empezar',
    countdownFrom: 3,
    shots: 4,
    shotDelayMs: 1100,
    stripText: 'Feliz cumpleaños Vaal',
    // Las tiras usan SOLO este grupo (public/media/cabina-pool-N.jpg: las fotos que no salen en /mundo).
    // Cada toma saca 4 fotos al azar de las que AÚN NO se han usado (nunca se repiten); si con eso
    // fuera a sobrar 1 sola foto, esa toma saca 3 para que la última tira tenga 2. Al acabarse las
    // fotos la cabina queda cerrada. cabina-pool-8.jpg queda fuera: es el mismo archivo que
    // cabina-pool-4.jpg (foto-05 y foto-11 originales son idénticas). Con 9 fotos: tiras de 4, 3 y 2.
    // Los marcos se van alternando en este orden. frame: leopardo | moños | puntos | olas | cumpleaños.
    pool: [1, 2, 3, 4, 5, 6, 7, 9, 10].map((n) => `media/cabina-pool-${n}.jpg`),
    stripFrames: ['moños', 'cumpleaños', 'leopardo', 'puntos', 'olas'],
    frames: [
      { id: 'leopardo', label: 'Leopardo' },
      { id: 'moños', label: 'Moños' },
      { id: 'puntos', label: 'Puntos' },
      { id: 'olas', label: 'Olas' },
      { id: 'cumpleaños', label: 'Cumpleaños' },
    ],
    printing: 'imprimiendo…',
    // Mensajes de estado bajo la cabina (también los lee el lector de pantalla).
    status: {
      entering: 'Entrando a la cabina…',
      countdown: '¡Prepárate!',
      shooting: '¡Sonríe!',
      exiting: '¡Listo! Ya salen…',
      printing: 'Imprimiendo tu tira…',
      done: '¡Tu tira está lista!',
    },
    // Bolso azul donde se guardan las tiras y cabina cerrada.
    bagLabel: 'Bolso con tus tiras guardadas',
    bagEmpty: 'Bolso vacío: aquí se guardarán tus tiras',
    saved: '¡Guardada en tu bolso!',
    lastStrip: '¡Última tira!',
    remaining: (n) => `Quedan ${n} fotos en la cabina`,
    closedSign: 'Cerrado',
    closedNote: '¡gracias por posar!',
    closedTitle: 'Ya tomaste todas las fotos ✦',
    closedText: 'Tus tiras están guardadas en el bolso azul.',
    viewAll: 'Ver mis tiras',
    viewStrip: 'Ver mi tira',
    stripCounter: 'Tira',
    download: 'Descargar tira',
    share: 'Compartir',
    again: 'Otra tira',
    shareText: 'Mi tira de fotos de cumpleaños',
  },

  // ---------- Experiencia 3: Detallito (video que se ve UNA sola vez) ----------
  // El video va en public/media/valen.mp4. Reiniciar para pruebas: ver comentario en src/pages/Detallito.jsx.
  detallito: {
    title: 'Detallito',
    video: 'media/valen.mp4',
    videoLabel: 'Video “valen”, un detallito para Vaal',
    // Computadora donde aparece todo (animación de encendido)
    computer: {
      boot: 'Encendiendo…',
      brand: 'vaal',
      file: 'valen.mp4',
    },
    // Aviso antes de verlo (sale en la pantalla de la computadora)
    notice: {
      kicker: 'Un detallito para ti',
      title: 'Este video solo se puede ver una vez',
      text: 'Es un momento solo tuyo. Busca un lugar tranquilo, sube el volumen y, cuando estés lista, dale a “Iniciar”. Puedes verlo en pantalla completa.',
      bullets: [
        'Cuando empiece, ya no se podrá volver a ver.',
        'No se puede retroceder, así que míralo con calma.',
        'Si se corta o cierras la página, podrás seguir desde donde ibas.',
      ],
      confirm: 'Iniciar',
      back: 'Ahora no, volver',
    },
    // Si recargó o salió a mitad
    resume: {
      kicker: 'Te quedaste a la mitad',
      title: 'Tu detallito te está esperando',
      text: 'Puedes seguir desde donde ibas. Recuerda: no se puede volver a empezar.',
      confirm: 'Seguir viendo',
      back: 'Volver',
    },
    // Reproductor
    player: {
      play: 'Reproducir',
      pause: 'Pausar',
      mute: 'Silenciar',
      unmute: 'Activar sonido',
      fullscreen: 'Pantalla completa',
      fullscreenHint: 'Ver en pantalla completa',
      exitFullscreen: 'Salir de pantalla completa',
      tapToPlay: 'Toca para reproducir',
      loading: 'Cargando tu detallito…',
      once: 'solo esta vez',
      error: 'No se pudo cargar el video. Revisa tu conexión y vuelve a intentarlo.',
      retry: 'Reintentar',
    },
    // Estado final (ya visto)
    done: {
      kicker: '¡Lo viste!',
      title: 'Ya viste tu detallito ✦',
      text: 'Ese momento fue solo tuyo y ahora vive en tu memoria. Espero que te haya sacado una sonrisa.',
      note: 'hecho con todo mi cariño',
      home: 'Volver al inicio',
    },
  },
}

// ¿Hoy es el cumpleaños? (compara solo día y mes)
export function isBirthdayToday(date = new Date()) {
  return date.getDate() === config.birthday.day && date.getMonth() + 1 === config.birthday.month
}

// Fecha corta para la tira de fotos, ej. "06/12" (sin año).
export function birthdayLabel() {
  const d = String(config.birthday.day).padStart(2, '0')
  const m = String(config.birthday.month).padStart(2, '0')
  return `${d}/${m}`
}
