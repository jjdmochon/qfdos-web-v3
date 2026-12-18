import { Tema10Materiales } from './Tema10Materiales';
import React, { useState, useEffect, useMemo } from 'react';
import { QfdosTopic, CourseAttachment, MoleculeDrug, testHabilitado, flashcardsHabilitadas, enRevisionParaAlumnado } from '../data/qfdosData';
import { Chem2DDrawer } from './Chem2DDrawer';
import { renderMoleculeSvg } from '../services/rdkitService';
import { useAuth } from '../context/AuthContext';
import { RetrosintesisWorkshop } from './RetrosintesisWorkshop';
import { BotonSubirDrive } from './BotonSubirDrive';
import { Model3DViewerModal } from './Model3DViewerModal';
import { recurso } from '../services/rutas';
import { CartasDeckView } from './cartas';
import { BARAJAS, BARAJAS_SOLO_DOCENTE, TemaCartas } from './cartas/CartasDeckView';

/** Número de baraja de cartas de un tema (`tema-03` → 3), o undefined si no tiene. */
const numeroTemaCartas = (topicId: string): TemaCartas | undefined => {
  const n = Number(topicId.replace('tema-', ''));
  return n in BARAJAS ? (n as TemaCartas) : undefined;
};
import { 
  X, 
  Search,
  BookOpen, 
  Layers, 
  Copy,
  Check,
  Box,
  Radio, 
  HelpCircle, 
  Award, 
  FileText, 
  ExternalLink, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Calendar, 
  AlertCircle,
  Play,
  Headphones,
  Share2,
  Atom,
  Lock,
  Globe,
  Database,
  Activity,
  Upload,
  Settings,
  GitBranch,
  ArrowRight,
  Edit3
} from 'lucide-react';

interface TopicDetailModalProps {
  topic: QfdosTopic;
  initialTab?: 'sar' | 'materials' | 'drugs' | 'retrosintesis' | 'cartas';
  onClose: () => void;
  onOpenQuiz: (topic: QfdosTopic) => void;
  onOpenFlashcards: (topic: QfdosTopic) => void;
  onOpenSpotifyPlayer: (att: CourseAttachment) => void;
  onOpenAdmet?: (drug: MoleculeDrug) => void;
  onUpdateTopic?: (updatedTopic: QfdosTopic) => void;
  onEditTopicInCms?: (topicId: string) => void;
  /** Vista privada del Tema 7: vuelve a descargar el podcast si falló */
  onReintentarAudioPrivado?: () => void;
  libroTema9Disponible?: boolean;
  onCargarAudioTema9?: () => void;
  onAbrirTestTema9?: () => void;
  onAbrirTestTema10?: () => void;
  testTema10Evaluado?: boolean;
  onReintentarTestTema10?: () => void;
  testTema9Evaluado?: boolean;
  estadoPermisoTestT9?: 'consultando'|'temporal';
  estadoPermisoFichasT9?: 'consultando'|'temporal';
  onReintentarPermisoTestT9?: () => void;
  onReintentarPermisoFichasT9?: () => void;
  onAbrirFlashcardsDocenteTema9?: () => void;
}

export const TopicDetailModal: React.FC<TopicDetailModalProps> = ({
  topic,
  initialTab,
  onClose,
  onOpenQuiz,
  onOpenFlashcards,
  onOpenSpotifyPlayer,
  onOpenAdmet,
  onUpdateTopic,
  onEditTopicInCms,
  onReintentarAudioPrivado,
  libroTema9Disponible,
  onCargarAudioTema9,
  onAbrirTestTema9,
  onAbrirTestTema10,
  testTema10Evaluado,
  onReintentarTestTema10,
  testTema9Evaluado,
  estadoPermisoTestT9,
  estadoPermisoFichasT9,
  onReintentarPermisoTestT9,
  onReintentarPermisoFichasT9,
  onAbrirFlashcardsDocenteTema9
}) => {
  const [activeTab, setActiveTab] = useState<'sar' | 'materials' | 'drugs' | 'retrosintesis' | 'cartas'>(initialTab || 'sar');
  const { isProfesor } = useAuth();
  const [driveSaveSuccess, setDriveSaveSuccess] = useState(false);
  const [pendienteAudioTema9, setPendienteAudioTema9] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [is3DViewerOpen, setIs3DViewerOpen] = useState(false);
  const [isEditingDriveLinks, setIsEditingDriveLinks] = useState(false);
  const [editSlidesUrl, setEditSlidesUrl] = useState(topic.slidesPdfUrl || '');
  const [editNotesUrl, setEditNotesUrl] = useState(topic.notesPdfUrl || '');
  const [editNotebookUrl, setEditNotebookUrl] = useState(topic.geminiNotebookUrl || '');
  const [editSpotifyUrl, setEditSpotifyUrl] = useState(topic.spotifyPodcastUrl || '');
  const [editAudioUrl, setEditAudioUrl] = useState(topic.audioPodcastUrl || '');
  const [drugSearchTerm, setDrugSearchTerm] = useState('');

  useEffect(() => {
    setEditSlidesUrl(topic.slidesPdfUrl || '');
    setEditNotesUrl(topic.notesPdfUrl || '');
    setEditNotebookUrl(topic.geminiNotebookUrl || '');
    setEditSpotifyUrl(topic.spotifyPodcastUrl || '');
    setEditAudioUrl(topic.audioPodcastUrl || '');
    setIsEditingDriveLinks(false);
    setDrugSearchTerm('');
  }, [topic]);

  const filteredDrugs = useMemo(() => {
    if (!topic.drugs || topic.drugs.length === 0) return [];
    const term = drugSearchTerm.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!term) return topic.drugs;

    return topic.drugs.filter(drug => {
      const name = (drug.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const role = (drug.role || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const formula = (drug.formula || '').toLowerCase();
      const smiles = (drug.smiles || '').toLowerCase();
      const pdbId = (drug.pdbId || '').toLowerCase();

      return (
        name.includes(term) ||
        role.includes(term) ||
        formula.includes(term) ||
        smiles.includes(term) ||
        pdbId.includes(term)
      );
    });
  }, [topic.drugs, drugSearchTerm]);

  const handleSaveDriveLinks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateTopic) return;
    const updated: QfdosTopic = {
      ...topic,
      slidesPdfUrl: editSlidesUrl.trim() || undefined,
      notesPdfUrl: editNotesUrl.trim() || undefined,
      geminiNotebookUrl: editNotebookUrl.trim() || undefined,
      spotifyPodcastUrl: editSpotifyUrl.trim() || undefined,
      videoPodcastUrl: editSpotifyUrl.trim() || undefined,
      audioPodcastUrl: editAudioUrl.trim() || undefined
    };
    onUpdateTopic(updated);
    setDriveSaveSuccess(true);
    setTimeout(() => {
      setDriveSaveSuccess(false);
      setIsEditingDriveLinks(false);
    }, 1500);
  };

  const [copiedSmiles, setCopiedSmiles] = useState<string | null>(null);

  const handleCopySmiles = (smiles: string, drugName: string) => {
    navigator.clipboard.writeText(smiles);
    setCopiedSmiles(drugName);
    setTimeout(() => setCopiedSmiles(null), 2000);
  };

  const handleDownloadPng = async (drug: MoleculeDrug) => {
    if (!drug.smiles) return;
    try {
      // 1000x750 px para una exportación nítida en alta resolución
      const svg = await renderMoleculeSvg(drug.smiles, { width: 1000, height: 750, dark: false });
      if (!svg) return;

      let cleanSvg = svg;
      if (!cleanSvg.includes('xmlns=')) {
        cleanSvg = cleanSvg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      }

      const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 1000;
          canvas.height = 750;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Fondo blanco sólido para que no quede transparente al pegarlo en Word, PPT o informes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, 1000, 750);

            canvas.toBlob((blob) => {
              if (!blob) return;
              const pngUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = pngUrl;
              const safeName = drug.name
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9_-]/gi, '_');
              a.download = `${safeName}_2d.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
            }, 'image/png');
          }
        } finally {
          URL.revokeObjectURL(url);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        console.error('Error al procesar la imagen para exportar a PNG');
      };

      img.src = url;
    } catch (err) {
      console.error('Error downloading PNG:', err);
    }
  };

  const handleOpen3D = (drug: MoleculeDrug) => {
    if (!drug.smiles) return;
    window.open(`https://molview.org/?smiles=${encodeURIComponent(drug.smiles)}`, '_blank', 'noopener,noreferrer');
  };

  // Última barrera: aquí convergen el temario, el panel de inicio y la búsqueda
  // global, así que basta con comprobarlo una vez en este punto.
  const bloqueado =
    topic.status === 'Próximamente' && !isProfesor;

  if (bloqueado) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="modal-container"
          style={{ maxWidth: '520px' }}
          onClick={e => e.stopPropagation()}
        >
          <div className="modal-body" style={{ padding: '2rem 1.9rem', textAlign: 'center' }}>
            <div className="proximamente-icono">
              <Lock size={26} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-title)', marginBottom: 8 }}>
              {topic.number} · {topic.title}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.6, maxWidth: '46ch', margin: '0 auto 1.25rem' }}>
              Este tema todavía no está publicado. Cuando el profesorado suba los
              materiales aparecerá aquí completo, con sus apuntes, diapositivas,
              podcast y autoevaluación.
            </p>
            <button onClick={onClose} className="btn btn-primary">
              Volver al temario
            </button>
          </div>
        </div>
      </div>
    );
  }

  // «En Revisión»: el alumnado ve los materiales ya subidos y la baraja de cartas, nada más
  const soloEnlacesYCartas = enRevisionParaAlumnado(topic, isProfesor);
  const enRevision = topic.status === 'En Revisión';
  const pestanaVisible = !soloEnlacesYCartas || activeTab === 'sar' || activeTab === 'cartas';
  // En revisión faltan tarjetas, así que no se numeran (no saldría «2.» sin «1.»)
  const orden = (n: number) => (soloEnlacesYCartas ? '' : `${n}. `);

  /**
   * Abre el reproductor en la pestaña pedida. El podcast de audio y el vídeo
   * podcast de Spotify son materiales distintos: cada uno tiene su botón.
   */
  const handlePlayPodcast = (pestana: 'audio' | 'spotify') => {
    if (topic.audioPodcastUrl || topic.spotifyPodcastUrl) {
      onOpenSpotifyPlayer({
        id: `sp_${topic.id}`,
        title: topic.audioPodcastName || `Podcast Oficial: ${topic.number} — ${topic.title}`,
        type: pestana,
        url: (pestana === 'audio' ? topic.audioPodcastUrl : topic.spotifyPodcastUrl) || '',
        audioUrl: topic.audioPodcastUrl,
        spotifyUri: topic.spotifyPodcastUrl,
        date: 'Curso 2026/2027',
        isPodcastVideo: !!topic.videoPodcastUrl,
        cabecera: `${topic.number}: ${topic.title}`,
        descripcion: topic.subtitle,
        contenidosClave: topic.keyConcepts
      });
    }
  };

  useEffect(() => {
    if (!pendienteAudioTema9) return;
    if (!onCargarAudioTema9 || topic.id !== 'tema-09') {
      setPendienteAudioTema9(false);
      return;
    }
    if (topic.audioPodcastUrl) {
      setPendienteAudioTema9(false);
      handlePlayPodcast('audio');
    }
  }, [pendienteAudioTema9, topic.id, topic.audioPodcastUrl, onCargarAudioTema9]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-container" 
        style={{ maxWidth: '1020px', height: '90dvh' }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header: el título cede ancho y el botón de cerrar nunca sale de pantalla */}
        <div className="modal-header topic-detail-header" style={{ padding: '1.25rem 1.75rem', gap: '12px', alignItems: 'flex-start' }}>
          <div className="topic-detail-heading" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
            {topic.id !== 'tema-00' && topic.number && (
              <span className={`qfdos-badge ${topic.category === 'examen' ? 'badge-amber' : topic.category === 'trabajo' ? 'badge-emerald' : 'badge-navy'}`} style={{ fontSize: '0.85rem', padding: '4px 10px' }}>
                {topic.number}
              </span>
            )}
            <div className="topic-detail-title-copy" style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-title)', lineHeight: 1.2, margin: 0, overflowWrap: 'anywhere' }}>
                  {topic.title}
                </h2>
                {topic.category && topic.category !== 'teoria' && (
                  <span className="qfdos-badge badge-teal" style={{ fontSize: '0.7rem' }}>
                    {topic.category.toUpperCase()}
                  </span>
                )}
                {topic.pdbTargetId && (
                  <a
                    href={`https://www.rcsb.org/structure/${topic.pdbTargetId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="qfdos-badge badge-teal"
                    style={{ fontSize: '0.7rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}
                    title={`Ver estructura ${topic.pdbTargetId} en RCSB PDB`}
                  >
                    PDB: {topic.pdbTargetId}
                    <ExternalLink size={10} />
                  </a>
                )}
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--teal-ink)', fontWeight: 600 }}>
                {topic.subtitle}
              </span>
            </div>
          </div>
          <div className="topic-detail-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {isProfesor && onEditTopicInCms && (
              <button
                onClick={() => {
                  onEditTopicInCms(topic.id);
                  onClose();
                }}
                className="btn btn-sm btn-secondary topic-detail-edit"
                style={{ fontSize: '0.76rem', padding: '5px 12px', gap: '5px', fontWeight: 700 }}
                title="Editar este tema completo en el Panel CMS"
                aria-label="Editar Tema en CMS"
              >
                <Edit3 size={14} /> <span className="topic-detail-edit-wide">Editar Tema en CMS</span><span className="topic-detail-edit-compact" aria-hidden="true">Editar</span>
              </button>
            )}
            <button onClick={onClose} className="btn btn-sm btn-outline" style={{ padding: '6px', flexShrink: 0 }} aria-label="Cerrar" title="Cerrar (Esc)">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ padding: '0 1.75rem', background: 'var(--surface-raised)', borderBottom: '1px solid var(--border-color)' }}>
          <div className="tabs-container" style={{ margin: 0 }} role="tablist" aria-label="Secciones del tema">
            <button
              onClick={() => setActiveTab('sar')}
              className={`tab-btn ${activeTab === 'sar' || !pestanaVisible ? 'active' : ''}`} role="tab" aria-selected={activeTab === 'sar' || !pestanaVisible}
            >
              <BookOpen size={14} /> Contenido & Guía Docente
            </button>
            {!soloEnlacesYCartas && topic.drugs && topic.drugs.length > 0 && (
              <button
                onClick={() => setActiveTab('drugs')}
                className={`tab-btn ${activeTab === 'drugs' ? 'active' : ''}`} role="tab" aria-selected={activeTab === 'drugs'}
              >
                <Layers size={14} /> Fármacos & Quimioinformática ({drugSearchTerm.trim() ? `${filteredDrugs.length}/${topic.drugs.length}` : topic.drugs.length})
              </button>
            )}
            {!soloEnlacesYCartas && topic.id === 'tema-01' && (
              <button
                onClick={() => setActiveTab('retrosintesis')}
                className={`tab-btn ${activeTab === 'retrosintesis' ? 'active' : ''}`} role="tab" aria-selected={activeTab === 'retrosintesis'}
                style={{ 
                  fontWeight: 800,
                  background: activeTab === 'retrosintesis' 
                    ? 'var(--surface-raised)' 
                    : 'linear-gradient(135deg, rgba(13, 148, 136, 0.15) 0%, rgba(30, 58, 138, 0.1) 100%)',
                  border: '1.5px solid var(--teal)',
                  color: 'var(--teal-ink)',
                  boxShadow: '0 2px 8px rgba(13, 148, 136, 0.15)'
                }}
              >
                <GitBranch size={14} /> Taller de Retrosíntesis
                <span className="qfdos-badge badge-teal" style={{ fontSize: '0.62rem', padding: '1px 6px', marginLeft: '6px', fontWeight: 800 }}>
                  Slides 28-35
                </span>
              </button>
            )}
            {numeroTemaCartas(topic.id) && (isProfesor || !BARAJAS_SOLO_DOCENTE.includes(numeroTemaCartas(topic.id)!)) && (
              <button
                onClick={() => setActiveTab('cartas')}
                className={`tab-btn ${activeTab === 'cartas' ? 'active' : ''}`} role="tab" aria-selected={activeTab === 'cartas'}
                style={{ 
                  fontWeight: 800,
                  background: activeTab === 'cartas' 
                    ? 'var(--surface-raised)' 
                    : 'linear-gradient(135deg, rgba(30, 58, 138, 0.12) 0%, rgba(13, 148, 136, 0.12) 100%)',
                  border: '1.5px solid var(--tertiary, #2dd4bf)',
                  color: 'var(--teal-ink)',
                  boxShadow: '0 2px 8px rgba(30, 58, 138, 0.12)'
                }}
              >
                <Layers size={14} /> Cartas {BARAJAS[numeroTemaCartas(topic.id)!].familia.replace(/os$/, 'as')}
                <span className="qfdos-badge badge-mint" style={{ fontSize: '0.62rem', padding: '1px 6px', marginLeft: '6px', fontWeight: 800 }}>
                  {BARAJAS[numeroTemaCartas(topic.id)!].farmacos.length} Cartas
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal-body tab-panel-enter" key={activeTab} role="tabpanel" style={{ padding: '1.5rem 1.75rem' }}>
          
          {soloEnlacesYCartas && (
            <div className="status-msg status-msg--info" role="status" style={{ marginBottom: '1rem' }}>
              Tema en revisión: aquí tienes los materiales publicados hasta ahora y la baraja de cartas; el resto irá apareciendo según se suba. El test y las flashcards se abrirán cuando se publique el tema.
            </div>
          )}
          {isProfesor && enRevision && (
            <div className="status-msg status-msg--warn" role="status" style={{ marginBottom: '1rem' }}>
              Tema en revisión: el alumnado solo ve los materiales que ya has subido (sin los huecos «Próximamente disponible»), los documentos no reservados al profesorado y las cartas. El test, las flashcards y las pestañas de fármacos y retrosíntesis le quedan ocultos.
            </div>
          )}

          {/* TAB 1: Contenido & Guía Docente */}
          {(activeTab === 'sar' || !pestanaVisible) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Description */}
              <div className="qfdos-card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: '8px' }}>
                  {topic.id === 'tema-00'
                    ? 'Presentación del Curso Química Farmacéutica 2 del Grado de Farmacia. Grupo E. Prof. Mochon'
                    : 'Fundamento Teórico & Farmacología Molecular'}
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.65 }}>
                  {topic.description}
                </p>
                   {/* PRIMARY RESOURCES SHOWCASE */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-title)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="var(--teal-ink)" /> {soloEnlacesYCartas ? 'Materiales publicados' : 'Suite Completa de Recursos para el Alumno'}
                  </h4>
                  {isProfesor && onUpdateTopic && (
                    <button
                      onClick={() => setIsEditingDriveLinks(prev => !prev)}
                      className="btn btn-sm btn-secondary"
                      style={{ fontSize: '0.78rem', padding: '5px 12px', gap: '6px', fontWeight: 700 }}
                    >
                      <Settings size={14} /> {isEditingDriveLinks ? 'Cerrar editor' : 'Añadir / Editar enlaces de Drive'}
                    </button>
                  )}
                </div>

                {/* Inline Drive links editor for docent */}
                {isEditingDriveLinks && (
                  <form onSubmit={handleSaveDriveLinks} className="qfdos-card" style={{ padding: '1.25rem', marginBottom: '1rem', border: '2px solid var(--teal)', background: 'var(--surface-raised)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--teal-ink)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Upload size={15} /> Configurar Enlaces Oficiales (Google Drive / Web)
                      </strong>
                      <span className="qfdos-badge badge-teal" style={{ fontSize: '0.68rem' }}>Modo Docente</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-title)', display: 'block', marginBottom: '4px' }}>
                          📄 Enlace Google Drive · Apuntes Oficiales (PDF)
                        </label>
                        <input
                          type="text"
                          value={editNotesUrl}
                          onChange={e => setEditNotesUrl(e.target.value)}
                          placeholder="https://drive.google.com/file/d/.../view"
                          className="form-input"
                          style={{ width: '100%', fontSize: '0.8rem' }}
                        />
                        <BotonSubirDrive onSubido={a => setEditNotesUrl(a.url)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-title)', display: 'block', marginBottom: '4px' }}>
                          📑 Enlace Google Drive · Diapositivas (PDF)
                        </label>
                        <input
                          type="text"
                          value={editSlidesUrl}
                          onChange={e => setEditSlidesUrl(e.target.value)}
                          placeholder="https://drive.google.com/file/d/.../view"
                          className="form-input"
                          style={{ width: '100%', fontSize: '0.8rem' }}
                        />
                        <BotonSubirDrive onSubido={a => setEditSlidesUrl(a.url)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-title)', display: 'block', marginBottom: '4px' }}>
                          📓 Enlace Google NotebookLM
                        </label>
                        <input
                          type="text"
                          value={editNotebookUrl}
                          onChange={e => setEditNotebookUrl(e.target.value)}
                          placeholder="https://notebook.google.com/notebook/..."
                          className="form-input"
                          style={{ width: '100%', fontSize: '0.8rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-title)', display: 'block', marginBottom: '4px' }}>
                          🎙️ Enlace Episodio Spotify
                        </label>
                        <input
                          type="text"
                          value={editSpotifyUrl}
                          onChange={e => setEditSpotifyUrl(e.target.value)}
                          placeholder="https://open.spotify.com/episode/..."
                          className="form-input"
                          style={{ width: '100%', fontSize: '0.8rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-title)', display: 'block', marginBottom: '4px' }}>
                          🎧 Audio Podcast Directo (MP3 / WAV / Web)
                        </label>
                        <input
                          type="text"
                          value={editAudioUrl}
                          onChange={e => setEditAudioUrl(e.target.value)}
                          placeholder="audio/podcast_colinergicos.mp3"
                          className="form-input"
                          style={{ width: '100%', fontSize: '0.8rem' }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      {driveSaveSuccess && (
                        <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={15} /> ¡Enlaces guardados con éxito!
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsEditingDriveLinks(false)}
                        className="btn btn-sm btn-outline"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn btn-sm btn-primary"
                        style={{ fontWeight: 700 }}
                        disabled={driveSaveSuccess}
                      >
                        {driveSaveSuccess ? 'Guardado ✓' : 'Guardar Enlaces'}
                      </button>
                    </div>
                  </form>
                )}

                {(() => {
                  const hasNotes = !!(topic.notesPdfUrl && topic.notesPdfUrl.startsWith('http'));
                  const hasSlides = !!(topic.slidesPdfUrl && topic.slidesPdfUrl.startsWith('http'));
                  const hasNotebook = !!(topic.geminiNotebookUrl && topic.geminiNotebookUrl.startsWith('http'));
                  const hasAudio = !!(topic.audioPodcastUrl && topic.audioPodcastUrl.trim().length > 0);
                  const hasSpotify = !!(topic.spotifyPodcastUrl && topic.spotifyPodcastUrl.startsWith('http'));
                  const hasAudioWeb = hasAudio || (topic.id === 'tema-09' && !!onCargarAudioTema9);
                  const hasPodcast = hasAudioWeb || hasSpotify;

                  if (soloEnlacesYCartas && !hasNotes && !hasSlides && !hasNotebook && !hasPodcast) {
                    return (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                        Aún no hay materiales de este tema. Los apuntes, las diapositivas y el podcast aparecerán aquí según se vayan subiendo.
                      </p>
                    );
                  }

                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '14px' }}>
                      
                      {topic.id!=='tema-10' && <>
                      {/* 1. Apuntes PDF */}
                      {(!soloEnlacesYCartas || hasNotes) && (
                      <div className={`qfdos-card card-teal resource-card ${hasNotes ? 'is-active' : 'is-inactive'}`}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: 32,
                                height: 32,
                                borderRadius: '8px',
                                background: hasNotes ? 'rgba(13, 148, 136, 0.14)' : 'var(--surface-alt)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <FileText size={17} color={hasNotes ? 'var(--teal-ink)' : 'var(--text-muted)'} />
                              </div>
                              <strong style={{ fontSize: '0.88rem', color: hasNotes ? 'var(--text-title)' : 'var(--text-muted)' }}>
                                {orden(1)}Apuntes Oficiales (PDF)
                              </strong>
                            </div>
                            {hasNotes && (
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                ✓ Disponible
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.78rem', color: hasNotes ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                            {topic.notesPdfName || 'Apuntes magistrales estructurados con notas para examen.'}
                          </p>
                        </div>
                        {hasNotes ? (
                          <a 
                            href={topic.notesPdfUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn btn-sm btn-secondary" 
                            style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700 }}
                          >
                            <ExternalLink size={13} /> {topic.notesPdfUrl!.includes('drive.google.com') ? 'Abrir en Google Drive' : 'Descargar Apuntes'}
                          </a>
                        ) : (
                          <span className="qfdos-badge badge-neutral" style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: '6px' }}>
                            Próximamente disponible
                          </span>
                        )}
                      </div>
                      )}

                      {/* 2. Diapositivas PDF */}
                      {(!soloEnlacesYCartas || hasSlides) && (
                      <div className={`qfdos-card card-navy resource-card ${hasSlides ? 'is-active' : 'is-inactive'}`}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: 32,
                                height: 32,
                                borderRadius: '8px',
                                background: hasSlides ? 'rgba(30, 58, 138, 0.12)' : 'var(--surface-alt)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <FileText size={17} color={hasSlides ? 'var(--navy-ink)' : 'var(--text-muted)'} />
                              </div>
                              <strong style={{ fontSize: '0.88rem', color: hasSlides ? 'var(--text-title)' : 'var(--text-muted)' }}>
                                {orden(2)}Diapositivas (PDF)
                              </strong>
                            </div>
                            {hasSlides && (
                              <span className="qfdos-badge badge-navy" style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                ✓ Disponible
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.78rem', color: hasSlides ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                            {topic.slidesPdfName || (topic.slideCount ? `Presentación oficial con esquemas SAR (${topic.slideCount} diapositivas).` : 'Presentación oficial de diapositivas.')}
                          </p>
                        </div>
                        {hasSlides ? (
                          <a 
                            href={topic.slidesPdfUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn btn-sm btn-primary" 
                            style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700 }}
                          >
                            <ExternalLink size={13} /> {topic.slidesPdfUrl!.includes('drive.google.com') ? 'Ver en Google Drive' : 'Ver Diapositivas'}
                          </a>
                        ) : (
                          <span className="qfdos-badge badge-neutral" style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: '6px' }}>
                            Próximamente disponible
                          </span>
                        )}
                      </div>
                      )}

                      {/* 3. Gemini Notebook */}
                      {(!soloEnlacesYCartas || hasNotebook) && (
                      <div className={`qfdos-card card-mint resource-card ${hasNotebook ? 'is-active' : 'is-inactive'}`}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: 32,
                                height: 32,
                                borderRadius: '8px',
                                background: hasNotebook ? 'rgba(45, 212, 191, 0.22)' : 'var(--surface-alt)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <Sparkles size={17} color={hasNotebook ? 'var(--teal-ink)' : 'var(--text-muted)'} />
                              </div>
                              <strong style={{ fontSize: '0.88rem', color: hasNotebook ? 'var(--text-title)' : 'var(--text-muted)' }}>
                                {orden(3)}Gemini NotebookLM
                              </strong>
                            </div>
                            {hasNotebook && (
                              <span className="qfdos-badge badge-mint" style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                ✨ IA Activa
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.78rem', color: hasNotebook ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                            Cuaderno interactivo de estudio para consultar dudas con IA.
                          </p>
                        </div>
                        {hasNotebook ? (
                          <a 
                            href={topic.geminiNotebookUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn btn-sm btn-secondary" 
                            style={{
                              width: '100%',
                              justifyContent: 'center',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)',
                              color: '#ffffff',
                              border: 'none',
                              boxShadow: '0 2px 8px rgba(13, 148, 136, 0.25)'
                            }}
                          >
                            <ExternalLink size={13} /> Abrir NotebookLM
                          </a>
                        ) : (
                          <span className="qfdos-badge badge-neutral" style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: '6px' }}>
                            Próximamente disponible
                          </span>
                        )}
                      </div>
                      )}

                      {/* 4. Podcast de audio y vídeo (Omitido en Presentación del Curso) */}
                      {topic.id !== 'tema-00' && (!soloEnlacesYCartas || hasPodcast) && (
                        <div className={`qfdos-card card-spotify resource-card ${hasPodcast ? 'is-active' : 'is-inactive'}`}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: hasPodcast ? 'rgba(29, 185, 84, 0.14)' : 'var(--surface-alt)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Radio size={17} color={hasPodcast ? '#1db954' : 'var(--text-muted)'} />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: hasPodcast ? 'var(--text-title)' : 'var(--text-muted)' }}>
                                  {orden(4)}Podcast de Audio y Vídeo
                                </strong>
                              </div>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                {hasAudioWeb && (
                                  <span className="qfdos-badge" style={{ background: '#2563eb', color: '#fff', fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                    🎙️ MP3 Web
                                  </span>
                                )}
                                {hasSpotify && (
                                  <span className="qfdos-badge" style={{ background: 'rgba(29,185,84,0.15)', color: '#1db954', fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                    🟢 Spotify
                                  </span>
                                )}
                              </div>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: hasPodcast ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                              {hasAudioWeb && hasSpotify ? 'Podcast de audio para escuchar en la web y vídeo podcast del episodio en Spotify.' : hasAudioWeb ? 'Podcast de audio oficial con análisis de farmacóforos y mecanismos.' : 'Episodio de audio/vídeo oficial con explicaciones del profesor.'}
                            </p>
                          </div>
                          {hasPodcast ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {hasAudio || (hasAudioWeb && !topic.audioPrivado) ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (hasAudio) handlePlayPodcast('audio');
                                    else if (onCargarAudioTema9 && !pendienteAudioTema9) {
                                      setPendienteAudioTema9(true);
                                      onCargarAudioTema9();
                                    }
                                  }}
                                  className="btn btn-sm" 
                                  style={{
                                    width: '100%',
                                    justifyContent: 'center',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    background: 'linear-gradient(135deg, #047857, #065f46)',
                                    color: '#ffffff',
                                    border: 'none',
                                    boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)'
                                  }}
                                >
                                  <Headphones size={13} /> Escuchar Podcast de Audio
                                </button>
                              ) : topic.audioPrivado ? (
                                <>
                                  {topic.audioPrivado.fase === 'cargando' ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled
                                        aria-busy="true"
                                        className="btn btn-sm"
                                        style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, background: 'var(--surface-alt)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                                      >
                                        <Headphones size={13} /> Cargando audio…{topic.audioPrivado.total > 0 ? ` (${topic.audioPrivado.hechos} de ${topic.audioPrivado.total})` : ''}
                                      </button>
                                      <div
                                        role="progressbar"
                                        aria-label="Descarga del podcast privado"
                                        aria-valuemin={0}
                                        aria-valuemax={topic.audioPrivado.total || 1}
                                        aria-valuenow={topic.audioPrivado.hechos}
                                        style={{ height: 6, borderRadius: 3, background: 'var(--surface-alt)', overflow: 'hidden' }}
                                      >
                                        <div style={{ height: '100%', width: topic.audioPrivado.total > 0 ? `${(100 * topic.audioPrivado.hechos) / topic.audioPrivado.total}%` : '8%', background: '#10b981', transition: 'width 0.3s ease' }} />
                                      </div>
                                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>El podcast privado se descarga por partes; puede tardar un poco.</span>
                                    </>
                                  ) : (
                                    <>
                                      <div role="alert" style={{ fontSize: '0.74rem', color: 'var(--bad-ink)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', padding: '6px 8px', lineHeight: 1.4 }}>
                                        ⚠ {topic.audioPrivado.mensaje || 'No se ha podido cargar el audio.'}
                                      </div>
                                      {onReintentarAudioPrivado && (
                                        <button type="button" onClick={onReintentarAudioPrivado} className="btn btn-sm btn-outline" style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}>
                                          Reintentar
                                        </button>
                                      )}
                                    </>
                                  )}
                                </>
                              ) : null}
                              {hasSpotify && (
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button 
                                    onClick={() => handlePlayPodcast('spotify')}
                                    className="btn btn-sm" 
                                    style={{
                                      flex: 1,
                                      justifyContent: 'center',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      background: '#1db954',
                                      color: '#ffffff',
                                      border: 'none',
                                      boxShadow: '0 2px 8px rgba(29, 185, 84, 0.25)'
                                    }}
                                  >
                                    <Play size={13} /> Vídeo Podcast
                                  </button>
                                  <a
                                    href={topic.spotifyPodcastUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-sm btn-outline"
                                    style={{ fontSize: '0.74rem', fontWeight: 700, color: '#1db954', borderColor: '#1db954', whiteSpace: 'nowrap' }}
                                    title="Abrir el episodio en Spotify (vídeo en HD)"
                                  >
                                    <ExternalLink size={13} /> Spotify
                                  </a>
                                </div>
                              )}
                            </div>
                          ) : topic.audioPrivado ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {topic.audioPrivado.fase === 'cargando' ? (
                                <>
                                  <button
                                    type="button"
                                    disabled
                                    aria-busy="true"
                                    className="btn btn-sm"
                                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, background: 'var(--surface-alt)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                                  >
                                    <Headphones size={13} /> Cargando audio…{topic.audioPrivado.total > 0 ? ` (${topic.audioPrivado.hechos} de ${topic.audioPrivado.total})` : ''}
                                  </button>
                                  <div
                                    role="progressbar"
                                    aria-label="Descarga del podcast privado"
                                    aria-valuemin={0}
                                    aria-valuemax={topic.audioPrivado.total || 1}
                                    aria-valuenow={topic.audioPrivado.hechos}
                                    style={{ height: 6, borderRadius: 3, background: 'var(--surface-alt)', overflow: 'hidden' }}
                                  >
                                    <div style={{ height: '100%', width: topic.audioPrivado.total > 0 ? `${(100 * topic.audioPrivado.hechos) / topic.audioPrivado.total}%` : '8%', background: '#10b981', transition: 'width 0.3s ease' }} />
                                  </div>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>El podcast privado se descarga por partes; puede tardar un poco.</span>
                                </>
                              ) : (
                                <>
                                  <div role="alert" style={{ fontSize: '0.74rem', color: 'var(--bad-ink)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', padding: '6px 8px', lineHeight: 1.4 }}>
                                    ⚠ {topic.audioPrivado.mensaje || 'No se ha podido cargar el audio.'}
                                  </div>
                                  {onReintentarAudioPrivado && (
                                    <button type="button" onClick={onReintentarAudioPrivado} className="btn btn-sm btn-outline" style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}>
                                      Reintentar
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          ) : (
                            <span className="qfdos-badge badge-neutral" style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: '6px' }}>
                              Próximamente disponible
                            </span>
                          )}
                        </div>
                      )}

                      </>}
                      {topic.id === 'tema-09' && libroTema9Disponible && (
                        <div className="qfdos-card card-teal resource-card is-active">
                          <div><h4 style={{display:'flex',alignItems:'center',gap:8,fontSize:'0.85rem',fontWeight:800,marginBottom:8}}><BookOpen size={16}/> Libro interactivo 3D</h4>
                          <p style={{fontSize:'0.78rem',color:'var(--text-main)',marginBottom:12,lineHeight:1.45}}>Capítulo de AINEs y coxibs con estructuras moleculares en 3D.</p></div>
                          <a href={recurso('libros/aines-3d.html')} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-teal" style={{width:'100%',justifyContent:'center',fontWeight:700}}><ExternalLink size={13}/> Abrir libro 3D</a>
                        </div>
                      )}

                      {topic.id==='tema-10' && <Tema10Materiales/>}
                      {topic.id==='tema-10' && onAbrirTestTema10 && <section className="qfdos-card card-amber resource-card is-active"><strong>Test de autoevaluación</strong><p>Cuatro modelos de 15 preguntas. {testTema10Evaluado?'El servidor corrige y registra la nota del examen.':'Práctica sin registro oficial.'}</p><button type="button" className="btn btn-sm btn-primary" onClick={onAbrirTestTema10}>Abrir test del Tema 10</button></section>}
                      {topic.id==='tema-10' && !onAbrirTestTema10 && onReintentarTestTema10 && <button type="button" className="btn btn-sm btn-outline" onClick={onReintentarTestTema10}>Comprobar disponibilidad del test</button>}
                      {topic.id === 'tema-09' && !onAbrirTestTema9 && estadoPermisoTestT9 && (
                        <section className="qfdos-card card-amber resource-card" role="status">
                          <strong>5. Test de Autoevaluación</strong>
                          <p>{estadoPermisoTestT9==='consultando' ? 'Comprobando si el test está disponible…' : 'No se pudo comprobar el acceso al test.'}</p>
                          {estadoPermisoTestT9==='temporal' && <button type="button" className="btn btn-sm btn-outline" onClick={onReintentarPermisoTestT9}>Reintentar cargar el test</button>}
                        </section>
                      )}
                      {topic.id === 'tema-09' && onAbrirTestTema9 && (
                        <section className="qfdos-card card-amber resource-card is-active">
                          <div>
                            <strong style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.88rem', color:'var(--text-title)' }}><HelpCircle size={17}/> 5. Test de Autoevaluación</strong>
                            <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginBottom:12, lineHeight:1.45 }}>Cuatro modelos de 15 preguntas. {testTema9Evaluado === false ? 'Práctica con corrección, sin registrar nota.' : 'El servidor corrige y registra tu nota en la hoja del curso.'}</p>
                          </div>
                          <button type="button" onClick={onAbrirTestTema9} className="btn btn-sm btn-primary" style={{ width:'100%', justifyContent:'center', fontWeight:700 }}>Realizar el Examen (15 Preguntas)</button>
                        </section>
                      )}

                      {topic.id === 'tema-09' && !onAbrirFlashcardsDocenteTema9 && estadoPermisoFichasT9 && (
                        <section className="qfdos-card card-teal resource-card" role="status">
                          <strong>6. Flashcards</strong>
                          <p>{estadoPermisoFichasT9==='consultando' ? 'Comprobando si las flashcards están disponibles…' : 'No se pudo comprobar el acceso a las flashcards.'}</p>
                          {estadoPermisoFichasT9==='temporal' && <button type="button" className="btn btn-sm btn-outline" onClick={onReintentarPermisoFichasT9}>Reintentar cargar las flashcards</button>}
                        </section>
                      )}
                      {topic.id === 'tema-09' && onAbrirFlashcardsDocenteTema9 && (
                        <section className="qfdos-card card-teal resource-card is-active">
                          <div>
                            <strong style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: 'var(--text-title)' }}><Layers size={17} /> 6. Flashcards</strong>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.45 }}>22 fichas de repaso, sin registrar el progreso.</p>
                          </div>
                          <button type="button" className="btn btn-sm btn-teal" onClick={onAbrirFlashcardsDocenteTema9} style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}>Practicar Flashcards</button>
                        </section>
                      )}

                      {/* 5. Examen Oficial del Tema (Modelo A en modo examen + Google Sheets) */}
                      {topic.id !== 'tema-00' && testHabilitado(topic, isProfesor) && (
                        <div className="qfdos-card card-amber resource-card is-active">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'rgba(245, 158, 11, 0.14)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <HelpCircle size={17} color="var(--accent-amber)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>5. Test de Autoevaluación</strong>
                              </div>
                              {isProfesor && (
                                <span className="qfdos-badge badge-amber" style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                  Modo Docente
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                              {isProfesor
                                ? (topic.vistaPrivada
                                  ? 'Tres modelos de 15 preguntas del banco privado, solo visibles en esta sesión de docente. No se registra ninguna calificación.'
                                  : topic.id === 'tema-08'
                                  ? 'Cuatro modelos de 15 preguntas del banco privado del Tema 8, solo visibles en esta sesión de docente. No se registra ninguna calificación.'
                                  : `${topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' ? 15 : topic.testQuestions?.length ?? 0} preguntas oficiales (${topic.id === 'tema-02' || topic.id === 'tema-03' ? 'tres modelos disponibles' : 'cuatro modelos disponibles'}). Calificaciones volcadas en Google Sheets.`)
                                : topic.id === 'tema-08'
                                ? 'Cuatro modelos de 15 preguntas (solo docente).'
                                : `${topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' ? 15 : topic.testQuestions?.length ?? 0} preguntas oficiales calibradas (${topic.id === 'tema-02' || topic.id === 'tema-03' ? '3 modelos disponibles' : 'modelos disponibles'}). Respondes sin ver la corrección y entregas cuando quieras; tu nota se registra en Google Sheets.`
                              }
                            </p>
                          </div>
                          <button 
                            onClick={() => onOpenQuiz(topic)}
                            className="btn btn-sm btn-primary" 
                            style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700 }}
                          >
                            <HelpCircle size={13} /> {isProfesor ? 'Portal Docente / Realizar Test' : (topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03') ? 'Realizar el Examen (Modelos Calibrados)' : 'Realizar el Examen (15 Preguntas)'}
                          </button>
                        </div>
                      )}

                      {/* 6. Flashcards Interactivas */}
                      {topic.id !== 'tema-00' && flashcardsHabilitadas(topic, isProfesor) && (
                        <div className="qfdos-card card-teal resource-card is-active">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'rgba(13, 148, 136, 0.14)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Award size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>6. Flashcards Interactivas</strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>
                                Memoria SAR
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.45 }}>
                              {topic.flashcards?.length ?? 0} tarjetas de memorización con estructuras 2D.
                            </p>
                          </div>
                          <button 
                            onClick={() => onOpenFlashcards(topic)}
                            className="btn btn-sm btn-secondary" 
                            style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700 }}
                          >
                            <Award size={13} /> Repasar Flashcards
                          </button>
                        </div>
                      )}

                    </div>
                  );
                })()}
              </div>
              </div>

              {/* ATTACHMENTS & MODULE MATERIALS */}
              {(() => {
                // Temas 1 y 2: el visor 3D, la base de datos de estructuras (y, en el
                // tema 1, el taller de retrosíntesis) viven aquí. Los adjuntos que son
                // el mismo recurso (GLB/enlace 3D, XLSX, CSV) se omiten para no
                // mostrarlos dos veces.
                const interactivos = topic.id === 'tema-01' ? 4 : topic.id === 'tema-02' ? 3 : (topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-06' || topic.id === 'tema-07') ? 1 : 0;
                const yaIncluidos = topic.id === 'tema-01'
                  ? ['nicotinic_acetylcholine_receptor.glb', 'estructuras/estructuras_qfdos.xlsx', 'estructuras/propiedades_qfdos.csv']
                  : topic.id === 'tema-02'
                  ? ['rcsb.org/3d-view/8J8L/1', 'estructuras/tema2/estructuras_qfdos.xlsx', 'estructuras/tema2/propiedades_qfdos.csv']
                  : [];
                const adjuntos = (topic.attachments ?? []).filter(
                  att => !yaIncluidos.some(u => att.url.endsWith(u)) && (!att.soloDocente || isProfesor)
                );
                if (adjuntos.length + interactivos === 0) return null;
                return (
                <div className="qfdos-card card-teal" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-title)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={17} color="var(--teal-ink)" /> Materiales y Documentos Complementarios ({adjuntos.length + interactivos})
                    </h4>
                    <span className="qfdos-badge badge-teal" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                      Descargas Oficiales
                    </span>
                  </div>

                  {interactivos > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '12px', marginBottom: adjuntos.length > 0 ? '12px' : 0 }}>
                      {/* Taller de Retrosíntesis & Desconexiones (Card Destacada para Tema 01) */}
                      {topic.id === 'tema-01' && (
                        <div 
                          className="qfdos-card card-teal resource-card is-active"
                          style={{
                            border: '2px solid var(--teal)',
                            boxShadow: '0 6px 20px -3px rgba(13, 148, 136, 0.28)',
                            background: 'linear-gradient(135deg, rgba(13, 148, 136, 0.1) 0%, rgba(30, 58, 138, 0.08) 100%)',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                        >
                          <div style={{ position: 'absolute', top: 0, right: 0, background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)', color: '#ffffff', fontSize: '0.6rem', fontWeight: 800, padding: '3px 10px', borderBottomLeftRadius: '8px', letterSpacing: '0.5px' }}>
                            ✨ DESTACADO
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', marginTop: '4px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'rgba(13, 148, 136, 0.22)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <GitBranch size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                  Taller de Retrosíntesis
                                </strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                Slides 28-35
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.45 }}>
                              4 casos prácticos guiados de desconexión (⇒) y 8 diapositivas vectoriales RDKit con visor a pantalla completa.
                            </p>
                          </div>
                          <button 
                            onClick={() => setActiveTab('retrosintesis')}
                            className="btn btn-sm btn-primary" 
                            style={{ 
                              width: '100%', 
                              justifyContent: 'center', 
                              fontSize: '0.8rem', 
                              fontWeight: 800,
                              background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)',
                              border: 'none',
                              boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)'
                            }}
                          >
                            <GitBranch size={14} /> Abrir Taller de Retrosíntesis <ArrowRight size={13} />
                          </button>
                        </div>
                      )}

                      {/* Modelo 3D: Receptor Nicotínico de Acetilcolina (nAChR) */}
                      {topic.id === 'tema-01' && (
                        <div 
                          className="qfdos-card card-teal resource-card is-active"
                          style={{
                            border: '1.5px solid var(--teal)',
                            boxShadow: '0 4px 16px rgba(13,148,136,0.18)',
                            position: 'relative'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'linear-gradient(135deg, rgba(13,148,136,0.25) 0%, rgba(30,58,138,0.3) 100%)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Box size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                  Estructura 3D: Receptor Nicotínico (nAChR)
                                </strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                3D GLB · 7.0 MB
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '8px', lineHeight: 1.45 }}>
                              Canal iónico pentamérico interactivo. Rotación orbital 360°, zoom y detalle de sitios de unión de acetilcolina y bloqueantes.
                            </p>
                            <p style={{ fontSize: '0.69rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.35 }}>
                              <a href="https://skfb.ly/6zvJE" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal-ink)', textDecoration: 'underline' }}>"Nicotinic Acetylcholine Receptor"</a> by <strong style={{ color: 'var(--text-title)' }}>British Pharmacological Society</strong> (licencia <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal-ink)', textDecoration: 'underline' }}>CC BY 4.0</a>).
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                            <button 
                              onClick={() => setIs3DViewerOpen(true)}
                              className="btn btn-sm btn-primary" 
                              style={{ 
                                flex: 1.2, 
                                justifyContent: 'center', 
                                fontSize: '0.78rem', 
                                fontWeight: 800,
                                background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)',
                                border: 'none',
                                boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)',
                                padding: '7px 8px'
                              }}
                            >
                              <Box size={13} /> Explorar en 3D
                            </button>
                            <a
                              href={`${import.meta.env.BASE_URL}models/nicotinic_acetylcholine_receptor.glb`}
                              download="receptor_nicotinico_nachr.glb"
                              className="btn btn-sm btn-outline"
                              style={{ 
                                flex: 0.8,
                                justifyContent: 'center', 
                                fontSize: '0.74rem',
                                padding: '7px 8px',
                                textDecoration: 'none'
                              }}
                              title="Descargar archivo GLB nativo (7 MB)"
                            >
                              <Download size={12} /> .GLB
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Base de Datos Oficial de Estructuras QFDOS */}
                      {topic.id === 'tema-01' && (
                        <div 
                          className="qfdos-card card-teal resource-card is-active"
                          style={{
                            border: '1.5px solid var(--border-color)',
                            position: 'relative'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'rgba(13, 148, 136, 0.16)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Database size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                  Base de Datos de Estructuras QFDOS
                                </strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                40 Fármacos · RDKit
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.45 }}>
                              Fichero maestro con 40 estructuras del curso (Bloques 1-8). Incluye imágenes 2D, descriptores fisicoquímicos, Lipinski, estereocentros CIP y notas docentes.
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                            <a
                              href={`${import.meta.env.BASE_URL}estructuras/estructuras_qfdos.xlsx`}
                              download="estructuras_qfdos.xlsx"
                              className="btn btn-sm btn-primary"
                              style={{
                                flex: 1.2,
                                justifyContent: 'center',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                textDecoration: 'none'
                              }}
                              title="Descargar Excel con hojas de propiedades y estructuras integradas (722 KB)"
                            >
                              <Download size={12} /> Descargar .XLSX
                            </a>
                            <a
                              href={`${import.meta.env.BASE_URL}estructuras/propiedades_qfdos.csv`}
                              download="propiedades_qfdos.csv"
                              className="btn btn-sm btn-outline"
                              style={{
                                flex: 0.8,
                                justifyContent: 'center',
                                fontSize: '0.74rem',
                                padding: '7px 8px',
                                textDecoration: 'none'
                              }}
                              title="Descargar tabla de descriptores CSV (42 KB)"
                            >
                              <Download size={12} /> .CSV
                            </a>
                          </div>
                        </div>
                      )}


                      {/* Modelo 3D Tema 02: Complejo LAT1 (SLC7A5) con L-DOPA (PDB 8J8L) */}
                      {topic.id === 'tema-02' && (
                        <div 
                          className="qfdos-card card-teal resource-card is-active"
                          style={{
                            border: '1.5px solid var(--teal)',
                            boxShadow: '0 4px 16px rgba(13,148,136,0.18)',
                            position: 'relative'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'linear-gradient(135deg, rgba(13,148,136,0.25) 0%, rgba(30,58,138,0.3) 100%)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Atom size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                  Estructura 3D Crio-EM: Complejo LAT1 - L-DOPA (PDB 8J8L)
                                </strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                Cryo-EM · 3.56 Å
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '8px', lineHeight: 1.45 }}>
                              Estructura tridimensional del transportador humano LAT1 (SLC7A5) en complejo con 4F2hc (SLC3A2) y L-DOPA ocluida. Demuestra el reconocimiento molecular del esqueleto de alfa-aminoácido para el transporte activo a través de la BHE (Pregunta oficial FIR 2025 · P15).
                            </p>
                            <p style={{ fontSize: '0.69rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.35 }}>
                              RCSB PDB ID: <strong style={{ color: 'var(--text-title)' }}>8J8L</strong> · Yang et al. (2025) <em>J. Biol. Chem.</em>
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                            <a
                              href="https://www.rcsb.org/3d-view/8J8L/1"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-primary" 
                              style={{ 
                                flex: 1.2, 
                                justifyContent: 'center', 
                                fontSize: '0.78rem', 
                                fontWeight: 800,
                                background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)',
                                border: 'none',
                                boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)',
                                padding: '7px 8px',
                                textDecoration: 'none',
                                color: '#ffffff'
                              }}
                            >
                              <Atom size={13} /> Ver en 3D interactivo (RCSB) <ExternalLink size={12} style={{ marginLeft: 4 }} />
                            </a>
                            <a
                              href="https://www.rcsb.org/structure/8J8L"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline"
                              style={{ 
                                flex: 0.8,
                                justifyContent: 'center', 
                                fontSize: '0.74rem', 
                                padding: '7px 8px',
                                textDecoration: 'none'
                              }}
                              title="Ver ficha completa en RCSB PDB"
                            >
                              <Database size={12} /> Ficha RCSB
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Base de Datos Oficial de Estructuras QFDOS Tema 2 */}
                      {topic.id === 'tema-02' && (
                        <div 
                          className="qfdos-card card-teal resource-card is-active"
                          style={{
                            border: '1.5px solid var(--border-color)',
                            position: 'relative'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '8px',
                                  background: 'rgba(13, 148, 136, 0.16)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  <Database size={17} color="var(--teal-ink)" />
                                </div>
                                <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                  Base de Datos de Estructuras QFDOS (Tema 2)
                                </strong>
                              </div>
                              <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                49 Fármacos · RDKit
                              </span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.45 }}>
                              Colección molecular completa del Sistema Adrenérgico (QFDOS-046 a QFDOS-094, Bloques 1-6). Incluye libro Excel con depicciones 2D, descriptores físico-químicos (Lipinski, TPSA, logP Crippen, estereocentros CIP) y tabla CSV exportable.
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                            <a
                              href={`${import.meta.env.BASE_URL}estructuras/tema2/estructuras_qfdos.xlsx`}
                              download="estructuras_qfdos_tema2.xlsx"
                              className="btn btn-sm btn-primary"
                              style={{
                                flex: 1.2,
                                justifyContent: 'center',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                textDecoration: 'none'
                              }}
                              title="Descargar Excel con hojas de propiedades y estructuras del Tema 2 integradas (841 KB)"
                            >
                              <Download size={12} /> Descargar .XLSX
                            </a>
                            <a
                              href={`${import.meta.env.BASE_URL}estructuras/tema2/propiedades_qfdos.csv`}
                              download="propiedades_qfdos_tema2.csv"
                              className="btn btn-sm btn-outline"
                              style={{
                                flex: 0.8,
                                justifyContent: 'center',
                                fontSize: '0.74rem',
                                padding: '7px 8px',
                                textDecoration: 'none'
                              }}
                              title="Descargar tabla de descriptores CSV del Tema 2 (40 KB)"
                            >
                              <Download size={12} /> .CSV
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Libro Interactivo 3D Temas 01 al 08 */}
                      {(topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-06' || topic.id === 'tema-07' || topic.id === 'tema-08') && (() => {
                        const archivo =
                          topic.id === 'tema-01'
                            ? 'acetilcolina-3d.html'
                            : topic.id === 'tema-02'
                              ? 'noradrenalina-3d.html'
                              : topic.id === 'tema-03'
                                ? 'dopamina-3d.html'
                                : topic.id === 'tema-04'
                                  ? 'serotonina-3d.html'
                                  : topic.id === 'tema-05'
                                    ? 'gaba-3d.html'
                                    : topic.id === 'tema-08'
                                      ? 'angiotensina-3d.html'
                                      : topic.id === 'tema-06'
                                      ? 'opioides-3d.html'
                                      : 'histamina-3d.html';
                        const tituloLibro =
                          topic.id === 'tema-01'
                            ? 'Libro Interactivo 3D · Acetilcolina'
                            : topic.id === 'tema-02'
                              ? 'Libro Interactivo 3D · Noradrenalina'
                              : topic.id === 'tema-03'
                                ? 'Libro Interactivo 3D · Dopamina'
                                : topic.id === 'tema-04'
                                  ? 'Libro Interactivo 3D · Serotonina'
                                  : topic.id === 'tema-05'
                                    ? 'Libro Interactivo 3D · GABA'
                                    : topic.id === 'tema-08'
                                      ? 'Libro Interactivo 3D · Tema 8'
                                      : topic.id === 'tema-06'
                                      ? 'Libro Interactivo 3D · Opioides'
                                      : 'Libro Interactivo 3D · Histamina';
                        const numPreguntas = topic.id === 'tema-01' ? 40 : topic.id === 'tema-02' ? 38 : topic.id === 'tema-08' ? 28 : 45;
                        const numLecciones = topic.id === 'tema-08' ? 7 : 8;
                        const hrefLibro = recurso(`libros/${archivo}`);
                        return (
                          <div
                            className="qfdos-card card-teal resource-card is-active"
                            style={{
                              border: '2px solid var(--teal)',
                              boxShadow: '0 6px 20px -3px rgba(13, 148, 136, 0.28)',
                              background: 'linear-gradient(135deg, rgba(13, 148, 136, 0.08) 0%, rgba(30, 58, 138, 0.06) 100%)',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                          >
                            <div style={{ position: 'absolute', top: 0, right: 0, background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)', color: '#ffffff', fontSize: '0.6rem', fontWeight: 800, padding: '3px 10px', borderBottomLeftRadius: '8px', letterSpacing: '0.5px' }}>
                              ✨ LIBRO 3D · AR
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', marginTop: '4px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <div style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, rgba(13,148,136,0.22) 0%, rgba(30,58,138,0.24) 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                  }}>
                                    <Box size={17} color="var(--teal-ink)" />
                                  </div>
                                  <strong style={{ fontSize: '0.88rem', color: 'var(--text-title)' }}>
                                    {tituloLibro}
                                  </strong>
                                </div>
                                <span className="qfdos-badge badge-teal" style={{ fontSize: '0.66rem', fontWeight: 800, padding: '2px 8px' }}>
                                  {numLecciones} Lecciones · {numPreguntas}P
                                </span>
                              </div>
                              <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.45 }}>
                                Tenéis aquí las 8 lecciones del tema con las estructuras en 2D limpias, los modelos 3Dmol.js interactivos (con vista 2D+3D, Pop-Out espacial, cámara opcional y 3D estéreo), los complejos cristalográficos PDB y las {numPreguntas} preguntas oficiales de los Modelos 1 a 3.
                              </p>
                            </div>
                            <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                              <a
                                href={hrefLibro}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-primary"
                                style={{
                                  flex: 1.35,
                                  justifyContent: 'center',
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-ink) 100%)',
                                  border: 'none',
                                  boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)',
                                  padding: '7px 8px',
                                  textDecoration: 'none',
                                  color: '#ffffff'
                                }}
                              >
                                <BookOpen size={13} /> Abrir Libro Interactivo 3D <ExternalLink size={12} style={{ marginLeft: 4 }} />
                              </a>
                              {isProfesor && (
                              <a
                                href={hrefLibro}
                                download={archivo}
                                className="btn btn-sm btn-outline"
                                style={{
                                  flex: 0.65,
                                  justifyContent: 'center',
                                  fontSize: '0.74rem',
                                  padding: '7px 8px',
                                  textDecoration: 'none'
                                }}
                                title="Descargar capítulo HTML autocontenido para estudio sin conexión"
                              >
                                <Download size={12} /> HTML
                              </a>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {adjuntos.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '12px' }}>
                    {adjuntos.map(att => {
                      const isPdf = att.type === 'pdf' || att.url.toLowerCase().endsWith('.pdf');
                      const isAudio = att.type === 'audio' || att.url.toLowerCase().endsWith('.mp3') || att.url.toLowerCase().endsWith('.wav');
                      const isModel = att.type === 'model3d' || att.url.toLowerCase().endsWith('.glb');
                      const isImage = att.url.toLowerCase().endsWith('.png') || att.url.toLowerCase().endsWith('.jpg') || att.url.toLowerCase().endsWith('.jpeg') || att.url.toLowerCase().endsWith('.webp');

                      const resolvedUrl = att.url.startsWith('http') || att.url.startsWith('data:')
                        ? att.url
                        : `${import.meta.env.BASE_URL}${att.url.replace(/^\//, '')}`;

                      return (
                        <div
                          key={att.id}
                          className="qfdos-card"
                          style={{
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            background: 'var(--surface-raised)',
                            border: '1px solid var(--border-color)',
                            gap: '10px'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: '8px',
                                  background: isPdf ? 'rgba(30, 58, 138, 0.12)' : isAudio ? 'rgba(37, 99, 235, 0.12)' : isModel ? 'rgba(13, 148, 136, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  {isPdf ? (
                                    <FileText size={18} color="var(--navy-ink)" />
                                  ) : isAudio ? (
                                    <Radio size={18} color="#2563eb" />
                                  ) : isModel ? (
                                    <Box size={18} color="var(--teal)" />
                                  ) : (
                                    <FileText size={18} color="var(--teal-ink)" />
                                  )}
                                </div>
                                <div>
                                  <span className={`qfdos-badge ${isPdf ? 'badge-navy' : isAudio ? 'badge-teal' : 'badge-mint'}`} style={{ fontSize: '0.62rem', fontWeight: 800 }}>
                                    {isPdf ? 'DOCUMENTO PDF' : isAudio ? 'AUDIO MP3' : isModel ? 'MODELO 3D' : isImage ? 'INFOGRAFÍA HD' : 'DATOS / RECURSO'}
                                  </span>
                                  {att.size && (
                                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: '6px' }}>
                                      {att.size}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {att.date && (
                                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                  {att.date}
                                </span>
                              )}
                            </div>

                            <h5 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-title)', lineHeight: 1.4, margin: '4px 0 6px' }}>
                              {att.title}
                            </h5>
                            {att.credito && (
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px', marginBottom: '4px' }}>
                                {att.creditoUrl ? (
                                  <a
                                    href={att.creditoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: 'var(--teal-ink)', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
                                    title="Ver fuente original"
                                  >
                                    <span>{att.credito}</span>
                                    <ExternalLink size={11} />
                                  </a>
                                ) : (
                                  <span>{att.credito}</span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                            <a
                              href={resolvedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-primary"
                              style={{
                                flex: 1,
                                justifyContent: 'center',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                textDecoration: 'none'
                              }}
                            >
                              <ExternalLink size={12} /> {isPdf ? 'Abrir PDF' : isImage ? 'Ver Imagen HD' : isAudio ? 'Escuchar Audio' : 'Ver Recurso'}
                            </a>
                            <a
                              href={resolvedUrl}
                              download
                              className="btn btn-sm btn-outline"
                              style={{
                                flexShrink: 0,
                                fontSize: '0.74rem',
                                padding: '6px 10px',
                                textDecoration: 'none'
                              }}
                              title="Descargar archivo en tu dispositivo"
                            >
                              <Download size={13} />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  )}
                </div>
                );
              })()}

              {/* Key Concepts List */}
              <div className="qfdos-card" style={{ padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: '10px' }}>
                  Conceptos Clave de la Unidad:
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '8px' }}>
                  {topic.keyConcepts?.map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem' }}>
                      <CheckCircle2 size={15} color="var(--teal-ink)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span style={{ color: 'var(--text-main)' }}>{c}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Fármacos Prototipo & SAR */}
          {activeTab === 'drugs' && pestanaVisible && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Barra de Búsqueda y Filtro de Fármacos dentro del Tema */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '10px 14px',
                  background: 'var(--surface-raised)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)'
                }}
              >
                <div style={{ position: 'relative', width: '100%', maxWidth: '440px', display: 'flex', alignItems: 'center' }}>
                  <Search
                    size={15}
                    color="var(--text-muted)"
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Buscar fármaco por nombre, mecanismo, SMILES, PDB..."
                    value={drugSearchTerm}
                    onChange={e => setDrugSearchTerm(e.target.value)}
                    className="form-input"
                    style={{
                      width: '100%',
                      height: '38px',
                      paddingLeft: '36px',
                      paddingRight: drugSearchTerm ? '32px' : '12px',
                      fontSize: '0.84rem',
                      background: 'var(--surface)',
                      borderRadius: 'var(--radius-md)'
                    }}
                  />
                  {drugSearchTerm && (
                    <button
                      onClick={() => setDrugSearchTerm('')}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Limpiar búsqueda"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    className={`qfdos-badge ${drugSearchTerm.trim() ? 'badge-teal' : 'badge-neutral'}`}
                    style={{ fontSize: '0.74rem', fontWeight: 600, padding: '5px 12px', borderRadius: 'var(--radius-sm)' }}
                  >
                    {drugSearchTerm.trim()
                      ? `Mostrando ${filteredDrugs.length} de ${topic.drugs?.length || 0} fármacos`
                      : `${topic.drugs?.length || 0} fármacos registrados`}
                  </span>
                  {drugSearchTerm.trim() && (
                    <button
                      onClick={() => setDrugSearchTerm('')}
                      className="btn btn-sm btn-outline"
                      style={{ fontSize: '0.72rem', padding: '3px 8px', height: '26px' }}
                    >
                      Restablecer
                    </button>
                  )}
                </div>
              </div>

              {/* Grid de Fármacos Filtrados */}
              {filteredDrugs.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '1.25rem' }}>
                  {filteredDrugs.map((drug, i) => (
                    <div key={drug.name + '-' + i} className="qfdos-card card-teal" style={{ padding: '1.25rem', overflow: 'hidden', boxSizing: 'border-box' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)', margin: 0 }}>
                            {drug.name}
                          </h4>
                          <span style={{ fontSize: '0.78rem', color: 'var(--teal-ink)', fontWeight: 600 }}>
                            {drug.role}
                          </span>
                        </div>
                        {drug.pdbId && (
                          <span className="qfdos-badge badge-mint" style={{ fontSize: '0.68rem' }}>
                            PDB: {drug.pdbId}
                          </span>
                        )}
                      </div>

                      {/* 2D Molecular Drawer */}
                      <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
                        <Chem2DDrawer smiles={drug.smiles} name={drug.name} width={260} height={130} />
                      </div>

                      {/* SMILES code with 1-click copy */}
                      <div style={{
                        background: 'var(--surface-alt)',
                        padding: '6px 10px',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '8px',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <div style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.70rem',
                          color: 'var(--navy-ink)',
                          wordBreak: 'break-all',
                          lineHeight: 1.3
                        }}>
                          <span style={{ fontWeight: 700, color: 'var(--text-muted)', marginRight: '4px' }}>SMILES:</span>
                          {drug.smiles}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopySmiles(drug.smiles, drug.name)}
                          className="btn btn-sm"
                          style={{
                            flexShrink: 0,
                            padding: '3px 7px',
                            fontSize: '0.68rem',
                            height: 'auto',
                            background: copiedSmiles === drug.name ? 'rgba(16, 185, 129, 0.15)' : 'var(--surface-card)',
                            color: copiedSmiles === drug.name ? 'var(--ok-ink)' : 'var(--text-body)',
                            border: '1px solid ' + (copiedSmiles === drug.name ? '#10b981' : 'var(--border-color)'),
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Copiar código SMILES al portapapeles"
                        >
                          {copiedSmiles === drug.name ? (
                            <>
                              <Check size={11} />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Herramientas de Estructura: Descargar PNG & Visualizar en 3D */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '6px',
                        marginBottom: '10px',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <button
                          type="button"
                          onClick={() => handleDownloadPng(drug)}
                          className="btn btn-sm"
                          style={{
                            background: 'rgba(13, 148, 136, 0.08)',
                            color: 'var(--teal-ink)',
                            border: '1px solid rgba(13, 148, 136, 0.25)',
                            fontSize: '0.72rem',
                            padding: '5px 6px',
                            justifyContent: 'center',
                            gap: '4px',
                            minWidth: 0,
                            width: '100%',
                            boxSizing: 'border-box'
                          }}
                          title={`Descargar estructura 2D de ${drug.name} en imagen PNG`}
                        >
                          <Download size={12} style={{ flexShrink: 0 }} />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Descargar PNG</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpen3D(drug)}
                          className="btn btn-sm"
                          style={{
                            background: 'rgba(99, 102, 241, 0.08)',
                            color: '#4f46e5',
                            border: '1px solid rgba(99, 102, 241, 0.25)',
                            fontSize: '0.72rem',
                            padding: '5px 6px',
                            justifyContent: 'center',
                            gap: '4px',
                            minWidth: 0,
                            width: '100%',
                            boxSizing: 'border-box'
                          }}
                          title={`Abrir visor 3D interactivo de ${drug.name} en MolView`}
                        >
                          <Box size={12} style={{ flexShrink: 0 }} />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Ver en 3D</span>
                          <ExternalLink size={10} style={{ opacity: 0.6, flexShrink: 0 }} />
                        </button>
                      </div>

                      {/* Molecular Properties (Lipinski / Veber) */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', fontSize: '0.74rem', marginBottom: '10px' }}>
                        <div style={{ background: 'var(--surface-alt)', padding: '4px 6px', borderRadius: '4px', textAlign: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', display: 'block' }}>PM (Da)</span>
                          <strong>{drug.mw || 'N/A'}</strong>
                        </div>
                        <div style={{ background: 'var(--surface-alt)', padding: '4px 6px', borderRadius: '4px', textAlign: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', display: 'block' }}>LogP</span>
                          <strong>{drug.logP || 'N/A'}</strong>
                        </div>
                        <div style={{ background: 'var(--surface-alt)', padding: '4px 6px', borderRadius: '4px', textAlign: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', display: 'block' }}>TPSA (Å²)</span>
                          <strong>{drug.tpsa || 'N/A'}</strong>
                        </div>
                      </div>

                      {/* External DB Links: PubChem, DrugBank, PDB & ADMET */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-color)', paddingTop: '8px', width: '100%', boxSizing: 'border-box' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: drug.pdbId ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))', gap: '6px', width: '100%', boxSizing: 'border-box' }}>
                          <button
                            onClick={() => window.open(`https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(drug.name)}`, '_blank', 'noopener,noreferrer')}
                            className="btn btn-sm"
                            style={{
                              background: 'rgba(30, 58, 138, 0.08)',
                              color: 'var(--navy-ink)',
                              border: '1px solid rgba(30, 58, 138, 0.2)',
                              fontSize: '0.74rem',
                              padding: '4px 6px',
                              justifyContent: 'center',
                              gap: '4px',
                              minWidth: 0,
                              width: '100%',
                              boxSizing: 'border-box'
                            }}
                            title={`Buscar ${drug.name} en PubChem`}
                          >
                            <Globe size={12} style={{ flexShrink: 0 }} />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>PubChem</span>
                            <ExternalLink size={10} style={{ opacity: 0.7, flexShrink: 0 }} />
                          </button>

                          <button
                            onClick={() => window.open(`https://go.drugbank.com/unearth/q?searcher=drugs&query=${encodeURIComponent(drug.name)}`, '_blank', 'noopener,noreferrer')}
                            className="btn btn-sm"
                            style={{
                              background: 'rgba(13, 148, 136, 0.08)',
                              color: 'var(--teal-ink)',
                              border: '1px solid rgba(13, 148, 136, 0.2)',
                              fontSize: '0.74rem',
                              padding: '4px 6px',
                              justifyContent: 'center',
                              gap: '4px',
                              minWidth: 0,
                              width: '100%',
                              boxSizing: 'border-box'
                            }}
                            title={`Buscar ${drug.name} en DrugBank`}
                          >
                            <Database size={12} style={{ flexShrink: 0 }} />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>DrugBank</span>
                            <ExternalLink size={10} style={{ opacity: 0.7, flexShrink: 0 }} />
                          </button>

                          {drug.pdbId && (
                            <button
                              onClick={() => window.open(`https://www.rcsb.org/3d-view/${drug.pdbId}`, '_blank', 'noopener,noreferrer')}
                              className="btn btn-sm"
                              style={{
                                background: 'rgba(16, 185, 129, 0.08)',
                                color: 'var(--ok-ink)',
                                border: '1px solid rgba(16, 185, 129, 0.2)',
                                fontSize: '0.74rem',
                                padding: '4px 6px',
                                justifyContent: 'center',
                                gap: '4px',
                                minWidth: 0,
                                width: '100%',
                                boxSizing: 'border-box'
                              }}
                              title={`Ver complejo macromolecular ${drug.pdbId} en 3D (RCSB PDB)`}
                            >
                              <Atom size={12} style={{ flexShrink: 0 }} />
                              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>PDB 3D</span>
                              <ExternalLink size={10} style={{ opacity: 0.7, flexShrink: 0 }} />
                            </button>
                          )}
                        </div>

                        {onOpenAdmet && (
                          <button
                            onClick={() => {
                              onClose();
                              onOpenAdmet(drug);
                            }}
                            className="btn btn-sm btn-outline"
                            style={{ width: '100%', fontSize: '0.74rem', padding: '4px 6px', justifyContent: 'center', gap: '5px' }}
                            title={`Evaluar propiedades ADMET y Lipinski de ${drug.name}`}
                          >
                            <Activity size={12} />
                            <span>Evaluar en ADMET & Lipinski</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="qfdos-card"
                  style={{
                    padding: '3rem 2rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    background: 'var(--surface-raised)'
                  }}
                >
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'var(--surface-alt)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)'
                  }}>
                    <Search size={22} />
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-title)', margin: 0 }}>
                    No se encontraron fármacos
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, maxWidth: '42ch', lineHeight: 1.5 }}>
                    No hay ningún principio activo en este tema que coincida con «<strong style={{ color: 'var(--text-main)' }}>{drugSearchTerm}</strong>».
                  </p>
                  <button
                    onClick={() => setDrugSearchTerm('')}
                    className="btn btn-sm btn-secondary"
                    style={{ marginTop: '4px', fontWeight: 700 }}
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: Taller de Retrosíntesis & Desconexiones */}
          {activeTab === 'retrosintesis' && pestanaVisible && (
            <RetrosintesisWorkshop isProfesor={isProfesor} />
          )}

          {/* TAB 5: Cartas Coleccionables (Temas 1, 2 y 3) */}
          {activeTab === 'cartas' && numeroTemaCartas(topic.id) && (
            <div style={{ padding: '0.25rem 0' }}>
              <CartasDeckView
                onOpenAdmet={(drug) => {
                  onClose();
                  onOpenAdmet?.(drug);
                }}
                showDocenteBanner={true}
                tema={numeroTemaCartas(topic.id) ?? 1}
              />
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="modal-footer ficha-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.75rem' }}>
          <div className="ficha-footer-acciones" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {topic.id !== 'tema-00' && (
              <>
                {isProfesor && testHabilitado(topic, isProfesor) && (
                  <button onClick={() => onOpenQuiz(topic)} className="btn btn-sm btn-primary">
                    <HelpCircle size={14} /> {topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-08' || topic.vistaPrivada ? 'Test (MODELOS)' : `Test (${topic.testQuestions?.length || 0})`}
                  </button>
                )}
                {flashcardsHabilitadas(topic, isProfesor) && (
                  <button onClick={() => onOpenFlashcards(topic)} className="btn btn-sm btn-secondary">
                    <Award size={14} /> Flashcards ({topic.flashcards?.length || 0})
                  </button>
                )}
                {topic.id === 'tema-01' && !soloEnlacesYCartas && (
                  <>
                    <button 
                      onClick={() => setActiveTab('retrosintesis')} 
                      className={`btn btn-sm ${activeTab === 'retrosintesis' ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ 
                        fontWeight: 800,
                        border: '1.5px solid var(--teal)',
                        boxShadow: '0 2px 8px rgba(13, 148, 136, 0.2)'
                      }}
                    >
                      <GitBranch size={14} /> Taller Retrosíntesis
                    </button>
                    <button 
                      onClick={() => setActiveTab('cartas')} 
                      className={`btn btn-sm ${activeTab === 'cartas' ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ 
                        fontWeight: 800,
                        border: '1.5px solid var(--tertiary, #2dd4bf)',
                        boxShadow: '0 2px 8px rgba(30, 58, 138, 0.15)'
                      }}
                      title="Ver baraja de 15 cartas coleccionables de fármacos"
                    >
                      <Layers size={14} /> Cartas Fármacos (15)
                    </button>
                    <button 
                      onClick={() => setIs3DViewerOpen(true)}
                      className="btn btn-sm btn-outline"
                      style={{ 
                        fontWeight: 700,
                        borderColor: 'var(--teal)',
                        color: 'var(--teal-ink)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Abrir visor 3D interactivo del receptor nicotínico"
                    >
                      <Box size={14} /> Visor 3D nAChR
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          <button onClick={onClose} className="btn btn-outline ficha-footer-cerrar">
            Cerrar Ficha
          </button>
        </div>

      </div>

      {is3DViewerOpen && (
        <Model3DViewerModal 
          onClose={() => setIs3DViewerOpen(false)} 
          modelTitle="Receptor Nicotínico de Acetilcolina (nAChR)"
        />
      )}
    </div>
  );
};
