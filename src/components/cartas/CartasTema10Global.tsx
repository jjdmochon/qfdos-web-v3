import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {consultarT9} from '../../services/lecturaT9';
import cartas from '../../data/tema10CartasIndice.json';
import afinidades from '../../data/tema10CartasAFI.json';
import {CartasDeckView, type BarajaTema, type FarmacoCarta} from './CartasDeckView';

const cms=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const revision='T10-r6';
const metadatos:Record<string,{nombre:string;familia:string;formula:string;masa:number}>=cartas;
type Afinidad={pKi:number;ki:string;diana:string;especie:string;url:string};
const afiPorId:Record<string,Afinidad>=afinidades;
export const TEMA10_CARTAS={familia:'Transporte de membranas',titulo:'Transporte a través de membranas',cantidad:Object.keys(metadatos).length};
const grupos={sodio:'Canales de sodio',calcio:'Canales de calcio',potasio:'Canales de potasio',bomba:'Bomba H⁺/K⁺',comparador:'Comparador estructural'};
const grupo=(id:string)=>id==='607'?'comparador':['608','611'].includes(id)?'bomba':['604','605'].includes(id)?'potasio':Number(id)>=591&&Number(id)<=596||id==='615'?'calcio':'sodio';
const metodologia='Metodología del índice AFI: AFI = 10×pKi − 10, redondeado. Solo se usan medidas con fuente y diana explícitas; no se convierten IC50 ni EC50. La especie y el ensayo importan: estos valores no comparan eficacia. La relevancia docente no se modifica.';

type Detalle={estructura:string;accion:string;diseno:string;comparacion:string};
async function leer(op:'cartasIndice'|'carta',signal:AbortSignal,carta?:string){
  if(!cms)return null;
  const r=await consultarT9(`${cms}?accion=tema10Recursos`,{op,revision,...(carta?{carta}:{})},signal,33000);
  return r.estado==='lista'&&r.datos.revision===revision?r.datos:null;
}
function extraerCarta(id:string,d:Record<string,unknown>|null):Detalle|null{
  // El CMS v49 identifica la carta dentro del HTML; el campo de respuesta carta es opcional.
  if(!d||(d.carta!==undefined&&d.carta!==id)||typeof d.html!=='string'||d.html.length>=450000)return null;
  // Solo se leen texto y el PNG embebido de la carta certificada. No se inyecta el HTML en el documento.
  if(/\b(?:src|href)\s*=\s*['"]\s*(?:https?:|\/\/)/i.test(d.html))return null;
  const doc=new DOMParser().parseFromString(d.html,'text/html');
  if(doc.querySelector('main .id')?.textContent?.trim()!==`QFDOS-${id}`||doc.querySelector('main h1')?.textContent?.trim()!==metadatos[id].nombre)return null;
  const estructura=doc.querySelector('main figure img')?.getAttribute('src')??'';
  if(!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(estructura))return null;
  const secciones=[...doc.querySelectorAll('main h2')];
  const campo=(k:string)=>secciones.find(h=>h.textContent?.trim()===k)?.nextElementSibling;
  const accion=campo('Acción')?.textContent?.trim()??'';
  const diseno=[...(campo('Qué ver en la estructura')?.querySelectorAll('li')??[])].map(e=>e.textContent?.trim()).filter(Boolean).join(' · ');
  const comparacion=campo('Con qué compararlo')?.textContent?.trim()??'';
  return accion&&diseno&&comparacion?{estructura,accion,diseno,comparacion}:null;
}

type Cola={pendientes:Set<string>;ocupadas:Map<string,AbortController>;pedidas:Set<string>};
const nuevaCola=():Cola=>({pendientes:new Set(),ocupadas:new Map(),pedidas:new Set()});
export function CartasTema10Global({docente}:{docente:boolean}){
  const [ids,setIds]=useState<string[]|null>(null);
  const [intento,setIntento]=useState(0);
  const [estado,setEstado]=useState<'cargando'|'lista'|'error'>('cargando');
  const [detalles,setDetalles]=useState<Record<string,Detalle|false>>({});
  const cola=useRef<Cola>(nuevaCola());
  useEffect(()=>{
    const c=new AbortController();setEstado('cargando');setIds(null);
    void leer('cartasIndice',c.signal).then(r=>{
      if(c.signal.aborted)return;
      const a=r?.ids;
      if(!Array.isArray(a)||a.length!==TEMA10_CARTAS.cantidad||new Set(a).size!==a.length||!a.every(id=>typeof id==='string'&&/^\d{3}$/.test(id)&&Object.hasOwn(metadatos,id))){setEstado('error');return;}
      setIds(a);setEstado('lista');
    });
    return()=>c.abort();
  },[intento]);
  useEffect(()=>()=>{for(const c of cola.current.ocupadas.values())c.abort();cola.current=nuevaCola();},[]);
  const arrancar=useCallback(function llenarCola(){
    const q=cola.current;
    while(q.ocupadas.size<3&&q.pendientes.size){
      const id=q.pendientes.values().next().value;if(!id)return;
      const c=new AbortController();q.pendientes.delete(id);q.ocupadas.set(id,c);
      void leer('carta',c.signal,id).then(r=>{
        if(c.signal.aborted)return;
        setDetalles(d=>({...d,[id]:extraerCarta(id,r)??false}));
      }).finally(()=>{q.ocupadas.delete(id);if(cola.current===q)llenarCola();});
    }
  },[]);
  const alVerCarta=useCallback((key:string,reintentar=false)=>{
    const id=key.replace(/^qfdos-/,'');const q=cola.current;
    if(!Object.hasOwn(metadatos,id)||q.ocupadas.has(id)||q.pendientes.has(id)||q.pedidas.has(id)&&!reintentar)return;
    q.pedidas.add(id);q.pendientes.add(id);arrancar();
  },[arrancar]);
  const estadoCarta=(key:string)=>{const d=detalles[key.replace(/^qfdos-/,'')];return d===false?'error':d?'lista':'pendiente';};
  const baraja=useMemo<BarajaTema&{familia:string}>(()=>({tema:10,titulo:TEMA10_CARTAS.titulo,familia:TEMA10_CARTAS.familia,grupos,nota:metodologia,etiquetaSinDato:'sin datos',indicesVisibles:['AFI'],farmacos:(ids??[]).map(id=>{
      const m=metadatos[id],d=detalles[id]||undefined,afi=afiPorId[id];
      const f:FarmacoCarta={id:`qfdos-${id}`,nombre:m.nombre,relevancia:null,rol:'',grupo:grupo(id),badge:`QFDOS-${id}`,clase:m.familia,formula:m.formula,masa:m.masa,smiles:'',estructura:d?.estructura??'',indices:{AFI:afi?Math.round(10*afi.pKi-10):null,SEL:null,EST:null,ORA:null,SNC:null,DUR:null},accion:d?.accion??'',diseno:d?.diseno??'',examen:'',comparacion:d?.comparacion};
      if(afi)f.fuenteAFI={url:afi.url,detalle:`Ki ${afi.ki} · ${afi.diana} · ${afi.especie}`};
      return f;
    })}),[ids,detalles]);
  return <section aria-label="Colección del Tema 10">
    {estado==='cargando'&&<p role="status">Cargando las cartas del Tema 10…</p>}
    {estado==='error'&&<p role="alert">No se pudo abrir la baraja del Tema 10. <button type="button" className="btn btn-sm btn-outline" onClick={()=>setIntento(n=>n+1)}>Reintentar</button></p>}
    {ids&&<CartasDeckView tema={10} barajaAutenticada={baraja} alVerCarta={alVerCarta} estadoCarta={estadoCarta} mostrarMetodologia={docente}/>}
  </section>;
}
