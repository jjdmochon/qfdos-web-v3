import React, { useState, useEffect, useMemo } from 'react';
import { QfdosTopic, Flashcard, INITIAL_TOPICS } from '../data/qfdosData';
import { cargarBancoFlashcards, tieneBancoFlashcardsLazy } from '../data/bancosLazy';
import { Chem2DDrawer } from './Chem2DDrawer';
import { recurso } from '../services/rutas';
import { useAuth } from '../context/AuthContext';
import { pulsable } from '../utils/a11y';
import { claveFlashcards } from '../services/progreso';
import { useProgresoSincronizado } from '../utils/useProgresoSincronizado';
import { OpinionDificultad } from './OpinionDificultad';
import { 
  X, 
  Award, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  Check, 
  ThumbsUp, 
  ThumbsDown,
  Sparkles,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  Filter,
  RefreshCw,
  BookOpen,
  User,
  Maximize2
} from 'lucide-react';
import { ImageLightboxModal, LightboxImagePayload } from './ImageLightboxModal';
import { limpiarPendienteProfundo } from '../utils/textoPendiente';

interface FlashcardsModalProps {
  topic: QfdosTopic;
  onClose: () => void;
  /** Vista docente privada: sin guardado local, sin sincronización con la cuenta y sin envío de opiniones */
  privado?: boolean;
  repasoEstudio?: boolean;
  estadoEstructuras?: 'cargando' | 'error';
  onReintentarEstructuras?: () => void;
  onTarjetaActiva?: (card: Flashcard, volteada: boolean) => void;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  topic,
  onClose,
  privado = false,
  repasoEstudio = false, estadoEstructuras, onReintentarEstructuras, onTarjetaActiva
}) => {
  const { user } = useAuth();
  const [lazyCards, setLazyCards] = useState<Flashcard[] | null>(null);
  const [lazyError, setLazyError] = useState(false);
  const [lazyRetry, setLazyRetry] = useState(0);
  const needsLazyLoad = !(topic.flashcards && topic.flashcards.length > 0) && tieneBancoFlashcardsLazy(topic.id);

  useEffect(() => {
    if (!needsLazyLoad) {
      setLazyCards(null);
      setLazyError(false);
      return;
    }
    let alive = true;
    setLazyError(false);
    setLazyCards(null);
    cargarBancoFlashcards(topic.id)
      .then(cards => { if (alive) setLazyCards(cards); })
      .catch(() => { if (alive) setLazyError(true); });
    return () => { alive = false; };
  }, [needsLazyLoad, topic.id, lazyRetry]);

  // Tarjetas canónicas (Tema 01 tiene 10 tarjetas fundamentales)
  const allCards: Flashcard[] = useMemo(() => {
    if (topic.id === 'tema-01' || topic.number === 'Tema 01') {
      const base1 = INITIAL_TOPICS.find(t => t.id === 'tema-01') || INITIAL_TOPICS[1];
      if (base1?.flashcards && base1.flashcards.length > 0) return limpiarPendienteProfundo(base1.flashcards);
    }
    const source = (topic.flashcards && topic.flashcards.length > 0) ? topic.flashcards : (lazyCards || []);
    // Las marcas «[pendiente]» de los borradores no llegan al alumnado
    return limpiarPendienteProfundo(source);
  }, [topic, lazyCards]);

  // Modo de filtro: Todas o solo las marcadas como difíciles
  const [filterHardOnly, setFilterHardOnly] = useState(false);
  // Ocultar las tarjetas de ampliación de temario
  const [ocultarAmpliacion, setOcultarAmpliacion] = useState(false);
  // Visor ampliado de estructuras a pantalla completa
  const [lightboxImage, setLightboxImage] = useState<LightboxImagePayload | null>(null);

  // Almacenamiento local persistente por tema
  // Por cuenta: dos personas que comparten equipo no mezclan sus valoraciones.
  // Si la cuenta aún no tiene nada, se aprovecha lo guardado antes sin cuenta.
  const STORAGE_KEY = `qfdos_v3_flashcards_${topic.id}_${(user?.email || 'anonimo').toLowerCase()}`;
  const STORAGE_KEY_ANTIGUA = `qfdos_v3_flashcards_${topic.id}`;
  const [cardStats, setCardStats] = useState<{ [id: string]: 'easy' | 'medium' | 'hard' }>(() => {
    if (privado) return {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY_ANTIGUA);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Guardar en localStorage ante cualquier cambio
  useEffect(() => {
    if (privado) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cardStats));
    } catch (e) {
      console.error('Error guardando flashcards en localStorage', e);
    }
  }, [cardStats, STORAGE_KEY, privado]);

  // Sincronización con la cuenta (gana la valoración más reciente por tarjeta)
  const estadoSync = useProgresoSincronizado(claveFlashcards(topic.id), `${STORAGE_KEY}_t`, cardStats, setCardStats, !privado, !privado);

  // Tarjetas a mostrar según filtro
  const displayCards = useMemo(() => {
    const base = ocultarAmpliacion ? allCards.filter(c => !c.ampliacion) : allCards;
    const visibles = base.length > 0 ? base : allCards;
    if (!filterHardOnly) return visibles;
    const hardFiltered = visibles.filter(c => cardStats[c.id] === 'hard');
    return hardFiltered.length > 0 ? hardFiltered : visibles;
  }, [allCards, filterHardOnly, ocultarAmpliacion, cardStats]);
  const ampliacionCount = allCards.filter(c => c.ampliacion).length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const tarjetaActivaHook = displayCards[currentIndex >= displayCards.length ? 0 : currentIndex] || allCards[0];
  useEffect(() => {
    if (tarjetaActivaHook && onTarjetaActiva) {
      onTarjetaActiva(tarjetaActivaHook, isFlipped);
    }
  }, [tarjetaActivaHook, isFlipped, onTarjetaActiva]);


  // Estadísticas globales
  const easyCount = allCards.filter(c => cardStats[c.id] === 'easy').length;
  const hardCount = allCards.filter(c => cardStats[c.id] === 'hard').length;
  const mediumCount = allCards.filter(c => cardStats[c.id] === 'medium').length;
  const ratedCount = allCards.filter(c => !!cardStats[c.id]).length;

  if (needsLazyLoad && allCards.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Flashcards · {topic.number}</h3>
            <button onClick={onClose} className="btn btn-sm btn-outline" aria-label="Cerrar flashcards"><X size={18} /></button>
          </div>
          <div className="modal-body" role="status" style={{ textAlign: 'center', padding: '2rem', display: 'grid', gap: '12px' }}>
            {lazyError ? (
              <>
                <p style={{ margin: 0 }}>No se pudieron cargar las flashcards. Comprueba tu conexión e inténtalo de nuevo.</p>
                <div>
                  <button type="button" onClick={() => setLazyRetry(n => n + 1)} className="btn btn-sm btn-primary">Reintentar</button>
                </div>
              </>
            ) : (
              <p style={{ margin: 0 }}>Cargando flashcards…</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (allCards.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Flashcards no disponibles</h3>
            <button onClick={onClose} className="btn btn-sm btn-outline"><X size={18} /></button>
          </div>
          <div className="modal-body" style={{ textAlign: 'center', padding: '2rem' }}>
            <p>No hay tarjetas de memoria configuradas para esta unidad.</p>
          </div>
          <div className="modal-footer">
            <button onClick={onClose} className="btn btn-primary">Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  // Índice protegido si el filtro reduce el tamaño
  const safeIndex = currentIndex >= displayCards.length ? 0 : currentIndex;
  const currentCard = displayCards[safeIndex] || allCards[0];

  /** Párrafo de ampliación dentro del reverso («**Ampliación:** …»): va resaltado. */
  const esParrafoAmpliacion = (para: string) => /^\s*\*\*Ampliación:\*\*/.test(para);
  const tieneAmpliacionInline = (c?: { back?: string }) =>
    !!c?.back && c.back.split(/\n\n+/).some(esParrafoAmpliacion);

  const renderFormattedText = (text: string) => {
    if (!text) return null;
    const paragraphs = text.split(/\n\n+/);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', width: '100%' }}>
        {paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');
          const esAmpliacion = esParrafoAmpliacion(para);
          return (
            <div
              key={pIdx}
              style={{
                fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.55,
                ...(esAmpliacion ? {
                  background: 'var(--warn-bg)', border: '1px solid var(--warn-border)',
                  borderLeft: '4px solid var(--accent-amber)', borderRadius: 'var(--radius-md)',
                  padding: '8px 12px'
                } : {})
              }}
            >
              {lines.map((line, lIdx) => {
                const trimmed = line.trim();
                const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-');
                const isNumbered = /^\d+\.\s/.test(trimmed);

                // Parsear negritas **...**
                const parts = line.split(/(\*\*[^*]+\*\*)/g);

                return (
                  <div 
                    key={lIdx} 
                    style={{ 
                      paddingLeft: isBullet || isNumbered ? '12px' : '0px',
                      marginBottom: lIdx < lines.length - 1 ? '4px' : '0px'
                    }}
                  >
                    {parts.map((part, partIdx) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                          <strong key={partIdx} style={{ color: esAmpliacion && part === '**Ampliación:**' ? 'var(--warn-ink)' : 'var(--navy-ink)', fontWeight: 700 }}>
                            {part.slice(2, -2)}
                          </strong>
                        );
                      }
                      const italicParts = part.split(/(\*[^*]+\*)/g);
                      return (
                        <span key={partIdx}>
                          {italicParts.map((sub, sIdx) => {
                            if (sub.startsWith('*') && sub.endsWith('*')) {
                              return <em key={sIdx} style={{ fontStyle: 'italic' }}>{sub.slice(1, -1)}</em>;
                            }
                            return sub;
                          })}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev + 1) % displayCards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev - 1 + displayCards.length) % displayCards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const randomIdx = Math.floor(Math.random() * displayCards.length);
    setCurrentIndex(randomIdx);
  };

  // Función principal para valorar: Fácil, Difícil (o Regular)
  const handleRate = (rating: 'easy' | 'medium' | 'hard') => {
    const updated = { ...cardStats, [currentCard.id]: rating };
    setCardStats(updated);

    // Si aún quedan tarjetas por ver en el orden, avanza a la siguiente
    if (safeIndex < displayCards.length - 1) {
      setIsFlipped(false);
      setCurrentIndex(prev => prev + 1);
    } else {
      // Al terminar la baraja se muestra el resumen del repaso
      const allRated = allCards.every(c => !!updated[c.id]);
      if (allRated) setShowSummary(true);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        onKeyDown={e => {
          const t = e.target as HTMLElement;
          if (t.closest('input, textarea, select')) return;
          if (e.key === 'ArrowRight') { e.preventDefault(); handleNext(); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); handlePrev(); }
        }} 
        className="modal-container" 
        style={{ maxWidth: '820px', width: '96vw', maxHeight: '92vh', display: 'flex', flexDirection: 'column' }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ padding: '0.9rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Award size={20} color="var(--mint)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)', margin: 0 }}>
              Flashcards: {topic.number} · {topic.title}
            </h3>
            <span className="qfdos-badge badge-teal" style={{ fontSize: '0.72rem' }}>
              {allCards.length} tarjetas
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={() => setShowSummary(!showSummary)}
              className={`btn btn-sm ${showSummary ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              title="Ver resumen y nota"
            >
              <BookOpen size={13} /> {showSummary ? 'Volver a tarjetas' : 'Ver Resumen'}
            </button>
            <button onClick={onClose} className="btn btn-sm btn-outline"><X size={18} /></button>
          </div>
        </div>

        {estadoEstructuras && <div role="status" style={{padding:'6px 1.25rem',fontSize:'0.78rem',background:'var(--surface-alt)'}}>
          {estadoEstructuras==='cargando' ? 'Cargando las estructuras químicas; ya puedes empezar el repaso.' : <>No se han cargado las estructuras químicas. <button className="btn btn-sm btn-outline" onClick={onReintentarEstructuras}>Reintentar imágenes</button></>}
        </div>}

        {/* Student identification & continuous evaluation info */}
        <div style={{
          padding: '6px 1.25rem',
          background: 'var(--surface-alt)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '0.78rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <User size={13} color="var(--teal)" />
            <span>
              {privado
                ? <><strong>{repasoEstudio ? 'Repaso de estudio' : 'Repaso privado del docente'}</strong> · sin registro ni envío: tus valoraciones no se guardan y se pierden al cerrar</>
                : <><strong>Repaso personal</strong> · no cuenta para la nota; al terminar puedes enviar al profesor tu opinión sobre la dificultad</>}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              Progreso: <strong>{ratedCount} / {allCards.length}</strong>
            </span>
            {estadoSync !== 'local' && (
              <span
                style={{ color: estadoSync === 'error' ? 'var(--accent-amber)' : 'var(--text-muted)', fontSize: '0.75rem' }}
                title={estadoSync === 'error'
                  ? 'No se ha podido sincronizar; tu progreso está guardado en este dispositivo.'
                  : 'Tu progreso se guarda en tu cuenta y aparece en tus otros dispositivos.'}
              >
                {estadoSync === 'sincronizando' ? '↻ Sincronizando…' : estadoSync === 'ok' ? '☁ Sincronizado' : '⚠ Solo en este dispositivo'}
              </span>
            )}
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>
              {easyCount} Fáciles
            </span>
            <span style={{ color: 'var(--accent-red)', fontWeight: 700 }}>
              {hardCount} Difíciles
            </span>
            {hardCount > 0 && (
              <button
                onClick={() => {
                  setFilterHardOnly(!filterHardOnly);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`btn btn-sm ${filterHardOnly ? 'btn-secondary' : 'btn-outline'}`}
                style={{ fontSize: '0.7rem', padding: '2px 6px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                title="Repasar solo las tarjetas marcadas como difíciles"
              >
                <Filter size={11} /> {filterHardOnly ? 'Ver Todas' : 'Solo Difíciles'}
              </button>
            )}
            {ampliacionCount > 0 && (
              <button
                onClick={() => {
                  setOcultarAmpliacion(!ocultarAmpliacion);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`btn btn-sm ${ocultarAmpliacion ? 'btn-secondary' : 'btn-outline'}`}
                style={{ fontSize: '0.7rem', padding: '2px 6px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                title="Mostrar u ocultar las tarjetas de ampliación de temario"
                aria-pressed={ocultarAmpliacion}
              >
                <Filter size={11} /> {ocultarAmpliacion ? `Con ampliación (${ampliacionCount})` : 'Sin ampliación'}
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', overflowY: 'auto', flex: 1, padding: '1.1rem 1.5rem', gap: '0.9rem', boxSizing: 'border-box' }}>
          
          {showSummary ? (
            /* ============================================================== */
            /* VISTA DE RESUMEN DEL REPASO (sin calificación)                  */
            /* ============================================================== */
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(30,58,138,0.06) 0%, rgba(13,148,136,0.08) 100%)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                textAlign: 'center'
              }}>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: '4px' }}>
                  Resumen del repaso: {topic.title}
                </h4>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                  {privado
                    ? (repasoEstudio ? 'Las flashcards no se califican. Este repaso no se guarda ni se envía.' : 'Las flashcards son para estudiar: no se califican y en esta vista privada no se guarda ni se envía nada.')
                    : 'Las flashcards son para estudiar: no se califican. Si quieres, envía al profesor qué tarjetas te han resultado difíciles.'}
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', margin: '12px 0' }}>
                  <div style={{ background: 'var(--surface)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>Fáciles (Dominadas)</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{easyCount}</div>
                  </div>
                  <div style={{ background: 'var(--surface)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-red)', fontWeight: 700 }}>Difíciles (A repasar)</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-red)' }}>{hardCount}</div>
                  </div>
                </div>

                {hardCount > 0 && (
                  <button
                    type="button"
                    onClick={() => { setShowSummary(false); setFilterHardOnly(true); setCurrentIndex(0); setIsFlipped(false); }}
                    className="btn btn-primary"
                    style={{ marginTop: '10px' }}
                  >
                    Repasar las {hardCount} difíciles
                  </button>
                )}
              </div>

              {/* Opinión: dificultad global + valoración de cada tarjeta, sin calificación */}
              {!privado && <OpinionDificultad
                tipo="flashcards"
                temaId={topic.id}
                tema={`${topic.number} · ${topic.title}`}
                pregunta="¿Qué dificultad global te han parecido estas flashcards?"
                detalle={{
                  tarjetasValoradas: String(ratedCount),
                  totalTarjetas: String(allCards.length),
                  faciles: String(easyCount),
                  regulares: String(mediumCount),
                  dificiles: String(hardCount),
                  valoraciones: allCards
                    .filter(c => cardStats[c.id])
                    .map(c => `${c.id}=${cardStats[c.id] === 'easy' ? 'facil' : cardStats[c.id] === 'medium' ? 'regular' : 'dificil'}`)
                    .join('; ')
                }}
              />}

              {/* Desglose individual de cada tarjeta */}
              <div style={{ width: '100%' }}>
                <h5 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '8px' }}>
                  Desglose por Concepto ({allCards.length} tarjetas):
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {allCards.map((c, idx) => {
                    const st = cardStats[c.id];
                    return (
                      <div
                        key={c.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: 'var(--surface)',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.82rem'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0, paddingRight: '8px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', width: '22px' }}>#{idx + 1}</span>
                          <span style={{ fontWeight: 600, color: 'var(--navy-ink)' }}>{c.concept}</span>
                          {c.category && (
                            <span className="qfdos-badge badge-teal" style={{ fontSize: '0.65rem' }}>
                              {c.category}
                            </span>
                          )}
                          {(c.ampliacion || tieneAmpliacionInline(c)) && (
                            <span className="qfdos-badge badge-amber" style={{ fontSize: '0.65rem' }}>
                              Ampliación
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            onClick={() => {
                              const updated = { ...cardStats, [c.id]: 'hard' as const };
                              setCardStats(updated);
                            }}
                            className={`btn btn-sm ${st === 'hard' ? 'btn-danger' : 'btn-outline'}`}
                            aria-pressed={st === 'hard'}
                            style={{
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              fontWeight: st === 'hard' ? 700 : 400
                            }}
                          >
                            Difícil
                          </button>
                          <button
                            onClick={() => {
                              const updated = { ...cardStats, [c.id]: 'easy' as const };
                              setCardStats(updated);
                            }}
                            className={`btn btn-sm ${st === 'easy' ? 'btn-mint' : 'btn-outline'}`}
                            style={{
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              fontWeight: st === 'easy' ? 700 : 400
                            }}
                          >
                            Fácil ✓
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '10px' }}>
                <button onClick={() => setShowSummary(false)} className="btn btn-outline">
                  Volver a las tarjetas
                </button>
                {hardCount > 0 && (
                  <button
                    onClick={() => {
                      setFilterHardOnly(true);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                      setShowSummary(false);
                    }}
                    className="btn btn-secondary"
                  >
                    Repasar solo las {hardCount} difíciles
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* VISTA DE ESTUDIO ACTIVO (TARJETA + BOTONES FÁCIL / DIFÍCIL)   */
            /* ============================================================== */
            <>
              {/* Mini-mapa horizontal de progreso interactivo (1 al 10) */}
              <div style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  {displayCards.map((c, idx) => {
                    const st = cardStats[c.id];
                    const isCurrent = idx === safeIndex;
                    const bg = st === 'easy' ? 'var(--accent-emerald)' : st === 'hard' ? 'var(--accent-red)' : st === 'medium' ? 'var(--accent-amber)' : 'var(--border-color)';
                    const color = st ? '#ffffff' : 'var(--text-muted)';
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setIsFlipped(false);
                          setCurrentIndex(idx);
                        }}
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          border: isCurrent ? '2px solid var(--navy)' : c.ampliacion ? '1px dashed var(--accent-amber)' : '1px solid transparent',
                          background: isCurrent && !st ? 'var(--primary-bg)' : bg,
                          color: isCurrent && !st ? 'var(--navy-ink)' : color,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                          transform: isCurrent ? 'scale(1.15)' : 'none',
                          transition: 'all 150ms ease'
                        }}
                        title={`Tarjeta ${idx + 1}: ${c.concept}${c.ampliacion ? ' · Ampliación de temario' : ''} (${st ? (st === 'easy' ? 'Fácil' : 'Difícil') : 'Sin valorar'})`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {currentCard.category && (
                    <span className="qfdos-badge badge-teal" style={{ fontSize: '0.72rem' }}>
                      {currentCard.category}
                    </span>
                  )}
                  {(currentCard.ampliacion || tieneAmpliacionInline(currentCard)) && (
                    <span className="qfdos-badge badge-amber" style={{ fontSize: '0.72rem' }} title="Ampliación de temario">
                      Ampliación
                    </span>
                  )}
                  {cardStats[currentCard.id] && (
                    <span className={`qfdos-badge ${cardStats[currentCard.id] === 'easy' ? 'badge-emerald' : cardStats[currentCard.id] === 'medium' ? 'badge-amber' : 'badge-red'}`} style={{ fontSize: '0.72rem' }}>
                      {cardStats[currentCard.id] === 'easy' ? 'FÁCIL ✓' : cardStats[currentCard.id] === 'medium' ? 'REGULAR' : 'DIFÍCIL'}
                    </span>
                  )}
                </div>
              </div>

              {/* Interactive Flip Card Container */}
              <div
                onClick={() => setIsFlipped(!isFlipped)} {...pulsable(() => setIsFlipped(!isFlipped))} aria-pressed={isFlipped} aria-label={isFlipped ? 'Tarjeta girada: ver anverso' : 'Girar tarjeta'}
                style={{
                  width: '100%',
                  flexShrink: 0,
                  minHeight: '260px',
                  height: 'auto',
                  background: isFlipped ? 'linear-gradient(135deg, var(--surface) 0%, var(--surface-alt) 100%)' : 'var(--surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: isFlipped ? '2px solid var(--teal)' : '2px solid var(--navy)',
                  boxShadow: 'var(--shadow-md)',
                  padding: '1.4rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: isFlipped ? 'flex-start' : 'center',
                  alignItems: 'stretch',
                  cursor: 'pointer',
                  userSelect: 'none',
                  boxSizing: 'border-box'
                }}
              >
                {/* Header interior de la tarjeta con concepto y botón de girar */}
                <div style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  paddingBottom: '0.6rem',
                  borderBottom: '1px solid var(--border-color)',
                  flexShrink: 0
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="qfdos-badge badge-navy" style={{ fontSize: '0.78rem' }}>
                      {currentCard.concept}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      ({safeIndex + 1} de {displayCards.length})
                    </span>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    color: isFlipped ? 'var(--teal-ink)' : 'var(--navy-ink)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    <RotateCw size={13} /> {isFlipped ? 'Ver Anverso' : 'Toca para Girar'}
                  </span>
                </div>

                {/* Front or Back Content */}
                {!isFlipped ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                    <h4 style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--text-title)', lineHeight: 1.55 }}>
                      {currentCard.front}
                    </h4>
                    {(currentCard.ampliacion || tieneAmpliacionInline(currentCard)) && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--warn-ink)', fontWeight: 600, marginTop: '0.9rem' }}>
                        {currentCard.ampliacion ? 'Ampliación de temario.' : 'Incluye un apartado de ampliación de temario.'}
                      </p>
                    )}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                      (Haz clic sobre la tarjeta para revelar la respuesta y las estructuras moleculares)
                    </p>
                  </div>
                ) : (
                  <div style={{ width: '100%' }}>
                    {renderFormattedText(currentCard.back)}

                    {/* Multi-structure display (e.g. aminoácidos activos AChE o Fisostigmina vs Neostigmina) */}
                    {currentCard.structures && currentCard.structures.length > 0 && (
                      <div style={{
                        marginTop: '16px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(135px, 100%), 1fr))',
                        gap: '12px',
                        background: 'var(--surface-alt)',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)'
                      }}>
                        {currentCard.structures.map((st, i) => (
                          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--surface)', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--navy-ink)' }}>
                                {st.name}
                              </span>
                              {st.badge && (
                                <span className="qfdos-badge" style={{ fontSize: '0.62rem', background: 'var(--teal)', color: '#fff' }}>
                                  {st.badge}
                                </span>
                              )}
                            </div>
                            {st.imagePath ? (
                              <div
                                style={{
                                  background: '#ffffff',
                                  padding: '6px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-color)',
                                  width: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  cursor: 'zoom-in',
                                  boxSizing: 'border-box'
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLightboxImage({
                                    src: recurso(st.imagePath!),
                                    title: st.name,
                                    subtitle: currentCard.concept,
                                    tag: st.badge || topic.number
                                  });
                                }}
                                title="Haz clic para ampliar la estructura a pantalla completa"
                              >
                                <img
                                  src={recurso(st.imagePath)}
                                  alt={st.name}
                                  style={{ maxHeight: '110px', maxWidth: '100%', objectFit: 'contain' }}
                                />
                                <span style={{ fontSize: '0.64rem', color: 'var(--teal-ink)', fontWeight: 700, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                  <Maximize2 size={10} /> Clic para ampliar
                                </span>
                              </div>
                            ) : st.smiles ? (
                              <Chem2DDrawer
                                smiles={st.smiles}
                                width={130}
                                height={85}
                                onExpand={(svgUrl) => setLightboxImage({
                                  src: svgUrl,
                                  title: st.name,
                                  subtitle: currentCard.concept,
                                  tag: st.badge || topic.number
                                })}
                              />
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Single Structure Display (si no hay imagen didáctica anotada específica) */}
                    {currentCard.smiles && !currentCard.structures && !currentCard.imagePath && (
                      <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center' }}>
                        <Chem2DDrawer
                          smiles={currentCard.smiles}
                          width={220}
                          height={100}
                          onExpand={(svgUrl) => setLightboxImage({
                            src: svgUrl,
                            title: currentCard.concept,
                            subtitle: topic.title,
                            tag: topic.number
                          })}
                        />
                      </div>
                    )}

                    {/* Optional Didactic Image Asset */}
                    {currentCard.imagePath && (
                      <div
                        style={{
                          marginTop: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          background: '#ffffff',
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-color)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          cursor: 'zoom-in',
                          boxSizing: 'border-box'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxImage({
                            src: recurso(currentCard.imagePath!),
                            title: currentCard.concept,
                            subtitle: topic.title,
                            tag: topic.number
                          });
                        }}
                        title="Haz clic para ampliar la imagen a pantalla completa"
                      >
                        <img
                          src={recurso(currentCard.imagePath)}
                          alt={currentCard.concept}
                          style={{ maxHeight: '360px', maxWidth: '100%', objectFit: 'contain', borderRadius: '6px' }}
                        />
                        <span style={{ fontSize: '0.72rem', color: 'var(--teal-ink)', fontWeight: 700, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Maximize2 size={12} /> Clic para ampliar a pantalla completa
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ============================================================== */}
              {/* BOTONES DE VALORACIÓN: FÁCIL / DIFÍCIL (SIEMPRE ACTIVOS)        */}
              {/* ============================================================== */}
              <div style={{
                flexShrink: 0,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                background: 'var(--surface-alt)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                boxSizing: 'border-box'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-title)' }}>
                    ¿Cómo valoras este concepto?
                  </span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {privado ? '(Solo para tu repaso: no se guarda ni se envía)' : '(No cuenta para la nota: organiza tu repaso y, si la envías, ayuda al profesor)'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {/* Botón DIFÍCIL */}
                  <button
                    onClick={() => handleRate('hard')}
                    className={`btn ${cardStats[currentCard.id] === 'hard' ? 'btn-secondary' : 'btn-outline'}`}
                    style={{
                      flex: '1 1 140px',
                      maxWidth: '220px',
                      padding: '10px 14px',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      borderColor: 'var(--accent-red)',
                      color: cardStats[currentCard.id] === 'hard' ? '#ffffff' : 'var(--accent-red)',
                      background: cardStats[currentCard.id] === 'hard' ? 'var(--accent-red)' : 'transparent',
                      boxShadow: cardStats[currentCard.id] === 'hard' ? '0 2px 8px rgba(239,68,68,0.3)' : 'none'
                    }}
                    title="Marcar como difícil (necesito repasarla)"
                  >
                    <ThumbsDown size={16} />
                    {cardStats[currentCard.id] === 'hard' ? '✓ Marcada Difícil' : 'Difícil'}
                  </button>

                  {/* Botón REGULAR (opcional intermedio) */}
                  <button
                    onClick={() => handleRate('medium')}
                    className={`btn ${cardStats[currentCard.id] === 'medium' ? 'btn-secondary' : 'btn-outline'}`}
                    style={{
                      flex: '0 1 110px',
                      padding: '10px 12px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      borderColor: 'var(--accent-amber)',
                      color: cardStats[currentCard.id] === 'medium' ? '#ffffff' : 'var(--warn-ink)',
                      background: cardStats[currentCard.id] === 'medium' ? 'var(--accent-amber)' : 'transparent'
                    }}
                    title="Marcar como regular"
                  >
                    Regular
                  </button>

                  {/* Botón FÁCIL */}
                  <button
                    onClick={() => handleRate('easy')}
                    className={`btn ${cardStats[currentCard.id] === 'easy' ? 'btn-mint' : 'btn-outline'}`}
                    style={{
                      flex: '1 1 140px',
                      maxWidth: '220px',
                      padding: '10px 14px',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      borderColor: 'var(--accent-emerald)',
                      color: cardStats[currentCard.id] === 'easy' ? '#ffffff' : 'var(--accent-emerald)',
                      background: cardStats[currentCard.id] === 'easy' ? 'var(--accent-emerald)' : 'transparent',
                      boxShadow: cardStats[currentCard.id] === 'easy' ? '0 2px 8px rgba(16,185,129,0.3)' : 'none'
                    }}
                    title="Marcar como fácil (concepto dominado)"
                  >
                    <ThumbsUp size={16} />
                    {cardStats[currentCard.id] === 'easy' ? '✓ Marcada Fácil' : 'Fácil'}
                  </button>
                </div>
              </div>

            </>
          )}

        </div>

        {/* Footer with Persistent Navigation Controls */}
        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '0.85rem 1.5rem', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button onClick={handlePrev} className="btn btn-sm btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
              <ChevronLeft size={16} /> Anterior
            </button>
            <button onClick={handleShuffle} className="btn btn-sm btn-outline" title="Tarjeta Aleatoria" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Shuffle size={14} /> Aleatorio
            </button>
            <button onClick={handleNext} className="btn btn-sm btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
              Siguiente <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {!showSummary && ratedCount > 0 && (
              <button type="button" onClick={() => setShowSummary(true)} className="btn btn-sm btn-secondary">
                {privado ? 'Terminar y ver resumen' : 'Terminar y opinar'}
              </button>
            )}
            <button onClick={onClose} className="btn btn-sm btn-outline">
              Cerrar Flashcards
            </button>
          </div>
        </div>

        {/* Visor Lightbox a Pantalla Completa para Estructuras Químicas */}
        <ImageLightboxModal
          image={lightboxImage ? { ...lightboxImage, hideDownload: lightboxImage.hideDownload || topic.id === 'tema-10' } : null}
          onClose={() => setLightboxImage(null)}
        />

      </div>
    </div>
  );
};
