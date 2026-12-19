import {pngEstaticos} from './ilustracionesEstaticas';
// ==========================================================================
// Vista docente privada del Tema 7 (tests, flashcards y podcast)
//
// El contenido vive en una carpeta privada de Drive y lo sirve Apps Script
// (acción `temaPrivado`) al profesor titular. El audio completo de Tema 9
// admite también a matriculados, comprobados por el servidor. Aquí no se guarda nada: ni localStorage, ni sessionStorage, ni
// caché del service worker. Todo vive en memoria mientras la pestaña esté
// abierta. Ante cualquier respuesta que no sea la esperada se devuelve null y
// la interfaz sigue mostrando lo público.
// ==========================================================================

import { getSesion, tokenSesion, renovarSiHaceFalta, esSesionInvalida } from './sesion';
import { senalConLimite } from './googleSheetsService';
import type { Flashcard, TestQuestion } from '../data/qfdosData';
import {pngCDNT9,textoCDNT9} from './tema9CDN';

const WEBAPP_URL = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
const NOMBRE_IMAGEN = /^[A-Za-z0-9_.-]{1,120}\.png$/i;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export interface PreguntaPrivada {
  n: number;
  titulo: string;
  enunciado: string;
  /** Data URL en memoria, o null */
  imagen: string | null;
  /** Estructura de cada opción (4 data URL) o null si las opciones son solo texto */
  opcionesImagen: (string | null)[] | null;
  opciones: string[];
  correcta: number;
  nivel: number;
  apuntes: string;
  justificacion: string;
  distractores: Record<string, string>;
}

export interface ModeloPrivado {
  id: string;
  titulo: string;
  preguntas: PreguntaPrivada[];
}

export interface TemaPrivado {
  temaId: string;
  modelos: ModeloPrivado[];
  flashcards: Flashcard[];
}

async function llamar(cuerpo: Record<string, unknown>, ms: number, signal?: AbortSignal): Promise<Record<string, unknown> | null> {
  // Sesión de profesor salvo las tres operaciones de audio y acceso de Tema 9.
  const identidad = getSesion();
  const audioTema9 = cuerpo.temaId === 'tema-09' && ['accesoMateriales', 'audioInfo', 'audioTrozo', 'flashcards', 'flashcardsEstado', 'flashcardsTexto', 'flashcardsImagenes'].includes(String(cuerpo.op));
  if (!WEBAPP_URL || !identidad || (!audioTema9 && identidad.rol !== 'profesor')) return null;
  try {
    await renovarSiHaceFalta();
    const sesion = tokenSesion();
    if (signal?.aborted || !sesion || (audioTema9 && getSesion()?.email !== identidad.email)) return null;
    const resp = await fetch(`${WEBAPP_URL}?accion=temaPrivado`, {
      method: 'POST',
      // text/plain evita la petición previa de CORS, que Apps Script no atiende
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...cuerpo, sesion }),
      redirect: 'follow',
      cache: 'no-store',
      credentials: 'omit',
      signal: senalConLimite(ms, signal)
    });
    const c = await resp.json().catch(() => null);
    if (!c || typeof c !== 'object' || esSesionInvalida(c)) return null;
    return (c as { ok?: unknown }).ok === true ? (c as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

type ResultadoPeticionT9 = { datos: Record<string, unknown> } | { transitorio: boolean; mensaje: string };

async function pedirAudioT9(cuerpo: Record<string, unknown>, correo: string, signal: AbortSignal): Promise<ResultadoPeticionT9> {
  const denegada = { transitorio: false, mensaje: 'El audio no está disponible con esta sesión.' };
  const transitoria = { transitorio: true, mensaje: 'Se interrumpió la descarga del audio.' };
  if (!WEBAPP_URL || signal.aborted || getSesion()?.email !== correo) return denegada;
  try {
    await renovarSiHaceFalta();
    const sesion = tokenSesion();
    if (signal.aborted || !sesion || getSesion()?.email !== correo) return denegada;
    const resp = await fetch(`${WEBAPP_URL}?accion=temaPrivado`, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...cuerpo, temaId: 'tema-09', rango: true, sesion }),
      redirect: 'follow', cache: 'no-store', credentials: 'omit', signal: senalConLimite(24000, signal)
    });
    if (resp.status === 408 || resp.status === 429 || [500, 502, 503, 504].includes(resp.status)) return transitoria;
    if (!resp.ok) return denegada;
    const c = await resp.json().catch(() => null);
    if (!c || typeof c !== 'object') return transitoria;
    if (c.ok === true) return { datos: c };
    if (c.codigo === 'audio_temporal') return transitoria;
    return denegada;
  } catch {
    return signal.aborted ? denegada : transitoria;
  }
}

/** Función asignada solo al Tema 9. Conserva los trozos correctos durante el reintento. */
export async function cargarAudioTema9(alProgreso: (hechos: number, total: number) => void, signal: AbortSignal): Promise<ResultadoAudio> {
  const correo = getSesion()?.email;
  if (!correo || signal.aborted) return { error: 'Inicia sesión para escuchar el audio.' };
  const pedir = async (cuerpo: Record<string, unknown>, abortar = signal): Promise<ResultadoPeticionT9> => {
    const intento = await pedirAudioT9(cuerpo, correo, abortar);
    if (!('transitorio' in intento) || !intento.transitorio || abortar.aborted) return intento;
    // Un único reintento por operación, sin reiniciar la descarga completa.
    await new Promise<void>(resolve => {
      const fin = () => { clearTimeout(timer); abortar.removeEventListener('abort', fin); resolve(); };
      const timer = setTimeout(fin, 1800);
      if (abortar.aborted) fin(); else abortar.addEventListener('abort', fin, { once: true });
    });
    return abortar.aborted ? intento : pedirAudioT9(cuerpo, correo, abortar);
  };
  const info = await pedir({ op: 'audioInfo' });
  if ('mensaje' in info) return { error: info.mensaje };
  const tamano = Number(info.datos.tamano), trozos = Number(info.datos.trozos), bloque = 1048576;
  if (info.datos.modo !== 'rango' || !Number.isSafeInteger(tamano) || tamano < 1 || tamano > 64 * bloque || trozos !== Math.ceil(tamano / bloque)) return { error: 'El servidor devolvió datos de audio no válidos.' };
  // Dos trozos como máximo en paralelo. Conservamos el orden de los bytes y
  // cancelamos ambos si falla cualquiera, también al cerrar o cambiar de sesión.
  const paralelo = new AbortController();
  const cancelar = () => paralelo.abort();
  signal.addEventListener('abort', cancelar, { once: true });
  if (signal.aborted) cancelar();
  const partes: Uint8Array[] = new Array(trozos);
  let siguiente = 0, hechos = 0, error: string | undefined;
  const falla = (mensaje: string) => { if (!error) error = mensaje; cancelar(); };
  const descargar = async () => {
    while (!paralelo.signal.aborted && siguiente < trozos) {
      const n = siguiente++;
      const parte = await pedir({ op: 'audioTrozo', n }, paralelo.signal);
      if (paralelo.signal.aborted) return;
      if ('mensaje' in parte) { falla(`${parte.mensaje} (${n + 1} de ${trozos}).`); return; }
      const c = parte.datos;
      const esperado = Math.min(bloque, tamano - n * bloque);
      if (c.n !== n || c.tamano !== tamano || typeof c.base64 !== 'string' || !BASE64.test(c.base64) || c.base64.length !== 4 * Math.ceil(esperado / 3)) {
        falla('El servidor devolvió un trozo de audio no válido.'); return;
      }
      const bin = atob(c.base64);
      if (bin.length !== esperado) { falla('El servidor devolvió un trozo de audio incompleto.'); return; }
      partes[n] = Uint8Array.from(bin, x => x.charCodeAt(0));
      alProgreso(++hechos, trozos);
    }
  };
  try {
    alProgreso(0, trozos);
    await Promise.all(Array.from({ length: Math.min(2, trozos) }, descargar));
  } catch {
    falla('No se ha podido descargar el audio completo.');
  } finally {
    signal.removeEventListener('abort', cancelar);
  }
  if (error) return { error };
  if (hechos !== trozos) return { error: 'La descarga se canceló.' };
  if (signal.aborted || getSesion()?.email !== correo) return { error: 'La descarga se canceló.' };
  return { url: URL.createObjectURL(new Blob(partes as BlobPart[], { type: 'audio/mpeg' })) };
}

const esTexto = (v: unknown): v is string => typeof v === 'string';

function dataUrl(imagenes: Record<string, { mime?: unknown; base64?: unknown }>, nombre: unknown): string | null {
  if (!esTexto(nombre) || !NOMBRE_IMAGEN.test(nombre)) return null;
  const i = imagenes[nombre];
  if (!i || i.mime !== 'image/png' || !esTexto(i.base64) || !BASE64.test(i.base64)) return null;
  return `data:image/png;base64,${i.base64}`;
}

const REV_FC_T9='revision-decision2-20261217';
const ESTRUCTURA_FC_T9=/^estructuras\/tema-09\/[A-Za-z0-9_-]+\.png$/;
function validarFlashcardsTema9(c:Record<string,unknown>|null):Flashcard[] | null {
  if(c?.revision!==REV_FC_T9 || !Array.isArray(c.flashcards) || c.flashcards.length!==22) return null;
  const names=new Set<string>();
  const cards=c.flashcards as Flashcard[];
  for (const [i,f] of cards.entries()) {
    if(!f || f.id!==`fc-09-${String(i+1).padStart(2,'0')}` || f.topicId!=='tema-09' || typeof f.front!=='string' || typeof f.back!=='string' || !Array.isArray(f.structures)) return null;
    for(const x of f.structures) {
      if(!x || !ESTRUCTURA_FC_T9.test(x.imagePath||'')) return null;
      names.add(x.imagePath!);
    }
  }
  return names.size===21 ? cards : null;
}
function anexarImagenesTema9(cards:Flashcard[], raw:unknown):Flashcard[] | null {
  if(!raw || typeof raw!=='object' || Object.keys(raw).length!==21) return null;
  const imagenes=raw as Record<string,{mime?:unknown;base64?:unknown}>;
  for(const f of cards) for(const x of f.structures||[]) {
    const n=x.imagePath!;
    if(!Object.prototype.hasOwnProperty.call(imagenes,n)) return null;
    const im=imagenes[n];
    if (im?.mime!=='image/png' || !esTexto(im.base64) || !BASE64.test(im.base64) || !im.base64.startsWith('iVBORw0KGgo')) return null;
  }
  return cards.map(f=>({...f,structures:f.structures?.map(x=>({...x,imagePath:`data:image/png;base64,${imagenes[x.imagePath!].base64}`}))}));
}
export async function cargarTextoFlashcardsT9(signal:AbortSignal) {
  const texto=validarFlashcardsTema9(await textoCDNT9('fichas','texto',signal));
  return texto?{texto,completas:null}:null;
}
export async function cargarImagenesFlashcardsT9(texto:Flashcard[],signal:AbortSignal,alCargar?:(n:string,url:string)=>void) {
  const refs=[...new Set(texto.flatMap(f=>(f.structures||[]).map(s=>s.imagePath!)))];
  const out: Record<string,unknown>={};
  // Las primeras tarjetas tienen prioridad; no competir con 21 archivos a la vez.
  for(let i=0;i<refs.length;i+=5){
    if(signal.aborted)return null;
    await Promise.all(refs.slice(i,i+5).map(async n=>{
      const nombre=n.slice(n.lastIndexOf('/')+1);
      const publicadas=await pngEstaticos('tema-09/flashcards/t9-estudio-v1',[nombre],signal);
      if(signal.aborted)return;
      const image=publicadas?.[nombre]??await pngCDNT9('fichas',nombre,signal);
      if(image&&!signal.aborted){out[n]=image;alCargar?.(n,`data:image/png;base64,${image.base64}`);}
    }));
  }
  return anexarImagenesTema9(texto,out);
}
/** Temas con modelos de examen privados (solo docente). El Tema 7 conserva además tests propios, flashcards y podcast. */
export const TEMAS_MODELOS_DOCENTE = ['tema-01', 'tema-02', 'tema-03', 'tema-04', 'tema-05', 'tema-06'];

/** Contenido privado de un tema (por defecto el 7) o null (no es el titular, no hay red, el script no tiene ese tema o el formato no es el esperado). */
export async function cargarTemaPrivado(temaId: string = 'tema-07'): Promise<TemaPrivado | null> {
  const c = await llamar({ op: 'datos', temaId }, 60000);
  const d = c?.datos as Record<string, unknown> | undefined;
  if (!d || d.version !== 1 || d.temaId !== temaId || !Array.isArray(d.tests) || !Array.isArray(d.flashcards)) return null;
  const imagenes = (d.imagenes && typeof d.imagenes === 'object' ? d.imagenes : {}) as Record<string, { mime?: unknown; base64?: unknown }>;
  try {
    const modelos: ModeloPrivado[] = (d.tests as Record<string, unknown>[]).map(m => ({
      id: String(m.id),
      titulo: String(m.titulo),
      preguntas: (m.preguntas as Record<string, unknown>[]).map(p => {
        const opciones = (p.opciones as unknown[]).map(String);
        const correcta = Number(p.correcta);
        if (opciones.length !== 4 || !(correcta >= 0 && correcta < 4)) throw new Error('formato');
        return {
          n: Number(p.n),
          titulo: String(p.titulo ?? ''),
          enunciado: String(p.enunciado ?? ''),
          imagen: dataUrl(imagenes, p.imagen),
          opcionesImagen: Array.isArray(p.opcionesImagen) && p.opcionesImagen.length === 4 ? (p.opcionesImagen as unknown[]).map(n => dataUrl(imagenes, n)) : null,
          opciones,
          correcta,
          nivel: Number(p.nivel) || 0,
          apuntes: String(p.apuntes ?? ''),
          justificacion: String(p.justificacion ?? ''),
          distractores: (p.distractores && typeof p.distractores === 'object' ? p.distractores : {}) as Record<string, string>
        };
      })
    }));
    if (!modelos.length || modelos.some(m => !m.preguntas.length)) return null;
    const aImagen = (r?: string) => (r ? dataUrl(imagenes, r) ?? undefined : undefined);
    const flashcards = (d.flashcards as Flashcard[]).map(f => ({
      ...f,
      imagePath: aImagen(f.imagePath),
      structures: f.structures?.map(s => ({ ...s, imagePath: aImagen(s.imagePath) }))
    }));
    return { temaId, modelos, flashcards };
  } catch {
    return null;
  }
}

/** Preguntas en el formato del resto de la web, solo para que los botones del tema se habiliten. */
export function preguntasComoTest(t: TemaPrivado): TestQuestion[] {
  return t.modelos.flatMap(m => m.preguntas.map(p => ({
    id: `${m.id}-q${String(p.n).padStart(2, '0')}`,
    topicId: 'tema-07',
    question: p.enunciado,
    options: p.opciones,
    correctIndex: p.correcta,
    explanation: p.justificacion
  })));
}

/**
 * Podcast: llega por trozos (Apps Script no sirve ficheros binarios) y se
 * monta como Blob en memoria. Devuelve una URL blob: o null.
 */
export type ResultadoAudio = { url: string } | { error: string };

/** Comprueba acceso sin descargar el MP3 ni pedir la clave del libro. */
export async function accesoMaterialesTema9(signal?: AbortSignal): Promise<{ audio: boolean; libro: boolean } | null> {
  const c = await llamar({ op: 'accesoMateriales', temaId: 'tema-09' }, 15000, signal);
  return c ? { audio: c.audio === true, libro: c.libro === true } : null;
}

/**
 * Descarga el audio por trozos. Informa del avance (`alProgreso(hechos, total)`) y, si
 * algo falla, devuelve un mensaje claro del paso que falló en lugar de un null mudo.
 */
export async function cargarAudioPrivado(alProgreso?: (hechos: number, total: number) => void, temaId?: string, signal?: AbortSignal): Promise<ResultadoAudio> {
  // Sin `temaId` el servidor entiende Tema 7 (comportamiento original). El
  // servidor vuelve a comprobar la titularidad en cada peticion y falla cerrado.
  const extra = temaId ? { temaId } : {};
  const info = await llamar({ op: 'audioInfo', ...extra }, 20000, signal);
  if (!info) return { error: 'El servidor no ha devuelto los datos del audio (audioInfo): no ha respondido a tiempo, la sesión ha caducado o el audio no está disponible.' };
  const trozos = Number(info.trozos);
  const tamano = Number(info.tamano);
  if (!Number.isInteger(trozos) || trozos < 1 || trozos > 64 || !(tamano > 0)) return { error: 'Los datos del audio que devuelve el servidor no son válidos (audioInfo).' };
  alProgreso?.(0, trozos);
  const partes: Uint8Array[] = [];
  let total = 0;
  for (let n = 0; n < trozos; n++) {
    const c = await llamar({ op: 'audioTrozo', n, ...extra }, 60000, signal);
    if (!c) return { error: `Ha fallado la descarga del trozo ${n + 1} de ${trozos}: el servidor no ha respondido a tiempo o ha devuelto un error.` };
    if (!esTexto(c.base64) || !BASE64.test(c.base64)) return { error: `El trozo ${n + 1} de ${trozos} llegó con un formato no válido.` };
    const bin = atob(c.base64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    partes.push(u);
    total += u.length;
    alProgreso?.(n + 1, trozos);
  }
  if (total !== tamano) return { error: 'El audio descargado está incompleto: el tamaño recibido no coincide con el esperado.' };
  // El blob vive solo en memoria; no se guarda en localStorage ni en la caché
  return { url: URL.createObjectURL(new Blob(partes as BlobPart[], { type: 'audio/mpeg' })) };
}
