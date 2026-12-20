import React, { Suspense, lazy, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  QFDOS_INFO,
  COURSE_DATA_VERSION,
  INITIAL_TOPICS,
  INITIAL_ANNOUNCEMENTS,
  AVISOS_A_OFRECER,
  INITIAL_GLOSSARY,
  INITIAL_RESOURCE_LINKS,
  ENLACES_A_OFRECER,
  QfdosTopic,
  QfdosAnnouncement,
  QfdosGlossaryTerm,
  QfdosResourceLink,
  CourseAttachment,
  TestQuestion,
  MoleculeDrug, testHabilitado, flashcardsHabilitadas } from './data/qfdosData';
import { useAuth } from './context/AuthContext';
import { cargarBancoPreguntas } from './data/bancosLazy';
import { getSesion } from './services/sesion';
import { descargarContenido, contenidoEnCache, normalizarTemas } from './services/contenidoRemoto';
import { limpiarDudasLocales, cargarDudas } from './services/dudas';
import { reenviarPendientes } from './services/intentosPendientes';
import { ExternalLink } from 'lucide-react';

import { LoginPage } from './components/LoginPage';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HubDashboard } from './components/HubDashboard';
import { HistoriasQfdos } from './components/HistoriasQfdos';
import { BARAJAS_META, BARAJAS_SOLO_DOCENTE, type TemaCartas } from './components/cartas/barajasMeta';
import type { TemaCartasGlobal } from './components/cartas/CartasDocenteModal';

import { accesoMaterialesTema9, cargarTemaPrivado, cargarAudioPrivado, cargarAudioTema9, preguntasComoTest, TEMAS_MODELOS_DOCENTE, type TemaPrivado } from './services/temaPrivado';
import { estadoTema9Test } from './services/tema9Test';
import { estadoTema10Test, materialesAbiertosTema10 } from './services/tema10Test';
import {limpiarPrecargaRecursosT10,limpiarTextoRecursosT10,textoRecursosT10} from './services/tema10Lecturas';
import {limpiarModelosPrecargados,prepararModeloT9,prepararModeloT10} from './services/precargaTemaModelo';
import {autorizarCDNT9,limpiarCDNT9,textoCDNT9} from './services/tema9CDN';
import { verificarAccesoEvaluacion } from './services/accesoEvaluacion';

const CIERRE_ID = 'cierre-curso';
const TemasSection = lazy(() => import('./components/TemasSection').then(m => ({ default: m.TemasSection })));
const CierreCursoSection = lazy(() => import('./components/CierreCurso').then(m => ({ default: m.CierreCursoSection })));
const TopicDetailModal = lazy(() => import('./components/TopicDetailModal').then(m => ({ default: m.TopicDetailModal })));
const AffinitySimulator = lazy(() => import('./components/AffinitySimulator').then(m => ({ default: m.AffinitySimulator })));
const AdmetCalculator = lazy(() => import('./components/AdmetCalculator').then(m => ({ default: m.AdmetCalculator })));
const GlossarySection = lazy(() => import('./components/GlossarySection').then(m => ({ default: m.GlossarySection })));
const ResourceLinksSection = lazy(() => import('./components/ResourceLinksSection').then(m => ({ default: m.ResourceLinksSection })));
const EvaluationSection = lazy(() => import('./components/EvaluationSection').then(m => ({ default: m.EvaluationSection })));
const PracticasSection = lazy(() => import('./components/practicas/PracticasSection').then(m => ({ default: m.PracticasSection })));
const CourseInfoSection = lazy(() => import('./components/CourseInfoSection').then(m => ({ default: m.CourseInfoSection })));
const QuizModal = lazy(() => import('./components/QuizModal').then(m => ({ default: m.QuizModal })));
const FlashcardsModal = lazy(() => import('./components/FlashcardsModal').then(m => ({ default: m.FlashcardsModal })));
const TestPrivadoModal = lazy(() => import('./components/TestPrivadoModal').then(m => ({ default: m.TestPrivadoModal })));
const StudentQuestionModal = lazy(() => import('./components/StudentQuestionModal').then(m => ({ default: m.StudentQuestionModal })));
const SpotifyPlayerModal = lazy(() => import('./components/SpotifyPlayerModal').then(m => ({ default: m.SpotifyPlayerModal })));
const SearchModal = lazy(() => import('./components/SearchModal').then(m => ({ default: m.SearchModal })));
const DrugSearchModal = lazy(() => import('./components/DrugSearchModal').then(m => ({ default: m.DrugSearchModal })));
const ExamGeneratorModal = lazy(() => import('./components/ExamGeneratorModal').then(m => ({ default: m.ExamGeneratorModal })));
const FirSimulatorModal = lazy(() => import('./components/FirSimulatorModal').then(m => ({ default: m.FirSimulatorModal })));
const AdminCmsModal = lazy(() => import('./components/AdminCmsModal').then(m => ({ default: m.AdminCmsModal })));
const Model3DViewerModal = lazy(() => import('./components/Model3DViewerModal').then(m => ({ default: m.Model3DViewerModal })));
const CartasDocenteModal = lazy(() => import('./components/cartas/CartasDocenteModal').then(m => ({ default: m.CartasDocenteModal })));
const Tema9TestModal = lazy(() => import('./components/Tema9TestModal').then(m => ({ default: m.Tema9TestModal })));
const Tema10TestModal = lazy(() => import('./components/Tema10TestModal').then(m => ({ default: m.Tema10TestModal })));
const Tema9FlashcardsModal = lazy(() => import('./components/Tema9FlashcardsModal').then(m => ({ default: m.Tema9FlashcardsModal })));
const Tema10FlashcardsModal = lazy(() => import('./components/Tema10FlashcardsModal').then(m => ({ default: m.Tema10FlashcardsModal })));
const CargaSeccion = () => (
  <div className="qfdos-card" role="status" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
    Cargando…
  </div>
);
import { LimiteDeError } from './components/LimiteDeError';
import { AvisoGrabacionTests } from './components/AvisoGrabacionTests';
import { hayModalAbierto } from './services/modalA11y';
import { abrirPreferencias } from './services/consentimiento';
import { conAvisosDelCodigo, conEnlacesDelCodigo, conMediosDelCodigo, anotarAvisosDescartados, anotarEnlacesDescartados } from './utils/enlacesNuevos';

const VERSION_KEY = 'qfdos_v3_data_version';

/** La copia local del curso es opcional: al agotar la cuota, sigue disponible en memoria. */
function guardarCopiaCurso(
  clave: 'qfdos_v3_topics' | 'qfdos_v3_announcements' | 'qfdos_v3_glossary',
  contenido: unknown,
): void {
  try {
    localStorage.setItem(clave, JSON.stringify(contenido));
  } catch (error) {
    if (!(error instanceof DOMException) || !['QuotaExceededError', 'NS_ERROR_DOM_QUOTA_REACHED'].includes(error.name)) {
      throw error;
    }
  }
}


/**
 * Contenido que viaja con la aplicación. Se regenera desde el fichero de datos
 * cuando cambia COURSE_DATA_VERSION, porque una corrección de contenido (por
 * ejemplo, una estructura química errónea) tiene que llegar a todo el mundo.
 */
const SHIPPED_KEYS = [
  'qfdos_v3_topics',
  'qfdos_v3_announcements',
  'qfdos_v3_glossary',
  'qfdos_v3_contenido_remoto',
  'qfdos_v3_links'
];

/**
 * Contenido que escribe el profesorado desde el CMS y que no existe en ningún
 * otro sitio: enlaces de interés y dudas del alumnado. Nunca se purga — se
 * sembró una vez con los ejemplos iniciales y a partir de ahí manda el usuario.
 */
function purgeStaleCourseCache(): void {
  const stored = localStorage.getItem(VERSION_KEY);
  if (stored === COURSE_DATA_VERSION) return;

  // Preservar enlaces y modificaciones locales introducidas por el profesor
  const oldTopicsStr = localStorage.getItem('qfdos_v3_topics');
  const customTopicOverrides: Record<string, Partial<QfdosTopic>> = {};
  if (oldTopicsStr) {
    try {
      const parsed = JSON.parse(oldTopicsStr) as QfdosTopic[];
      parsed.forEach(t => {
        if (t.notesPdfUrl || t.slidesPdfUrl || t.spotifyPodcastUrl || (t.geminiNotebookUrl && t.geminiNotebookUrl !== INITIAL_TOPICS[0]?.geminiNotebookUrl)) {
          customTopicOverrides[t.id] = {
            notesPdfUrl: t.notesPdfUrl,
            notesPdfName: t.notesPdfName,
            slidesPdfUrl: t.slidesPdfUrl,
            slidesPdfName: t.slidesPdfName,
            geminiNotebookUrl: t.geminiNotebookUrl,
            spotifyPodcastUrl: t.spotifyPodcastUrl,
            videoPodcastUrl: t.videoPodcastUrl,
            audioPodcastUrl: t.audioPodcastUrl,
            audioPodcastName: t.audioPodcastName
          };
        }
      });
    } catch { /* ignorar dato corrupto */ }
  }

  SHIPPED_KEYS.forEach(k => localStorage.removeItem(k));
  
  // El buzón de dudas vive ahora en el servidor: fuera las copias locales
  limpiarDudasLocales();

  localStorage.setItem(VERSION_KEY, COURSE_DATA_VERSION);

  if (Object.keys(customTopicOverrides).length > 0) {
    const updated = INITIAL_TOPICS.map(t => {
      const over = customTopicOverrides[t.id];
      return over ? { ...t, ...over } : t;
    });
    guardarCopiaCurso('qfdos_v3_topics', updated);
  }
}

/** Lee del navegador y, si no hay nada válido, cae al contenido distribuido. */
function loadCached<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  if (saved) {
    try { return JSON.parse(saved) as T; } catch { /* dato corrupto: se ignora */ }
  }
  return fallback;
}

/**
 * Igual que loadCached, pero para contenido propio del usuario: siembra los
 * ejemplos sólo la primera vez. Si el usuario los borró todos, respeta la
 * lista vacía en lugar de resucitarlos en la siguiente carga.
 */
/** Ids de las preguntas de ejemplo de versiones anteriores: se purgan del navegador. */
const SEED_QUESTION_IDS = new Set(['sq-1', 'sq-2']);

function loadUserOwned<T>(key: string, seed: T): T {
  const saved = localStorage.getItem(key);
  if (saved !== null) {
    try { return JSON.parse(saved) as T; } catch { /* dato corrupto: se resiembra */ }
  }
  return seed;
}

/** Ponderación oficial de la evaluación continua del Grupo E. */
const PONDERACION = [
  { pct: 70, tone: 'primary', label: 'Examen final oficial', note: 'Obligatorio · mínimo 5,0' },
  { pct: 20, tone: 'second',  label: 'Examen parcial',       note: 'No eliminatorio' },
  { pct:  5, tone: 'minor',   label: 'Prácticas de laboratorio', note: 'Obligatorio' },
  { pct:  5, tone: 'minor',   label: 'Trabajos y seminarios', note: '' },
] as const;

export type TabType = 'hub' | 'info' | 'temas' | 'practicas' | 'simulador' | 'admet' | 'glosario' | 'enlaces' | 'evaluacion';

const TAB_TO_HASH: Record<TabType, string> = {
  hub: 'hub',
  info: 'curso',
  temas: 'temario',
  practicas: 'practicas',
  simulador: 'simulador',
  admet: 'admet',
  glosario: 'glosario',
  enlaces: 'enlaces',
  evaluacion: 'evaluacion'
};

/** Título de pestaña y descripción por sección (el sitio es una SPA con rutas hash) */
const PAGE_META: Record<TabType, { title: string; description: string }> = {
  hub: { title: 'Inicio', description: 'Avisos, examen abierto y accesos a temas, prácticas y herramientas de Química Farmacéutica II.' },
  info: { title: 'Curso y horarios', description: 'Horario de clase, tutorías, guía docente y calendario del curso 2026/27.' },
  temas: { title: 'Temario', description: 'Los temas con diapositivas, apuntes, podcasts, test y flashcards.' },
  practicas: { title: 'Prácticas de laboratorio', description: 'Normas, protocolos de síntesis, cálculos de rendimiento, espectros y entrega del cuaderno.' },
  simulador: { title: 'Simulador de afinidad', description: 'Calcula Kd, Ki, IC50 (Cheng-Prusoff), ΔG° y eficiencia de ligando.' },
  admet: { title: 'Calculadora ADMET', description: 'Comprueba las reglas de Lipinski y Veber de los fármacos del curso.' },
  glosario: { title: 'Glosario', description: 'Definiciones de afinidad, SAR, ADMET y farmacología del temario.' },
  enlaces: { title: 'Enlaces de interés', description: 'Lecturas y casos reales de descubrimiento y regulación de fármacos.' },
  evaluacion: { title: 'Mis calificaciones', description: 'Ponderación de la evaluación continua y tus notas registradas.' }
};
const SITE_NAME = 'Química Farmacéutica II · Grupo E · UGR';

function aplicarMetaPagina(tab: TabType) {
  const meta = PAGE_META[tab] ?? PAGE_META.hub;
  document.title = `${meta.title} · ${SITE_NAME}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
}

const HASH_TO_TAB: Record<string, TabType> = {
  '': 'hub',
  hub: 'hub',
  inicio: 'hub',
  curso: 'info',
  info: 'info',
  horarios: 'info',
  temario: 'temas',
  temas: 'temas',
  practicas: 'practicas',
  laboratorio: 'practicas',
  simulador: 'simulador',
  afinidad: 'simulador',
  admet: 'admet',
  glosario: 'glosario',
  enlaces: 'enlaces',
  evaluacion: 'evaluacion',
  '3d': 'temas',
  'nachr-3d': 'temas',
  'modelo-3d': 'temas'
};

function parseUrlHash(): { tab: TabType; sub?: string; action?: string } {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) return { tab: 'hub' };
    const [main, sub, action] = raw.split('/');
    const tab = HASH_TO_TAB[main.toLowerCase()] || 'hub';
    return { tab, sub, action };
  } catch {
    return { tab: 'hub' };
  }
}

function trackPageView(hash: string) {
  if (typeof (window as any).gtag === 'function') {
    try {
      (window as any).gtag('event', 'page_view', {
        page_path: hash,
        page_location: window.location.href,
        page_title: document.title
      });
    } catch {
      // analytics fail-safe
    }
  }
}

/** Hora de la compilación en hora de Madrid, p. ej. «06/10/2026 12:27». */
const horaCompilacion = (() => {
  const d = new Date(typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : Date.now());
  return isNaN(d.getTime())
    ? '—'
    : d.toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');
})();

export const App: React.FC = () => {
  const { user, isAuthenticated, isProfesor } = useAuth();
  const correoEvaluacion=user?.email;
  const [accesoOficial,setAccesoOficial]=useState<{correo:string; permitido:boolean}|null>(null);
  useEffect(()=>{
    setAccesoOficial(null);
    if(!correoEvaluacion || isProfesor) return;
    const c=new AbortController();
    void verificarAccesoEvaluacion(c.signal).then(permitido=>{if(!c.signal.aborted&&permitido!==null)setAccesoOficial({correo:correoEvaluacion,permitido});});
    return ()=>c.abort();
  },[correoEvaluacion,isProfesor]);
  const puedeEvaluarse=isProfesor || (!!correoEvaluacion && accesoOficial?.correo===correoEvaluacion && accesoOficial.permitido);

  const initialRoute = useMemo(() => parseUrlHash(), []);
  const [activeTab, setActiveTab] = useState<TabType>(initialRoute.tab);
  const [cierreCursoAbierto, setCierreCursoAbierto] = useState(initialRoute.tab === 'temas' && initialRoute.sub === CIERRE_ID);
  const [practicasSubTab, setPracticasSubTab] = useState<string | undefined>(initialRoute.sub);

  const navigateTo = useCallback((tab: TabType, subRoute?: string, replace = false) => {
    setActiveTab(tab);
    setCierreCursoAbierto(tab === 'temas' && subRoute === CIERRE_ID);
    if (tab === 'practicas') {
      setPracticasSubTab(subRoute);
    }
    const hashPrefix = TAB_TO_HASH[tab] || 'hub';
    const targetHash = subRoute ? `#/${hashPrefix}/${subRoute}` : `#/${hashPrefix}`;
    aplicarMetaPagina(tab);
    if (window.location.hash !== targetHash) {
      if (replace) {
        window.history.replaceState({ tab, subRoute }, '', targetHash);
      } else {
        window.history.pushState({ tab, subRoute }, '', targetHash);
      }
    }
    trackPageView(targetHash);
  }, []);

  // Se ejecuta antes que cualquier lectura de caché de abajo
  const [topics, setTopics] = useState<QfdosTopic[]>(() => {
    purgeStaleCourseCache();
    const remotoEnCache = contenidoEnCache();
    const raw = remotoEnCache?.topics ?? loadCached('qfdos_v3_topics', INITIAL_TOPICS);
    const normalized = normalizarTemas(raw, remotoEnCache?.publicadoEn ?? '');
    // Auto-heal Tema 1 para garantizar que siempre tenga las 15 preguntas y las 10 flashcards canónicas
    const t1 = normalized.find(t => t.id === 'tema-01');
    const base1 = INITIAL_TOPICS.find(t => t.id === 'tema-01') || INITIAL_TOPICS[1];
    if (t1) {
      let modified = false;
      if (!t1.testQuestions || t1.testQuestions.length !== 15) {
        t1.testQuestions = base1.testQuestions;
        modified = true;
      }
      if (!t1.flashcards || t1.flashcards.length !== 10 || t1.flashcards[0]?.front !== base1.flashcards?.[0]?.front || t1.flashcards[9]?.imagePath !== base1.flashcards?.[9]?.imagePath) {
        t1.flashcards = base1.flashcards;
        modified = true;
      }
      if (modified) {
        guardarCopiaCurso('qfdos_v3_topics', normalized);
      }
    }
    // Auto-heal Temas 2 y 3 para garantizar que el test esté habilitado con los 3 modelos oficiales.
    // El estado (Publicado / En Revisión) no se toca: lo decide el profesorado.
    for (const idTema of ['tema-02', 'tema-03']) {
    const t2 = normalized.find(t => t.id === idTema);
    const base2 = INITIAL_TOPICS.find(t => t.id === idTema);
    if (t2 && base2) {
      let modified2 = false;
      if (!t2.testQuestions || t2.testQuestions.length !== 15 || t2.testDisponible !== true) {
        // Si ambos bancos están pendientes de carga y el flag ya es correcto,
        // no volvemos a escribir una copia del mismo estado en cada arranque.
        modified2 = !!(t2.testQuestions?.length || base2.testQuestions?.length) || t2.testDisponible !== true;
        t2.testQuestions = base2.testQuestions;
        t2.testDisponible = true;
      }
      if (modified2) {
        guardarCopiaCurso('qfdos_v3_topics', normalized);
      }
    }
    }
    return normalized;
  });

  const [announcements, setAnnouncements] = useState<QfdosAnnouncement[]>(() =>
    conAvisosDelCodigo(contenidoEnCache()?.announcements ?? loadCached('qfdos_v3_announcements', INITIAL_ANNOUNCEMENTS), INITIAL_ANNOUNCEMENTS, AVISOS_A_OFRECER, false)
  );

  const [glossary, setGlossary] = useState<QfdosGlossaryTerm[]>(() =>
    contenidoEnCache()?.glossary ?? loadCached('qfdos_v3_glossary', INITIAL_GLOSSARY)
  );

  const [resourceLinks, setResourceLinks] = useState<QfdosResourceLink[]>(() =>
    conEnlacesDelCodigo(
      conMediosDelCodigo(contenidoEnCache()?.resourceLinks ?? loadCached('qfdos_v3_links', INITIAL_RESOURCE_LINKS), INITIAL_RESOURCE_LINKS),
      INITIAL_RESOURCE_LINKS,
      ENLACES_A_OFRECER,
      false
    )
  );

  // Modal states
  const [selectedTopicDetail, setSelectedTopicDetail] = useState<QfdosTopic | null>(null);
  const [revisionTestT9, setRevisionTestT9] = useState<{email:string;rev:string;evaluado:boolean}|null>(null);
  const [testT9Abierto, setTestT9Abierto] = useState(false);
  const [materialInicialT10,setMaterialInicialT10]=useState<'fichas'|'libro'|undefined>();
  const [testT10Abierto,setTestT10Abierto]=useState(false);
  const [testT10,setTestT10]=useState<{email:string;rev:string;evaluado:boolean}|null>(null);
  const emailT10=selectedTopicDetail?.id==='tema-10'||activeTab==='temas'?user?.email:undefined;
  const [actualizarT10,setActualizarT10]=useState(0);
  const [materialesT10Para,setMaterialesT10Para]=useState<string|null>(null);
  const emailMaterialesT10=user?.email;
  const cartasT10Disponibles=!!emailMaterialesT10 && materialesT10Para===emailMaterialesT10;
  const [temaFlashcardsT10,setTemaFlashcardsT10]=useState<QfdosTopic|null>(null);
  const [cartasT10DesdeFicha,setCartasT10DesdeFicha]=useState(false);
  useEffect(()=>{
    setMaterialesT10Para(null);
    setTemaFlashcardsT10(null);
    setCartasT10DesdeFicha(false);
    if(!emailMaterialesT10)return;
    const c=new AbortController();
    void materialesAbiertosTema10(c.signal).then(open=>{if(!c.signal.aborted&&open)setMaterialesT10Para(emailMaterialesT10);});
    return()=>c.abort();
  },[emailMaterialesT10,actualizarT10]);
  useEffect(()=>{
    setTestT10(null);setTestT10Abierto(false);
    if(!emailT10)return;
    const c=new AbortController();
    void estadoTema10Test(c.signal).then(r=>{if(!c.signal.aborted&&r.estado==='lista')setTestT10({email:emailT10,rev:r.datos.rev,evaluado:r.datos.evaluado});});
    return()=>c.abort();
  },[emailT10,actualizarT10]);
  const [temaFlashcardsT9,setTemaFlashcardsT9] = useState<QfdosTopic|null>(null);
  const emailTestT9 = selectedTopicDetail?.id === 'tema-09' || activeTab === 'temas' ? user?.email : undefined;
  const [avisoFlashcardsT9, setAvisoFlashcardsT9] = useState<{email:string; lista:boolean}|null>(null);
  const flashcardsT9Listas = !!emailTestT9 && avisoFlashcardsT9?.email === emailTestT9 && avisoFlashcardsT9.lista;
  const abrirFlashcardsT9 = (t: QfdosTopic) => { if (flashcardsT9Listas) setTemaFlashcardsT9(t); };
  const [estadoPermisoFichasT9,setEstadoPermisoFichasT9]=useState<{email:string;fase:'consultando'|'temporal'}|null>(null);
  const [estadoPermisoTestT9,setEstadoPermisoTestT9]=useState<{email:string;fase:'consultando'|'temporal'}|null>(null);
  const [reintentoFichasT9,setReintentoFichasT9]=useState(0);
  const [reintentoTestT9,setReintentoTestT9]=useState(0);
  useEffect(() => {
    limpiarCDNT9();setAvisoFlashcardsT9(null);setTemaFlashcardsT9(null);
    setEstadoPermisoFichasT9(emailTestT9?{email:emailTestT9,fase:'consultando'}:null);
    if(!emailTestT9)return;
    const c=new AbortController();let timer:number|undefined;
    let seMuestra=false;
    const precalentar=async()=>{
      const acceso=await autorizarCDNT9(c.signal);
      if(c.signal.aborted)return;
      const fichas=acceso.estado==='lista'&&acceso.datos.fichas;
      if(fichas)void textoCDNT9('fichas','texto',c.signal);
      if(!fichas&&seMuestra)setTemaFlashcardsT9(null);
      seMuestra=fichas;
      setAvisoFlashcardsT9({email:emailTestT9,lista:fichas});
      setEstadoPermisoFichasT9(acceso.estado==='temporal'?{email:emailTestT9,fase:'temporal'}:null);
      if(fichas)timer=window.setTimeout(()=>void precalentar(),10*60*1000+250);
    };
    void precalentar();
    return ()=>{c.abort();window.clearTimeout(timer);limpiarCDNT9();};
  },[emailTestT9,reintentoFichasT9]);
  useEffect(() => {
    setTestT9Abierto(false);
    setRevisionTestT9(null);
    setEstadoPermisoTestT9(emailTestT9?{email:emailTestT9,fase:'consultando'}:null);
    if (!emailTestT9) return;
    const c = new AbortController();
    void estadoTema9Test(c.signal).then(r => {
      if(c.signal.aborted)return;
      if(r.estado==='lista')setRevisionTestT9({email:emailTestT9,...r.datos});
      setEstadoPermisoTestT9(r.estado==='temporal'?{email:emailTestT9,fase:'temporal'}:null);
    });
    return () => c.abort();
  }, [emailTestT9,reintentoTestT9]);
  useEffect(()=>()=>{limpiarPrecargaRecursosT10();limpiarModelosPrecargados();},[user?.email,isProfesor]);
  // La tarjeta y la ficha del Temario deben compartir la lectura ya autorizada
  // de las 20 flashcards. El Hub no precarga el texto y salir cancela la lectura.
  const enFichasT10=activeTab==='temas'||selectedTopicDetail?.id==='tema-10'||!!temaFlashcardsT10;
  useEffect(()=>{
    if(!enFichasT10||!cartasT10Disponibles){limpiarTextoRecursosT10();return;}
    const c=new AbortController();
    const timer=window.setTimeout(()=>void textoRecursosT10(c.signal),100);
    return()=>{window.clearTimeout(timer);c.abort();limpiarTextoRecursosT10();};
  },[enFichasT10,cartasT10Disponibles,emailMaterialesT10,isProfesor]);
  useEffect(()=>{
    if(selectedTopicDetail?.id==='tema-09'&&emailTestT9&&revisionTestT9?.email===emailTestT9){
      void prepararModeloT9('1',revisionTestT9.rev);
    }else if(selectedTopicDetail?.id==='tema-10'&&emailT10&&testT10?.email===emailT10){
      void prepararModeloT10('A',testT10.rev);
    }
  },[selectedTopicDetail?.id,revisionTestT9,testT10,emailT10,emailTestT9]);
  const [topicInitialTab, setTopicInitialTab] = useState<'sar' | 'materials' | 'drugs' | 'retrosintesis' | 'cartas' | undefined>();
  const [selectedQuizTopic, setSelectedQuizTopic] = useState<QfdosTopic | null>(null);
  const [selectedFlashcardsTopic, setSelectedFlashcardsTopic] = useState<QfdosTopic | null>(null);
  const [selectedSpotifyAttachment, setSelectedSpotifyAttachment] = useState<CourseAttachment | null>(null);
  const [selectedAdmetDrug, setSelectedAdmetDrug] = useState<MoleculeDrug | undefined>(undefined);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDrugSearchOpen, setIsDrugSearchOpen] = useState(false);
  const [isExamGeneratorOpen, setIsExamGeneratorOpen] = useState(false);
  const [isFirModalOpen, setIsFirModalOpen] = useState(false);
  const [isStudentQuestionOpen, setIsStudentQuestionOpen] = useState(false);

  // Profesorado: dudas sin responder, para el aviso del botón «Buzón de dudas»
  const [dudasPendientes, setDudasPendientes] = useState(0);
  const refrescarDudas = useCallback(async () => {
    if (!isProfesor) { setDudasPendientes(0); return; }
    const r = await cargarDudas();
    if (r.ok) setDudasPendientes(r.datos.filter(d => d.estado === 'pendiente').length);
  }, [isProfesor]);
  useEffect(() => {
    refrescarDudas();
    if (!isProfesor) return;
    const id = window.setInterval(refrescarDudas, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [refrescarDudas, isProfesor]);

  // Tests que no llegaron a la hoja: se reenvían al entrar y al recuperar la red
  useEffect(() => {
    if (!isAuthenticated) return;
    const reenviar = () => { reenviarPendientes().catch(() => undefined); };
    const inicial = window.setTimeout(reenviar, 4000);
    const periodico = window.setInterval(reenviar, 10 * 60 * 1000);
    window.addEventListener('online', reenviar);
    return () => {
      window.clearTimeout(inicial);
      window.clearInterval(periodico);
      window.removeEventListener('online', reenviar);
    };
  }, [isAuthenticated]);
  const [isAdminCmsOpen, setIsAdminCmsOpen] = useState(false);
  const [cmsInitialTab, setCmsInitialTab] = useState<'materials' | 'modules' | 'announcements' | 'links' | 'drugs' | 'questions' | 'seguimiento' | 'apikey'>('modules');
  const [cmsInitialEditingTopicId, setCmsInitialEditingTopicId] = useState<string | undefined>(undefined);
  const [isDirect3DModalOpen, setIsDirect3DModalOpen] = useState(false);
  const [isCartasModalOpen, setIsCartasModalOpen] = useState(false);
  const [cartasTema, setCartasTema] = useState<TemaCartasGlobal>(1);
  const abrirCartas = (tema: TemaCartasGlobal = 1) => { setCartasTema(tema); setIsCartasModalOpen(true); };
  // Barajas que ve el alumnado: las de temas publicados o en revisión, nunca las de «Próximamente»
  const barajasVisibles: TemaCartasGlobal[] = (Object.keys(BARAJAS_META).map(Number) as TemaCartas[]).filter(n =>
    isProfesor || (!BARAJAS_SOLO_DOCENTE.includes(n) && topics.find(t => t.id === `tema-${String(n).padStart(2, '0')}`)?.status !== 'Próximamente')
  );
  if(cartasT10Disponibles)barajasVisibles.push(10);
  const [publicadoEn, setPublicadoEn] = useState<string>(contenidoEnCache()?.publicadoEn ?? '');

  // Vista docente privada del Tema 7: solo en memoria, nunca en `topics` (que se guarda en localStorage y se publica)
  const [privadoT7, setPrivadoT7] = useState<TemaPrivado | null>(null);
  const [audioPrivadoT7, setAudioPrivadoT7] = useState<string | null>(null);
  // Estado del podcast privado: avance «X de N» o error con «Reintentar» (solo en memoria)
  const [estadoAudioT7, setEstadoAudioT7] = useState<{ fase: 'cargando' | 'listo' | 'error'; hechos: number; total: number; mensaje?: string } | null>(null);
  const [intentoAudioT7, setIntentoAudioT7] = useState(0);
  const urlAudioT7 = useRef<string | null>(null);
  // Tema 9: SOLO audio privado. Sin tests ni flashcards privados para este tema.
  const [audioPrivadoT9, setAudioPrivadoT9] = useState<string | null>(null);
  const urlAudioT9 = useRef<string | null>(null);
  // Estado del podcast completo de Tema 9, solo en memoria. El servidor comprueba acceso.
  const [estadoAudioT9, setEstadoAudioT9] = useState<{ fase: 'cargando' | 'listo' | 'error'; hechos: number; total: number; mensaje?: string } | null>(null);
  const [permisoT9, setPermisoT9] = useState<{ email: string; audio: boolean; libro: boolean } | null>(null);
  const [intentoAudioT9, setIntentoAudioT9] = useState<{ email: string; intento: number } | null>(null);
  const identidadT9 = selectedTopicDetail?.id === 'tema-09' ? user?.email : undefined;
  const audioT9Disponible = !!identidadT9 && permisoT9?.email === identidadT9 && permisoT9.audio;
  const libroT9Disponible = !!emailTestT9 && permisoT9?.email===emailTestT9 && permisoT9.libro;
  useEffect(() => {
    if (!emailTestT9) return;
    let vivo = true;
    const control = new AbortController();
    accesoMaterialesTema9(control.signal).then(acceso => {
      if (vivo) setPermisoT9(acceso ? { email: emailTestT9, ...acceso } : null);
    });
    return () => { vivo = false; control.abort(); setPermisoT9(null); };
  }, [emailTestT9]);
  useEffect(()=>{setIntentoAudioT9(null);},[identidadT9]);
  const solicitarAudioT9 = () => {
    if (audioT9Disponible && identidadT9) setIntentoAudioT9(prev => ({ email: identidadT9, intento: 1 + (prev?.intento ?? 0) }));
  };
  const [testPrivadoAbierto, setTestPrivadoAbierto] = useState(false);
  // Modelos de examen privados de los Temas 1-6 (solo docente, solo en memoria; nunca en `topics`)
  const [modelosDocente, setModelosDocente] = useState<Record<string, TemaPrivado>>({});
  const [eleccionTest, setEleccionTest] = useState<QfdosTopic | null>(null);
  const [modeloDocenteAbierto, setModeloDocenteAbierto] = useState<{ topic: QfdosTopic; datos: TemaPrivado } | null>(null);
  // Tema 8 no tiene test público: el docente nunca debe caer en el test de muestra (el «Modelo E»
  // legacy) aunque su modelo privado aún no haya llegado de la carga de fondo, que es secuencial.
  // Si falta, se pide en el momento y se espera; si falla, se avisa y se puede reintentar.
  const [esperaModelo, setEsperaModelo] = useState<{ topic: QfdosTopic; error: boolean } | null>(null);
  const esperaModeloId = useRef<string | null>(null);
  const cancelarEsperaModelo = () => { esperaModeloId.current = null; setEsperaModelo(null); };
  const abrirModeloDocente = async (t: QfdosTopic) => {
    esperaModeloId.current = t.id;
    setEsperaModelo({ topic: t, error: false });
    const d = await cargarTemaPrivado(t.id);
    // Cancelado (cierre de sesión o el docente cerró el aviso): la respuesta tardía se descarta
    if (esperaModeloId.current !== t.id) return;
    esperaModeloId.current = null;
    if (!d) { setEsperaModelo({ topic: t, error: true }); return; }
    setModelosDocente(prev => ({ ...prev, [t.id]: d }));
    setEsperaModelo(null);
    setModeloDocenteAbierto({ topic: t, datos: d });
  };
  useEffect(() => {
    if (!isProfesor) { setModelosDocente({}); setEleccionTest(null); setModeloDocenteAbierto(null); setEsperaModelo(null); esperaModeloId.current = null; return; }
    let vivo = true;
    (async () => {
      for (const id of TEMAS_MODELOS_DOCENTE) {
        const d = await cargarTemaPrivado(id);
        if (!vivo) return;
        if (d) setModelosDocente(prev => ({ ...prev, [id]: d }));
      }
    })();
    return () => { vivo = false; esperaModeloId.current = null; setEsperaModelo(null); setModelosDocente({}); setEleccionTest(null); setModeloDocenteAbierto(null); };
  }, [isProfesor]);
  useEffect(() => {
    if (!isProfesor) { setPrivadoT7(null); setAudioPrivadoT7(null); setEstadoAudioT7(null); return; }
    let vivo = true;
    cargarTemaPrivado().then(d => {
      if (!vivo || !d) return;
      setPrivadoT7(d);
    });
    return () => {
      vivo = false;
      setPrivadoT7(null);
      setEstadoAudioT7(null);
    };
  }, [isProfesor]);
  // El audio solo se pide cuando el servidor ya ha confirmado el acceso privado (así no se avisa a quien no es titular)
  const hayPrivadoT7 = privadoT7 !== null;
  useEffect(() => {
    if (!hayPrivadoT7) return;
    let vivo = true;
    setEstadoAudioT7({ fase: 'cargando', hechos: 0, total: 0 });
    cargarAudioPrivado((hechos, total) => { if (vivo) setEstadoAudioT7({ fase: 'cargando', hechos, total }); }).then(r => {
      if (!vivo) { if ('url' in r) URL.revokeObjectURL(r.url); return; }
      if ('url' in r) { urlAudioT7.current = r.url; setAudioPrivadoT7(r.url); setEstadoAudioT7({ fase: 'listo', hechos: 1, total: 1 }); }
      else setEstadoAudioT7({ fase: 'error', hechos: 0, total: 0, mensaje: r.error });
    });
    return () => {
      vivo = false;
      if (urlAudioT7.current) { URL.revokeObjectURL(urlAudioT7.current); urlAudioT7.current = null; }
      setAudioPrivadoT7(null);
    };
  }, [hayPrivadoT7, intentoAudioT7]);
  // Tema 9: comprueba acceso al abrir la ficha, pero no descarga hasta que se pulsa el botón.
  useEffect(() => {
    if (!audioT9Disponible || !intentoAudioT9 || intentoAudioT9.email !== identidadT9) return;
    let vivo = true;
    const control = new AbortController();
    setEstadoAudioT9({ fase: 'cargando', hechos: 0, total: 0 });
    cargarAudioTema9((hechos, total) => { if (vivo) setEstadoAudioT9({ fase: 'cargando', hechos, total }); }, control.signal).then(r => {
      if (!vivo) { if ('url' in r) URL.revokeObjectURL(r.url); return; }
      if ('url' in r) { urlAudioT9.current = r.url; setAudioPrivadoT9(r.url); setEstadoAudioT9({ fase: 'listo', hechos: 1, total: 1 }); }
      else setEstadoAudioT9({ fase: 'error', hechos: 0, total: 0, mensaje: r.error });
    });
    return () => {
      vivo = false;
      control.abort();
      if (urlAudioT9.current) { URL.revokeObjectURL(urlAudioT9.current); urlAudioT9.current = null; }
      setAudioPrivadoT9(null);
      setEstadoAudioT9(null);
    };
  }, [audioT9Disponible, identidadT9, intentoAudioT9]);
  const conPrivado = useCallback((t: QfdosTopic): QfdosTopic => {
    if (t.id === 'tema-10') return { ...t, status: 'Publicado' }; // Solo la ficha; el resto mantiene su control de sesión.
    if (t.id === 'tema-09') {
      // Solo se anade el audio en memoria; no se tocan tests, flashcards ni vistaPrivada.
      if (!audioT9Disponible || (!audioPrivadoT9 && (!estadoAudioT9 || estadoAudioT9.fase === 'listo'))) return t;
      return {
        ...t,
        audioPrivado: estadoAudioT9 && estadoAudioT9.fase !== 'listo' ? { fase: estadoAudioT9.fase, hechos: estadoAudioT9.hechos, total: estadoAudioT9.total, mensaje: estadoAudioT9.mensaje } : undefined,
        audioPodcastUrl: audioPrivadoT9 ?? t.audioPodcastUrl,
        audioPodcastName: audioPrivadoT9 ? 'Tema 9: Podcast completo' : t.audioPodcastName
      };
    }
    if (!privadoT7 || t.id !== 'tema-07') return t;
    return {
      ...t,
      testQuestions: preguntasComoTest(privadoT7),
      testDisponible: true,
      // Los modelos privados pueden no traer fichas; no ocultar la baraja publicada.
      flashcards: privadoT7.flashcards.length ? privadoT7.flashcards : t.flashcards,
      flashcardsDisponibles: privadoT7.flashcards.length ? true : t.flashcardsDisponibles,
      vistaPrivada: true,
      audioPrivado: estadoAudioT7 && estadoAudioT7.fase !== 'listo' ? { fase: estadoAudioT7.fase, hechos: estadoAudioT7.hechos, total: estadoAudioT7.total, mensaje: estadoAudioT7.mensaje } : undefined,
      audioPodcastUrl: audioPrivadoT7 ?? t.audioPodcastUrl,
      audioPodcastName: audioPrivadoT7 ? 'Tema 7: Podcast de histamina (vista privada)' : t.audioPodcastName
    };
  }, [privadoT7, audioPrivadoT7, estadoAudioT7, audioPrivadoT9, estadoAudioT9, audioT9Disponible]);
  const topicsVista = useMemo(() => topics.map(conPrivado), [topics, conPrivado]);
  /** Quita de un tema lo que solo existe en la vista privada antes de guardarlo */
  const sinPrivado = (t: QfdosTopic): QfdosTopic => {
    if (t.id === 'tema-10') return { ...t, status: 'Próximamente' };
    if (t.id === 'tema-09') {
      if (!audioPrivadoT9 && !t.audioPrivado) return t;
      const orig9 = topics.find(x => x.id === 'tema-09');
      return {
        ...t,
        audioPrivado: undefined,
        audioPodcastUrl: t.audioPodcastUrl?.startsWith('blob:') ? orig9?.audioPodcastUrl : t.audioPodcastUrl,
        audioPodcastName: t.audioPodcastName === 'Tema 9: Podcast completo' ? orig9?.audioPodcastName : t.audioPodcastName
      };
    }
    if (t.id !== 'tema-07' || !privadoT7) return t;
    const orig = topics.find(x => x.id === 'tema-07');
    return {
      ...t,
      testQuestions: orig?.testQuestions,
      testDisponible: orig?.testDisponible,
      flashcards: orig?.flashcards,
      flashcardsDisponibles: orig?.flashcardsDisponibles,
      vistaPrivada: undefined,
      audioPrivado: undefined,
      audioPodcastUrl: t.audioPodcastUrl?.startsWith('blob:') ? orig?.audioPodcastUrl : t.audioPodcastUrl,
      audioPodcastName: t.audioPodcastName === 'Tema 7: Podcast de histamina (vista privada)' ? orig?.audioPodcastName : t.audioPodcastName
    };
  };
  const abrirTest = (t: QfdosTopic) => {
    if(t.id==='tema-10') { if(emailT10 && testT10?.email===emailT10) setTestT10Abierto(true); return; }
    if(t.id==='tema-09') {if(emailTestT9 && revisionTestT9?.email===emailTestT9) setTestT9Abierto(true);return;}
    if (!testHabilitado(t, isProfesor)) return;
    if (t.id === 'tema-07' && privadoT7) setTestPrivadoAbierto(true);
    else if (isProfesor && modelosDocente[t.id]) {
      // Sin test público para el alumnado (p. ej. Tema 8): el docente va directo al
      // modelo privado, sin ofrecer un «test publicado» que no existe.
      if (!testHabilitado(t, false)) setModeloDocenteAbierto({ topic: t, datos: modelosDocente[t.id] });
      else setEleccionTest(t);
    }
    // Tema sin test público (Tema 8) y modelo privado aún sin cargar: se espera, nunca el test legacy
    else if (isProfesor && TEMAS_MODELOS_DOCENTE.includes(t.id) && !testHabilitado(t, false)) void abrirModeloDocente(t);
    else setSelectedQuizTopic(t);
  };

  const handleOpenAdmet = (drug: MoleculeDrug) => {
    setSelectedAdmetDrug(drug);
    navigateTo('admet');
  };

  const handleOpenAdminCmsForTopic = (topicId?: string) => {
    setCmsInitialTab('modules');
    setCmsInitialEditingTopicId(topicId);
    setIsAdminCmsOpen(true);
  };

  // Persist data
  useEffect(() => { guardarCopiaCurso('qfdos_v3_topics', topics); }, [topics]);
  useEffect(() => { guardarCopiaCurso('qfdos_v3_announcements', announcements); }, [announcements]);
  useEffect(() => { guardarCopiaCurso('qfdos_v3_glossary', glossary); }, [glossary]);
  useEffect(() => {
    if (isProfesor) {
      localStorage.setItem('qfdos_v3_links', JSON.stringify(resourceLinks));
    }
  }, [resourceLinks, isProfesor]);

  /**
   * Trae el contenido que el profesor haya publicado.
   *
   * Se hace en cada arranque y sin bloquear la interfaz: la aplicación ya se
   * ha pintado con la última copia conocida, y si hay algo más reciente en la
   * hoja se sustituye. Así los cambios del profesor llegan a todo el mundo, en
   * lugar de quedarse en su navegador.
   */
  useEffect(() => {
    let cancelado = false;

    descargarContenido().then(remoto => {
      if (cancelado || !remoto) return;
      if (Array.isArray(remoto.topics) && remoto.topics.length) {
        setTopics(prev => {
          const normalizedRemoto = normalizarTemas(remoto.topics, remoto.publicadoEn);
          // Si el usuario es docente, preservamos sus campos locales para que la hoja no pise sus ediciones locales
          if (isProfesor) {
            return normalizedRemoto.map(rt => {
              const localTopic = prev.find(lt => lt.id === rt.id);
              if (!localTopic) return rt;
              return {
                ...rt,
                audioPodcastUrl: localTopic.audioPodcastUrl || rt.audioPodcastUrl,
                audioPodcastName: localTopic.audioPodcastName || rt.audioPodcastName,
                slidesPdfUrl: localTopic.slidesPdfUrl || rt.slidesPdfUrl,
                notesPdfUrl: localTopic.notesPdfUrl || rt.notesPdfUrl,
                geminiNotebookUrl: localTopic.geminiNotebookUrl || rt.geminiNotebookUrl,
                spotifyPodcastUrl: localTopic.spotifyPodcastUrl || rt.spotifyPodcastUrl,
                attachments: (localTopic.attachments && localTopic.attachments.length > 0) ? localTopic.attachments : rt.attachments,
                testDisponible: (localTopic.id === 'tema-01' || localTopic.id === 'tema-02' || localTopic.id === 'tema-03') ? true : (localTopic.testDisponible ?? rt.testDisponible),
                testQuestions: (localTopic.testQuestions && localTopic.testQuestions.length >= (rt.testQuestions?.length || 0)) ? localTopic.testQuestions : rt.testQuestions,
              };
            });
          }
          return normalizedRemoto;
        });
      }
      if (Array.isArray(remoto.announcements)) {
        // Igual que los enlaces: al profesorado se le ofrecen los avisos nuevos del código para publicarlos
        setAnnouncements(conAvisosDelCodigo(remoto.announcements, INITIAL_ANNOUNCEMENTS, AVISOS_A_OFRECER, isProfesor));
      }
      if (Array.isArray(remoto.glossary)) setGlossary(remoto.glossary);
      if (Array.isArray(remoto.resourceLinks)) {
        // Enlaces nuevos del código: se muestran al alumnado (ENLACES_A_OFRECER) y se ofrecen al CMS docente
        const publicados = conMediosDelCodigo(remoto.resourceLinks, INITIAL_RESOURCE_LINKS);
        setResourceLinks(conEnlacesDelCodigo(publicados, INITIAL_RESOURCE_LINKS, ENLACES_A_OFRECER, isProfesor));
      }
      setPublicadoEn(remoto.publicadoEn || '');
    });

    return () => { cancelado = true; };
  }, [isProfesor]);

  // Ctrl+K search shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // No se apila la búsqueda encima de otro modal abierto
        setIsSearchOpen(prev => (prev ? false : hayModalAbierto() ? prev : true));
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleQuestionsAddedToTopic = async (topicId: string, newQuestions: TestQuestion[]) => {
    const sesion = getSesion();
    if (!isProfesor || !sesion) throw new Error('La sesión docente no está disponible.');
    const actual = topics.find(t => t.id === topicId);
    const banco = actual?.testQuestions?.length ? actual.testQuestions : await cargarBancoPreguntas(topicId);
    const vigente = getSesion();
    if (vigente?.email !== sesion.email || vigente?.rol !== sesion.rol) throw new Error('La sesión ha cambiado.');
    setTopics(prev => prev.map(t =>
      t.id === topicId ? { ...t, testQuestions: [...(t.testQuestions?.length ? t.testQuestions : banco), ...newQuestions] } : t
    ));
  };

  // Sincronización bidireccional con el historial del navegador (Back / Forward)
  useEffect(() => {
    const handleHashSync = () => {
      const { tab, sub, action } = parseUrlHash();
      const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
      if (raw === 'fir' || raw === 'simulador-fir') {
        setIsFirModalOpen(true);
      }
      if (raw === 'cartas' || raw === 'cartas-tema-01' || raw === 'baraja') {
        abrirCartas(1);
      } else if (raw === 'cartas-tema-02') {
        abrirCartas(2);
      } else if (raw === 'cartas-tema-03') {
        abrirCartas(3);
      } else if (raw === 'cartas-tema-04') {
        abrirCartas(4);
      } else if (raw === 'cartas-tema-05') {
        abrirCartas(5);
      } else if (raw === 'cartas-tema-06') {
        abrirCartas(6);
      } else if (raw === 'cartas-tema-07') {
        abrirCartas(7);
      } else if (raw === 'cartas-tema-08') {
        abrirCartas(8);
      } else {
        setIsCartasModalOpen(false);
      }
      if (raw === '3d' || raw === 'nachr-3d' || raw === 'modelo-3d' || action === '3d' || sub === '3d') {
        setIsDirect3DModalOpen(true);
        const tema1 = topics.find(t => t.id === 'tema-01');
        if (tema1) setSelectedTopicDetail(tema1);
      } else {
        setIsDirect3DModalOpen(false);
      }
      setActiveTab(tab);
      setCierreCursoAbierto(tab === 'temas' && sub === CIERRE_ID);
      aplicarMetaPagina(tab);
      if (tab !== 'temas' && raw !== '3d' && raw !== 'nachr-3d' && raw !== 'modelo-3d' && action !== '3d' && sub !== '3d') {
        // Atrás desde #/temario/tema-xx: el modal del tema se cierra con la ruta
        setSelectedTopicDetail(null);
      }
      if (tab === 'practicas') {
        setPracticasSubTab(sub);
      } else if (tab === 'temas') {
        if (sub === CIERRE_ID) {
          setSelectedTopicDetail(null);
        } else if (sub && sub !== '3d') {
          const topic = topics.find(t => t.id === sub);
          if (topic) setSelectedTopicDetail(topic);
        } else if (!sub) {
          setSelectedTopicDetail(null);
        }
      }
      // Cerrar modales abiertos si el usuario pulsó Atrás
      setIsSearchOpen(false);
      setIsDrugSearchOpen(false);
      setIsExamGeneratorOpen(false);
      if (raw !== 'fir' && raw !== 'simulador-fir') {
        setIsFirModalOpen(false);
      }
      setIsStudentQuestionOpen(false);
      setSelectedQuizTopic(null);
      setSelectedFlashcardsTopic(null);
      setSelectedSpotifyAttachment(null);
      trackPageView(window.location.hash || '#/hub');
    };

    if (!window.location.hash) {
      window.history.replaceState({ tab: 'hub' }, '', '#/hub');
      aplicarMetaPagina('hub');
    } else {
      handleHashSync();
    }

    window.addEventListener('popstate', handleHashSync);
    window.addEventListener('hashchange', handleHashSync);

    return () => {
      window.removeEventListener('popstate', handleHashSync);
      window.removeEventListener('hashchange', handleHashSync);
    };
  }, [topics]);

  // Gate: show login if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#contenido" className="skip-link" onClick={e => {
        e.preventDefault();
        document.getElementById('contenido')?.focus();
      }}>Saltar al contenido</a>

      <Header
        cartasT10Disponibles={cartasT10Disponibles}
        activeTab={activeTab}
        setActiveTab={(tab: any) => navigateTo(tab)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenExamGenerator={() => setIsExamGeneratorOpen(true)}
        onOpenFirSimulator={() => setIsFirModalOpen(true)}
        onOpenStudentQuestion={() => setIsStudentQuestionOpen(true)}
        dudasPendientes={dudasPendientes}
        onOpenAdminCms={() => setIsAdminCmsOpen(true)}
        onOpenCartas={() => setIsCartasModalOpen(true)}
      />

      <AvisoGrabacionTests />

      {/* Historias (círculos): debajo del menú, por encima de la portada del hub y del temario */}
      {(activeTab === 'hub' || activeTab === 'temas') && (
        <div className="container hist-portada">
          <HistoriasQfdos
            partes="circulos"
            topics={topics}
            resourceLinks={resourceLinks}
            announcements={announcements}
            onAbrirReproductor={att => setSelectedSpotifyAttachment(att)}
            onAbrirTema={topic => { setSelectedTopicDetail(topic); navigateTo('temas', topic.id); }}
            onAbrirEnlace={link => navigateTo('enlaces', link.id)}
            onAbrirHerramientas={() => navigateTo('enlaces')}
          />
        </div>
      )}

      {activeTab === 'hub' && (
        <Hero
          onNavigateToTemas={() => navigateTo('temas')}
          onNavigateToSimulador={() => navigateTo('simulador')}
          onOpenDrugSearch={() => setIsDrugSearchOpen(true)}
          numTemas={topics.length}
        />
      )}

      <main id="contenido" tabIndex={-1} className="app-main" style={{ flex: 1 }}>
        <LimiteDeError zona={PAGE_META[activeTab]?.title ?? 'esta sección'} key={activeTab}>
        <Suspense fallback={<CargaSeccion />}>
        <div className="tab-panel-enter">
        {activeTab === 'hub' && (
          <HubDashboard
            topics={topics}
            announcements={announcements}
            resourceLinks={resourceLinks}
            onSelectTopic={topic => { setSelectedTopicDetail(topic); navigateTo('temas', topic.id); }}
            onNavigateToCourseInfo={() => navigateTo('info')}
            onNavigateToTemas={() => navigateTo('temas')}
            onNavigateToSimulador={() => navigateTo('simulador')}
            onNavigateToAdmet={() => navigateTo('admet')}
            onNavigateToPracticas={() => navigateTo('practicas')}
            onNavigateToEnlaces={() => navigateTo('enlaces')}
            onOpenExamGenerator={() => setIsExamGeneratorOpen(true)}
            onOpenAdminCms={() => setIsAdminCmsOpen(true)}
            onOpenFirSimulator={() => setIsFirModalOpen(true)}
            /* Panel del examen del Tema 1 retirado del Hub: volverá cuando haya exámenes
               completos, no por temas. Para reactivarlo, pasar aquí onOpenTema1Exam. */
          />
        )}
        {activeTab === 'info' && <CourseInfoSection />}
        {activeTab === 'temas' && cierreCursoAbierto && (
          <CierreCursoSection onVolver={() => {
            navigateTo('temas');
            window.requestAnimationFrame(() => {
              const tarjeta = document.querySelector<HTMLButtonElement>('.cierre-tarjeta button');
              tarjeta?.focus();
            });
          }} />
        )}
        {activeTab === 'temas' && !cierreCursoAbierto && (
          <TemasSection
            topics={topicsVista}
            onOpenCierre={() => { setSelectedTopicDetail(null); navigateTo('temas', CIERRE_ID); }}
            libroT9Disponible={libroT9Disponible}
            testT9Disponible={!!emailTestT9 && revisionTestT9?.email===emailTestT9}
            flashcardsT9Disponibles={flashcardsT9Listas}
            testT10Disponible={!!emailT10 && testT10?.email === emailT10}
            onAbrirMaterialTema10={emailT10 && materialesT10Para === emailT10 ? (topic, recurso) => {
              setMaterialInicialT10(recurso);
              setTopicInitialTab('sar');
              setSelectedTopicDetail(topic);
              navigateTo('temas', topic.id);
            } : undefined}
            onSelectTopic={(topic, tab) => {
              setMaterialInicialT10(undefined);
              setTopicInitialTab(tab);
              setSelectedTopicDetail(topic); 
              navigateTo('temas', topic.id); 
            }}
            onOpenQuiz={abrirTest}
            onOpenFlashcards={t => { if(t.id==='tema-09') {abrirFlashcardsT9(t);return;} if(t.id==='tema-10') {if(cartasT10Disponibles) setTemaFlashcardsT10(t);return;} if (flashcardsHabilitadas(t, isProfesor)) setSelectedFlashcardsTopic(t); }}
            cartasT10Disponibles={cartasT10Disponibles}
            onOpenCartas={abrirCartas}
            onEditTopic={handleOpenAdminCmsForTopic}
            onOpenAdminCms={() => handleOpenAdminCmsForTopic()}
          />
        )}
        {activeTab === 'practicas' && (
          <PracticasSection
            currentSubTab={practicasSubTab}
            onSubTabChange={sub => navigateTo('practicas', sub)}
          />
        )}
        {activeTab === 'simulador' && <AffinitySimulator />}
        {activeTab === 'admet' && <AdmetCalculator initialDrug={selectedAdmetDrug} />}
        {activeTab === 'glosario' && <GlossarySection glossary={glossary} />}
        {activeTab === 'enlaces' && (
          <ResourceLinksSection
            links={resourceLinks}
            onOpenAdminCms={() => setIsAdminCmsOpen(true)}
          />
        )}
        {activeTab === 'evaluacion' && (
          puedeEvaluarse ? <EvaluationSection onOpenFirSimulator={() => setIsFirModalOpen(true)} /> :
          <div className="qfdos-card" role="status">{accesoOficial?.permitido===false ? 'La evaluación del curso es solo para alumnado matriculado. Los materiales y los tests de práctica siguen disponibles.' : 'Comprobando el acceso a la evaluación. Si no carga, vuelve a iniciar sesión.'}</div>
        )}
        </div>
        </Suspense>
        </LimiteDeError>
      </main>

      {/* Modals */}
      <LimiteDeError zona="esta ventana">
      <Suspense fallback={null}>
      {selectedTopicDetail && !testT9Abierto && !testT10Abierto && !temaFlashcardsT9 && !temaFlashcardsT10 && (
        <TopicDetailModal
          key={selectedTopicDetail.id === 'tema-10' ? `tema-10:${emailMaterialesT10 ?? 'sin-sesion'}:${isProfesor ? 'docente' : 'alumno'}:${actualizarT10}` : undefined}
          topic={conPrivado(selectedTopicDetail)}
          initialTab={topicInitialTab}
          onClose={() => {
            setSelectedTopicDetail(null);
            setTopicInitialTab(undefined);
            setMaterialInicialT10(undefined);
            if (window.location.hash.includes('tema-')) {
              navigateTo('temas', undefined, true);
            }
          }}
          onUpdateTopic={updatedTopic => {
            const limpio = sinPrivado(updatedTopic);
            setTopics(prev => prev.map(t => t.id === limpio.id ? limpio : t));
            setSelectedTopicDetail(conPrivado(limpio));
          }}
          onEditTopicInCms={handleOpenAdminCmsForTopic}
          onOpenQuiz={t => { if (!testHabilitado(t, isProfesor)) return; setSelectedTopicDetail(null); abrirTest(t); }}
          onOpenFlashcards={t => { if (!flashcardsHabilitadas(t, isProfesor)) return; setSelectedTopicDetail(null); setSelectedFlashcardsTopic(t); }}
          onOpenSpotifyPlayer={att => setSelectedSpotifyAttachment(att)}
          libroTema9Disponible={libroT9Disponible}
          onCargarAudioTema9={audioT9Disponible ? solicitarAudioT9 : undefined}
          onAbrirTestTema9={emailTestT9 && revisionTestT9?.email === emailTestT9 ? () => setTestT9Abierto(true) : undefined}
          testTema9Evaluado={revisionTestT9?.evaluado}
          onAbrirTestTema10={emailT10 && testT10?.email===emailT10 ? () => setTestT10Abierto(true) : undefined}
          testTema10Evaluado={testT10?.evaluado}
          materialInicialTema10={selectedTopicDetail.id === 'tema-10' ? materialInicialT10 : undefined}
          onConsumirMaterialInicialTema10={() => setMaterialInicialT10(undefined)}
          onReintentarTestTema10={emailT10 ? () => setActualizarT10(n=>n+1) : undefined}
          estadoPermisoTestT9={emailTestT9&&estadoPermisoTestT9?.email===emailTestT9 ? estadoPermisoTestT9.fase : undefined}
          estadoPermisoFichasT9={emailTestT9&&estadoPermisoFichasT9?.email===emailTestT9 ? estadoPermisoFichasT9.fase : undefined}
          onReintentarPermisoTestT9={()=>setReintentoTestT9(n=>n+1)}
          onReintentarPermisoFichasT9={()=>setReintentoFichasT9(n=>n+1)}
          onAbrirFlashcardsDocenteTema9={flashcardsT9Listas ? () => abrirFlashcardsT9(selectedTopicDetail) : undefined}
          onAbrirFlashcardsTema10={emailMaterialesT10 && (cartasT10Disponibles || isProfesor) ? () => setTemaFlashcardsT10(selectedTopicDetail) : undefined}
          onAbrirCartasTema10={emailMaterialesT10 && (cartasT10Disponibles || isProfesor) ? () => { setCartasTema(10); setCartasT10DesdeFicha(true); setIsCartasModalOpen(true); } : undefined}
          onReintentarAudioPrivado={selectedTopicDetail.id === 'tema-09' ? solicitarAudioT9 : () => setIntentoAudioT7(n => n + 1)}
          onOpenAdmet={handleOpenAdmet}
        />
      )}
      {testT9Abierto && revisionTestT9 && revisionTestT9.email === emailTestT9 && (
        <Tema9TestModal esDocente={isProfesor} revision={revisionTestT9.rev} evaluado={revisionTestT9.evaluado} nombre={user?.name || ''} correo={emailTestT9} onClose={() => setTestT9Abierto(false)} />
      )}
      {testT10Abierto && testT10 && emailT10 && testT10.email===emailT10 && (
        <Tema10TestModal esDocente={isProfesor} revision={testT10.rev} evaluado={testT10.evaluado} nombre={user?.name || ''} correo={emailT10} onClose={()=>setTestT10Abierto(false)}/>
      )}
      {selectedQuizTopic && (
        <QuizModal topic={selectedQuizTopic} permitirRegistro={puedeEvaluarse} onClose={() => setSelectedQuizTopic(null)} />
      )}
      {eleccionTest && modelosDocente[eleccionTest.id] && (
        <div className="modal-overlay" onClick={() => setEleccionTest(null)}>
          <div className="modal-container" style={{ maxWidth: '460px', width: '95%' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3 style={{ margin: 0, fontSize: '1.05rem' }}>{eleccionTest.number} · Test</h3></div>
            <div className="modal-body" style={{ display: 'grid', gap: '10px' }}>
              <button className="btn btn-primary" onClick={() => { const t = eleccionTest; setEleccionTest(null); setSelectedQuizTopic(t); }}>Tests publicados (alumnado)</button>
              <button className="btn btn-teal" onClick={() => { const t = eleccionTest; setEleccionTest(null); setModeloDocenteAbierto({ topic: t, datos: modelosDocente[t.id] }); }}>Modelo de examen (solo docente)</button>
              <button className="btn btn-outline" onClick={() => setEleccionTest(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {esperaModelo && (
        <div className="modal-overlay" onClick={cancelarEsperaModelo}>
          <div className="modal-container" style={{ maxWidth: '460px', width: '95%' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3 style={{ margin: 0, fontSize: '1.05rem' }}>{esperaModelo.topic.number} · Modelos de examen (solo docente)</h3></div>
            <div className="modal-body" style={{ display: 'grid', gap: '10px' }} role="status" aria-live="polite">
              <p style={{ margin: 0 }}>
                {esperaModelo.error
                  ? 'No se han podido cargar los modelos privados: la sesión de docente ha caducado o el servidor no ha respondido a tiempo.'
                  : 'Cargando los modelos privados…'}
              </p>
              {esperaModelo.error && <button className="btn btn-teal" onClick={() => void abrirModeloDocente(esperaModelo.topic)}>Reintentar</button>}
              <button className="btn btn-outline" onClick={cancelarEsperaModelo}>{esperaModelo.error ? 'Cerrar' : 'Cancelar'}</button>
            </div>
          </div>
        </div>
      )}
      {modeloDocenteAbierto && (
        <TestPrivadoModal datos={modeloDocenteAbierto.datos} nombreTema={`${modeloDocenteAbierto.topic.number} · ${modeloDocenteAbierto.topic.title}`} etiquetaTema={`Tema ${Number(modeloDocenteAbierto.topic.id.slice(-2))}`} onClose={() => setModeloDocenteAbierto(null)} />
      )}
      {testPrivadoAbierto && privadoT7 && (
        <TestPrivadoModal datos={privadoT7} onClose={() => setTestPrivadoAbierto(false)} />
      )}
      {temaFlashcardsT9 && flashcardsT9Listas && (
        <Tema9FlashcardsModal key={emailTestT9} topic={temaFlashcardsT9} estudio={!isProfesor} onClose={()=>setTemaFlashcardsT9(null)} />
      )}
      {temaFlashcardsT10 && emailMaterialesT10 && (cartasT10Disponibles || isProfesor) && (
        <Tema10FlashcardsModal key={emailMaterialesT10} topic={temaFlashcardsT10} estudio={!isProfesor} onClose={()=>setTemaFlashcardsT10(null)} />
      )}
      {selectedFlashcardsTopic && (
        <FlashcardsModal topic={conPrivado(selectedFlashcardsTopic)} privado={!!privadoT7 && selectedFlashcardsTopic.id === 'tema-07'} onClose={() => setSelectedFlashcardsTopic(null)} />
      )}
      {selectedSpotifyAttachment && (
        <SpotifyPlayerModal attachment={selectedSpotifyAttachment} onClose={() => setSelectedSpotifyAttachment(null)} />
      )}
      {isDirect3DModalOpen && (
        <Model3DViewerModal
          onClose={() => {
            setIsDirect3DModalOpen(false);
            if (window.location.hash.includes('3d') || window.location.hash.includes('nachr') || window.location.hash.includes('modelo')) {
              window.history.pushState(null, '', '#/temario/tema-01');
            }
          }}
          modelTitle="Receptor Nicotínico de Acetilcolina (nAChR)"
        />
      )}

      {isSearchOpen && (
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        topics={topics}
        glossary={glossary}
        onSelectTopic={topic => { setSelectedTopicDetail(topic); navigateTo('temas', topic.id); }}
        onNavigateToTab={(tab: any) => navigateTo(tab)}
        onOpenNotesGenerator={() => {}}
        onOpenExamGenerator={() => setIsExamGeneratorOpen(true)}
        onOpenDrugSearch={() => setIsDrugSearchOpen(true)}
        onOpenAdmet={handleOpenAdmet}
      />
      )}

      {isDrugSearchOpen && (
      <DrugSearchModal
        isOpen={isDrugSearchOpen}
        onClose={() => setIsDrugSearchOpen(false)}
        topics={topics}
        onSelectTopic={topic => { setSelectedTopicDetail(topic); navigateTo('temas', topic.id); }}
        onNavigateToTab={(tab: any) => navigateTo(tab)}
        onOpenAdmet={handleOpenAdmet}
      />
      )}

      {isProfesor && isExamGeneratorOpen && (
        <ExamGeneratorModal
          topics={topics}
          onClose={() => setIsExamGeneratorOpen(false)}
          onQuestionsAddedToTopic={handleQuestionsAddedToTopic}
        />
      )}
      {isFirModalOpen && (
      <FirSimulatorModal
        isOpen={isFirModalOpen}
        onClose={() => {
          setIsFirModalOpen(false);
          if (window.location.hash.includes('fir')) {
            window.history.pushState(null, '', '#/hub');
          }
        }}
      />
      )}
      {isStudentQuestionOpen && (
        <StudentQuestionModal topics={topics} onClose={() => setIsStudentQuestionOpen(false)} onPendientes={setDudasPendientes} />
      )}
      {/* Admin CMS: only accessible to professor */}
      {isAdminCmsOpen && isProfesor && (
        <AdminCmsModal
          topics={topics}
          announcements={announcements}
          glossary={glossary}
          resourceLinks={resourceLinks}
          onClose={() => setIsAdminCmsOpen(false)}
          onUpdateTopics={setTopics}
          onUpdateAnnouncements={nuevos => { anotarAvisosDescartados(announcements, nuevos); setAnnouncements(nuevos); }}
          onUpdateGlossary={setGlossary}
          onUpdateResourceLinks={nuevos => { anotarEnlacesDescartados(resourceLinks, nuevos); setResourceLinks(nuevos); }}
          publicadoEn={publicadoEn}
          onPublicado={(cuando: string) => setPublicadoEn(cuando)}
          onOpenCartas={() => setIsCartasModalOpen(true)}
          dudasPendientes={dudasPendientes}
          onDudasPendientes={setDudasPendientes}
          initialTab={cmsInitialTab}
          initialEditingTopicId={cmsInitialEditingTopicId}
        />
      )}

      {/* Baraja Coleccionable de Cartas: accesible a todos */}
      {isCartasModalOpen && (
        <CartasDocenteModal
          temaInicial={cartasT10DesdeFicha && isProfesor && emailMaterialesT10 ? 10 : barajasVisibles.includes(cartasTema) ? cartasTema : barajasVisibles[0] ?? 1}
          temasDisponibles={cartasT10DesdeFicha && isProfesor && emailMaterialesT10 && !barajasVisibles.includes(10) ? [...barajasVisibles, 10] : barajasVisibles}
          onClose={() => {
            setIsCartasModalOpen(false);
            setCartasT10DesdeFicha(false);
            if (window.location.hash.includes('cartas')) {
              window.history.pushState(null, '', '#/temas');
            }
          }}
          onOpenAdmet={handleOpenAdmet}
        />
      )}
      </Suspense>
      </LimiteDeError>

      {/* Footer QFDOS UGR */}
      <footer className="qfdos-footer-root">
        <div className="container">
          <div className="qfdos-footer-grid">
            {/* Columna 1: Asignatura y Cátedra */}
            <div className="qfdos-footer-col">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span className="brand-title" style={{ fontSize: '1.1rem' }}>QFDOS</span>
                <span className="qfdos-badge badge-nowrap" style={{ fontSize: '0.62rem' }}>2026/2027</span>
                <span className="qfdos-badge badge-neutral badge-nowrap" style={{ fontSize: '0.62rem' }}>Grupo E</span>
              </div>
              <h4 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 6px 0' }}>
                {QFDOS_INFO.name} ({QFDOS_INFO.code})
              </h4>
              <p style={{ fontSize: '0.8rem', lineHeight: 1.6, margin: 0 }}>
                {QFDOS_INFO.department}<br />
                {QFDOS_INFO.faculty} · {QFDOS_INFO.institution}<br />
                Campus Universitario de Cartuja · Granada (España)
              </p>
              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <span className="qfdos-badge" style={{ fontSize: '0.66rem' }}>
                    QFDOS Structural Affinity v2.0
                  </span>
                </div>
                <div className="ftr-social-line">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram:</span>
                  <a
                    href="https://www.instagram.com/deltaplus.sci"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ftr-social-link"
                    title="DeltaPlus | Organic Chemistry en Instagram"
                  >
                    @deltaplus.sci
                  </a>
                </div>
                {/* NEXUS.LAB Developer Badge Card */}
                <a
                  href="https://nexus-lab-team.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ftr-nexus-card"
                  title="Visitar NEXUS.LAB — Ingeniería Digital & Ciencia Aplicada"
                >
                  <div className="ftr-nexus-icon-box">
                    <svg className="ftr-nexus-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    </svg>
                  </div>
                  <div className="ftr-nexus-info">
                    <span className="ftr-nexus-eyebrow">Desarrollado por</span>
                    <span className="ftr-nexus-title">NEXUS<span className="ftr-nexus-dot">.LAB</span></span>
                    <span className="ftr-nexus-sub">Ingeniería Digital & Ciencia Aplicada</span>
                  </div>
                  <ExternalLink size={14} className="ftr-nexus-arrow" />
                </a>
              </div>
            </div>

            {/* Columna 2: Profesorado Responsable & Coordinación */}
            <div className="qfdos-footer-col">
              <h5 className="qfdos-footer-heading">Profesorado y coordinación</h5>
              <div className="ftr-person">
                <div className="ftr-person-name">Dr. Juan José Díaz-Mochón</div>
                <div className="ftr-person-role">Profesor Titular · Responsable del Grupo E</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <a className="ftr-person-mail" href="mailto:juandiaz@go.ugr.es">juandiaz@go.ugr.es</a>
                  <span style={{ opacity: 0.5, color: 'var(--text-muted)' }}>·</span>
                  <a className="ftr-person-mail" href="mailto:juandiaz@ugr.es">juandiaz@ugr.es</a>
                </div>
              </div>
              <div className="ftr-person" style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="ftr-person-name">Dra. Ana Sousa</div>
                <div className="ftr-person-role">Coordinadora de Prácticas · Gestión de Incidencias</div>
                <a className="ftr-person-mail" href="mailto:ana.sousa@ugr.es">ana.sousa@ugr.es</a>
              </div>
              <p style={{ fontSize: '0.74rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                Tutorías de teoría en Farmacia (Cartuja), GENYO (PTS) o Meet. Incidencias de laboratorio a través de Coordinación de Prácticas.
              </p>
            </div>

            {/* Columna 3: Ponderación Oficial de Evaluación.
                La barra reaparece aquí con el mismo gesto que la regla de
                ocupación de la cabecera: un solo carril, segmentos por peso. */}
            <div className="qfdos-footer-col">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h5 className="qfdos-footer-heading" style={{ margin: 0 }}>Evaluación continua (UGR)</h5>
                <span className="ftr-eval-pct">100 %</span>
              </div>
              <div
                className="ftr-affinity"
                role="img"
                aria-label="Ponderación: examen final 70 %, examen parcial 20 %, prácticas 5 %, trabajos 5 %"
              >
                {PONDERACION.map(s => (
                  <span key={s.label} className={`ftr-affinity-seg is-${s.tone}`} style={{ width: `${s.pct}%` }} />
                ))}
              </div>
              {PONDERACION.map(s => (
                <div key={s.label} className={`ftr-eval-row is-${s.tone}`}>
                  <span className={`ftr-eval-key is-${s.tone}`} aria-hidden="true" />
                  <span className="ftr-eval-label">
                    {s.label}
                    {s.note && <span className="ftr-eval-note">{s.note}</span>}
                  </span>
                  <span className="ftr-eval-pct">{s.pct} %</span>
                </div>
              ))}
            </div>
          </div>

          {/* Subfooter de copyright y acceso institucional */}
          <div className="qfdos-footer-sub">
            <div>
              Universidad de Granada (UGR) · Grado en Farmacia · Asignatura: Química Farmacéutica II (Grupo E)
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span>Acceso: @go.ugr.es / @gmail.com</span>
              <span>•</span>
              <button type="button" className="link-boton" onClick={abrirPreferencias}>Preferencias de cookies</button>
              <span>•</span>
              <span title={`Versión de los datos ${COURSE_DATA_VERSION} · compilada el ${horaCompilacion}`}>
                Plataforma QFDOS v{COURSE_DATA_VERSION} · compilación {horaCompilacion}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
