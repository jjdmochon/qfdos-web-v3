import {useEffect, useState} from 'react';
import type {QuizRegistrationRecord} from '../data/qfdosData';
import {esIntentoDeTest, leerCalificaciones} from './googleSheetsService';
import {getSesion} from './sesion';

type Tema = 'tema-09' | 'tema-10';
const norm = (s: string) => s.trim().toLowerCase();
const clavesLegacy = ['qfdos_test_registration_records', 'qfdos_v2_quiz_attempts'];
const clave = (tema: Tema, email: string) => `qfdos_historial_propio_v1:${tema}:${norm(email)}`;
export type FilaHistorial = { registro: QuizRegistrationRecord; origen: 'oficial' | 'navegador' };

type Historial = { clave: string; fase: 'cargando' | 'lista' | 'error'; filas: FilaHistorial[] };
const leer = (k: string): QuizRegistrationRecord[] => {
  try { const raw = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(raw) ? raw : []; }
  catch { return []; }
};
function valido(r: QuizRegistrationRecord, tema: Tema): boolean {
  return !!r && r.topicId === tema && typeof r.id === 'string' && !!r.id && typeof r.modelName === 'string' && !!r.modelName &&
    typeof r.studentEmail === 'string' && typeof r.timestamp === 'string' && typeof r.score === 'number' &&
    Number.isFinite(r.score) && r.score >= 0 && r.score <= 10 && esIntentoDeTest(r);
}
function propio(r: QuizRegistrationRecord, tema: Tema, email: string): boolean {
  return valido(r, tema) && norm(r.studentEmail) === norm(email);
}
function mismo(a: QuizRegistrationRecord, b: QuizRegistrationRecord) {
  if (a.id === b.id || (a.idIntento && [b.id,b.idIntento].includes(a.idIntento)) || (b.idIntento && b.idIntento === a.id)) return true;
  return !!a.timestamp && a.timestamp === b.timestamp && a.topicId === b.topicId && norm(a.studentEmail) === norm(b.studentEmail) && a.modelName === b.modelName && a.score === b.score;
}
export function combinarHistorialPropio(tema: Tema, email: string, oficiales: QuizRegistrationRecord[], locales: QuizRegistrationRecord[]): FilaHistorial[] {
  const filas: FilaHistorial[] = [];
  // El servidor ya autorizó estas filas (pueden incluir alias). En el navegador
  // exigimos correo exacto; no deducimos alias a partir de nombres ni registros.
  for (const r of oficiales.filter(x=>valido(x,tema))) if (!filas.some(f=>mismo(f.registro,r))) filas.push({registro:r,origen:'oficial'});
  for (const r of locales.filter(x=>propio(x,tema,email))) if (!filas.some(f=>mismo(f.registro,r))) filas.push({registro:r,origen:'navegador'});
  return filas.sort((a,b)=>(Date.parse(b.registro.timestamp)||0)-(Date.parse(a.registro.timestamp)||0));
}
export function guardarConfirmadoEnNavegador(tema: Tema, r: QuizRegistrationRecord) {
  const actual = getSesion()?.email;
  if (!actual || !propio(r,tema,actual)) return;
  const k = clave(tema,actual);
  try {
    const dato = { id:r.id, idIntento:r.idIntento, studentEmail:actual, studentName:'', topicId:tema, modelName:r.modelName,
      score:r.score, timestamp:r.timestamp, correctCount:r.correctCount, totalQuestions:r.totalQuestions, evaluationMode:r.evaluationMode };
    localStorage.setItem(k, JSON.stringify([dato, ...leer(k).filter(x=>propio(x,tema,actual)&&!mismo(x,r))].slice(0,100)));
  } catch { /* la hoja oficial ya confirmó la entrega */ }
}

export function limpiarCopiaHistorialPropio(tema: Tema, email: string) {
  const actual = getSesion()?.email;
  if (!actual || norm(actual) !== norm(email)) return;
  // Solo la copia de intentos ya confirmados. No borrar el historial legado ni la cola.
  try { localStorage.removeItem(clave(tema, actual)); } catch { /* el navegador puede impedirlo */ }
}

export function useHistorialPropio(tema: Tema, email: string, abierto: boolean, reintento: number): Omit<Historial,'clave'> {
  const k = clave(tema,email);
  const [state,setState] = useState<Historial>({clave:'',fase:'cargando',filas:[]});
  useEffect(()=>{
    const actual = getSesion()?.email;
    if (!abierto || !actual || norm(actual)!==norm(email)) return;
    const c = new AbortController();
    const locales = [...leer(k), ...clavesLegacy.flatMap(leer)];
    const propios = combinarHistorialPropio(tema,email,[],locales);
    setState({clave:k,fase:'cargando',filas:propios});
    void leerCalificaciones(email,12000,c.signal,tema).then(r=>{
      if (c.signal.aborted || norm(getSesion()?.email || '')!==norm(email)) return;
      if (r.motivo || !r.registros) setState({clave:k,fase:'error',filas:r.motivo==='sesion_invalida'?[]:propios});
      else setState({clave:k,fase:'lista',filas:combinarHistorialPropio(tema,email,r.registros,locales)});
    }).catch(()=>{if(!c.signal.aborted&&norm(getSesion()?.email || '')===norm(email))setState({clave:k,fase:'error',filas:propios});});
    return ()=>c.abort();
  },[abierto,email,k,reintento,tema]);
  return abierto&&norm(getSesion()?.email || '')===norm(email)&&state.clave===k ? state : {fase:'cargando',filas:[]};
}
