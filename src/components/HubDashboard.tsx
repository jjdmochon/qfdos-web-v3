import React, { useMemo, useState } from 'react';
import { QfdosTopic, QfdosAnnouncement, QfdosResourceLink, moleculaDeTarjeta, contarPreguntas, contarFlashcards } from '../data/qfdosData';
import { avisosRecientesPrimero } from '../utils/avisos';
import { useAuth } from '../context/AuthContext';
import {
  Award, Activity, Bell, ArrowRight, ChevronRight, FileText,
  ShieldCheck, UploadCloud, FlaskConical, Shuffle, Lock, Calendar,
  Globe, Database, ExternalLink, Headphones, Download, Video, Newspaper
} from 'lucide-react';

/** Fecha de un enlace (`2026-10-06`) como «6 oct 2026». */
const fechaCorta = (iso?: string) => {
  const d = iso ? new Date(`${iso}T12:00:00`) : null;
  return d && !isNaN(d.getTime())
    ? d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
};

/** Las rutas relativas (estructuras/x.xlsx) cuelgan de BASE_URL. */
const urlEnlace = (u: string) => (/^(https?:|data:|blob:|\/)/i.test(u) ? u : `${import.meta.env.BASE_URL}${u}`);

interface HubDashboardProps {
  topics: QfdosTopic[];
  announcements: QfdosAnnouncement[];
  resourceLinks?: QfdosResourceLink[];
  onSelectTopic: (topic: QfdosTopic) => void;
  onNavigateToCourseInfo: () => void;
  onNavigateToTemas: () => void;
  onNavigateToSimulador: () => void;
  onNavigateToAdmet: () => void;
  onNavigateToPracticas: () => void;
  onOpenExamGenerator: () => void;
  onOpenAdminCms: () => void;
  onOpenFirSimulator?: () => void;
  onOpenTema1Exam?: () => void;
  onNavigateToEnlaces?: () => void;
}

export const HubDashboard: React.FC<HubDashboardProps> = ({
  topics,
  announcements,
  resourceLinks = [],
  onSelectTopic,
  onNavigateToCourseInfo,
  onNavigateToTemas,
  onNavigateToSimulador,
  onNavigateToAdmet,
  onNavigateToPracticas,
  onOpenExamGenerator,
  onOpenAdminCms,
  onOpenFirSimulator,
  onOpenTema1Exam,
  onNavigateToEnlaces
}) => {
  const { isProfesor } = useAuth();

  // Tablón: los 3 avisos más recientes; el resto, detrás de un enlace
  const AVISOS_A_LA_VISTA = 3;
  const [verTodosAvisos, setVerTodosAvisos] = useState(false);
  const avisosOrdenados = useMemo(() => avisosRecientesPrimero(announcements), [announcements]);
  const avisosVisibles = verTodosAvisos ? avisosOrdenados : avisosOrdenados.slice(0, AVISOS_A_LA_VISTA);
  const anteriores = Math.max(0, avisosOrdenados.length - AVISOS_A_LA_VISTA);

  // Últimas noticias: los enlaces de interés más recientes (a igual fecha, el orden de la lista)
  const NOTICIAS_A_LA_VISTA = 4;
  const ultimasNoticias = useMemo(
    () => resourceLinks
      .map((l, i) => ({ l, i }))
      .sort((a, b) => (b.l.addedAt ?? '').localeCompare(a.l.addedAt ?? '') || a.i - b.i)
      .slice(0, NOTICIAS_A_LA_VISTA)
      .map(x => x.l),
    [resourceLinks]
  );

  // Catálogo plano de fármacos con estructura, para el foco estructural
  const catalogue = useMemo(
    () =>
      topics.flatMap(t =>
        (t.drugs ?? [])
          .filter(d => d.smiles?.trim())
          .map(d => ({ drug: d, topic: t }))
      ),
    [topics]
  );

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const spotlight = catalogue[spotlightIdx % Math.max(1, catalogue.length)];

  const totalDrugs = catalogue.length;
  const totalQuestions = topics.reduce((n, t) => n + contarPreguntas(t), 0);
  const totalCards = topics.reduce((n, t) => n + contarFlashcards(t), 0);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>

      {/* Panel de profesor — punto de entrada visible a la gestión de materiales */}
      {isProfesor && (
        <div className="professor-banner" style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <ShieldCheck size={20} color="var(--mint)" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.92rem' }}>
                Panel de profesor
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }}>
                Sube apuntes y diapositivas, edita el temario y genera exámenes
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={onOpenAdminCms} className="btn btn-sm btn-mint" style={{ fontWeight: 700 }}>
              <UploadCloud size={14} /> Subir materiales
            </button>
            <button
              onClick={onOpenAdminCms}
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.24)' }}
            >
              <FileText size={14} /> Editar temario
            </button>
            <button
              onClick={onOpenExamGenerator}
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.24)' }}
            >
              <Award size={14} /> Generar examen
            </button>
          </div>
        </div>
      )}

      {/* Carrusel de historias (HistoriasQfdos partes="banda") escondido de momento: con los
          círculos sobre la portada basta. Para recuperarlo, montarlo aquí con partes="banda". */}

      {/*
        Examen del Tema 1.

        Va en cabecera y no dentro del temario a proposito: el alumnado entra al
        hub y tiene que ver el examen abierto sin buscarlo por los modulos.
      */}
      {onOpenTema1Exam && (
        <div
          style={{
            marginBottom: '1.75rem',
            padding: '18px 20px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #0d9488 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '18px',
            flexWrap: 'wrap',
            boxShadow: '0 6px 18px rgba(30, 58, 138, 0.22)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 'min(260px, 100%)', flex: 1 }}>
            <Award size={26} color="#fff" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: 4 }}>
                <strong style={{ color: '#fff', fontSize: '1.02rem', fontWeight: 800 }}>
                  Examen tipo test del Tema 1 · Sistema Colinérgico
                </strong>
                <span
                  className="qfdos-badge"
                  style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: '1px solid rgba(255,255,255,0.35)', fontSize: '0.66rem', fontWeight: 700 }}
                >
                  ABIERTO · 15 preguntas
                </span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.86)', fontSize: '0.83rem', lineHeight: 1.5 }}>
                Modo examen: respondes sin ver la corrección, cambias lo que quieras y entregas cuando decidas.
                La nota y tus respuestas se registran en la hoja oficial del profesorado. Solo hacen falta nombre y correo UGR.
              </div>
            </div>
          </div>
          <button
            onClick={onOpenTema1Exam}
            className="btn btn-sm"
            style={{
              background: '#fff',
              color: '#1e3a8a',
              fontWeight: 800,
              padding: '10px 18px',
              fontSize: '0.88rem',
              flexShrink: 0
            }}
          >
            Realizar el examen <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Cifras del curso */}
      <div className="course-stats">
        {[
          { value: topics.length, label: 'Módulos', accent: 'var(--navy-ink)' },
          { value: totalDrugs, label: 'Fármacos con estructura', accent: 'var(--teal-ink)' },
          { value: totalQuestions, label: 'Preguntas de test', accent: 'var(--purple-ink)' },
          { value: totalCards, label: 'Flashcards', accent: 'var(--ok-ink)' }
        ].map(s => (
          <div key={s.label} className="course-stat">
            <span className="stat-value" style={{ color: s.accent }}>{s.value}</span>
            <span className="eyebrow" style={{ fontSize: '0.63rem' }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="hub-grid">

        {/* Columna izquierda */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Tablón */}
          <div className="qfdos-card card-navy">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Bell size={17} color="var(--navy-ink)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-title)' }}>
                  Tablón de avisos
                </h3>
              </div>
              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem' }}>
                {announcements.length} activo{announcements.length === 1 ? '' : 's'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {avisosVisibles.map(ann => {
                // Vídeo propio de la web (mp4…): se reproduce aquí mismo, con la imagen del aviso como póster
                const videoPropio = ann.videoUrl && /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(ann.videoUrl) ? ann.videoUrl : undefined;
                const rutaInterna = !!ann.linkUrl?.startsWith('#/');
                return (
                <div key={ann.id} className="ann-card ann-normal">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 4, gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-title)' }}>{ann.title}</span>
                    </div>
                    <span className="tabular" style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {ann.date}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.5, margin: '4px 0 8px' }}>{ann.content}</p>

                  {/* Multimedia: Vídeo propio */}
                  {videoPropio && (
                    <video
                      controls
                      playsInline
                      preload="none"
                      poster={ann.imageUrl}
                      src={videoPropio}
                      aria-label={ann.title}
                      style={{
                        display: 'block',
                        width: '100%',
                        maxHeight: 420,
                        objectFit: 'contain',
                        background: '#0f1c2d',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        margin: '8px 0'
                      }}
                    />
                  )}

                  {/* Multimedia: Imagen */}
                  {ann.imageUrl && !videoPropio && (
                    <div style={{ marginTop: 8, marginBottom: 8 }}>
                      <a href={ann.imageUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
                        <img
                          src={ann.imageUrl}
                          alt={ann.imageCaption || ann.title}
                          style={{
                            width: '100%',
                            maxHeight: ann.imageFit === 'contain' ? 380 : 220,
                            objectFit: ann.imageFit === 'contain' ? 'contain' : 'cover',
                            background: ann.imageFit === 'contain' ? '#07090f' : undefined,
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            boxShadow: 'var(--shadow-sm)'
                          }}
                          loading="lazy"
                        />
                      </a>
                      {ann.imageCaption && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>
                          📷 {ann.imageCaption}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Multimedia: Audio Player */}
                  {ann.audioUrl && (
                    <div style={{
                      marginTop: 8,
                      marginBottom: 8,
                      padding: '8px 12px',
                      background: 'var(--surface-alt)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-title)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Headphones size={13} color="#2563eb" /> {ann.audioName || 'Podcast de Audio'}
                        </span>
                        <a href={ann.audioUrl} download className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', fontSize: '0.68rem', gap: 4 }} title="Descargar audio">
                          <Download size={11} /> MP3
                        </a>
                      </div>
                      <audio controls src={ann.audioUrl} style={{ width: '100%', height: 32 }} preload="none" />
                    </div>
                  )}

                  {/* Action Badges / Downloads (PDF, Video, Link) */}
                  {(ann.pdfUrl || ann.videoUrl || ann.linkUrl) && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, paddingTop: 6, borderTop: '1px dashed var(--border-color)' }}>
                      {ann.pdfUrl && (
                        <a
                          href={ann.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline"
                          style={{ fontSize: '0.72rem', padding: '4px 9px', gap: 5, color: 'var(--navy-ink)', borderColor: 'rgba(30,58,138,0.3)', background: 'rgba(30,58,138,0.04)' }}
                        >
                          <FileText size={13} color="var(--navy-ink)" /> {ann.pdfName || 'Documento PDF Adjunto'}
                        </a>
                      )}
                      {ann.videoUrl && !videoPropio && (
                        <a
                          href={ann.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline"
                          style={{ fontSize: '0.72rem', padding: '4px 9px', gap: 5, color: '#1db954', borderColor: 'rgba(29,185,84,0.3)', background: 'rgba(29,185,84,0.04)' }}
                        >
                          <Video size={13} color="#1db954" /> Ver Vídeo
                        </a>
                      )}
                      {ann.linkUrl && (
                        <a
                          href={ann.linkUrl}
                          target={rutaInterna ? undefined : '_blank'}
                          rel={rutaInterna ? undefined : 'noopener noreferrer'}
                          className="btn btn-sm btn-ghost"
                          style={{ fontSize: '0.72rem', padding: '4px 9px', gap: 5, color: 'var(--teal-ink)' }}
                        >
                          {rutaInterna ? <ArrowRight size={12} /> : <ExternalLink size={12} />} {ann.linkLabel || 'Más información'}
                        </a>
                      )}
                    </div>
                  )}
                </div>
                );
              })}
            </div>

            {anteriores > 0 && (
              <button
                type="button"
                className="ann-ver-mas"
                onClick={() => setVerTodosAvisos(v => !v)}
                aria-expanded={verTodosAvisos}
              >
                {verTodosAvisos
                  ? 'Ver solo los 3 más recientes'
                  : `Ver ${anteriores} aviso${anteriores === 1 ? ' anterior' : 's anteriores'}`}
              </button>
            )}
          </div>

          {/* Herramientas */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(150px, calc(50% - 1rem))), 1fr))', gap: '1rem' }}>
            <button
              onClick={onNavigateToCourseInfo}
              className="qfdos-card card-teal tool-card"
              style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, rgba(13,148,136,0.08) 0%, rgba(30,58,138,0.06) 100%)', borderLeft: '4px solid var(--teal)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Calendar size={24} color="var(--teal-ink)" />
                  <div style={{ textAlign: 'left' }}>
                    <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--teal-ink)' }}>
                      Curso, Horarios, Tutorías & Calendario 2026/2027
                    </h4>
                    <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Aula 7 (L, M, J a las 17:00 h), tutorías (Farmacia / GENYO / GMeet), Guía Docente y Gemini NotebookLM.
                    </p>
                  </div>
                </div>
                <span className="tool-card-cta" style={{ color: 'var(--teal-ink)', whiteSpace: 'nowrap' }}>
                  Consultar <ArrowRight size={13} />
                </span>
              </div>
            </button>

            <button
              onClick={onNavigateToPracticas}
              className="qfdos-card card-navy tool-card"
              style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, rgba(30,58,138,0.06) 0%, rgba(13,148,136,0.05) 100%)', borderLeft: '4px solid var(--navy)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FlaskConical size={24} color="var(--navy-ink)" />
                  <div style={{ textAlign: 'left' }}>
                    <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--navy-ink)' }}>
                      Módulo de Prácticas de Laboratorio
                    </h4>
                    <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Síntesis (Propranolol y DHPP), calculadora de rendimientos, disoluciones, espectroscopia RMN/EM y simulador de examen.
                    </p>
                  </div>
                </div>
                <span className="tool-card-cta" style={{ color: 'var(--navy-ink)', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                  Entrar <ArrowRight size={13} />
                </span>
              </div>
            </button>

            <button onClick={onNavigateToSimulador} className="qfdos-card card-teal tool-card">
              <Award size={22} color="var(--teal-ink)" />
              <h4>Simulador de afinidad</h4>
              <p>ΔG°, Kd, Ki, Cheng-Prusoff e IC50 en tiempo real.</p>
              <span className="tool-card-cta" style={{ color: 'var(--teal-ink)' }}>
                Lanzar <ArrowRight size={12} />
              </span>
            </button>

            <button onClick={onNavigateToAdmet} className="qfdos-card card-mint tool-card">
              <Activity size={22} color="var(--secondary-light)" />
              <h4>ADMET & Lipinski</h4>
              <p>Perfilado Lipinski / Veber con descriptores RDKit.</p>
              <span className="tool-card-cta" style={{ color: 'var(--teal-ink)' }}>
                Evaluar <ArrowRight size={12} />
              </span>
            </button>

            {onOpenFirSimulator && (
              <button 
                onClick={onOpenFirSimulator} 
                className="qfdos-card card-teal tool-card"
                style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, rgba(30,58,138,0.08) 0%, rgba(45,212,191,0.12) 100%)', borderLeft: '4px solid #2dd4bf' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 240px' }}>
                    <Award size={24} color="var(--teal-ink)" style={{ flexShrink: 0 }} />
                    <div style={{ textAlign: 'left', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--navy-ink)' }}>
                          Simulador Oficial Examen FIR (2020-2025)
                        </h4>
                        <span className="qfdos-badge badge-teal" style={{ fontSize: '0.65rem' }}>136 Preguntas QF</span>
                      </div>
                      <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Entrenador interactivo de Química Farmacéutica, estructuras 2D RDKit, figuras ministeriales y simulador FIR completo.
                      </p>
                    </div>
                  </div>
                  <span className="tool-card-cta" style={{ color: 'var(--teal-ink)', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                    Practicar FIR <ArrowRight size={13} />
                  </span>
                </div>
              </button>
            )}

            {isProfesor && (
              <button
                onClick={onOpenExamGenerator}
                className="qfdos-card card-purple tool-card"
                style={{ gridColumn: '1 / -1' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={20} color="var(--accent-purple)" />
                  <h4 style={{ margin: 0 }}>Generador de exámenes</h4>
                </div>
                <p>Preguntas tipo test calibradas al nivel de dificultad UGR.</p>
              </button>
            )}
          </div>
        </div>

        {/* Columna derecha: foco estructural y últimas noticias */}
        <div className="hub-col-derecha">
        <div className="qfdos-card spotlight-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <FlaskConical size={17} color="var(--teal-ink)" />
              <h3 style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--text-title)' }}>
                Foco estructural
              </h3>
            </div>
            <button
              onClick={() => setSpotlightIdx(i => (i + 1) % Math.max(1, catalogue.length))}
              className="btn btn-sm btn-outline"
              style={{ fontSize: '0.72rem', padding: '4px 9px' }}
              disabled={catalogue.length < 2}
            >
              <Shuffle size={12} /> Siguiente
            </button>
          </div>

          {spotlight ? (
            <>
              <div className="spotlight-stage" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '18px 12px', textAlign: 'center' }}>
                <FlaskConical size={32} color="var(--teal-ink)" aria-hidden="true" />
                {spotlight.drug.formula && (
                  <span className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-title)' }}>
                    {spotlight.drug.formula}
                  </span>
                )}
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Abre el tema para explorar la estructura 2D interactiva
                </span>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.28rem', fontWeight: 600, color: 'var(--text-title)' }}>
                  {spotlight.drug.name}
                </div>
                {spotlight.drug.role && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.5 }}>
                    {spotlight.drug.role}
                  </div>
                )}
              </div>

              {(spotlight.drug.mw || spotlight.drug.logP !== undefined || spotlight.drug.tpsa !== undefined) && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {spotlight.drug.mw && <span className="qfdos-badge badge-neutral font-mono">MW {spotlight.drug.mw} Da</span>}
                  {spotlight.drug.logP !== undefined && <span className="qfdos-badge badge-neutral font-mono">logP {spotlight.drug.logP}</span>}
                  {spotlight.drug.tpsa !== undefined && <span className="qfdos-badge badge-neutral font-mono">TPSA {spotlight.drug.tpsa} Å²</span>}
                </div>
              )}

              {/* External DB links for spotlight drug */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(150px, calc(50% - 1rem))), 1fr))', gap: '6px' }}>
                <button
                  onClick={() => window.open(`https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(spotlight.drug.name)}`, '_blank', 'noopener,noreferrer')}
                  className="btn btn-sm"
                  style={{
                    background: 'rgba(30, 58, 138, 0.08)',
                    color: 'var(--navy-ink)',
                    border: '1px solid rgba(30, 58, 138, 0.2)',
                    fontSize: '0.74rem',
                    padding: '4px 6px',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                  title={`Buscar ${spotlight.drug.name} en PubChem`}
                >
                  <Globe size={12} />
                  <span>PubChem</span>
                  <ExternalLink size={11} style={{ opacity: 0.7 }} />
                </button>

                <button
                  onClick={() => window.open(`https://go.drugbank.com/unearth/q?searcher=drugs&query=${encodeURIComponent(spotlight.drug.name)}`, '_blank', 'noopener,noreferrer')}
                  className="btn btn-sm"
                  style={{
                    background: 'rgba(13, 148, 136, 0.08)',
                    color: 'var(--teal-ink)',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    fontSize: '0.74rem',
                    padding: '4px 6px',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                  title={`Buscar ${spotlight.drug.name} en DrugBank`}
                >
                  <Database size={12} />
                  <span>DrugBank</span>
                  <ExternalLink size={11} style={{ opacity: 0.7 }} />
                </button>
              </div>

              <button
                onClick={() => onSelectTopic(spotlight.topic)}
                className="btn btn-sm btn-outline"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {spotlight.topic.number} · {spotlight.topic.title} <ChevronRight size={13} />
              </button>
            </>
          ) : (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Aún no hay fármacos con estructura registrada.
            </div>
          )}
        </div>

          {/* Últimas noticias: los enlaces de interés más recientes */}
          {ultimasNoticias.length > 0 && (
            <section className="qfdos-card card-teal hub-noticias" aria-labelledby="hub-noticias-titulo">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Newspaper size={17} color="var(--teal-ink)" />
                  <h3 id="hub-noticias-titulo" style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--text-title)' }}>
                    Últimas noticias
                  </h3>
                </div>
                <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem' }}>Enlaces de interés</span>
              </div>
              <ul className="hub-noticias-lista">
                {ultimasNoticias.map(l => (
                  <li key={l.id}>
                    <a href={urlEnlace(l.url)} target="_blank" rel="noopener noreferrer" className="hub-noticia">
                      <span className="hub-noticia-meta">
                        <span className="hub-noticia-cat">{l.category}</span>
                        <span className="tabular">{fechaCorta(l.addedAt)}</span>
                      </span>
                      <span className="hub-noticia-titulo">
                        {l.title} <ExternalLink size={12} aria-hidden="true" />
                      </span>
                      <span className="hub-noticia-resumen">{l.summary}</span>
                      {(l.source || l.duration) && (
                        <span className="hub-noticia-fuente">{[l.source, l.duration].filter(Boolean).join(' · ')}</span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
              {onNavigateToEnlaces && (
                <button onClick={onNavigateToEnlaces} className="btn btn-sm btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                  Ver los {resourceLinks.length} enlaces de interés <ChevronRight size={13} />
                </button>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Módulos destacados */}
      <div className="section-rule" style={{ marginTop: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.42rem', fontWeight: 600, color: 'var(--text-title)' }}>
            Unidades temáticas
          </h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
            SAR, dianas moleculares y autoevaluación por módulo
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(270px, 100%), 1fr))', gap: '1.15rem' }}>
        {topics.slice(0, 4).map((t, idx) => {
          const bloqueado = (t.status === 'Próximamente') && !isProfesor;
          const abrir = () => { if (!bloqueado) onSelectTopic(t); };

          return (
          <div
            key={t.id}
            onClick={abrir}
            className={`qfdos-card topic-card ${['card-navy', 'card-teal', 'card-mint', 'card-purple'][idx % 4]} ${bloqueado ? 'tema-proximamente' : ''}`}
            style={{ cursor: bloqueado ? 'default' : 'pointer', justifyContent: 'space-between' }}
            role={bloqueado ? undefined : 'button'}
            tabIndex={bloqueado ? -1 : 0}
            aria-disabled={bloqueado || undefined}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="qfdos-badge badge-navy" style={{ fontSize: '0.67rem' }}>{t.number}</span>
                {t.pdbTargetId && (
                  <a
                    href={`https://www.rcsb.org/structure/${t.pdbTargetId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="qfdos-badge badge-teal"
                    style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)' }}
                    title={`Ver ${t.pdbTargetId} en el RCSB PDB`}
                  >
                    {t.pdbTargetId}
                  </a>
                )}
              </div>

              <h3 style={{ fontSize: '1.06rem', fontWeight: 600, color: 'var(--text-title)', marginBottom: 3 }}>
                {t.title}
              </h3>
              <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: 10, lineHeight: 1.45 }}>
                {t.subtitle}
              </p>

              {moleculaDeTarjeta(t) && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
                  <span className="qfdos-badge badge-neutral" style={{ fontSize: '0.72rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px' }}>
                    <FlaskConical size={12} color="var(--teal-ink)" aria-hidden="true" />
                    {moleculaDeTarjeta(t)!.name}
                  </span>
                </div>
              )}
            </div>

            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingTop: 10, borderTop: '1px solid var(--border-color)', marginTop: 8
            }}>
              <span className="tabular" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                {t.drugs?.length || 0} fármacos · {contarPreguntas(t)} preguntas
              </span>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: bloqueado ? 'var(--text-muted)' : 'var(--navy-ink)', display: 'flex', alignItems: 'center', gap: 3 }}>
                {bloqueado
                  ? <><Lock size={12} /> Próximamente</>
                  : <>Entrar <ArrowRight size={12} /></>}
              </span>
            </div>
          </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
        <button onClick={onNavigateToTemas} className="btn btn-outline" style={{ gap: 6 }}>
          Ver los {topics.length} módulos <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
