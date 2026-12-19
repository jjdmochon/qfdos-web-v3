import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { hayTrabajoEnCurso, EVENTO_TRABAJO_EN_CURSO } from '../utils/proteccionSalida';
import { senalConLimite } from '../services/googleSheetsService';

const CADA_5_MIN = 5 * 60 * 1000;
const SEGUNDOS_AVISO = 5;
const MAX_AUTOMATICAS = 2;
const CLAVE_INTENTOS = 'qfdos_recarga_version';
const MARCA_NAVEGACION = 'qfdos-refresh';
type Intento = { build: string; n: number };

function validezIntento(value: unknown): Intento | null {
  if (!value || typeof value !== 'object') return null;
  const { build, n } = value as Partial<Intento>;
  return typeof build === 'string' && typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? { build, n } : null;
}

function recuperar(): Intento {
  try {
    const marca = new URL(location.href).searchParams.get(MARCA_NAVEGACION);
    const desdeUrl = marca ? validezIntento(JSON.parse(marca)) : null;
    let guardado: Intento | null = null;
    try { guardado = validezIntento(JSON.parse(sessionStorage.getItem(CLAVE_INTENTOS) || 'null')); } catch { /* sin storage */ }
    if (desdeUrl && guardado?.build === desdeUrl.build) return { build: guardado.build, n: Math.max(guardado.n, desdeUrl.n) };
    return desdeUrl ?? guardado ?? { build: '', n: 0 };
  } catch { return { build: '', n: 0 }; }
}

async function portadaLista(build: string): Promise<boolean> {
  try {
    // No es una navegación ni una clave de precaché: se lee la portada de la red.
    const resp = await fetch(`${import.meta.env.BASE_URL}index.html?qfdos-probe=${Date.now()}`, {
      cache: 'no-store', signal: senalConLimite(5000)
    });
    if (!resp.ok) return false;
    const html = new DOMParser().parseFromString(await resp.text(), 'text/html');
    if (html.querySelector('meta[name="qfdos-build"]')?.getAttribute('content') !== build) return false;
    const base = new URL(import.meta.env.BASE_URL, location.origin);
    const recurso = Array.from(html.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
      .map(x => new URL(x.getAttribute('src')!, base))
      .find(url => url.origin === base.origin && url.pathname.startsWith(`${base.pathname}assets/`));
    if (!recurso) return false;
    const disponible = await fetch(recurso.href, { method: 'HEAD', cache: 'no-store', signal: senalConLimite(4000) });
    return disponible.ok && /(?:java|ecma)script/i.test(disponible.headers.get('content-type') || '');
  } catch { return false; }
}

async function navegadorListo(registro?: ServiceWorkerRegistration): Promise<boolean> {
  const sw = navigator.serviceWorker;
  if (!sw) return true;
  if (!registro) return !sw.controller;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let alCambiar: (() => void) | undefined;
  try {
    const update = await Promise.race([registro.update(), new Promise<null>(ok => { timer = setTimeout(() => ok(null), 4000); })]);
    if (!update) return false;
    clearTimeout(timer);
    if (!registro.waiting && !registro.installing) return !sw.controller || !!registro.active;
    return await new Promise<boolean>(ok => {
      alCambiar = () => ok(!!registro.active);
      sw.addEventListener('controllerchange', alCambiar, { once: true });
      timer = setTimeout(() => ok(!registro.waiting && !registro.installing && !!registro.active), 4000);
      registro.waiting?.postMessage({ type: 'SKIP_WAITING' });
      if (!registro.waiting && !registro.installing && registro.active) ok(true);
    });
  } catch { return false; }
  finally {
    clearTimeout(timer);
    if (alCambiar) sw.removeEventListener('controllerchange', alCambiar);
  }
}

export const PwaUpdatePrompt: React.FC = () => {
  const registro = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const { needRefresh: [swEnEspera] } = useRegisterSW({
    onRegisteredSW(_url: string, r?: ServiceWorkerRegistration) { registro.current = r; }
  });
  const [nueva, setNueva] = useState<string | null>(null);
  const nuevaActual = useRef<string | null>(null);
  const [ocultada, setOcultada] = useState<string | null>(null);
  const [intentos, setIntentos] = useState<Intento>(recuperar);
  const intentoActual = useRef(intentos);
  const [esperandoExamen, setEsperandoExamen] = useState(hayTrabajoEnCurso);
  const [cuenta, setCuenta] = useState(SEGUNDOS_AVISO);
  const [recargando, setRecargando] = useState(false);
  const enTransito = useRef(false);

  useEffect(() => {
    const url = new URL(location.href);
    const marca = url.searchParams.get(MARCA_NAVEGACION);
    if (!marca) return;
    try { if (validezIntento(JSON.parse(marca))?.build !== __BUILD_TIME__) return; } catch { return; }
    url.searchParams.delete(MARCA_NAVEGACION);
    history.replaceState(history.state, '', url.href);
    try { sessionStorage.removeItem(CLAVE_INTENTOS); } catch { /* opcional */ }
  }, []);

  const comprobar = useCallback(async () => {
    if (!navigator.onLine) return;
    try {
      const resp = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store', signal: senalConLimite(5000) });
      if (!resp.ok) return;
      const { build } = await resp.json();
      if (typeof build !== 'string' || !build) return;
      const pendiente = build === __BUILD_TIME__ ? null : build;
      nuevaActual.current = pendiente;
      setNueva(pendiente);
    } catch { /* sin red: no bloquear ni asumir una versión */ }
  }, []);

  useEffect(() => {
    const inicial = window.setTimeout(comprobar, 3000);
    const intervalo = window.setInterval(comprobar, CADA_5_MIN);
    const alVolver = () => { if (document.visibilityState === 'visible') comprobar(); };
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('online', comprobar);
    return () => {
      window.clearTimeout(inicial);
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('online', comprobar);
    };
  }, [comprobar]);
  useEffect(() => { if (swEnEspera) void comprobar(); }, [swEnEspera, comprobar]);
  useEffect(() => {
    const revisar = () => setEsperandoExamen(hayTrabajoEnCurso());
    revisar();
    window.addEventListener(EVENTO_TRABAJO_EN_CURSO, revisar);
    return () => window.removeEventListener(EVENTO_TRABAJO_EN_CURSO, revisar);
  }, []);

  const agotado = nueva !== null && intentos.build === nueva && intentos.n >= MAX_AUTOMATICAS;
  const recargar = useCallback(async () => {
    if (!nueva || enTransito.current || hayTrabajoEnCurso()) return;
    enTransito.current = true;
    setRecargando(true);
    try {
      const coherente = await portadaLista(nueva) && await navegadorListo(registro.current);
      // Se puede iniciar un examen mientras comprobamos la portada o el worker.
      if (hayTrabajoEnCurso() || nuevaActual.current !== nueva) return;
      const anterior = intentoActual.current;
      const siguiente = { build: nueva, n: (anterior.build === nueva ? anterior.n : 0) + 1 };
      intentoActual.current = siguiente;
      setIntentos(siguiente);
      try { sessionStorage.setItem(CLAVE_INTENTOS, JSON.stringify(siguiente)); } catch { /* la marca de URL conserva el límite */ }
      if (!coherente) return;
      const url = new URL(location.href);
      url.searchParams.set(MARCA_NAVEGACION, JSON.stringify(siguiente));
      location.replace(url.href);
    } finally {
      enTransito.current = false;
      setRecargando(false);
    }
  }, [nueva]);

  const descartada = nueva !== null && ocultada === nueva;
  useEffect(() => {
    if (nueva === null || esperandoExamen || agotado || recargando || descartada) return;
    const fin = Date.now() + SEGUNDOS_AVISO * 1000;
    setCuenta(SEGUNDOS_AVISO);
    const t = window.setInterval(() => {
      const restante = Math.ceil((fin - Date.now()) / 1000);
      if (restante <= 0) { window.clearInterval(t); void recargar(); }
      else setCuenta(restante);
    }, 250);
    return () => window.clearInterval(t);
  }, [nueva, esperandoExamen, agotado, recargando, descartada, recargar]);

  if (nueva === null || descartada) return null;
  if (esperandoExamen) return (
    <div className="pwa-update" role="status" aria-live="polite">
      <RefreshCw size={18} aria-hidden="true"/><span>Hay una versión nueva. Esperaremos a que termines o cierres el examen.</span>
    </div>
  );
  if (agotado) return (
    <aside className="pwa-update pwa-update--defer" aria-label="Actualización de la plataforma">
      <RefreshCw size={18} aria-hidden="true"/>
      <span role="status">{recargando ? 'Comprobando la versión nueva…' : 'No se pudo cargar la versión nueva. Puedes seguir usando la plataforma o volver a intentarlo.'}</span>
      <button type="button" className="pwa-update-btn" onClick={()=>void recargar()} disabled={recargando}>Reintentar</button>
      <button type="button" className="pwa-update-cerrar" onClick={()=>setOcultada(nueva)} disabled={recargando}>Seguir</button>
    </aside>
  );
  return (
    <div className="pwa-bloqueo" role="alertdialog" aria-modal="true" aria-labelledby="pwa-bloqueo-titulo">
      <div className="pwa-bloqueo-caja">
        <RefreshCw size={28} aria-hidden="true" className={recargando ? 'pwa-girando' : undefined}/>
        <h2 id="pwa-bloqueo-titulo">Hay una versión nueva de la plataforma</h2>
        <p>{recargando ? 'Comprobando la versión nueva…' : `Comprobamos la actualización en ${cuenta} s.`}</p>
        <button type="button" className="pwa-update-btn" onClick={()=>void recargar()} disabled={recargando}>Recargar ahora</button>
      </div>
    </div>
  );
};
