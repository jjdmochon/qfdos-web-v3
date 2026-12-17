import { renovarSiHaceFalta, tokenSesion, getSesion } from './sesion';
import { OFICIAL_SHEETS_WEBHOOK_URL, senalConLimite } from './googleSheetsService';

const CMS = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
export const MODELOS_T9 = ['1', '2', '3', 'D'] as const;
export type ModeloT9 = typeof MODELOS_T9[number];
export type FiguraT9 = { alt: string; asset: string };
export type PreguntaT9 = {id:string; numero:number; enunciado:string; figuras:FiguraT9[]; opciones:{texto:string;figuras:FiguraT9[]}[]};
export type CuadernilloT9 = {rev:string; modelo:ModeloT9; preguntas:PreguntaT9[]; imagenes:Record<string, {mime:'image/png';base64:string}>};
export type NotaT9 = {score:number;puntos:number;correctCount:number;mistakes:number;blanks:number;totalQuestions:15;fila?:number;registrada:boolean};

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
export async function estadoTema9Test(signal?:AbortSignal):Promise<{rev:string;evaluado:boolean} | null> {
  if (!CMS) return null;
  const [banco,nota]=await Promise.all([llamada(`${CMS}?accion=tema9Banco`,{op:'estado'},signal),llamada(OFICIAL_SHEETS_WEBHOOK_URL,{action:'tema9TestEstado'},signal)]);
  return typeof banco?.revision==='string' && banco.revision===nota?.revision ? {rev:banco.revision,evaluado:nota?.evaluado!==false} : null;
}
const FIG=/^[A-Za-z0-9_]+\.png$/;
function figuras(x:unknown,im:Record<string,{mime:'image/png';base64:string}>):x is FiguraT9[] {
  return Array.isArray(x)&&x.every(y=>typeof y?.alt==='string'&&typeof y.asset==='string'&&FIG.test(y.asset)&&Object.prototype.hasOwnProperty.call(im,y.asset));
}
export async function cuadernilloTema9(modelo:ModeloT9,rev:string,signal?:AbortSignal):Promise<CuadernilloT9 | null> {
  if (!CMS) return null;
  const d=await llamada(`${CMS}?accion=tema9Banco`,{op:'modelo',modelo,revision:rev},signal);
  if (!d || d.revision!==rev || d.modelo!==modelo) return null;
  const im=d.imagenes as CuadernilloT9['imagenes'];
  const q=d.preguntas as PreguntaT9[];
  if (!im || Object.entries(im).some(([k,v])=>!FIG.test(k)||v?.mime!=='image/png'||typeof v.base64!=='string'||!/^iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(v.base64))) return null;
  if (!Array.isArray(q)||q.length!==15||q.some((x,i)=>x.numero!==1+i||x.id!==`t9-${modelo.toLowerCase()}-${String(i+1).padStart(2,'0')}`||typeof x.enunciado!=='string'||!figuras(x.figuras,im)||!Array.isArray(x.opciones)||x.opciones.length!==4||x.opciones.some(o=>typeof o.texto!=='string'||!figuras(o.figuras,im)))) return null;
  return {rev,modelo,preguntas:q,imagenes:im};
}
export async function entregarTema9(c:CuadernilloT9,selecciones:Record<string,number>,idIntento:string,name:string,signal?:AbortSignal):Promise<NotaT9 | null> {
  const d=await llamada(OFICIAL_SHEETS_WEBHOOK_URL,{action:'tema9TestEntrega',revision:c.rev,modelo:c.modelo,idIntento,studentName:name,respuestas:c.preguntas.map(x=>({id:x.id,opcion:selecciones[x.id]??-1}))},signal);
  if (!d) return null;
  const n=d as unknown as NotaT9;
  const registrada=d.registrada!==false;
  const filaValida=registrada ? typeof n.fila==='number'&&Number.isInteger(n.fila)&&n.fila>=2 : n.fila===undefined;
  return n.totalQuestions===15 && filaValida && Number.isFinite(n.score)&&n.score>=0&&n.score<=10 && [n.correctCount,n.mistakes,n.blanks].every(x=>Number.isInteger(x)&&x>=0&&x<=15) && n.correctCount+n.mistakes+n.blanks===15 && n.puntos===n.correctCount-n.mistakes*.25 ? {...n,registrada} : null;
}
