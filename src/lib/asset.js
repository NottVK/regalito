// Convierte "media/foto-1.jpg" en una URL válida con cualquier base (hosting estático).
export const asset = (path) => `${import.meta.env.BASE_URL}${String(path).replace(/^\/+/, '')}`
