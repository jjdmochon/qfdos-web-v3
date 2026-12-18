import {useEffect,useRef,useState} from 'react';
import {consultarT9} from '../services/lecturaT9';
const base=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
const rev='T10-r6';
type Status={ok:true;revision:string;abierto:boolean;apuntes:string;presentacion:string;notebook:string|null;fichas:number;cartas:number;audio:boolean;libro:boolean};
type Ficha={id:string;concept:string;front:string;back:string;structures:{name:string;asset:string}[]};
const drive=(u:unknown)=>typeof u==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(u);
export function Tema10Materiales(){
 const [st,setSt]=useState<Status|null>(null),[mode,setMode]=useState<'fichas'|'cartas'|'libro'|'audio'|null>(null);
 const [cards,setCards]=useState<Ficha[]>([]),[current,setCurrent]=useState(0),[show,setShow]=useState(false),[images,setImages]=useState<Record<string,string>>({});
 const [ids,setIds]=useState<string[]>([]),[html,setHtml]=useState(''),[audio,setAudio]=useState(''),[working,setWorking]=useState(false),[err,setErr]=useState('');
 const req=useRef<AbortController|null>(null),imgreq=useRef<AbortController|null>(null),url=useRef('');
 const cancel=()=>{req.current?.abort();imgreq.current?.abort();if(url.current){URL.revokeObjectURL(url.current);url.current='';}};
 const call=async(op:string,more:object,signal:AbortSignal)=>{if(!base)return null; const out=await consultarT9(`${base}?accion=tema10Recursos`,{op,revision:rev,...more},signal,33000);return out.estado==='lista'&&out.datos.revision===rev?out.datos:null;};
 useEffect(()=>{const c=new AbortController();void call('estado',{},c.signal).then(x=>{if(!c.signal.aborted&&x&&drive(x.apuntes)&&drive(x.presentacion)&&x.fichas===20&&x.cartas===21&&typeof x.abierto==='boolean')setSt(x as unknown as Status);});return()=>{c.abort();cancel();};},[]);
 const begin=(m:typeof mode)=>{cancel();setMode(m);setCurrent(0);setShow(false);setImages({});setHtml('');setAudio('');setCards([]);setIds([]);setErr('');setWorking(false);};
 const run=async(m:Exclude<typeof mode,null>)=>{begin(m);const c=new AbortController();req.current=c;setWorking(true);const name=m==='fichas'?'fichasTexto':m==='cartas'?'cartasIndice':m;const d=await call(name,{},c.signal);if(c.signal.aborted)return;setWorking(false);if(!d){setErr('No se pudo cargar el recurso. Cierra e inténtalo otra vez.');return;}if(m==='libro'&&typeof d.html==='string'&&d.html.length<450000)setHtml(d.html);else if(m==='audio'&&d.mime==='audio/mpeg'&&typeof d.data==='string'&&d.data.length<10000000){try{const bytes=Uint8Array.from(atob(d.data),x=>x.charCodeAt(0));url.current=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));setAudio(url.current);}catch{setErr('No se pudo reproducir el audio.');}}else if(m==='fichas'&&Array.isArray(d.cards)&&d.cards.length===20)setCards(d.cards as Ficha[]);else if(m==='cartas'&&Array.isArray(d.ids)&&d.ids.length===21&&d.ids.every(x=>typeof x==='string'&&/^\d{3}$/.test(x)))setIds(d.ids);else setErr('No se pudo verificar este recurso.');};
 const choose=async(id:string)=>{req.current?.abort(); const c=new AbortController();req.current=c;setWorking(true);setHtml('');setErr('');const d=await call('carta',{carta:id},c.signal);if(c.signal.aborted)return;setWorking(false);if(typeof d?.html==='string'&&d.html.length<180000)setHtml(d.html);else setErr('No se pudo cargar la carta.');};
 const flip=async()=>{const f=cards[current];if(!f)return;setShow(true);imgreq.current?.abort();setImages({});if(!f.structures.length)return;const c=new AbortController();imgreq.current=c;const d=await call('fichasIlustraciones',{card:f.id},c.signal);if(c.signal.aborted)return;if(d&&d.images&&typeof d.images==='object')setImages(d.images as Record<string,string>);};
 const change=(n:number)=>{imgreq.current?.abort();setCurrent(n);setShow(false);setImages({});};
 if(!st)return null;
 return <section className="qfdos-card card-teal" aria-label="Materiales del Tema 10" style={{padding:16,display:'grid',gap:10}}>
  <h3>Materiales del Tema 10</h3>{!st.abierto&&<p>Vista docente de revisión. No disponible al alumnado.</p>}
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}><a className="btn btn-sm btn-outline" href={st.apuntes} target="_blank" rel="noreferrer">Apuntes</a><a className="btn btn-sm btn-outline" href={st.presentacion} target="_blank" rel="noreferrer">Presentación (37 diapositivas)</a>{st.notebook&&/^https:\/\/notebook\.google\.com\/notebook\//.test(st.notebook)&&<a className="btn btn-sm btn-outline" href={st.notebook} target="_blank" rel="noreferrer">Cuaderno de estudio</a>}
  {([['fichas','Flashcards (20)'],['cartas','Cartas (21)'],['audio','Escuchar podcast'],['libro','Abrir libro 3D']] as const).map(([k,v])=><button type="button" key={k} className="btn btn-sm btn-outline" onClick={()=>void run(k)}>{v}</button>)}</div>
  {mode&&<div><button className="btn btn-sm btn-outline" onClick={()=>begin(null)}>Cerrar recurso</button>{working&&<p role="status">Cargando…</p>}{err&&<p role="alert">{err}</p>}
  {mode==='audio'&&audio&&<audio src={audio} controls preload="none" aria-label="Podcast de María y Lucas" style={{width:'100%',marginTop:10}}/>}
  {mode==='libro'&&html&&<iframe title="Libro interactivo 3D" srcDoc={html} sandbox="allow-scripts" style={{border:0,width:'100%',minHeight:620}}/>}
  {mode==='cartas'&&ids.length>0&&<><label>Selecciona una carta <select defaultValue="" onChange={e=>void choose(e.target.value)}><option value="" disabled>Elige una carta</option>{ids.map(id=><option value={id} key={id}>QFDOS-{id}</option>)}</select></label>{html&&<iframe title="Carta de fármaco" srcDoc={html} sandbox="" style={{border:0,width:'100%',minHeight:480}}/>}</>}
  {mode==='fichas'&&cards[current]&&<section><h4>{cards[current].concept}</h4><p>{cards[current].front}</p>{!show?<button className="btn btn-sm btn-primary" onClick={()=>void flip()}>Ver respuesta</button>:<><p>{cards[current].back}</p>{cards[current].structures.map(f=>images[f.asset]&&<figure key={f.asset}><img style={{width:'100%',maxWidth:360,background:'white'}} src={`data:image/png;base64,${images[f.asset]}`} alt={f.name}/><figcaption>{f.name}</figcaption></figure>)}</>}<p><button className="btn btn-sm btn-outline" disabled={current===0} onClick={()=>change(current-1)}>Anterior</button> {current+1}/20 <button className="btn btn-sm btn-outline" disabled={current===19} onClick={()=>change(current+1)}>Siguiente</button></p></section>}
  </div>}
 </section>;
}
