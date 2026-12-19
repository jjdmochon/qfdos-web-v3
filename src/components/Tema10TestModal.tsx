import { RevisionRespuestas } from "./RevisionRespuestas";
import {useEffect,useRef,useState} from 'react';
import {X,HelpCircle,ArrowLeft,ArrowRight,Send,LoaderCircle,GraduationCap,BarChart3,UserCheck,Play} from 'lucide-react';
import {cuadernilloTema10,imagenesModeloT10,entregarTema10,corregirRespuestaEstudioT10,MODELOS_T10,type CuadernilloT10,type ModeloT10,type NotaT10,type FiguraT10} from '../services/tema10Test';
import {leerCalificaciones} from '../services/googleSheetsService';
import type {PaquetesT10} from '../services/tema10TestCDN';
import type {QuizRegistrationRecord} from '../data/qfdosData';
import {useProtegerSalida} from '../utils/proteccionSalida';

const format=(x:number,n:number)=>x.toLocaleString('es-ES',{minimumFractionDigits:n,maximumFractionDigits:n});
const INFO:Record<ModeloT10,{texto:string;color:string;fondo:string}>={
  A:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--navy-ink)',fondo:'rgba(30,58,138,.06)'},
  B:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--teal-ink)',fondo:'rgba(13,148,136,.06)'},
  C:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--accent-purple)',fondo:'rgba(109,40,217,.05)'},
  D:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--accent-amber)',fondo:'rgba(180,83,9,.06)'}
};
const panel={border:'1px solid var(--border-color)',borderRadius:'var(--radius-lg)',padding:'1rem',marginBottom:'1rem'};
export function Tema10TestModal({revision,evaluado,nombre,correo,onClose}:{revision:string;evaluado:boolean;nombre:string;correo:string;onClose:()=>void}) {
  const [book,setBook]=useState<CuadernilloT10|null>(null), [pos,setPos]=useState(0),[ans,setAns]=useState<Record<string,number>>({}),[state,setState]=useState<'idle'|'load'|'submit'|'retry'>('idle'),[err,setErr]=useState(''),[nota,setNota]=useState<NotaT10|null>(null);
  const [confirm,setConfirm]=useState(false), [modelo,setModelo]=useState<ModeloT10>('A'),[tab,setTab]=useState<'quiz'|'notas'>('quiz'),[nombreOficial,setNombreOficial]=useState(nombre);
  const [registros,setRegistros]=useState<QuizRegistrationRecord[]|null>(null),[estadoRegistro,setEstadoRegistro]=useState<'idle'|'load'|'error'>('idle'),[intentoRegistro,setIntentoRegistro]=useState(0);
  const [pendientes,setPendientes]=useState<string[]>([]),[estadoFig,setEstadoFig]=useState<'idle'|'load'|'error'>('idle');
  const [modo,setModo]=useState<'examen'|'estudio'>('examen');
  const [correcciones,setCorrecciones]=useState<Record<string,{opcion:number;estado:'pendiente'|'error'|'correcta'|'incorrecta'}>>({});
  const correccionAbort=useRef(new Map<string,AbortController>());
  const estudio=modo==='estudio', registra=evaluado&&!estudio;
  const loadRef=useRef<AbortController|null>(null),figRef=useRef<AbortController|null>(null),attempt=useRef('');
  useEffect(()=>()=>{loadRef.current?.abort();figRef.current?.abort();correccionAbort.current.forEach(c=>c.abort());},[]);
  const cerrarRef=useRef<()=>void>(()=>{});
  useEffect(()=>{const listener=(e:KeyboardEvent)=>{if(e.key==='Escape')cerrarRef.current();};window.addEventListener('keydown',listener);return()=>window.removeEventListener('keydown',listener);},[]);
  useEffect(()=>{
    if(!evaluado || tab!=='notas')return;
    const c=new AbortController();setEstadoRegistro('load');setRegistros(null);
    void leerCalificaciones(correo,12000,c.signal).then(r=>{if(!c.signal.aborted){if(r.motivo||!r.registros)setEstadoRegistro('error');else{setRegistros(r.registros.filter(x=>x.topicId==='tema-10'));setEstadoRegistro('idle');}}}).catch(()=>{if(!c.signal.aborted)setEstadoRegistro('error');});
    return()=>c.abort();
  },[evaluado,correo,tab,intentoRegistro]);
  const cargarFiguras=async(m:ModeloT10,nombres:string[],paquetes?:PaquetesT10,primeras:string[]=[])=>{
    figRef.current?.abort(); const c=new AbortController();figRef.current=c;
    setEstadoFig('load');
    if(paquetes){
      try{
        const resto=nombres.filter(x=>!primeras.includes(x));
        const a=await paquetes.leer('primera',primeras);if(c.signal.aborted)return;
        setBook(b=>b?.modelo===m?{...b,imagenes:{...b.imagenes,...a}}:b);setPendientes(resto);
        const z=await paquetes.leer('resto',resto);if(c.signal.aborted)return;
        setBook(b=>b?.modelo===m?{...b,imagenes:{...a,...z}}:b);setPendientes([]);setEstadoFig('idle');return;
      }catch{if(c.signal.aborted)return;}
    }
    const data=await imagenesModeloT10(m,revision,nombres,c.signal);if(c.signal.aborted)return;
    if(!data){setEstadoFig('error');return;}
    setBook(b=>b?.modelo===m?{...b,imagenes:data}:b);setPendientes([]);setEstadoFig('idle');
  };
  const open=async()=>{
    if(registra&&!nombreOficial.trim()){setErr('Escribe tu nombre para identificar el intento oficial.');return;}
    const c=new AbortController();loadRef.current?.abort();figRef.current?.abort();loadRef.current=c;
    setErr('');setState('load');setEstadoFig('idle');setPendientes([]);setConfirm(false);
    const r=await cuadernilloTema10(modelo,revision,c.signal);if(c.signal.aborted)return;
    setState('idle');if(!r){setErr('No se ha podido cargar el modelo. Comprueba tu sesión y vuelve a intentarlo.');return;}
    setBook(r.cuadernillo);setPos(0);setAns({});setNota(null);setCorrecciones({});correccionAbort.current.forEach(c=>c.abort());correccionAbort.current.clear();attempt.current='';setPendientes(r.esperadas);
    if(r.esperadas.length){const q1=r.cuadernillo.preguntas[0];const primeras=[...new Set([...q1.figuras,...q1.opciones.flatMap(o=>o.figuras)].map(f=>f.asset))];void cargarFiguras(modelo,r.esperadas,r.paquetes,primeras);}
  };
  const submit=async()=>{
    if(!book||state==='submit'||pendientes.length)return;
    const c=new AbortController();loadRef.current?.abort();loadRef.current=c;attempt.current ||= crypto.randomUUID();setConfirm(false);setState('submit');setErr('');
    const v=await entregarTema10(book,ans,attempt.current,registra?nombreOficial.trim():'',estudio,c.signal);if(c.signal.aborted)return;
    if(!v){setState('retry');setErr(registra?'No se ha podido confirmar el registro. Reenvía el mismo intento para no duplicarlo.':'No se ha podido corregir la práctica. Vuelve a intentarlo.');return;}
    if(v.registrada)setRegistros(null);setNota(v);setState('idle');
  };
  const q=book?.preguntas[pos], missing=15-Object.keys(ans).length;
  const correccionActual=q ? correcciones[q.id] : null;
  const elegir=async(id:string,opcion:number)=>{
    setAns(v=>({...v,[id]:opcion}));
    if(!estudio||!book)return;
    correccionAbort.current.get(id)?.abort();
    const c=new AbortController();correccionAbort.current.set(id,c);
    setCorrecciones(v=>({...v,[id]:{opcion,estado:'pendiente'}}));
    const r=await corregirRespuestaEstudioT10(book.modelo,revision,id,opcion,c.signal);
    if(!c.signal.aborted) setCorrecciones(v=>({...v,[id]:{opcion,estado:r===null?'error':r?'correcta':'incorrecta'}}));
  };
  const borrar=(id:string)=>{
    correccionAbort.current.get(id)?.abort();
    setAns(v=>{const n={...v};delete n[id];return n;});
    setCorrecciones(v=>{const n={...v};delete n[id];return n;});
  };
  const faltaFigura=!!q&&[...q.figuras,...q.opciones.flatMap(o=>o.figuras)].some(f=>!book?.imagenes[f.asset]);
  const figuras=(xs:FiguraT10[])=>xs.map((f,i)=>{
    const b=book?.imagenes[f.asset];
    const label=f.alt.trim()!=='Estructura química'?f.alt.trim():'';
    const key=`${f.asset}-${i}`;
    return b ? <span key={key} style={{display:'block',margin:'6px 0',textAlign:'center'}}>
      {label&&<span style={{display:'block',fontWeight:650,fontSize:'0.9rem'}}>{label}</span>}
      {f.panel ? <><span style={{display:'block',overflow:'hidden',margin:'6px 0',background:'white'}}><img src={`data:${b.mime};base64,${b.base64}`} alt={f.alt} style={{width:'200%',maxWidth:'none',height:'auto',display:'block',transform:f.panel==='right'?'translateX(-50%)':undefined}}/></span>{f.panel==='right'&&<a href={`data:${b.mime};base64,${b.base64}`} download="tema10-esquema-D12.png">Descargar esquema completo</a>}</> : <img src={`data:${b.mime};base64,${b.base64}`} alt={label?`Estructura ${label}`:f.alt} style={{height:'auto',maxWidth:'100%',objectFit:'contain',display:'block',margin:'6px auto'}}/>}
    </span> : <small key={key} role="status" style={{display:'block',padding:'3px 0'}}>Estructura pendiente de carga.</small>;
  });
  const modeloActual=book?.modelo||modelo;
  const rel=tab==='quiz';
  const tabStyle=(on:boolean)=>({padding:'7px 8px',minWidth:0,justifyContent:'center',textAlign:'center' as const,background:on?'var(--surface)':'transparent',color:on?'var(--navy-ink)':'var(--text-muted)',fontWeight:on?800:600,fontSize:'.82rem',border:'1px solid transparent',borderTop:`3px solid ${on?'var(--navy)':'transparent'}`,borderRadius:'8px 8px 0 0',display:'inline-flex',gap:5,alignItems:'center',cursor:'pointer',flex:evaluado?'1 1 120px':'0 1 auto'});
  const detalle = !estudio && book && nota?.revisionExamen ? new Map(nota.revisionExamen.map(d=>[d.id,d])) : null;
  const hayRespuestasSinEnviar=!!book&&!nota&&Object.keys(ans).length>0;
  useProtegerSalida(hayRespuestasSinEnviar);
  const repetir=()=>{setPos(0);setAns({});setNota(null);setErr('');setConfirm(false);attempt.current='';};
  const cerrar=()=>{
    if(state==='submit')return;
    if(hayRespuestasSinEnviar&&!window.confirm('Tienes respuestas sin enviar que se perderán al salir. ¿Quieres cerrar el test?'))return;
    onClose();
  };
  cerrarRef.current=cerrar;
  return <div className="modal-overlay"><div className="modal-container" role="dialog" aria-modal="true" aria-label="Test de Autoevaluación Tema 10" style={{maxWidth:820,width:'100%'}}>
    <div className="modal-header" style={{borderBottom:'1px solid var(--border-color)',paddingBottom:12,flexShrink:0}}>
      <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}>
        <span style={{display:'grid',placeItems:'center',width:32,height:32,borderRadius:8,background:'var(--primary-bg)',color:'var(--navy-ink)',flexShrink:0}}><GraduationCap size={20}/></span>
        <div><h2 style={{fontSize:'1.05rem',fontWeight:800,color:'var(--text-title)',margin:0}}>Autoevaluación: Tema 10 · Transporte a través de membranas</h2><span className="qfdos-badge badge-navy">Modelo {modeloActual}</span><p style={{fontSize:'.73rem',margin:'2px 0 0',color:'var(--text-muted)'}}>15 preguntas · {registra?'Evaluación Continua QFDOS (Portal Alumnado)':estudio?'Preparación / Estudio: corrección por pregunta, sin registro':'Simulación de examen, sin registro en la nota del curso'}</p></div>
      </div><button className="btn btn-sm btn-outline" type="button" onClick={cerrar} aria-label="Cerrar test"><X size={18}/></button>
    </div>
    <div role="tablist" aria-label="Autoevaluación del Tema 10" style={{display:'flex',flexShrink:0,flexWrap:'wrap',gap:5,padding:'6px 12px 0',borderBottom:'1.5px solid var(--border-color)',background:'var(--surface-raised)'}}>
      <button type="button" role="tab" aria-selected={rel} style={tabStyle(rel)} onClick={()=>setTab('quiz')}><HelpCircle size={15}/>{registra?'Cuestionario Oficial (15P)':estudio?'Cuestionario de estudio (15P)':'Simulación de examen (15P)'}</button>
      {evaluado&&<button type="button" role="tab" aria-selected={!rel} style={tabStyle(!rel)} onClick={()=>setTab('notas')}><BarChart3 size={15}/> Mis Calificaciones {registros?.length ? `(${registros.length})`:''}</button>}
    </div>
    <div className="modal-body" role="tabpanel" style={{maxHeight:'73vh',overflowY:'auto',padding:'1.15rem'}}>
      {rel&&err&&<p role="alert" style={{color:'var(--bad-ink)'}}>{err}</p>}
      {!rel ? <section>
        <h3>Mis calificaciones · Tema 10</h3>
        {estadoRegistro==='load'?<p role="status">Consultando la hoja oficial…</p>:estadoRegistro==='error'?<p role="status">No se ha podido consultar el historial oficial. <button className="btn btn-sm btn-outline" onClick={()=>setIntentoRegistro(n=>n+1)}>Reintentar</button></p>:registros?.length?<ul style={{display:'grid',gap:8,paddingLeft:16}}>{registros.map(x=><li key={x.id}><strong>{x.modelName}</strong> · {format(x.score,1)}/10{x.timestamp&&Number.isFinite(Date.parse(x.timestamp))?` · ${new Date(x.timestamp).toLocaleDateString('es-ES')}`:''}</li>)}</ul>:<p>No hay intentos registrados en este tema.</p>}
      </section>:nota?<><section className="qfdos-card card-teal" style={{padding:18}} role="status"><h3>{nota.registrada?'Nota registrada':'Resultado de práctica'}: {format(nota.score,1)}/10</h3>{!nota.registrada&&<p>Este intento no se guarda en la evaluación del curso.</p>}<p>{nota.correctCount} aciertos · {nota.mistakes} errores · {nota.blanks} en blanco.</p><p>{format(nota.puntos,2)}/15 puntos del cuadernillo. La nota sobre 10 no baja de 0.</p>{estudio&&<button className="btn btn-sm btn-outline" onClick={()=>{setBook(null);setNota(null);}}>Elegir otro modelo</button>}</section>
      {book && detalle && <RevisionRespuestas questions={book.preguntas.map(q=>({id:q.id,topicId:'tema-10',question:q.enunciado,options:q.opciones.map(o=>o.texto),correctIndex:detalle.get(q.id)!.correcta,explanation:detalle.get(q.id)!.explicacion}))} answers={Object.fromEntries(book.preguntas.map((q,i)=>[i,detalle.get(q.id)!.marcada]))} renderEnunciado={i=>figuras(book.preguntas[i].figuras)} renderOpcion={(i,o)=>figuras(book.preguntas[i].opciones[o].figuras)} />}
      {!estudio&&!detalle&&<p role="status">El servidor confirmó el resultado, pero no devolvió el detalle de la revisión.</p>}
      {!estudio&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
      <button className="btn btn-sm btn-outline" onClick={()=>{setBook(null);setNota(null);}}>Elegir otro modelo</button>
      {!estudio&&<button className="btn btn-sm btn-outline" onClick={repetir}>Repetir Intento</button>}
      {nota.registrada&&evaluado&&<button className="btn btn-sm btn-outline" onClick={()=>setTab('notas')}>Ver Mis Calificaciones</button>}
      {!estudio&&<button className="btn btn-sm btn-outline" onClick={cerrar}>Finalizar &amp; Cerrar</button>}
      </div>}</>:
        !q?<section>
          <div style={{...panel,background:'linear-gradient(135deg, rgba(30,58,138,.06), rgba(13,148,136,.06))'}}><h3 style={{fontSize:'.98rem',display:'flex',gap:8,alignItems:'center',color:'var(--navy-ink)',margin:'0 0 7px'}}><UserCheck size={19}/>{registra?'Identificación Oficial del Alumno · Evaluación Continua':estudio?'Modo preparación · Estudio del Tema 10':'Modo examen · Simulación del Tema 10'}</h3><p style={{margin:0,fontSize:'.82rem',color:'var(--text-muted)'}}>{registra?'No se muestra la corrección durante el examen. El servidor corrige y registra la entrega oficial.':estudio?'Usa los mismos cuatro modelos y recibe la corrección de cada opción que elijas. No se guarda la nota ni las respuestas.':'Usa los mismos cuatro modelos sin corrección durante el intento. El resultado final no se guarda en la evaluación del curso.'}</p></div>
          {registra&&<div style={{...panel,display:'grid',gap:10,gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))'}}>
            <label style={{fontSize:'.8rem',fontWeight:700}}>Nombre completo del evaluado <input className="form-input" autoComplete="name" value={nombreOficial} maxLength={120} onChange={e=>setNombreOficial(e.target.value)} /></label>
            <label style={{fontSize:'.8rem',fontWeight:700}}>Correo de la sesión <input className="form-input" type="email" value={correo} readOnly/></label>
            <div style={{fontSize:'.8rem',fontWeight:700,gridColumn:'1/-1'}}>Docente supervisor <p style={{background:'var(--surface-alt)',borderRadius:7,padding:8,margin:'4px 0 0'}}>Dr. Juan José Díaz-Mochón (Grupo E)</p></div>
          </div>}
          <h3 style={{fontSize:'.84rem',color:'var(--navy-ink)',margin:'0 0 8px'}}>Modelo de {registra?'evaluación':'práctica'}:</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:8}} aria-label="Modelos de 15 preguntas">
            {MODELOS_T10.map(m=><button key={m} type="button" aria-pressed={m===modelo} onClick={()=>setModelo(m)} disabled={state==='load'} style={{...panel,display:'flex',flexDirection:'column',gap:6,alignItems:'stretch',margin:0,textAlign:'left',background:m===modelo?INFO[m].fondo:'var(--surface)',border:m===modelo?'2px solid var(--navy)':'1px solid var(--border-color)',cursor:'pointer'}}><span style={{fontSize:'.64rem',letterSpacing:'.035em',fontWeight:800,color:INFO[m].color}}>{m==='D'?'MODELO ADICIONAL':'REVISADO CON LOS APUNTES'}</span><strong style={{fontSize:'.88rem',color:INFO[m].color}}>Modelo {m} (15 Preguntas)</strong><span style={{fontSize:'.78rem',color:'var(--text-muted)',lineHeight:1.4,flex:1}}>{INFO[m].texto}</span><span style={{fontSize:'.72rem',fontWeight:700,borderTop:'1px solid var(--border-color)',paddingTop:6,textAlign:'right',color:'var(--navy-ink)'}}>{m===modelo?'● Seleccionado':`Elegir Modelo ${m}`}</span></button>)}
          </div>
          <section aria-label="Modalidad de Realización" style={{...panel,background:'var(--surface-alt)',marginTop:12}}>
            <h3 style={{margin:'0 0 5px',fontSize:'.86rem',color:'var(--navy-ink)'}}>Modalidad de Realización:</h3>
            <p style={{margin:'0 0 9px',fontSize:'.78rem',color:'var(--text-muted)'}}>{estudio?'Corrige cada elección al responder. Nunca se registra.':registra?'Sin corrección durante el test. La entrega se registra en la evaluación oficial.':'Sin corrección durante el test. Esta simulación no se registra.'}</p>
            <div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className={`btn btn-sm ${!estudio?'btn-primary':'btn-outline'}`} type="button" aria-pressed={!estudio} disabled={state==='load'} onClick={()=>{setModo('examen');setErr('');}}>Modo Examen</button><button className={`btn btn-sm ${estudio?'btn-primary':'btn-outline'}`} type="button" aria-pressed={estudio} disabled={state==='load'} onClick={()=>{setModo('estudio');setErr('');}}>Modo Preparación / Estudio</button></div>
          </section>
          <p style={{fontSize:'.78rem',color:'var(--text-muted)',marginBottom:6}}>Acierto +1 · error −0,25 · en blanco 0.</p>
          {state==='load'&&<p role="status"><LoaderCircle size={16}/> Preparando las preguntas…</p>}
        </section>:
        <section><nav aria-label="Preguntas del modelo" style={{display:'flex',gap:5,flexWrap:'wrap'}}>{book!.preguntas.map((x,i)=><button key={x.id} type="button" className={`btn btn-sm ${i===pos?'btn-primary':ans[x.id]===undefined?'btn-outline':'btn-teal'}`} aria-current={i===pos?'step':undefined} onClick={()=>setPos(i)}>{x.numero}</button>)}</nav><p style={{fontWeight:700}}>{q.numero}/15 · {q.enunciado}</p>{figuras(q.figuras)}
        {estadoFig!=='idle'&&<p role="status" style={{fontSize:'.8rem'}}>{estadoFig==='load'?'Las estructuras se están cargando en segundo plano. Puedes responder las preguntas de texto.':<>No se pudieron cargar las estructuras. <button className="btn btn-sm btn-outline" onClick={()=>void cargarFiguras(book!.modelo,[...new Set(book!.preguntas.flatMap(p=>[...p.figuras,...p.opciones.flatMap(o=>o.figuras)].map(f=>f.asset)))])}>Reintentar imágenes</button></>}</p>}
        <fieldset style={{border:0,padding:0,margin:0}} disabled={state==='submit'||state==='retry'||faltaFigura}><legend className="sr-only">Elige una respuesta o déjala en blanco</legend>{q.opciones.map((o,i)=><label key={i} className="qfdos-card" style={{display:'block',padding:'0.7rem',marginBottom:6,cursor:'pointer'}}><input type="radio" name={q.id} checked={ans[q.id]===i} onChange={()=>void elegir(q.id,i)}/> <strong>{'abcd'[i]})</strong> {o.texto}{figuras(o.figuras)}</label>)}<button className="btn btn-sm btn-outline" type="button" onClick={()=>borrar(q.id)}>Dejar en blanco</button></fieldset>
        {estudio&&correccionActual&&correccionActual.opcion===ans[q.id]&&<div role="status" className="qfdos-card" style={{padding:10,marginTop:7}}>
          {correccionActual.estado==='pendiente'?'Comprobando tu respuesta…':correccionActual.estado==='correcta'?'Respuesta correcta.':correccionActual.estado==='incorrecta'?'Respuesta incorrecta. Puedes volver a intentarlo.':<>No se ha podido comprobar tu respuesta. <button className="btn btn-sm btn-outline" type="button" onClick={()=>void elegir(q.id,correccionActual.opcion)}>Reintentar</button></>}
        </div>}
        {confirm&&<div className="qfdos-card card-amber" style={{padding:12,marginTop:10}}><p>Quedan {missing} en blanco. {registra?'¿Registrar el intento?':'¿Corregir la práctica?'}</p><button className="btn btn-primary" type="button" onClick={()=>void submit()}>{registra?'Registrar intento':'Corregir práctica'}</button> <button className="btn btn-outline" type="button" onClick={()=>setConfirm(false)}>Seguir revisando</button></div>}</section>}
    </div>
    <div className="modal-footer" style={{display:'flex',gap:8,justifyContent:'space-between',flexWrap:'wrap'}}>
      {rel&&q&&!nota?<><div style={{display:'flex',gap:5}}><button className="btn btn-sm btn-outline" disabled={pos===0} onClick={()=>setPos(x=>x-1)} aria-label="Pregunta anterior"><ArrowLeft size={16}/></button><button className="btn btn-sm btn-outline" disabled={pos===14} onClick={()=>setPos(x=>x+1)} aria-label="Pregunta siguiente"><ArrowRight size={16}/></button></div><button className="btn btn-sm btn-primary" disabled={state==='submit'||pendientes.length>0} type="button" onClick={()=>state==='retry'?void submit():setConfirm(true)}><Send size={14}/> {state==='submit'?'Corrigiendo…':state==='retry'?'Reenviar intento':'Entregar y corregir'}</button></>:<><button type="button" className="btn btn-sm btn-outline" onClick={cerrar}><HelpCircle size={14}/> Cerrar test</button>{rel&&!nota&&<button type="button" className="btn btn-sm btn-primary" disabled={state==='load'} onClick={()=>void open()}><Play size={15}/> Comenzar Modelo {modeloActual}</button>}</>}
    </div>
  </div></div>;
}
