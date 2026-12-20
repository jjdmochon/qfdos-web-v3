import React, { useState } from 'react';
import { QfdosTopic, testHabilitado, flashcardsHabilitadas, enRevisionParaAlumnado, moleculaDeTarjeta, totalesTestCatalogoT6T7, contarFlashcards } from '../data/qfdosData';
import { Chem2DDrawer } from './Chem2DDrawer';
import { CierreCursoTarjeta } from './CierreCurso';
import { recurso } from '../services/rutas';
import { MapaCursoTarjeta } from './MapaCursoTarjeta';
import { useAuth } from '../context/AuthContext';
import { BARAJAS_META, BARAJAS_SOLO_DOCENTE, type TemaCartas } from './cartas/barajasMeta';
import type { TemaCartasGlobal } from './cartas/CartasDocenteModal';
import { 
  BookOpen, 
  Box,
  Layers, 
  HelpCircle, 
  Radio, 
  CheckCircle2, 
  Search, 
  ArrowRight,
  Sparkles,
  Lock,
  Award,
  FileText,
  Calendar,
  Filter,
  ExternalLink,
  GitBranch,
  Edit3,
  Settings
} from 'lucide-react';

const ESTRUCTURAS_OFICIALES_TARJETA: Record<string, { ruta: string; nombre: string; etiqueta?: string }> = {
  'tema-06': { ruta: 'estructuras/tema-06/QFDOS-337_fentanilo.png', nombre: 'Fentanilo · Estructura química oficial ReShiki' },
  'tema-10': { ruta: 'estructuras/tema-10/QFDOS-608_omeprazol.png', nombre: 'Omeprazol · Estructura química', etiqueta: 'Omeprazol' },
};

interface TemasSectionProps {
  topics: QfdosTopic[];
  onOpenCierre: () => void;
  libroT9Disponible?: boolean;
  testT9Disponible?: boolean;
  flashcardsT9Disponibles?: boolean;
  testT10Disponible?: boolean;
  onAbrirMaterialTema10?: (topic: QfdosTopic, recurso: 'fichas' | 'libro') => void;
  onSelectTopic: (topic: QfdosTopic, tab?: 'sar' | 'materials' | 'drugs' | 'retrosintesis' | 'cartas') => void;
  onOpenQuiz: (topic: QfdosTopic) => void;
  onOpenFlashcards: (topic: QfdosTopic) => void;
  cartasT10Disponibles?: boolean;
  onOpenCartas?: (tema?: TemaCartasGlobal) => void;
  onEditTopic?: (topicId: string) => void;
  onOpenAdminCms?: () => void;
}

export const TemasSection: React.FC<TemasSectionProps> = ({
  topics,
  onOpenCierre,
  libroT9Disponible,
  testT9Disponible,
  flashcardsT9Disponibles,
  testT10Disponible,
  onAbrirMaterialTema10,
  onSelectTopic,
  onOpenQuiz,
  onOpenFlashcards,
  cartasT10Disponibles,
  onOpenCartas,
  onEditTopic,
  onOpenAdminCms
}) => {
  const { isProfesor } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'teoria' | 'examen' | 'trabajo' | 'seminario' | 'general'>('all');

  const filteredTopics = topics.filter(t => {
    const isGeneral = t.category === 'general' || t.id === 'tema-varios';
    const matchesCategory = 
      selectedCategory === 'all' ? true :
      selectedCategory === 'teoria' ? (!t.category || t.category === 'teoria') :
      selectedCategory === 'general' ? isGeneral :
      t.category === selectedCategory;

    const matchesSearch = 
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.keyConcepts.some(c => c.toLowerCase().includes(searchTerm.toLowerCase())) ||
      t.drugs.some(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cierreVisible = (selectedCategory === 'all' || selectedCategory === 'general') &&
    normalizar('Cierre de curso Módulo final De Química Farmacéutica II a la Farmacia de 2030 presentación tirzepatida vídeo cinematográfico inglés The Post-Binding Paradigm').includes(normalizar(searchTerm.trim()));
  const antesDeGeneral = filteredTopics.findIndex(t => t.category === 'general' || t.id === 'tema-varios');

  const theoryCount = topics.filter(t => !t.category || t.category === 'teoria').length;
  const examCount = topics.filter(t => t.category === 'examen').length;
  const projectCount = topics.filter(t => t.category === 'trabajo').length;
  const generalCount = topics.filter(t => t.category === 'general' || t.id === 'tema-varios').length + 1;

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      
      {/* Header & Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <BookOpen size={22} color="var(--navy-ink)" />
            <h1 className="page-title">
              Temario Oficial, Exámenes y Trabajos QFDOS
            </h1>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {[
              `${theoryCount} temas de teoría`,
              generalCount > 0 && `${generalCount} ${generalCount === 1 ? 'módulo general' : 'módulos generales'}`,
              examCount > 0 && `${examCount} convocatorias de examen`,
              projectCount > 0 && `${projectCount} trabajos`
            ].filter(Boolean).join(' · ')} · Curso 2026/2027 · UGR
          </p>
        </div>

        {/* Search Input & Docent Action */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', minWidth: 'min(260px, 100%)', flex: '1 1 260px', maxWidth: 440, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Buscar por tema, fármaco, diana..."
              aria-label="Buscar en el temario"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '32px', fontSize: '0.85rem', width: '100%' }}
            />
          </div>
          {isProfesor && onOpenAdminCms && (
            <button
              onClick={onOpenAdminCms}
              className="btn btn-sm btn-secondary"
              style={{ fontSize: '0.78rem', padding: '6px 12px', gap: '5px', fontWeight: 700, whiteSpace: 'nowrap' }}
              title="Abrir el Panel CMS de Gestión Docente"
            >
              <Settings size={14} /> Panel CMS
            </button>
          )}
        </div>
      </div>

      {/* Category chips: solo si hay más de una categoría con contenido */}
      {[theoryCount, examCount, projectCount, generalCount].filter(n => n > 0).length > 1 && (
        <div role="group" aria-label="Filtrar por tipo" style={{ marginBottom: '1.75rem', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <Filter size={14} /> Filtrar por:
          </span>
          <button onClick={() => setSelectedCategory('all')} className="chip" aria-pressed={selectedCategory === 'all'}>
            Todos ({topics.length + 1})
          </button>
          {theoryCount > 0 && (
            <button onClick={() => setSelectedCategory('teoria')} className="chip" aria-pressed={selectedCategory === 'teoria'}>
              🔬 Teoría ({theoryCount})
            </button>
          )}
          {generalCount > 0 && (
            <button onClick={() => setSelectedCategory('general')} className="chip" aria-pressed={selectedCategory === 'general'}>
              📦 Material General ({generalCount})
            </button>
          )}
          {examCount > 0 && (
            <button onClick={() => setSelectedCategory('examen')} className="chip" aria-pressed={selectedCategory === 'examen'}>
              📝 Exámenes oficiales ({examCount})
            </button>
          )}
          {projectCount > 0 && (
            <button onClick={() => setSelectedCategory('trabajo')} className="chip" aria-pressed={selectedCategory === 'trabajo'}>
              💼 Trabajos y proyectos ({projectCount})
            </button>
          )}
        </div>
      )}

      {/* Topics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))', gap: '1.5rem' }}>
        {filteredTopics.length === 0 && !cierreVisible && (
          <div className="state-panel">
            <Search size={28} />
            <h3>Ningún tema coincide con «{searchTerm}»</h3>
            <p>Busca por número de tema, fármaco o diana, o borra el filtro.</p>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}>
              Ver todo el temario
            </button>
          </div>
        )}
        {filteredTopics.map((topic, idx) => {
          const isExam = topic.category === 'examen';
          const isProject = topic.category === 'trabajo';
          const isGeneral = topic.category === 'general' || topic.id === 'tema-varios';
          const accentClass = isExam ? 'card-amber' : isProject ? 'card-emerald' : isGeneral ? 'card-teal' : idx % 3 === 0 ? 'card-navy' : idx % 3 === 1 ? 'card-teal' : 'card-mint';

          // Un tema sin publicar se muestra, para que se vea que existe y esta
          // por venir, pero sin acceso: el profesorado si entra, para prepararlo.
          const estructuraOficial = ESTRUCTURAS_OFICIALES_TARJETA[topic.id];
          const t10Disponible = topic.id === 'tema-10' && cartasT10Disponibles;
          const diapositivasLista = !!topic.slidesPdfUrl || t10Disponible;
          const apuntesListos = !!topic.notesPdfUrl || t10Disponible;
          const cuadernoListo = !!topic.geminiNotebookUrl || t10Disponible;
          const podcastListo = !!(topic.spotifyPodcastUrl || topic.audioPodcastUrl) || t10Disponible;
          const esProximamente = topic.status === 'Próximamente';
          const bloqueado = esProximamente && !isProfesor;
          // En revisión el alumnado entra al tema, pero sin test ni flashcards
          const libro3D = /^tema-0[1-8]$/.test(topic.id) || (topic.id==='tema-09' && libroT9Disponible);
          const test = topic.id === 'tema-10' ? t10Disponible && !!testT10Disponible : topic.id === 'tema-09' ? !!testT9Disponible : testHabilitado(topic, isProfesor);
          const flashcards = topic.id === 'tema-10' ? t10Disponible && !!onAbrirMaterialTema10 : topic.id === 'tema-09' ? !!flashcardsT9Disponibles : flashcardsHabilitadas(topic, isProfesor);
          // En revisión el alumnado solo ve los materiales que ya se han subido
          const soloPublicados = enRevisionParaAlumnado(topic, isProfesor);
          const nBaraja = Number(topic.id.replace('tema-', ''));
          const metaBaraja = nBaraja in BARAJAS_META && (isProfesor || !BARAJAS_SOLO_DOCENTE.includes(nBaraja as TemaCartas)) ? BARAJAS_META[nBaraja as TemaCartas] : undefined;
          const baraja = nBaraja===10 && t10Disponible && cartasT10Disponibles ? { familia: 'Transporte a través de membranas', farmacos: { length: 21 } } : metaBaraja ? { familia: metaBaraja.familia, farmacos: { length: metaBaraja.cantidad } } : undefined;

          return (
            <React.Fragment key={topic.id}>
            {cierreVisible && idx === antesDeGeneral && <CierreCursoTarjeta onAbrir={onOpenCierre} />}
            <div
              className={`qfdos-card ${accentClass} ${bloqueado ? 'tema-proximamente' : ''}`}
              style={{ justifyContent: 'space-between' }}
              aria-disabled={bloqueado || undefined}
            >
              <div>
                {/* Card Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {topic.id !== 'tema-00' && topic.number && (
                      <span className={`qfdos-badge ${isExam ? 'badge-amber' : isProject ? 'badge-emerald' : isGeneral ? 'badge-teal' : 'badge-navy'}`} style={{ fontSize: '0.72rem' }}>
                        {topic.number}
                      </span>
                    )}
                    {isGeneral ? (
                      <span className="qfdos-badge badge-teal" style={{ fontSize: '0.65rem' }}>
                        MATERIAL GENERAL
                      </span>
                    ) : topic.category && topic.category !== 'teoria' ? (
                      <span className="qfdos-badge badge-teal" style={{ fontSize: '0.65rem' }}>
                        {topic.category.toUpperCase()}
                      </span>
                    ) : null}
                  </div>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    {topic.pdbTargetId && (
                      <a
                        href={`https://www.rcsb.org/structure/${topic.pdbTargetId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="qfdos-badge badge-teal"
                        style={{
                          fontSize: '0.68rem',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          cursor: 'pointer'
                        }}
                        title={`Ver estructura PDB ${topic.pdbTargetId} en RCSB PDB`}
                      >
                        PDB: {topic.pdbTargetId}
                        <ExternalLink size={9} />
                      </a>
                    )}
                    <span
                      className={`qfdos-badge ${esProximamente ? 'badge-muted' : topic.status === 'En Revisión' ? 'badge-amber' : 'badge-emerald'}`}
                      style={{ fontSize: '0.68rem' }}
                    >
                      {esProximamente && <Lock size={10} style={{ marginRight: 3 }} />}
                      {topic.status}
                    </span>
                  </div>
                </div>

                {/* Title and Subtitle */}
                <h3 
                  onClick={() => { if (!bloqueado) onSelectTopic(topic); }}
                  style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-title)', cursor: bloqueado ? 'default' : 'pointer', marginBottom: '4px' }}
                >
                  {topic.title}
                </h3>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--teal-ink)', marginBottom: '8px' }}>
                  {topic.subtitle}
                </h4>

                {/* Due Date Indicator if Exam or Project */}
                {topic.dueDate && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: isExam ? 'var(--amber)' : 'var(--emerald)', fontWeight: 700, marginBottom: '8px' }}>
                    <Calendar size={13} />
                    <span>Fecha Oficial: {topic.dueDate}</span>
                    {topic.weightPercentage && (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({topic.weightPercentage}%)</span>
                    )}
                  </div>
                )}

                <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '12px' }}>
                  {topic.description.length > 140 ? `${topic.description.slice(0, 140)}...` : topic.description}
                </p>

                {/* 4 Materials Quick Indicators */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px' }}>
                  {(!soloPublicados || diapositivasLista) && (
                    <span style={{ fontSize: '0.66rem', padding: '2px 6px', borderRadius: '4px', background: diapositivasLista ? 'rgba(30,58,138,0.1)' : 'var(--surface-alt)', color: diapositivasLista ? 'var(--navy-ink)' : 'var(--text-muted)' }}>
                      📑 Diapositivas {diapositivasLista ? '✓' : ''}
                    </span>
                  )}
                  {(!soloPublicados || apuntesListos) && (
                    <span style={{ fontSize: '0.66rem', padding: '2px 6px', borderRadius: '4px', background: apuntesListos ? 'rgba(13,148,136,0.1)' : 'var(--surface-alt)', color: apuntesListos ? 'var(--teal-ink)' : 'var(--text-muted)' }}>
                      📝 Apuntes {apuntesListos ? '✓' : ''}
                    </span>
                  )}
                  {(!soloPublicados || cuadernoListo) && (
                    <span style={{ fontSize: '0.66rem', padding: '2px 6px', borderRadius: '4px', background: cuadernoListo ? 'rgba(45,212,191,0.15)' : 'var(--surface-alt)', color: cuadernoListo ? 'var(--teal-ink)' : 'var(--text-muted)' }}>
                      📓 Notebook {cuadernoListo ? '✓' : ''}
                    </span>
                  )}
                  {(!soloPublicados || podcastListo) && (
                    <span style={{ fontSize: '0.66rem', padding: '2px 6px', borderRadius: '4px', background: podcastListo ? 'rgba(29,185,84,0.15)' : 'var(--surface-alt)', color: podcastListo ? 'var(--ok-ink)' : 'var(--text-muted)' }}>
                      🎙️ Podcast {podcastListo ? '✓' : topic.audioPrivado ? (topic.audioPrivado.fase === 'error' ? '⚠' : '…') : ''}
                    </span>
                  )}
                  {topic.id === 'tema-01' && (
                    <>
                      <span 
                        style={{ 
                          fontSize: '0.66rem', 
                          padding: '2px 8px', 
                          borderRadius: '4px', 
                          background: 'linear-gradient(135deg, rgba(13,148,136,0.2) 0%, rgba(30,58,138,0.15) 100%)', 
                          color: 'var(--teal-ink)', 
                          border: '1px solid var(--teal)',
                          fontWeight: 800 
                        }}
                      >
                        🧬 Taller Retrosíntesis ✓
                      </span>
                      <span 
                        style={{ 
                          fontSize: '0.66rem', 
                          padding: '2px 8px', 
                          borderRadius: '4px', 
                          background: 'linear-gradient(135deg, rgba(45,212,191,0.2) 0%, rgba(13,148,136,0.15) 100%)', 
                          color: 'var(--teal-ink)', 
                          border: '1px solid var(--teal)',
                          fontWeight: 800 
                        }}
                      >
                        🧊 Modelo 3D (nAChR) ✓
                      </span>
                      {isProfesor && (
                        <span 
                          style={{ 
                            fontSize: '0.66rem', 
                            padding: '2px 8px', 
                            borderRadius: '4px', 
                            background: 'linear-gradient(135deg, rgba(30,58,138,0.15) 0%, rgba(45,212,191,0.2) 100%)', 
                            color: 'var(--primary, #1e3a8a)', 
                            border: '1px solid rgba(45,212,191,0.5)',
                            fontWeight: 800 
                          }}
                        >
                          🎴 Baraja Docente (15) ✓
                        </span>
                      )}
                    </>
                  )}
                  {(libro3D || t10Disponible) && (
                    <span
                      style={{
                        fontSize: '0.66rem',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'linear-gradient(135deg, rgba(13,148,136,0.2) 0%, rgba(30,58,138,0.15) 100%)',
                        color: 'var(--teal-ink)',
                        border: '1px solid var(--teal)',
                        fontWeight: 800
                      }}
                    >
                      📘 {t10Disponible ? 'Libro 3D' : 'Libro 3D · AR'} ✓
                    </span>
                  )}
                  {(t10Disponible || ((topic.id === 'tema-02' || topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-06' || topic.id === 'tema-07' || topic.id === 'tema-08' || topic.id === 'tema-09') && test)) && (
                    <span 
                      style={{ 
                        fontSize: '0.66rem', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        background: 'linear-gradient(135deg, rgba(30,58,138,0.15) 0%, rgba(45,212,191,0.2) 100%)', 
                        color: 'var(--navy-ink)', 
                        border: '1px solid var(--navy)',
                        fontWeight: 800 
                      }}
                    >
                      🧪 Test ({(() => { const cat = totalesTestCatalogoT6T7(topic.id); return cat ? `${cat.modelos} Modelos · ${cat.preguntas}P` : ['tema-08', 'tema-09', 'tema-10'].includes(topic.id) ? '4 Modelos · 60P' : '3 Modelos · 45P'; })()}) ✓
                    </span>
                  )}
                </div>

                {/* Key Concepts Badges */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px' }}>
                  {topic.keyConcepts.slice(0, 3).map((concept, cIdx) => (
                    <span
                      key={cIdx}
                      style={{
                        fontSize: '0.68rem',
                        padding: '2px 6px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface-alt)',
                        color: 'var(--text-muted)'
                      }}
                    >
                      • {concept}
                    </span>
                  ))}
                </div>

                {/* Presentación del curso: sin fármaco, lleva el mapa de los temas */}
                {topic.id === 'tema-00' && (
                  <div style={{ margin: '8px 0 12px', display: 'flex', justifyContent: 'center' }}>
                    <MapaCursoTarjeta topics={topics} />
                  </div>
                )}

                {/* Estructura 2D del fármaco destacado */}
                {estructuraOficial ? (
                  <div style={{ margin: '8px 0 12px', display: 'flex', justifyContent: 'center' }}>
                    <div
                      style={{
                        width: 260,
                        height: 110,
                        background: '#ffffff',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md, 8px)',
                        padding: '6px',
                        display: 'flex',
                        flexDirection: estructuraOficial.etiqueta ? 'column' : 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.03)'
                      }}
                      title={estructuraOficial.nombre}
                    >
                      <img
                        src={recurso(estructuraOficial.ruta)}
                        alt={estructuraOficial.nombre}
                        style={{ maxHeight: estructuraOficial.etiqueta ? '78px' : '98px', maxWidth: '100%', objectFit: 'contain' }}
                      />
                      {estructuraOficial.etiqueta && <span style={{ color: '#334155', fontSize: '0.72rem', fontWeight: 700 }}>{estructuraOficial.etiqueta}</span>}
                    </div>
                  </div>
                ) : moleculaDeTarjeta(topic) && (
                  <div style={{ margin: '8px 0 12px', display: 'flex', justifyContent: 'center' }}>
                    <Chem2DDrawer smiles={moleculaDeTarjeta(topic)!.smiles} name={moleculaDeTarjeta(topic)!.name} width={260} height={110} />
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color)', marginTop: 'auto', width: '100%' }}>
                {/* Docent Action: Editar este tema directamente */}
                {isProfesor && onEditTopic && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTopic(topic.id);
                    }}
                    className="btn btn-sm btn-outline"
                    style={{
                      width: '100%',
                      fontSize: '0.74rem',
                      padding: '4px 8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      borderColor: 'var(--teal)',
                      color: 'var(--teal-ink)',
                      fontWeight: 700,
                      background: 'rgba(13, 148, 136, 0.08)'
                    }}
                    title="Editar contenidos, enlaces, diapositivas y audios de este módulo en el CMS"
                  >
                    <Edit3 size={13} /> Editar Módulo en Panel CMS
                  </button>
                )}

                {/* Fila 1: Materiales y Taller de Retrosíntesis */}
                <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                  <button
                    onClick={() => onSelectTopic(topic, 'sar')}
                    disabled={bloqueado}
                    title={bloqueado ? 'Este tema aún no está publicado' : undefined}
                    className={`btn btn-sm ${bloqueado ? 'btn-ghost' : 'btn-primary'}`}
                    style={{ 
                      flex: 1, 
                      minWidth: 0,
                      fontSize: '0.76rem', 
                      padding: '7px 8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {bloqueado ? <><Lock size={12} /> No disponible</> : <>Guía & Materiales <ArrowRight size={12} /></>}
                  </button>

                  {topic.id === 'tema-01' && !enRevisionParaAlumnado(topic, isProfesor) && (
                    <button
                      onClick={() => onSelectTopic(topic, 'retrosintesis')}
                      className="btn btn-sm btn-outline"
                      style={{ flex: 1, minWidth: 0, fontSize: '0.76rem', padding: '7px 8px', whiteSpace: 'nowrap' }}
                      title="Acceso directo al Taller de Retrosíntesis (Slides 28-35)"
                    >
                      <GitBranch size={13} /> Retrosíntesis
                    </button>
                  )}
                  {t10Disponible && !bloqueado && onAbrirMaterialTema10 && (
                    <button type="button"
                      className="btn btn-sm btn-outline"
                      style={{ flex: 1, minWidth: 0, fontSize: '0.76rem', padding: '7px 8px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                      title="Abrir el libro interactivo 3D del Tema 10"
                      onClick={() => onAbrirMaterialTema10(topic, 'libro')}
                    ><Box size={13} /> Libro 3D</button>
                  )}
                  {libro3D && !bloqueado && (
                    <a
                      href={recurso(
                        topic.id === 'tema-09' ? 'libros/aines-3d.html'
                        : topic.id === 'tema-01'
                          ? 'libros/acetilcolina-3d.html'
                          : topic.id === 'tema-02'
                            ? 'libros/noradrenalina-3d.html'
                            : topic.id === 'tema-03'
                              ? 'libros/dopamina-3d.html'
                              : topic.id === 'tema-04'
                                ? 'libros/serotonina-3d.html'
                                : topic.id === 'tema-05'
                                  ? 'libros/gaba-3d.html'
                                  : topic.id === 'tema-08'
                                    ? 'libros/angiotensina-3d.html'
                                    : topic.id === 'tema-06'
                                    ? 'libros/opioides-3d.html'
                                    : 'libros/histamina-3d.html'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="btn btn-sm btn-outline"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        fontSize: '0.76rem',
                        padding: '7px 8px',
                        whiteSpace: 'nowrap',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px'
                      }}
                      title={
                        topic.id === 'tema-01'
                          ? 'Abrir Libro Interactivo 3D (fórmulas 2D, visores AR y 40 preguntas oficiales)'
                          : topic.id === 'tema-02'
                            ? 'Abrir Libro Interactivo 3D (fórmulas 2D, visores AR y 38 preguntas oficiales)'
                            : topic.id === 'tema-08'
                              ? 'Abrir Libro Interactivo 3D (fórmulas 2D, visores AR y 28 preguntas)'
                              : 'Abrir Libro Interactivo 3D (fórmulas 2D, visores AR y 45 preguntas oficiales)'
                      }
                    >
                      <Box size={13} /> Libro 3D
                    </a>
                  )}
                </div>

                {topic.id !== 'tema-00' && topic.id !== 'tema-09' && !isGeneral && !bloqueado && !t10Disponible && !test && !flashcards &&
                  (topic.testDisponible === false || topic.flashcardsDisponibles === false || topic.status === 'En Revisión') && (
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: 0 }}>
                    {topic.id === 'tema-10' ? 'Test y Flashcards requieren una sesión con acceso.' : 'Test y flashcards: disponibles próximamente.'}
                  </p>
                )}

                {/* Si es módulo general y tiene adjuntos, botón prominente de ver documentos */}
                {isGeneral && (topic.attachments?.length ?? 0) > 0 && (
                  <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                    <button
                      onClick={() => onSelectTopic(topic)}
                      className="btn btn-sm btn-primary"
                      style={{ 
                        flex: 1, 
                        minWidth: 0,
                        fontSize: '0.76rem', 
                        padding: '7px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        whiteSpace: 'nowrap'
                      }}
                      title="Ver y descargar documentación complementaria"
                    >
                      <FileText size={13} /> Ver Documentos ({topic.attachments?.length})
                    </button>
                  </div>
                )}
                {/* Fila 2: Herramientas de Estudio (Test y Flashcards) */}
                {topic.id !== 'tema-00' && !bloqueado && (test || flashcards) && (
                  <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                    {test && (
                      <button
                        onClick={() => onOpenQuiz(topic)}
                        disabled={bloqueado}
                        className="btn btn-sm btn-secondary"
                        style={{ 
                          flex: 1, 
                          minWidth: 0,
                          fontSize: '0.74rem', 
                          padding: '6px 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          whiteSpace: 'nowrap'
                        }}
                        title="Realizar autoevaluación tipo test"
                      >
                        <HelpCircle size={13} /> {topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-06' || topic.id === 'tema-07' || topic.id === 'tema-08' || topic.id === 'tema-09' || topic.id === 'tema-10' || topic.vistaPrivada ? 'Test (MODELOS)' : `Test (${topic.testQuestions ? topic.testQuestions.length : 0})`}
                      </button>
                    )}

                    {flashcards && (
                      <button
                        onClick={() => onOpenFlashcards(topic)}
                        disabled={bloqueado}
                        className="btn btn-sm btn-mint"
                        style={{ 
                          flex: 1, 
                          minWidth: 0,
                          fontSize: '0.74rem', 
                          padding: '6px 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          whiteSpace: 'nowrap'
                        }}
                        title="Repasar flashcards de memoria activa"
                      >
                        <Award size={13} /> Flashcards ({topic.id === 'tema-10' ? 20 : topic.id === 'tema-09' ? 22 : contarFlashcards(topic)})
                      </button>
                    )}
                  </div>
                )}

                {/* Fila 3: Baraja Coleccionable (temas con baraja; también en revisión) */}
                {baraja && !bloqueado && onOpenCartas && (
                  <div style={{ display: 'flex', gap: '6px', width: '100%', marginTop: '2px' }}>
                    <button
                      onClick={() => onOpenCartas(nBaraja as TemaCartasGlobal)}
                      className="btn btn-sm"
                      style={{ 
                        flex: 1, 
                        minWidth: 0,
                        fontSize: '0.74rem', 
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.08) 0%, rgba(13, 148, 136, 0.12) 100%)',
                        color: 'var(--navy-ink)',
                        border: '1.5px solid rgba(45, 212, 191, 0.45)',
                        boxShadow: '0 2px 6px rgba(30, 58, 138, 0.08)',
                        padding: '6px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        whiteSpace: 'nowrap'
                      }}
                      title={`Baraja Coleccionable de Fármacos ${baraja.familia} · ${baraja.farmacos.length} cartas`}
                    >
                      <Layers size={13} color="var(--teal)" /> Cartas Fármacos
                      <span className="qfdos-badge badge-mint" style={{ fontSize: '0.58rem', padding: '1px 5px', fontWeight: 800 }}>
                        {baraja.farmacos.length} Cartas
                      </span>
                    </button>
                  </div>
                )}
              </div>

            </div>
            </React.Fragment>
          );
        })}
        {cierreVisible && antesDeGeneral < 0 && <CierreCursoTarjeta onAbrir={onOpenCierre} />}
      </div>

    </div>
  );
};
