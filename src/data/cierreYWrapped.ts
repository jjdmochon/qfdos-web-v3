export const REEL_MATERIAL_GENERAL = {
  ruta: 'historias/resumen-final-qfdos-2627-20261225.mp4',
  duracion: '1:12',
  duracionAccesible: '1 minuto y 12 segundos',
  fecha: '25/12/2026',
  tamano: '4,4 MB'
} as const;

export const REEL_CIERRE = {
  ruta: 'historias/resumen-final-qfdos-2627-20261225-cifras.mp4',
  duracion: '1:56',
  duracionAccesible: '1 minuto y 56 segundos'
} as const;

export const WRAPPED_PODCAST = 'https://open.spotify.com/show/7FOw0O6j2JpZDSPgmpxfCc';
export const WRAPPED_MUSICA = 'historias/wrapped-2026/first-light-particles.mp3';
export const WRAPPED_CREDITO = 'Música: First Light Particles · Yoiyami (CC0)';
export const WRAPPED_CREDITO_URL = 'https://opengameart.org/content/first-light-particles-%E2%80%93-cc0-atmospheric-pianoambient-track';

export const WRAPPED_TARJETAS = [
  { id: 'horas', titulo: '152 horas de reproducción', texto: 'Spotify for Creators mide el tiempo dedicado al pódcast en 2026. La cifra corresponde al programa completo, no solo al curso actual.' },
  { id: 'paises', titulo: 'El pódcast llegó a 21 países', texto: 'Los cinco primeros: España, Colombia, Chile, México y Perú. En Chile, las reproducciones aumentaron un 631 % frente a 2025.' },
  { id: 'episodio', titulo: 'El episodio más reproducido', texto: '«Conceptos básicos en Química Farmacéutica», el vídeo del Tema 1, tuvo 238 reproducciones y fue el más compartido. Para oyentes nuevos destacó el bonus «Why studying medicinal chemistry is important today». Del archivo, el Tema 1 de audio tuvo 205.' },
  { id: 'quiz', titulo: 'Así escucha la audiencia', texto: 'En el quiz del Wrapped: suelen escuchar por la tarde, también les gustan los pódcast de comedia y el grupo más numeroso empezó a escuchar hace seis meses.' },
  { id: 'fans', titulo: 'N.º 1 para 68 fans', texto: 'En el Wrapped personal de 68 fans, este pódcast fue el más escuchado.' },
  { id: 'reconocimientos', titulo: 'Tres reconocimientos', texto: 'Growth Spurt: creció más que el 95 % de los programas. Longform Fave: más tiempo de escucha que el 83 %. Highly Recommended: se compartió más que el 88 %.' },
  { id: 'balance', titulo: 'El Wrapped en tres datos', texto: 'España fue el primer país. El pódcast fue número uno para 68 fans y sumó 152 horas de reproducción en 2026.' }
] as const;
