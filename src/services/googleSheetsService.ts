/**
 * Servicio de Integración con Google Sheets (Google Apps Script Web App)
 * Permite registrar de forma desatendida las calificaciones y respuestas de los alumnos
 * en una hoja de cálculo de Google Sheets oficial para evaluación continua.
 */

import { QuizRegistrationRecord, COURSE_DATA_VERSION } from '../data/qfdosData';
import { tokenSesion, renovarSiHaceFalta, esSesionInvalida } from './sesion';
import calificacionesGs from '../../google-apps-script/Calificaciones.gs?raw';

const STORAGE_KEY_WEBHOOK = 'qfdos_google_sheets_webhook_url';

/**
 * Hoja oficial de calificaciones del Grupo E (Tema 1 en adelante).
 *
 * El alumnado abre la web sin variables de entorno ni configuracion previa, asi
 * que el destino tiene que venir cocido en el propio bundle. Si esto queda
 * vacio, el examen se guarda solo en el navegador del alumno y el profesor no
 * recibe nada.
 */
export const OFICIAL_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbyUQO79DKtdayKwgysYIt1vodx2ZtZUOjSAV9U4QOpSNmFTF5340ek8jmwrfKW7EfVU/exec';

export const OFICIAL_SHEETS_DOC_ID = '1ha8QIAHQqK7PFm0wQJfeSsG3Y24_vovAlphvVfR7gME';

export const OFICIAL_SHEETS_DOC_URL =
  `https://docs.google.com/spreadsheets/d/${OFICIAL_SHEETS_DOC_ID}/edit`;

/**
 * Obtiene la URL configurada para Google Apps Script.
 */
export function getGoogleSheetsUrl(): string {
  const custom = localStorage.getItem(STORAGE_KEY_WEBHOOK);
  if (custom && custom.trim().length > 0) {
    return custom.trim();
  }
  return (import.meta.env.VITE_GOOGLE_SHEETS_URL as string) || OFICIAL_SHEETS_WEBHOOK_URL;
}

/**
 * Guarda una nueva URL de Webhook de Google Apps Script.
 */
export function setGoogleSheetsUrl(url: string): void {
  if (url && url.trim().length > 0) {
    localStorage.setItem(STORAGE_KEY_WEBHOOK, url.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_WEBHOOK);
  }
}

export interface GoogleSheetsSubmissionResult {
  success: boolean;
  message: string;
  /**
   * `sent` significa que la fila se ha visto en la hoja, no sólo que se envió.
   * `sent_unconfirmed` es lo que queda cuando el envío salió pero no se ha
   * podido releer: es el estado honesto mientras el despliegue no exponga la
   * lectura.
   */
  status: 'sent' | 'sent_unconfirmed' | 'no_url' | 'network_error' | 'sesion_invalida' | 'rechazado';
  /** Lo que el servidor anotó tras corregir; puede diferir de lo que calculó el navegador */
  correccionServidor?: { score: number; correctCount: number; totalQuestions: number };
  /** Anotado sin claves publicadas: el servidor lo recorrige al publicarlas */
  verificacionPendiente?: boolean;
  /** Código de rechazo del servidor (p. ej. «correccion_no_verificable») */
  codigo?: string;
}

/** AbortSignal con límite de tiempo y soporte para señal de cancelación externa. */
export function senalConLimite(ms: number, extraSignal?: AbortSignal): AbortSignal | undefined {
  if (typeof AbortController === 'undefined') return undefined;
  const c = new AbortController();
  const timer = setTimeout(() => c.abort(), ms);
  if (extraSignal) {
    if (extraSignal.aborted) {
      clearTimeout(timer);
      c.abort();
    } else {
      extraSignal.addEventListener('abort', () => {
        clearTimeout(timer);
        c.abort();
      }, { once: true });
    }
  }
  return c.signal;
}

const esperar = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/**
 * Envía el registro del intento a Google Sheets vía POST (`text/plain`, sin
 * preflight) y LEE la respuesta: así se sabe si la fila se escribió o si el
 * servidor rechazó la sesión. Si la respuesta no se puede leer, no se reenvía
 * (duplicaría la nota) y se confirma releyendo el historial.
 */
export async function submitAttemptToGoogleSheets(
  attempt: QuizRegistrationRecord
): Promise<GoogleSheetsSubmissionResult> {
  const url = getGoogleSheetsUrl();

  if (!url) {
    console.info('[GoogleSheetsService] No hay URL de Webhook configurada. El intento queda registrado solo en local.');
    return {
      success: false,
      status: 'no_url',
      message: 'No se ha configurado la URL de Google Sheets. El intento se ha guardado localmente en tu dispositivo.'
    };
  }

  await renovarSiHaceFalta();
  if (!tokenSesion()) {
    return {
      success: false,
      status: 'sesion_invalida',
      message: 'Tu sesión ha caducado. El intento queda guardado en este navegador: cierra sesión, vuelve a entrar y pulsa Reintentar.'
    };
  }
  const payload = {
    action: 'record_quiz_attempt',
    // El servidor toma de aquí el correo y el rol; studentEmail sólo cuenta
    // cuando quien envía es profesor
    sesion: tokenSesion(),
    // Identifica el intento: reenviarlo (cola, respuesta perdida) no duplica la fila
    idIntento: attempt.id,
    // Columna «Versión web»: delata navegadores con una copia antigua de la plataforma
    versionWeb: `v${COURSE_DATA_VERSION}`,
    timestamp: attempt.timestamp,
    studentName: attempt.studentName,
    studentEmail: attempt.studentEmail,
    studentDni: attempt.studentDni,
    topicId: attempt.topicId,
    topicNumber: attempt.topicNumber,
    topicTitle: attempt.topicTitle,
    modelName: attempt.modelName,
    score: attempt.score,
    correctCount: attempt.correctCount,
    totalQuestions: attempt.totalQuestions,
    evaluator: attempt.evaluator,
    evaluationMode: attempt.evaluationMode,
    // Qué opción marcó en cada pregunta: con esto el servidor corrige por su
    // cuenta y anota SU nota (score/correctCount/totalQuestions de arriba se
    // usan solo si el servidor no tiene todavía las claves)
    respuestas: attempt.evaluationMode === 'flashcards_autoevaluacion'
      ? undefined
      : (attempt.answersDetail ?? []).map(a => ({ id: a.questionId, opcion: a.selectedOptionIndex })),
    answersDetail: (attempt.answersDetail ?? []).map(a => ({
      num: a.questionNumber,
      question: a.questionText,
      selectedText: a.selectedOptionText,
      correctText: a.correctOptionText,
      isCorrect: a.isCorrect
    }))
  };

  try {
    // Apps Script responde con CORS abierto tras su redirección 302, así que la
    // respuesta se puede leer. Si aun así el navegador la bloquea, la petición
    // YA ha llegado: no se reintenta (duplicaría la nota) y se relee abajo.
    let cuerpo: any = null;
    // «ocupado»: el servidor no escribió nada (toda la clase entregando a la
    // vez), así que repetir es seguro. Máximo 2 intentos con 12s de límite para no colgar la UI.
    for (let intento = 0; intento < 2; intento++) {
      try {
        const resp = await fetch(url, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          signal: senalConLimite(12000)
        });
        cuerpo = await resp.json().catch(() => null);
      } catch {
        cuerpo = null;
      }
      if (cuerpo?.codigo !== 'ocupado') break;
      await esperar(1000 + Math.random() * 2000);
    }

    if (cuerpo?.ok) {
      const corregido = typeof cuerpo.score === 'number' && typeof cuerpo.correctCount === 'number' && typeof cuerpo.totalQuestions === 'number'
        ? { score: cuerpo.score, correctCount: cuerpo.correctCount, totalQuestions: cuerpo.totalQuestions }
        : undefined;
      const pendiente = typeof cuerpo.correccion === 'string' && cuerpo.correccion.startsWith('pendiente');
      return {
        success: true,
        status: 'sent',
        message: `Calificación registrada en la hoja oficial${cuerpo.fila ? ` (fila ${cuerpo.fila})` : ''}.`,
        correccionServidor: pendiente ? undefined : corregido,
        verificacionPendiente: pendiente
      };
    }
    if (cuerpo?.codigo === 'ocupado') {
      return {
        success: false,
        status: 'network_error',
        codigo: 'ocupado',
        message: 'El servidor está saturado. El intento queda en cola y se enviará solo en unos minutos.'
      };
    }
    if (cuerpo?.codigo === 'claves_no_publicadas' || cuerpo?.codigo === 'correccion_no_verificable') {
      return {
        success: false,
        status: 'rechazado',
        codigo: cuerpo.codigo,
        message: cuerpo.codigo === 'claves_no_publicadas'
          ? `${cuerpo.error} El intento queda en cola y se enviará solo cuando estén publicadas.`
          : `${cuerpo.error}`
      };
    }
    if (esSesionInvalida(cuerpo)) {
      return {
        success: false,
        status: 'sesion_invalida',
        message: 'El servidor no reconoce tu sesión. El intento queda guardado en este navegador: cierra sesión, vuelve a entrar y pulsa Reintentar.'
      };
    }
    if (cuerpo && cuerpo.ok === false) {
      return {
        success: false,
        status: 'network_error',
        message: `La hoja rechazó el envío: ${cuerpo.error ?? 'respuesta inesperada'}. El intento queda guardado en este navegador.`
      };
    }

    // Respuesta ilegible: la confirmación se obtiene releyendo, que no escribe nada (con 8s límite).
    const registrados = await misCalificaciones(attempt.studentEmail, 8000);
    const parseMinutos = (ts?: string): number => {
      if (!ts) return 0;
      const match = ts.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
      if (match) {
        const [, d, m, y, h, min, s] = match;
        const dt = new Date(Number(y), Number(m) - 1, Number(d), Number(h || 0), Number(min || 0), Number(s || 0));
        return Math.floor(dt.getTime() / 60000);
      }
      const parsed = Date.parse(ts);
      return !isNaN(parsed) ? Math.floor(parsed / 60000) : 0;
    };

    const tAttempt = parseMinutos(attempt.timestamp);
    const consta = registrados?.some(r => {
      if (r.idIntento && r.idIntento === attempt.id) return true;
      if (r.topicId !== attempt.topicId) return false;
      if (r.timestamp === attempt.timestamp) return true;
      const tR = parseMinutos(r.timestamp);
      return tR > 0 && tAttempt > 0 && Math.abs(tR - tAttempt) <= 1;
    });

    if (consta) {
      return {
        success: true,
        status: 'sent',
        message: 'Calificación registrada en la hoja oficial y en tu historial.'
      };
    }

    return {
      success: true,
      status: 'sent_unconfirmed',
      message: 'Calificación enviada. No se ha podido releer la hoja para confirmarlo.'
    };
  } catch (error) {
    console.error('[GoogleSheetsService] Error de red al enviar a Google Sheets:', error);
    return {
      success: false,
      status: 'network_error',
      message: 'No se pudo conectar con Google Sheets. El intento permanece guardado en tu dispositivo.'
    };
  }
}

export interface FlashcardRatingDetail {
  cardId: string;
  concept: string;
  front: string;
  rating: 'easy' | 'medium' | 'hard';
}

export interface FlashcardsRegistrationRecord {
  studentName: string;
  studentEmail: string;
  studentDni?: string;
  topicId: string;
  topicNumber: string;
  topicTitle: string;
  totalCards: number;
  easyCount: number;
  hardCount: number;
  mediumCount?: number;
  ratings: FlashcardRatingDetail[];
  timestamp?: string;
}

/**
 * Registra una sesión de autoevaluación con Flashcards en la hoja oficial de Google Sheets.
 * Mapea las valoraciones (Fácil / Difícil) al formato estructurado de Respuestas_QFDOS.
 */
export async function submitFlashcardsAttemptToGoogleSheets(
  session: FlashcardsRegistrationRecord
): Promise<GoogleSheetsSubmissionResult> {
  const total = session.totalCards || (session.ratings.length > 0 ? session.ratings.length : 1);
  const easy = session.easyCount;
  const score = Number(((easy / total) * 10).toFixed(1));
  const now = new Date();
  const formattedTimestamp =
    session.timestamp ||
    now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
      ' ' +
      now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const record: QuizRegistrationRecord = {
    id: `fc_rec_${Date.now()}`,
    studentName: session.studentName || 'Estudiante QFDOS',
    studentEmail: session.studentEmail || 'sin-email@ugr.es',
    studentDni: session.studentDni || '',
    evaluator: session.studentName ? `${session.studentName} (Autoevaluación)` : 'Autoevaluación Flashcards',
    evaluationMode: 'flashcards_autoevaluacion',
    topicId: session.topicId,
    topicNumber: session.topicNumber,
    topicTitle: session.topicTitle,
    modelName: 'Flashcards: Autoevaluación (Fácil / Difícil)',
    score: score,
    correctCount: easy,
    totalQuestions: total,
    timestamp: formattedTimestamp,
    answersDetail: session.ratings.map((r, idx) => ({
      questionId: r.cardId,
      questionNumber: idx + 1,
      questionText: `${r.concept} · ${r.front}`,
      selectedOptionIndex: r.rating === 'easy' ? 0 : r.rating === 'hard' ? 2 : 1,
      selectedOptionText: r.rating === 'easy' ? 'Fácil' : r.rating === 'hard' ? 'Difícil' : 'Regular',
      correctOptionIndex: 0,
      correctOptionText: 'Fácil',
      isCorrect: r.rating === 'easy',
      explanation: r.front || ''
    }))
  };

  return submitAttemptToGoogleSheets(record);
}


// ==========================================================================
// Historial propio
//
// Sin esto, «Mis Calificaciones» sólo enseña lo hecho en ESTE navegador: el
// alumno entra desde el móvil con la misma cuenta y no ve los intentos que
// hizo en el portátil. Aquí se recuperan de la hoja, filtrados por correo.
// ==========================================================================

const CACHE_CALIFICACIONES = 'qfdos_calificaciones_remotas_';

export function getCachedCalificaciones(email: string): QuizRegistrationRecord[] | null {
  const norm = (email || '').toLowerCase().trim();
  if (!norm) return null;
  try {
    const raw = localStorage.getItem(`${CACHE_CALIFICACIONES}${norm}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function setCachedCalificaciones(email: string, registros: QuizRegistrationRecord[]): void {
  const norm = (email || '').toLowerCase().trim();
  if (!norm) return;
  try {
    localStorage.setItem(`${CACHE_CALIFICACIONES}${norm}`, JSON.stringify(registros));
  } catch {
    // cuota del navegador llena: se sigue funcionando sin caché
  }
}

/** Fila tal y como la devuelve el Apps Script. */
interface FilaCalificacion {
  id?: string;
  fila?: number;
  timestamp?: string;
  studentName?: string;
  studentEmail?: string;
  studentDni?: string;
  topicId?: string;
  topicTitle?: string;
  modelName?: string;
  score?: number;
  correctCount?: number;
  totalQuestions?: number;
  evaluationMode?: string;
  evaluator?: string;
  answersDetail?: unknown;
  idIntento?: string;
  verificacionPendiente?: boolean;
}

/**
 * Intentos registrados en la hoja a nombre de un correo.
 *
 * Devuelve `null` cuando no se ha podido hablar con la hoja, para poder
 * distinguir «no hay intentos» de «no lo sabemos». Si el despliegue todavía
 * no expone la lectura, cae en la última copia conocida.
 */
/** Las flashcards son repaso, no evaluación: sus registros no son calificaciones. */
export function esIntentoDeTest(r: { evaluationMode?: string; modelName?: string }): boolean {
  return r.evaluationMode !== 'flashcards_autoevaluacion' && !/^flashcards/i.test(r.modelName || '');
}

export type MotivoLectura = 'sesion_invalida' | 'tiempo' | 'servidor' | 'red' | 'sin_sesion';

export interface LecturaCalificaciones {
  /** null solo si no hay nada que enseñar (ni de la hoja ni de la copia local) */
  registros: QuizRegistrationRecord[] | null;
  /** Presente cuando NO se ha podido leer la hoja y lo devuelto es, como mucho, una copia vieja */
  motivo?: MotivoLectura;
}

const LIMITE_LECTURA_MS = 20000;

function aRegistros(cuerpo: { intentos: FilaCalificacion[] }, norm: string): QuizRegistrationRecord[] {
  // Solo los test cuentan como calificación: las filas antiguas de flashcards se descartan
  return cuerpo.intentos.filter(f => esIntentoDeTest(f)).map(f => ({
    id: f.id || `sheet_${f.fila ?? Math.random()}`,
    studentEmail: f.studentEmail || norm,
    studentName: f.studentName || '',
    studentDni: f.studentDni || '',
    evaluator: f.evaluator || '',
    evaluationMode: f.evaluationMode === 'docente_sesion' ? 'docente_sesion' : 'alumno_evaluado',
    topicId: f.topicId || '',
    topicTitle: f.topicTitle || '',
    modelName: f.modelName || '',
    score: Number(f.score) || 0,
    correctCount: Number(f.correctCount) || 0,
    totalQuestions: Number(f.totalQuestions) || 0,
    timestamp: f.timestamp || '',
    idIntento: f.idIntento || undefined,
    verificacionPendiente: f.verificacionPendiente === true || undefined,
    // El desglose pregunta a pregunta queda reservado al profesorado, así
    // que no se reconstruye aquí aunque la hoja lo guarde.
    answersDetail: []
  }));
}

/**
 * Lee la hoja con un límite de tiempo y UN reintento si se agota el tiempo o
 * falla la red. Una cancelación pedida por quien llama (AbortError por su
 * señal) no se reintenta ni se reporta como fallo.
 */
async function leerUnaVez(url: string, norm: string, sesion: string, timeoutMs: number, signal?: AbortSignal, tema?: 'tema-09'|'tema-10'):
  Promise<{ ok: true; registros: QuizRegistrationRecord[] } | { ok: false; motivo: MotivoLectura }> {
  const timeoutPropio = new AbortController();
  const timer = setTimeout(() => timeoutPropio.abort(), timeoutMs);
  const alAbortarFuera = () => timeoutPropio.abort();
  if (signal) {
    if (signal.aborted) alAbortarFuera();
    else signal.addEventListener('abort', alAbortarFuera, { once: true });
  }
  try {
    const resp = await fetch(
      `${url}?accion=misCalificaciones&email=${encodeURIComponent(norm)}` +
        `&sesion=${encodeURIComponent(sesion)}&t=${Date.now()}` + (tema ? `&tema=${encodeURIComponent(tema)}` : ''),
      { method: 'GET', redirect: 'follow', signal: timeoutPropio.signal }
    );
    if (!resp.ok) return { ok: false, motivo: 'servidor' };
    const cuerpo = await resp.json().catch(() => null);
    if (esSesionInvalida(cuerpo)) return { ok: false, motivo: 'sesion_invalida' };
    if (!cuerpo?.ok || !Array.isArray(cuerpo.intentos)) return { ok: false, motivo: 'servidor' };
    return { ok: true, registros: aRegistros(cuerpo, norm) };
  } catch (err) {
    if (signal?.aborted) throw err; // cancelación de quien llama, no es un fallo de lectura
    const motivo: MotivoLectura = (err as { name?: string })?.name === 'AbortError' ? 'tiempo' : 'red';
    return { ok: false, motivo };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', alAbortarFuera);
  }
}

export async function leerCalificaciones(email: string, timeoutMs: number = LIMITE_LECTURA_MS, signal?: AbortSignal, tema?: 'tema-09'|'tema-10'): Promise<LecturaCalificaciones> {
  const norm = (email || '').toLowerCase().trim();
  const cacheScope=tema ? `${norm}:${tema}` : norm;
  const url = getGoogleSheetsUrl();
  if (!norm || !url) return { registros: null, motivo: 'red' };
  const sesion = tokenSesion();
  if (!sesion) return { registros: getCachedCalificaciones(cacheScope), motivo: 'sin_sesion' };

  let res = await leerUnaVez(url, norm, sesion, timeoutMs, signal, tema);
  if (!res.ok && (res.motivo === 'tiempo' || res.motivo === 'red')) {
    res = await leerUnaVez(url, norm, sesion, timeoutMs, signal, tema); // un reintento
  }
  if (res.ok) {
    setCachedCalificaciones(cacheScope, res.registros);
    return { registros: res.registros };
  }
  // Sesión caducada: la copia vieja no se presenta como lista actual.
  if (res.motivo === 'sesion_invalida') return { registros: null, motivo: res.motivo };
  return { registros: getCachedCalificaciones(cacheScope), motivo: res.motivo };
}

/** Compatibilidad: null cuando no se ha podido leer la hoja (con o sin copia local). */
export async function misCalificaciones(email: string, timeoutMs: number = LIMITE_LECTURA_MS, signal?: AbortSignal): Promise<QuizRegistrationRecord[] | null> {
  const r = await leerCalificaciones(email, timeoutMs, signal);
  return r.registros;
}

/**
 * Código oficial de Google Apps Script listo para copiar y pegar en la hoja del
 * docente. Se importa del propio fichero .gs para que no haya dos copias que
 * puedan divergir.
 */
export const GOOGLE_APPS_SCRIPT_TEMPLATE = calificacionesGs.trim();

