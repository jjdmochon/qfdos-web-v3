// ==========================================================================
// Contenido del curso compartido
//
// Sin esto, lo que el profesor edita vive sólo en SU navegador: el alumnado
// abre la web y ve el temario que venía compilado, no los cambios. Aquí el
// contenido se publica en la hoja de cálculo y todos lo leen de allí.
//
// El reparto de papeles es deliberado:
//   · leer     — público, sin clave, en cada arranque
//   · publicar — sólo el profesor, con una clave que teclea él y que queda
//                en su navegador, nunca en el código distribuido
// ==========================================================================

import { getSesion, tokenSesion, esSesionInvalida } from './sesion';
import { tieneBancoFlashcardsLazy, completarBancosTema } from '../data/bancosLazy';
import { senalConLimite } from './googleSheetsService';
import { QfdosTopic, QfdosAnnouncement, QfdosGlossaryTerm, QfdosResourceLink, COURSE_BUILD_TIMESTAMP, INITIAL_TOPICS } from '../data/qfdosData';

const WEBAPP_URL = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
const CLAVE_KEY = 'qfdos_v3_clave_publicacion';
const CACHE_KEY = 'qfdos_v3_contenido_remoto';

export interface ContenidoCurso {
  topics: QfdosTopic[];
  announcements: QfdosAnnouncement[];
  glossary: QfdosGlossaryTerm[];
  resourceLinks: QfdosResourceLink[];
}

export interface ContenidoPublicado extends ContenidoCurso {
  publicadoEn: string;
}

export function publicacionDisponible(): boolean {
  return WEBAPP_URL.startsWith('https://script.google.com/macros/s/') && WEBAPP_URL.length > 60;
}

export function getClavePublicacion(): string {
  return localStorage.getItem(CLAVE_KEY) ?? '';
}

export function setClavePublicacion(clave: string): void {
  localStorage.setItem(CLAVE_KEY, clave.trim());
}

export function limpiarCacheRemota(): void {
  localStorage.removeItem(CACHE_KEY);
}

/**
 * Sanitiza la lista de temas para garantizar que Tema 00 nunca quede
 * atrapado en una versión obsoleta de la hoja remota o enlaces caídos.
 */
/** Temas que no llevan test: se vacía aunque el contenido publicado o la copia local lo traiga. */
const TEMAS_SIN_TEST = new Set<string>();

/**
 * Temas cuyo test lo manda el código: las preguntas publicadas en la hoja o
 * guardadas en el navegador no valen. Así una versión anterior de los modelos
 * no se cuela en el panel de claves con el mismo identificador y otra solución.
 */
const TEMAS_TEST_DEL_CODIGO = new Set<string>(['tema-04', 'tema-05', 'tema-06', 'tema-07', 'tema-08']);

/**
 * Podcast de audio: si el código trae el MP3 dentro de la web (audio/…), el
 * fichero y su nombre mandan sobre lo publicado. Un enlace de Drive no se puede reproducir de forma
 * fiable en el reproductor de la web (exige sesión de Google o cookies de
 * terceros), así que el fichero local gana aunque se haya publicado otro.
 */
function conAudioDelCodigo(t: QfdosTopic, base: QfdosTopic): QfdosTopic {
  const local = base.audioPodcastUrl?.trim();
  if (!local || /^https?:/i.test(local)) return t;
  // El nombre va con el fichero: lo publicado puede llevar uno antiguo («Píldora Docente…»)
  const nombre = base.audioPodcastName || t.audioPodcastName;
  if (t.audioPodcastUrl === local && t.audioPodcastName === nombre) return t;
  return { ...t, audioPodcastUrl: local, audioPodcastName: nombre };
}

/**
 * Textos de plantilla que el código ya ha sustituido. Si lo publicado aún los
 * lleva, gana el texto del código; si el profesor los ha editado en el CMS,
 * se respeta su versión.
 */
const PLANTILLAS_ANTIGUAS: Record<string, { subtitle: string; description: string; primerConcepto: string }> = {
  'tema-05': {
    subtitle: 'Moduladores Alostéricos Positivos de GABAA: Benzodiazepinas, Barbitúricos y Fármacos Z',
    description: 'Estructura pentamérica del complejo receptor ionotrópico GABAA (canal de Cl-). Sitio de unión de GABA vs. sitios alostéricos moduladores. SAR de las 1,4-benzodiazepinas (Diazepam, Lorazepam, Alprazolam) y su farmacóforo. Hipnóticos no benzodiazepínicos o "Fármacos Z" selectivos de la subunidad alfa-1 (Zolpidem, Zopiclona). Antagonista específico del sitio benzodiazepínico (Flumazenil) para revertir sedación y sobredosis.',
    primerConcepto: 'Subunidades del receptor GABAA (2α, 2β, 1γ) y poro de Cloro'
  }
};

function conTextoDelCodigo(t: QfdosTopic, base: QfdosTopic): QfdosTopic {
  // La hoja o la caché pueden conservar la ficha ADMET que no corresponde al Tema 10 impartido.
  if (t.id === 'tema-10') {
    const plantillaADMET = t.title === 'Transporte de Membrana & Perfil ADMET'
      || t.subtitle?.startsWith('Transportadores ABC/SLC (P-gp, PEPT1)');
    const pdbTargetId = t.pdbTargetId === '6QEX' ? undefined : t.pdbTargetId;
    if (!plantillaADMET) return { ...t, pdbTargetId };
    return { ...t, title: base.title, subtitle: base.subtitle, description: base.description,
      keyConcepts: base.keyConcepts, pdbTargetId };
  }
  const plantilla = PLANTILLAS_ANTIGUAS[t.id];
  if (!plantilla) return t;
  const subtituloAntiguo = !t.subtitle || t.subtitle === plantilla.subtitle;
  const descripcionAntigua = !t.description || t.description === plantilla.description;
  const conceptosAntiguos = !t.keyConcepts?.length || t.keyConcepts[0] === plantilla.primerConcepto;
  if (!subtituloAntiguo && !descripcionAntigua && !conceptosAntiguos) return t;
  return {
    ...t,
    subtitle: subtituloAntiguo ? base.subtitle : t.subtitle,
    description: descripcionAntigua ? base.description : t.description,
    keyConcepts: conceptosAntiguos ? base.keyConcepts : t.keyConcepts,
  };
}

// La revisión de la hoja comprobada antes de abrir el Tema 9. Una publicación posterior
// del CMS prevalece; el arranque local sin fecha usa la apertura del código.
const TEMA9_ULTIMA_REVISION = Date.parse('2026-12-16T22:52:33.229Z');

export function normalizarTemas(topics: QfdosTopic[], publicadoEn?: string): QfdosTopic[] {
  if (!Array.isArray(topics) || !topics.length) return INITIAL_TOPICS;
  const mapped = topics.map(t => {
    const base = INITIAL_TOPICS.find(item => item.id === t.id);
    if (!base) return t;
    const previoALaApertura = publicadoEn === '' ||
      (publicadoEn !== undefined && Date.parse(publicadoEn) <= TEMA9_ULTIMA_REVISION);
    const revisado = t.id === 'tema-09' && t.status === 'En Revisión' && previoALaApertura && base.status === 'Publicado'
      ? { ...t, status: base.status }
      : t;
    return conTextoDelCodigo(conAudioDelCodigo(normalizarTema(revisado, base), base), base);
  });

  // Asegurar que temas introducidos en INITIAL_TOPICS (ej: tema-varios) no queden fuera si la caché es anterior
  const mappedIds = new Set(mapped.map(t => t.id));
  const missingBaseTopics = INITIAL_TOPICS.filter(bt => !mappedIds.has(bt.id));
  return [...mapped, ...missingBaseTopics];
}

function flashcardsNormalizadas(t: QfdosTopic, base: QfdosTopic) {
  // La hoja no desplaza el banco que trae el código. Si este banco es diferido,
  // el visor recibe [] y lo carga al abrir, igual que en el arranque sin caché.
  if (base.flashcards?.length) return base.flashcards;
  if (tieneBancoFlashcardsLazy(base.id)) return [];
  return t.flashcards || [];
}

function normalizarTema(t: QfdosTopic, base: QfdosTopic): QfdosTopic {
  // La ficha oficial viaja en el código; el acceso a T10 se calcula por sesión, no por la hoja antigua.
  if (t.id === 'tema-10') return { ...base };
  if (t.id === 'tema-00') {
    return {
      ...base,
      slidesPdfUrl: typeof t.slidesPdfUrl === 'string' && t.slidesPdfUrl.startsWith('http') ? t.slidesPdfUrl : (base.slidesPdfUrl || ''),
      slidesPdfName: t.slidesPdfName || base.slidesPdfName,
      notesPdfUrl: typeof t.notesPdfUrl === 'string' && t.notesPdfUrl.startsWith('http') ? t.notesPdfUrl : (base.notesPdfUrl || ''),
      notesPdfName: t.notesPdfName || base.notesPdfName,
      geminiNotebookUrl: (t.geminiNotebookUrl && t.geminiNotebookUrl.startsWith('http')) ? t.geminiNotebookUrl : (base.geminiNotebookUrl || ''),
      spotifyPodcastUrl: undefined,
      videoPodcastUrl: undefined,
      testQuestions: [],
      flashcards: []
    };
  }

  if (t.id === 'tema-02') {
    return {
      ...base,
      ...t,
      // «En Revisión» lo decide el profesorado y se respeta; cualquier otro estado vuelve a «Publicado»
      status: t.status === 'En Revisión' ? 'En Revisión' as const : 'Publicado' as const,
      testDisponible: true,
      testQuestions: (Array.isArray(t.testQuestions) && t.testQuestions.length >= 15) ? t.testQuestions : (base.testQuestions || []),
      // Como en el resto de temas: si el código trae flashcards, mandan sobre las publicadas
      flashcards: flashcardsNormalizadas(t, base),
      flashcardsDisponibles: base.flashcardsDisponibles,
    };
  }

  // Tema 3: publicado con flashcards y test (3 modelos). El estado y los
  // enlaces oficiales los manda el codigo, para que una hoja remota antigua no
  // lo devuelva a "Proximamente", no apague el test ni borre los PDF. Solo se
  // respeta "En Revision", que oculta test y flashcards al alumnado.
  if (t.id === 'tema-03') {
    return {
      ...base,
      ...t,
      // «En Revisión» lo decide el profesorado y se respeta; cualquier otro estado vuelve a «Publicado»
      status: t.status === 'En Revisión' ? 'En Revisión' as const : 'Publicado' as const,
      testDisponible: true,
      testQuestions: (Array.isArray(t.testQuestions) && t.testQuestions.length >= 15) ? t.testQuestions : (base.testQuestions || []),
      slidesPdfUrl: (t.slidesPdfUrl && t.slidesPdfUrl.startsWith('http')) ? t.slidesPdfUrl : (base.slidesPdfUrl || ''),
      slidesPdfName: t.slidesPdfName || base.slidesPdfName,
      notesPdfUrl: (t.notesPdfUrl && t.notesPdfUrl.startsWith('http')) ? t.notesPdfUrl : (base.notesPdfUrl || ''),
      notesPdfName: t.notesPdfName || base.notesPdfName,
      spotifyPodcastUrl: (t.spotifyPodcastUrl && t.spotifyPodcastUrl.startsWith('http')) ? t.spotifyPodcastUrl : (base.spotifyPodcastUrl || ''),
      videoPodcastUrl: (t.videoPodcastUrl && t.videoPodcastUrl.startsWith('http')) ? t.videoPodcastUrl : (base.videoPodcastUrl || ''),
      flashcards: flashcardsNormalizadas(t, base),
      flashcardsDisponibles: base.flashcardsDisponibles,
    };
  }

  return {
    ...base,
    ...t,
    // Mostrar solo los dos PDF del Tema 9 si la hoja conserva su ficha inicial vacía.
    status: t.id === 'tema-09' && t.status === 'Próximamente' && !t.notesPdfUrl && !t.slidesPdfUrl ? base.status : t.status,
    notesPdfUrl: (t.notesPdfUrl && t.notesPdfUrl.startsWith('http')) ? t.notesPdfUrl : (base.notesPdfUrl || ''),
    notesPdfName: t.notesPdfName || base.notesPdfName,
    slidesPdfUrl: (t.slidesPdfUrl && t.slidesPdfUrl.startsWith('http')) ? t.slidesPdfUrl : (base.slidesPdfUrl || ''),
    slidesPdfName: t.slidesPdfName || base.slidesPdfName,
    geminiNotebookUrl: (t.geminiNotebookUrl && t.geminiNotebookUrl.startsWith('http')) ? t.geminiNotebookUrl : (base.geminiNotebookUrl || ''),
    spotifyPodcastUrl: (t.spotifyPodcastUrl && t.spotifyPodcastUrl.startsWith('http')) ? t.spotifyPodcastUrl : (base.spotifyPodcastUrl || ''),
    videoPodcastUrl: (t.videoPodcastUrl && t.videoPodcastUrl.startsWith('http')) ? t.videoPodcastUrl : (base.videoPodcastUrl || ''),
    audioPodcastUrl: t.audioPodcastUrl || base.audioPodcastUrl || '',
    audioPodcastName: t.audioPodcastName || base.audioPodcastName || '',
    attachments: t.id === 'tema-varios'
      ? [...(t.attachments || []), ...(base.attachments || []).filter(b => !(t.attachments || []).some(x => x.id === b.id))]
      : (t.attachments && t.attachments.length > 0) ? t.attachments : (base.attachments || []),
    testQuestions: TEMAS_SIN_TEST.has(t.id)
      ? []
      : TEMAS_TEST_DEL_CODIGO.has(t.id)
      ? (base.testQuestions || [])
      : (Array.isArray(t.testQuestions) && t.testQuestions.length >= (base.testQuestions?.length || 0)) ? t.testQuestions : (base.testQuestions || []),
    flashcards: flashcardsNormalizadas(t, base),
    drugs: (Array.isArray(t.drugs) && t.drugs.length >= (base.drugs?.length || 0)) ? t.drugs : (base.drugs || []),
    // Habilitar test y flashcards se decide en el código, no en lo publicado
    testDisponible: base.testDisponible,
    flashcardsDisponibles: base.flashcardsDisponibles,
  };
}

/**
 * Descarga el contenido publicado. Devuelve null si no hay nada publicado
 * todavía o si no se puede alcanzar la hoja — en ambos casos la aplicación
 * sigue con el contenido que trae compilado.
 */
export async function descargarContenido(): Promise<ContenidoPublicado | null> {
  if (!publicacionDisponible()) return null;

  try {
    const resp = await fetch(`${WEBAPP_URL}?accion=leerContenido&t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
      signal: senalConLimite(8000)
    });
    if (!resp.ok) return null;

    const cuerpo = await resp.json();
    if (!cuerpo?.ok || cuerpo.vacio || !cuerpo.contenido) return null;

    const publicadoEn = cuerpo.publicadoEn ?? '';
    // Solo descartar si la fecha es inválida o anterior al inicio del curso
    if (publicadoEn && publicadoEn < '2026-09-01T00:00:00.000Z') {
      limpiarCacheRemota();
      return null;
    }

    const topicsNormalizados = normalizarTemas(cuerpo.contenido.topics, publicadoEn);
    const publicado: ContenidoPublicado = { 
      ...cuerpo.contenido, 
      topics: topicsNormalizados,
      publicadoEn 
    };

    // Se guarda una copia para poder arrancar sin conexión
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(publicado)); } catch { /* cuota */ }

    return publicado;
  } catch {
    return null;
  }
}

/** Última copia descargada, para arrancar sin esperar a la red. */
export function contenidoEnCache(): ContenidoPublicado | null {
  const raw = localStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try { 
    const data = JSON.parse(raw) as ContenidoPublicado;
    if (data.publicadoEn && data.publicadoEn < '2026-09-01T00:00:00.000Z') {
      limpiarCacheRemota();
      return null;
    }
    data.topics = normalizarTemas(data.topics, data.publicadoEn ?? '');
    return data;
  } catch { 
    return null; 
  }
}

export interface ResultadoPublicacion {
  ok: boolean;
  mensaje: string;
}

/**
 * Publica el contenido para todo el mundo. Va por POST porque el temario
 * completo no cabe en una URL.
 */
export async function publicarContenido(
  contenido: ContenidoCurso,
  clave: string
): Promise<ResultadoPublicacion> {
  if (!publicacionDisponible()) {
    return { ok: false, mensaje: 'Falta configurar VITE_PRACTICAS_WEBAPP_URL en .env.local.' };
  }
  if (!clave.trim()) {
    return { ok: false, mensaje: 'Hace falta la clave de publicación.' };
  }

  const sesionInicial = getSesion();
  try {
    // Conserva el mismo contenido que se enviaba cuando los bancos eran iniciales.
    const temasCompletos = await Promise.all(contenido.topics.map(completarBancosTema));
    const sesionActual = getSesion();
    if (sesionInicial?.email !== sesionActual?.email || sesionInicial?.rol !== sesionActual?.rol) {
      return { ok: false, mensaje: 'Tu sesión ha cambiado. Vuelve a entrar para publicar.' };
    }
    const resp = await fetch(
      `${WEBAPP_URL}?accion=guardarContenido&clave=${encodeURIComponent(clave.trim())}` +
        `&sesion=${encodeURIComponent(tokenSesion())}`,
      {
        method: 'POST',
        // text/plain evita la petición previa de CORS, que Apps Script no atiende
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...contenido, topics: temasCompletos }),
        redirect: 'follow',
        signal: senalConLimite(10000)
      }
    );

    const cuerpo = await resp.json().catch(() => null);
    if (cuerpo?.ok) {
      const kb = Math.round((cuerpo.bytes ?? 0) / 1024);
      return {
        ok: true,
        mensaje: `Publicado para todo el curso (${kb} KB). El alumnado lo verá al recargar.`
      };
    }
    if (esSesionInvalida(cuerpo)) {
      return { ok: false, mensaje: 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar para publicar.' };
    }
    return { ok: false, mensaje: cuerpo?.error ?? 'La hoja rechazó la publicación.' };
  } catch (err) {
    return {
      ok: false,
      mensaje: `No se pudo publicar: ${err instanceof Error ? err.message : String(err)}`
    };
  }
}

export async function leerAvisosPublicados(): Promise<QfdosAnnouncement[] | null> {
  if (!publicacionDisponible()) return null;
  try {
    const r = await fetch(`${WEBAPP_URL}?accion=leerContenido&t=${Date.now()}`, {
      method: 'GET', redirect: 'follow', cache: 'no-store', signal: senalConLimite(8000)
    });
    const d = await r.json();
    return r.ok && d?.ok && !d.vacio && Array.isArray(d.contenido?.announcements)
      ? d.contenido.announcements : null;
  } catch { return null; }
}

export async function publicarAvisosNuevos(avisos: QfdosAnnouncement[], clave: string): Promise<ResultadoPublicacion> {
  const sesion = tokenSesion();
  if (!publicacionDisponible() || !sesion || !clave.trim() || !avisos.length) {
    return { ok: false, mensaje: 'Hace falta una sesión docente, la clave de publicación y algún aviso seleccionado.' };
  }
  try {
    const r = await fetch(`${WEBAPP_URL}?accion=publicarAvisosNuevos`, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ sesion, clave: clave.trim(), avisos }),
      redirect: 'follow', signal: senalConLimite(20000)
    });
    const d = await r.json();
    if (esSesionInvalida(d)) return { ok: false, mensaje: 'Tu sesión ha caducado. Vuelve a entrar.' };
    if (!r.ok || !d?.ok || !Array.isArray(d.publicados) ||
        d.publicados.length !== avisos.length || !avisos.every(a => d.publicados.includes(a.id))) {
      return { ok: false, mensaje: d?.error || 'El servidor no confirmó la publicación selectiva. Comprueba el tablón antes de reintentar.' };
    }
    const publicados = await leerAvisosPublicados();
    const iguales = (a: QfdosAnnouncement, b: QfdosAnnouncement) => {
      const claves = Object.keys(a).filter(k => a[k as keyof QfdosAnnouncement] !== undefined);
      return claves.length === Object.keys(b).length && claves.every(k => a[k as keyof QfdosAnnouncement] === b[k as keyof QfdosAnnouncement]);
    };
    if (!publicados || !avisos.every(a => publicados.some(b => a.id === b.id && iguales(a, b)))) {
      return { ok: false, mensaje: 'El servidor confirmó el envío, pero no se pudo verificar el contenido del tablón. Compruébalo antes de reintentar.' };
    }
    return { ok: true, mensaje: `Avisos verificados en el tablón: ${avisos.length}. El alumnado los verá al recargar.` };
  } catch {
    return { ok: false, mensaje: 'La publicación no pudo verificarse. Comprueba el tablón antes de reintentar.' };
  }
}

// ==========================================================================
// Entregas de un estudiante
// ==========================================================================

export interface EntregaPropia {
  hoja: string;
  fila: number;
  datos: Record<string, string>;
}

const ENTREGAS_CACHE_PREFIX = 'qfdos_v3_entregas_';

export function getCachedEntregas(email: string): EntregaPropia[] | null {
  if (!email) return null;
  const key = `${ENTREGAS_CACHE_PREFIX}${email.toLowerCase().trim()}`;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function setCachedEntregas(email: string, entregas: EntregaPropia[]): void {
  if (!email || !Array.isArray(entregas)) return;
  const key = `${ENTREGAS_CACHE_PREFIX}${email.toLowerCase().trim()}`;
  try {
    localStorage.setItem(key, JSON.stringify(entregas));
  } catch {
    // cuota
  }
}

export function addCachedEntrega(email: string, entrega: EntregaPropia): void {
  if (!email || !entrega) return;
  const current = getCachedEntregas(email) || [];
  const filtered = current.filter(e => !(e.hoja === entrega.hoja && e.fila === entrega.fila));
  setCachedEntregas(email, [entrega, ...filtered]);
}

const inFlightMisEntregas = new Map<string, Promise<EntregaPropia[] | null>>();

/**
 * Lo que esa persona ha entregado, buscando su correo en todas las hojas.
 * Con deduplicación de peticiones concurrentes y persistencia en caché local
 * para reconocimiento instantáneo entre dispositivos y sesiones.
 */
export async function misEntregas(email: string): Promise<EntregaPropia[] | null> {
  const normEmail = (email || '').toLowerCase().trim();
  const sesion = tokenSesion();
  if (!publicacionDisponible() || !normEmail) return null;
  if (!sesion) return getCachedEntregas(normEmail);

  if (inFlightMisEntregas.has(normEmail)) {
    return inFlightMisEntregas.get(normEmail)!;
  }

  const promesa = (async () => {
    try {
      const resp = await fetch(
        // El servidor devuelve lo de la cuenta de la sesión; `email` sólo lo
        // atiende si quien pregunta es profesor
        `${WEBAPP_URL}?accion=misEntregas&email=${encodeURIComponent(normEmail)}` +
          `&sesion=${encodeURIComponent(sesion)}&t=${Date.now()}`,
        { method: 'GET', redirect: 'follow', signal: senalConLimite(8000) }
      );
      if (!resp.ok) {
        return getCachedEntregas(normEmail);
      }
      const cuerpo = await resp.json();
      if (cuerpo?.ok && Array.isArray(cuerpo.entregas)) {
        setCachedEntregas(normEmail, cuerpo.entregas);
        return cuerpo.entregas;
      }
      return getCachedEntregas(normEmail);
    } catch {
      return getCachedEntregas(normEmail);
    } finally {
      inFlightMisEntregas.delete(normEmail);
    }
  })();

  inFlightMisEntregas.set(normEmail, promesa);
  return promesa;
}

// ==========================================================================
// Matriz de evaluación
// ==========================================================================

export interface TablaEvaluacion {
  cabeceras: string[];
  filas: string[][];
}

export type ResultadoEvaluacion =
  | { ok: true; tabla: TablaEvaluacion }
  | { ok: false; error: string; sesionInvalida?: boolean };

/**
 * Filas de la hoja de evaluación que corresponden a quien pregunta: todas si
 * es profesor, sólo la suya si es estudiante. El filtrado lo hace el servidor;
 * al navegador del alumno no llegan las notas de nadie más.
 */
export async function leerEvaluacion(): Promise<ResultadoEvaluacion> {
  if (!publicacionDisponible()) {
    return { ok: false, error: 'Falta configurar VITE_PRACTICAS_WEBAPP_URL.' };
  }
  const sesion = tokenSesion();
  if (!sesion) {
    return { ok: false, error: 'Tu sesión ha caducado. Vuelve a entrar.', sesionInvalida: true };
  }
  try {
    const resp = await fetch(
      `${WEBAPP_URL}?accion=evaluacion&sesion=${encodeURIComponent(sesion)}&t=${Date.now()}`,
      { method: 'GET', redirect: 'follow', signal: senalConLimite(8000) }
    );
    const cuerpo = await resp.json().catch(() => null);
    if (cuerpo?.ok && Array.isArray(cuerpo.cabeceras) && Array.isArray(cuerpo.filas)) {
      return { ok: true, tabla: { cabeceras: cuerpo.cabeceras, filas: cuerpo.filas } };
    }
    if (esSesionInvalida(cuerpo)) {
      return { ok: false, error: 'Tu sesión ha caducado. Vuelve a entrar.', sesionInvalida: true };
    }
    return { ok: false, error: cuerpo?.error ?? `El servidor respondió ${resp.status}.` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export interface NotasEvaluacion {
  email: string;
  nombre?: string;
  examenFinal: number;
  parcial: number;
  practicas: number;
  trabajos: number;
}

/**
 * Escribe en la hoja de evaluación las notas de un estudiante. Sólo lo
 * acepta el servidor si la sesión es de profesor.
 */
export async function guardarEvaluacion(
  notas: NotasEvaluacion
): Promise<{ ok: boolean; mensaje: string; fila?: number }> {
  if (!publicacionDisponible()) {
    return { ok: false, mensaje: 'Falta configurar VITE_PRACTICAS_WEBAPP_URL.' };
  }
  const sesion = tokenSesion();
  if (!sesion) return { ok: false, mensaje: 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar.' };
  try {
    const resp = await fetch(
      `${WEBAPP_URL}?accion=guardarEvaluacion&sesion=${encodeURIComponent(sesion)}`,
      {
        method: 'POST',
        // text/plain evita la petición previa de CORS, que Apps Script no atiende
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(notas),
        redirect: 'follow',
        signal: senalConLimite(10000)
      }
    );
    const cuerpo = await resp.json().catch(() => null);
    if (cuerpo?.ok) {
      return {
        ok: true,
        fila: cuerpo.fila,
        mensaje: `${cuerpo.nueva ? 'Añadido' : 'Guardado'} en la hoja de evaluación (fila ${cuerpo.fila}).`
      };
    }
    if (esSesionInvalida(cuerpo)) {
      return { ok: false, mensaje: 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar.' };
    }
    return { ok: false, mensaje: cuerpo?.error ?? `El servidor respondió ${resp.status}.` };
  } catch (err) {
    return { ok: false, mensaje: err instanceof Error ? err.message : String(err) };
  }
}
