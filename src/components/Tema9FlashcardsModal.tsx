import {useEffect,useState} from 'react';
import {Award,LoaderCircle,X} from 'lucide-react';
import type {Flashcard,QfdosTopic} from '../data/qfdosData';
import {cargarTextoFlashcardsT9,cargarImagenesFlashcardsT9} from '../services/temaPrivado';
import {FlashcardsModal} from './FlashcardsModal';

export function Tema9FlashcardsModal({topic,estudio,onClose}:{topic:QfdosTopic;estudio:boolean;onClose:()=>void}) {
  const [texto,setTexto]=useState<Flashcard[]|null>(null), [completas,setCompletas]=useState<Flashcard[]|null>(null);
  const [imagenes,setImagenes]=useState<Record<string,string>>({});
  const [error,setError]=useState(false), [intento,setIntento]=useState(0);
  useEffect(()=>{
    const c=new AbortController();setError(false);
    void(async()=>{
      try {
        const primera=texto ? {texto,completas:null} : await cargarTextoFlashcardsT9(c.signal);
        if(c.signal.aborted) return;
        if(!primera) {setError(true);return;}
        if(primera.completas) {setCompletas(primera.completas);setTexto(primera.texto);return;}
        setTexto(primera.texto);
        const final=await cargarImagenesFlashcardsT9(primera.texto,c.signal,(n,url)=>setImagenes(v=>({...v,[n]:url})));
        if(!c.signal.aborted) {if(final)setCompletas(final);else setError(true);}
      } catch {if(!c.signal.aborted)setError(true);}
    })();
    return ()=>c.abort();
    // Solo al abrir o pedir un reintento; añadir `texto` duplicaría la petición de imágenes.
  },[intento]);
  const retry=()=>setIntento(x=>x+1);
  if(texto) {
    const cards=completas??texto.map(f=>({...f,structures:f.structures?.map(s=>({...s,imagePath:s.imagePath?imagenes[s.imagePath]:undefined}))}));
    return <FlashcardsModal topic={{...topic,flashcards:cards}} privado repasoEstudio={estudio} onClose={onClose}
      estadoEstructuras={completas ? undefined : error?'error':'cargando'} onReintentarEstructuras={retry}/>;
  }
  return <div className="modal-overlay"><div className="modal-container" role="dialog" aria-modal="true" aria-label="Flashcards del Tema 9" style={{maxWidth:820,width:'100%'}}>
    <div className="modal-header"><h2 style={{display:'flex',alignItems:'center',gap:8,margin:0,fontSize:'1.05rem'}}><Award size={19}/> Flashcards · Tema 09</h2><button className="btn btn-sm btn-outline" onClick={onClose} aria-label="Cerrar flashcards"><X size={17}/></button></div>
    <div className="modal-body" role="status" style={{display:'grid',gap:10}}>{error?<><p>No se han podido cargar las fichas. Comprueba tu sesión o inténtalo otra vez.</p><button type="button" className="btn btn-teal" onClick={retry}>Reintentar</button></>:<p><LoaderCircle size={16} style={{verticalAlign:'middle'}}/> Preparando las 22 fichas de estudio…</p>}</div>
  </div></div>;
}
