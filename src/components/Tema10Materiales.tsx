import {useEffect,useRef,useState} from 'react';
import {BookOpen, ExternalLink, FileText, HelpCircle, Layers, Radio, Sparkles} from 'lucide-react';
import type {ReactNode} from 'react';
import {consultarT9} from '../services/lecturaT9';
const base=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const rev='T10-r6';
type Status={ok:true;revision:string;abierto:boolean;apuntes:string;presentacion:string;notebook:string|null;fichas:number;cartas:number;audio:boolean;libro:boolean};
type Ficha={id:string;concept:string;front:string;back:string;structures:{name:string;asset:string}[]};
const drive=(u:unknown)=>typeof u==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(u);
type Color='teal'|'navy'|'mint'|'amber'|'spotify';
const cardTones:Record<Color,{back:string;ink:string;badge:string}>={
 teal:{back:'rgba(13,148,136,.14)',ink:'var(--teal-ink)',badge:'badge-teal'},
 navy:{back:'rgba(30,58,138,.12)',ink:'var(--navy-ink)',badge:'badge-navy'},
 mint:{back:'rgba(45,212,191,.22)',ink:'var(--teal-ink)',badge:'badge-teal'},
 amber:{back:'rgba(245,158,11,.16)',ink:'var(--amber)',badge:'badge-amber'},
 spotify:{back:'rgba(29,185,84,.14)',ink:'var(--ok-ink)',badge:'badge-teal'},
};
const actionStyle={width:'100%',justifyContent:'center',fontSize:'0.78rem',fontWeight:700};
function Recurso({n,titulo,detalle,color,icono,children,disponible=!!children}:{n:number;titulo:string;detalle:string;color:Color;icono:ReactNode;children?:ReactNode;disponible?:boolean}){
 const tone=cardTones[color];
 return <div className={`qfdos-card card-${color} resource-card ${disponible?'is-active':'is-inactive'}`}><div>
  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:6,marginBottom:8}}><div style={{display:'flex',alignItems:'center',gap:8}}>
  <span style={{display:'grid',placeItems:'center',flexShrink:0,width:32,height:32,borderRadius:8,background:tone.back,color:tone.ink}}>{icono}</span>
  <strong style={{fontSize:'0.88rem',color:'var(--text-title)'}}>{n}. {titulo}</strong></div>
  {disponible&&<span className={`qfdos-badge ${tone.badge}`} style={{fontSize:'0.66rem',fontWeight:700,padding:'2px 8px',whiteSpace:'nowrap'}}>✓ Disponible</span>}</div>
  <p style={{fontSize:'0.78rem',color:'var(--text-main)',marginBottom:12,lineHeight:1.45}}>{detalle}</p></div>{children||<span className="qfdos-badge badge-neutral">Próximamente disponible</span>}</div>;
}
export function Tema10Materiales({abrirTest,evaluado,reintentar,materialInicial,onConsumirMaterialInicial,onAbrirFlashcards,onAbrirCartas}:{abrirTest?:()=>void;evaluado?:boolean;reintentar?:()=>void;materialInicial?:'fichas'|'libro';onConsumirMaterialInicial?:()=>void;onAbrirFlashcards?:()=>void;onAbrirCartas?:()=>void}){
 const [st,setSt]=useState<Status|null>(null),[mode,setMode]=useState<'fichas'|'cartas'|'libro'|'audio'|null>(null);
 const [cards,setCards]=useState<Ficha[]>([]),[current,setCurrent]=useState(0),[show,setShow]=useState(false),[images,setImages]=useState<Record<string,string>>({});
 const [ids,setIds]=useState<string[]>([]),[html,setHtml]=useState(''),[audio,setAudio]=useState(''),[working,setWorking]=useState(false),[err,setErr]=useState('');
 const panel=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(mode)panel.current?.scrollIntoView({block:'nearest'});},[mode]);
 const req=useRef<AbortController|null>(null),imgreq=useRef<AbortController|null>(null),url=useRef('');
 const cancel=()=>{req.current?.abort();imgreq.current?.abort();if(url.current){URL.revokeObjectURL(url.current);url.current='';}};
 const call=async(op:string,more:object,signal:AbortSignal)=>{if(!base)return null; const out=await consultarT9(`${base}?accion=tema10Recursos`,{op,revision:rev,...more},signal,33000);return out.estado==='lista'&&out.datos.revision===rev?out.datos:null;};
 useEffect(()=>{const c=new AbortController();void call('estado',{},c.signal).then(x=>{if(!c.signal.aborted&&x&&drive(x.apuntes)&&drive(x.presentacion)&&x.fichas===20&&x.cartas===21&&typeof x.abierto==='boolean')setSt(x as unknown as Status);});return()=>{c.abort();cancel();};},[]);
 const begin=(m:typeof mode)=>{cancel();setMode(m);setCurrent(0);setShow(false);setImages({});setHtml('');setAudio('');setCards([]);setIds([]);setErr('');setWorking(false);};
 const run=async(m:Exclude<typeof mode,null>)=>{begin(m);const c=new AbortController();req.current=c;setWorking(true);const name=m==='fichas'?'fichasTexto':m==='cartas'?'cartasIndice':m;const d=await call(name,{},c.signal);if(c.signal.aborted)return;setWorking(false);if(!d){setErr('No se pudo cargar el recurso. Cierra e inténtalo otra vez.');return;}if(m==='libro'&&typeof d.html==='string'&&d.html.length<450000)setHtml(d.html);else if(m==='audio'&&d.mime==='audio/mpeg'&&typeof d.data==='string'&&d.data.length<10000000){try{const bytes=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0));url.current=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));setAudio(url.current);}catch{setErr('No se pudo reproducir el audio.');}}else if(m==='fichas'&&Array.isArray(d.cards)&&d.cards.length===20)setCards(d.cards as Ficha[]);else if(m==='cartas'&&Array.isArray(d.ids)&&d.ids.length===21&&d.ids.every(x=>typeof x==='string'&&/^\d{3}$/.test(x)))setIds(d.ids);else setErr('No se pudo verificar este recurso.');};
 const choose=async(id:string)=>{req.current?.abort(); const c=new AbortController();req.current=c;setWorking(true);setHtml('');setErr('');const d=await call('carta',{carta:id},c.signal);if(c.signal.aborted)return;setWorking(false);if(typeof d?.html==='string'&&d.html.length<180000)setHtml(d.html);else setErr('No se pudo cargar la carta.');};
 const flip=async()=>{const f=cards[current];if(!f)return;setShow(true);imgreq.current?.abort();setImages({});if(!f.structures.length)return;const c=new AbortController();imgreq.current=c;const d=await call('fichasIlustraciones',{card:f.id},c.signal);if(c.signal.aborted)return;if(d&&d.images&&typeof d.images==='object')setImages(d.images as Record<string,string>);};
 const change=(n:number)=>{imgreq.current?.abort();setCurrent(n);setShow(false);setImages({});};
 const materialIniciado=useRef<typeof materialInicial>(undefined);
 useEffect(()=>{
  if(!materialInicial){materialIniciado.current=undefined;return;}
  if(!st?.abierto||materialIniciado.current===materialInicial)return;
  materialIniciado.current=materialInicial;
  onConsumirMaterialInicial?.();
  if(materialInicial==='fichas'&&onAbrirFlashcards){onAbrirFlashcards();return;}
  if(materialInicial==='fichas'||st.libro)void run(materialInicial);
 },[materialInicial,st,onConsumirMaterialInicial,onAbrirFlashcards,run]);
 if(!st)return null;
 const notebook=st.notebook&&/^https:\/\/notebook\.google\.com\/notebook\//.test(st.notebook)?st.notebook:null;
 const enlace=(href:string,texto:string,clase='btn-secondary')=><a className={`btn btn-sm ${clase}`} href={href} target="_blank" rel="noopener noreferrer" style={actionStyle}><ExternalLink size={13}/> {texto}</a>;
 const recurso=(modo:Exclude<typeof mode,null>,texto:string)=><button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={()=>void run(modo)}>{texto}</button>;
 return <section aria-label="Materiales del Tema 10" style={{gridColumn:'1 / -1',display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',gap:14}}>
  {!st.abierto&&<p style={{gridColumn:'1 / -1'}}>Vista docente de revisión. No disponible al alumnado.</p>}
  <Recurso n={1} titulo="Apuntes Oficiales (PDF)" detalle="QFDOS Tema 10 Apuntes.pdf" color="teal" icono={<FileText size={17}/>}>{enlace(st.apuntes,'Abrir en Google Drive')}</Recurso>
  <Recurso n={2} titulo="Diapositivas (PDF)" detalle="Presentación oficial del Tema 10, 37 diapositivas." color="navy" icono={<FileText size={17}/>}>{enlace(st.presentacion,'Ver en Google Drive','btn-primary')}</Recurso>
  <Recurso n={3} titulo="Gemini NotebookLM" detalle="Cuaderno de estudio con los apuntes y las diapositivas oficiales." color="mint" icono={<Sparkles size={17}/>}>{notebook&&enlace(notebook,'Abrir NotebookLM')}</Recurso>
  <Recurso n={4} titulo="Podcast de Audio" detalle="Repaso del Tema 10 con María y Lucas. Escúchalo en la web." color="spotify" icono={<Radio size={17}/>}>{st.audio&&recurso('audio','Escuchar podcast')}</Recurso>
  <Recurso n={5} titulo="Test de Autoevaluación" detalle={`Cuatro modelos de 15 preguntas. ${evaluado?'El servidor corrige y registra la nota del examen.':'Práctica sin registro oficial.'}`} color="amber" icono={<HelpCircle size={17}/>} disponible={!!abrirTest}>{abrirTest?<button type="button" className="btn btn-sm btn-primary" style={actionStyle} onClick={abrirTest}>Abrir test del Tema 10</button>:reintentar?<button type="button" className="btn btn-sm btn-outline" style={actionStyle} onClick={reintentar}>Comprobar disponibilidad del test</button>:null}</Recurso>
  <Recurso n={6} titulo="Flashcards" detalle="Repaso interactivo con 20 fichas y figuras originales." color="teal" icono={<Layers size={17}/>}>{onAbrirFlashcards?<button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={onAbrirFlashcards}>Practicar Flashcards (20)</button>:recurso('fichas','Practicar Flashcards (20)')}</Recurso>
  <Recurso n={7} titulo="Cartas de Fármacos" detalle="21 cartas de estructuras y fármacos del Tema 10." color="teal" icono={<Layers size={17}/>}>{onAbrirCartas?<button type="button" className="btn btn-sm btn-secondary" style={actionStyle} onClick={onAbrirCartas}>Abrir Cartas (21)</button>:recurso('cartas','Abrir Cartas (21)')}</Recurso>
  <Recurso n={8} titulo="Libro interactivo 3D" detalle="Capítulo interactivo con las estructuras y mecanismos del Tema 10." color="teal" icono={<BookOpen size={17}/>}>{st.libro&&recurso('libro','Abrir libro 3D')}</Recurso>
  {mode&&<div ref={panel} style={{gridColumn:'1 / -1'}}><button className="btn btn-sm btn-outline" onClick={()=>begin(null)}>Cerrar recurso</button>{working&&<p role="status">Cargando…</p>}{err&&<p role="alert">{err}</p>}
  {mode==='audio'&&audio&&<audio src={audio} controls preload="none" aria-label="Podcast de María y Lucas" style={{width:'100%',marginTop:10}}/>}
  {mode==='libro'&&html&&<iframe title="Libro interactivo 3D" srcDoc={html} sandbox="allow-scripts" style={{border:0,width:'100%',minHeight:620}}/>}
  {mode==='cartas'&&ids.length>0&&<><label>Selecciona una carta <select defaultValue="" onChange={e=>void choose(e.target.value)}><option value="" disabled>Elige una carta</option>{ids.map(id=><option value={id} key={id}>QFDOS-{id}</option>)}</select></label>{html&&<iframe title="Carta de fármaco" srcDoc={html} sandbox="" style={{border:0,width:'100%',minHeight:480}}/>}</>}
  {mode==='fichas'&&cards[current]&&<section><h4>{cards[current].concept}</h4><p>{cards[current].front}</p>{!show?<button className="btn btn-sm btn-primary" onClick={()=>void flip()}>Ver respuesta</button>:<><p>{cards[current].back}</p>{cards[current].structures.map(f=>images[f.asset]&&<figure key={f.asset}><img style={{width:'100%',maxWidth:360,background:'white'}} src={`data:image/png;base64,${images[f.asset]}`} alt={f.name}/><figcaption>{f.name}</figcaption></figure>)}</>}<p><button className="btn btn-sm btn-outline" disabled={current===0} onClick={()=>change(current-1)}>Anterior</button> {current+1}/20 <button className="btn btn-sm btn-outline" disabled={current===19} onClick={()=>change(current+1)}>Siguiente</button></p></section>}
  </div>}
 </section>;
}
