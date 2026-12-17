import { getSesion, renovarSiHaceFalta, tokenSesion } from './sesion';
import { senalConLimite } from './googleSheetsService';
const base=(import.meta.env.VITE_PRACTICAS_WEBAPP_URL??'').trim();
export async function verificarAccesoEvaluacion(signal:AbortSignal):Promise<boolean | null> {
  const email=getSesion()?.email;
  if(!base || !email) return null;
  try {
    await renovarSiHaceFalta();
    const sesion=tokenSesion();
    if(!sesion || signal.aborted || getSesion()?.email!==email) return null;
    const r=await fetch(`${base}?accion=evaluacionAcceso`,{method:'POST',body:JSON.stringify({sesion}),headers:{'Content-Type':'text/plain;charset=utf-8'},signal:senalConLimite(10000,signal),cache:'no-store',credentials:'omit',redirect:'follow'});
    const d=await r.json();
    return d?.ok===true && typeof d.evaluacion==='boolean' && getSesion()?.email===email ? d.evaluacion : null;
  } catch { return null; }
}
