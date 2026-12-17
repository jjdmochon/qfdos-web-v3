import React, { useState, useEffect, useMemo } from 'react';
import { 
  QfdosTopic, 
  TestQuestion, 
  QuizAttempt, 
  QuizAnswerDetail, 
  QuizRegistrationRecord,
  RETROSINTESIS_TEST_QUESTIONS,
  MODELO_E_TEST_QUESTIONS,
  MODELO_FIR_TEST_QUESTIONS,
  MODELO_A_TEST_QUESTIONS,
  MODELO_B_TEST_QUESTIONS,
  MODELO_C_TEST_QUESTIONS,
  TEMA2_MODELO_1_TEST_QUESTIONS,
  TEMA2_MODELO_2_TEST_QUESTIONS,
  TEMA2_MODELO_3_TEST_QUESTIONS,
  TEMA3_MODELO_1_TEST_QUESTIONS,
  TEMA3_MODELO_2_TEST_QUESTIONS,
  TEMA3_MODELO_3_TEST_QUESTIONS,
  TEMA4_MODELO_1_TEST_QUESTIONS,
  TEMA4_MODELO_2_TEST_QUESTIONS,
  TEMA4_MODELO_3_TEST_QUESTIONS,
  TEMA5_MODELO_1_TEST_QUESTIONS,
  TEMA5_MODELO_2_TEST_QUESTIONS,
  TEMA5_MODELO_3_TEST_QUESTIONS,
  TEMA6_MODELO_1_TEST_QUESTIONS,
  TEMA6_MODELO_2_TEST_QUESTIONS,
  TEMA6_MODELO_3_TEST_QUESTIONS,
  TEMA7_MODELO_1_TEST_QUESTIONS,
  TEMA7_MODELO_2_TEST_QUESTIONS,
  TEMA7_MODELO_3_TEST_QUESTIONS,
  TEMA8_MODELO_1_TEST_QUESTIONS,
  TEMA8_MODELO_2_TEST_QUESTIONS,
  TEMA8_MODELO_3_TEST_QUESTIONS
} from '../data/qfdosData';
import {
  submitAttemptToGoogleSheets,
  getGoogleSheetsUrl,
  setGoogleSheetsUrl,
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  GoogleSheetsSubmissionResult,
  leerCalificaciones,
  MotivoLectura,
  esIntentoDeTest
} from '../services/googleSheetsService';
import { encolarIntento, anotarResultado, intentosPendientes, reenviarPendientes } from '../services/intentosPendientes';
import { useAuth } from '../context/AuthContext';
import { opcionTema6AntesDeResponder } from '../data/tema06OpcionesSinLeyenda';
import { TEMA6_MODELO_4_TEST_QUESTIONS } from '../data/tema06ModeloD';
import { TEMA7_MODELO_4_TEST_QUESTIONS } from '../data/tema07ModeloD';
import { TEMA8_MODELO_4_TEST_QUESTIONS } from '../data/tema08ModeloD';
import { Chem2DDrawer } from './Chem2DDrawer';
import { ImageLightboxModal, LightboxImagePayload } from './ImageLightboxModal';
import { pulsable } from '../utils/a11y';
import { useProtegerSalida } from '../utils/proteccionSalida';
import { OpinionDificultad } from './OpinionDificultad';
import { RevisionRespuestas } from './RevisionRespuestas';
import { 
  X, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  RotateCcw, 
  Award,
  ListChecks,
  BookOpen,
  Maximize2,
  UserCheck,
  User,
  Download,
  Trash2,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  BarChart3,
  UserPlus,
  Printer,
  Settings,
  Copy,
  Check,
  ExternalLink,
  Sheet,
  Send,
  History,
  Sparkles,
  Lightbulb
} from 'lucide-react';

const REGISTRATION_STORAGE_KEY = 'qfdos_test_registration_records';
const LEGACY_STORAGE_KEY = 'qfdos_v2_quiz_attempts';

interface QuizModalProps {
  topic: QfdosTopic;
  onClose: () => void;
  onAttemptCompleted?: (attempt: QuizAttempt) => void;
  permitirRegistro?: boolean;
}

export type QuizModelType = 
  | 'modelo-e' | 'modelo-fir' | 'modelo-a' | 'modelo-b' | 'modelo-c' | 'retrosintesis'
  | 't2-modelo-1' | 't2-modelo-2' | 't2-modelo-3'
  | 't3-modelo-1' | 't3-modelo-2' | 't3-modelo-3'
  | 't4-modelo-1' | 't4-modelo-2' | 't4-modelo-3'
  | 't5-modelo-1' | 't5-modelo-2' | 't5-modelo-3'
  | 't6-modelo-1' | 't6-modelo-2' | 't6-modelo-3' | 't6-modelo-d'
  | 't7-modelo-1' | 't7-modelo-2' | 't7-modelo-3' | 't7-modelo-d'
  | 't8-modelo-1' | 't8-modelo-2' | 't8-modelo-3' | 't8-modelo-d';

/** Modelos del Tema 3 que ve el alumnado en el selector (tarjetas generadas desde esta lista). */
const MODELOS_TEMA3: { id: QuizModelType; n: number | string; titulo: string; etiqueta: string; resumen: string; color: string; fondo: string; tinta: string }[] = [
  {
    id: 't3-modelo-1', n: 1, titulo: 'Dopamina, profármacos y síntesis de neurolépticos', etiqueta: 'Consensuado · Calibrado JEV',
    resumen: 'Apomorfina, levodopa e inhibidores periféricos, biosíntesis de la dopamina, retención por carga, MAO-B y COMT, SAR de fenotiazinas y difenilbutilpiperidinas y síntesis de clorprotixeno, haloperidol y trifluperidol.',
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't3-modelo-2', n: 2, titulo: 'Agonistas, moduladores enzimáticos y síntesis', etiqueta: 'Consolidado · Calibrado JEV',
    resumen: 'Estrategias frente al Parkinson, apomorfina, profármaco doble y retención por carga, SAR de fenotiazinas, isomería E/Z del clorprotixeno, ruta del haloperidol y del trifluperidol y antipsicóticos de segunda generación.',
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't3-modelo-3', n: 3, titulo: 'Estereoquímica, retención en SNC y SAR de antipsicóticos', etiqueta: 'Consolidado · Calibrado JEV',
    resumen: 'Estereoquímica y biosíntesis de la levodopa, depósito de flufenazina, doble profármaco de Bodor, SAR de fenotiazinas y butirofenonas (cloro, carga permanente, pimozida, droperidol) y ruta del trifluperidol.',
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  }
];

/** Modelos del Tema 4 (solo los ve el profesorado mientras el tema siga en «Próximamente»). */
const MODELOS_TEMA4: typeof MODELOS_TEMA3 = [
  {
    id: 't4-modelo-1', n: 1, titulo: 'ISRS, tricíclicos y síntesis de la imipramina', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Fluoxetina, citalopram y sertralina cis, de la clorpromazina a la imipramina y la desipramina, síntesis de la imipramina, numeración del indol, serotonina, MAO, melatonina y la excepción ionotrópica 5-HT3.',
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't4-modelo-2', n: 2, titulo: 'IMAO, triptanes y síntesis de Fischer', etiqueta: 'Consolidado con los apuntes',
    resumen: 'RIMA e IMAO irreversibles, pargilina y moclobemida, SAR del sumatriptán y zolmitriptán, ergolinas, síntesis de Fischer (directa e inversa), arilhidrazinas, reducción del nitrilo, MAO-A y MAO-B, efecto queso y propargilaminas.',
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't4-modelo-3', n: 3, titulo: 'Azapironas, setrones, ciproheptadina y almotriptán', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Buspirona y 1-PP, setrones (de la cocaína al granisetrón y el ondansetrón), síntesis de la ciproheptadina y del almotriptán, aminación reductora, amitriptilina, triptanes y lasmiditán.',
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  }
];

/** Modelos del Tema 5 (solo los ve el profesorado mientras el tema siga en «Próximamente»). */
const MODELOS_TEMA5: typeof MODELOS_TEMA3 = [
  {
    id: 't5-modelo-1', n: 1, titulo: 'Glutamato, SAR de benzodiazepinas, Sternbach y barbitúricos', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Aminoácidos excitadores, GABA-AT y semialdehído succínico, PLP, sustituyentes en C7 y en el fenilo, pKa de los barbitúricos y tiopental, síntesis del diazepam, expansión de Sternbach, retrosíntesis de un barbitúrico, adición de Michael, Eschweiler–Clarke y clorazepato.',
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't5-modelo-2', n: 2, titulo: 'Receptor GABA-A, numeración, Sandberg y síntesis del flurazepam', etiqueta: 'Consolidado con los apuntes',
    resumen: 'GABA y BHE, vigabatrina, arquitectura del GABA-A, configuración de los L-aminoácidos, numeración de la 1,4-benzodiazepina, anillos fusionados en N1–C2, postulado de Sandberg, fármacos Z, demoxepam y nordazepam, flurazepam, malonato y fenobarbital, oxazepam y alopregnanolona.',
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't5-modelo-3', n: 3, titulo: 'Valproato, flumazenil, oxazepam y barbitúricos de acción ultracorta', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Valproato, transaminación, metabolismo del flurazepam, tiopental y barbitúricos N-alquilados, clordiazepóxido, posición 5, flumazenil, lipofilia y duración, ganaxolona, alquilación en N1, secobarbital, oxazepam, ciclación con urea y tiourea y agentes metilantes.',
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  }
];

/** Modelos del Tema 6 (Péptidos como neurotransmisores e hipnoanalgésicos). */
const MODELOS_TEMA6: typeof MODELOS_TEMA3 = [
  {
    id: 't6-modelo-1', n: 1, titulo: 'Morfina, SAR de C3/C6, N-desmetilación, síntesis de petidina y péptidos opioides', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Morfina y centros quirales, fenol C3-OH y alcohol C6-OH, heroína como profármaco, N-desmetilación con cloroformiatos, modelo de Snyder, síntesis de fenilpiperidinas (petidina), péptidos opioides endógenos y analgesia.',
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't6-modelo-2', n: 2, titulo: 'Heroína, farmacóforo opioide, sustituyente 14-OH, morfinanos, cetobemidona y acoplamiento Gi/Go', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Activación de heroína a 6-MAM, modelo de Snyder, N-alilo frente a N-vinilo, sustituyente 14-OH en agonistas/antagonistas, simplificación a morfinanos y benzomorfanos, síntesis de cetobemidona, PAMORA periféricos y transducción Gi/Go.',
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't6-modelo-3', n: 3, titulo: 'Rigidez molecular, orvinoles, benzomorfanos, síntesis de fentanilo y análogos peptídicos DAMGO', etiqueta: 'Consolidado con los apuntes',
    resumen: 'Cicloadición de Diels–Alder en tebaína, adición de Grignard, etorfina y buprenorfina, síntesis de fentanilo por aminación reductora, anilidopiperidinas y carfentanilo, metadona y receptores NMDA/hERG, estabilización de encefalinas (D-Ala2, DAMGO).',
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  },
  {
    id: 't6-modelo-d', n: 'D', titulo: 'SAR, síntesis y biotransformación de opioides', etiqueta: 'Nuevo · Revisado por el profesor',
    resumen: 'Modelo adicional del Tema 6: 5 preguntas de SAR, 5 de síntesis y 5 de biotransformación, con estructuras en el enunciado y en las opciones. Se contesta con los apuntes y las diapositivas.',
    color: '#d97706', fondo: 'rgba(217, 119, 6, 0.05)', tinta: '#b45309'
  }
];

/** Modelos del Tema 7 (Sistema histaminérgico). */
const MODELOS_TEMA7: typeof MODELOS_TEMA3 = [
  {
    id: 't7-modelo-1', n: 1, titulo: 'Antihistamínicos H₁, Síntesis de antihistamínicos, Biosíntesis y almacenamiento', etiqueta: 'Revisado por el profesor',
    resumen: "Antihistamínicos H₁, Síntesis de antihistamínicos, Biosíntesis y almacenamiento, Tautomería del anillo de imidazol, Segunda generación, Antagonistas H₂, Los cuatro receptores, Propilaminas, H₁ frente a H₂.",
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't7-modelo-2', n: 2, titulo: 'Tautomería del anillo de imidazol, Antagonistas H₂, Los cuatro receptores', etiqueta: 'Revisado por el profesor',
    resumen: "Tautomería del anillo de imidazol, Antagonistas H₂, Los cuatro receptores, Síntesis de antihistamínicos, Etilendiaminas, Primera generación, Conformación, Segunda generación, De la tiourea a la cianoguanidina.",
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't7-modelo-3', n: 3, titulo: 'Antagonistas H₂, Síntesis de antihistamínicos, Biosíntesis y almacenamiento', etiqueta: 'Revisado por el profesor',
    resumen: "Antagonistas H₂, Síntesis de antihistamínicos, Biosíntesis y almacenamiento, Tautomería del anillo de imidazol, Primera generación, Segunda generación, Los cuatro receptores.",
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  },
  {
    id: 't7-modelo-d', n: 'D', titulo: 'SAR, síntesis y biosíntesis en el sistema histaminérgico', etiqueta: 'Nuevo · Revisado por el profesor',
    resumen: 'Modelo adicional del Tema 7: 4 preguntas de SAR, 7 de síntesis y 4 de biosíntesis y metabolismo, con estructuras en el enunciado y en las opciones. Se contesta con los apuntes y las diapositivas.',
    color: '#d97706', fondo: 'rgba(217, 119, 6, 0.05)', tinta: '#b45309'
  }
];

/** Modelos del Tema 8 (Sistema renina-angiotensina). */
const MODELOS_TEMA8: typeof MODELOS_TEMA3 = [
  {
    id: 't8-modelo-1', n: 1, titulo: 'Anhidrasa carbónica, Profármacos, Diseño de los IECA', etiqueta: 'Revisado por el profesor',
    resumen: "Anhidrasa carbónica, Sistema renina-angiotensina, Peptidasas y estereoquímica, Diseño de los IECA, Profármacos, Síntesis, Novedades del eje SRAA. 15 preguntas con estructuras.",
    color: 'var(--navy)', fondo: 'rgba(30, 58, 138, 0.05)', tinta: 'var(--navy-ink)'
  },
  {
    id: 't8-modelo-2', n: 2, titulo: 'Diseño de los IECA, Anhidrasa carbónica, Síntesis', etiqueta: 'Revisado por el profesor',
    resumen: "Diseño de los IECA, Anhidrasa carbónica, Sistema renina-angiotensina, Peptidasas y estereoquímica, Profármacos, Síntesis, Novedades del eje SRAA. 15 preguntas con estructuras.",
    color: 'var(--teal)', fondo: 'rgba(13, 148, 136, 0.05)', tinta: 'var(--teal-ink)'
  },
  {
    id: 't8-modelo-3', n: 3, titulo: 'Diseño de los IECA, Anhidrasa carbónica, Síntesis', etiqueta: 'Revisado por el profesor',
    resumen: "Diseño de los IECA, Anhidrasa carbónica, Síntesis, Profármacos, Sistema renina-angiotensina, Peptidasas y estereoquímica, Novedades del eje SRAA. 15 preguntas con estructuras.",
    color: '#8b5cf6', fondo: 'rgba(139, 92, 246, 0.05)', tinta: '#6d28d9'
  },
  {
    id: 't8-modelo-d', n: 'D', titulo: 'Síntesis, Anhidrasa carbónica, Peptidasas y estereoquímica', etiqueta: 'Nuevo · Revisado por el profesor',
    resumen: 'Modelo adicional del Tema 8: 4 preguntas de síntesis y el resto repartidas entre anhidrasa carbónica, peptidasas, IECA, profármacos, SRAA y novedades, con estructuras en el enunciado y en las opciones.',
    color: '#d97706', fondo: 'rgba(217, 119, 6, 0.05)', tinta: '#b45309'
  }
];

const MODELOS_TEMAS_TEST = [...MODELOS_TEMA3, ...MODELOS_TEMA4, ...MODELOS_TEMA5, ...MODELOS_TEMA6, ...MODELOS_TEMA7, ...MODELOS_TEMA8];

export const QuizModal: React.FC<QuizModalProps> = ({
  topic,
  onClose,
  onAttemptCompleted,
  permitirRegistro = true
}) => {
  const { user, isProfesor } = useAuth();

  // Model Selection State
  const [selectedModel, setSelectedModel] = useState<QuizModelType>(
    topic.id === 'tema-02' ? 't2-modelo-1' : topic.id === 'tema-03' ? 't3-modelo-1' : topic.id === 'tema-04' ? 't4-modelo-1' : topic.id === 'tema-05' ? 't5-modelo-1' : topic.id === 'tema-06' ? 't6-modelo-1' : topic.id === 'tema-07' ? 't7-modelo-1' : topic.id === 'tema-08' ? 't8-modelo-1' : 'modelo-e'
  );

  useEffect(() => {
    if (topic.id === 'tema-02') {
      setSelectedModel('t2-modelo-1');
    } else if (topic.id === 'tema-03') {
      setSelectedModel('t3-modelo-1');
    } else if (topic.id === 'tema-04') {
      setSelectedModel('t4-modelo-1');
    } else if (topic.id === 'tema-05') {
      setSelectedModel('t5-modelo-1');
    } else if (topic.id === 'tema-06') {
      setSelectedModel('t6-modelo-1');
    } else if (topic.id === 'tema-07') {
      setSelectedModel('t7-modelo-1');
    } else if (topic.id === 'tema-08') {
      setSelectedModel('t8-modelo-1');
    } else if (topic.id === 'tema-01') {
      setSelectedModel('modelo-e');
    }
  }, [topic.id]);

  /**
   * Modo examen.
   *
   * El alumno responde sin ver la correccion ni la explicacion, navega libremente
   * entre preguntas y entrega cuando quiera. El profesor puede desactivarlo para
   * usar el mismo banco en modo estudio, con correccion pregunta a pregunta.
   */
  const [examMode, setExamMode] = useState<boolean>(true);
  const isExamMode = examMode;

  // Compute active question bank dynamically (E, FIR y A para Tema 1; Modelo 1, 2 y 3 para Tema 2)
  const questions: TestQuestion[] = useMemo(() => {
    const isTema1 = topic.id === 'tema-01' || topic.number === 'Tema 01' || (topic.title && topic.title.toLowerCase().includes('acetilcolina'));
    if (isTema1) {
      if (selectedModel === 'modelo-fir') return MODELO_FIR_TEST_QUESTIONS;
      if (selectedModel === 'modelo-a') return MODELO_A_TEST_QUESTIONS;
      if (isProfesor) {
        if (selectedModel === 'modelo-b') return MODELO_B_TEST_QUESTIONS;
        if (selectedModel === 'modelo-c') return MODELO_C_TEST_QUESTIONS;
        if (selectedModel === 'retrosintesis') return RETROSINTESIS_TEST_QUESTIONS;
      }
      return MODELO_E_TEST_QUESTIONS;
    }
    const isTema2 = topic.id === 'tema-02' || topic.number === 'Tema 02' || (topic.title && topic.title.toLowerCase().includes('adrenérgico'));
    if (isTema2) {
      if (selectedModel === 't2-modelo-2') return TEMA2_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't2-modelo-3') return TEMA2_MODELO_3_TEST_QUESTIONS;
      return TEMA2_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-03') {
      if (selectedModel === 't3-modelo-2') return TEMA3_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't3-modelo-3') return TEMA3_MODELO_3_TEST_QUESTIONS;
      return TEMA3_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-04') {
      if (selectedModel === 't4-modelo-2') return TEMA4_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't4-modelo-3') return TEMA4_MODELO_3_TEST_QUESTIONS;
      return TEMA4_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-05') {
      if (selectedModel === 't5-modelo-2') return TEMA5_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't5-modelo-3') return TEMA5_MODELO_3_TEST_QUESTIONS;
      return TEMA5_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-06') {
      if (selectedModel === 't6-modelo-2') return TEMA6_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't6-modelo-3') return TEMA6_MODELO_3_TEST_QUESTIONS;
      if (selectedModel === 't6-modelo-d') return TEMA6_MODELO_4_TEST_QUESTIONS;
      return TEMA6_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-07') {
      if (selectedModel === 't7-modelo-2') return TEMA7_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't7-modelo-3') return TEMA7_MODELO_3_TEST_QUESTIONS;
      if (selectedModel === 't7-modelo-d') return TEMA7_MODELO_4_TEST_QUESTIONS;
      return TEMA7_MODELO_1_TEST_QUESTIONS;
    }
    if (topic.id === 'tema-08') {
      if (selectedModel === 't8-modelo-2') return TEMA8_MODELO_2_TEST_QUESTIONS;
      if (selectedModel === 't8-modelo-3') return TEMA8_MODELO_3_TEST_QUESTIONS;
      if (selectedModel === 't8-modelo-d') return TEMA8_MODELO_4_TEST_QUESTIONS;
      return TEMA8_MODELO_1_TEST_QUESTIONS;
    }
    return topic.testQuestions && topic.testQuestions.length > 0 ? topic.testQuestions : MODELO_E_TEST_QUESTIONS;
  }, [topic, selectedModel, isProfesor]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'quiz' | 'records'>('quiz');

  // Registration State
  const [evaluationMode, setEvaluationMode] = useState<'docente_sesion' | 'alumno_evaluado'>(
    isProfesor ? 'docente_sesion' : 'alumno_evaluado'
  );
  const [studentName, setStudentName] = useState<string>(
    user?.name ? user.name : (isProfesor ? 'Prof. Juan José Díaz-Mochón' : '')
  );
  const [studentEmail, setStudentEmail] = useState<string>(
    user?.email ? user.email : (isProfesor ? 'juandiaz@ugr.es' : '')
  );
  const [isStarted, setIsStarted] = useState<boolean>(false);

  // Quiz Navigation State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<LightboxImagePayload | null>(null);
  const [showFirBonusModal, setShowFirBonusModal] = useState<boolean>(false);

  // Records / Grading Dashboard State
  // Google Sheets Integration State
  const [sheetSubmitStatus, setSheetSubmitStatus] = useState<'idle' | 'sending' | 'sent' | 'sent_unconfirmed' | 'no_url' | 'network_error' | 'sesion_invalida' | 'rechazado'>('idle');
  const ultimoIntentoRef = React.useRef<QuizRegistrationRecord | null>(null);
  const [mensajeRechazo, setMensajeRechazo] = useState('');
  const [avisoCorreccion, setAvisoCorreccion] = useState('');
  const [claveDistinta, setClaveDistinta] = useState(false);

  /**
   * Tras el envío: el servidor corrige por su cuenta y anota SU nota. Si
   * difiere de la que calculó el navegador (claves distintas, por ejemplo tras
   * editar una pregunta), la nota válida es la del servidor y el historial
   * local se ajusta a ella.
   */
  const alTerminarEnvio = (res: GoogleSheetsSubmissionResult) => {
    setSheetSubmitStatus(res.status);
    setMensajeRechazo(res.status === 'rechazado' ? res.message : '');
    const intento = ultimoIntentoRef.current;
    if (intento) anotarResultado(intento.id, res);
    if (res.verificacionPendiente) {
      setAvisoCorreccion('Nota registrada. Las claves de este test aún no están publicadas: el servidor la verificará en cuanto el profesorado las publique.');
    }
    const c = res.correccionServidor;
    if (!c || !intento || (c.score === intento.score && c.correctCount === intento.correctCount)) return;
    const corregido = { ...intento, score: c.score, correctCount: c.correctCount, totalQuestions: c.totalQuestions };
    ultimoIntentoRef.current = corregido;
    try {
      const guardados: QuizRegistrationRecord[] = JSON.parse(localStorage.getItem(REGISTRATION_STORAGE_KEY) || '[]');
      const ajustados = guardados.map(r => (r.id === intento.id ? corregido : r));
      localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(ajustados));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(ajustados));
    } catch {
      // sin almacenamiento: el aviso de abajo sigue valiendo
    }
    setRecords(prev => prev.map(r => (r.id === intento.id ? corregido : r)));
    setClaveDistinta(true);
    setAvisoCorreccion(`El servidor ha corregido tu intento: ${c.correctCount} de ${c.totalQuestions} aciertos (${c.score} / 10). Esa es la nota que consta.`);
  };

  const reenviarAHoja = () => {
    const intento = ultimoIntentoRef.current;
    if (!intento || !permitirRegistro) return;
    setSheetSubmitStatus('sending');
    submitAttemptToGoogleSheets(intento)
      .then(alTerminarEnvio)
      .catch(() => setSheetSubmitStatus('network_error'));
  };
  const [showSheetsConfig, setShowSheetsConfig] = useState<boolean>(false);
  const [sheetsUrlInput, setSheetsUrlInput] = useState<string>(getGoogleSheetsUrl());
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [urlSaveSuccess, setUrlSaveSuccess] = useState<boolean>(false);

  const [records, setRecords] = useState<QuizRegistrationRecord[]>(() => {
    try {
      const raw = localStorage.getItem(REGISTRATION_STORAGE_KEY)
        ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as QuizRegistrationRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [estadoHistorial, setEstadoHistorial] =
    useState<'local' | 'cargando' | 'sincronizado' | 'sin_conexion'>('local');
  const [motivoHistorial, setMotivoHistorial] = useState<MotivoLectura | null>(null);
  const [recordsFilterTopic, setRecordsFilterTopic] = useState<'current' | 'all'>('current');
  const [recordsSearchQuery, setRecordsSearchQuery] = useState<string>('');
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);

  const syncEnCursoRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const syncAbortControllerRef = React.useRef<AbortController | null>(null);

  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [exitActionType, setExitActionType] = useState<'reset' | 'close'>('reset');

  const cancelarSyncPendiente = () => {
    if (syncAbortControllerRef.current) {
      try {
        syncAbortControllerRef.current.abort();
      } catch {
        /* noop */
      }
      syncAbortControllerRef.current = null;
    }
    syncEnCursoRef.current = false;
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelarSyncPendiente();
    };
  }, []);

  /** Lo guardado en ESTE navegador. */
  const leerRegistrosLocales = (): QuizRegistrationRecord[] => {
    try {
      const raw = localStorage.getItem(REGISTRATION_STORAGE_KEY)
        ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as QuizRegistrationRecord[]) : [];
    } catch (e) {
      console.error('Error loading quiz records', e);
      return [];
    }
  };

  const parseTimestampDate = (ts?: string): Date | null => {
    if (!ts) return null;
    const match = ts.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (match) {
      const [, d, m, y, h, min, s] = match;
      return new Date(Number(y), Number(m) - 1, Number(d), Number(h || 0), Number(min || 0), Number(s || 0));
    }
    const parsed = Date.parse(ts);
    if (!isNaN(parsed)) return new Date(parsed);
    return null;
  };

  const parseTimestampMinutes = (ts?: string): number => {
    const d = parseTimestampDate(ts);
    return d ? Math.floor(d.getTime() / 60000) : 0;
  };

  const formatearFechaVisual = (ts?: string): string => {
    if (!ts) return '';
    const d = parseTimestampDate(ts);
    if (!d) return ts;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  /**
   * Dos intentos son el mismo si coinciden correo, tema y marca temporal
   * (independientemente de si Google Sheets la devuelve como Date o string dd/mm/yyyy).
   */
  const sonMismoIntento = (a: QuizRegistrationRecord, b: QuizRegistrationRecord): boolean => {
    const emailA = (a.studentEmail || '').toLowerCase().trim();
    const emailB = (b.studentEmail || '').toLowerCase().trim();
    if (emailA && emailB && emailA !== emailB) return false;
    if (a.topicId !== b.topicId) return false;

    // Si coinciden en texto literal
    if (a.timestamp && b.timestamp && a.timestamp.trim() === b.timestamp.trim()) return true;

    // Comparación robusta por minutos (con tolerancia de 1 min por desfase horario/servidor)
    const tA = parseTimestampMinutes(a.timestamp);
    const tB = parseTimestampMinutes(b.timestamp);
    if (tA > 0 && tB > 0 && Math.abs(tA - tB) <= 1) {
      if (a.correctCount !== undefined && b.correctCount !== undefined) {
        return a.correctCount === b.correctCount;
      }
      return true;
    }
    return false;
  };

  const fusionar = (
    remotos: QuizRegistrationRecord[],
    locales: QuizRegistrationRecord[]
  ): QuizRegistrationRecord[] => {
    // Si la hoja oficial responde, la fuente de verdad es la hoja remota.
    // Enriquecemos los registros remotos con el answersDetail que tengamos en local.
    const remotosEnriquecidos = remotos.map(rem => {
      const matchLocal = locales.find(loc => sonMismoIntento(rem, loc));
      if (matchLocal && (!rem.answersDetail || rem.answersDetail.length === 0) && matchLocal.answersDetail && matchLocal.answersDetail.length > 0) {
        return { ...rem, answersDetail: matchLocal.answersDetail };
      }
      return rem;
    });

    // Actualizamos localStorage para limpiar huérfanos obsoletos y asegurar paridad entre navegadores
    try {
      localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(remotosEnriquecidos));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(remotosEnriquecidos));
    } catch {
      // cuota del navegador
    }

    return remotosEnriquecidos;
  };

  const loadStoredRecords = () => {
    setRecords(leerRegistrosLocales());
  };

  /**
   * Trae de la hoja los intentos de la cuenta con la que se ha entrado
   * de forma desacoplada y no bloqueante en segundo plano (timeout 8s).
   */
  const sincronizarRegistros = async () => {
    if (syncEnCursoRef.current) return;
    syncEnCursoRef.current = true;
    cancelarSyncPendiente();
    const abortCtrl = new AbortController();
    syncAbortControllerRef.current = abortCtrl;

    try {
      const locales = leerRegistrosLocales();
      const correo = (user?.email || studentEmail || '').trim();

      if (!correo) {
        if (mountedRef.current) {
          setRecords(locales);
          setEstadoHistorial('local');
        }
        return;
      }

      if (mountedRef.current) {
        setEstadoHistorial('cargando');
      }

      // Reenvío de pendientes en background (sin bloquear la carga si falla)
      reenviarPendientes().catch(() => 0);

      // Traer intentos remotos: 20 s y un reintento (la hoja crece y el servidor puede tardar),
      // señal abortable para no colgar la pestaña.
      const lectura = await leerCalificaciones(correo, 20000, abortCtrl.signal);
      const remotos = lectura.registros;

      if (!mountedRef.current || abortCtrl.signal.aborted) return;
      setMotivoHistorial(lectura.motivo ?? null);

      // Si no se ha podido leer la hoja se enseña lo local (nunca una copia vieja de la hoja ni se
      // sobrescribe lo local con ella) y se dice por qué.
      if (remotos === null || lectura.motivo) {
        const enCola = intentosPendientes(correo).filter(p => !locales.some(l => l.id === p.id));
        setRecords([...enCola, ...locales]);
        setEstadoHistorial('sin_conexion');
        return;
      }

      // Un fallo al fusionar o encolar NO es "sin conexión": la lectura ya se hizo.
      try {
        // Intentos de este navegador que no constan en la hoja: pasan a la cola
        const yaEnHoja = (l: QuizRegistrationRecord) => remotos.some(r =>
          (r.idIntento && r.idIntento === l.id) ||
          (r.topicId === l.topicId && (
            (r.timestamp && l.timestamp && r.timestamp.trim() === l.timestamp.trim()) ||
            (parseTimestampMinutes(r.timestamp) > 0 && Math.abs(parseTimestampMinutes(r.timestamp) - parseTimestampMinutes(l.timestamp)) <= 2)
          ))
        );
        const huerfanos = locales.filter(l =>
          l.id.startsWith('rec_') && esIntentoDeTest(l) &&
          (l.answersDetail ?? []).some(a => a.questionId) &&
          (l.studentEmail || '').toLowerCase().trim() === correo.toLowerCase() &&
          !yaEnHoja(l)
        );
        if (huerfanos.length) {
          huerfanos.forEach(h => encolarIntento(h, correo));
          // Lanzamos reenvío en background sin bloquear la UI ni encadenar más awaits
          reenviarPendientes().catch(() => 0);
        }

        const fusionados = fusionar(remotos, locales);
        const enCola = intentosPendientes(correo).filter(p =>
          !fusionados.some(r => (r.idIntento && r.idIntento === p.id) || sonMismoIntento(r, p))
        );
        setRecords([...enCola, ...fusionados]);
      } catch (errFusion) {
        console.warn('[QuizModal] Error al fusionar el historial (la lectura de la hoja fue correcta):', errFusion);
        setRecords(remotos);
      }
      setEstadoHistorial('sincronizado');
    } catch (err: any) {
      if (err?.name === 'AbortError' || abortCtrl.signal.aborted) return;
      console.warn('[QuizModal] Error no bloqueante al sincronizar registros:', err);
      if (mountedRef.current) {
        setEstadoHistorial('sin_conexion');
      }
    } finally {
      if (syncAbortControllerRef.current === abortCtrl) {
        syncAbortControllerRef.current = null;
      }
      syncEnCursoRef.current = false;
    }
  };

  useEffect(() => {
    sincronizarRegistros();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email, isProfesor]);

  // Set default respondent based on role and mode
  useEffect(() => {
    if (isProfesor && evaluationMode === 'docente_sesion') {
      setStudentName(user?.name || 'Prof. Juan José Díaz-Mochón');
      setStudentEmail(user?.email || 'juandiaz@ugr.es');
    } else if (!isProfesor && user) {
      setStudentName(user.name || '');
      setStudentEmail(user.email || '');
    }
  }, [evaluationMode, user, isProfesor]);

  const getModelLabel = (model: QuizModelType, variant: 'badge' | 'full' | 'short' = 'badge'): string => {
    const t3 = MODELOS_TEMAS_TEST.find(m => m.id === model);
    if (t3) {
      if (variant === 'full') return `Modelo ${t3.n}: ${t3.titulo} (15P)`;
      if (variant === 'short') return `Modelo ${t3.n}`;
      return `Modelo ${t3.n} (${t3.titulo})`;
    }
    if (model === 't2-modelo-1') {
      if (variant === 'full') return 'Modelo 1: Clasificación Ahlquist, Síntesis Fries, Farmacóforo β₂, CIP y Eudismia (15P)';
      if (variant === 'short') return 'Modelo 1';
      return 'Modelo 1 (Clasificación, Síntesis y Farmacóforo)';
    }
    if (model === 't2-modelo-2') {
      if (variant === 'full') return 'Modelo 2: Antagonistas, Estereoquímica CIP y Reactividad (15P)';
      if (variant === 'short') return 'Modelo 2';
      return 'Modelo 2 (Antagonistas y CIP)';
    }
    if (model === 't2-modelo-3') {
      if (variant === 'full') return 'Modelo 3: Farmacóforo β₂, Síntesis y Bioisosterismo (15P)';
      if (variant === 'short') return 'Modelo 3';
      return 'Modelo 3 (Farmacóforo β₂ y Síntesis)';
    }
    if (model === 'modelo-e') {
      if (variant === 'full') return 'Modelo E: Examen Oficial 2026/27 - Sin Retrosíntesis (15P)';
      if (variant === 'short') return 'Modelo E';
      return 'Modelo E (Oficial 2026/27)';
    }
    if (model === 'modelo-fir') {
      if (variant === 'full') return 'Modelo FIR: Preguntas Oficiales Convocatorias 2020-2025 (10P)';
      if (variant === 'short') return 'Modelo FIR';
      return 'Modelo FIR (Oficial 2020-2025)';
    }
    if (model === 'modelo-a') {
      if (variant === 'full') return 'Modelo A: Farmacología, MoA y Síntesis Directa (15P)';
      if (variant === 'short') return 'Modelo A';
      return 'Modelo A (Oficial Previo)';
    }
    if (model === 'modelo-b') {
      if (variant === 'full') return 'Modelo B: Diferenciación, Cinética y Síntesis Directa (15P)';
      if (variant === 'short') return 'Modelo B';
      return 'Modelo B (Docente)';
    }
    if (model === 'modelo-c') {
      if (variant === 'full') return 'Modelo C: Catálisis Enzimática, Estereoquímica y Síntesis (15P)';
      if (variant === 'short') return 'Modelo C';
      return 'Modelo C (Docente)';
    }
    if (model === 'retrosintesis') {
      if (variant === 'full') return 'Modelo Retrosíntesis: Desconexiones y Sintones (15P)';
      if (variant === 'short') return 'Retrosíntesis';
      return 'Retrosíntesis (Docente)';
    }
    return 'Examen Oficial';
  };

  const getModelBadgeColor = (model: QuizModelType): string => {
    switch (model) {
      case 't2-modelo-1': return 'var(--navy)';
      case 't2-modelo-2': return 'var(--teal)';
      case 't2-modelo-3': return '#8b5cf6';
      case 't3-modelo-1': return 'var(--navy)';
      case 't3-modelo-2': return 'var(--teal)';
      case 't3-modelo-3': return '#8b5cf6';
      case 't4-modelo-1': return 'var(--navy)';
      case 't4-modelo-2': return 'var(--teal)';
      case 't4-modelo-3': return '#8b5cf6';
      case 't5-modelo-1': return 'var(--navy)';
      case 't5-modelo-2': return 'var(--teal)';
      case 't5-modelo-3': return '#8b5cf6';
      case 't6-modelo-1': return 'var(--navy)';
      case 't6-modelo-2': return 'var(--teal)';
      case 't6-modelo-3': return '#8b5cf6';
      case 't6-modelo-d': return '#d97706';
      case 't7-modelo-1': return 'var(--navy)';
      case 't7-modelo-2': return 'var(--teal)';
      case 't7-modelo-3': return '#8b5cf6';
      case 't7-modelo-d': return '#d97706';
      case 't8-modelo-1': return 'var(--navy)';
      case 't8-modelo-2': return 'var(--teal)';
      case 't8-modelo-3': return '#8b5cf6';
      case 't8-modelo-d': return '#d97706';
      case 'modelo-e': return 'var(--navy)';
      case 'modelo-fir': return 'var(--teal)';
      case 'modelo-b': return '#8b5cf6';
      case 'modelo-c': return '#ea580c';
      case 'retrosintesis': return '#0d9488';
      case 'modelo-a':
      default: return '#2563eb';
    }
  };

  // Asegurar que el alumnado solo acceda a los Modelos permitidos según tema
  useEffect(() => {
    if (isProfesor) return;
    const isTema2 = topic.id === 'tema-02' || topic.number === 'Tema 02' || (topic.title && topic.title.toLowerCase().includes('adrenérgico'));
    if (isTema2) {
      if (selectedModel !== 't2-modelo-1' && selectedModel !== 't2-modelo-2' && selectedModel !== 't2-modelo-3') {
        setSelectedModel('t2-modelo-1');
      }
    } else if (topic.id === 'tema-03') {
      if (!MODELOS_TEMA3.some(m => m.id === selectedModel)) setSelectedModel('t3-modelo-1');
    } else if (topic.id === 'tema-04') {
      if (!MODELOS_TEMA4.some(m => m.id === selectedModel)) setSelectedModel('t4-modelo-1');
    } else if (topic.id === 'tema-05') {
      if (!MODELOS_TEMA5.some(m => m.id === selectedModel)) setSelectedModel('t5-modelo-1');
    } else if (topic.id === 'tema-06') {
      if (!MODELOS_TEMA6.some(m => m.id === selectedModel)) setSelectedModel('t6-modelo-1');
    } else if (topic.id === 'tema-07') {
      if (!MODELOS_TEMA7.some(m => m.id === selectedModel)) setSelectedModel('t7-modelo-1');
    } else if (topic.id === 'tema-08') {
      if (!MODELOS_TEMA8.some(m => m.id === selectedModel)) setSelectedModel('t8-modelo-1');
    } else {
      if (selectedModel !== 'modelo-e' && selectedModel !== 'modelo-fir' && selectedModel !== 'modelo-a') {
        setSelectedModel('modelo-e');
      }
    }
  }, [isProfesor, selectedModel, topic.id]);

  /**
   * Obtiene estadísticas de realización (estado, mejor nota, intentos, última fecha)
   * para un modelo específico del tema actual, contrastando el historial de calificaciones.
   */
  const getModelStats = (model: QuizModelType) => {
    const currentEmail = (studentEmail || user?.email || '').toLowerCase().trim();
    const isTema1 = topic.id === 'tema-01' || topic.number === 'Tema 01' || (topic.title && topic.title.toLowerCase().includes('acetilcolina'));
    const isTema2 = topic.id === 'tema-02' || topic.number === 'Tema 02' || (topic.title && topic.title.toLowerCase().includes('adrenérgico'));

    const matching = records.filter(r => {
      const matchesTopic = r.topicId === topic.id || (isTema1 && (r.topicId === 'tema-1' || !r.topicId || r.topicId === 'tema-01')) || (isTema2 && (r.topicId === 'tema-2' || r.topicId === 'tema-02'));
      if (!matchesTopic) return false;

      // Si no es profesor y hay correo, contrastar correo del alumno
      if (!isProfesor && currentEmail) {
        const rEmail = (r.studentEmail || '').toLowerCase().trim();
        if (rEmail && rEmail !== currentEmail) return false;
      }

      const m = (r.modelName || '').toLowerCase();
      const t3 = MODELOS_TEMAS_TEST.find(x => x.id === model);
      if (t3) { const n = String(t3.n).toLowerCase(); return m.includes(`modelo ${n}`) || m.includes(`modelo-${n}`); }
      if (model === 't2-modelo-1') {
        return m.includes('modelo 1') || m.includes('modelo-1') || (m.includes('adrenérgico') && m.includes('1'));
      }
      if (model === 't2-modelo-2') {
        return m.includes('modelo 2') || m.includes('modelo-2') || (m.includes('adrenérgico') && m.includes('2'));
      }
      if (model === 't2-modelo-3') {
        return m.includes('modelo 3') || m.includes('modelo-3') || (m.includes('adrenérgico') && m.includes('3'));
      }
      if (model === 'modelo-e') {
        return m.includes('modelo e');
      }
      if (model === 'modelo-fir') {
        return m.includes('modelo fir') || m.includes('fir');
      }
      if (model === 'modelo-b') {
        return m.includes('modelo b');
      }
      if (model === 'modelo-c') {
        return m.includes('modelo c');
      }
      if (model === 'retrosintesis') {
        return m.includes('retrosíntesis') || m.includes('retrosintesis');
      }
      if (model === 'modelo-a') {
        // En Tema 1, los intentos iniciales decían 'Modelo A' o no tenían subtipo de modelo
        return m.includes('modelo a') || (!m.includes('modelo e') && !m.includes('modelo fir') && !m.includes('fir') && !m.includes('modelo b') && !m.includes('modelo c') && !m.includes('retrosint') && !m.includes('modelo 1') && !m.includes('modelo 2') && !m.includes('modelo 3'));
      }
      return false;
    });

    if (matching.length === 0) {
      return { completed: false, count: 0, bestScore: null as number | null, lastScore: null as number | null, lastDate: null as string | null };
    }

    const scores = matching.map(r => typeof r.score === 'number' ? r.score : parseFloat(String(r.score)) || 0);
    const bestScore = Math.max(...scores);
    const latest = matching[0];
    const lastScore = typeof latest.score === 'number' ? latest.score : parseFloat(String(latest.score)) || 0;
    const lastDate = latest.timestamp ? formatearFechaVisual(latest.timestamp) : null;

    return {
      completed: true,
      count: matching.length,
      bestScore: Math.round(bestScore * 10) / 10,
      lastScore: Math.round(lastScore * 10) / 10,
      lastDate
    };
  };

  // Un examen empezado y sin entregar se pierde al cerrar: confirmación no bloqueante
  // por el fondo, la X, Escape y botón Salir del Examen
  const enCurso = isStarted && !isCompleted;

  const cerrarConGuarda = () => {
    if (enCurso) {
      setExitActionType('close');
      setShowExitConfirm(true);
      return;
    }
    cancelarSyncPendiente();
    onClose();
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    cancelarSyncPendiente();
    setIsStarted(false);
    handleRestart();
    if (exitActionType === 'close') {
      onClose();
    }
  };

  useProtegerSalida(enCurso);

  if (questions.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Autoevaluación no disponible</h3>
            <button onClick={onClose} className="btn btn-sm btn-outline"><X size={18} /></button>
          </div>
          <div className="modal-body" style={{ textAlign: 'center', padding: '2rem' }}>
            <p>No hay preguntas configuradas para esta unidad todavía.</p>
          </div>
          <div className="modal-footer">
            <button onClick={onClose} className="btn btn-primary">Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ: TestQuestion = questions[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (showExplanation) return;
    setSelectedOption(idx);
    // En modo examen la respuesta queda anotada al instante: el alumno puede
    // volver atras, cambiarla y entregar en cualquier momento.
    if (isExamMode) {
      setAnswers(prev => ({ ...prev, [currentIndex]: idx }));
    }
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setShowExplanation(true);
    setAnswers(prev => ({ ...prev, [currentIndex]: selectedOption }));
  };

  /** Navegacion libre entre preguntas durante el examen. */
  const goToQuestion = (target: number) => {
    if (target < 0 || target >= questions.length) return;
    setCurrentIndex(target);
    const stored = answers[target];
    setSelectedOption(stored === undefined || stored < 0 ? null : stored);
    setShowExplanation(false);
  };

  const answeredCount = questions.reduce(
    (total, _q, idx) => (answers[idx] !== undefined && answers[idx] >= 0 ? total + 1 : total),
    0
  );

  /**
   * Cierra el intento: calcula la nota, la guarda en local y la envia a la hoja
   * oficial de Google Sheets. Se llama tanto al terminar la ultima pregunta como
   * al pulsar «Entregar examen».
   */
  const finalizeAttempt = (finalAnswersMap: { [key: number]: number }) => {
    {
      let correct = 0;

      const answersDetail: QuizAnswerDetail[] = questions.map((q, idx) => {
        const selectedIdx = finalAnswersMap[idx] ?? -1;
        const isOptCorrect = selectedIdx === q.correctIndex;
        if (isOptCorrect) correct++;

        const getOptText = (optIndex: number) => {
          if (optIndex < 0 || optIndex >= q.options.length) return 'Sin respuesta';
          const opt = q.options[optIndex];
          if (typeof opt === 'string') return opt;
          if (opt.revealedName) return `${opt.text} (${opt.revealedName})`;
          return opt.text;
        };

        return {
          questionId: q.id,
          questionNumber: idx + 1,
          questionText: q.question,
          selectedOptionIndex: selectedIdx,
          selectedOptionText: getOptText(selectedIdx),
          correctOptionIndex: q.correctIndex,
          correctOptionText: getOptText(q.correctIndex),
          isCorrect: isOptCorrect,
          explanation: q.explanation
        };
      });

      const finalScore = Number(((correct / questions.length) * 10).toFixed(1));
      const now = new Date();
      const formattedTimestamp = now.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }) + ' ' + now.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const modelDisplayName = getModelLabel(selectedModel, 'full');

      const finalAttempt: QuizRegistrationRecord = {
        id: `rec_${Date.now()}`,
        studentName: studentName.trim() || 'Evaluado sin registrar',
        studentEmail: studentEmail.trim() || (user?.email ?? 'sin-email@ugr.es'),
        studentDni: '',
        evaluator: user?.name ? `${user.name} (Docente)` : 'Dr. Juan José Díaz-Mochón (Docente)',
        evaluationMode: evaluationMode,
        topicId: topic.id,
        topicNumber: topic.number,
        topicTitle: topic.title,
        modelName: modelDisplayName,
        score: finalScore,
        correctCount: correct,
        totalQuestions: questions.length,
        timestamp: formattedTimestamp,
        answersDetail: answersDetail
      };

      if (!permitirRegistro) {
        setAvisoCorreccion('Práctica sin registro en la hoja del curso.');
        setIsCompleted(true);
        return;
      }

      // Save to localStorage under both keys
      try {
        const existingRecords: QuizRegistrationRecord[] = JSON.parse(
          localStorage.getItem(REGISTRATION_STORAGE_KEY) || '[]'
        );
        const updatedRecords = [finalAttempt, ...existingRecords];
        localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(updatedRecords));

        // Legacy compatibility
        localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(updatedRecords));

        setRecords(updatedRecords);
      } catch (e) {
        console.error('Error saving registration record', e);
      }

      if (onAttemptCompleted) {
        onAttemptCompleted(finalAttempt);
      }

      // En cola antes de enviar: si el envío falla o se cierra la pestaña, se reenvía solo
      encolarIntento(finalAttempt, user?.email);

      // Enviar de forma asíncrona a Google Sheets
      ultimoIntentoRef.current = finalAttempt;
      setSheetSubmitStatus('sending');
      setAvisoCorreccion('');
      setClaveDistinta(false);
      submitAttemptToGoogleSheets(finalAttempt)
        .then(alTerminarEnvio)
        .catch((err: any) => {
          console.error('Error enviando a Google Sheets:', err);
          setSheetSubmitStatus('network_error');
        });

      setIsCompleted(true);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finalizeAttempt({ ...answers, [currentIndex]: selectedOption ?? -1 });
    }
  };

  /** Entrega del examen en cualquier momento, con o sin todas las preguntas hechas. */
  const handleSubmitExam = () => {
    const finalAnswersMap: { [key: number]: number } = { ...answers };
    if (selectedOption !== null) {
      finalAnswersMap[currentIndex] = selectedOption;
    }
    const sinResponder = questions.filter((_q, idx) => finalAnswersMap[idx] === undefined || finalAnswersMap[idx] < 0).length;
    const aviso = sinResponder > 0
      ? `Vas a entregar el examen con ${sinResponder} pregunta(s) sin responder, que puntuaran como falladas. ¿Confirmas la entrega?`
      : '¿Confirmas la entrega del examen? La calificacion quedara registrada en la hoja oficial del profesorado.';
    if (!window.confirm(aviso)) return;
    finalizeAttempt(finalAnswersMap);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setAnswers({});
    setIsCompleted(false);
    setSheetSubmitStatus('idle');
  };

  const handleNewStudentEvaluation = () => {
    handleRestart();
    setEvaluationMode('alumno_evaluado');
    setStudentName('');
    setStudentEmail('');
    setIsStarted(false);
    setActiveTab('quiz');
  };

    const handleCopyAppsScriptCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleSaveSheetsUrl = () => {
    setGoogleSheetsUrl(sheetsUrlInput);
    setUrlSaveSuccess(true);
    setTimeout(() => setUrlSaveSuccess(false), 3000);
  };

  const calculateFinalScore = () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    return {
      correct,
      total: questions.length,
      score: ((correct / questions.length) * 10).toFixed(1)
    };
  };

  const handleDeleteRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('¿Confirmas que deseas eliminar este registro de evaluación?')) return;
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    try {
      localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(updated));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Error deleting record', err);
    }
  };

  const handleClearAllRecords = () => {
    const msg = isProfesor
      ? '¿Deseas vaciar el historial de calificaciones en este navegador? Las notas oficiales de la hoja de Google no se borrarán.'
      : '¿Deseas limpiar la caché local de este navegador y resincronizar con la hoja oficial?';
    if (!window.confirm(msg)) return;
    try {
      localStorage.removeItem(REGISTRATION_STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const correo = (user?.email || studentEmail || '').trim().toLowerCase();
      if (correo) {
        localStorage.removeItem(`qfdos_calificaciones_remotas_${correo}`);
      }
    } catch (err) {
      console.error('Error clearing records', err);
    }
    sincronizarRegistros();
  };

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      alert('No hay registros disponibles para exportar.');
      return;
    }

    const headers = [
      'ID Registro',
      'Fecha y Hora',
      'Tema ID',
      'Tema Título',
      'Modelo',
      'Modo Evaluación',
      'Estudiante',
      'Correo Electrónico',
      'Docente Evaluador',
      'Calificación (/10)',
      'Aciertos',
      'Total Preguntas'
    ];

    const rows = filteredRecords.map(r => [
      `"${r.id}"`,
      `"${r.timestamp}"`,
      `"${r.topicId}"`,
      `"${r.topicTitle || topic.title}"`,
      `"${r.modelName || 'Modelo A'}"`,
      `"${r.evaluationMode === 'docente_sesion' ? 'Sesión Docente' : 'Alumno Evaluado'}"`,
      `"${r.studentName.replace(/"/g, '""')}"`,
      `"${r.studentEmail.replace(/"/g, '""')}"`,
      `"${(r.evaluator || user?.name || 'Profesor').replace(/"/g, '""')}"`,
      r.score.toFixed(1),
      r.correctCount,
      r.totalQuestions
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `QFDOS_Calificaciones_${topic.id}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered records for dashboard
  const filteredRecords = useMemo(() => {
    return records.filter(esIntentoDeTest).filter(r => {
      if (recordsFilterTopic === 'current' && r.topicId !== topic.id) {
        return false;
      }
      if (recordsSearchQuery.trim()) {
        const q = recordsSearchQuery.toLowerCase();
        const matchName = r.studentName?.toLowerCase().includes(q);
        const matchEmail = r.studentEmail?.toLowerCase().includes(q);
        return matchName || matchEmail;
      }
      return true;
    });
  }, [records, recordsFilterTopic, topic.id, recordsSearchQuery]);

  // Dashboard Statistics
  const dashboardStats = useMemo(() => {
    if (filteredRecords.length === 0) {
      return { total: 0, avg: '0.0', passCount: 0, passRate: '0%', maxScore: '0.0' };
    }
    const total = filteredRecords.length;
    const sum = filteredRecords.reduce((acc, r) => acc + r.score, 0);
    const avg = (sum / total).toFixed(1);
    const passCount = filteredRecords.filter(r => r.score >= 5.0).length;
    const passRate = ((passCount / total) * 100).toFixed(0) + '%';
    const maxScore = Math.max(...filteredRecords.map(r => r.score)).toFixed(1);
    return { total, avg, passCount, passRate, maxScore };
  }, [filteredRecords]);

  // Model attempt statistics for active user / browser
  const statsE = getModelStats('modelo-e');
  const statsFir = getModelStats('modelo-fir');
  const statsA = getModelStats('modelo-a');
  const statsB = getModelStats('modelo-b');
  const statsC = getModelStats('modelo-c');
  const statsRetro = getModelStats('retrosintesis');
  const statsT2M1 = getModelStats('t2-modelo-1');
  const statsT2M2 = getModelStats('t2-modelo-2');
  const statsT2M3 = getModelStats('t2-modelo-3');
  const currentStats = getModelStats(selectedModel);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) cerrarConGuarda(); }}>
      <div 
        className="modal-container" 
        style={{ 
          maxWidth: activeTab === 'records' ? '920px' : '760px',
          width: '95%',
          transition: 'max-width 0.25s ease'
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="modal-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: 'var(--primary-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--navy-ink)',
              flexShrink: 0
            }}>
              <GraduationCap size={20} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)', margin: 0, lineHeight: 1.3 }}>
                  Autoevaluación: {topic.number} · {topic.title}
                </h3>
                <span className="qfdos-badge quiz-header-badge" style={{ 
                  fontSize: '0.66rem', 
                  background: selectedModel === 'modelo-e' ? 'var(--navy)' : selectedModel === 'modelo-fir' ? 'var(--teal)' : selectedModel === 'modelo-b' ? '#8b5cf6' : selectedModel === 'modelo-c' ? '#ea580c' : selectedModel === 'retrosintesis' ? '#0d9488' : (MODELOS_TEMAS_TEST.find(m => m.id === selectedModel)?.color ?? '#3b82f6'), 
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}>
                  {selectedModel === 'modelo-e' ? 'Modelo E Oficial 26/27' : selectedModel === 'modelo-fir' ? 'Modelo FIR Oficial (10P)' : selectedModel === 'modelo-b' ? 'Modelo B Oficial' : selectedModel === 'modelo-c' ? 'Modelo C Oficial' : selectedModel === 'retrosintesis' ? 'Modelo Retrosíntesis' : /^t[2-8]-/.test(selectedModel) ? getModelLabel(selectedModel, 'short') : 'Modelo A Oficial'}
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0 0', lineHeight: 1.3 }}>
                {selectedModel === 'modelo-fir' ? '10 Preguntas Oficiales FIR' : (isProfesor ? '15 Preguntas Calibradas JEV System-1' : '15 Preguntas')} · Evaluación Continua QFDOS {isProfesor ? '(Modo Profesor)' : '(Portal Alumnado)'}
              </p>
            </div>
          </div>
          <button onClick={cerrarConGuarda} className="btn btn-sm btn-outline" style={{ flexShrink: 0, marginLeft: '8px' }} title="Cerrar ventana (Esc)" aria-label="Cerrar ventana"><X size={18} /></button>
        </div>

        {/* Tab Switcher */}
        <div className="modal-tabs-scroll" style={{ 
          display: 'flex', 
          borderBottom: '1.5px solid var(--border-color)', 
          background: 'var(--surface-raised)',
          padding: '6px 16px 0',
          gap: '8px'
        }}>
          <button
            onClick={() => setActiveTab('quiz')}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: activeTab === 'quiz' ? 'var(--surface)' : 'transparent',
              color: activeTab === 'quiz' ? 'var(--navy-ink)' : 'var(--text-muted)',
              fontWeight: activeTab === 'quiz' ? 800 : 600,
              fontSize: '0.84rem',
              borderRadius: '8px 8px 0 0',
              borderTop: activeTab === 'quiz' ? '3px solid var(--navy)' : '3px solid transparent',
              borderLeft: activeTab === 'quiz' ? '1px solid var(--border-color)' : 'none',
              borderRight: activeTab === 'quiz' ? '1px solid var(--border-color)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <HelpCircle size={15} /> {isProfesor ? 'Test Interactivo (15 Preguntas)' : 'Cuestionario Oficial (15P)'}
          </button>
          <button
            onClick={() => {
              setActiveTab('records');
              loadStoredRecords();
            }}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: activeTab === 'records' ? 'var(--surface)' : 'transparent',
              color: activeTab === 'records' ? 'var(--navy-ink)' : 'var(--text-muted)',
              fontWeight: activeTab === 'records' ? 800 : 600,
              fontSize: '0.84rem',
              borderRadius: '8px 8px 0 0',
              borderTop: activeTab === 'records' ? '3px solid var(--navy)' : '3px solid transparent',
              borderLeft: activeTab === 'records' ? '1px solid var(--border-color)' : 'none',
              borderRight: activeTab === 'records' ? '1px solid var(--border-color)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <BarChart3 size={15} /> {isProfesor ? 'Registro de Calificaciones & Google Sheets' : 'Mis Calificaciones'}
            <span style={{ 
              fontSize: '0.68rem', 
              padding: '1px 6px', 
              borderRadius: '10px', 
              background: activeTab === 'records' ? 'var(--navy)' : 'var(--surface-alt)',
              color: activeTab === 'records' ? '#fff' : 'var(--text-main)',
              fontWeight: 700 
            }}>
              {records.filter(esIntentoDeTest).length}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto', padding: '1.25rem' }}>
          {activeTab === 'quiz' ? (
            /* TAB 1: QUIZ INTERACTIVO */
            <div>
              {!isStarted ? (
                /* PRE-QUIZ: FICHA DE REGISTRO DOCENTE / IDENTIFICACIÓN DEL EVALUADO */
                <div>
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.06) 0%, rgba(13, 148, 136, 0.06) 100%)',
                    border: '1.5px solid var(--border-strong)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem',
                    marginBottom: '1.25rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <UserCheck size={20} color="var(--navy)" />
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-ink)', margin: 0 }}>
                        {isProfesor ? 'Registro de Identificación para la Evaluación' : 'Identificación Oficial del Alumno · Evaluación Continua'}
                      </h4>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                      {isProfesor 
                        ? 'Como docente acreditado, puedes realizar una prueba de validación con tu sesión o registrar la evaluación continua de un alumno. Las calificaciones se sincronizan con Google Sheets.'
                        : 'Introduce tus datos oficiales de la UGR para que tu calificación y respuestas queden debidamente registradas en la hoja oficial de Google Sheets del profesorado y en tu historial personal.'
                      }
                    </p>
                  </div>

                  {/* Selector Docente / Alumno: solo tiene sentido en sesion de profesor */}
                  {isProfesor && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '8px' }}>
                      Modalidad de Evaluación:
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(150px, calc(50% - 1rem))), 1fr))', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setEvaluationMode('docente_sesion');
                          setStudentName('Prof. Juan José Díaz-Mochón');
                          setStudentEmail('juandiaz@ugr.es');
                        }}
                        style={{
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: evaluationMode === 'docente_sesion' ? '2px solid var(--navy)' : '1px solid var(--border-color)',
                          background: evaluationMode === 'docente_sesion' ? 'var(--primary-bg)' : 'var(--surface)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <UserCheck size={18} color={evaluationMode === 'docente_sesion' ? 'var(--navy)' : 'var(--text-muted)'} style={{ marginTop: '2px' }} />
                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-title)' }}>
                            Modo Profesor / Validación
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Acceso a los 4 modelos de examen (B por defecto)
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEvaluationMode('alumno_evaluado');
                          if (user && user.role === 'estudiante') {
                            setStudentName(user.name);
                            setStudentEmail(user.email);
                          } else {
                            setStudentName('');
                            setStudentEmail('');
                          }
                        }}
                        style={{
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: evaluationMode === 'alumno_evaluado' ? '2px solid var(--teal)' : '1px solid var(--border-color)',
                          background: evaluationMode === 'alumno_evaluado' ? 'var(--secondary-bg)' : 'var(--surface)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <UserPlus size={18} color={evaluationMode === 'alumno_evaluado' ? 'var(--teal)' : 'var(--text-muted)'} style={{ marginTop: '2px' }} />
                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-title)' }}>
                            Modo Alumno (Autoevaluación)
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Registro con nombre y correo UGR
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                  )}

                  {/* Formulario de datos */}
                  <div className="qfdos-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', background: 'var(--surface)' }}>
                    <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(150px, calc(50% - 1rem))), 1fr))', gap: '14px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                          Nombre Completo del Evaluado *
                        </label>
                        <input
                          type="text"
                          value={studentName}
                          onChange={e => setStudentName(e.target.value)}
                          placeholder="Ej: García Morales, Elena"
                          className="form-control"
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '0.86rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1.5px solid var(--border-color)'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                          Correo Electrónico (UGR / Institucional)
                        </label>
                        <input
                          type="email"
                          value={studentEmail}
                          onChange={e => setStudentEmail(e.target.value)}
                          placeholder="Ej: elena_gm@correo.ugr.es"
                          className="form-control"
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '0.86rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1.5px solid var(--border-color)'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                          Docente Supervisor
                        </label>
                        <div style={{
                          padding: '8px 12px',
                          fontSize: '0.84rem',
                          background: 'var(--surface-alt)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--text-main)',
                          fontWeight: 600
                        }}>
                          {isProfesor && user?.name ? `${user.name} (Grupo E)` : 'Dr. Juan José Díaz-Mochón (Grupo E)'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Selector de Modelo de Examen (Disponible para Alumnado y Docente) */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                      <label style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-title)', margin: 0 }}>
                        {topic.id === 'tema-01' || topic.id === 'tema-02' || topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' ? 'Selecciona el Modelo de Examen (Modelos Calibrados):' : 'Modelo de Evaluación:'}
                      </label>
                      <span className="qfdos-badge" style={{ 
                        fontSize: '0.68rem', 
                        background: getModelBadgeColor(selectedModel), 
                        color: '#fff',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        {getModelLabel(selectedModel, 'badge')}
                      </span>
                    </div>

                    {topic.id === 'tema-01' && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px', marginBottom: '12px' }}>
                        {/* Tarjeta Modelo E: Oficial 2026/27 (Sin Retrosíntesis) */}
                        <div
                          onClick={() => setSelectedModel('modelo-e')} {...pulsable(() => setSelectedModel('modelo-e'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 'modelo-e' ? '2.5px solid var(--navy)' : '1.5px solid var(--border-color)',
                            background: selectedModel === 'modelo-e' ? 'rgba(30, 58, 138, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 'modelo-e' ? '0 3px 12px rgba(30, 58, 138, 0.12)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--navy-ink)' }}>
                                  Oficial 2026/27 · Sin Retrosíntesis
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--navy-ink)', margin: '2px 0 0 0' }}>
                                  Modelo E (15 Preguntas)
                                </h4>
                              </div>
                              {statsE.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsE.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge badge-amber" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                                  Nuevo · Pendiente
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Biosíntesis ChAT, SAR betanecol, eudismia metacolina, síntesis industrial directa, catálisis Ser/His de AChE, 2-PAM, aging, BHE y tubocurarina (1.4 nm).
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsE.completed ? `${statsE.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 'modelo-e' ? 'var(--navy-ink)' : 'var(--text-muted)' }}>
                              {selectedModel === 'modelo-e' ? '● Seleccionado' : 'Elegir Modelo E'}
                            </strong>
                          </div>
                        </div>

                        {/* Tarjeta Modelo FIR: Preguntas Oficiales Convocatorias 2020-2025 */}
                        <div
                          onClick={() => setSelectedModel('modelo-fir')} {...pulsable(() => setSelectedModel('modelo-fir'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 'modelo-fir' ? '2.5px solid var(--teal)' : '1.5px solid var(--border-color)',
                            background: selectedModel === 'modelo-fir' ? 'rgba(13, 148, 136, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 'modelo-fir' ? '0 3px 12px rgba(13, 148, 136, 0.15)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--teal-ink)' }}>
                                  Oficial Sanidad · FIR 2020–2025
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--teal-ink)', margin: '2px 0 0 0' }}>
                                  Modelo FIR (10 Preguntas)
                                </h4>
                              </div>
                              {statsFir.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsFir.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge badge-teal" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                                  Oficial · 10P FIR
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Preguntas reales de las últimas 6 convocatorias: carbacol y estabilidad metabólica, succinilcolina como análogo blando, atracurio y eliminación de Hofmann, oximas y sarín, rivastigmina, donepezilo y pirenzepina.
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsFir.completed ? `${statsFir.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 'modelo-fir' ? 'var(--teal-ink)' : 'var(--text-muted)' }}>
                              {selectedModel === 'modelo-fir' ? '● Seleccionado' : 'Elegir Modelo FIR'}
                            </strong>
                          </div>
                        </div>

                        {/* Tarjeta Modelo A: Examen Previo */}
                        <div
                          onClick={() => setSelectedModel('modelo-a')} {...pulsable(() => setSelectedModel('modelo-a'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 'modelo-a' ? '2.5px solid var(--navy)' : '1.5px solid var(--border-color)',
                            background: selectedModel === 'modelo-a' ? 'rgba(30, 58, 138, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 'modelo-a' ? '0 3px 12px rgba(30, 58, 138, 0.12)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#2563eb' }}>
                                  Examen Oficial Previo
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--navy-ink)', margin: '2px 0 0 0' }}>
                                  Modelo A (15 Preguntas)
                                </h4>
                              </div>
                              {statsA.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsA.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: 'var(--surface-alt)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                  No realizado
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Fundamentos colinérgicos, receptores muscarínicos y nicotínicos, SAR de agonistas, inhibidores de AChE, reactivadores y síntesis directa de metacolina y betanecol.
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsA.completed ? `${statsA.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 'modelo-a' ? 'var(--navy-ink)' : 'var(--text-muted)' }}>
                              {selectedModel === 'modelo-a' ? '● Seleccionado' : 'Elegir Modelo A'}
                            </strong>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Modelos adicionales de demostración y entrenamiento (Exclusivos para el docente) */}
                    {isProfesor && topic.id === 'tema-01' && (
                      <details style={{ marginBottom: '14px', background: 'var(--surface-alt)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '8px 12px' }}>
                        <summary style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', cursor: 'pointer' }}>
                          Modelos complementarios de demostración docente (Modelos B, C y Retrosíntesis · Solo Profesor)
                        </summary>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: '8px', marginTop: '10px' }}>
                          <button
                            type="button"
                            onClick={() => setSelectedModel('modelo-b')}
                            style={{
                              padding: '10px',
                              borderRadius: 'var(--radius-md)',
                              border: selectedModel === 'modelo-b' ? '2px solid #8b5cf6' : '1px solid var(--border-color)',
                              background: selectedModel === 'modelo-b' ? '#f5f3ff' : 'var(--surface)',
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                              <strong style={{ fontSize: '0.8rem', color: '#7c3aed' }}>Modelo B: Cinética</strong>
                              {statsB.completed && <span className="qfdos-badge" style={{ fontSize: '0.62rem', background: '#059669', color: '#fff' }}>✓ {statsB.bestScore}/10</span>}
                            </div>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>Ionotrópicos vs metabotrópicos, carbamoilación y aging.</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedModel('modelo-c')}
                            style={{
                              padding: '10px',
                              borderRadius: 'var(--radius-md)',
                              border: selectedModel === 'modelo-c' ? '2px solid #ea580c' : '1px solid var(--border-color)',
                              background: selectedModel === 'modelo-c' ? '#fff7ed' : 'var(--surface)',
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                              <strong style={{ fontSize: '0.8rem', color: '#c2410c' }}>Modelo C: Catálisis</strong>
                              {statsC.completed && <span className="qfdos-badge" style={{ fontSize: '0.62rem', background: '#059669', color: '#fff' }}>✓ {statsC.bestScore}/10</span>}
                            </div>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>Tríada catalítica de AChE, eudismia y síntesis neostigmina.</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedModel('retrosintesis')}
                            style={{
                              padding: '10px',
                              borderRadius: 'var(--radius-md)',
                              border: selectedModel === 'retrosintesis' ? '2px solid var(--teal)' : '1px solid var(--border-color)',
                              background: selectedModel === 'retrosintesis' ? 'var(--secondary-bg)' : 'var(--surface)',
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                              <strong style={{ fontSize: '0.8rem', color: 'var(--teal-ink)' }}>Retrosíntesis</strong>
                              {statsRetro.completed && <span className="qfdos-badge" style={{ fontSize: '0.62rem', background: '#059669', color: '#fff' }}>✓ {statsRetro.bestScore}/10</span>}
                            </div>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>Desconexiones C-C, sintones acilo-oxígeno e Ivanov.</p>
                          </button>
                        </div>
                      </details>
                    )}

                    {topic.id === 'tema-02' && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px', marginBottom: '12px' }}>
                        {/* Tarjeta Modelo 1: Biosíntesis, Metabolismo y Agonistas */}
                        <div
                          onClick={() => setSelectedModel('t2-modelo-1')} {...pulsable(() => setSelectedModel('t2-modelo-1'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 't2-modelo-1' ? '2.5px solid var(--navy)' : '1.5px solid var(--border-color)',
                            background: selectedModel === 't2-modelo-1' ? 'rgba(30, 58, 138, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 't2-modelo-1' ? '0 3px 12px rgba(30, 58, 138, 0.12)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--navy-ink)' }}>
                                  Oficial 2026/27 · Modelo B
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--navy-ink)', margin: '2px 0 0 0' }}>
                                  Modelo 1 (15 Preguntas)
                                </h4>
                              </div>
                              {statsT2M1.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsT2M1.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: 'var(--surface-alt)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                  No realizado
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Clasificación de Ahlquist, transposición de Fries, farmacóforo β₂ en salbutamol, isoetarina vs COMT, puente oximetilénico, estereoquímica CIP y eudismia.
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsT2M1.completed ? `${statsT2M1.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 't2-modelo-1' ? 'var(--navy-ink)' : 'var(--text-muted)' }}>
                              {selectedModel === 't2-modelo-1' ? '● Seleccionado' : 'Elegir Modelo 1'}
                            </strong>
                          </div>
                        </div>

                        {/* Tarjeta Modelo 2: Antagonistas, Estereoquímica CIP y Reactividad */}
                        <div
                          onClick={() => setSelectedModel('t2-modelo-2')} {...pulsable(() => setSelectedModel('t2-modelo-2'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 't2-modelo-2' ? '2.5px solid var(--teal)' : '1.5px solid var(--border-color)',
                            background: selectedModel === 't2-modelo-2' ? 'rgba(13, 148, 136, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 't2-modelo-2' ? '0 3px 12px rgba(13, 148, 136, 0.12)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--teal-ink)' }}>
                                  {isProfesor ? 'Oficial 2026/27 · Calibrado JEV' : 'Oficial 2026/27'}
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--teal-ink)', margin: '2px 0 0 0' }}>
                                  Modelo 2 (15 Preguntas)
                                </h4>
                              </div>
                              {statsT2M2.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsT2M2.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: 'var(--surface-alt)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                  No realizado
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Bloqueantes α y β, farmacóforo de ariloxipropanolaminas, cardioselectividad β₁, alquilación irreversible vía ion aziridinio (fenoxibenzamina), estereoquímica CIP y biomarcadores (VMA).
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsT2M2.completed ? `${statsT2M2.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 't2-modelo-2' ? 'var(--teal-ink)' : 'var(--text-muted)' }}>
                              {selectedModel === 't2-modelo-2' ? '● Seleccionado' : 'Elegir Modelo 2'}
                            </strong>
                          </div>
                        </div>

                        {/* Tarjeta Modelo 3: Farmacóforo β₂, Síntesis Orgánica y Bioisosterismo */}
                        <div
                          onClick={() => setSelectedModel('t2-modelo-3')} {...pulsable(() => setSelectedModel('t2-modelo-3'))}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedModel === 't2-modelo-3' ? '2.5px solid #8b5cf6' : '1.5px solid var(--border-color)',
                            background: selectedModel === 't2-modelo-3' ? 'rgba(139, 92, 246, 0.05)' : 'var(--surface)',
                            boxShadow: selectedModel === 't2-modelo-3' ? '0 3px 12px rgba(139, 92, 246, 0.12)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                              <div>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#7c3aed' }}>
                                  {isProfesor ? 'Examen Oficial Previo · Claude Code' : 'Examen Oficial Previo'}
                                </span>
                                <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: '#6d28d9', margin: '2px 0 0 0' }}>
                                  Modelo 3 (15 Preguntas)
                                </h4>
                              </div>
                              {statsT2M3.completed ? (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                  ✓ Realizado · {statsT2M3.bestScore}/10
                                </span>
                              ) : (
                                <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: 'var(--surface-alt)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                  No realizado
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                              Farmacóforo β₂ (Asp113, Ser203/207, Asn293), síntesis orgánica (salbutamol, propranolol, guanetidina), bioisosterismo no clásico, eudismia e interacciones ligando-receptor.
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                            <span>
                              {statsT2M3.completed ? `${statsT2M3.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                            </span>
                            <strong style={{ color: selectedModel === 't2-modelo-3' ? '#7c3aed' : 'var(--text-muted)' }}>
                              {selectedModel === 't2-modelo-3' ? '● Seleccionado' : 'Elegir Modelo 3'}
                            </strong>
                          </div>
                        </div>
                      </div>
                    )}

                    {(topic.id === 'tema-03' || topic.id === 'tema-04' || topic.id === 'tema-05' || topic.id === 'tema-06' || topic.id === 'tema-07' || topic.id === 'tema-08') && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px', marginBottom: '12px' }}>
                        {(topic.id === 'tema-08' ? MODELOS_TEMA8 : topic.id === 'tema-07' ? MODELOS_TEMA7 : topic.id === 'tema-06' ? MODELOS_TEMA6 : topic.id === 'tema-05' ? MODELOS_TEMA5 : topic.id === 'tema-04' ? MODELOS_TEMA4 : MODELOS_TEMA3).map(mod => {
                          const st = getModelStats(mod.id);
                          const activo = selectedModel === mod.id;
                          return (
                            <div
                              key={mod.id}
                              onClick={() => setSelectedModel(mod.id)} {...pulsable(() => setSelectedModel(mod.id))}
                              style={{
                                padding: '14px 16px',
                                borderRadius: 'var(--radius-lg)',
                                border: activo ? `2.5px solid ${mod.color}` : '1.5px solid var(--border-color)',
                                background: activo ? mod.fondo : 'var(--surface)',
                                boxShadow: activo ? '0 3px 12px rgba(30, 58, 138, 0.12)' : 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.2s ease',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between'
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                                  <div>
                                    <span style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: mod.tinta }}>
                                      {isProfesor ? mod.etiqueta : mod.etiqueta.replace(' · Calibrado JEV', '')}
                                    </span>
                                    <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: mod.tinta, margin: '2px 0 0 0' }}>
                                      Modelo {mod.n} (15 Preguntas)
                                    </h4>
                                  </div>
                                  {st.completed ? (
                                    <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#059669', color: '#fff', fontWeight: 700 }}>
                                      ✓ Realizado · {st.bestScore}/10
                                    </span>
                                  ) : (
                                    <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: 'var(--surface-alt)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                      No realizado
                                    </span>
                                  )}
                                </div>
                                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 10px 0', lineHeight: 1.45 }}>
                                  {mod.resumen}
                                </p>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                                <span>
                                  {st.completed ? `${st.count} intento(s) registrado(s) · Repetible` : 'Sin intentos registrados'}
                                </span>
                                <strong style={{ color: activo ? mod.tinta : 'var(--text-muted)' }}>
                                  {activo ? '● Seleccionado' : `Elegir Modelo ${mod.n}`}
                                </strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* SECCIÓN BONUS: Claves Farmacoquímicas Avanzadas del FIR (Solo al elegir Modelo FIR) */}
                    {selectedModel === 'modelo-fir' && (
                      <div style={{
                        marginTop: '14px',
                        marginBottom: '8px',
                        border: '1.5px solid #d97706',
                        borderRadius: 'var(--radius-lg)',
                        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(217, 119, 6, 0.04) 100%)',
                        padding: '14px 16px',
                        boxShadow: '0 2px 8px rgba(217, 119, 6, 0.08)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '26px',
                              height: '26px',
                              borderRadius: '6px',
                              background: '#d97706',
                              color: '#fff'
                            }}>
                              <Sparkles size={16} />
                            </span>
                            <div>
                              <strong style={{ fontSize: '0.92rem', color: 'var(--warn-ink)', display: 'block' }}>
                                ⭐ Sección Bonus: Claves Farmacoquímicas Avanzadas del FIR
                              </strong>
                              <span style={{ fontSize: '0.74rem', color: 'var(--warn-ink)' }}>
                                4 conceptos de química médica de alta especialización (evaluados en el FIR y no vistos en las diapositivas del Tema 1)
                              </span>
                            </div>
                          </div>
                          <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#d97706', color: '#fff', fontWeight: 700 }}>
                            Lectura Clave
                          </span>
                        </div>

                        <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', lineHeight: 1.5, margin: '0 0 10px 0' }}>
                          Al auditar las 10 preguntas del Ministerio de Sanidad frente al temario impartido, 5 de ellas requieren fundamentación farmacoquímica avanzada que trasciende las presentaciones de clase. Consulta estas 4 píldoras antes de responder:
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '10px' }}>
                          {/* Píldora 1: Fármacos Blandos (Soft Drugs) */}
                          <div style={{
                            background: 'var(--surface)',
                            border: '1px solid rgba(217, 119, 6, 0.25)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px 12px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <Lightbulb size={14} color="#d97706" />
                              <strong style={{ fontSize: '0.8rem', color: 'var(--warn-ink)' }}>
                                1. Estrategia de Fármaco Blando (Soft Drug)
                              </strong>
                            </div>
                            <p style={{ fontSize: '0.74rem', color: 'var(--text-main)', lineHeight: 1.45, margin: 0 }}>
                              Un <em>fármaco blando</em> (concepto de Nicholas Bodor) es una molécula terapéuticamente activa diseñada con un enlace metabólicamente lábil para sufrir una inactivación predecible y rápida en metabolitos no tóxicos.
                              <br />
                              • <strong>Decametonio → Suxametonio:</strong> La cadena de 10 carbonos (parálisis prolongada irreversible) se sustituye por dos enlaces éster centrales en el suxametonio (succinilcolina), hidrolizables en 5-10 min por butirilcolinesterasa plasmática en colina y succinato inocuos.
                              <br />
                              • <strong>Cetilpiridinio blando:</strong> La inserción de un éster intermedio en la cadena alifática garantiza su destrucción sistémica inmediata si se absorbe, minimizando toxicidad tisular.
                            </p>
                          </div>

                          {/* Píldora 2: Antagonismo Selectivo M1 (Pirenzepina) */}
                          <div style={{
                            background: 'var(--surface)',
                            border: '1px solid rgba(217, 119, 6, 0.25)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px 12px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <Lightbulb size={14} color="#d97706" />
                              <strong style={{ fontSize: '0.8rem', color: 'var(--warn-ink)' }}>
                                2. Selectividad de Subtipo M1 (Pirenzepina)
                              </strong>
                            </div>
                            <p style={{ fontSize: '0.74rem', color: 'var(--text-main)', lineHeight: 1.45, margin: 0 }}>
                              A diferencia de los antimuscarínicos clásicos no selectivos (atropina, escopolamina), la <strong>pirenzepina</strong> fue el primer antagonista con selectividad de subtipo funcional:
                              <br />
                              • <strong>Estructura tricíclica:</strong> Núcleo de piridobenzodiazepina condensada con grupo metilpiperazinilo.
                              <br />
                              • <strong>Doble beneficio farmacoterapéutico:</strong> Bloquea selectivamente los receptores M1 de los ganglios intramurales gástricos inhibiendo la secreción de HCl, mientras que su alta polaridad e hidrofilia impiden el paso de la BHE, evitando los efectos centrales atropánicos.
                            </p>
                          </div>

                          {/* Píldora 3: Cinética Enzimática AChE (Rivastigmina vs Selegilina) */}
                          <div style={{
                            background: 'var(--surface)',
                            border: '1px solid rgba(217, 119, 6, 0.25)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px 12px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <Lightbulb size={14} color="#d97706" />
                              <strong style={{ fontSize: '0.8rem', color: 'var(--warn-ink)' }}>
                                3. Cinética de Inhibición: Carbamatos vs Suicidas
                              </strong>
                            </div>
                            <p style={{ fontSize: '0.74rem', color: 'var(--text-main)', lineHeight: 1.45, margin: 0 }}>
                              En enzimología clínica existen fronteras mecanísticas rigurosas:
                              <br />
                              • <strong>Rivastigmina (Inhibidor Pseudoirreversible / Sustrato de Carbamoilación):</strong> Transfiere covalentemente su grupo carbamato a la Ser-203 de la tríada catalítica de la AChE. La decarbamoilación hidrolítica tarda varias horas en regenerar la enzima libre activa. No es suicida.
                              <br />
                              • <strong>Selegilina (Inhibidor Suicida Genuino / Basado en Mecanismo):</strong> Es procesada por la enzima (MAO-B) como sustrato hasta generar una especie reactiva intermedia que alquila covalentemente e irreversiblemente el cofactor FAD, inactivando la diana para siempre.
                            </p>
                          </div>

                          {/* Píldora 4: Topografía Dual CAS / PAS de la AChE (Donepezilo) */}
                          <div style={{
                            background: 'var(--surface)',
                            border: '1px solid rgba(217, 119, 6, 0.25)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px 12px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <Lightbulb size={14} color="#d97706" />
                              <strong style={{ fontSize: '0.8rem', color: 'var(--warn-ink)' }}>
                                4. Garganta de 20 Å de AChE: CAS y PAS (Donepezilo)
                              </strong>
                            </div>
                            <p style={{ fontSize: '0.74rem', color: 'var(--text-main)', lineHeight: 1.45, margin: 0 }}>
                              La cavidad activa de la acetilcolinesterasa es un profundo desfiladero hidrofóbico de 20 Ångstroms con dos zonas clave de reconocimiento:
                              <br />
                              • <strong>CAS (Sitio Activo Catalítico, base):</strong> Contiene la tríada catalítica Ser-203/His-447/Glu-334 y el residuo de apilamiento pi Trp-86.
                              <br />
                              • <strong>PAS (Sitio Aniónico Periférico, entrada):</strong> Presidido por el Trp-286, responsable del reclutamiento inicial de acetilcolina y de la agregación amiloide.
                              <br />
                              • <strong>Donepezilo:</strong> Inhibidor reversible mixto no covalente de segunda generación que puentea ambos sitios simultáneamente (dimetoxiindanona en PAS con Trp-286 y bencilpiperidina en CAS con Trp-86).
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Selector de Modo: Preparación / Estudio vs Examen Oficial */}
                    <div className="quiz-mode-selector-wrap" style={{
                      marginTop: '12px',
                      padding: '12px 14px',
                      background: 'var(--surface-raised)',
                      border: '1.5px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}>
                      <div style={{ flex: 1, minWidth: 'min(220px, 100%)' }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-title)' }}>
                          Modalidad de Realización:
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {examMode 
                            ? 'Examen evaluable: responde las preguntas sin ver la corrección y entrega al finalizar.' 
                            : 'Preparación y estudio: comprueba cada respuesta de inmediato con su explicación pedagógica.'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => setExamMode(true)}
                          className={examMode ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline'}
                          style={{ fontSize: '0.78rem', fontWeight: 700, padding: '7px 14px', whiteSpace: 'nowrap' }}
                        >
                          Modo Examen
                        </button>
                        <button
                          type="button"
                          onClick={() => setExamMode(false)}
                          className={!examMode ? 'btn btn-sm btn-teal' : 'btn btn-sm btn-outline'}
                          style={{ fontSize: '0.78rem', fontWeight: 700, padding: '7px 14px', whiteSpace: 'nowrap' }}
                        >
                          Modo Preparación / Estudio
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Estado de realización e instrucciones */}
                  <div style={{
                    marginBottom: '1.25rem',
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-lg)',
                    background: currentStats.completed ? 'rgba(16, 185, 129, 0.06)' : 'rgba(30, 58, 138, 0.06)',
                    border: currentStats.completed ? '1.5px solid #059669' : '1.5px solid var(--navy)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      {currentStats.completed ? (
                        <>
                          <CheckCircle2 size={18} color="#059669" />
                          <strong style={{ fontSize: '0.92rem', color: 'var(--ok-ink)' }}>
                            {getModelLabel(selectedModel, 'short')} · Ya Realizado (Mejor Calificación: {currentStats.bestScore}/10)
                          </strong>
                        </>
                      ) : (
                        <>
                          <Clock size={18} color="var(--navy)" />
                          <strong style={{ fontSize: '0.92rem', color: 'var(--navy-ink)' }}>
                            {getModelLabel(selectedModel, 'short')} · Pendiente de Realización
                          </strong>
                        </>
                      )}
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.81rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
                      {examMode ? (
                        <>
                          <li><strong>Modo Examen:</strong> respondes sin ver la corrección durante la prueba; puedes navegar libremente entre las {questions.length} preguntas y cambiar respuestas en cualquier momento.</li>
                          <li>Puedes entregar cuando quieras; las preguntas no respondidas computan como no acertadas.</li>
                          <li>Al entregar, tu calificación y el desglose de respuestas se registran de inmediato en la hoja oficial de Google Sheets del profesorado y en tu pestaña de «Mis Calificaciones».</li>
                        </>
                      ) : (
                        <>
                          <li><strong>Modo Preparación / Estudio:</strong> compruebas cada respuesta al instante tras marcarla y accedes a la justificación teórica y distractor por distractor.</li>
                          <li>Avanzas paso a paso afianzando conceptos clave antes de someterte al examen evaluable oficial.</li>
                          <li>Al terminar las {questions.length} preguntas obtendrás tu balance formativo global y podrás repetir tantas veces como necesites.</li>
                        </>
                      )}
                      {currentStats.completed ? (
                        <li style={{ color: 'var(--ok-ink)', fontWeight: 700 }}>
                          Tienes {currentStats.count} intento(s) registrado(s){currentStats.lastDate ? ` (último: ${currentStats.lastDate})` : ''}. Puedes volver a realizar este modelo: el nuevo intento se añadirá a tu expediente sin borrar tus notas anteriores.
                        </li>
                      ) : (
                        <li style={{ color: 'var(--navy-ink)', fontWeight: 700 }}>
                          Este modelo aún no ha sido completado con tus datos en la plataforma.
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Banner de resumen del examen */}
                  <div className="quiz-banner-container" style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-alt)',
                    border: '1px solid var(--border-color)',
                    marginBottom: '1.5rem',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 'min(220px, 100%)' }}>
                      <span className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-ink)', flexShrink: 0 }}>
                        {questions.length}
                      </span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                        <strong>
                          {getModelLabel(selectedModel, 'badge')}:
                        </strong>{' '}
                        {MODELOS_TEMAS_TEST.some(m => m.id === selectedModel)
                          ? `${isProfesor ? '15 preguntas calibradas JEV' : '15 preguntas'}: ${MODELOS_TEMAS_TEST.find(m => m.id === selectedModel)!.resumen}`
                          : selectedModel === 't2-modelo-1'
                          ? '15 preguntas calibradas Modelo B: clasificación de Ahlquist, transposición de Fries, farmacóforo β₂ en salbutamol, isoetarina vs COMT, puente oximetilénico, estereoquímica CIP y eudismia.'
                          : selectedModel === 't2-modelo-2'
                          ? `${isProfesor ? '15 preguntas calibradas JEV System-1' : '15 preguntas'}: bloqueantes α y β, farmacóforo de ariloxipropanolaminas, cardioselectividad β₁, alquilación irreversible vía ion aziridinio (fenoxibenzamina) y estereoquímica CIP.`
                          : selectedModel === 't2-modelo-3'
                          ? `${isProfesor ? '15 preguntas calibradas Claude Code' : '15 preguntas'}: farmacóforo β₂ (Asp113, Ser203/207, Asn293), síntesis orgánica de salbutamol, propranolol y guanetidina, bioisosterismo no clásico y eudismia.`
                          : selectedModel === 'modelo-e'
                          ? `${isProfesor ? '15 preguntas calibradas JEV System-1' : '15 preguntas'} (sin retrosíntesis): biosíntesis ChAT, SAR betanecol, eudismia metacolina, síntesis industrial directa, catálisis Ser/His de AChE, 2-PAM, aging, BHE y tubocurarina (1.4 nm).`
                          : selectedModel === 'modelo-fir'
                          ? '10 preguntas reales de exámenes del Ministerio de Sanidad (2020-2025): estabilidad de carbamatos, suxametonio/cetilpiridinio como fármacos blandos, atracurio y Hofmann, oximas y reactivación de AChE, donepezilo, rivastigmina y pirenzepina.'
                          : selectedModel === 'modelo-b'
                          ? '15 preguntas de diferenciación ionotrópica/metabotrópica, cinética de carbamoilación, envejecimiento de AChE y síntesis de derivados.'
                          : selectedModel === 'modelo-c'
                          ? '15 preguntas de tríada catalítica de AChE, estereoquímica de muscarina, selectividad y síntesis de neostigmina.'
                          : selectedModel === 'retrosintesis'
                          ? '15 preguntas de desconexiones C-C, polaridad de sintones, reactivo de Ivanov, piperidolato y trihexifenidilo.'
                          : '15 preguntas de fundamentos colinérgicos, agonistas y SAR, inhibidores de AChE, reactivadores y síntesis directa de metacolina y betanecol.'}
                      </div>
                    </div>
                    <span className="qfdos-badge badge-teal quiz-banner-badge" style={{ fontSize: '0.72rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      Cero LaTeX Crudo · RDKit 2D
                    </span>
                  </div>

                  {/* Botón de Iniciar */}
                  <div className="quiz-actions-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                    <button onClick={onClose} className="btn btn-outline">
                      Cancelar
                    </button>
                    <button
                      onClick={() => {
                        if (!studentName.trim()) {
                          alert('Por favor, indica tu nombre o el del evaluado antes de comenzar.');
                          return;
                        }
                        cancelarSyncPendiente();
                        setIsStarted(true);
                        handleRestart();
                      }}
                      className="btn btn-primary"
                      style={{ padding: '10px 24px', fontSize: '0.92rem', fontWeight: 700 }}
                    >
                      {currentStats.completed ? (
                        <>
                          Repetir {getModelLabel(selectedModel, 'short')} ({questions.length} Preguntas · {examMode ? 'Examen' : 'Preparación'}) <RotateCcw size={16} style={{ marginLeft: '6px' }} />
                        </>
                      ) : (
                        <>
                          Comenzar {getModelLabel(selectedModel, 'short')} ({questions.length} Preguntas · {examMode ? 'Examen' : 'Preparación'}) <ArrowRight size={16} style={{ marginLeft: '6px' }} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : !isCompleted ? (
                /* QUIZ EN PROGRESO */
                <div>
                  {/* Respondent Info Bar & Progress Bar */}
                  <div className="quiz-in-progress-user-bar" style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '0.85rem',
                    padding: '6px 12px',
                    background: 'var(--surface-raised)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                      <User size={14} color="var(--navy)" style={{ flexShrink: 0 }} />
                      <span style={{ color: 'var(--text-muted)' }}>Evaluando a:</span>
                      <strong style={{ color: 'var(--text-title)' }}>{studentName}</strong>
                      {studentEmail && (
                        <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          ({studentEmail})
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="qfdos-badge" style={{ 
                        fontSize: '0.68rem', 
                        background: getModelBadgeColor(selectedModel), 
                        color: '#fff',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        {getModelLabel(selectedModel, 'short')} · {isExamMode ? 'Examen' : 'Preparación'}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy-ink)', whiteSpace: 'nowrap' }}>
                        Pregunta {currentIndex + 1} de {questions.length}
                      </span>
                    </div>
                  </div>

                  {/* Navegador de preguntas (modo examen: entrega libre) */}
                  {isExamMode && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexWrap: 'wrap',
                      padding: '8px 10px',
                      marginBottom: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--surface-alt)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '4px' }}>
                        Respondidas {answeredCount} / {questions.length}
                      </span>
                      {questions.map((_q, idx) => {
                        const contestada = answers[idx] !== undefined && answers[idx] >= 0;
                        const activa = idx === currentIndex;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => goToQuestion(idx)}
                            title={contestada ? `Pregunta ${idx + 1} (respondida)` : `Pregunta ${idx + 1} (sin responder)`}
                            className="font-mono"
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              border: activa ? '2px solid var(--navy)' : '1px solid var(--border-color)',
                              background: contestada ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface)',
                              color: contestada ? 'var(--ok-ink)' : 'var(--text-muted)'
                            }}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Badges Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                      {currentQ.badge && (
                        <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: '#3b82f6', color: '#fff' }}>
                          {currentQ.badge}
                        </span>
                      )}
                      {currentQ.block && (
                        <span className="qfdos-badge badge-teal" style={{ fontSize: '0.68rem' }}>
                          {currentQ.block}
                        </span>
                      )}
                      {currentQ.difficulty && (
                        <span className="qfdos-badge badge-amber" style={{ fontSize: '0.68rem' }}>
                          Nivel {currentQ.difficulty}
                        </span>
                      )}
                      {selectedModel === 'modelo-fir' && (
                        <button
                          type="button"
                          onClick={() => setShowFirBonusModal(true)}
                          className="btn btn-sm"
                          style={{
                            padding: '2px 8px',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            borderRadius: '12px',
                            background: '#d97706',
                            color: '#fff',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Abrir Claves Farmacoquímicas Avanzadas del FIR"
                        >
                          <Sparkles size={11} /> Claves Bonus FIR
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      ID: {currentQ.id}
                    </div>
                  </div>

                  {/* Question Text */}
                  <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-title)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                    {currentIndex + 1}. {currentQ.question}
                  </div>

                  {/* Optional Image for Question */}
                  {currentQ.imagePath && (
                    <div 
                      style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        marginBottom: '1rem', 
                        background: '#ffffff', 
                        padding: '10px 14px', 
                        borderRadius: 'var(--radius-md)', 
                        border: '1.5px solid var(--border-color)',
                        cursor: 'zoom-in',
                        position: 'relative',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                      }}
                      onClick={() => {
                        const src = currentQ.imagePath!.startsWith('http') 
                          ? currentQ.imagePath! 
                          : `${import.meta.env.BASE_URL || '/'}${currentQ.imagePath!.replace(/^\//, '')}`;
                        setLightboxImage({
                          src,
                          title: `Pregunta ${currentIndex + 1}: ${currentQ.block || 'Examen'}`,
                          subtitle: currentQ.question,
                          tag: currentQ.badge || 'Figura de Examen'
                        });
                      }}
                      title="Haz clic para ver la figura a pantalla completa"
                    >
                      <img 
                        src={currentQ.imagePath.startsWith('http') ? currentQ.imagePath : `${import.meta.env.BASE_URL || '/'}${currentQ.imagePath.replace(/^\//, '')}`}
                        alt="Figura de la pregunta" 
                        style={{ maxHeight: '200px', maxWidth: '100%', objectFit: 'contain' }} 
                      />
                      <span style={{ marginTop: '6px', fontSize: '0.72rem', color: 'var(--teal-ink)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Maximize2 size={12} /> Clic para ampliar a pantalla completa
                      </span>
                    </div>
                  )}

                  {/* Optional SMILES Structure for Question */}
                  {currentQ.questionSmiles && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                      <Chem2DDrawer
                        smiles={currentQ.questionSmiles}
                        width={260}
                        height={120}
                        stereoLabels={showExplanation}
                        onExpand={(svgUrl) => setLightboxImage({
                          src: svgUrl,
                          title: `Pregunta ${currentIndex + 1}`,
                          subtitle: currentQ.question,
                          tag: 'Estructura Enunciado'
                        })}
                      />
                    </div>
                  )}

                  {/* Estructuras de referencia del enunciado, con su nombre */}
                  {currentQ.questionStructures && currentQ.questionStructures.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '1rem' }}>
                      {currentQ.questionStructures.map(ref => (
                        <figure key={ref.name || ref.smiles} style={{ margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          {ref.imagePath ? (
                            <div
                              style={{
                                background: '#ffffff',
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                cursor: 'zoom-in',
                                boxSizing: 'border-box'
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                const src = ref.imagePath!.startsWith('http') ? ref.imagePath! : `${import.meta.env.BASE_URL || '/'}${ref.imagePath!.replace(/^\//, '')}`;
                                setLightboxImage({
                                  src,
                                  title: ref.name || 'Estructura de referencia',
                                  subtitle: `Pregunta ${currentIndex + 1}: ${currentQ.question}`,
                                  tag: 'Estructura Enunciado'
                                });
                              }}
                              title="Haz clic para ampliar la estructura a pantalla completa"
                            >
                              <img
                                src={ref.imagePath.startsWith('http') ? ref.imagePath : `${import.meta.env.BASE_URL || '/'}${ref.imagePath.replace(/^\//, '')}`}
                                alt={ref.name}
                                style={{ maxHeight: '130px', maxWidth: '240px', objectFit: 'contain' }}
                              />
                              <span style={{ fontSize: '0.64rem', color: 'var(--teal-ink)', fontWeight: 700, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <Maximize2 size={10} /> Clic para ampliar
                              </span>
                            </div>
                          ) : ref.smiles ? (
                            <Chem2DDrawer
                              smiles={ref.smiles}
                              width={220}
                              height={120}
                              stereoLabels={showExplanation}
                              onExpand={(svgUrl) => setLightboxImage({
                                src: svgUrl,
                                title: ref.name || 'Estructura de referencia',
                                subtitle: `Pregunta ${currentIndex + 1}: ${currentQ.question}`,
                                tag: 'Estructura Enunciado'
                              })}
                            />
                          ) : null}
                          <figcaption style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-main)' }}>{ref.name}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* Options List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.25rem' }}>
                    {currentQ.options.map((opt, idx) => {
                      const optText = typeof opt === 'string' ? opt : opt.text;
                      const optSmiles = typeof opt === 'string' ? undefined : opt.smiles;
                      const optImagePath = typeof opt === 'string' ? undefined : opt.imagePath;
                      const optRevealedName = typeof opt === 'string' ? undefined : opt.revealedName;
                      // Tema 6: hasta responder se enseña la copia sin la leyenda del nombre (en examen y en
                      // práctica), sin recortes por CSS; tras responder, el original con el nombre
                      const optImageAntes = optImagePath ? opcionTema6AntesDeResponder(optImagePath) : undefined;
                      const optImageVista = optImageAntes && !showExplanation ? optImageAntes : optImagePath;
                      // Las PNG del Modelo D (…_mD_…) se generaron sin leyenda: no hay franja que tapar ni recortar
                      const sinLeyendaPropia = !!optImagePath && /_mD_/.test(optImagePath);
                      const ocultarPieImagen = isExamMode && !showExplanation && !optImageAntes && !sinLeyendaPropia;

                      let optionBg = 'var(--surface)';
                      let optionBorder = 'var(--border-color)';

                      if (selectedOption === idx) {
                        optionBg = 'var(--primary-bg)';
                        optionBorder = 'var(--navy)';
                      }

                      if (showExplanation) {
                        if (idx === currentQ.correctIndex) {
                          optionBg = 'rgba(16, 185, 129, 0.12)';
                          optionBorder = '#10b981';
                        } else if (selectedOption === idx) {
                          optionBg = 'rgba(239, 68, 68, 0.12)';
                          optionBorder = '#ef4444';
                        }
                      }

                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelectOption(idx)} {...pulsable(() => handleSelectOption(idx), showExplanation)} aria-pressed={selectedOption === idx}
                          style={{
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            border: `1.5px solid ${optionBorder}`,
                            background: optionBg,
                            cursor: showExplanation ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: 0 }}>
                            <span 
                              className="font-mono" 
                              style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: selectedOption === idx ? 'var(--navy)' : 'var(--surface-alt)',
                                color: selectedOption === idx ? '#fff' : 'var(--text-main)',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                flexShrink: 0,
                                marginTop: '2px'
                              }}
                            >
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0 }}>
                              <span style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.45, fontWeight: (optSmiles || optImagePath) ? 600 : 400 }}>
                                {optText}
                              </span>
                              {optImagePath ? (
                                <div
                                  style={{
                                    marginTop: '4px',
                                    padding: '6px 12px',
                                    borderRadius: 'var(--radius-md)',
                                    background: '#ffffff',
                                    border: '1px solid var(--border-color)',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                                    maxWidth: '100%',
                                    overflowX: 'auto',
                                    display: 'inline-flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    cursor: 'zoom-in',
                                    boxSizing: 'border-box'
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const ruta = optImageVista ?? optImagePath;
                                    const src = ruta.startsWith('http') ? ruta : `${import.meta.env.BASE_URL || '/'}${ruta.replace(/^\//, '')}`;
                                    setLightboxImage({
                                      src,
                                      title: showExplanation && optRevealedName ? optRevealedName : (optText || `Opción ${String.fromCharCode(65 + idx)}`),
                                      subtitle: `Pregunta ${currentIndex + 1}`,
                                      tag: `Opción ${String.fromCharCode(65 + idx)}`,
                                      hideBottomLabel: ocultarPieImagen,
                                      hideDownload: isExamMode && !showExplanation
                                    });
                                  }}
                                  title="Haz clic para ampliar la estructura (no selecciona la opción)"
                                >
                                  <div
                                    style={{
                                      position: 'relative',
                                      display: 'inline-flex',
                                      flexDirection: 'column',
                                      alignItems: 'center',
                                      overflow: 'hidden'
                                    }}
                                  >
                                    <img
                                      src={(optImageVista ?? optImagePath).startsWith('http') ? (optImageVista ?? optImagePath) : `${import.meta.env.BASE_URL || '/'}${(optImageVista ?? optImagePath).replace(/^\//, '')}`}
                                      alt={showExplanation && optRevealedName ? optRevealedName : (optText || `Opción ${String.fromCharCode(65 + idx)}`)}
                                      style={{
                                        maxHeight: '110px',
                                        maxWidth: '240px',
                                        width: 'auto',
                                        height: 'auto',
                                        objectFit: 'contain',
                                        display: 'block',
                                        ...(ocultarPieImagen ? {
                                          clipPath: 'inset(0 0 13% 0)'
                                        } : {})
                                      }}
                                    />
                                    {ocultarPieImagen && (
                                      <div
                                        style={{
                                          position: 'absolute',
                                          bottom: 0,
                                          left: 0,
                                          right: 0,
                                          height: '14%',
                                          background: '#ffffff',
                                          pointerEvents: 'none'
                                        }}
                                      />
                                    )}
                                  </div>
                                  <span style={{ fontSize: '0.64rem', color: 'var(--teal-ink)', fontWeight: 700, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <Maximize2 size={10} /> Clic para ampliar
                                  </span>
                                </div>
                              ) : optSmiles ? (
                                <div
                                  style={{
                                    marginTop: '2px',
                                    padding: '4px 8px',
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'var(--surface-alt)',
                                    maxWidth: '100%',
                                    overflowX: 'auto',
                                    display: 'inline-flex',
                                    justifyContent: 'center'
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Chem2DDrawer
                                    smiles={optSmiles}
                                    width={220}
                                    height={95}
                                    bare={true}
                                    stereoLabels={showExplanation}
                                    onExpand={(svgUrl) => setLightboxImage({
                                      src: svgUrl,
                                      title: showExplanation && optRevealedName ? optRevealedName : (optText || `Opción ${String.fromCharCode(65 + idx)}`),
                                      subtitle: `Pregunta ${currentIndex + 1}`,
                                      tag: `Opción ${String.fromCharCode(65 + idx)}`,
                                      hideBottomLabel: isExamMode && !showExplanation
                                    })}
                                  />
                                </div>
                              ) : null}
                              {showExplanation && optRevealedName && (
                                <div style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  color: idx === currentQ.correctIndex ? 'var(--ok-ink)' : 'var(--text-muted)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  marginTop: '2px',
                                  padding: '3px 8px',
                                  borderRadius: 'var(--radius-sm)',
                                  background: idx === currentQ.correctIndex ? 'rgba(16, 185, 129, 0.08)' : 'rgba(100, 116, 139, 0.08)'
                                }}>
                                  <span>Fármaco:</span>
                                  <span>{optRevealedName}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {showExplanation && idx === currentQ.correctIndex && (
                            <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0, marginLeft: '6px' }} />
                          )}
                          {showExplanation && selectedOption === idx && idx !== currentQ.correctIndex && (
                            <AlertCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginLeft: '6px' }} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation Card */}
                  {showExplanation && (
                    <div 
                      className="qfdos-card" 
                      style={{
                        background: selectedOption === currentQ.correctIndex ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                        borderColor: selectedOption === currentQ.correctIndex ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                        padding: '1rem',
                        marginBottom: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <BookOpen size={16} color={selectedOption === currentQ.correctIndex ? '#059669' : '#dc2626'} />
                        <strong style={{ fontSize: '0.88rem', color: selectedOption === currentQ.correctIndex ? 'var(--ok-ink)' : 'var(--bad-ink)' }}>
                          {selectedOption === currentQ.correctIndex ? '¡Respuesta Correcta!' : 'Explicación Pedagógica:'}
                        </strong>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-main)', lineHeight: 1.5, margin: 0 }}>
                        {currentQ.explanation}
                      </p>
                      {selectedModel === 'modelo-fir' && ['t01-fir-03', 't01-fir-07', 't01-fir-08', 't01-fir-09', 't01-fir-10'].includes(currentQ.id) && (
                        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed rgba(217, 119, 6, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontSize: '0.74rem', color: 'var(--warn-ink)', fontWeight: 600 }}>
                            ⭐ Esta pregunta evalúa conceptos avanzados no vistos en las diapositivas de clase.
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowFirBonusModal(true)}
                            className="btn btn-sm"
                            style={{
                              padding: '3px 10px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              background: '#d97706',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <Sparkles size={12} /> Ver Píldora de la Sección Bonus
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* PANTALLA DE RESULTADOS */
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-bg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                    <Award size={34} color="var(--navy-ink)" />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: '4px' }}>
                    ¡Autoevaluación Calibrada Finalizada!
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }} role="status">
                    {sheetSubmitStatus === 'sent'
                      ? 'La calificación y el desglose de respuestas se han registrado en el portal docente.'
                      : sheetSubmitStatus === 'sending'
                        ? 'Enviando la calificación al portal docente…'
                        : 'La calificación queda guardada en este navegador. Revisa abajo el estado del envío al profesor.'}
                  </p>

                  {/* Ficha de Calificación */}
                  {(() => {
                    const stats = calculateFinalScore();
                    const numScore = Number(stats.score);
                    const isAprobado = numScore >= 5.0;
                    return (
                      <div className="qfdos-card" style={{ maxWidth: '420px', margin: '0 auto 1.25rem', padding: '1.25rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
                          Calificación ({topic.title} · {getModelLabel(selectedModel, 'short')} ({questions.length}P) · {isExamMode ? 'Modo Examen' : 'Modo Preparación'}):
                        </div>
                        <div className="font-mono" style={{ fontSize: '2.8rem', fontWeight: 900, color: isAprobado ? 'var(--teal-ink)' : 'var(--accent-red)', lineHeight: 1 }}>
                          {stats.score} <span style={{ fontSize: '1.3rem', color: 'var(--text-muted)' }}>/ 10</span>
                        </div>
                        <div style={{ marginTop: '8px', fontSize: '0.84rem', fontWeight: 700, color: isAprobado ? 'var(--secondary-dark)' : 'var(--accent-red)' }}>
                          {isAprobado ? '✓ APROBADO' : '✗ NO SUPERADO'} · {stats.correct} aciertos de {stats.total} preguntas
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          style={{ marginTop: '10px' }}
                          onClick={() => {
                            const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                            document.getElementById('revision-respuestas')?.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth', block: 'start' });
                          }}
                        >
                          <ListChecks size={15} /> Revisar aciertos y fallos
                        </button>

                        <hr style={{ margin: '12px 0', borderColor: 'var(--border-color)' }} />

                        {/* Metadatos del Evaluado */}
                        <div style={{ fontSize: '0.78rem', textAlign: 'left', color: 'var(--text-main)', lineHeight: 1.6 }}>
                          <div><strong>Evaluado:</strong> {studentName}</div>
                          <div><strong>Correo:</strong> {studentEmail}</div>
                          <div><strong>Docente Responsable:</strong> Dr. Juan José Díaz-Mochón</div>
                          {isProfesor && (
                            <div><strong>Almacenamiento Local:</strong> <span className="font-mono" style={{ fontSize: '0.72rem' }}>qfdos_test_registration_records</span></div>
                          )}
                        </div>

                        {/* Estado de Sincronización Google Sheets */}
                        <div style={{ marginTop: '12px' }}>
                          {sheetSubmitStatus === 'sending' && (
                            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6', color: 'var(--info-ink)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <Clock size={15} /> Sincronizando con la hoja oficial de Google Sheets del docente...
                            </div>
                          )}
                          {sheetSubmitStatus === 'sent' && (
                            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10b981', color: 'var(--ok-ink)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <CheckCircle2 size={16} color="#10b981" /> <span><strong>Sincronizado:</strong> Respuestas y nota volcadas en Google Sheets.</span>
                            </div>
                          )}
                          {sheetSubmitStatus === 'sent_unconfirmed' && (
                            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'var(--semantic-warn-bg)', border: '1px solid var(--accent-amber)', color: 'var(--text-main)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <AlertCircle size={15} color="var(--accent-amber)" />
                              <span><strong>Enviado sin confirmar.</strong> No se ha podido releer la hoja para comprobarlo. El intento queda en cola y se reenviará solo, sin duplicarse.</span>
                              <button type="button" className="btn btn-xs btn-outline" onClick={reenviarAHoja}>Reintentar</button>
                            </div>
                          )}
                          {sheetSubmitStatus === 'no_url' && (
                            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid #f59e0b', color: 'var(--warn-ink)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <AlertCircle size={15} color="#f59e0b" /> <span>Intento guardado localmente en tu historial.</span>
                            </div>
                          )}
                          {sheetSubmitStatus === 'sesion_invalida' && (
                            <div className="status-msg status-msg--bad" role="alert" style={{ justifyContent: 'center' }}>
                              <AlertCircle size={15} /> <span>Tu sesión ha caducado: el intento queda en cola en este navegador. Cierra sesión y vuelve a entrar; se enviará solo.</span>
                              <button type="button" className="btn btn-xs btn-outline" onClick={reenviarAHoja}>Reintentar envío</button>
                            </div>
                          )}
                          {sheetSubmitStatus === 'rechazado' && (
                            <div className="status-msg status-msg--bad" role="alert" style={{ justifyContent: 'center' }}>
                              <AlertCircle size={15} /> <span>{mensajeRechazo}</span>
                              <button type="button" className="btn btn-xs btn-outline" onClick={reenviarAHoja}>Reintentar envío</button>
                            </div>
                          )}
                          {avisoCorreccion && (
                            <div role="status" style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '6px', background: 'var(--semantic-warn-bg)', border: '1px solid var(--accent-amber)', color: 'var(--text-main)', fontSize: '0.78rem', textAlign: 'center' }}>
                              {avisoCorreccion}
                            </div>
                          )}
                          {sheetSubmitStatus === 'network_error' && (
                            <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid #ef4444', color: 'var(--bad-ink)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <AlertCircle size={15} color="#ef4444" /> <span>Sin conexión con la hoja oficial. El intento queda en cola y se enviará solo al recuperar la conexión o al volver a abrir la plataforma.</span>
                              <button type="button" className="btn btn-xs btn-outline" onClick={reenviarAHoja}>Reintentar envío</button>
                            </div>
                          )}
                        </div>

                        {/* Opinión del alumnado sobre la dificultad del test (no es calificación) */}
                        <OpinionDificultad
                          tipo="test"
                          temaId={topic.id}
                          tema={`${topic.number} · ${topic.title}`}
                          detalle={{
                            modelo: selectedModel,
                            nota: String(stats.score),
                            aciertos: String(stats.correct),
                            total: String(stats.total),
                            modo: isExamMode ? 'examen' : 'preparacion'
                          }}
                        />
                      </div>
                    );
                  })()}

                  {/* Aciertos, fallos y respuesta correcta: solo tras entregar */}
                  <RevisionRespuestas questions={questions} answers={answers} claveDistinta={claveDistinta} />

                  {/* Acciones tras el examen */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => {
                        setActiveTab('records');
                        sincronizarRegistros();
                      }}
                      className="btn btn-primary"
                    >
                      <BarChart3 size={15} /> {isProfesor ? 'Ver Registro de Calificaciones' : 'Ver Mis Calificaciones'}
                    </button>
                    {/* Encadenar evaluaciones es cosa del profesorado: un alumno
                        no debe poder abrir un examen a nombre de otra persona. */}
                    {isProfesor && (
                      <button onClick={handleNewStudentEvaluation} className="btn btn-secondary">
                        <UserPlus size={15} /> Evaluar a Otro Alumno
                      </button>
                    )}
                    <button onClick={handleRestart} className="btn btn-outline">
                      <RotateCcw size={15} /> Repetir Intento
                    </button>
                    <button onClick={onClose} className="btn btn-outline">
                      Finalizar & Cerrar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* TAB 2: REGISTRO DE INTENTOS / CALIFICACIONES (DOCENTE) */
            <div>
              {/* Header de controles */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-ink)', margin: '0 0 2px 0' }}>
                    {isProfesor ? 'Historial de Autoevaluaciones Registradas' : 'Mis Evaluaciones Realizadas'}
                  </h4>
                  <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: 0 }}>
                    {isProfesor 
                      ? 'Portal Docente · Consultas, sincronización en Google Sheets y exportación oficial'
                      : <>Intentos registrados a nombre de <span className="font-mono">{user?.email || studentEmail}</span>, entres desde donde entres</>
                    }
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {isProfesor && (
                    <button
                      onClick={() => setShowSheetsConfig(!showSheetsConfig)}
                      className="btn btn-sm btn-secondary"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', fontWeight: 700 }}
                      title="Configurar webhook de Google Sheets para recepción de notas"
                    >
                      <Sheet size={14} /> {showSheetsConfig ? 'Ocultar Google Sheets' : '⚙ Configurar Google Sheets'}
                    </button>
                  )}
                  <button
                    onClick={handleExportCsv}
                    className="btn btn-sm btn-primary"
                    disabled={filteredRecords.length === 0}
                    style={{ fontSize: '0.76rem', fontWeight: 700 }}
                    title="Exportar informe a CSV para Excel"
                  >
                    <Download size={14} /> Exportar CSV
                  </button>
                  <button
                    onClick={handleClearAllRecords}
                    className="btn btn-sm btn-outline"
                    disabled={records.length === 0}
                    style={{ color: 'var(--accent-red)', borderColor: 'var(--accent-red)', fontSize: '0.76rem' }}
                    title={isProfesor ? "Vaciar historial de evaluaciones registradas en este equipo" : "Limpiar caché local y resincronizar con la hoja oficial"}
                  >
                    <Trash2 size={14} /> {isProfesor ? 'Vaciar' : 'Limpiar Caché'}
                  </button>
                </div>
              </div>

              {estadoHistorial !== 'local' && (
                <div
                  style={{
                    marginBottom: '1rem',
                    background: estadoHistorial === 'sin_conexion' ? 'var(--semantic-warn-bg)' : 'var(--semantic-ok-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '9px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.78rem',
                    color: 'var(--text-main)'
                  }}
                >
                  {estadoHistorial === 'cargando' && (
                    <><Clock size={15} /> Recuperando tus intentos del registro del profesor…</>
                  )}
                  {estadoHistorial === 'sincronizado' && (
                    <>
                      <CheckCircle2 size={15} color="var(--accent-emerald)" />
                      <span>Historial completo: incluye los intentos hechos desde otros navegadores.</span>
                      <button
                        onClick={sincronizarRegistros}
                        className="btn btn-sm btn-ghost"
                        style={{ marginLeft: 'auto', fontSize: '0.74rem' }}
                      >
                        Actualizar
                      </button>
                    </>
                  )}
                  {estadoHistorial === 'sin_conexion' && (
                    <>
                      <AlertCircle size={15} color="var(--accent-amber)" />
                      <span>
                        {motivoHistorial === 'sesion_invalida' || motivoHistorial === 'sin_sesion'
                          ? 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar para ver todo tu historial.'
                          : motivoHistorial === 'tiempo'
                            ? 'El registro del profesor tarda más de lo normal en responder.'
                            : 'No se ha podido consultar el registro del profesor.'}
                        {' '}Abajo sólo aparece lo hecho en este navegador. Tus notas siguen registradas.
                      </span>
                      <button
                        onClick={sincronizarRegistros}
                        className="btn btn-sm btn-ghost"
                        style={{ marginLeft: 'auto', fontSize: '0.74rem' }}
                      >
                        Reintentar
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Panel de Configuración de Google Sheets (Solo para Docentes) */}
              {isProfesor && showSheetsConfig && (
                <div style={{
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(30, 58, 138, 0.05) 100%)',
                  border: '1.5px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                  marginBottom: '1.25rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sheet size={18} color="#059669" />
                      <h5 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--ok-ink)', margin: 0 }}>
                        Vincular con Google Sheets (Evaluación Continua Docente)
                      </h5>
                    </div>
                    <button
                      onClick={handleCopyAppsScriptCode}
                      className="btn btn-sm btn-outline"
                      style={{ fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      {copiedCode ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                      {copiedCode ? '¡Código Copiado!' : 'Copiar Google Apps Script'}
                    </button>
                  </div>

                  <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', lineHeight: 1.45, marginBottom: '12px' }}>
                    Cada vez que un estudiante o tú completéis un examen, las respuestas y la calificación se insertarán automáticamente como una fila en tu hoja de Google Sheets.
                  </p>

                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <input
                      type="url"
                      value={sheetsUrlInput}
                      onChange={e => setSheetsUrlInput(e.target.value)}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="form-control"
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        fontSize: '0.8rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1.5px solid var(--border-color)',
                        fontFamily: 'var(--font-mono)'
                      }}
                    />
                    <button
                      onClick={handleSaveSheetsUrl}
                      className="btn btn-sm btn-primary"
                      style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', fontWeight: 700 }}
                    >
                      {urlSaveSuccess ? '¡Guardada ✓!' : 'Guardar URL'}
                    </button>
                  </div>

                  <div style={{ background: 'var(--surface)', padding: '10px 12px', borderRadius: 'var(--radius-md)', fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    <strong>Instrucciones rápidas para el profesor:</strong>
                    <ol style={{ margin: '4px 0 0 16px', padding: 0 }}>
                      <li>Crea una Google Sheet en tu Google Drive (ej: <em>Evaluación QFDOS 2627</em>).</li>
                      <li>Haz clic en <strong>Extensiones &gt; Apps Script</strong>.</li>
                      <li>Borra el código existente, pulsa el botón <strong>Copiar Google Apps Script</strong> de arriba y pégalo. Pulsa Guardar (Ctrl+S).</li>
                      <li>Haz clic en <strong>Implementar &gt; Nueva implementación</strong> &gt; Tipo: <strong>Aplicación web</strong> &gt; Ejecutar como: <strong>Yo</strong> &gt; Quién tiene acceso: <strong>Cualquier persona</strong>.</li>
                      <li>Copia la URL resultante que termina en <code>/exec</code> y pégala en el campo de arriba.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* Estadísticas Resumen */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(130px, 100%), 1fr))', 
                gap: '10px', 
                marginBottom: '1.25rem' 
              }}>
                <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Total Evaluaciones</span>
                  <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-ink)' }}>
                    {dashboardStats.total}
                  </span>
                </div>
                <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Nota Media</span>
                  <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: Number(dashboardStats.avg) >= 5 ? 'var(--teal-ink)' : 'var(--accent-red)' }}>
                    {dashboardStats.avg} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 10</span>
                  </span>
                </div>
                <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Aprobados</span>
                  <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--teal-ink)' }}>
                    {dashboardStats.passCount} ({dashboardStats.passRate})
                  </span>
                </div>
                <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Puntuación Máxima</span>
                  <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-ink)' }}>
                    {dashboardStats.maxScore} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 10</span>
                  </span>
                </div>
              </div>

              {/* Barra de Filtros */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 'min(220px, 100%)' }}>
                  <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    value={recordsSearchQuery}
                    onChange={e => setRecordsSearchQuery(e.target.value)}
                    placeholder="Buscar por alumno o correo..."
                    className="form-control"
                    style={{
                      width: '100%',
                      padding: '7px 12px 7px 32px',
                      fontSize: '0.82rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--border-color)'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setRecordsFilterTopic('current')}
                    className={`btn btn-sm ${recordsFilterTopic === 'current' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ fontSize: '0.76rem' }}
                  >
                    Solo Tema 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordsFilterTopic('all')}
                    className={`btn btn-sm ${recordsFilterTopic === 'all' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ fontSize: '0.76rem' }}
                  >
                    Todos los Temas
                  </button>
                </div>
              </div>

              {/* Lista de Registros */}
              {filteredRecords.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'var(--surface-raised)', borderRadius: 'var(--radius-lg)' }}>
                  <HelpCircle size={36} color="var(--text-muted)" style={{ margin: '0 auto 8px', display: 'block', opacity: 0.6 }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 700, marginBottom: '4px' }}>
                    No hay registros de evaluación para mostrar
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    {recordsSearchQuery ? 'Prueba con otro término de búsqueda.' : 'Inicia el test de 15 preguntas para registrar el primer intento.'}
                  </p>
                  <button onClick={() => setActiveTab('quiz')} className="btn btn-sm btn-primary">
                    Realizar Test Ahora
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {filteredRecords.map(rec => {
                    const isExpanded = expandedRecordId === rec.id;
                    const isPass = rec.score >= 5.0;

                    return (
                      <div
                        key={rec.id}
                        className="qfdos-card"
                        style={{
                          padding: '12px 16px',
                          border: isExpanded ? '1.5px solid var(--navy)' : '1px solid var(--border-color)',
                          background: 'var(--surface)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {/* Fila Principal */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {/* Nota Badge */}
                            <div 
                              className="font-mono" 
                              style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '10px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isPass ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                border: `1.5px solid ${isPass ? '#10b981' : '#ef4444'}`,
                                color: isPass ? 'var(--ok-ink)' : 'var(--bad-ink)',
                                flexShrink: 0
                              }}
                            >
                              <span style={{ fontSize: '1.15rem', fontWeight: 900, lineHeight: 1 }}>
                                {rec.score.toFixed(1)}
                              </span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 700 }}>/ 10</span>
                            </div>

                            {/* Datos del Alumno */}
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px', flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: '0.92rem', color: 'var(--text-title)' }}>
                                  {rec.studentName}
                                </strong>
                                <span className={`qfdos-badge ${rec.evaluationMode === 'docente_sesion' ? 'badge-amber' : 'badge-teal'}`} style={{ fontSize: '0.65rem' }}>
                                  {rec.evaluationMode === 'docente_sesion' ? 'Sesión Docente' : 'Alumno'}
                                </span>
                                {rec.modelName && (
                                  <span className="qfdos-badge" style={{
                                    fontSize: '0.64rem',
                                    background: rec.modelName.includes('Modelo E') ? 'rgba(30, 58, 138, 0.12)' : rec.modelName.includes('Modelo B') ? '#f5f3ff' : rec.modelName.includes('Retrosíntesis') ? 'rgba(20, 184, 166, 0.12)' : rec.modelName.includes('Modelo C') ? '#fff7ed' : 'rgba(59, 130, 246, 0.12)',
                                    color: rec.modelName.includes('Modelo E') ? 'var(--navy-ink)' : rec.modelName.includes('Modelo B') ? '#7c3aed' : rec.modelName.includes('Retrosíntesis') ? 'var(--teal-ink)' : rec.modelName.includes('Modelo C') ? '#c2410c' : '#2563eb',
                                    border: `1px solid ${rec.modelName.includes('Modelo E') ? 'var(--navy)' : rec.modelName.includes('Modelo B') ? '#8b5cf6' : rec.modelName.includes('Retrosíntesis') ? '#14b8a6' : rec.modelName.includes('Modelo C') ? '#ea580c' : '#93c5fd'}`
                                  }}>
                                    {rec.modelName.includes('Modelo E') ? 'Modelo E' : rec.modelName.includes('Modelo B') ? 'Modelo B' : rec.modelName.includes('Modelo C') ? 'Modelo C' : rec.modelName.includes('Retrosíntesis') ? 'Retrosíntesis' : /^Modelo \w+/.exec(rec.modelName)?.[0] ?? 'Modelo A'}
                                  </span>
                                )}
                                {rec.pendienteRegistro && (
                                  <span className="qfdos-badge badge-amber" style={{ fontSize: '0.64rem' }} title="Aún no consta en la hoja oficial; se reenvía solo">
                                    Pendiente de registrar
                                  </span>
                                )}
                                {rec.verificacionPendiente && (
                                  <span className="qfdos-badge badge-amber" style={{ fontSize: '0.64rem' }} title="Registrada; el servidor la corrige al publicar las claves">
                                    Nota por verificar
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                <span>{rec.studentEmail}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                  <Clock size={12} /> {formatearFechaVisual(rec.timestamp)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Métricas y Botones de Acción */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ textAlign: 'right', marginRight: '6px' }}>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy-ink)' }}>
                                {rec.correctCount} / {rec.totalQuestions} aciertos
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                {((rec.correctCount / rec.totalQuestions) * 100).toFixed(0)}% de acierto
                              </div>
                            </div>

                            {isProfesor ? (
                              <button
                                onClick={() => setExpandedRecordId(isExpanded ? null : rec.id)}
                                className="btn btn-sm btn-outline"
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.76rem' }}
                                title="Ver desglose de respuestas pregunta a pregunta"
                              >
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                {isExpanded ? 'Ocultar' : 'Ver Detalle'}
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', maxWidth: '150px', textAlign: 'right' }}>
                                Desglose reservado al profesorado
                              </span>
                            )}

                            {isProfesor && (
                              <button
                                onClick={e => handleDeleteRecord(rec.id, e)}
                                className="btn btn-sm btn-outline"
                                style={{ color: 'var(--text-muted)', padding: '6px 8px' }}
                                title="Eliminar este intento"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Desglose de Preguntas (Accordion, solo profesorado) */}
                        {isExpanded && isProfesor && (
                          <div style={{ 
                            marginTop: '12px', 
                            paddingTop: '12px', 
                            borderTop: '1px dashed var(--border-color)' 
                          }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--navy-ink)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <BookOpen size={14} /> Desglose de las 15 Preguntas del Examen:
                            </div>

                            {rec.answersDetail && rec.answersDetail.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {rec.answersDetail.map((item, qIdx) => (
                                  <div
                                    key={qIdx}
                                    style={{
                                      padding: '8px 12px',
                                      borderRadius: 'var(--radius-sm)',
                                      background: item.isCorrect ? 'rgba(16, 185, 129, 0.06)' : 'rgba(239, 68, 68, 0.06)',
                                      borderLeft: `4px solid ${item.isCorrect ? '#10b981' : '#ef4444'}`,
                                      fontSize: '0.78rem'
                                    }}
                                  >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                                      <strong style={{ color: 'var(--text-title)' }}>
                                        P{item.questionNumber}. {item.questionText}
                                      </strong>
                                      <span style={{ 
                                        fontWeight: 800, 
                                        color: item.isCorrect ? 'var(--ok-ink)' : 'var(--bad-ink)', 
                                        flexShrink: 0,
                                        marginLeft: '8px'
                                      }}>
                                        {item.isCorrect ? '✓ Correcta' : '✗ Incorrecta'}
                                      </span>
                                    </div>
                                    <div style={{ color: 'var(--text-main)', marginBottom: '2px' }}>
                                      <strong>Respuesta del Alumno:</strong> {item.selectedOptionText}
                                    </div>
                                    {!item.isCorrect && (
                                      <div style={{ color: 'var(--ok-ink)', marginBottom: '2px' }}>
                                        <strong>Respuesta Correcta Oficial:</strong> {item.correctOptionText}
                                      </div>
                                    )}
                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '4px', fontStyle: 'italic' }}>
                                      {item.explanation}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>
                                Este intento previo no contiene el registro detallado pregunta por pregunta. Los nuevos intentos incorporarán el desglose íntegro.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer (solo activo durante la realización de preguntas) */}
        {activeTab === 'quiz' && isStarted && !isCompleted && (
          <div className="modal-footer" style={{ borderTop: '1px solid var(--border-color)', padding: '10px 16px' }}>
            <div className="quiz-in-progress-footer" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setExitActionType('reset');
                  setShowExitConfirm(true);
                }}
                className="btn btn-sm btn-outline"
                style={{ whiteSpace: 'nowrap' }}
              >
                Salir del Examen
              </button>
              {isExamMode ? (
                /* Modo examen: navegacion libre y entrega en cualquier momento */
                <div className="quiz-exam-nav" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    className="btn btn-sm btn-outline"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => goToQuestion(currentIndex + 1)}
                    disabled={currentIndex >= questions.length - 1}
                    className="btn btn-sm btn-secondary"
                  >
                    Siguiente <ArrowRight size={14} />
                  </button>
                  <button
                    onClick={handleSubmitExam}
                    className="btn btn-primary quiz-exam-submit"
                    style={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                    title="Entrega el examen ahora; las preguntas sin responder puntuan como falladas"
                  >
                    <Send size={15} /> Entregar Examen ({answeredCount}/{questions.length})
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {!showExplanation ? (
                    <button
                      onClick={handleCheckAnswer}
                      disabled={selectedOption === null}
                      className="btn btn-primary"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      Comprobar Respuesta
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="btn btn-secondary"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {currentIndex < questions.length - 1 ? 'Siguiente Pregunta' : 'Ver Calificación Final'} <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Modal / Dialog Flotante de Sección Bonus FIR */}
      {showFirBonusModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1050,
          padding: '16px'
        }}
        onClick={() => setShowFirBonusModal(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '820px',
              width: '100%',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              border: '2px solid #d97706',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header del Modal Bonus */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
              color: '#fff'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={20} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>
                    Sección Bonus: Claves Farmacoquímicas Avanzadas del FIR
                  </h4>
                  <span style={{ fontSize: '0.74rem', opacity: 0.9 }}>
                    Conceptos de química médica evaluados en el FIR y no vistos en las diapositivas del Tema 1
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFirBonusModal(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#fff',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Cerrar ventana"
              >
                <X size={18} />
              </button>
            </div>

            {/* Contenido scrolleable de las 4 píldoras */}
            <div style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(217, 119, 6, 0.3)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                fontSize: '0.8rem',
                color: 'var(--text-main)',
                lineHeight: 1.5
              }}>
                <strong>Propósito de esta sección:</strong> El examen oficial de Farmacéutico Interno Residente (FIR) incluye preguntas que requieren relacionar conceptos colinérgicos con química médica avanzada. A continuación se resumen las 4 claves teóricas esenciales:
              </div>

              {/* Píldora 1 */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', background: 'var(--surface-raised)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ background: '#d97706', color: '#fff', width: '20px', height: '20px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800 }}>1</span>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--warn-ink)' }}>
                    Estrategia de Fármaco Blando (Soft Drug) · Nicholas Bodor
                  </strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  Un <strong>fármaco blando</strong> es un agente biológicamente activo diseñado con un punto de clivaje metabólico predecible para inactivarse rápidamente en metabolitos inocuos:
                  <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px' }}>
                    <li><strong>Decametonio vs Suxametonio (FIR 2020 · P4):</strong> El decametonio (10 metilenos) producía bloqueo despolarizante excesivamente prolongado y arritmias. El suxametonio (succinilcolina) incorpora dos funciones éster centrales en el puente alquílico que la butirilcolinesterasa plasmática hidroliza en 5-10 minutos a succinato y colina inocuos.</li>
                    <li><strong>Cetilpiridinio Blando (FIR 2025 · P3):</strong> La inserción de un éster intermedio en la cadena alifática del antiséptico catiónico cetilpiridinio garantiza su destrucción metabólica sistémica si se absorbe a través de las mucosas.</li>
                  </ul>
                </div>
              </div>

              {/* Píldora 2 */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', background: 'var(--surface-raised)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ background: '#d97706', color: '#fff', width: '20px', height: '20px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800 }}>2</span>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--warn-ink)' }}>
                    Selectividad de Subtipo M1: Pirenzepina (FIR 2024 · P9)
                  </strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  Frente a los antimuscarínicos atropánicos no selectivos, la <strong>pirenzepina</strong> introdujo el concepto de selectividad de subtipo funcional:
                  <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px' }}>
                    <li><strong>Estructura:</strong> Esqueleto tricíclico de piridobenzodiazepina condensada unido a un resto de metilpiperazina.</li>
                    <li><strong>Perfil Farmacológico:</strong> Antagonista selectivo M1 gástrico (ganglios intramurales que regulan la secreción ácida de células parietales). Su elevada hidrofilia y naturaleza anfótera le impiden cruzar la barrera hematoencefálica (BHE), evitando por completo los efectos adversos neuropsiquiátricos de la atropina o escopolamina.</li>
                  </ul>
                </div>
              </div>

              {/* Píldora 3 */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', background: 'var(--surface-raised)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ background: '#d97706', color: '#fff', width: '20px', height: '20px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800 }}>3</span>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--warn-ink)' }}>
                    Cinética de Inhibición: Rivastigmina vs Inhibidores Suicidas (FIR 2021 · P7)
                  </strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  La enzimología médica clasifica con rigor los inhibidores colinérgicos y neuroactivos:
                  <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px' }}>
                    <li><strong>Inhibidores Reversibles Clásicos:</strong> Donepezilo, tacrina (se unen por interacciones no covalentes débiles, disociándose libremente).</li>
                    <li><strong>Carbamatos Pseudoirreversibles (Rivastigmina, Neostigmina):</strong> Transfieren covalentemente el grupo carbamoilo al residuo Ser-203. La carbamoil-enzima sufre decarbamoilación hidrolítica lenta con una semivida de regeneración de horas. Se denominan "sustratos de carbamoilación de recambio lento", pero NO son suicidas.</li>
                    <li><strong>Inhibidores Suicidas Genuinos (Selegilina / MAO-B):</strong> Moléculas químicamente inertes que la enzima procesa como sustrato catalítico hasta activar un enlace covalente irreversible con el cofactor prostético (FAD), destruyendo la diana de forma definitiva.</li>
                  </ul>
                </div>
              </div>

              {/* Píldora 4 */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', background: 'var(--surface-raised)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ background: '#d97706', color: '#fff', width: '20px', height: '20px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800 }}>4</span>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--warn-ink)' }}>
                    Topografía de la Garganta de 20 Å de la AChE: CAS y PAS (FIR 2025 · P18)
                  </strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  El diseño del <strong>donepezilo</strong> aprovecha la arquitectura tridimensional completa de la acetilcolinesterasa:
                  <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px' }}>
                    <li><strong>CAS (Sitio Activo Catalítico, fondo de la garganta):</strong> Aloja la tríada Ser-203 / His-447 / Glu-334 y el anillo aromático de Trp-86. El donepezilo ubica allí su anillo de bencilpiperidina mediante interacción catión-pi y apilamiento pi.</li>
                    <li><strong>PAS (Sitio Aniónico Periférico, entrada a la garganta):</strong> Centrado en Trp-286. El donepezilo posiciona su anillo de 5,6-dimetoxiindanona estableciendo interacciones de apilamiento pi-pi con Trp-286.</li>
                    <li><strong>Conclusión de Diseño:</strong> Es un inhibidor dual no covalente que sella mecánicamente el desfiladero de 20 Å sin fosforilar ni carbamoilar la enzima.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer del Modal Bonus */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              padding: '10px 18px',
              borderTop: '1px solid var(--border-color)',
              background: 'var(--surface-alt)'
            }}>
              <button
                type="button"
                onClick={() => setShowFirBonusModal(false)}
                className="btn btn-primary"
                style={{ fontSize: '0.82rem', fontWeight: 700 }}
              >
                Entendido, Continuar con el Examen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visor Lightbox a Pantalla Completa */}
      <ImageLightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      {/* Diálogo No Bloqueante de Confirmación de Salida del Examen */}
      {showExitConfirm && (
        <div
          className="modal-overlay quiz-exit-dialog-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem',
            backdropFilter: 'blur(3px)'
          }}
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            className="quiz-exit-dialog-container"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '1.5rem',
              background: 'var(--surface)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
              border: '1.5px solid var(--border-color)',
              textAlign: 'left'
            }}
            onClick={e => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quiz-exit-dialog-title"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <AlertCircle size={24} />
              </div>
              <h4 id="quiz-exit-dialog-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)' }}>
                ¿Deseas salir del examen en curso?
              </h4>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 1.25rem 0' }}>
              Se perderán las respuestas marcadas hasta ahora y este intento no quedará registrado en tu expediente ni en la hoja oficial.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline quiz-exit-cancel-btn"
                onClick={() => setShowExitConfirm(false)}
                style={{ fontWeight: 600, fontSize: '0.86rem' }}
              >
                Continuar con el Examen
              </button>
              <button
                type="button"
                className="btn btn-danger quiz-exit-confirm-btn"
                style={{
                  background: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
                onClick={handleConfirmExit}
              >
                Salir del Examen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

