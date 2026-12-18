// Solo consultas de disponibilidad de T9. Nunca usar para enviar intentos.
import {getSesion, renovarSiHaceFalta, tokenSesion} from './sesion';
import {senalConLimite} from './googleSheetsService';
export type LecturaT9<T> = {estado:'lista';datos:T} | {estado:'denegada'|'temporal'};
const TEMPORALES=new Set([408, 500, 502, 503, 504]);
export async function consultarT9(url:string,cuerpo:object,signal?:AbortSignal,ms=28000):Promise<LecturaT9<Record<string,unknown>>> {
  const email=getSesion()?.email;
  const vigente=()=>!signal?.aborted&&getSesion()?.email===email;
  if(!url||!email||!vigente())return {estado:'denegada'};
  const lectura=async():Promise<LecturaT9<Record<string,unknown>>>=>{
    try {
      await renovarSiHaceFalta();
      const sesion=tokenSesion();
      if(!sesion||!vigente())return {estado:'denegada'};
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...cuerpo,sesion}),credentials:'omit',redirect:'follow',cache:'no-store',signal:senalConLimite(ms,signal)});
      if(!vigente())return {estado:'denegada'};
      if(!r.ok)return {estado:TEMPORALES.has(r.status)?'temporal':'denegada'};
      const d=await r.json();
      if(!vigente()||d?.ok!==true)return {estado:'denegada'};
      return {estado:'lista',datos:d as Record<string,unknown>};
    } catch {return {estado:vigente()?'temporal':'denegada'};}
  };
  const primero=await lectura();
  if(primero.estado!=='temporal'||!vigente())return primero;
  await new Promise<void>(r=>setTimeout(r,450+Math.floor(Math.random()*450)));
  return vigente()?lectura():{estado:'denegada'};
}
