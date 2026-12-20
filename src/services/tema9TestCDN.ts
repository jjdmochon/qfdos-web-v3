import {consultarT9} from './lecturaT9';
import {senalConLimite} from './googleSheetsService';
import {recurso} from './rutas';
import {getSesion} from './sesion';
import type {CuadernilloT9,ModeloT9} from './tema9Test';

const CMS=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const cdnT9=import.meta.env.VITE_T9_CDN==='1';
const FORMATO='t9-test-v1';
const cod=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const firmaPNG=[137,80,78,71,13,10,26,10];
const nombrePNG=/^[A-Za-z0-9_]+\.png$/;
type Parte='primera'|'resto';
export type PaquetesT9={leer:(parte:Parte,esperadas:string[])=>Promise<CuadernilloT9['imagenes']>};

// Formato: uint16 número de PNG; por cada PNG, uint16 largo del nombre,
// uint32 largo del PNG (ambos big-endian), nombre ASCII, PNG original.
export function leerPaqueteT9(buffer:ArrayBuffer,esperadas:string[]):CuadernilloT9['imagenes'] {
  const bytes=new Uint8Array(buffer),view=new DataView(buffer);
  const claves=new Set(esperadas),salida:CuadernilloT9['imagenes']={};
  if(bytes.length<2 || view.getUint16(0)!==claves.size)throw Error('cantidad de figuras');
  let i=2;
  for(let n=0;n<esperadas.length;n++){
    if(i+6>bytes.length)throw Error('cabecera de figura');
    const largoNombre=view.getUint16(i),largoPNG=view.getUint32(i+2);i+=6;
    if(largoNombre>128||largoPNG<8||largoPNG>300000||i+largoNombre+largoPNG>bytes.length)throw Error('tamaño de figura');
    const nombre=dec.decode(bytes.subarray(i,i+largoNombre));i+=largoNombre;
    if(!nombrePNG.test(nombre)||!claves.delete(nombre)||!firmaPNG.every((b,j)=>bytes[i+j]===b))throw Error('figura inesperada');
    let raw='';for(let j=i;j<i+largoPNG;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,Math.min(j+8192,i+largoPNG)));
    salida[nombre]={mime:'image/png',base64:btoa(raw)};i+=largoPNG;
  }
  if(i!==bytes.length||claves.size)throw Error('paquete incompleto');
  return salida;
}

export async function abrirModeloT9CDN(modelo:ModeloT9,rev:string,signal?:AbortSignal) {
  const email=getSesion()?.email;
  if(!cdnT9||!CMS||!email||!/^\d{8}-r\d+$/.test(rev)||!globalThis.crypto?.subtle||signal?.aborted)return null;
  const ruta=`estudio/tema-09/${FORMATO}/${rev}/${modelo}/`;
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
  const clave=consultarT9(`${CMS}?accion=tema9Banco`,{op:'claveCDN',modelo,revision:rev,formato:FORMATO},signal,12000).then(async d=>{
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
    const paquetes:PaquetesT9={leer:async(parte,esperadas)=>{
      if(!esperadas.length)return {};
      const b=parte==='primera'?await (primera??=descifrar('primera',descargar('primera',1500000,'high')).catch(()=>null)):await descifrar('resto',descargar('resto',2000000,'low'));
      verificar();if(!b)throw Error('figuras no disponibles');
      return leerPaqueteT9(b,esperadas);
    }};
    return {datos:datos as Record<string,unknown>,paquetes};
  } catch { return null; }
}
