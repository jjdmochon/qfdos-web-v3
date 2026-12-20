import {AlertCircle, CheckCircle2, Clock, Download, HelpCircle, Trash2} from 'lucide-react';
import {useState} from 'react';
import {limpiarCopiaHistorialPropio, type FilaHistorial} from '../services/temaHistorialPropio';
import {QuizRegistroBuscador, QuizRegistroEstadisticas, quizRegistroCoincide} from './QuizRegistroCompartido';

interface Props {
  tema: 'tema-09' | 'tema-10'; correo: string; esDocente: boolean;
  historial: {fase: 'cargando' | 'lista' | 'error'; filas: FilaHistorial[]};
  actualizar: () => void; abrirTest: () => void;
}

function exportar(tema: Props['tema'], filas: FilaHistorial[]) {
  const campo = (v: unknown) => {
    const texto = String(v ?? '');
    return `"${(/^[\t\r\n]|^\s*[=+@-]/.test(texto) ? "'"+texto : texto).replace(/"/g, '""')}"`;
  };
  const datos = [['Fecha y Hora','Tema','Modelo','Estudiante','Correo Electrónico','Calificación (/10)','Aciertos','Total Preguntas','Origen'],
    ...filas.map(({registro:r,origen}) => [r.timestamp,r.topicId,r.modelName,r.studentName,r.studentEmail,r.score.toFixed(1),r.correctCount,r.totalQuestions,origen==='oficial'?'Hoja oficial':'Solo en este navegador'])];
  const url=URL.createObjectURL(new Blob(['\uFEFF',datos.map(f=>f.map(campo).join(';')).join('\n')],{type:'text/csv;charset=utf-8;'}));
  const link=document.createElement('a');
  link.href=url; link.download=`QFDOS_Calificaciones_${tema}_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function TemaRegistroPanel({tema,correo,esDocente,historial,actualizar,abrirTest}:Props) {
  const [busqueda,setBusqueda]=useState('');
  const numero=Number(tema.slice(-2));
  const filas=historial.filas.filter(({registro:r})=>quizRegistroCoincide(r,busqueda));
  const fase=historial.fase;
  const limpiar=()=>{
    if (!window.confirm(`¿Limpiar la copia local del historial del Tema ${numero} y volver a consultar la hoja? No se borran notas oficiales ni intentos pendientes.`)) return;
    limpiarCopiaHistorialPropio(tema,correo); actualizar();
  };
  return <section>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem',flexWrap:'wrap',gap:10}}>
      <div>
        <h4 style={{fontSize:'1rem',fontWeight:800,color:'var(--navy-ink)',margin:'0 0 2px 0'}}>{esDocente?'Historial de Autoevaluaciones Registradas':'Mis Evaluaciones Realizadas'}</h4>
        <p style={{fontSize:'.76rem',color:'var(--text-muted)',margin:0,overflowWrap:'anywhere'}}>Intentos propios del Tema {numero} · <span className="font-mono">{correo}</span></p>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button type="button" className="btn btn-sm btn-primary" disabled={!filas.length} style={{fontSize:'.76rem',fontWeight:700}} onClick={()=>exportar(tema,filas)}><Download size={14}/> Exportar CSV</button>
        <button type="button" className="btn btn-sm btn-outline" disabled={!historial.filas.length||fase==='cargando'} style={{color:'var(--accent-red)',borderColor:'var(--accent-red)',fontSize:'.76rem'}} onClick={limpiar} title="Limpiar solo la copia local de este tema"><Trash2 size={14}/> Limpiar Caché</button>
      </div>
    </div>
    <div role="status" style={{marginBottom:'1rem',background:fase==='error'?'var(--semantic-warn-bg)':'var(--semantic-ok-bg)',border:'1px solid var(--border-color)',borderRadius:'var(--radius-md)',padding:'9px 12px',display:'flex',alignItems:'center',gap:8,fontSize:'.78rem',color:'var(--text-main)'}}>
      {fase==='cargando'?<Clock size={15}/>:fase==='error'?<AlertCircle size={15} color="var(--accent-amber)"/>:<CheckCircle2 size={15} color="var(--accent-emerald)"/>}
      <span>{fase==='cargando'?'Consultando la hoja oficial…':fase==='error'?'No se ha podido consultar la hoja oficial. Si hay intentos de este navegador, se muestran abajo.':'Historial del tema: incluye los intentos de la hoja oficial hechos desde otros navegadores.'}</span>
      {fase!=='cargando'&&<button type="button" className="btn btn-sm btn-ghost" style={{marginLeft:'auto',fontSize:'.74rem'}} onClick={actualizar}>{fase==='error'?'Reintentar':'Actualizar'}</button>}
    </div>
    <QuizRegistroEstadisticas records={filas.map(f=>f.registro)}/>
    <div style={{display:'flex',gap:10,marginBottom:'1rem',flexWrap:'wrap',alignItems:'center'}}>
      <QuizRegistroBuscador value={busqueda} onChange={setBusqueda}/>
      <span className="qfdos-badge badge-navy" style={{flexShrink:0}}>Solo Tema {numero}</span>
    </div>
    {!filas.length&&fase!=='cargando'&&<div style={{textAlign:'center',padding:'2.5rem 1rem',background:'var(--surface-raised)',borderRadius:'var(--radius-lg)'}}>
      <HelpCircle size={36} color="var(--text-muted)" style={{margin:'0 auto 8px',display:'block',opacity:.6}}/>
      <p style={{fontSize:'.9rem',fontWeight:700}}>No hay registros de evaluación para mostrar</p>
      {busqueda?<p>Prueba con otro término de búsqueda.</p>:<button type="button" className="btn btn-sm btn-primary" onClick={abrirTest}>Realizar Test Ahora</button>}
    </div>}
    <div style={{display:'flex',flexDirection:'column',gap:10}}>{filas.map(({registro:r,origen})=>{
      const aprobado=r.score>=5; const fecha=new Date(r.timestamp);
      return <article key={`${origen}:${r.id}`} className="qfdos-card" style={{padding:'12px 16px',background:'var(--surface)',display:'flex',flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:10}}>
        <div style={{display:'flex',alignItems:'center',gap:12,minWidth:0}}>
          <div className="font-mono" style={{width:52,height:52,borderRadius:10,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:aprobado?'rgba(16,185,129,.12)':'rgba(239,68,68,.12)',border:`1.5px solid ${aprobado?'#10b981':'#ef4444'}`,color:aprobado?'var(--ok-ink)':'var(--bad-ink)',flexShrink:0}}>
            <strong style={{fontSize:'1.15rem',lineHeight:1}}>{r.score.toFixed(1)}</strong><span style={{fontSize:'.62rem',fontWeight:700}}>/ 10</span>
          </div>
          <div style={{minWidth:0,overflowWrap:'anywhere'}}>
            <div style={{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}><strong>{r.studentName||r.modelName}</strong>{r.studentName&&<span className="qfdos-badge badge-navy">{r.modelName}</span>}
              <span className={`qfdos-badge ${origen==='oficial'?'badge-teal':'badge-amber'}`}>{origen==='oficial'?'Hoja oficial':'Solo en este navegador'}</span></div>
            <div style={{fontSize:'.76rem',color:'var(--text-muted)',display:'flex',gap:8,flexWrap:'wrap'}}><span>{r.studentEmail}</span>{Number.isFinite(fecha.getTime())&&<span><Clock size={12}/> {fecha.toLocaleDateString('es-ES')}</span>}</div>
          </div>
        </div>
        <div style={{fontSize:'.82rem',fontWeight:700,color:'var(--navy-ink)'}}>{r.correctCount} / {r.totalQuestions} aciertos</div>
      </article>;
    })}</div>
  </section>;
}
