import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import type { QfdosAnnouncement } from '../data/qfdosData';
import {
  getClavePublicacion, leerAvisosPublicados, publicacionDisponible,
  publicarAvisosNuevos, type ResultadoPublicacion
} from '../services/contenidoRemoto';

export function PublicarAvisosNuevos({ avisos }: { avisos: QfdosAnnouncement[] }) {
  const [clave, setClave] = useState(getClavePublicacion);
  const [publicados, setPublicados] = useState<QfdosAnnouncement[] | null>(null);
  const [revisado, setRevisado] = useState(false);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoPublicacion | null>(null);
  const disponible = publicacionDisponible();

  useEffect(() => {
    if (!disponible) return;
    let vivo = true;
    leerAvisosPublicados().then(a => {
      if (vivo) { setPublicados(a); setRevisado(true); }
    });
    return () => { vivo = false; };
  }, [disponible]);

  if (!disponible) return null;

  const ya = new Set(publicados?.map(a => a.id));
  const candidatos = publicados ? avisos.filter(a => /^ann_\d{13}$/.test(a.id) && !ya.has(a.id)) : [];
  const seleccion = candidatos.filter(a => elegidos.includes(a.id));

  async function publicar() {
    if (enviando || !seleccion.length || seleccion.length > 10 || !clave.trim()) return;
    setEnviando(true);
    setResultado(null);
    try {
      const r = await publicarAvisosNuevos(seleccion, clave);
      setResultado(r);
      if (r.ok) {
        setPublicados(anterior => [...seleccion, ...(anterior || [])]);
        setElegidos([]);
      }
    } finally { setEnviando(false); }
  }

  return (
    <section className="publicar-box" aria-labelledby="titulo-publicar-avisos">
      <div className="publicar-cabecera">
        <Globe size={17} color="var(--teal-ink)" aria-hidden="true" />
        <div>
          <strong id="titulo-publicar-avisos">Publicar solo avisos nuevos</strong>
          <p>Selecciona los borradores que verá el alumnado. Las fichas, los demás avisos, el glosario y los enlaces no cambian.</p>
        </div>
      </div>
      <p aria-live="polite">{!revisado ? 'Comprobando el tablón publicado…' : !publicados
        ? 'No se pudo comprobar el tablón. No se publicará nada; vuelve a abrir esta pestaña para reintentar.'
        : !candidatos.length ? 'No hay avisos nuevos preparados en este navegador.' : 'Borradores disponibles (máximo 10 por publicación):'}</p>
      {!!candidatos.length && (
        <>
          <fieldset disabled={enviando} style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="eyebrow">Avisos que se publicarán</legend>
            {candidatos.map(a => (
              <label key={a.id} style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '4px 0' }}>
                <input type="checkbox" checked={elegidos.includes(a.id)}
                  disabled={elegidos.length >= 10 && !elegidos.includes(a.id)}
                  onChange={e => {
                    const marcado = e.target.checked;
                    setElegidos(prev => marcado ? [...prev, a.id] : prev.filter(id => id !== a.id));
                  }} />
                <span>{a.title}{a.imageUrl && <small> · Con imagen</small>}</span>
              </label>
            ))}
          </fieldset>
          <div className="publicar-clave">
            <label className="eyebrow" htmlFor="clave-publicar-avisos">Clave de publicación</label>
            <input type="password" className="form-input" id="clave-publicar-avisos" autoComplete="off"
              value={clave} onChange={e => setClave(e.target.value)} disabled={enviando} />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => void publicar()}
            style={{ alignSelf: 'flex-start' }} disabled={enviando || !seleccion.length || !clave.trim()}>
            {enviando ? 'Publicando…' : `Publicar avisos seleccionados (${seleccion.length})`}
          </button>
        </>
      )}
      {resultado && <div role="status" className={`entrega-aviso ${resultado.ok ? 'entrega-aviso--ok' : 'entrega-aviso--warn'}`}>{resultado.mensaje}</div>}
    </section>
  );
}
