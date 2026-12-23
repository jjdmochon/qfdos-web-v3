import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { consultarT9 } from '../services/lecturaT9';
import { estadoRecursosT10, revisionRecursosT10 } from '../services/tema10Lecturas';
import { LoginPage } from './LoginPage';

export const rutaLibroTema10 = '#/libro/tema-10';
const base = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
const titulo = 'Libro interactivo 3D · Tema 10';

type Estado = { fase: 'cargando' | 'sin-acceso' | 'error' } | { fase: 'lista'; html: string };

function limpiarRotulosDeEdicion(html: string) {
  return html
    .replace('<title>QFDOS · Tema 10 · Libro interactivo en revisión</title>', '<title>QFDOS · Tema 10 · Libro interactivo 3D</title>')
    .replace('<footer>Borrador privado · Cinco actividades en revisión, sin publicar.</footer>', '<footer>QFDOS · Tema 10 · Libro interactivo 3D</footer>');
}

export function LibroTema10Pagina() {
  const { isAuthenticated, isProfesor, user } = useAuth();
  const [estado, setEstado] = useState<Estado>({ fase: 'cargando' });
  const [intento, setIntento] = useState(0);
  const email = user?.email;

  useEffect(() => {
    const anterior = document.title;
    document.title = `${titulo} · QFDOS`;
    return () => { document.title = anterior; };
  }, []);

  useEffect(() => {
    setEstado({ fase: 'cargando' });
    if (!isAuthenticated || !email) return;
    const control = new AbortController();
    const { signal } = control;
    void (async () => {
      if (!base) { setEstado({ fase: 'error' }); return; }
      const estadoAcceso = await estadoRecursosT10(signal);
      if (signal.aborted) return;
      if (estadoAcceso.estado === 'temporal') { setEstado({ fase: 'error' }); return; }
      if (estadoAcceso.estado !== 'lista' || estadoAcceso.datos.revision !== revisionRecursosT10 ||
          estadoAcceso.datos.libro !== true || (!isProfesor && estadoAcceso.datos.abierto !== true)) {
        setEstado({ fase: 'sin-acceso' }); return;
      }
      const r = await consultarT9(`${base}?accion=tema10Recursos`, { op: 'libro', revision: revisionRecursosT10 }, signal, 33000);
      if (signal.aborted) return;
      if (r.estado === 'denegada') { setEstado({ fase: 'sin-acceso' }); return; }
      if (r.estado === 'lista' && r.datos.revision === revisionRecursosT10 &&
          typeof r.datos.html === 'string' && r.datos.html.length > 0 && r.datos.html.length < 450000) {
        setEstado({ fase: 'lista', html: limpiarRotulosDeEdicion(r.datos.html) });
      } else {
        setEstado({ fase: 'error' });
      }
    })();
    return () => control.abort();
  }, [isAuthenticated, isProfesor, email, intento]);

  if (!isAuthenticated) return <LoginPage />;

  return <main aria-label={titulo} style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--surface)' }}>
    <header style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-color)' }}>
      <a className="btn btn-sm btn-outline" href="#/temario/tema-10">Volver a la ficha del Tema 10</a>
    </header>
    {estado.fase === 'lista' ? <iframe title={titulo} srcDoc={estado.html} sandbox="allow-scripts" style={{ border: 0, flex: '1 1 0%', minHeight: 0, width: '100%' }} /> :
      <section style={{ padding: 24 }}>
        <h1>{titulo}</h1>
        {estado.fase === 'cargando' && <p role="status">Cargando el libro…</p>}
        {estado.fase === 'sin-acceso' && <p role="alert">Este libro no está disponible en esta sesión.</p>}
        {estado.fase === 'error' && <><p role="alert">No se ha podido cargar el libro.</p><button type="button" className="btn btn-sm btn-outline" onClick={() => setIntento(i => i + 1)}>Reintentar</button></>}
      </section>}
  </main>;
}
