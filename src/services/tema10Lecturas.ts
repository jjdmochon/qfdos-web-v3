import {consultarT9, type LecturaT9} from './lecturaT9';
import {getSesion} from './sesion';

const cms=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
export const revisionRecursosT10='T10-r6';
export type FichaEstudioT10 = {id:string; concept:string; front:string; back:string; structures:{name:string; asset:string}[]};
const contexto=()=>{const s=getSesion();return s?`${s.email}:${s.rol}`:'';};

type Memo<T>={scope:string; controlador:AbortController; lectura:Promise<T>; hasta:number};
let estado:Memo<LecturaT9<Record<string,unknown>>>|null=null;
let fichas:Memo<FichaEstudioT10[]|null>|null=null;
const VIDA_TEXTO_T10=2*60*1000;
const denegada={estado:'denegada'} as const;

/** Ambas entradas piden el mismo estado autenticado; comparten exclusivamente la lectura en curso. */
export async function estadoRecursosT10(signal?:AbortSignal):Promise<LecturaT9<Record<string,unknown>>> {
  const scope=contexto();
  if (!scope || !cms || signal?.aborted) return denegada;
  if (estado?.scope!==scope || estado.controlador.signal.aborted || estado.hasta<Date.now()) {
    estado?.controlador.abort();
    const controlador=new AbortController();
    const lectura=consultarT9(`${cms}?accion=tema10Recursos`,{op:'estado',revision:revisionRecursosT10},controlador.signal,33000);
    const act={scope,controlador,lectura,hasta:Infinity}; estado=act;
    void lectura.then(r=>{if(estado===act){if(r.estado==='lista')act.hasta=Date.now()+8000;else estado=null;}});
  }
  const r=await estado.lectura;
  return signal?.aborted || contexto()!==scope ? denegada : r;
}

function esFicha(f:unknown):f is FichaEstudioT10 {
  if(!f||typeof f!=='object')return false;
  const x=f as FichaEstudioT10;
  return [x.id,x.concept,x.front,x.back].every(v=>typeof v==='string'&&v.length>0) && Array.isArray(x.structures) &&
    x.structures.every(a=>a&&typeof a.name==='string'&&typeof a.asset==='string');
}

/** Se calienta después de la apertura autorizada; nunca se escribe en disco ni se comparte entre sesiones. */
export async function textoRecursosT10(signal?:AbortSignal):Promise<FichaEstudioT10[]|null> {
  const scope=contexto();
  if(!scope||!cms||signal?.aborted)return null;
  if(fichas?.scope!==scope || fichas.controlador.signal.aborted || fichas.hasta<Date.now()){
    fichas?.controlador.abort();
    const controlador=new AbortController();
    const lectura=consultarT9(`${cms}?accion=tema10Recursos`,{op:'fichasTexto',revision:revisionRecursosT10},controlador.signal,33000).then(r=>{
      if(r.estado!=='lista'||r.datos.revision!==revisionRecursosT10)return null;
      const cards=r.datos.cards;
      return Array.isArray(cards)&&cards.length===20&&cards.every(esFicha)&&new Set(cards.map(c=>c.id)).size===20 ? cards : null;
    });
    const act={scope,controlador,lectura,hasta:Infinity};fichas=act;
    void lectura.then(r=>{if(fichas===act){if(r)act.hasta=Date.now()+VIDA_TEXTO_T10;else fichas=null;}});
  }
  const resultado=await fichas.lectura;
  return signal?.aborted || contexto()!==scope ? null : resultado;
}

export function limpiarTextoRecursosT10() {
  fichas?.controlador.abort(); fichas=null;
}

export function limpiarPrecargaRecursosT10() {
  limpiarTextoRecursosT10();
  estado?.controlador.abort(); estado=null;
}
