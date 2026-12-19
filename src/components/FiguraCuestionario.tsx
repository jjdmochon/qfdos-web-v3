import {useEffect,useRef,useState} from 'react';
import {Maximize2,X,ZoomIn,ZoomOut} from 'lucide-react';
import './FiguraCuestionario.css';

type Posicion='enunciado'|'opcion';
export interface ImagenCuestionario {src:string;alt:string;titulo:string;panorama?:boolean;}

export function FiguraCuestionario({imagen,posicion,panel,onAmpliar}:{imagen:ImagenCuestionario;posicion:Posicion;panel?:'left'|'right';onAmpliar:(imagen:ImagenCuestionario,origen:HTMLButtonElement)=>void}) {
 return <button type="button" className={`figura-cuestionario figura-cuestionario-${posicion}${panel?' figura-cuestionario-panorama':''}`} aria-label={`Ampliar ${panel?'esquema completo':imagen.titulo}`} onClick={e=>onAmpliar(imagen,e.currentTarget)}>
  <span className="figura-cuestionario-imagen"><img src={imagen.src} alt={panel?(panel==='left'?'Mitad izquierda del esquema':'Mitad derecha del esquema'):imagen.alt} className={panel?`figura-cuestionario-panel-${panel}`:undefined}/></span>
  <span className="figura-cuestionario-pie" aria-hidden="true"><Maximize2 size={12}/>{panel?'Ver esquema completo':'Clic para ampliar'}</span>
 </button>;
}

export function AmpliacionCuestionario({imagen,onClose}:{imagen:ImagenCuestionario;onClose:()=>void}) {
 const ref=useRef<HTMLDialogElement>(null);
 const [zoom,setZoom]=useState<'ajustar'|'doble'|'nativo'>('ajustar');
 useEffect(()=>{
  const dialogo=ref.current;
  if(!dialogo)return;
  dialogo.showModal();
  const teclado=(e:KeyboardEvent)=>{
   if(!dialogo.open)return;
   if(e.key==='Tab'){e.stopPropagation();return;}
   if(e.key!=='Escape')return;
   e.preventDefault();e.stopImmediatePropagation();onClose();
  };
  window.addEventListener('keydown',teclado,true);
  return()=>{window.removeEventListener('keydown',teclado,true);if(dialogo.open)dialogo.close();};
 },[onClose]);
 return <dialog ref={ref} className="figura-cuestionario-dialogo" aria-label={`Imagen ampliada: ${imagen.titulo}`} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <article className="figura-cuestionario-visor"><header><h3>{imagen.titulo}</h3><div><button className="btn btn-sm btn-outline" type="button" onClick={()=>setZoom(x=>x==='nativo'?'ajustar':x==='doble'||!imagen.panorama?'nativo':'doble')}>{zoom==='nativo'?<ZoomOut size={16}/>:<ZoomIn size={16}/>} {zoom==='nativo'?'Ajustar':zoom==='doble'||!imagen.panorama?'Zoom 100%':'Acercar 2×'}</button><button autoFocus className="btn btn-sm btn-outline" type="button" onClick={onClose} aria-label="Cerrar ampliación"><X size={16}/> Cerrar</button></div></header>
  <div key={zoom} className={`figura-cuestionario-vista${zoom!=='ajustar'?' figura-cuestionario-vista-real':''}${zoom==='doble'?' figura-cuestionario-vista-doble':''}`} tabIndex={0} aria-label="Vista desplazable de la imagen"><img src={imagen.src} alt={imagen.alt}/></div></article>
 </dialog>;
}
