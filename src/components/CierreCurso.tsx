import { ArrowLeft, ArrowRight, ExternalLink, FileText, Film, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { recurso } from '../services/rutas';
import './CierreCurso.css';
import { REEL_CIERRE } from '../data/cierreYWrapped';

export const CIERRE_ID = 'cierre-curso';
const PRESENTACION = 'https://pradogrado2627.ugr.es/mod/resource/view.php?id=262179';
const VIDEO = 'cierre-curso/bonus-episode-english.mp4';
const VIDEO_POSTER = 'cierre-curso/bonus-episode-english.jpg';
const DECK_POSTER = 'cierre-curso/qfdos-cierre-de-curso-portada.webp';
const RESUMEN_POSTER = 'historias/resumen-final-qfdos-2627.jpg';
const SPOTIFY = 'https://open.spotify.com/episode/2VkpsTW8plsKD2wM1Z1pIe?si=ihX22Kx3RdSunIm6IFz_Dg';

export function CierreCursoTarjeta({ onAbrir }: { onAbrir: () => void }) {
  return <article className="qfdos-card card-teal cierre-tarjeta" aria-labelledby="cierre-tarjeta-titulo">
    <div className="cierre-tarjeta-portada">
      <svg className="cierre-tarjeta-arte" viewBox="221 331 276 278" aria-hidden="true" focusable="false">
        <image href={recurso(RESUMEN_POSTER)} x={0} y={0} width={540} height={960} />
      </svg>
      <div className="cierre-tarjeta-firma"><span /> QFDOS · GRUPO E</div>
      <span className="cierre-tarjeta-capsula">Módulo final</span>
      <h3 id="cierre-tarjeta-titulo">Cierre de curso</h3>
      <div className="cierre-tarjeta-subtitulo">De Química Farmacéutica II<br />a la Farmacia de 2030</div>
    </div>
    <div className="cierre-tarjeta-cuerpo">
      <p>Un repaso a lo que habéis hecho durante el cuatrimestre y una mirada al futuro del diseño de fármacos.</p>
      <ul className="cierre-tarjeta-lista"><li><FileText size={15} aria-hidden="true" /> Presentación de la última clase</li><li><Film size={15} aria-hidden="true" /> Bonus cinematográfico en inglés</li></ul>
      <div className="cierre-tarjeta-acciones">
        <button type="button" className="btn btn-secondary" onClick={onAbrir}>Abrir el módulo final <ArrowRight size={16} aria-hidden="true" /></button>
        <a className="cierre-tarjeta-resumen" href={recurso(REEL_CIERRE.ruta)} target="_blank" rel="noopener noreferrer" aria-label={`Ver el vídeo resumen del cuatrimestre, ${REEL_CIERRE.duracionAccesible} (nueva pestaña)`}><Play size={16} aria-hidden="true" /><span>Ver resumen del cuatrimestre</span><span className="cierre-tarjeta-duracion">{REEL_CIERRE.duracion}</span><ExternalLink size={13} aria-hidden="true" /></a>
      </div>
    </div>
  </article>;
}

export function CierreCursoSection({ onVolver }: { onVolver: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, []);
  return <section className="container cierre-curso" aria-labelledby="cierre-titulo">
    <button type="button" className="btn btn-sm btn-outline cierre-volver" onClick={onVolver}><ArrowLeft size={16} aria-hidden="true" /> Volver al temario</button>
    <header className="cierre-cabecera">
      <span className="qfdos-badge badge-teal cierre-etiqueta">Módulo final · Grupo E</span>
      <h1 id="cierre-titulo" className="page-title" tabIndex={-1} ref={heading}>Cierre de curso</h1>
      <p>De Química Farmacéutica II a la Farmacia de 2030.</p>
    </header>
    <div className="cierre-recursos">
      <article className="qfdos-card card-teal cierre-recurso" aria-labelledby="cierre-presentacion">
        <a className="cierre-portada" href={PRESENTACION} target="_blank" rel="noopener noreferrer" aria-label="Abrir la presentación de cierre en PRADO (nueva pestaña)"><img src={recurso(DECK_POSTER)} alt="Portada de la presentación Cierre de curso" width={1144} height={661} /></a>
        <div className="cierre-recurso-texto">
          <span className="cierre-recurso-tipo"><FileText size={16} aria-hidden="true" /> Presentación · PDF</span>
          <h2 id="cierre-presentacion">Presentación de cierre</h2>
          <p>Las diapositivas de la última clase, incluida la comparación de semaglutida y tirzepatida. Se abren con tu acceso habitual a PRADO.</p>
          <a className="btn btn-secondary" href={PRESENTACION} target="_blank" rel="noopener noreferrer">Abrir presentación en PRADO <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      </article>
      <article className="qfdos-card card-teal cierre-recurso" aria-labelledby="cierre-video">
        <video className="cierre-player" poster={recurso(VIDEO_POSTER)} src={recurso(VIDEO)} width={1280} height={720} controls playsInline preload="metadata" aria-label="Reproducir The Post-Binding Paradigm, narrado en inglés">Puedes ver el vídeo en Spotify.</video>
        <div className="cierre-recurso-texto">
          <span className="cierre-recurso-tipo"><Film size={16} aria-hidden="true" /> Vídeo cinematográfico · Inglés · 7:05</span>
          <h2 id="cierre-video">The Post-Binding Paradigm</h2>
          <p>¿Qué debe hacer un fármaco después de unirse a su diana? Esa decisión guía el diseño.</p>
          <a className="btn btn-outline" href={SPOTIFY} target="_blank" rel="noopener noreferrer">Ver también en Spotify <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      </article>
    </div>
  </section>;
}
