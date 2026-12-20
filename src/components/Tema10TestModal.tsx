import {prepararModeloT10,tomarModeloT10} from '../services/precargaTemaModelo';
import {pngEstaticos} from '../services/ilustracionesEstaticas';
import { QuizScreenOverlay, QuizScreenDialog, QuizScreenHeader, QuizScreenBody, QuizScreenFooter, QuizScreenNotice, QuizScreenResult, QuizQuestionNavigation, QuizInProgressBar, QuizQuestionMetadata, QuizQuestionTitle, QuizExamFooterRow, QuizExamNavActions, QuizNativeOption } from './QuizScreen';
import { QuizModelGrid, QuizModeSelector, QuizResultScore } from './QuizSharedPresentation';
import { QuizNavigation } from './QuizNavigation';
import {AmpliacionCuestionario,FiguraCuestionario,type ImagenCuestionario} from './FiguraCuestionario';
import { RevisionRespuestas } from "./RevisionRespuestas";
import {useCallback,useEffect,useRef,useState} from 'react';
import {X,HelpCircle,LoaderCircle,GraduationCap,UserCheck,Play} from 'lucide-react';
import {imagenesModeloT10,entregarTema10,corregirRespuestaEstudioT10,MODELOS_T10,type CuadernilloT10,type ModeloT10,type NotaT10,type FiguraT10} from '../services/tema10Test';
import {guardarConfirmadoEnNavegador,useHistorialPropio} from '../services/temaHistorialPropio';
import type {PaquetesT10} from '../services/tema10TestCDN';
import {useProtegerSalida} from '../utils/proteccionSalida';

const format=(x:number,n:number)=>x.toLocaleString('es-ES',{minimumFractionDigits:n,maximumFractionDigits:n});
const INFO:Record<ModeloT10,{texto:string;color:string;fondo:string}>={
  A:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--navy-ink)',fondo:'rgba(30,58,138,.06)'},
  B:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--teal-ink)',fondo:'rgba(13,148,136,.06)'},
  C:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--accent-purple)',fondo:'rgba(109,40,217,.05)'},
  D:{texto:'Preguntas de estructura, actividad y síntesis del tema.',color:'var(--accent-amber)',fondo:'rgba(180,83,9,.06)'}
};
const panel={border:'1px solid var(--border-color)',borderRadius:'var(--radius-lg)',padding:'1rem',marginBottom:'1rem'};
export function Tema10TestModal({revision,evaluado,nombre,correo,esDocente=false,onClose}:{revision:string;evaluado:boolean;nombre:string;correo:string;esDocente?:boolean;onClose:()=>void}) {
  const [book,setBook]=useState<CuadernilloT10|null>(null), [pos,setPos]=useState(0),[ans,setAns]=useState<Record<string,number>>({}),[state,setState]=useState<'idle'|'load'|'submit'|'retry'>('idle'),[err,setErr]=useState(''),[nota,setNota]=useState<NotaT10|null>(null);
  const [confirm,setConfirm]=useState(false), [modelo,setModelo]=useState<ModeloT10>('A'),[tab,setTab]=useState<'quiz'|'notas'>('quiz'),[nombreOficial,setNombreOficial]=useState(nombre);
  const [intentoRegistro,setIntentoRegistro]=useState(0);
  const [pendientes,setPendientes]=useState<string[]>([]),[estadoFig,setEstadoFig]=useState<'idle'|'load'|'error'>('idle');
  const [modo,setModo]=useState<'examen'|'estudio'>('examen');
  const [correcciones,setCorrecciones]=useState<Record<string,{opcion:number;estado:'pendiente'|'error'|'correcta'|'incorrecta'}>>({});
  const correccionAbort=useRef(new Map<string,AbortController>());
  const consultarRegistro=evaluado||esDocente;
  const estudio=modo==='estudio', registra=evaluado&&!estudio;
  const loadRef=useRef<AbortController|null>(null),figRef=useRef<AbortController|null>(null),attempt=useRef('');
  useEffect(()=>()=>{loadRef.current?.abort();figRef.current?.abort();correccionAbort.current.forEach(c=>c.abort());},[]);
  const cerrarRef=useRef<()=>void>(()=>{});
  useEffect(()=>{const listener=(e:KeyboardEvent)=>{if(e.key==='Escape')cerrarRef.current();};window.addEventListener('keydown',listener);return()=>window.removeEventListener('keydown',listener);},[]);
  const historial=useHistorialPropio('tema-10',correo,consultarRegistro&&tab==='notas',intentoRegistro);
  const cargarFiguras=async(m:ModeloT10,nombres:string[],paquetes?:PaquetesT10,primeras:string[]=[])=>{
    figRef.current?.abort(); const c=new AbortController();figRef.current=c;
    setEstadoFig('load');
    const ruta=`tema-10/test/${revision}`;
    const visible=await pngEstaticos(ruta,primeras,c.signal);
    if(c.signal.aborted)return;
    if(visible){
      const resto=nombres.filter(x=>!visible[x]);
      setBook(b=>b?.modelo===m?{...b,imagenes:{...b.imagenes,...visible}}:b);setPendientes(resto);
      const otras=await pngEstaticos(ruta,resto,c.signal);
      if(c.signal.aborted)return;
      if(otras){setBook(b=>b?.modelo===m?{...b,imagenes:{...visible,...otras}}:b);setPendientes([]);setEstadoFig('idle');return;}
    }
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
  useEffect(()=>{
    if(tab!=='quiz'||book)return;
    const t=window.setTimeout(()=>void prepararModeloT10(modelo,revision),200);
    return()=>window.clearTimeout(t);
  },[tab,book,modelo,revision]);
  const open=async()=>{
    if(registra&&!nombreOficial.trim()){setErr('Escribe tu nombre para identificar el intento oficial.');return;}
    const c=new AbortController();loadRef.current?.abort();figRef.current?.abort();loadRef.current=c;
    setErr('');setState('load');setEstadoFig('idle');setPendientes([]);setConfirm(false);
    const r=await tomarModeloT10(modelo,revision,c.signal);if(c.signal.aborted)return;
    setState('idle');if(!r){setErr('No se ha podido cargar el modelo. Comprueba tu sesión y vuelve a intentarlo.');return;}
    setBook(r.cuadernillo);setPos(0);setAns({});setNota(null);setCorrecciones({});correccionAbort.current.forEach(c=>c.abort());correccionAbort.current.clear();attempt.current='';setPendientes(r.esperadas);
    if(r.esperadas.length){const q1=r.cuadernillo.preguntas[0];const primeras=[...new Set([...q1.figuras,...q1.opciones.flatMap(o=>o.figuras)].map(f=>f.asset))];void cargarFiguras(modelo,r.esperadas,r.paquetes,primeras);}
  };
  const submit=async()=>{
    if(!book||state==='submit'||pendientes.length)return;
    const c=new AbortController();loadRef.current?.abort();loadRef.current=c;attempt.current ||= crypto.randomUUID();setConfirm(false);setState('submit');setErr('');
    const v=await entregarTema10(book,ans,attempt.current,registra?nombreOficial.trim():'',estudio,c.signal);if(c.signal.aborted)return;
    if(!v){setState('retry');setErr(registra?'No se ha podido confirmar el registro. Reenvía el mismo intento para no duplicarlo.':'No se ha podido corregir la práctica. Vuelve a intentarlo.');return;}
    if(v.registrada&&registra&&!esDocente)guardarConfirmadoEnNavegador('tema-10',{id:attempt.current,idIntento:attempt.current,studentEmail:correo,studentName:'',topicId:'tema-10',evaluationMode:'alumno_evaluado',modelName:`Modelo ${book.modelo}`,score:v.score,correctCount:v.correctCount,totalQuestions:v.totalQuestions,timestamp:new Date().toISOString()});
    setNota(v);setState('idle');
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
  const [ampliada,setAmpliada]=useState<ImagenCuestionario|null>(null);
  const origenFigura=useRef<HTMLButtonElement|null>(null);
  const ampliar=(imagen:ImagenCuestionario,origen:HTMLButtonElement)=>{origenFigura.current=origen;setAmpliada(imagen);};
  const cerrarAmpliacion=useCallback(()=>{setAmpliada(null);window.requestAnimationFrame(()=>origenFigura.current?.focus());},[]);
  const figuras=(xs:FiguraT10[],posicion:'enunciado'|'opcion')=>xs.map((f,i)=>{
    const b=book?.imagenes[f.asset];
    const label=f.alt.trim()!=='Estructura química'?f.alt.trim():'';
    const key=`${f.asset}-${i}`;
    if(!b)return <small key={key} role="status" style={{display:'block',padding:'3px 0'}}>Estructura pendiente de carga.</small>;
    const imagen={src:`data:${b.mime};base64,${b.base64}`,alt:f.panel?'Esquema completo':label?`Estructura ${label}`:f.alt,titulo:f.panel?'Esquema completo':f.alt,panorama:!!f.panel};
    return <span key={key} style={{display:'block',margin:'6px 0',textAlign:'center'}}>
      {label&&<span style={{display:'block',fontWeight:650,fontSize:'0.9rem'}}>{label}</span>}
      <FiguraCuestionario imagen={imagen} posicion={posicion} panel={f.panel} onAmpliar={ampliar}/>
      {f.panel==='right'&&<a href={imagen.src} download="tema10-esquema-D12.png">Descargar esquema completo</a>}
    </span>;
  });
  const modeloActual=book?.modelo||modelo;
  const rel=tab==='quiz';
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
  return <QuizScreenOverlay><QuizScreenDialog label="Test de Autoevaluación Tema 10" style={{maxWidth:rel&&q&&!nota?760:820,width:'100%'}}>
    <QuizScreenHeader style={{flexShrink:0}}>
      <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}>
        <span style={{display:'grid',placeItems:'center',width:32,height:32,borderRadius:8,background:'var(--primary-bg)',color:'var(--navy-ink)',flexShrink:0}}><GraduationCap size={20}/></span>
        <div><h2 style={{fontSize:'1.05rem',fontWeight:800,color:'var(--text-title)',margin:0}}>Autoevaluación: Tema 10 · Transporte a través de membranas</h2><span className="qfdos-badge badge-navy">Modelo {modeloActual}</span><p style={{fontSize:'.73rem',margin:'2px 0 0',color:'var(--text-muted)'}}>15 preguntas · {registra?'Evaluación Continua QFDOS (Portal Alumnado)':estudio?'Preparación / Estudio: corrección por pregunta, sin registro':'Simulación de examen, sin registro en la nota del curso'}</p></div>
      </div><button className="btn btn-sm btn-outline" type="button" onClick={cerrar} aria-label="Cerrar test"><X size={18}/></button>
    </QuizScreenHeader>
    <QuizNavigation label="Autoevaluación del Tema 10"
      quizLabel={registra?'Cuestionario Oficial (15P)':estudio?'Cuestionario de estudio (15P)':'Simulación de examen (15P)'}
      registerLabel={esDocente?'Registro de Calificaciones & Google Sheets':evaluado?'Mis Calificaciones':undefined}
      selected={rel?'quiz':'register'} setSelected={next=>setTab(next==='quiz'?'quiz':'notas')} count={historial.filas.length||undefined} />
    <QuizScreenBody tabPanel style={rel&&q&&!nota?undefined:{maxHeight:'73vh',padding:'1.15rem'}}>
      {rel&&err&&<QuizScreenNotice error>{err}</QuizScreenNotice>}
      {!rel ? <section>
        <h3>{esDocente?'Registro de Calificaciones':'Mis calificaciones'} · Tema 10</h3>
        <p>Solo tus intentos en este tema. Si hay intentos guardados solo en este navegador, se distinguen de los confirmados en la hoja.</p>
        {historial.fase==='cargando'&&<QuizScreenNotice>Consultando la hoja oficial…</QuizScreenNotice>}
        {historial.fase==='error'&&<QuizScreenNotice error>No se ha podido consultar el historial oficial. <button className="btn btn-sm btn-outline" onClick={()=>setIntentoRegistro(n=>n+1)}>Reintentar</button></QuizScreenNotice>}
        {!!historial.filas.length&&<ul style={{display:'grid',gap:8,paddingLeft:16}}>{historial.filas.map(({registro:x,origen})=><li key={`${origen}:${x.id}`}><strong>{x.modelName}</strong> · {format(x.score,1)}/10{x.timestamp&&Number.isFinite(Date.parse(x.timestamp))?` · ${new Date(x.timestamp).toLocaleDateString('es-ES')}`:''}{origen==='navegador'&&<small style={{display:'block'}}>En este navegador · sin comprobar en la hoja</small>}</li>)}</ul>}
        {historial.fase==='lista'&&!historial.filas.length&&<p>No hay intentos registrados en este tema.</p>}
      </section>:nota?<><QuizScreenResult live style={{padding:18}}><h3>{nota.registrada?'Nota registrada':'Resultado de práctica'}</h3><QuizResultScore score={format(nota.score,1)}/>{!nota.registrada&&<p>Este intento no se guarda en la evaluación del curso.</p>}<p>{nota.correctCount} aciertos · {nota.mistakes} errores · {nota.blanks} en blanco.</p><p>{format(nota.puntos,2)}/15 puntos del cuadernillo. La nota sobre 10 no baja de 0.</p>{estudio&&<button className="btn btn-sm btn-outline" onClick={()=>{setBook(null);setNota(null);}}>Elegir otro modelo</button>}</QuizScreenResult>
      {book && detalle && <RevisionRespuestas questions={book.preguntas.map(q=>({id:q.id,topicId:'tema-10',question:q.enunciado,options:q.opciones.map(o=>o.texto),correctIndex:detalle.get(q.id)!.correcta,explanation:detalle.get(q.id)!.explicacion}))} answers={Object.fromEntries(book.preguntas.map((q,i)=>[i,detalle.get(q.id)!.marcada]))} renderEnunciado={i=>figuras(book.preguntas[i].figuras,'enunciado')} renderOpcion={(i,o)=>figuras(book.preguntas[i].opciones[o].figuras,'opcion')} />}
      {!estudio&&!detalle&&<QuizScreenNotice>El servidor confirmó el resultado, pero no devolvió el detalle de la revisión.</QuizScreenNotice>}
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
          <QuizModelGrid label="Modelos de 15 preguntas" compact>
            {MODELOS_T10.map(m=><button key={m} type="button" aria-pressed={m===modelo} onClick={()=>setModelo(m)} disabled={state==='load'} style={{...panel,display:'flex',flexDirection:'column',gap:6,alignItems:'stretch',margin:0,textAlign:'left',background:m===modelo?INFO[m].fondo:'var(--surface)',border:m===modelo?'2px solid var(--navy)':'1px solid var(--border-color)',cursor:'pointer'}}><span style={{fontSize:'.64rem',letterSpacing:'.035em',fontWeight:800,color:INFO[m].color}}>{m==='D'?'MODELO ADICIONAL':'REVISADO CON LOS APUNTES'}</span><strong style={{fontSize:'.88rem',color:INFO[m].color}}>Modelo {m} (15 Preguntas)</strong><span style={{fontSize:'.78rem',color:'var(--text-muted)',lineHeight:1.4,flex:1}}>{INFO[m].texto}</span><span style={{fontSize:'.72rem',fontWeight:700,borderTop:'1px solid var(--border-color)',paddingTop:6,textAlign:'right',color:'var(--navy-ink)'}}>{m===modelo?'● Seleccionado':`Elegir Modelo ${m}`}</span></button>)}
          </QuizModelGrid>
          <QuizModeSelector examMode={!estudio} disabled={state==='load'} onMode={exam=>{setModo(exam?'examen':'estudio');setErr('');}}
            description={estudio?'Corrige cada elección al responder. Nunca se registra.':registra?'Sin corrección durante el test. La entrega se registra en la evaluación oficial.':'Sin corrección durante el test. Esta simulación no se registra.'}/>
          <p style={{fontSize:'.78rem',color:'var(--text-muted)',marginBottom:6}}>Acierto +1 · error −0,25 · en blanco 0.</p>
          {state==='load'&&<QuizScreenNotice><LoaderCircle size={16}/> Preparando las preguntas…</QuizScreenNotice>}
        </section>:
        <section>
          <QuizInProgressBar identity={registra?{name:nombreOficial,email:correo}:undefined} modeLabel={estudio?'Preparación':registra?'Examen':'Simulación'}
            modelLabel={`Modelo ${modeloActual}`} number={q.numero} total={book!.preguntas.length}/>
          <QuizQuestionNavigation showCount items={book!.preguntas.map(x=>({id:x.id,number:x.numero,answered:ans[x.id]!==undefined}))} current={pos} onChoose={setPos}/>
          <QuizQuestionMetadata id={q.id}><span className="qfdos-badge" style={{fontSize:'.68rem',background:'#3b82f6',color:'#fff'}}>Modelo {modeloActual} · P{q.numero}</span>
            <span className="qfdos-badge badge-teal" style={{fontSize:'.68rem'}}>Transporte a través de membranas</span></QuizQuestionMetadata>
          <QuizQuestionTitle number={q.numero}>{q.enunciado}</QuizQuestionTitle>
          {q.figuras.length>0&&<div className={`quiz-figure-row${q.figuras.some(f=>f.panel)?' quiz-figure-row-panorama':''}`}>{figuras(q.figuras,'enunciado')}</div>}
        {estadoFig!=='idle'&&<p role="status" style={{fontSize:'.8rem'}}>{estadoFig==='load'?'Las estructuras se están cargando en segundo plano. Puedes responder las preguntas de texto.':<>No se pudieron cargar las estructuras. <button className="btn btn-sm btn-outline" onClick={()=>void cargarFiguras(book!.modelo,[...new Set(book!.preguntas.flatMap(p=>[...p.figuras,...p.opciones.flatMap(o=>o.figuras)].map(f=>f.asset)))])}>Reintentar imágenes</button></>}</p>}
        <fieldset className="quiz-native-options" disabled={state==='submit'||state==='retry'||faltaFigura}>
          <legend className="quiz-visually-hidden">Elige una respuesta o déjala en blanco</legend>
          {q.opciones.map((o,i)=><QuizNativeOption key={i} questionId={q.id} index={i} checked={ans[q.id]===i} onChoose={()=>void elegir(q.id,i)}
            figures={o.figuras.length>0?figuras(o.figuras,'opcion'):undefined}>{o.texto}</QuizNativeOption>)}
          <div><button className="btn btn-sm btn-outline" type="button" onClick={()=>borrar(q.id)}>Dejar en blanco</button></div>
        </fieldset>
        {estudio&&correccionActual&&correccionActual.opcion===ans[q.id]&&<div role="status" className="qfdos-card" style={{padding:10,marginTop:7}}>
          {correccionActual.estado==='pendiente'?'Comprobando tu respuesta…':correccionActual.estado==='correcta'?'Respuesta correcta.':correccionActual.estado==='incorrecta'?'Respuesta incorrecta. Puedes volver a intentarlo.':<>No se ha podido comprobar tu respuesta. <button className="btn btn-sm btn-outline" type="button" onClick={()=>void elegir(q.id,correccionActual.opcion)}>Reintentar</button></>}
        </div>}
        {confirm&&<div className="qfdos-card card-amber" style={{padding:12,marginTop:10}}><p>Quedan {missing} en blanco. {registra?'¿Registrar el intento?':'¿Corregir la práctica?'}</p><button className="btn btn-primary" type="button" onClick={()=>void submit()}>{registra?'Registrar intento':'Corregir práctica'}</button> <button className="btn btn-outline" type="button" onClick={()=>setConfirm(false)}>Seguir revisando</button></div>}</section>}
    </QuizScreenBody>
    <QuizScreenFooter style={rel&&q&&!nota ? {borderTop:'1px solid var(--border-color)',padding:'10px 16px'} : {display:'flex',gap:8,justifyContent:'space-between',flexWrap:'wrap'}}>
      {rel&&q&&!nota ? <QuizExamFooterRow onExit={cerrar}><QuizExamNavActions onPrev={()=>setPos(x=>x-1)} onNext={()=>setPos(x=>x+1)}
        prevDisabled={pos===0} nextDisabled={pos===book!.preguntas.length-1} submitDisabled={state==='submit'||pendientes.length>0}
        onSubmit={()=>state==='retry'?void submit():setConfirm(true)} submitText={state==='submit'?'Corrigiendo…':state==='retry'?'Reenviar intento':`${registra?'Entregar Examen':'Entregar y corregir'} (${Object.keys(ans).length}/${book!.preguntas.length})`}/></QuizExamFooterRow>
        : <><button type="button" className="btn btn-sm btn-outline" onClick={cerrar}><HelpCircle size={14}/> Cerrar test</button>
        {rel&&!nota&&<button type="button" className="btn btn-sm btn-primary" disabled={state==='load'} onClick={()=>void open()}><Play size={15}/> Comenzar Modelo {modeloActual}</button>}</>}
    </QuizScreenFooter>
  {ampliada&&<AmpliacionCuestionario imagen={ampliada} onClose={cerrarAmpliacion}/>}
  </QuizScreenDialog></QuizScreenOverlay>;
}
