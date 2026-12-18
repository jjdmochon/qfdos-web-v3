import {getSesion} from './sesion';
import {consultarT9, type LecturaT9} from './lecturaT9';
import {senalConLimite} from './googleSheetsService';
import {recurso} from './rutas';

type Familia = 'fichas';
const CMS = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
const REV = 't9-estudio-v1';
const BASE = `estudio/tema-09/${REV}/`;
const BIN = /^fichas\/[A-Za-z0-9_.-]+\.bin$/;
const cod = new TextEncoder(), dec = new TextDecoder('utf-8', {fatal:true});
const vence = 10 * 60 * 1000;
type Acceso = {email:string; hasta:number; claves:Partial<Record<Familia,CryptoKey>>};
let acceso: Acceso | undefined;
const cargados = new Map<string,Promise<ArrayBuffer>>();
let secuencia=0;

export function limpiarCDNT9() {
  ++secuencia; acceso=undefined; cargados.clear();
}
function vigente() {
  if (acceso && (getSesion()?.email!==acceso.email || Date.now()>=acceso.hasta)) limpiarCDNT9();
  return acceso;
}
async function importar(value: unknown) {
  if(typeof value!=='string'||!/^[A-Za-z0-9+/]{43}=$/.test(value)) return undefined;
  const decoded=atob(value);
  if(decoded.length!==32 || btoa(decoded)!==value) return undefined;
  return crypto.subtle.importKey('raw',Uint8Array.from(decoded,c=>c.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt']);
}
export async function autorizarCDNT9(signal:AbortSignal):Promise<LecturaT9<{fichas:true}>> {
  const email=getSesion()?.email, previo=vigente();
  if(signal.aborted || !email || !CMS) return {estado:'denegada'};
  if(previo?.claves.fichas) return {estado:'lista',datos:{fichas:true}};
  const numero=++secuencia;
  const d=await consultarT9(`${CMS}?accion=tema9FichasCDN`,{revision:REV},signal);
  if(signal.aborted||numero!==secuencia||getSesion()?.email!==email) return {estado:'denegada'};
  if(d.estado!=='lista')return d;
  if(d.datos.revision!==REV)return {estado:'denegada'};
  const fichas=await importar(d.datos.fichas).catch(()=>undefined);
  if(signal.aborted||numero!==secuencia||getSesion()?.email!==email||!fichas) return {estado:'denegada'};
  acceso={email,hasta:Math.min(Date.now()+vence,(getSesion()?.caduca??0)*1000),claves:{fichas}};
  return {estado:'lista',datos:{fichas:true}};
}
async function descifrar(familia:Familia, nombre:string, max:number, signal?:AbortSignal) {
  const a=vigente(), k=a?.claves[familia], ruta=`${familia}/${nombre}.bin`;
  if(!k || !a || !BIN.test(ruta)||ruta.includes('..')||signal?.aborted) return null;
  let prom=cargados.get(ruta);
  if(!prom) {
    prom=(async()=>{
      const r=await fetch(recurso(BASE+ruta),{method:'GET',credentials:'omit',cache:'default',signal:senalConLimite(16000)});
      if(!r.ok || r.headers.get('content-type')?.startsWith('text/html')) throw Error('archivo');
      const b=new Uint8Array(await r.arrayBuffer());
      if(b.length<29 || b.length>max+28 || vigente()!==a) throw Error('sesion/revision');
      return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:cod.encode(`qfdos/${REV}/${ruta}`),tagLength:128},k,b.subarray(12));
    })();
    cargados.set(ruta,prom);
  }
  try {
    const b=await prom;
    return !signal?.aborted&&vigente()===a?b:null;
  } catch {
    if(cargados.get(ruta)===prom)cargados.delete(ruta);
    return null;
  }
}
export async function textoCDNT9(familia:Familia,nombre:string,signal?:AbortSignal):Promise<Record<string,unknown>|null> {
  const b=await descifrar(familia,nombre,40000,signal);
  try {return b?JSON.parse(dec.decode(b)):null;}catch{return null;}
}
export async function pngCDNT9(familia:Familia,nombre:string,signal?:AbortSignal) {
  if(!/^[A-Za-z0-9_-]+\.png$/.test(nombre))return null;
  const b=await descifrar(familia,nombre,300000,signal);
  if(!b)return null;
  const bytes=new Uint8Array(b);
  if(![137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))return null;
  let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return {mime:'image/png' as const,base64:btoa(raw)};
}
