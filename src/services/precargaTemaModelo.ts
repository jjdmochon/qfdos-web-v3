import {getSesion} from './sesion';
import {cuadernilloTema9,type ModeloT9} from './tema9Test';
import {cuadernilloTema10,type ModeloT10} from './tema10Test';

const ambito=()=>{const s=getSesion();return s?`${s.email}:${s.rol}`:'';};
type Entrada<T>={ambito:string;clave:string;control:AbortController;vence:number;resultado:Promise<T|null>};
function cache<M extends string,T>(leer:(m:M,rev:string,signal:AbortSignal)=>Promise<T|null>){
  const entradas=new Map<string,Entrada<T>>();
  const limpiar=()=>{for(const e of entradas.values())e.control.abort();entradas.clear();};
  function buscar(m:M,rev:string){
    const sesion=ambito();
    const previo=entradas.get(m);
    return sesion&&previo&&previo.ambito===sesion&&previo.clave===rev&&previo.vence>=Date.now()&&!previo.control.signal.aborted?previo:null;
  }
  function iniciar(m:M,rev:string){
    const sesion=ambito();if(!sesion||!rev)return null;
    const control=new AbortController();
    const resultado=leer(m,rev,control.signal).catch(()=>null);
    const entrada={ambito:sesion,clave:rev,control,vence:Infinity,resultado};
    entradas.set(m,entrada);
    void resultado.then(x=>{
      if(entradas.get(m)!==entrada)return;
      if(!x){entradas.delete(m);return;}
      entrada.vence=Date.now()+20000;
      window.setTimeout(()=>{if(entradas.get(m)===entrada)entradas.delete(m);},20000);
    });
    return entrada;
  }
  function preparar(m:M,rev:string){void (buscar(m,rev)??iniciar(m,rev))?.resultado;}
  async function tomar(m:M,rev:string,signal:AbortSignal){
    const sesion=ambito();if(!sesion||signal.aborted)return null;
    const anticipada=buscar(m,rev);
    if(anticipada){const dato=await anticipada.resultado;if(signal.aborted||ambito()!==sesion)return null;if(dato)return dato;}
    const actual=buscar(m,rev)??iniciar(m,rev); if(!actual)return null;
    const dato=await actual.resultado;
    return signal.aborted||ambito()!==sesion?null:dato;
  }
  return {preparar,tomar,limpiar};
}
const t9=cache(cuadernilloTema9), t10=cache(cuadernilloTema10);
export const prepararModeloT9=(m:ModeloT9,rev:string)=>t9.preparar(m,rev);
export const prepararModeloT10=(m:ModeloT10,rev:string)=>t10.preparar(m,rev);
export const tomarModeloT9=(m:ModeloT9,rev:string,s:AbortSignal)=>t9.tomar(m,rev,s);
export const tomarModeloT10=(m:ModeloT10,rev:string,s:AbortSignal)=>t10.tomar(m,rev,s);
export const limpiarModelosPrecargados=()=>{t9.limpiar();t10.limpiar();};
