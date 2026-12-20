import {consultarT9} from './lecturaT9';
import {senalConLimite} from './googleSheetsService';
import {recurso} from './rutas';
import {getSesion} from './sesion';
import type {CuadernilloT10,ModeloT10} from './tema10Test';
import {leerPaqueteT9} from './tema9TestCDN';

const CMS=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const cdnT10=import.meta.env.VITE_T10_CDN==='1';
const FORMATO='t10-test-v1';
const cod=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
type Parte='primera'|'resto';
export type PaquetesT10={leer:(parte:Parte,esperadas:string[])=>Promise<CuadernilloT10['imagenes']>};

export async function abrirModeloT10CDN(modelo:ModeloT10,rev:string,signal?:AbortSignal) {
  const email=getSesion()?.email;
  if(!cdnT10||!CMS||!email||rev!=='T10-r6'||!globalThis.crypto?.subtle||signal?.aborted)return null;
  const ruta=`estudio/tema-10/${FORMATO}/${rev}/${modelo}/`;
  const verificar=()=>{if(signal?.aborted||getSesion()?.email!==email)throw Error('sesión');};
  const descargar=async(archivo:string,limite:number,priority:'high'|'low')=>{
    const r=await fetch(recurso(`${ruta}${archivo}.bin`),{credentials:'omit',cache:'default',signal:senalConLimite(16000,signal),priority});
    if(!r.ok||r.headers.get('content-type')?.startsWith('text/html'))throw Error('archivo no disponible');
    const bytes=new Uint8Array(await r.arrayBuffer());
    if(bytes.length<30||bytes.length>limite+28)throw Error('tamaño del paquete');
    return bytes;
  };
  // Los datos cifrados no llevan credenciales; la clave sigue en el banco.
  // No se descarga nada de los otros modelos y el resto espera a la primera pregunta.
  const clave=consultarT9(`${CMS}?accion=tema10Banco`,{op:'claveCDN',modelo,revision:rev,formato:FORMATO},signal,12000).then(async d=>{
    verificar();
    if(d.estado!=='lista'||d.datos.revision!==rev||d.datos.modelo!==modelo||d.datos.formato!==FORMATO)throw Error('sin acceso CDN');
    const k=d.datos.clave;
    if(typeof k!=='string'||!/^[A-Za-z0-9+/]{43}=$/.test(k))throw Error('clave CDN');
    const bytes=atob(k);
    if(bytes.length!==32||btoa(bytes)!==k)throw Error('clave CDN');
    return crypto.subtle.importKey('raw',Uint8Array.from(bytes,c=>c.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt']);
  });
  const descifrar=async(archivo:string,datos:Promise<Uint8Array>)=>{
    const [k,b]=await Promise.all([clave,datos]);verificar();
    const buffer=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:cod.encode(`qfdos/${ruta}${archivo}.bin`),tagLength:128},k,b.subarray(12));
    verificar();return buffer;
  };
  let primera:Promise<ArrayBuffer|null>|undefined;
  try {
    const datos:unknown=JSON.parse(dec.decode(await descifrar('texto',descargar('texto',160000,'high'))));
    if(!datos||typeof datos!=='object')return null;
    const paquetes:PaquetesT10={leer:async(parte,esperadas)=>{
      if(!esperadas.length)return {};
      const b=parte==='primera'?await (primera??=descifrar('primera',descargar('primera',1500000,'high')).catch(()=>null)):await descifrar('resto',descargar('resto',2000000,'low'));
      verificar();if(!b)throw Error('figuras no disponibles');
      return leerPaqueteT9(b,esperadas);
    }};
    return {datos:datos as Record<string,unknown>,paquetes};
  } catch { return null; }
}
