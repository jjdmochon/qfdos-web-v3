import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { hayTrabajoEnCurso, EVENTO_TRABAJO_EN_CURSO } from '../utils/proteccionSalida';
import { senalConLimite } from '../services/googleSheetsService';

const CADA_5_MIN = 5 * 60 * 1000;
const MARCA = 'qfdos-refresh';
const CLAVE_ANTERIOR = 'qfdos_recarga_version';
const CLAVE_IGNORADA = 'qfdos_version_pospuesta';
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
const tiempoBuild = (x: string) => ISO.test(x) ? Date.parse(x) : NaN;
const marca = (build: string) => JSON.stringify({ build, n: 1 });
const baseUrl = () => new URL(import.meta.env.BASE_URL, location.origin);
const deRed = () => ({ cache: 'no-store' as const, signal: senalConLimite(6500) });

async function portadaComprobada(build: string): Promise<URL | null> {
  try {
    const base = baseUrl();
    const url = new URL('index.html', base);
    // Una URL explícita de HTML, fuera de navigateFallback incluso en workers anteriores.
    url.searchParams.set(MARCA, marca(build));
    url.searchParams.set('qfdos-probe', String(Date.now()));
    const resp = await fetch(url, deRed());
    if (!resp.ok) return null;
    const html = new DOMParser().parseFromString(await resp.text(), 'text/html');
    if (html.querySelector('meta[name="qfdos-build"]')?.getAttribute('content') !== build) return null;
    const scripts = Array.from(html.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'));
    const asset = scripts.map(x => new URL(x.getAttribute('src')!, base)).find(x => x.origin === base.origin && /^index-[\w-]+\.js$/.test(x.pathname.slice(`${base.pathname}assets/`.length)) && x.pathname.startsWith(`${base.pathname}assets/`));
    if (!asset) return null;
    const disponible = await fetch(asset, { ...deRed(), method: 'HEAD' });
    if (!disponible.ok || !/(?:java|ecma)script/i.test(disponible.headers.get('content-type') || '')) return null;
    return url;
  } catch { return null; }
}

export const PwaUpdatePrompt: React.FC = () => {
  const registro = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const { needRefresh: [swEnEspera] } = useRegisterSW({
    onRegisteredSW(_url: string, r?: ServiceWorkerRegistration) { registro.current = r; }
  });
  const [listo, setListo] = useState<string|null>(null);
  const comprobando = useRef(false);
  const navegando = useRef(false);
  const ignorada = useRef<string|null>(null);
  const [esperandoExamen, setEsperandoExamen] = useState(hayTrabajoEnCurso);
  const [actualizando, setActualizando] = useState(false);
  const [pospuesta, setPospuesta] = useState(false);

  const posponer = useCallback((build: string, noDisponible = false) => {
    ignorada.current = build;
    try { sessionStorage.setItem(CLAVE_IGNORADA, build); } catch { /* memoria de esta pestaña */ }
    setListo(null);
    setPospuesta(noDisponible);
  }, []);

  useEffect(() => {
    try { ignorada.current = sessionStorage.getItem(CLAVE_IGNORADA); } catch { /* opcional */ }
    const url = new URL(location.href);
    const valor = url.searchParams.get(MARCA);
    if (!valor) return;
    // Retirar una marca de navegación llegada desde una versión anterior, aunque esa
    // navegación no haya logrado cambiar de build. No lanzar otra recarga a partir de ella.
    url.searchParams.delete(MARCA);
    url.searchParams.delete('qfdos-probe');
    if (url.pathname === `${baseUrl().pathname}index.html`) url.pathname = baseUrl().pathname;
    history.replaceState(history.state, '', url.href);
    try { sessionStorage.removeItem(CLAVE_ANTERIOR); } catch { /* opcional */ }
  }, []);

  const comprobar = useCallback(async () => {
    if (!navigator.onLine || comprobando.current || navegando.current) return;
    comprobando.current = true;
    try {
      const url = new URL('version.json', baseUrl());
      url.searchParams.set('t', String(Date.now()));
      const resp = await fetch(url, deRed());
      if (!resp.ok) return;
      const { build } = await resp.json();
      if (typeof build !== 'string' || !(tiempoBuild(build) > tiempoBuild(__BUILD_TIME__)) || build === ignorada.current) return;
      if (await portadaComprobada(build) && build !== ignorada.current) {
        setListo(prev => !prev || tiempoBuild(build) >= tiempoBuild(prev) ? build : prev);
      }
    } catch { /* un fallo de red o de CDN no bloquea la aplicación */ }
    finally { comprobando.current = false; }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(comprobar, 3000);
    const intervalo = window.setInterval(comprobar, CADA_5_MIN);
    const alVolver = () => { if (document.visibilityState === 'visible') void comprobar(); };
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('online', comprobar);
    return () => {
      window.clearTimeout(t);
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

  const actualizar = useCallback(async () => {
    if (!listo || navegando.current || hayTrabajoEnCurso()) return;
    navegando.current = true;
    setActualizando(true);
    try {
      const url = await portadaComprobada(listo);
      if (hayTrabajoEnCurso()) return;
      if (!url) { posponer(listo, true); return; }
      // El nuevo HTML ya es accesible por la red: un worker lento no puede bloquearlo.
      void registro.current?.update().catch(() => undefined);
      url.hash = location.hash;
      location.replace(url.href);
    } finally { navegando.current = false; setActualizando(false); }
  }, [listo, posponer]);

  if (pospuesta && !listo) return (
    <aside className="pwa-update pwa-update--defer" aria-label="Actualización de la plataforma">
      <span role="status">La actualización aún no está disponible. Puedes seguir usando la web.</span>
      <button type="button" className="pwa-update-cerrar" onClick={()=>setPospuesta(false)}>Cerrar aviso</button>
    </aside>
  );
  if (!listo) return null;
  return (
    <aside className="pwa-update pwa-update--defer" aria-label="Actualización de la plataforma">
      <RefreshCw size={18} aria-hidden="true"/>
      <span role="status">{actualizando ? 'Comprobando la actualización…' : esperandoExamen ? 'Actualización lista. Puedes instalarla cuando cierres el examen.' : 'Hay una actualización lista.'}</span>
      <button type="button" className="pwa-update-btn" onClick={()=>void actualizar()} disabled={actualizando||esperandoExamen}>Actualizar</button>
      <button type="button" className="pwa-update-cerrar" onClick={()=>posponer(listo)} disabled={actualizando}>Seguir</button>
    </aside>
  );
};
