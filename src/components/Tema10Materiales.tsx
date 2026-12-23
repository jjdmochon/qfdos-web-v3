import {estadoRecursosT10,textoRecursosT10} from '../services/tema10Lecturas';
import {ilustracionesEstaticasT10} from '../services/ilustracionesEstaticas';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {BookOpen, ExternalLink, FileText, HelpCircle, Layers, Sparkles} from 'lucide-react';
import {TopicResourceCard, TopicResourceGrid} from './TopicResourceGrid';
import {consultarT9} from '../services/lecturaT9';
import {recurso as rutaRecurso} from '../services/rutas';
import {archivoLibroTema10} from './LibroTema10Pagina';
const base=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const rev='T10-r6';
type Status={ok:true;revision:string;abierto:boolean;apuntes:string;presentacion:string;notebook:string|null;fichas:number;cartas:number;audio:boolean;libro:boolean};
type EstadoRecursos = {fase:'cargando'|'cerrado'|'error'} | {fase:'lista'; datos:Status};
type Ficha={id:string;concept:string;front:string;back:string;structures:{name:string;asset:string}[]};
const drive=(u:unknown)=>typeof u==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(u);
const actionStyle={width:'100%',justifyContent:'center',fontSize:'0.78rem',fontWeight:700};
export type PodcastAudioTema10 = {disponible:boolean; abrir:()=>void; cargando:boolean; listo:boolean; reintentar:boolean; controles:ReactNode};
export function Tema10Materiales({enlacesPublicos,vistaDocente,abrirTest,evaluado,reintentar,materialInicial,onConsumirMaterialInicial,onAbrirFlashcards,onAbrirCartas,tarjetaPodcast}:{enlacesPublicos:{apuntes?:string;presentacion?:string;notebook?:string};vistaDocente:boolean;abrirTest?:()=>void;evaluado?:boolean;reintentar?:()=>void;materialInicial?:'fichas'|'libro';onConsumirMaterialInicial?:()=>void;onAbrirFlashcards?:()=>void;onAbrirCartas?:()=>void;tarjetaPodcast:(audio:PodcastAudioTema10)=>ReactNode}){
 const [estado,setEstado]=useState<EstadoRecursos>({fase:'cargando'});
 const [consulta,setConsulta]=useState(0);
 const st=estado.fase==='lista'&&(estado.datos.abierto||vistaDocente)?estado.datos:null;
 const [mode,setMode]=useState<'fichas'|'cartas'|'libro'|'audio'|null>(null);
 const [cards,setCards]=useState<Ficha[]>([]),[current,setCurrent]=useState(0),[show,setShow]=useState(false),[images,setImages]=useState<Record<string,string>>({});
 const [ids,setIds]=useState<string[]>([]),[html,setHtml]=useState(''),[audio,setAudio]=useState(''),[working,setWorking]=useState(false),[err,setErr]=useState('');
 const panel=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(mode&&mode!=='audio')panel.current?.scrollIntoView({block:'nearest'});},[mode]);
 const req=useRef<AbortController|null>(null),imgreq=useRef<AbortController|null>(null),url=useRef('');
 const cancel=()=>{req.current?.abort();imgreq.current?.abort();if(url.current){URL.revokeObjectURL(url.current);url.current='';}};
 const call=async(op:string,more:object,signal:AbortSignal)=>{if(!base)return null; const out=await consultarT9(`${base}?accion=tema10Recursos`,{op,revision:rev,...more},signal,33000);return out.estado==='lista'&&out.datos.revision===rev?out.datos:null;};
 useEffect(()=>{
  const c=new AbortController();
  setEstado({fase:'cargando'});
  const leer=async()=>{
   const r=base?await estadoRecursosT10(c.signal):{estado:'temporal'} as const;
   if(c.signal.aborted)return;
   if(r.estado==='denegada'){setEstado({fase:'cerrado'});return;}
   if(r.estado==='lista'){
    const x=r.datos;
    if(x.revision===rev&&x.abierto===false&&!vistaDocente){setEstado({fase:'cerrado'});return;}
    if(x.revision===rev&&drive(x.apuntes)&&drive(x.presentacion)&&x.fichas===20&&x.cartas===21&&typeof x.abierto==='boolean'){
     setEstado({fase:'lista',datos:x as unknown as Status});return;
    }
   }
   setEstado({fase:'error'});
  };
  void leer();
  return()=>{c.abort();cancel();};
 },[consulta,vistaDocente]);
 const begin=(m:typeof mode)=>{cancel();setMode(m);setCurrent(0);setShow(false);setImages({});setHtml('');setAudio('');setCards([]);setIds([]);setErr('');setWorking(false);};
 const run=async(m:Exclude<typeof mode,null>)=>{begin(m);const c=new AbortController();req.current=c;setWorking(true);const name=m==='cartas'?'cartasIndice':m;const d:Record<string,unknown>|null=m==='fichas'?await textoRecursosT10(c.signal).then(cards=>cards?{cards}:null):await call(name,{},c.signal);if(c.signal.aborted)return;setWorking(false);if(!d){setErr('No se pudo cargar el recurso. Cierra e inténtalo otra vez.');return;}if(m==='libro'&&typeof d.html==='string'&&d.html.length<450000)setHtml(d.html);else if(m==='audio'&&d.mime==='audio/mpeg'&&typeof d.data==='string'&&d.data.length<10000000){try{const bytes=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0));url.current=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));setAudio(url.current);}catch{setErr('No se pudo reproducir el audio.');}}else if(m==='fichas'&&Array.isArray(d.cards)&&d.cards.length===20)setCards(d.cards as Ficha[]);else if(m==='cartas'&&Array.isArray(d.ids)&&d.ids.length===21&&d.ids.every(x=>typeof x==='string'&&/^\d{3}$/.test(x)))setIds(d.ids);else setErr('No se pudo verificar este recurso.');};
 const choose=async(id:string)=>{req.current?.abort(); const c=new AbortController();req.current=c;setWorking(true);setHtml('');setErr('');const d=await call('carta',{carta:id},c.signal);if(c.signal.aborted)return;setWorking(false);if(typeof d?.html==='string'&&d.html.length<180000)setHtml(d.html);else setErr('No se pudo cargar la carta.');};
 const flip=async()=>{const f=cards[current];if(!f)return;setShow(true);imgreq.current?.abort();setImages({});if(!f.structures.length)return;const c=new AbortController();imgreq.current=c;const images=await ilustracionesEstaticasT10(f.structures.map(a=>a.asset),c.signal);const d=images?{images}:c.signal.aborted?null:await call('fichasIlustraciones',{card:f.id},c.signal);if(c.signal.aborted)return;if(d&&d.images&&typeof d.images==='object')setImages(d.images as Record<string,string>);};
 const change=(n:number)=>{imgreq.current?.abort();setCurrent(n);setShow(false);setImages({});};
 const materialIniciado=useRef<typeof materialInicial>(undefined);
 useEffect(()=>{
  if(!materialInicial){materialIniciado.current=undefined;return;}
  if(!st?.abierto||materialIniciado.current===materialInicial)return;
  materialIniciado.current=materialInicial;
  onConsumirMaterialInicial?.();
  if(materialInicial==='fichas'&&onAbrirFlashcards){onAbrirFlashcards();return;}
  if(materialInicial==='fichas')void run(materialInicial);
 },[materialInicial,st,onConsumirMaterialInicial,onAbrirFlashcards,run]);
 const consultaEnCurso=estado.fase==='cargando';
 const indicador=st?'Próximamente disponible':consultaEnCurso?'Comprobando acceso…':estado.fase==='error'?'Acceso sin comprobar':'No disponible en esta sesión';
 const {apuntes,presentacion,notebook}=enlacesPublicos;
 const enlace=(href:string,texto:string,clase='btn-secondary')=><a className={`btn btn-sm ${clase}`} href={href} target="_blank" rel="noopener noreferrer" style={actionStyle}><ExternalLink size={13}/> {texto}</a>;
 const recurso=(modo:Exclude<typeof mode,null>,texto:string)=><button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={()=>void run(modo)}>{texto}</button>;
 return <TopicResourceGrid label="Materiales del Tema 10">
  {consultaEnCurso&&<p role="status" style={{gridColumn:'1 / -1',margin:0,fontSize:'0.85rem'}}>Comprobando los demás recursos del Tema 10…</p>}
  {estado.fase==='cerrado'&&<p role="status" style={{gridColumn:'1 / -1',margin:0,fontSize:'0.85rem'}}>Los demás recursos del Tema 10 requieren una sesión con acceso.</p>}
  {estado.fase==='error'&&<div style={{gridColumn:'1 / -1'}}><p role="status">No se pudo comprobar el acceso a los recursos.</p><button className="btn btn-sm btn-outline" type="button" onClick={()=>setConsulta(x=>x+1)}>Reintentar acceso a los recursos</button></div>}
  {st&&!st.abierto&&<p style={{gridColumn:'1 / -1'}}>Vista docente de revisión. No disponible al alumnado.</p>}
  <TopicResourceCard unavailable={indicador} title="1. Apuntes Oficiales (PDF)" description="QFDOS Tema 10 Apuntes.pdf" tone="teal" icon={<FileText size={17}/>} available={!!apuntes}>{apuntes&&enlace(apuntes,'Abrir en Google Drive')}</TopicResourceCard>
  <TopicResourceCard unavailable={indicador} title="2. Diapositivas (PDF)" description="Presentación oficial del Tema 10, 37 diapositivas." tone="navy" icon={<FileText size={17}/>} available={!!presentacion}>{presentacion&&enlace(presentacion,'Ver en Google Drive','btn-primary')}</TopicResourceCard>
  <TopicResourceCard unavailable={indicador} title="3. Gemini NotebookLM" description="Cuaderno de estudio con los apuntes y las diapositivas oficiales." tone="mint" icon={<Sparkles size={17}/>} available={!!notebook}>{notebook&&enlace(notebook,'Abrir NotebookLM')}</TopicResourceCard>
  {tarjetaPodcast({disponible:!!st?.audio,abrir:()=>void run('audio'),cargando:mode==='audio'&&working,listo:mode==='audio'&&!!audio&&!err,reintentar:mode==='audio'&&!!err,controles:mode==='audio'&&(
    <div id="tema10-podcast-audio" aria-label="Audio del podcast del Tema 10" style={{minWidth:0}}>
      {working&&<p role="status" style={{margin:'0 0 6px',fontSize:'0.75rem'}}>El audio se está cargando. Puede tardar unos segundos.</p>}
      {err&&<p role="alert" style={{margin:'0 0 6px',fontSize:'0.75rem',color:'var(--bad-ink)'}}>{err}</p>}
      {audio&&!err&&<audio src={audio} controls preload="metadata" aria-label="Podcast de María y Lucas" onError={()=>setErr('No se pudo reproducir el audio.')} style={{display:'block',width:'100%',maxWidth:'100%'}}/>}
      {audio&&!err&&<button type="button" className="btn btn-sm btn-outline" style={{width:'100%',marginTop:6}} onClick={()=>begin(null)}>Cerrar audio</button>}
    </div>)})}
  <TopicResourceCard unavailable={indicador} title="5. Test de Autoevaluación" description={`Cuatro modelos de 15 preguntas. ${evaluado?'El servidor corrige y registra la nota del examen.':'Práctica sin registro oficial.'}`} tone="amber" icon={<HelpCircle size={17}/>} available={!!st&&!!abrirTest}>{st&&(abrirTest?<button type="button" className="btn btn-sm btn-primary" style={actionStyle} onClick={abrirTest}>Abrir test del Tema 10</button>:reintentar?<button type="button" className="btn btn-sm btn-outline" style={actionStyle} onClick={reintentar}>Comprobar disponibilidad del test</button>:null)}</TopicResourceCard>
  <TopicResourceCard unavailable={indicador} title="6. Flashcards" description="Repaso interactivo con 20 fichas y figuras originales." tone="teal" icon={<Layers size={17}/>} available={!!st}>{st&&(onAbrirFlashcards?<button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={onAbrirFlashcards}>Practicar Flashcards (20)</button>:recurso('fichas','Practicar Flashcards (20)'))}</TopicResourceCard>
  <TopicResourceCard unavailable={indicador} title="7. Cartas de Fármacos" description="21 cartas de estructuras y fármacos del Tema 10." tone="teal" icon={<Layers size={17}/>} available={!!st}>{st&&(onAbrirCartas?<button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={onAbrirCartas}>Abrir Cartas (21)</button>:recurso('cartas','Abrir Cartas (21)'))}</TopicResourceCard>
  <TopicResourceCard unavailable={indicador} title="8. Libro interactivo 3D" description="Capítulo interactivo con las estructuras y mecanismos del Tema 10." tone="teal" icon={<BookOpen size={17}/>} available={true}>{enlace(rutaRecurso(archivoLibroTema10),'Abrir libro 3D')}</TopicResourceCard>
  {mode&&mode!=='audio'&&<div ref={panel} style={{gridColumn:'1 / -1'}}><button className="btn btn-sm btn-outline" onClick={()=>begin(null)}>Cerrar recurso</button>{working&&<p role="status">Cargando…</p>}{err&&<p role="alert">{err}</p>}
  {mode==='libro'&&html&&<iframe title="Libro interactivo 3D" srcDoc={html} sandbox="allow-scripts" style={{border:0,width:'100%',minHeight:620}}/>}
  {mode==='cartas'&&ids.length>0&&<><label>Selecciona una carta <select defaultValue="" onChange={e=>void choose(e.target.value)}><option value="" disabled>Elige una carta</option>{ids.map(id=><option value={id} key={id}>QFDOS-{id}</option>)}</select></label>{html&&<iframe title="Carta de fármaco" srcDoc={html} sandbox="" style={{border:0,width:'100%',minHeight:480}}/>}</>}
  {mode==='fichas'&&cards[current]&&<section><h4>{cards[current].concept}</h4><p>{cards[current].front}</p>{!show?<button className="btn btn-sm btn-primary" onClick={()=>void flip()}>Ver respuesta</button>:<><p>{cards[current].back}</p>{cards[current].structures.map(f=>images[f.asset]&&<figure key={f.asset}><img style={{width:'100%',maxWidth:360,background:'white'}} src={`data:image/png;base64,${images[f.asset]}`} alt={f.name}/><figcaption>{f.name}</figcaption></figure>)}</>}<p><button className="btn btn-sm btn-outline" disabled={current===0} onClick={()=>change(current-1)}>Anterior</button> {current+1}/20 <button className="btn btn-sm btn-outline" disabled={current===19} onClick={()=>change(current+1)}>Siguiente</button></p></section>}
  </div>}
 </TopicResourceGrid>;
}
