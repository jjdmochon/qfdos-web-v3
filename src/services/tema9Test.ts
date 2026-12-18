import {abrirModeloT9CDN,type PaquetesT9} from './tema9TestCDN';
import {consultarT9, type LecturaT9} from './lecturaT9';
import { renovarSiHaceFalta, tokenSesion, getSesion } from './sesion';
import { OFICIAL_SHEETS_WEBHOOK_URL, senalConLimite } from './googleSheetsService';

const CMS = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
export const MODELOS_T9 = ['1', '2', '3', 'D'] as const;
export type ModeloT9 = typeof MODELOS_T9[number];
export type FiguraT9 = { alt: string; asset: string };
export type PreguntaT9 = {id:string; numero:number; enunciado:string; figuras:FiguraT9[]; opciones:{texto:string;figuras:FiguraT9[]}[]};
export type CuadernilloT9 = {rev:string; modelo:ModeloT9; preguntas:PreguntaT9[]; imagenes:Record<string, {mime:'image/png';base64:string}>};
export type RevisionItemT9 = {id:string;marcada:number;correcta:number;explicacion:string};
export type NotaT9 = {score:number;puntos:number;correctCount:number;mistakes:number;blanks:number;totalQuestions:15;fila?:number;registrada:boolean;revisionExamen?:RevisionItemT9[]};

async function llamada(url:string,datos:object,signal?:AbortSignal):Promise<Record<string,unknown> | null> {
  if (!url || signal?.aborted || !getSesion()) return null;
  const comprobada=getSesion()?.email;
  try {
    await renovarSiHaceFalta();
    const sesion=tokenSesion();
    if (!sesion || signal?.aborted || getSesion()?.email!==comprobada) return null;
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...datos,sesion}),credentials:'omit',redirect:'follow',cache:'no-store',signal:senalConLimite(37000,signal)});
    const d=await r.json().catch(()=>null);
    return d?.ok===true && getSesion()?.email===comprobada ? d as Record<string,unknown> : null;
  } catch { return null; }
}
export async function estadoTema9Test(signal?:AbortSignal):Promise<LecturaT9<{rev:string;evaluado:boolean}>> {
  if (!CMS) return {estado:'denegada'};
  const [banco,nota]=await Promise.all([consultarT9(`${CMS}?accion=tema9Banco`,{op:'estado'},signal),consultarT9(OFICIAL_SHEETS_WEBHOOK_URL,{action:'tema9TestEstado'},signal)]);
  if(banco.estado==='denegada'||nota.estado==='denegada')return {estado:'denegada'};
  if(banco.estado!=='lista'||nota.estado!=='lista')return {estado:'temporal'};
  const a=banco.datos,b=nota.datos;
  return typeof a.revision==='string'&&a.revision===b.revision&&typeof b.evaluado==='boolean'
    ? {estado:'lista',datos:{rev:a.revision,evaluado:b.evaluado}} : {estado:'denegada'};
}
const FIG=/^[A-Za-z0-9_]+\.png$/;
const imagenesValidas=(x:unknown, esperadas:string[]): x is CuadernilloT9['imagenes'] => !!x && typeof x==='object' && Object.keys(x).length===esperadas.length && esperadas.every(n=>{
  const v=(x as CuadernilloT9['imagenes'])[n];return v?.mime==='image/png' && typeof v.base64==='string' && /^iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(v.base64);
});
function validarCuadernillo(d:Record<string,unknown>|null, modelo:ModeloT9, rev:string) {
  if (!d || d.revision!==rev || d.modelo!==modelo) return null;
  const q=d.preguntas as PreguntaT9[];
  const refs=new Set<string>();
  const figuras=(x:unknown)=>Array.isArray(x)&&x.every(y=>typeof y?.alt==='string'&&typeof y.asset==='string'&&FIG.test(y.asset)&&(refs.add(y.asset),true));
  if (!Array.isArray(q)||q.length!==15||q.some((x,i)=>!x||x.numero!==1+i||x.id!==`t9-${modelo.toLowerCase()}-${String(i+1).padStart(2,'0')}`||typeof x.enunciado!=='string'||!figuras(x.figuras)||!Array.isArray(x.opciones)||x.opciones.length!==4||x.opciones.some(o=>!o||typeof o.texto!=='string'||!figuras(o.figuras)))) return null;
  const esperadas=[...refs];
  if(esperadas.length>(rev==='20261218-r3'?45:10)) return null;
  if(imagenesValidas(d.imagenes,esperadas)) return {cuadernillo:{rev,modelo,preguntas:q,imagenes:d.imagenes},esperadas:[]};
  const f=d.figuras;
  if (!Array.isArray(f)||f.length!==esperadas.length||new Set(f).size!==f.length||!esperadas.every(x=>f.includes(x))) return null;
  return {cuadernillo:{rev,modelo,preguntas:q,imagenes:{}},esperadas};
}
export async function cuadernilloTema9(modelo:ModeloT9,rev:string,signal?:AbortSignal):Promise<(NonNullable<ReturnType<typeof validarCuadernillo>> & {paquetes?:PaquetesT9})|null> {
  const cdn=await abrirModeloT9CDN(modelo,rev,signal);
  if(cdn){
    const valido=validarCuadernillo(cdn.datos,modelo,rev);
    if(valido)return {...valido,paquetes:cdn.paquetes};
  }
  if (!CMS) return null;
  const u=`${CMS}?accion=tema9Banco`;
  const d=await llamada(u,{op:'modeloTexto',modelo,revision:rev},signal);
  // Compatible con el backend anterior durante un despliegue o reversión.
  return validarCuadernillo(d??await llamada(u,{op:'modelo',modelo,revision:rev},signal),modelo,rev);
}
export async function imagenesModeloT9(modelo:ModeloT9,rev:string,esperadas:string[],signal?:AbortSignal) {
  if (!CMS) return null;
  const d=await llamada(`${CMS}?accion=tema9Banco`,{op:'imagenesModelo',modelo,revision:rev},signal);
  return d?.revision===rev && d?.modelo===modelo && imagenesValidas(d.imagenes,esperadas) ? d.imagenes : null;
}
/** Only the result of the option picked is returned. Key material never reaches the client. */
export async function corregirRespuestaEstudioT9(modelo:ModeloT9,rev:string,preguntaId:string,opcion:number,signal?:AbortSignal):Promise<boolean|null> {
  const d=await llamada(OFICIAL_SHEETS_WEBHOOK_URL,{action:'tema9TestEstudioRespuesta',revision:rev,modelo,preguntaId,opcion},signal);
  return typeof d?.correcta==='boolean' ? d.correcta : null;
}
export async function entregarTema9(c:CuadernilloT9,selecciones:Record<string,number>,idIntento:string,name:string,estudio:boolean,signal?:AbortSignal):Promise<NotaT9 | null> {
  const d=await llamada(OFICIAL_SHEETS_WEBHOOK_URL,{action:estudio?'tema9TestEstudioResultado':'tema9TestEntrega',revision:c.rev,modelo:c.modelo,idIntento,studentName:name,respuestas:c.preguntas.map(x=>({id:x.id,opcion:selecciones[x.id]??-1}))},signal);
  if (!d) return null;
  const n=d as unknown as NotaT9;
  const registrada=d.registrada!==false;
  if(estudio&&registrada) return null;
  const revisar = d.revisionExamen;
  const ids = c.preguntas.map(q=>q.id);
  const corresponde = (a:unknown): a is RevisionItemT9[] => {
    if(!Array.isArray(a)||a.length!==15||new Set(a.map(x=>x?.id)).size!==15) return false;
    return a.every(x=>x&&ids.includes(x.id)&&Number.isInteger(x.marcada)&&x.marcada>=-1&&x.marcada<=3&&Number.isInteger(x.correcta)&&x.correcta>=0&&x.correcta<=3&&typeof x.explicacion==='string'&&x.explicacion.length>=25&&x.explicacion.length<=1600)
      && a.filter(x=>x.marcada<0).length===n.blanks && a.filter(x=>x.marcada===x.correcta).length===n.correctCount;
  };
  const revisionExamen = !estudio && corresponde(revisar) ? revisar : undefined;
  const filaValida=registrada ? typeof n.fila==='number'&&Number.isInteger(n.fila)&&n.fila>=2 : n.fila===undefined;
  return n.totalQuestions===15 && filaValida && Number.isFinite(n.score)&&n.score>=0&&n.score<=10 && [n.correctCount,n.mistakes,n.blanks].every(x=>Number.isInteger(x)&&x>=0&&x<=15) && n.correctCount+n.mistakes+n.blanks===15 && n.puntos===n.correctCount-n.mistakes*.25 ? {...n,registrada,revisionExamen} : null;
}
