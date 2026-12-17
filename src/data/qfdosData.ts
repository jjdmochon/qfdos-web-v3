// ==========================================================================
// QFDOS Master Data Repository (v2.0)
// Asignatura: Química Farmacéutica II (2627 QFDOS E) - Universidad de Granada
// Tipografía Científica Limpia: Texto plano y caracteres Unicode directos (cero LaTeX crudo)
// ==========================================================================

export interface CourseAttachment {
  id: string;
  title: string;
  type: 'pdf' | 'audio' | 'video' | 'spotify' | 'notebook' | 'drive' | 'model3d' | 'data';
  url: string;
  audioUrl?: string;
  driveId?: string;
  size?: string;
  date: string;
  spotifyUri?: string;
  isPodcastVideo?: boolean;
  /** Reproductor: título del episodio (p. ej. «Tema 04: Sistema Serotoninérgico») */
  cabecera?: string;
  /** Reproductor: línea bajo el título */
  descripcion?: string;
  /** Reproductor: «Contenidos clave del episodio» */
  contenidosClave?: string[];
  /** Solo lo ve el profesorado (el alumnado no lo ve aunque el tema esté publicado) */
  soloDocente?: boolean;
  /** Atribución / crédito opcional de la obra (p. ej. licencias CC o enlaces a la fuente original) */
  credito?: string;
  creditoUrl?: string;
}

export interface TestQuestionOption {
  text: string;
  smiles?: string;
  imagePath?: string;
  /** Nombre o descripción que se revela exclusivamente tras contestar o en el solucionario para mantener el rigor del examen */
  revealedName?: string;
}

export interface TestQuestion {
  id: string;
  topicId: string;
  block?: string;
  question: string;
  questionSmiles?: string;
  /** Estructuras de referencia del enunciado, con su nombre (reactivos, sustratos) */
  questionStructures?: { name: string; smiles?: string; imagePath?: string }[];
  options: (string | TestQuestionOption)[];
  correctIndex: number;
  explanation: string;
  difficulty?: 'Fácil' | 'Medio' | 'Avanzado';
  /** Nivel de razonamiento (skill qfdos-exam-generator): 1 recuerdo, 2 aplicación, 3 dos o más pasos */
  nivel?: number;
  /** Sección de los apuntes publicados que respalda la respuesta (solucionario docente) */
  fuenteApuntes?: string;
  /** Por qué cada distractor es falso (solucionario docente) */
  analisisDistractores?: string;
  imagePath?: string;
  badge?: string;
  authorEmail?: string;
  authorName?: string;
  isStudentSubmitted?: boolean;
  status?: 'approved' | 'pending';
}

export interface FlashcardStructure {
  name: string;
  smiles?: string;
  imagePath?: string;
  badge?: string;
}

export interface Flashcard {
  id: string;
  topicId: string;
  concept: string;
  front: string;
  back: string;
  smiles?: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  imagePath?: string;
  structures?: FlashcardStructure[];
  /** Ampliación de temario: se marca en la tarjeta y se puede ocultar */
  ampliacion?: boolean;
}

export interface LectureAudioNote {
  id: string;
  topicId: string;
  title: string;
  audioUrl?: string;
  date: string;
  duration?: string;
  transcription?: string;
  synthesizedNotesMarkdown?: string;
  slidesMarkdownUrl?: string;
  status: 'transcribing' | 'completed' | 'draft';
}

export interface QuizAnswerDetail {
  questionId: string;
  questionNumber: number;
  questionText: string;
  selectedOptionIndex: number;
  selectedOptionText: string;
  correctOptionIndex: number;
  correctOptionText: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  studentEmail: string;
  studentName: string;
  studentDni?: string;
  evaluator?: string;
  evaluationMode?: 'docente_sesion' | 'alumno_evaluado' | 'flashcards_autoevaluacion';
  topicId: string;
  topicNumber?: string;
  topicTitle?: string;
  modelName?: string;
  score: number; // 0 to 10
  correctCount: number;
  totalQuestions: number;
  timestamp: string;
  answersDetail?: QuizAnswerDetail[];
  /** Id del intento en el navegador, tal y como consta en la hoja («Id intento») */
  idIntento?: string;
  /** En la hoja, anotado sin claves publicadas: la nota aún no la ha verificado el servidor */
  verificacionPendiente?: boolean;
  /** Solo en este navegador: en cola para enviarse a la hoja */
  pendienteRegistro?: boolean;
}

export type QuizRegistrationRecord = QuizAttempt;

export interface StudentEvaluationProfile {
  email: string;
  name: string;
  attempts: QuizAttempt[];
  labGrade: number;
  projectGrade?: number;
  parcialGrade?: number;
  trabajosGrade?: number;
}

export interface MoleculeDrug {
  name: string;
  smiles: string;
  formula?: string;
  mw?: number;
  logP?: number;
  hbd?: number;
  hba?: number;
  tpsa?: number;
  rotBonds?: number;
  role: string;
  pdbId?: string;
}

/**
 * Molécula que se dibuja en la tarjeta del tema. Por defecto, el primer
 * fármaco de la lista; aquí se fija otra cuando la primera no es la más
 * representativa (el Tema 2 abre con la L-tirosina por la biosíntesis de
 * catecolaminas, pero su tarjeta muestra el salbutamol). Va por id y nombre,
 * no por posición, para que siga valiendo con el contenido publicado desde el
 * panel, que puede traer los fármacos en otro orden.
 */
const MOLECULA_DE_TARJETA: Record<string, RegExp> = {
  'tema-02': /salbutamol/i,
  'tema-03': /^haloperidol$/i,
  'tema-04': /^sumatript[aá]n$/i
};

export function moleculaDeTarjeta(topic: { id: string; drugs?: MoleculeDrug[] }): MoleculeDrug | undefined {
  const drugs = topic.drugs ?? [];
  const patron = MOLECULA_DE_TARJETA[topic.id];
  return (patron && drugs.find(d => patron.test(d.name))) || drugs[0];
}

export interface QfdosTopic {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  category?: 'teoria' | 'examen' | 'trabajo' | 'seminario' | 'general';
  keyConcepts: string[];
  slideCount: number;
  pdbTargetId?: string;
  targetName?: string;
  drugs: MoleculeDrug[];
  status: 'Publicado' | 'En Revisión' | 'Próximamente';
  // 4 Recursos Didácticos Principales por Unidad
  slidesPdfUrl?: string;
  slidesPdfName?: string;
  notesPdfUrl?: string;
  notesPdfName?: string;
  geminiNotebookUrl?: string;
  spotifyPodcastUrl?: string;
  videoPodcastUrl?: string;
  audioPodcastUrl?: string;
  audioPodcastName?: string;
  // Metadatos para Exámenes y Trabajos/Proyectos
  dueDate?: string;
  maxScore?: number;
  weightPercentage?: number;
  submissionInstructions?: string;
  attachments?: CourseAttachment[];
  studentSubmissionUrl?: string;
  testQuestions?: TestQuestion[];
  flashcards?: Flashcard[];
  /** Solo en memoria: el tema lleva contenido de la vista docente privada (nunca se guarda ni se publica) */
  vistaPrivada?: boolean;
  /** Solo en memoria: avance o error de la descarga del podcast privado (nunca se guarda ni se publica) */
  audioPrivado?: { fase: 'cargando' | 'error'; hechos: number; total: number; mensaje?: string };
  lectureAudios?: LectureAudioNote[];
  /** false = el test existe pero aún no se ofrece al alumnado */
  testDisponible?: boolean;
  /** false = las flashcards existen pero aún no se ofrecen al alumnado */
  flashcardsDisponibles?: boolean;
}

/**
 * Un tema «En Revisión» se abre al alumnado solo con sus enlaces (apuntes,
 * diapositivas, podcast, materiales) y su baraja de cartas: ni test, ni
 * flashcards, ni las pestañas de trabajo. El profesorado lo sigue viendo todo.
 */
export function enRevisionParaAlumnado(t: QfdosTopic, esDocente = false): boolean {
  return t.status === 'En Revisión' && !esDocente;
}

/** ¿Se puede abrir el test de este tema? */
export function testHabilitado(t: QfdosTopic, esDocente = false): boolean {
  if (enRevisionParaAlumnado(t, esDocente)) return false;
  if (t.id === 'tema-01' || t.id === 'tema-02' || t.id === 'tema-03') return true;
  return t.testDisponible !== false && (t.testQuestions?.length ?? 0) > 0;
}

/** ¿Se pueden abrir las flashcards de este tema? */
export function flashcardsHabilitadas(t: QfdosTopic, esDocente = false): boolean {
  if (enRevisionParaAlumnado(t, esDocente)) return false;
  return t.flashcardsDisponibles !== false && (t.flashcards?.length ?? 0) > 0;
}

export interface QfdosGlossaryTerm {
  id: string;
  term: string;
  category: 'Afinidad & Receptor' | 'SNC & Neuro' | 'Cardiovascular' | 'Antiinfecciosos' | 'ADMET & Profiling';
  definition: string;
  technicalCode?: string;
  clinicalRelevance: string;
  smiles?: string;
}

/**
 * Enlace de interés: material externo que el profesorado recopila para que el
 * alumnado vea qué hace la química farmacéutica fuera del aula.
 */
export interface QfdosResourceLink {
  id: string;
  title: string;
  url: string;
  /** Resumen del profesor: por qué merece la pena y qué mirar */
  summary: string;
  category: ResourceCategory;
  /** Medio de origen, mostrado junto al dominio (Nature, NEJM, EMA…) */
  source?: string;
  /** Lectura estimada o duración, p. ej. "12 min" o "Vídeo 8 min" */
  duration?: string;
  /** Módulo del temario con el que conecta, p. ej. "Tema 09" */
  relatedTopic?: string;
  /** Recomendado: se destaca al principio de la sección */
  featured?: boolean;
  addedAt: string;
  /** Portada de la noticia: se usa como fondo en las Historias */
  imageUrl?: string;
  /** Crédito de la imagen, visible en las Historias */
  imageCredit?: string;
  /** MP4/WebM directo: se reproduce en las Historias (primeros 30 s) */
  videoUrl?: string;
}

export const RESOURCE_CATEGORIES = [
  'Casos de éxito',
  'Descubrimiento de fármacos',
  'Impacto en pacientes',
  'Regulación & seguridad',
  'Industria & carrera profesional',
  'Divulgación'
] as const;

export type ResourceCategory = typeof RESOURCE_CATEGORIES[number];

export const INITIAL_RESOURCE_LINKS: QfdosResourceLink[] = [
  {
    id: 'link-deltaplus-organic-chemistry',
    title: 'DeltaPlus | Organic Chemistry',
    url: 'https://www.instagram.com/deltaplus.sci',
    summary:
      'Tenéis en @deltaplus.sci animaciones de mecanismos de química orgánica para repasar las reacciones que aparecen en las rutas sintéticas de los temas: SN1, SN2, Diels-Alder, Grignard y Wittig. En su canal de YouTube están además las clases completas por si necesitáis repasar algún paso con detalle.',
    category: 'Divulgación',
    source: 'Instagram · @deltaplus.sci',
    featured: true,
    addedAt: '2026-11-18'
  },
  {
    id: 'link-gemini-exploracion-inmersiva',
    title: 'Exploraciones inmersivas de Gemini (Google)',
    url: 'https://gemini.google.com/immersive-explorations/cd2bffbf-6342-5d3c-b010-9ad5672cda84',
    summary:
      'Gemini (Google) ha abierto en fase beta una galería de exploraciones inmersivas: recorridos visuales e interactivos para profundizar en un tema a escalas muy distintas, desde los sistemas microscópicos hasta el espacio profundo. Los contenidos se organizan en cinco categorías: Nature, Space, How Things Work, Human Body e History. Para la asignatura recomendamos empezar por The Discovery of Penicillin (categoría Medicine), que recorre el descubrimiento de la penicilina e incluye una representación tridimensional de su estructura molecular. Es un buen caso para ver cómo una observación casual llega a convertirse en un fármaco. A tener en cuenta: la herramienta está en beta y su contenido y su disponibilidad pueden cambiar, necesitáis una cuenta de Google para entrar y buena parte del material está en inglés. Usadla como divulgación complementaria; la referencia siguen siendo la bibliografía y los apuntes de la asignatura.',
    category: 'Divulgación',
    source: 'Google Gemini',
    featured: true,
    addedAt: '2026-10-29'
  },
  {
    id: 'link-nobel-quimica-2026',
    title: 'Nobel de Química 2026: Kagan y Soai, efectos no lineales y autocatálisis en síntesis asimétrica',
    url: 'https://www.nobelprize.org/prizes/chemistry/2026/press-release/',
    summary:
      'En cuanto al Nobel de Química, quiero que os quedéis con una idea: la vida es enantiopura. Los aminoácidos son L, los azúcares son D, y todas las dianas que nos interesan (receptores, enzimas, canales) son entornos quirales que distinguen a los dos enantiómeros de un fármaco con precisión absoluta. Por eso sintetizar moléculas enantioméricamente puras es el camino para interaccionar con los sistemas biológicos de forma mucho más precisa: un enantiómero es el eutómero y el otro, el distómero, puede ser inactivo, más tóxico o incluso antagonista. Es la eudismia que veis en el Tema 2, con los β2 agonistas y los β-bloqueantes. La Academia Sueca premia a Henri B. Kagan (Universidad Paris-Saclay, emérito) y Kenso Soai (Universidad de Ciencias de Tokio, emérito) por el descubrimiento de los efectos no lineales y la autocatálisis en la síntesis orgánica asimétrica. Kagan demostró que la pureza enantiomérica del producto no tiene por qué ser proporcional a la del catalizador quiral (efectos no lineales), y su bisfosfina DIOP abrió la hidrogenación asimétrica con rodio. Soai describió en 1995 la primera reacción autocatalítica con amplificación asimétrica: un alcohol pirimidílico quiral cataliza su propia formación a partir de pirimidina-5-carbaldehído y diisopropilcinc, y un exceso enantiomérico ínfimo acaba en un producto casi enantiopuro. Es el modelo experimental más claro de cómo una asimetría mínima pudo imponer la homoquiralidad de la vida. Un fármaco racémico es, en la práctica, una mezcla de dos compuestos distintos, y dominar la síntesis asimétrica es lo que permite administrar solo el que hace el trabajo. Os recomiendo leerlo con los apuntes de estereoquímica delante.',
    category: 'Divulgación',
    source: 'NobelPrize.org',
    duration: '6 min',
    relatedTopic: 'Tema 02',
    imageUrl: 'historias/nobel-quimica-2026.jpg',
    imageCredit: 'Ilustración: Niklas Elmehed © Nobel Prize Outreach',
    featured: true,
    addedAt: '2026-10-07'
  },
  {
    id: 'link-nobel-medicina-2026',
    title: 'Nobel de Medicina 2026: la optogenética y el control de neuronas con luz',
    url: 'https://www.nobelprize.org/prizes/medicine/2026/press-release/',
    summary:
      'En cuanto al Nobel de Medicina, el premio es para Karl Deisseroth (Stanford), Peter Hegemann (Universidad Humboldt de Berlín) y Georg Nagel (Universidad de Würzburg) por la optogenética. Hegemann y Nagel identificaron en el alga Chlamydomonas la canalrodopsina, un canal iónico que se abre con la luz gracias a su cromóforo de retinal, y Deisseroth la llevó a neuronas de mamífero para encenderlas y apagarlas con pulsos de luz. Para nosotros tiene un interés muy directo, porque es una herramienta de validación de dianas: cuando activamos o silenciamos un circuito concreto, como las neuronas dopaminérgicas que estamos viendo en el Tema 3 en modelos de Parkinson o de adicción, sabemos qué efecto tendría un fármaco que actuara solo ahí antes de diseñarlo. Ya hay ensayos clínicos iniciales para recuperar visión en la retinosis pigmentaria, y la fotofarmacología persigue ese mismo control con moléculas fotoconmutables en lugar de genes. Os recomiendo leerlo con el temario de receptores delante.',
    category: 'Descubrimiento de fármacos',
    source: 'NobelPrize.org',
    duration: '5 min',
    relatedTopic: 'Tema 03',
    imageUrl: 'historias/nobel-medicina-2026.jpg',
    imageCredit: 'Ilustración: Niklas Elmehed © Nobel Prize Outreach',
    featured: true,
    addedAt: '2026-10-06'
  },
  {
    id: 'link-nobel-fisica-2026',
    title: 'Nobel de Física 2026: IceCube y los neutrinos de alta energía, de la Antártida a la medicina nuclear',
    url: 'https://www.nobelprize.org/prizes/physics/2026/press-release/',
    summary:
      'Respecto al Nobel de Física, Francis Halzen (Universidad de Wisconsin-Madison) lo recibe por su papel decisivo en IceCube, un kilómetro cúbico de hielo antártico instrumentado con sensores de luz, y por el descubrimiento de neutrinos de alta energía de origen astrofísico. El detector registra la luz Cherenkov que emiten las partículas cargadas generadas cuando un neutrino choca en el hielo. El vínculo con la farmacia está más cerca de lo que parece, y creo que merece la pena verlo con calma: cada desintegración β⁺ de un radiofármaco de PET, como el [¹⁸F]FDG, emite un positrón y un neutrino, y la luz Cherenkov de esos positrones ya se aprovecha en imagen óptica de radiotrazadores, de modo que la misma física que estudia IceCube trabaja a diario en medicina nuclear.',
    category: 'Divulgación',
    source: 'NobelPrize.org',
    duration: '5 min',
    imageUrl: 'historias/nobel-fisica-2026.jpg',
    imageCredit: 'Ilustración: Niklas Elmehed © Nobel Prize Outreach',
    featured: true,
    addedAt: '2026-10-06'
  },
  {
    id: 'link-isomorphic-labs-iso-dde',
    title: 'Isomorphic Labs: una nueva vía para fabricar medicamentos con IA',
    url: 'https://www.isomorphiclabs.com/articles/building-a-new-path-to-make-medicines-with-ai',
    summary:
      'Isomorphic Labs (fundada en 2021, nacida en torno a AlphaFold) presenta su motor de diseño de fármacos, IsoDDE, que va más allá de predecir estructuras: agentes generativos exploran en días un espacio químico de unas 10⁶⁰ moléculas pequeñas, frente a los 10⁵–10⁹ compuestos que cubre un cribado clásico en meses o años. Fijaos en lo que la empresa afirma y en lo que muestra: hay datos preclínicos, pero ninguna diana ni ensayo clínico concretos. Buen texto para conectar con el diseño basado en estructura y con el cribado virtual.',
    category: 'Descubrimiento de fármacos',
    source: 'Isomorphic Labs',
    duration: '6 min · con vídeos',
    relatedTopic: 'Tema 00',
    featured: true,
    addedAt: '2026-09-30',
    imageUrl: 'https://cdn.prod.website-files.com/6846c7b5a78f3e9225c64f10/6aaa84d4e30dc0dd73568a6c_iso-max-jaderberg-1920x1080.jpg',
    videoUrl: 'https://storage.googleapis.com/isomorphiclabs-website-public-artifacts/videos/blogs/IsomorphicLabs_MultiSearchVideo_4K_Compressed.mp4'
  },
  {
    id: 'link-estructuras-qfdos-db',
    title: 'Base de Datos Oficial de Estructuras QFDOS (40 Moléculas · XLSX y CSV)',
    url: 'estructuras/estructuras_qfdos.xlsx',
    summary:
      'Repositorio maestro de estructuras químicas del curso de Química Farmacéutica II (Bloques 1 a 8: Neurotransmisores, Agonistas colinérgicos, Antagonistas muscarínicos, Anticolinesterásicos y Reactivadores, Biosíntesis colinérgica, Antimuscarínicos sintéticos y centrales, y Placa motora). Incluye hojas de propiedades fisicoquímicas, descriptores Lipinski, estereocentros CIP y estructuras en alta resolución.',
    category: 'Descubrimiento de fármacos',
    source: 'Cátedra de Química Farmacéutica (UGR)',
    relatedTopic: 'Tema 01',
    featured: true,
    addedAt: '2026-09-17'
  },
  {
    id: 'link-nachr-3d-model',
    title: 'Estructura 3D del Receptor Nicotínico de Acetilcolina (nAChR)',
    url: 'https://skfb.ly/6zvJE',
    summary:
      'Modelo macromolecular tridimensional del canal iónico pentamérico ("Nicotinic Acetylcholine Receptor" por British Pharmacological Society bajo licencia Creative Commons Attribution CC BY 4.0). Permite explorar el poro central y la arquitectura de subunidades transmembrana diana de agonistas y bloqueantes colinérgicos.',
    category: 'Descubrimiento de fármacos',
    source: 'British Pharmacological Society (CC BY 4.0)',
    relatedTopic: 'Tema 01',
    featured: true,
    addedAt: '2026-09-17'
  },
  {
    id: 'link-acs-fall-2026-disclosures',
    title: 'ACS Otoño 2026: 13 nuevas estructuras y candidatos clínicos',
    url: 'https://drughunter.com/articles/acs-fall-2026-first-time-disclosures?utm_term=fall%202026%20disclosures&utm_campaign=33777960-2026_Articles_Social&utm_content=384911386&utm_medium=social&utm_source=twitter&hss_channel=tw-1366500304867401729',
    summary:
      'Primera publicación de 13 candidatos de molécula pequeña presentados en la división MEDI de la ACS. Ejemplos reales de vanguardia: inhibidores alostéricos de KRAS G12D, pegamentos moleculares de IKZF2/4, inhibidores duales Wee1/Myt1 por FEP, fármacos antivirulencia contra FimH y dianas emergentes en inflamación (cGAS, MRGPRX2, KIT). Imprescindible para ver cómo la optimización farmacófora y de seguridad (hERG, atropoisomería) se aplica hoy en día',
    category: 'Descubrimiento de fármacos',
    source: 'DrugHunter, ACS',
    featured: true,
    addedAt: '2026-08-29'
  },
  {
    id: 'link-imatinib',
    title: 'Imatinib: del cromosoma Filadelfia a la primera terapia dirigida',
    url: 'https://www.nature.com/articles/nrd4570',
    summary:
      'La leucemia mieloide crónica pasó de ser mortal a una enfermedad crónica con una sola molécula. Fijaos en cómo el conocimiento de la diana (la fusión BCR-ABL) precedió al diseño del fármaco: es el orden inverso al del descubrimiento clásico por cribado, y es la lógica que seguimos en todo el temario.',
    category: 'Casos de éxito',
    source: 'Nature Reviews Drug Discovery',
    duration: '15 min',
    relatedTopic: 'Tema 00',
    featured: true,
    addedAt: '2026-08-28'
  },
  {
    id: 'link-coxibs',
    title: 'Por qué se retiró el rofecoxib: selectividad COX-2 y riesgo cardiovascular',
    url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa050493',
    summary:
      'El mismo razonamiento estructural que hace al celecoxib selectivo — el bolsillo lateral que la Val523 deja libre en COX-2 — explica el desequilibrio entre prostaciclina y tromboxano que costó la retirada del rofecoxib. Un recordatorio de que la selectividad de diana no garantiza seguridad clínica.',
    category: 'Regulación & seguridad',
    source: 'New England Journal of Medicine',
    duration: '20 min',
    relatedTopic: 'Tema 09',
    featured: true,
    addedAt: '2026-08-28'
  },
  {
    id: 'link-ema-approvals',
    title: 'Medicamentos autorizados este año por la EMA',
    url: 'https://www.ema.europa.eu/en/medicines',
    summary:
      'El registro público de la Agencia Europea del Medicamento. Buscad cualquier principio activo del temario y leed su informe: veréis los datos reales de eficacia y seguridad con los que se toma la decisión de autorizar, y cuántas veces se rechaza.',
    category: 'Regulación & seguridad',
    source: 'European Medicines Agency',
    relatedTopic: 'Tema 10',
    addedAt: '2026-08-28'
  },
  {
    id: 'link-alphafold',
    title: 'AlphaFold y qué cambia (y qué no) en el diseño de fármacos',
    url: 'https://www.nature.com/articles/s41586-021-03819-2',
    summary:
      'Predecir la estructura de una proteína dejó de ser el cuello de botella. Pero conocer el pliegue no da el modo de unión ni la afinidad: el trabajo termodinámico que hacemos en el simulador sigue siendo necesario. Buen antídoto contra el entusiasmo fácil.',
    category: 'Descubrimiento de fármacos',
    source: 'Nature',
    duration: '25 min',
    relatedTopic: 'Tema 00',
    addedAt: '2026-08-28'
  },
  {
    id: 'link-antibiotic-gap',
    title: 'Por qué apenas se desarrollan antibióticos nuevos',
    url: 'https://www.who.int/publications/i/item/9789240094000',
    summary:
      'El informe de la OMS sobre la cartera de antibacterianos en desarrollo. El problema no es solo científico: un antibiótico bien usado se reserva, se vende poco y no recupera la inversión. Un caso donde la química farmacéutica choca con la economía del medicamento.',
    category: 'Impacto en pacientes',
    source: 'Organización Mundial de la Salud',
    addedAt: '2026-08-28'
  }
];

export interface QfdosAnnouncement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'alta' | 'normal';
  imageUrl?: string;
  imageCaption?: string;
  pdfUrl?: string;
  pdfName?: string;
  audioUrl?: string;
  audioName?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
  /** Entra en las Historias de la portada, como primera pieza */
  enHistorias?: boolean;
  /** Tema al que lleva el botón de la historia, p. ej. `tema-02` */
  temaId?: string;
}

export interface StudentQuestion {
  id: string;
  topicId: string;
  topicTitle: string;
  studentName: string;
  studentEmail: string;
  question: string;
  timestamp: string;
  status: 'pendiente' | 'respondida';
  response?: string;
}

/**
 * Versión del contenido docente distribuido con la aplicación.
 *
 * Súbela cada vez que cambien los datos del curso (estructuras, temario,
 * preguntas). Al arrancar, la aplicación compara esta versión con la guardada
 * en el navegador y, si difieren, descarta la copia en caché y recarga el
 * contenido oficial. Sin esto, un navegador que ya visitó la plataforma se
 * queda con la versión antigua para siempre.
 *
 * v3.2.2 — Atribución y actualización de enlace oficial de NEXUS.LAB (https://nexus-lab-team.netlify.app/).
 * v3.2.0 — Nueva seccion de enlaces de interes (INITIAL_RESOURCE_LINKS).
 * v3.1.0 — Estructuras SMILES verificadas contra PubChem y corregidas:
 *          haloperidol y zolpidem no eran ni siquiera moléculas válidas;
 *          donepezilo, sumatriptán, ondansetrón, flumazenil, naloxona y
 *          losartán tenían el esqueleto equivocado; morfina, captopril,
 *          enalapril, levodopa, rivastigmina, valaciclovir, ranitidina y
 *          pralidoxima carecían de estereoquímica.
 * v3.23.0 — Acceso directo a edición de temas desde el portal docente y persistencia blindada.
 * v3.24.0 — Noticia de Isomorphic Labs en enlaces de interés y en las Historias.
 * v3.25.0 — 3 modelos oficiales de examen para el Tema 2 (Sistema Adrenérgico, 45 preguntas calibradas JEV).
 * v3.26.0 — Renderizado 2D RDKit de estructuras químicas en opciones del quiz y Modelo 1 actualizado con Modelo B (Ahlquist, Fries, β₂, CIP y Eudismia).
 * v3.27.0 — Ocultación de nombres de fármacos en opciones con estructuras (se evita desvelar respuestas; nombres accesibles solo tras contestar y en revisión).
 * v3.28.0 — Historias del Tema 2: cartel, clip, vídeo resumen (Spotify) y píldora de audio.
 * v3.29.0 — Aviso del Tema 2 (tipo test y recursos) en el tablón y como primera historia.
 * v3.30.0 — Generador de estructuras del Tema 3 como adjunto solo para el profesorado.
 * v3.31.0 — Tema 3: baraja de 20 cartas dopaminérgicas y 43 fármacos con estructura en Fármacos & Quimioinformática.
 * v3.32.0 — Tema 3 sin test ni flashcards (se retiran del código y del contenido publicado).
 * v3.33.0 — Enlaces de interés: Nobel de Medicina 2026 (optogenética) y de Física 2026 (IceCube).
 * v3.34.0 — Las claves de corrección incluyen los 3 modelos del Tema 2 (antes solo el Modelo 1 llegaba al servidor).
 * v3.35.0 — Enlace de interés y Historia: Nobel de Química 2026 (Kagan y Soai).
 * v3.36.0 — Ilustraciones de la Academia (Niklas Elmehed) como fondo de las noticias de los tres Nobel 2026 y énfasis en la estereoquímica.
 * v3.37.0 — Las ilustraciones de los Nobel llegan también a los enlaces ya publicados (el alumnado no las veía en Medicina y Física).
 * v3.38.0 — Se retira la música sintetizada de las historias sin sonido; quedan los efectos de brag.
 * v3.39.0 — Tema 2: 10 flashcards de autoevaluación (SAR, interacción con el receptor β2, síntesis de salbutamol y guanetidina, estereoquímica) con valoración fácil/difícil.
 * v3.39.1 — Las flashcards del Tema 2 que trae el código mandan sobre las publicadas (antes se veía 1 tarjeta en vez de 10).
 * v3.40.0 — Tema 2: 6 flashcards nuevas sobre lo que más se repite en los exámenes (desarrollo de β-bloqueantes, practolol, fentermina, isoprenalina, imidazolinas y niveles de la sinapsis) y 4 completadas.
 * v3.41.0 — Flashcards de ampliación de temario: se marcan con su etiqueta y se pueden ocultar.
 * v3.42.0 — Reversos de las flashcards de los Temas 1 y 2 reescritos en la voz del profesor (certificados con Jev); la química no cambia.
 * v3.43.0 — Tests del Tema 2 (Modelos 1, 2 y 3): la opción correcta ya no es la más larga, claves del Modelo 1 rebarajadas (ids -v2), justificaciones certificadas con Jev una a una y estructuras corregidas (salbutamol y dexanfetamina con su enantiómero, yohimbina, fenoxibenzamina, fentolamina, indacaterol).
 * v3.44.0 — Tests del Tema 1 (Modelos E, A, B, C, FIR y Retrosíntesis): justificaciones certificadas con Jev una a una, la opción correcta ya no es la más larga y estructuras corregidas (pilocarpina, donepezilo, galantamina, rivastigmina, tropicamida); claves sin cambios.
 * v3.45.0 — Tema 2, Modelo 1, pregunta 1: el orden α corregido según Ahlquist (noradrenalina ≥ adrenalina > isoprenalina).
 * v3.46.0 — Tema 1: 6 flashcards de ampliación de temario (neostigmina y piridostigmina frente a fisostigmina, síntesis de neostigmina, gangliopléjicos, atracurio, atropina y homatropina, teoría de Beckett), revisadas con Jev.
 * v3.47.0 — Tema 1 según los apuntes: precursor común de metacolina y betanecol 1-cloro-2-propanol (antes, la ruta de la acetona), sin cifras de eudismia no verificadas, tarjetas de neostigmina/atracurio/atropina como contenido principal y nuevas tarjetas de donepezilo y pilocarpina.
 * v3.47.1 — Tema 2, Modelo 1, pregunta 9: la descripción del H de la opción correcta coincide con el dibujo (el H queda hacia delante).
 * v3.48.0 — Tema 3: baraja dopaminérgica ampliada a 27 cartas con estado regulatorio (filtro, reparto, anverso y reverso).
 * v3.49.0 — Tema 2: baraja adrenérgica ampliada a 25 cartas con estado regulatorio (DCI, pronetalol, isoetarina, tolazolina y terbutalina; filtro, reparto, anverso y reverso).
 * v3.50.0 — Tema 1: baraja colinérgica ampliada a 20 cartas con estado regulatorio (vareniclina, fisostigmina, tacrina, ecotiopato y tubocurarina; filtro, reparto, anverso y reverso).
 * v3.50.1 — Cartas: la barra de reparto y el filtro por estado regulatorio ocultan los estados sin cartas.
 * v3.51.0 — Tema 3: 20 flashcards (15 de los apuntes y 5 de ampliación sacadas de exámenes de otros profesores: decanoato de haloperidol, domperidona, síntesis de carbidopa, pargilina y metirosina/HVA); el test sigue sin publicarse.
 * v3.51.1 — Tema 3: 21.ª flashcard de ampliación, el ejercicio de diseño de un fármaco neuroléptico y antiparkinsoniano a la vez (butirofenona + éter bencidrílico).
 * v3.52.0 — Tema 3 publicado: estado 'Publicado' y 21 flashcards accesibles para el alumnado; el test sigue sin publicarse.
 * v3.52.1 — Tema 3: enlaces oficiales a las diapositivas y los apuntes en PDF (Drive). Podcast y NotebookLM aún sin publicar.
 * v3.53.0 — Enlaces: nueva sección de herramientas para dibujar estructuras (ReShiki, MolDraw, MolView) y bases de datos (PDB, PubChem, DrugBank), revisada con Jev.
 * v3.66.0 — Tema 4 (solo perfil docente): tres modelos de examen de 15 preguntas y 15 flashcards, consolidados con los apuntes publicados y las tres clases. El tema sigue en «Próximamente».
 * v3.66.1 — Tema 4: las flashcards marcan lo que va más allá de la presentación solo como «Ampliación», sin citar otros exámenes.
 * v3.67.0 — Tema 4 (solo perfil docente): tres modelos de examen revisados con más estructuras en enunciados y opciones (sertralina cis sin R/S, fluoxetina, citalopram, Grignard, 1-PP, lasmiditán, zolmitriptán) y títulos de los modelos actualizados.
 * v3.67.1 — Tema 4: el botón de test de la card pasa a «Test (MODELOS)», como en los Temas 1, 2 y 3.
 * v3.67.2 — Tema 4: el test lo manda el código y no la hoja publicada; el panel de claves deja de ver las preguntas antiguas del modelo 1 como conflicto.
 * v3.75.1 — Evaluación: la tarjeta de la convocatoria especial describe la puntuación (acierto +1, error −0,25) sin fijar una fórmula, y el profesorado ve un aviso cuando la nota publicada no coincide con el cálculo directo.
 * v3.75.0 — Evaluación: el profesorado ve la lista del alumnado de la convocatoria especial (nota, aciertos, errores y blancos) y abre la corrección de cualquier alumno tal como la ve con su cuenta. Las filas sin examen ya no muestran una tarjeta con nota 0 al alumno. Requiere desplegar Codigo.gs v12.
 * v3.74.0 — Evaluación: tarjeta «Convocatoria especial» con la nota y la corrección pregunta a pregunta (acierto, error, en blanco o marca doble, con la opción correcta y su justificación). Los resultados salen de la pestaña «Convocatoria Especial» de la hoja de evaluación y las claves de «_ClavesEspecial», a través de Codigo.gs v11 (acciones evaluacionEspecial y publicarNotasEspecial): el alumno recibe solo su fila y las claves de su modelo, y solo cuando el profesor pulsa «Publicar al alumnado».
 * v3.73.0 — Cartas: botón «Abrir la baraja pública» en el pie del visor, que abre el mismo tema en qfdos-cartas (acceso abierto, sin iniciar sesión). En móvil, la cabecera del visor pasa a dos líneas y las pestañas de los temas se desplazan en horizontal con la activa a la vista (antes se montaban y el botón de cerrar tapaba la última). Visor en móvil (≤ 580 px): cabecera y pie de una línea, cartel de la baraja compacto, filtros de estado y familia en una fila con desplazamiento horizontal y cartas dimensionadas para verse enteras, también el reverso (antes la primera carta quedaba a 1.100–1.700 px de scroll y el pie tapaba los botones del reverso).
 * v3.72.1 — Tema 5: Historias con el avance del vídeo resumen (30 s, tema-05-video-podcast.mp4); el aviso de lanzamiento lo cita.
 * v3.72.0 — Tema 5: lanzamiento en las Historias (cartel y clip vertical de brag), podcast de audio dentro de la web (audio/podcast_gabaergicos.mp3, 8 min 56 s), episodio de Spotify enlazado y aviso «Novedades del curso» con todo el material (tests, flashcards, podcast, vídeo y cartas). El botón de test de la card pasa a «Test (MODELOS)», como en los Temas 1 a 4.
 * v3.71.0 — Tema 5 (solo perfil docente mientras siga «En Revisión»): tres modelos de examen de 15 preguntas y 31 flashcards (24 de los apuntes publicados y 7 de ampliación de temario), consolidados con los apuntes del tema.
 * v3.70.3 — Enlaces de interés: los añadidos en las dos últimas semanas encabezan la sección, como en el Hub y las Historias (un enlace nuevo publicado desde el CMS sin destacar quedaba al final).
 * v3.70.2 — Avisos: turnos del examen parcial del 19 de noviembre (formulario de preferencia) y examen de la convocatoria especial del 10 de noviembre, en el tablón y en las Historias.
 * v3.70.1 — Enlace de Gemini: título y resumen definitivos (galería de exploraciones inmersivas, The Discovery of Penicillin).
 * v3.70.0 — Enlaces de interés: exploración inmersiva de Gemini, destacada.
 * v3.69.1 — Tema 5: subtítulo, descripción y conceptos clave ajustados al temario real (aminoácidos y shunt del GABA, vigabatrina y valproato, benzodiazepinas, anillos fusionados y flumazenilo, neuroesteroides, fármacos Z y barbitúricos); sustituyen a la plantilla antigua aunque siga publicada en el CMS.
 * v3.69.0 — Temas «En Revisión» (Tema 5): el alumnado solo ve los materiales ya subidos, sin los huecos «Próximamente disponible», ni en la ficha ni en la tarjeta del temario; si aún no hay ninguno, un aviso lo explica. El Tema 5 pasa a «En Revisión» con su baraja de 35 cartas; su pregunta y su flashcard de relleno quedan apagadas hasta tener los modelos.
 * v3.68.5 — Tema 3: el podcast de audio (9 min 17 s) va dentro de la web (audio/podcast_dopaminergicos.mp3) y manda sobre el enlace de Drive publicado, que el reproductor no podía cargar.
 * v3.68.4 — Novedades del curso: aviso del Tema 4 con todo el material (3 modelos de test, 15 flashcards, podcast de audio, baraja de 33 cartas y vídeo resumen), en el tablón y como primera historia, con su cartel y su clip.
 * v3.68.3 — «Píldora de audio» pasa a llamarse «Podcast de audio» en toda la plataforma (ficha del tema, reproductor, Historias, avisos y Gestión docente); el nombre del audio guardado en la web manda sobre el publicado.
 * v3.68.2 — Tema 4: Historias con el cartel y el clip vertical de brag y el vídeo podcast (30 s); episodio de Spotify enlazado.
 * v3.68.1 — Tema 4: la píldora de audio (8 min 46 s) va dentro de la web (audio/podcast_serotoninergicos.mp3) y manda sobre el enlace de Drive publicado, que el reproductor no podía cargar sin sesión de Google.
 * v3.68.0 — Píldoras de audio: el reproductor muestra el título, la descripción y los contenidos clave del tema que se escucha (antes, siempre los del Tema 1), y reproduce los audios subidos a Drive desde «Gestionar curso»; si el navegador no puede, ofrece el reproductor de Drive.
 * v3.67.3 — Flashcards: los párrafos «Ampliación:» se resaltan en ámbar, y la tarjeta lo avisa en el anverso, la cabecera y la lista (Tema 4).
 * v3.65.0 — Tema 5: baraja GABAérgica con 35 cartas (aminoácidos y PLP, vigabatrina y valproato, benzodiazepinas, anillos fusionados y flumazenilo, neuroesteroides, fármacos Z y barbitúricos) y estado regulatorio a 21-oct-2026.
 * v3.64.2 — Prácticas, Paso 3 (Hantzsch, DHPP): 3,2 mL de NH₃ al 35 % (d = 0,89 g/mL, en exceso) en lugar de 4,5 mL, los reactivos se introducen sucesivamente y después se añaden 20 mL de etanol del 95 %; reflujo 2 h en manta calefactora (posición 1). Fichas del amoníaco y valores por defecto del informe al 35 % y 3,20 mL.
 * v3.64.1 — Prácticas, Paso 2: el oxirano (I) se disuelve en 20 mL de etanol tras el rotavapor y antes de añadir la isopropilamina y se calienta a reflujo sin indicar temperatura (no hay termómetro); el etanol se evapora junto con el exceso de amina.
 * v3.64.0 — Tests: cada intento anota en la hoja la versión de la web que lo envía (columna «Versión web»), para detectar navegadores con una copia antigua de la plataforma.
 * v3.63.3 — Historias: la actualización de la revisión del test lleva una captura real de lo que ve el alumnado al entregar y aclara que el test se puede repetir para preparar el examen.
 * v3.63.2 — Historias: dos actualizaciones de la plataforma, la revisión de aciertos y fallos al entregar el test y el botón «Entregar Examen» en el móvil.
 * v3.63.1 — Móvil: en el pie del examen, «Anterior | Siguiente» en una fila y «Entregar Examen» debajo a todo el ancho (antes se cortaba).
 * v3.63.0 — Tests: al entregar, el alumnado revisa qué preguntas ha acertado y cuáles ha fallado, con el enunciado ilustrado, la respuesta correcta y la explicación (en modo examen, solo tras la entrega). Las estructuras de la pregunta ya no muestran las etiquetas R/S hasta corregirla.
 * v3.62.0 — Temas «En Revisión»: el alumnado solo ve los enlaces y la baraja de cartas (sin test, flashcards ni pestañas de trabajo). Baraja serotoninérgica del Tema 4 con 33 cartas y estado regulatorio.
 * v3.61.1 — Historias: «Actualizaciones de la plataforma» pasa a ser el primer círculo; portada química (dopamina) para Herramientas; mismas etiquetas para vistas y sin ver; en el móvil la fila desliza hasta el final (antes se cortaba en el Tema 02).
 * v3.61.0 — Historias: grupo «Actualizaciones» con los arreglos y mejoras de la plataforma (notas de los tests, cola de envíos, móvil y recarga automática); la franja verde del aviso lleva la fecha.
 * v3.60.2 — Aviso al entrar y en el tablón: el problema al grabar las notas de los tests está solucionado; recargar y, si no, escribir a juandiaz@go.ugr.es.
 * v3.60.1 — Tests: ninguna nota se pierde. Sin claves publicadas el intento se anota como pendiente y se recorrige al publicarlas; los envíos fallidos quedan en cola y se reenvían solos sin duplicarse; el servidor ya no devuelve error con toda la clase entregando a la vez.
 * v3.60.0 — Tema 4: los 71 compuestos (QFDOS-170 a 240) en Fármacos & Quimioinformática, con fórmula, descriptores RDKit y notas docentes; la tarjeta del tema dibuja el sumatriptán.
 * v3.59.0 — Tema 4: estructuras QFDOS-170 a 240 (Excel, propiedades, maestro y generador) como adjuntos solo para el profesorado.
 * v3.58.2 — Móvil: reverso de cartas y flashcards sin efecto espejo en iPad, flechas y deslizamiento lateral en las Historias y sin autoajuste de texto en Android.
 * v3.58.1 — Historias «Herramientas»: una ilustración por pantalla (dopamina con su RMN, haloperidol con nombre IUPAC y SMILES, ficha de levodopa y la 6CM4 de RCSB PDB).
 * v3.58.0 — Historias: grupo «Herramientas» con los editores de estructuras de código abierto (nombre IUPAC y RMN) y PubChem, DrugBank y PDB.
 * v3.57.0 — Novedades del curso: el aviso del Tema 3 llega al alumnado sin publicarlo a mano, el del Tema 1 entra en las Historias y cada novedad de tema reproduce su clip.
 * v3.56.0 — Tarjeta «Presentación del Curso» con el mapa del curso (hexágonos 00–10, publicados en teal).
 * v3.55.0 — Recarga obligatoria cuando hay una versión nueva publicada (version.json), salvo con un examen en curso, que recarga al entregarlo.
 * v3.54.2 — Las Historias (círculos) también aparecen en la página del temario.
 * v3.54.1 — Tema 3: episodio del vídeo resumen en Spotify (tarjeta del tema, Historias y aviso).
 * v3.54.0 — Tema 3: test publicado con 3 modelos de 15 preguntas (consensuado 1, consolidado 2 y 3), Historias (cartel, clip y vídeo resumen) y aviso en el tablón con tests, flashcards y cartas.
 * v3.79.5 — Material General: infografía de 20 aminoácidos (Compound Interest 2014) en tema-varios. Historias: buscador de quiralidad R/S de MolDraw en Herramientas.
 * v3.80.0 — Libros Interactivos 3D: publicación en public/libros/ (dopamina-3d.html en Tema 03 y serotonina-3d.html preparado en Tema 04) con fórmulas 2D limpias, efecto Pop-Out AR 2D→3D, complejos PDB y 45 preguntas oficiales de los Modelos 1–3.
 * v3.80.1 — Enlaces de interés y pie de página: incorporación de DeltaPlus | Organic Chemistry (@deltaplus.sci) y visibilidad del Libro 3D del Tema 4 solo para docente.
 * v3.80.2 — Tema 04: Libro Interactivo 3D de Serotonina visible para el alumnado igual que el del Tema 03.
 * v3.81.0 — Examen parcial: nota, puntos netos por bloque y corrección pregunta a pregunta en Evaluación (oculto hasta que el profesorado lo publique). Codigo.gs v13: evaluacionEspecial y publicarNotasEspecial aceptan conv=parcial; una fila con código repetido no se enseña a nadie.
 * v3.82.0 — Tema 06: Libro Interactivo 3D de Opioides (opioides-3d.html, solo perfil docente) con fórmulas 2D limpias, efecto Pop-Out AR 2D→3D, 8 complejos PDB y 45 preguntas oficiales de los Modelos 1–3.
 * v3.83.0 — Tema 02: Libro Interactivo 3D de Noradrenalina (noradrenalina-3d.html, solo perfil docente) con fórmulas 2D limpias, efecto Pop-Out AR 2D→3D, 10 complejos PDB y 38 preguntas oficiales de los Modelos 1–3.
 * v3.83.1 — Tema 06: Libro Interactivo 3D de Opioides visible para el alumnado igual que los Temas 03 y 04.
 * v3.83.2 — Tema 06: Libro Interactivo 3D de Opioides cerrado de nuevo a acceso exclusivo para perfil docente.
 * v3.83.3 — Tema 06: anillos aromáticos 2D con alternancia Kekulé correcta y visores 3D CPK limpios sin resaltados (sigue solo docente).
 * v3.83.4 — Tema 02: anillos aromáticos 2D con alternancia Kekulé correcta y visores 3D CPK limpios sin resaltados (sigue solo docente).
 * v3.83.5 — Temas 03 y 04: visores 3D CPK limpios sin resaltados ni halos en Dopamina y Serotonina (siguen públicos).
 * v3.83.6 — Tema 01: integración del Libro Interactivo 3D de Acetilcolina (acetilcolina-3d.html, solo perfil docente) con fórmulas 2D limpias, Pop-Out AR 2D→3D y 40 preguntas oficiales.
 * v3.84.0 — Examen parcial: notas por bloque con veredicto «superado / no superado», respuestas admitidas (pregunta 15 del modelo B) y DNI retirado del visor de cuestionarios.
 * v3.84.1 — Lista del profesorado en el examen parcial: ordenable por apellido o por nota.
 * v3.85.0 — Acta: cuánto falta para el 5, pronóstico con notas sobre 10 en las partes pendientes, y alumnado que superó la convocatoria especial fuera del acta.
 * v3.85.1 — Pronóstico: nota sin condición del 5 y nota con tope de 4,90 si el examen final o las prácticas están por debajo de 5.
 * v3.85.2 — Acta: la nota final también aplica el tope de 4,90 si las prácticas no llegan a 5, con la nota sin tope a la vista.
 * v3.86.0 — Tema 05: nuevo Libro Interactivo 3D del Sistema GABAérgico (gaba-3d.html, solo perfil docente) con 70 estructuras 2D/3D, 9 complejos PDB y 45 preguntas oficiales; limpieza uniforme de visores 3D CPK sin etiquetas farmacofóricas en 3D, resaltado 2D y ajuste móvil 390 px en Temas 1-6.
 * v3.86.1 — Tema 05: retirada temporal de gaba-3d.html del repositorio público y ocultación del enlace docente hasta implantar acceso restringido real.
 * v3.86.2 — Temas 01, 02 y 06: retirada temporal de acetilcolina-3d.html, noradrenalina-3d.html y opioides-3d.html del repositorio público y ocultación de sus enlaces hasta implantar acceso docente real (Temas 03 y 04 intactos).
 * v3.87.0 — Temas 01, 02, 05 y 06: acceso docente real a los Libros Interactivos 3D mediante cifrado AES-256-GCM en navegador (Web Crypto), claves individuales en PropertiesService y validación de sesión docente en cada petición (Codigo.gs v15 · accion=libroClave); Temas 03 y 04 públicos intactos.
 * v3.88.0 — Temas 01, 02, 05 y 06: publicación abierta para todo el alumnado de los Libros Interactivos 3D (Acetilcolina, Noradrenalina, GABA y Opioides) en claro sin acceso docente ni cifrado, junto con Dopamina y Serotonina.
 * v3.89.0 — Aviso «Libros interactivos 3D» con vídeo propio (historias/libros-3d-novedad.mp4): se reproduce en «Novedades del curso» de las Historias (videoUrl del aviso, con cartel de póster) y dentro de su tarjeta del Tablón de avisos; los enlaces internos (#/temario) se abren en la misma pestaña.
 * v3.90.0 — Test del Tema 6: las opciones con imagen ya no revelan el nombre antes de responder, en examen y en práctica (miniatura y ampliador usan copias -sin-leyenda de las 31 estructuras QFDOS-* con el nombre impreso; alfentanilo y dextropropoxifeno, sin leyenda de origen, se ven intactos y sin recorte); tras responder vuelve el original con el nombre.
 * v3.95.1 — Tema 7: las 34 flashcards del banco pasan al código y se abren al alumnado junto con el test (mismas tarjetas que la vista docente).
 * v3.96.1 — Tema 7: el podcast de audio de 8:50 (MP3) se abre a todos los perfiles dentro de la web (audio/podcast_histamina.mp3), junto al vídeo-podcast de Spotify.
 * v3.97.1 — Sin cambios de función: se retira temporalmente el anuncio de cuentas vinculadas del panel de novedades hasta activar y verificar el servidor.
 * v3.97.0 — Cuentas vinculadas: quien tenga su Gmail y su go.ugr.es vinculados (pestaña `_Alias` de la hoja de evaluación, confirmados uno a uno) ve todo su historial de tests y su evaluación entrando con cualquiera de las dos cuentas (Calificaciones.gs y Codigo.gs leen la tabla en el servidor; EvaluationSection acepta la fila única que devuelve el servidor).
 * v3.96.0 — Tema 7: Libro Interactivo 3D de la Histamina (histamina-3d.html, abierto a todos los perfiles), historia del tema con cartel y clip brag (tema-07-brag.jpg y tema-07-clip.mp4) y aviso en el Tablón.
 * v3.95.0 — Tema 7: banco de 3 modelos de 15 preguntas (45) en el código, con las mismas pantallas que los Temas 3 a 6 (examen registrado y repetible, o preparación) y sus claves en el panel de publicación. El tema sigue «En Revisión»: el alumnado no ve el test hasta que el profesorado lo publique.
 * v3.94.1 — Test privado del Tema 7: figura compacta dentro de la pregunta (altura máxima adaptable a la pantalla, object-fit contain) con ampliación a pantalla completa; solo tamaño, sin tocar el banco ni el backend.
 * v3.94.4 — Seguimiento del alumnado: el límite de espera de la consulta al servidor pasa de 8 s a 30 s (la consulta abre tres hojas y puede tardar más de 8 s). Solo cliente.
 * v3.94.3 — Vista docente del Tema 7: botón verde del podcast con contraste suficiente (texto blanco sobre verde oscuro) y tarjeta «5. Test de Autoevaluación» con el texto veraz (tres modelos, sin registro de calificaciones). Integra la figura compacta (3.94.1) y el estado del audio (3.94.2). Solo código; sin datos privados.
 * v3.94.2 — Podcast privado del Tema 7: estado visible desde que se confirma el acceso, con «Cargando audio… (X de N)» y, si falla un paso, mensaje claro y botón «Reintentar». El audio sigue solo en memoria.
 * v3.94.0 — Test privado del Tema 7 con el mismo formato que el Test (MODELOS) del Tema 6 (pantalla inicial, tarjetas de modelo, examen y preparación) y flashcards privadas sin guardado, sin sincronización y sin envío de opiniones. Solo docente; sigue sin registro de notas.
 * v3.93.0 — Vista docente privada del Tema 7 (test interactivo con corrección, flashcards y podcast): solo para el profesor titular, el contenido se pide a Apps Script con comprobación de sesión en el servidor, vive en memoria y no está en la web ni en el repositorio. El Tema 7 sigue «En Revisión» para el alumnado.
 * v3.92.0 — Gestión docente: sección «Exámenes privados» (solo profesor; los documentos se piden a Codigo.gs a demanda, con comprobación de sesión en el servidor, y no se guardan en el navegador ni en la web).
 * v3.97.2 — Test privado del Tema 7 (modelo 4, solo profesor): cada opción puede llevar su propia estructura (opcionesImagen) en vez de una rejilla en el enunciado. Compatible con los modelos 1 a 3 (campo ausente).
 * v3.99.0 — Modelo D de test en los Temas 6 y 7 (15 preguntas cada uno, con estructuras en enunciado y opciones, abierto al alumnado) y Temas 6 y 7 en estado Publicado.
 * v3.98.0 — Modelos de examen privados por tema (solo profesor): el cargador privado admite los Temas 1 a 6 (tema-01 a tema-06, cada uno con su propio JSON privado en Apps Script; el Tema 7 no cambia). El botón Test de un tema con modelo ofrece elegir entre los tests publicados y el modelo docente; sin JSON privado del tema todo se comporta como antes. No hay datos de preguntas en el código.
 * v3.99.1 — Cabecera del test: los modelos de los Temas 4 a 7 muestran su nombre (p. ej. «Modelo D») en lugar de «Modelo A Oficial».
 * v3.99.2 — Test: se quitan de las pantallas del alumnado las etiquetas «Calibrado JEV», «System-1» y «Claude Code» (cabecera, tarjetas y resúmenes de los modelos).
 * v3.99.3 — Test: las etiquetas internas (JEV, System-1, Claude Code) vuelven a verse en la vista docente; el alumnado sigue sin verlas.
 * v3.99.4 — Baraja de cartas de fármacos del Tema 7 (35 cartas, solo vista docente).
 * v3.101.2 — Tema 9 en revisión: disponibles los apuntes y las diapositivas PDF revisadas, sin habilitar test ni flashcards.
 * v3.101.1 — Solo la Historia «Resumen final»: vídeo sin recorte ni rótulos superpuestos; mismo MP4 y mismo enlace de Material General.
 * v3.101.0 — Resumen final del cuatrimestre (vídeo 1:55): aviso `ann-resumen-final-2627` con vídeo propio en las Historias (videoUrl con cartel, sin temaId) y adjunto `att-var-resumen-final-2627` en Material General; `contenidoRemoto.ts` completa ese adjunto aunque la hoja publicada traiga Material General. Fichero servido desde `historias/resumen-final-qfdos-2627.mp4`.
 * v3.100.3 — Libro 3D del Tema 8 abierto al alumnado como el de T1-T7: el enlace «Libro 3D» y la insignia salen en el Temario y en la ficha del tema sin condición de docente (`TemasSection.tsx`, `TopicDetailModal.tsx`). No se toca el libro ni `Codigo.gs`.
 * v3.100.2 — Libro 3D del Tema 8 en claro, como los de T1-T7: `public/libros/angiotensina-3d.html` pasa de la puerta cifrada de acceso docente a la versión completa sin cifrar (7 lecciones, 28 preguntas, estructuras 2D/3D), sin marca de «Acceso docente», y entra en el precaché como los demás libros (`vite.config.ts`). No se toca `Codigo.gs` ni otros libros.
 * v3.100.1 — Historia «Vídeo podcast» del Tema 8 con su póster propio (`public/assets/Podcast/qfdos-podcast-ep08-16x9.jpg`, miniatura del episodio 8 en Spotify) mediante el campo opcional `posterVideoPodcast` de `MEDIOS_TEMA`; sin él sigue saliendo el del episodio 1, así que T1-T7 no cambian.
 * v3.99.29 — Historia del Tema 8 completa: cartel y clip brag nuevos (24 s, sin escena AR; sustituyen a `tema-08-clip.mp4` y `tema-08-brag.jpg`), podcast de audio y vídeo podcast con los primeros 40 s del vídeo de Spotify (`tema-08-video-podcast.mp4`, `MEDIOS_TEMA['tema-08'].videoPodcast` y `segundosVideoPodcast: 40`). El tema recibe su `spotifyPodcastUrl` (episodio público, vídeo podcast): salen los botones «Ver el episodio en Spotify» y «Escuchar en Spotify». Si el CMS publica otra URL válida, esa manda. El aviso `ann-tema08-brag-historia` describe lo que hay (cartel, clip de 24 s, audio y resumen en vídeo).
 * v3.99.28 — Tema 8: índice AFI de las 27 cartas de fármacos (escala docente orientativa 10 × pKi − 10, tope 99, a partir de ChEMBL y fuentes primarias; «sin datos» en los 7 sin dato fiable). Los demás índices y la relevancia quedan sin fijar. La baraja del T8 pinta solo la fila AFI en el anverso (`indicesVisibles`) y rotula «sin datos» (`etiquetaSinDato`); T1-T7 siguen con todos los índices y «sin fuente» y la nota del tema sustituye al texto de borrador. No se toca el título del tema ni el contenido de las cartas salvo el AFI.
 * v3.99.27 — Tema 8: test abierto al alumnado con los 4 modelos de 15 preguntas (Modelos 1, 2, 3 y D; 60 preguntas con figuras y claves ya publicadas). El Modelo 1 es el banco del tema (`testQuestions`), `QuizModal` ofrece los cuatro en el selector y se retira la vista privada del docente para el Tema 8 (`TEMAS_MODELOS_DOCENTE` ya no lo incluye). Ahora el docente y el alumnado ven los mismos modelos. No se toca el título del tema. Arreglo de paso: `geminiService.ts` no importaba `getCatalogoApuntes` (error de tipos desde la v3.99.10).
 * v3.99.26 — Tema 8: 56 imágenes de las preguntas de examen (`public/estructuras/tema-08/M1_…` a `M4_…`; M4 = Modelo D), todas las rutas de `tema08ExamsData.ts` y `tema08ModeloD.ts` existen y no sobra ninguna. Los tests siguen cerrados al alumnado.
 * v3.99.25 — Tema 8: banco de tests definitivo (Modelos 1, 2, 3 y D; 60 preguntas, ids `t08-mN-qNN`) en `tema08ExamsData.ts` y `tema08ModeloD.ts`, registrado en `construirClaves`. Los tests siguen cerrados al alumnado (solo docente): este paso solo prepara las claves, que se publican desde Gestión docente → Seguimiento. Carta de baxdrostat: se quita el texto «pendiente de actualizar».
 * v3.99.24 — Tema 8: baraja de cartas Fármacos (27 cartas, `farmacosTema08.json`, estructuras ReShiki en `public/estructuras/tema-08/`, ruta `#/cartas-tema-08`) y 29 flashcards (`tema08FlashcardsData.ts`) abiertas al alumnado (`flashcardsDisponibles: true`). Los campos «[pendiente]» de los borradores no se muestran: se filtran al pintar (`src/utils/textoPendiente.ts`). Los tests siguen solo para el docente.
 * v3.99.23 — Tema 8: el título visible pasa a ser el del PDF del tema, «Inhibidores enzimáticos farmacodinámicos I», en la ficha, la tarjeta del temario, el pie de la Historia del círculo «Tema 08», el título del podcast de audio y el selector y la tabla del Simulador FIR. Solo texto: no cambia el estado del tema, los tests ni las flashcards.
 * v3.99.22 — Tema 8: cartel y clip brag de 30 s en las Historias (círculo «Tema 08» y «Novedades del curso») y aviso en el Tablón con el vídeo. El título del aviso y de la entrada de Actualizaciones pasa a ser el del PDF del tema, «Inhibidores enzimáticos farmacodinámicos I». La escena de cámara AR del clip está rotulada como simulada y el audio lleva solo efectos CC0 (Kenney). No cambia el estado del tema ni los tests.
 * v3.99.21 — Perfil docente, Tema 8: el botón «Test (MODELOS)» ya no abre a veces el test de muestra («Modelo E» legacy) en lugar de los 4 modelos privados. Pasaba al pulsarlo antes de que terminara la carga de fondo de los modelos (se pedían uno a uno y el Tema 8 era el último). Ahora el Tema 8 se pide el primero y, si aún falta, se pide en el momento y se espera, con aviso y «Reintentar» si falla. No cambia lo que ve el alumnado (tests solo docente, flashcards ocultas).
 * v3.99.19 — Tema 8 (SRAA) abierto al alumnado: estado «Publicado». El alumnado ya ve la ficha con apuntes, diapositivas, cuaderno NotebookLM y el podcast de audio; el vídeo sigue «Próximamente». Los 4 modelos de test siguen siendo privados (solo docente) y las flashcards quedan ocultas (`flashcardsDisponibles: false`) hasta tener baraja real. No se tocan claves ni Apps Script.
 * v3.99.18 — Tema 8: añadido el MP3 del podcast (public/audio/podcast_ieca.mp3, 9:24 min) y duración exacta en el nombre. Vista docente privada: las tarjetas y cabeceras de modelo usan el título del banco (p. ej. «Modelo D») en lugar de numerarlos por posición («Modelo 4»); afecta a todos los temas con modelos privados.
 * v3.99.17 — Tema 8: podcast de audio oficial servido como MP3 dentro de la web (audio/podcast_ieca.mp3), igual que los Temas 1-7. La sección «Podcast de Audio y Vídeo» de la ficha pasa de «Próximamente» a disponible con el botón «Escuchar Podcast de Audio»; el vídeo (Spotify) sigue «Próximamente». El Tema 8 sigue en «Próximamente» y los tests no cambian.
 * v3.99.16 — Tema 8 (perfil docente): corregidas las etiquetas del test. La tarjeta del Temario y la ficha muestran «Test (MODELOS)» y «Cuatro modelos de 15 preguntas del banco privado», en lugar de «Test (1)» y «1 preguntas oficiales». Solo texto; no cambian datos ni claves.
 * v3.99.15 — Tema 8 (SRAA) en la web: enlaces oficiales de diapositivas, apuntes y cuaderno NotebookLM, y modelos de examen privados (Modelos 1, 2, 3 y D) solo para perfil docente, servidos cifrados por Apps Script. El Tema 8 permanece en «Próximamente»: el alumnado ve el candado y no ve ni los enlaces ni los tests. No afecta a ninguna clave de otros temas.
 * v3.99.14 — Test del Tema 6 (banco de preguntas): corregida la nomenclatura de anillos (A-B-C-D-E) en los textos de opciones y explicaciones de la pregunta de benzomorfanos (t06-m2-q06) y en las explicaciones de levorfanol, petidina y buprenorfina. Las claves de corrección no cambian.
 * v3.99.13 — Test de los Temas 6 y 7: el Modelo D aparece como «Realizado» (con sus intentos y nota) en el selector de modelos; antes figuraba siempre «No realizado» aunque el intento constara en Mis Calificaciones.
 * v3.99.12 — Mis Calificaciones: la lectura del registro espera hasta 20 s (con un reintento) en lugar de 8 s y, si no puede leerlo, dice el motivo real (sesión caducada, tarda más de lo normal o no disponible). Un fallo al fusionar el historial ya no se presenta como falta de conexión.
 * v3.99.11 — Libros interactivos 3D: el botón «HTML» de descarga del capítulo autocontenido pasa a ser solo docente; el alumnado conserva «Abrir Libro Interactivo 3D» pero ya no ve la descarga directa.
 * v3.99.10 — Generador de exámenes (perfil docente): alineado con la skill qfdos-exam-generator del 26-11. El dossier de la IA incluye el catálogo consolidado de los apuntes publicados de cada tema (fuente de verdad docente); el modelo devuelve nivel de razonamiento (1-3), fuente en los apuntes y análisis de distractores por pregunta, y hay exportación «Solucionario Docente» (clave rápida, distribución de letras, justificación y referencias).
 * v3.99.9 — Cartas: si una carta no tiene fuente para ninguno de los 6 índices, el bloque de índices ya no desaparece: se muestran las 6 filas como «sin fuente» (9 cartas: Isoetarina, Dipivaloildopamina, 5-CT, Glicina, Fosfato de piridoxal, Vigabatrina, Ácido barbitúrico, N-Fenetilnormorfina y Fenbenzamina).
 * v3.99.8 — Cartas: la baraja del Tema 7 (35 cartas de histamina y antihistamínicos) se abre al alumnado; deja de estar en la lista de barajas solo docente.
 * v3.99.7 — Cartas: en T1-T7 los índices sin fuente citable se muestran como «sin fuente» (sin barra ni número). En T1-T6 se recalibran los índices que tienen fuente (reglas fijas, mismas del Tema 7) y la nota metodológica de cada baraja se muestra bajo el aviso docente.
 * v3.99.6 — Cartas: la nota metodológica de la baraja del Tema 7 se muestra bajo el aviso docente (barajas del profesor), con las reglas de calibración de los índices.
 * v3.99.5 — Índices del radar del Tema 7 recalibrados con fuentes citables (IUPHAR/ChEMBL/fichas); sin fuente se mantiene la estimación docente.
 * v3.100.0 — Tema 08: Libro Interactivo 3D (Inhibidores enzimáticos farmacodinámicos I) de acceso exclusivo docente, cifrado con AES-256-GCM y clave LIBRO_CLAVE_ANGIOTENSINA validada contra la sesión docente en Apps Script; enlace visible solo para profesorado y fuera del precaché.
 */
export const COURSE_DATA_VERSION = '3.101.2';
export const COURSE_BUILD_TIMESTAMP = '2026-12-04T19:30:00.000Z';

export const ENLACES_A_OFRECER = ['link-deltaplus-organic-chemistry'];

export const QFDOS_INFO = {
  code: "2041142 (2627 QFDOS E)",
  name: "Química Farmacéutica II",
  year: "2026/2027",
  institution: "Universidad de Granada (UGR)",
  faculty: "Facultad de Farmacia",
  department: "Química Farmacéutica y Orgánica",
  professors: [
    "Dr. Juan José Díaz-Mochón (Profesor Responsable · Grupo E)",
    "Dra. Ana Sousa (Coordinadora de Prácticas de Laboratorio · ana.sousa@ugr.es)"
  ],
  developer: {
    name: "NEXUS.LAB",
    tagline: "Ingeniería Digital & Ciencia Aplicada",
    url: "https://nexus-lab-team.netlify.app/"
  },
  designSystem: "QFDOS Structural Affinity Identity v3.0",
  evaluacion: {
    examenFinal: 70,
    examenParcial: 20,
    practicas: 5,
    trabajosSeminarios: 5
  }
};

/** Avisos del código que se ofrecen al profesorado para publicarlos (ver utils/enlacesNuevos.ts). */
export const AVISOS_A_OFRECER = ['ann-resumen-final-2627', 'ann-tema08-brag-historia', 'ann-tema07-libro-historia', 'ann-libros-3d-novedad', 'ann-tema06-revision', 'ann-tema05-lanzamiento', 'ann-parcial-19-nov-turnos', 'ann-convocatoria-especial-10-nov', 'ann-tema04-material-completo', 'ann-tests-grabacion-solucionado', 'ann-tema03-tests-recursos', 'ann-tema02-tests-recursos', 'ann-podcast-t01'];

export const INITIAL_ANNOUNCEMENTS: QfdosAnnouncement[] = [
  {
    id: 'ann-resumen-final-2627',
    title: '🎬 Resumen final: mirad todo lo que habéis hecho este cuatrimestre',
    content: 'Vídeo resumen del cuatrimestre (1:55): vuestros tests, flashcards, podcast y la actividad de la web, en números. Lo tenéis aquí, en las Historias, y también como material general del curso.',
    date: '15 Diciembre 2026',
    priority: 'alta',
    imageUrl: 'historias/resumen-final-qfdos-2627.jpg',
    imageCaption: 'Vuestro repaso en números.',
    videoUrl: 'historias/resumen-final-qfdos-2627.mp4',
    linkUrl: '#/temario',
    linkLabel: 'Abrir el temario',
    enHistorias: true
  },
  {
    id: 'ann-tema08-brag-historia',
    title: '🧪 Tema 8 · Inhibidores enzimáticos farmacodinámicos I: ya disponible',
    content: 'Respecto al Tema 8 (Inhibidores enzimáticos farmacodinámicos I), ya podéis consultar en la ficha las diapositivas, los apuntes, el cuaderno de NotebookLM y el podcast de audio del tema (9 min 24 s). Trabajamos los inhibidores de la ECA (captopril, enalapril) y los antagonistas de receptores AT1 (losartán). En las Historias de la portada tenéis el cartel, el clip animado de 24 segundos, el podcast de audio y el resumen en vídeo del tema.',
    date: '4 Diciembre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-08-brag.jpg',
    imageCaption: 'Del zinc de la ECA al bifenil-tetrazol.',
    videoUrl: 'historias/tema-08-clip.mp4',
    linkUrl: '#/temario',
    linkLabel: 'Abrir el temario',
    enHistorias: true,
    temaId: 'tema-08'
  },
  {
    id: 'ann-tema07-libro-historia',
    title: '🧪 Tema 7 · Histamina y antihistamínicos: libro interactivo 3D e historia',
    content: 'Respecto al Tema 7 (Sistema histaminérgico), ya podéis abrir su Libro Interactivo 3D desde la ficha del tema, con las lecciones, las estructuras en 2D y 3D y las preguntas de test. En las Historias de la portada tenéis también el cartel y un clip animado de 24 segundos.',
    date: '25 Noviembre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-07-brag.jpg',
    imageCaption: 'De la histamina a la cimetidina.',
    linkUrl: '#/temario',
    linkLabel: 'Abrir el temario',
    enHistorias: true,
    temaId: 'tema-07'
  },
  {
    id: 'ann-libros-3d-novedad',
    title: 'Libros interactivos 3D',
    content: 'Ya tenéis disponibles los libros de los seis primeros temas. Iremos completando los diez. En el vídeo podéis ver los visores 2D y 3D y la cámara opcional, mostrada con un fondo simulado.',
    date: '23 Noviembre 2026',
    priority: 'normal',
    imageUrl: 'historias/libros-3d-novedad.jpg',
    videoUrl: 'historias/libros-3d-novedad.mp4',
    linkUrl: '#/temario',
    linkLabel: 'Abrir el temario',
    enHistorias: true
  },
  {
    id: 'ann-tema06-revision',
    title: '🎙️ Tema 6 · Sistema Opioide e Hipnoanalgésicos: materiales y podcast disponibles',
    content: 'Respecto al Tema 6 (Péptidos como neurotransmisores e hipnoanalgésicos / Sistema Opioide & Manejo del Dolor), ya podéis consultar las diapositivas completas, los apuntes magistrales, el cuaderno interactivo y el podcast oficial en Spotify. El Tema 6 ya está publicado: el test (3 modelos) y las flashcards están disponibles para todo el grupo.',
    date: '12 Noviembre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-06-brag.jpg',
    imageCaption: 'Del opio al receptor opioide Mu: química del alivio y reversión',
    linkUrl: 'https://open.spotify.com/episode/4rUqkxorRiMB0EefCBO4S5',
    linkLabel: 'Escuchar el episodio en Spotify',
    enHistorias: true,
    temaId: 'tema-06'
  },
  {
    id: 'ann-tema05-lanzamiento',
    title: '📝 Tema 5 · Sistema GABAérgico: ya está disponible todo el material',
    content: 'Respecto al Tema 5, ya tenéis todo el material publicado. Los tres modelos de examen tipo test (15 preguntas cada uno, 45 en total) se abren desde el botón de test de la tarjeta del Tema 05, en el temario: glutamato, SAR de las benzodiazepinas, síntesis de Sternbach y barbitúricos; receptor GABA-A, numeración de la 1,4-benzodiazepina y síntesis del flurazepam; y valproato, flumazenilo, oxazepam y barbitúricos de acción ultracorta. En la misma tarjeta están las 31 flashcards de estudio, con los párrafos de ampliación resaltados, y el podcast de audio del tema (casi nueve minutos). En Cartas de los temas, la baraja GABAérgica con 35 fármacos. En las Historias de la portada dejamos el cartel, el clip y un avance del vídeo resumen, que tenéis completo en Spotify. Mi consejo: escuchad el podcast, repasad las flashcards y después id a por los tests.',
    date: '31 Octubre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-05-brag.jpg',
    imageCaption: 'Un freno. Muchas formas de pisarlo.',
    linkUrl: 'https://open.spotify.com/episode/5ABvgSKtoDcXNUdd3XUvBd?si=CZk5osD8SU-b4o72XBJ6rw',
    linkLabel: 'Ver el vídeo resumen en Spotify',
    enHistorias: true,
    temaId: 'tema-05'
  },
  {
    id: 'ann-parcial-19-nov-turnos',
    title: '📅 Examen parcial del 19 de noviembre: preferencias de turno',
    content: 'El examen parcial de Química Farmacéutica II del jueves 19 de noviembre se realizará en dos turnos, ambos en el Aula 7-8: de 12.30 a 13.30 h y de 14.30 a 15.30 h. Para organizar el grupo en dos turnos, tenéis que completar el formulario indicando vuestra preferencia de horario. La preferencia no supone una asignación definitiva de turno.',
    date: '29 Octubre 2026',
    priority: 'alta',
    linkUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdXL-E8Xx5T7t3RL_rj4kkxQTP8iCVny0Utic9slmUrNYdHaw/viewform?usp=publish-editor',
    linkLabel: 'Indicar mi preferencia de turno',
    enHistorias: true
  },
  {
    id: 'ann-convocatoria-especial-10-nov',
    title: '📅 Convocatoria especial: examen el 10 de noviembre',
    content: 'El examen de Química Farmacéutica II de la convocatoria especial será el martes 10 de noviembre, de 14.30 a 16.30 h, en el Aula 10a.',
    date: '29 Octubre 2026',
    priority: 'alta',
    enHistorias: true
  },
  {
    id: 'ann-tests-grabacion-solucionado',
    title: '✅ Tests tipo test: solucionado el problema al grabar las notas',
    content: 'Hemos solucionado el problema que impedía registrar algunas notas de los tests de los Temas 2 y 3. Si alguno no se te grabó, recarga la página (Ctrl+F5 en el ordenador; en el móvil, cierra y vuelve a abrir la web) y repite el test. A partir de ahora, si un envío falla, la nota queda guardada en tu navegador y se envía sola en cuanto hay conexión. Si aun así no se graba, escríbeme a juandiaz@go.ugr.es indicando el tema, el modelo y el mensaje que te aparece al terminar.',
    date: '15 Octubre 2026',
    priority: 'alta',
    linkUrl: 'mailto:juandiaz@go.ugr.es?subject=QFDOS%20%C2%B7%20No%20se%20graba%20la%20nota%20del%20test',
    linkLabel: 'Escribir a juandiaz@go.ugr.es'
  },
  {
    id: 'ann-tema04-material-completo',
    title: '📝 Tema 4 · Sistema Serotoninérgico: ya está disponible todo el material',
    content: 'Respecto al Tema 4, ya tenéis todo el material publicado. Los tres modelos de examen tipo test (15 preguntas cada uno, 45 en total) se abren desde el botón de test de la tarjeta del Tema 04, en el temario: ISRS, tricíclicos y síntesis de la imipramina; IMAO, triptanes y síntesis de indoles de Fischer; y azapironas, setrones, ciproheptadina y almotriptán. En la misma tarjeta están las 15 flashcards de estudio, con los párrafos de ampliación resaltados, y el podcast de audio del tema (casi nueve minutos). En Cartas de los temas, la baraja serotoninérgica con 33 fármacos. En las Historias de la portada dejamos el cartel, el clip y un avance del vídeo resumen, que tenéis completo en Spotify. Mi consejo: escuchad el podcast, repasad las flashcards y después id a por los tests.',
    date: '23 Octubre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-04-brag.jpg',
    imageCaption: 'Cuatro cambios. Un triptán.',
    linkUrl: 'https://open.spotify.com/episode/5U9Qm71Ry3ERbu8Vl9hTh4?si=uBVreUMgQaSg1W_fzNXFRg',
    linkLabel: 'Ver el vídeo resumen en Spotify',
    enHistorias: true,
    temaId: 'tema-04'
  },
  {
    id: 'ann-tema03-tests-recursos',
    title: '📝 Tema 3 · Sistema Dopaminérgico: tipo test, flashcards y cartas ya disponibles',
    content: 'Respecto al Tema 3, ya tenemos publicados los tres modelos de examen tipo test (15 preguntas cada uno, 45 en total). Los abrís desde el botón de test de la tarjeta del Tema 03, en el temario. Recorremos la levodopa y sus inhibidores periféricos, la apomorfina, los profármacos de depósito, la SAR de fenotiazinas y butirofenonas y la síntesis del haloperidol, del clorprotixeno y del trifluperidol. En varias preguntas os toca reconocer la estructura correcta o leer un esquema de reacción. En la misma tarjeta están las 21 flashcards de estudio, y en Cartas de los temas, la baraja dopaminérgica con los 27 fármacos del tema. En las Historias de la portada dejamos el cartel, el clip y un avance del vídeo resumen. Mi consejo: ved primero el resumen, repasad las flashcards y después id a por los tests.',
    date: '15 Octubre 2026',
    priority: 'alta',
    imageUrl: 'historias/tema-03-brag.jpg',
    imageCaption: 'El cerebro tiene puerta. La química, la llave.',
    linkUrl: 'https://open.spotify.com/episode/02OsBEHJyoVwYOjbMXLW1r?si=oWHO5bn-TOmB7uMq_hbPBQ',
    linkLabel: 'Ver el vídeo resumen en Spotify',
    enHistorias: true,
    temaId: 'tema-03'
  },
  {
    id: 'ann-tema02-tests-recursos',
    title: '📝 Tema 2 · Sistema Adrenérgico: ya están disponibles los tipo test y el resto de recursos',
    content: 'Ya podéis hacer los tres modelos de examen tipo test del Tema 2 (45 preguntas en total, 15 por modelo) desde el botón de test de la tarjeta del Tema 02 en el temario. Además tenéis el podcast de audio del tema (6 min y medio), el vídeo resumen en Spotify y, en las Historias de la portada, el cartel y el clip del tema. Os recomendamos escuchar el audio y ver el resumen antes de enfrentaros a los tests.',
    date: '6 Octubre 2026',
    priority: 'normal',
    imageUrl: 'historias/tema-02-brag.jpg',
    imageCaption: 'Noradrenalina, (R): la molécula de la lucha o la huida',
    audioUrl: 'audio/podcast_adrenergicos.mp3',
    audioName: 'Podcast de Audio 02: Noradrenalina y Sistema Adrenérgico (6,5 min)',
    linkUrl: 'https://open.spotify.com/episode/4EcClAu7PKvIWraUM7Ohez?si=3f_LGqt5ReenndfcslT3KA',
    linkLabel: 'Ver el vídeo resumen en Spotify',
    enHistorias: true,
    temaId: 'tema-02'
  },
  {
    id: 'ann-podcast-t01',
    title: '🎙️ Nuevo Podcast de Audio del Tema 1: Sistema Colinérgico (MP3 & Spotify)',
    content: 'Publicado el episodio de audio docente para el repaso autónomo de la transmisión colinérgica, inhibidores de AChE (Donepezilo, Rivastigmina) y rescate enzimático frente a organofosforados con Pralidoxima (2-PAM). Puedes escucharlo directamente aquí o descargarlo en MP3.',
    date: '28 Septiembre 2026',
    priority: 'alta',
    audioUrl: 'audio/podcast_colinergicos.mp3',
    audioName: 'Podcast de Audio 01: Acetilcolina y Fármacos Colinérgicos (6 min)',
    linkUrl: 'https://open.spotify.com/episode/7wNxoaxVPBMS5HvdSByor2',
    linkLabel: 'Escuchar en Spotify',
    enHistorias: true,
    temaId: 'tema-01'
  },
  {
    id: 'ann-fda-targets-2026',
    title: '📄 Novedades Regulatorias: Fármacos Aprobados FDA (Q3 2026) y Landscape de Dianas',
    content: 'Disponibles en el nuevo módulo de Material General los informes con las últimas moléculas aprobadas por la FDA en 2026 y la revisión sobre el panorama evolutivo de dianas terapéuticas.',
    date: '28 Septiembre 2026',
    priority: 'alta',
    pdfUrl: 'varios/FDA_drug_approved_Q3_2026.pdf',
    pdfName: 'FDA Drug Approved Q3 2026 (PDF · 1.2 MB)',
    imageUrl: 'varios/Mapa_de_las_dianas_terapeuticas.png',
    imageCaption: 'Mapa de Dianas Terapéuticas y Familias Farmacológicas'
  },
  {
    id: 'ann-examen-tema1-modelo-a',
    title: '📝 Abierto el Examen Tipo Test del Tema 1 · Modelo A (15 preguntas) en modo examen',
    content: 'Ya está disponible para todo el alumnado el cuestionario oficial del Tema 1 (Sistema Colinérgico), Modelo A de 15 preguntas calibradas. Se realiza en modo examen: respondéis sin ver la corrección, podéis moveros libremente entre preguntas y entregar en cualquier momento. Las preguntas de síntesis del bloque final corresponden a metacolina y betanecol. Al entregar, la nota y el detalle de respuestas quedan registrados automáticamente en la hoja oficial de calificaciones. Basta con vuestro nombre y correo UGR: ya no se pide el DNI.',
    date: '22 Septiembre 2026',
    priority: 'alta'
  },
  {
    id: 'ann-estructuras-qfdos-update',
    title: '🔬 Base de Datos de Estructuras QFDOS Actualizada: 40 Fármacos Oficiales (Bloques 1 a 8)',
    content: 'Incorporadas al Tema 01 las nuevas estructuras oficiales del curso (Benztropina, Succinilcolina, Pilocarpina, Biperideno y Prociclidina), completando 40 moléculas con renderizado 2D RDKit interactivo, descriptores fisicoquímicos completos (logP, TPSA, QED, estereocentros CIP) y calculadora ADMET.',
    date: '17 Septiembre 2026',
    priority: 'alta'
  },
  {
    id: 'ann-receptor-3d-t01',
    title: '🧬 Nuevo Modelo 3D Interactivo: Receptor Nicotínico de Acetilcolina (nAChR)',
    content: 'Disponible en el Tema 01 (Sistema Colinérgico) la estructura tridimensional interactiva del receptor nicotínico (nAChR, formato GLB, modelo "Nicotinic Acetylcholine Receptor" por British Pharmacological Society bajo licencia CC BY 4.0). Podéis explorar la simetría pentamérica, el poro iónico central y los sitios de unión ortostéricos de la acetilcolina directamente en 3D con rotación orbital y zoom.',
    date: '17 Septiembre 2026',
    priority: 'alta'
  },
  {
    id: 'ann-presentacion-disp',
    title: '📢 Material de la Presentación del Curso ya Disponible',
    content: 'Todo el material de la Presentación del Curso de Química Farmacéutica II (Grupo E) se encuentra ya disponible para su consulta y descarga: Guía Docente Oficial, Diapositivas de clase en PDF y Cuaderno interactivo de estudio en Google NotebookLM. Podéis acceder directamente desde el módulo inaugural.',
    date: '14 Septiembre 2026',
    priority: 'alta'
  },
  {
    id: 'ann-2',
    title: '📊 Simuladores Biofísicos de Afinidad y Criterios ADMET de Lipinski / Veber',
    content: 'Disponibles las herramientas de cálculo en tiempo real para constantes termodinámicas (ΔG°, Kd, Ki), ecuación de Cheng-Prusoff (IC50) y perfilado de permeabilidad celular.',
    date: '12 Septiembre 2026',
    priority: 'normal'
  },
  {
    id: 'ann-3',
    title: '📚 Actualización de Materiales Docentes y Cuaderno de Prácticas',
    content: 'Los esquemas SAR, estructuras 2D interactivas y casos de estudio se encuentran ya disponibles en cada unidad temática. Las diapositivas y apuntes se irán publicando conforme avance el calendario de clases.',
    date: '14 Septiembre 2026',
    priority: 'normal'
  }
];

// ==========================================================================
// Banco Oficial de Examen: Modelo Retrosíntesis (Tema 01 - Slides 28-35)
// Teoría de las Desconexiones, Sintones y Síntesis en Fármacos Colinérgicos
// 15 Preguntas con Estructuras SMILES 2D en Enunciados y Opciones
// ==========================================================================




export const MODELO_A_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "t01-a-01",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Naturaleza de la Carga Catiónica en",
    question: "En la estructura molecular de la acetilcolina, ¿qué factor fisicoquímico determina que la cabeza catiónica mantenga su carga formal positiva de manera independiente del pH del medio biológico?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "La presencia de tres grupos metilo que actúan como inductores atractores de carga negativa en el átomo de nitrógeno." },
      { text: "La interacción por enlace de hidrógeno intramolecular entre los protones del nitrógeno y el oxígeno del grupo éster." },
      { text: "La tetravalencia del nitrógeno cuaternario, sin par solitario libre ni ningún enlace N–H del que pueda perder un protón." },
      { text: "La rápida velocidad de inversión piramidal del nitrógeno que dispersa la densidad electrónica sobre el puente etilénico." },
    ],
    correctIndex: 2,
    explanation: "Respecto a la cabeza catiónica de la acetilcolina, hemos visto en clase que el nitrógeno forma cuatro enlaces C–N (tres metilos y el CH₂ del puente etilénico) y no le queda ni par solitario ni enlace N–H. Sin un protón que perder, la carga +1 se mantiene igual a pH 1 que a pH 13, a diferencia de una amina terciaria, cuyo pKa ronda 10 y cuya carga depende del medio.\n\nProponemos descartar la A porque los metilos son dadores por efecto +I, no atractores; la B porque el nitrógeno cuaternario no tiene protones para formar ese puente de hidrógeno; y la D porque, sin par solitario, no hay inversión piramidal posible.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-02",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Interacción Iónica y Catión-π en el",
    question: "Durante el anclaje de la acetilcolina en el sitio ortostérico del receptor muscarínico, ¿qué interacción no covalente fundamental estabiliza prioritariamente la cabeza de trimetilamonio?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "La atracción electrostática iónica con un carboxilato de aspartato reforzada por interacciones catión-π con residuos aromáticos." },
      { text: "La formación de un puente de hidrógeno direccional específico con el hidroxilo fenólico de una tirosina conservada en la cavidad." },
      { text: "El ataque nucleófilo reversible del grupo tiol de cisteína sobre uno de los carbonos metílicos del catión amonio cuaternario." },
      { text: "La formación de enlaces covalentes coordinados con cationes divalentes de zinc solvatados en el fondo del bolsillo de unión diana." },
    ],
    correctIndex: 0,
    explanation: "En cuanto al anclaje de la acetilcolina en el receptor muscarínico, hemos trabajado en clase con las estructuras cristalinas de M2 y M3: el trimetilamonio forma un par iónico con el aspartato conservado de la hélice TM3 (posición 3.32 de Ballesteros-Weinstein, Asp147 en M3) y queda rodeado por una jaula de tirosinas y un triptófano que lo estabilizan por interacción catión-π.\n\nProponemos descartar la B porque el nitrógeno cuaternario no tiene N–H que done un puente de hidrógeno; la C porque un ataque covalente del tiol desmetilaría el ligando y no es un reconocimiento reversible; y la D porque estos receptores son GPCR sin zinc en el sitio ortostérico.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-03",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Conformación Bioactiva y Regla de l",
    question: "La clásica regla de los cinco átomos de Ing describe la longitud de la cadena en análogos de colina. ¿Qué consecuencia estructural y conformacional impone sobre el farmacóforo colinérgico?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Obliga a que la molécula adopte una conformación totalmente extendida antiperiplanar para encajar en el canal iónico." },
      { text: "Fija una separación espacial óptima de aproximadamente 3,2 Å entre el catión amonio y el oxígeno en conformación sinclinal." },
      { text: "Permite la rotación libre de cadenas de hasta siete metilenos sin que se reduzca la afinidad por los receptores muscarínicos." },
      { text: "Exige la presencia obligatoria de un anillo aromático condensado a cinco carbonos del átomo de nitrógeno cuaternario." },
    ],
    correctIndex: 1,
    explanation: "Sobre la regla de los cinco átomos de Ing, hemos visto en clase que la actividad muscarínica máxima aparece cuando entre el nitrógeno y el hidrógeno terminal no hay más de cinco átomos, como en la acetilcolina. En la conformación sinclinal (diedro O–C–C–N⁺ de unos 60°) el oxígeno del éster queda a unos 3,0 a 3,2 Å del nitrógeno catiónico, y así lo hemos comprobado al medirlo en el modelo molecular.\n\nProponemos descartar la A porque en antiperiplanar esa distancia sube a casi 3,9 Å y, además, el receptor muscarínico no es un canal iónico; la C porque alargar la cadena más allá de cinco átomos hace caer la actividad; y la D porque la regla no exige ningún anillo aromático.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-04",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Estereoquímica y Eudismia en Metaco",
    question: "Al evaluar la actividad biológica de los enantiómeros de la metacolina sobre receptores muscarínicos, ¿qué observación experimental y fundamento molecular justifican su marcada eudismia?",
    questionSmiles: "CC(=O)O[C@@H](C)C[N+](C)(C)C",
    options: [
      { text: "El enantiómero (R) es más potente porque su metilo orienta el par electrónico del éster hacia los residuos básicos del canal iónico." },
      { text: "Ambos enantiómeros presentan idéntica afinidad biológica porque el receptor colinérgico carece de asimetría quiral en su bolsillo." },
      { text: "El enantiómero (R) presenta mayor afinidad debido a que se hidroliza con mayor lentitud por la enzima acetilcolinesterasa neuronal." },
      { text: "El enantiómero (S) es más activo al reproducir con fidelidad la disposición espacial de la (+)-muscarina natural." },
    ],
    correctIndex: 3,
    explanation: "Respecto a la metacolina, hemos comprobado en clase que el metilo en β crea un centro estereogénico y que el receptor muscarínico distingue muy bien los dos enantiómeros: la (S)-metacolina es mucho más potente que la (R), porque coloca ese metilo como lo dispone la (+)-(2S,4R,5S)-muscarina natural. El bolsillo del receptor está construido con aminoácidos L y es quiral.\n\nProponemos descartar la A y la C porque el eutómero es el (S), no el (R), y además la A habla de un canal iónico que el receptor muscarínico no tiene. La B la descartamos porque, si el bolsillo no fuera quiral, no habría eudismia.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-05",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Resistencia a la Hidrólisis en Carb",
    question: "El carbacol presenta una estabilidad metabólica notablemente superior a la acetilcolina frente a la acetilcolinesterasa. ¿Cuál es la base electrónica de dicha resistencia?",
    questionSmiles: "NC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "El impedimento estérico originado por el grupo amino primario que bloquea el acceso de moléculas de agua al sitio activo enzimático." },
      { text: "La donación por resonancia del par solitario del nitrógeno del carbamato que reduce el carácter electrófilo del grupo carbonilo." },
      { text: "La protonación reversible del grupo carbamato a pH fisiológico que genera una repulsión electrostática con la enzima colinesterasa." },
      { text: "La formación de un enlace disulfuro covalente con el bolsillo enzimático que impide la liberación del centro acetilado en la serina." },
    ],
    correctIndex: 1,
    explanation: "En cuanto al carbacol, hemos visto en clase que es un carbamato: el par solitario del NH₂ se deslocaliza sobre el carbonilo (H₂N–C=O ↔ H₂N⁺=C–O⁻) y el carbono carbonílico pierde carácter electrófilo. La Ser203 de la acetilcolinesterasa ataca mucho peor ese carbonilo, de modo que el carbacol resiste la hidrólisis mientras la acetilcolina desaparece de la sinapsis en menos de un milisegundo.\n\nProponemos descartar la A porque el NH₂ es pequeño y su efecto es electrónico, no estérico; la C porque un carbamato no se protona a pH 7,4; y la D porque el carbacol no tiene azufre para formar un disulfuro.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-06",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Pilocarpina: Estabilidad Química y ",
    question: "La pilocarpina es un alcaloide empleado en el tratamiento del glaucoma. ¿Qué vía de degradación química inactiva a este fármaco en disolución acuosa mediante una inversión de configuración?",
    questionSmiles: "CC[C@@H]1C(=O)OC[C@@H]1Cc1cncn1C",
    options: [
      { text: "La epimerización en alfa al carbonilo de la lactona, que genera el diastereoisómero trans, isopilocarpina, mucho menos activo." },
      { text: "La oxidación fotoquímica del heterociclo de imidazol a derivado de urea cíclica inerte por acción del oxígeno molecular disuelto." },
      { text: "La eliminación bimolecular del grupo metilo unido al nitrógeno con formación de imidazol libre y desprendimiento de metanol gas." },
      { text: "La dimerización intermolecular mediante acoplamiento de tipo radicalario entre dos anillos de imidazol bajo radiación ultravioleta." },
    ],
    correctIndex: 0,
    explanation: "Sobre la pilocarpina, hemos trabajado en clase su estabilidad en colirio: es una lactona de cinco miembros con dos centros, (3S,4R), en la que el etilo de C-3 y el CH₂-imidazol de C-4 quedan en cis. En medio básico el hidrógeno de C-3, en alfa al carbonilo, sale y deja un enolato plano; al reprotonarse se forma el epímero trans, la isopilocarpina, más estable y mucho menos activa. La otra ruta, la hidrólisis a ácido pilocárpico, no invierte ningún centro.\n\nProponemos descartar la B y la D porque el imidazol es estable en estas condiciones y no es lo que inactiva el colirio; y la C porque el N-metilo del imidazol no se pierde como metanol.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-07",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Fisostigmina vs Neostigmina: Confin",
    question: "Al comparar las propiedades farmacocinéticas de la fisostigmina y la neostigmina en la inhibición de la acetilcolinesterasa, señale la correlación estructura-distribución correcta:",
    questionSmiles: "CNC(=O)Oc1ccc2c(c1)[C@]3(C)CCN(C)[C@@H]3N2C",
    options: [
      { text: "Ambos fármacos cruzan la barrera hematoencefálica con idéntica eficacia al presentar coeficientes de reparto lipófilos muy semejantes." },
      { text: "La neostigmina accede con gran facilidad al sistema nervioso central gracias a la naturaleza aromática de su anillo carbámico difusible." },
      { text: "La fisostigmina entra en el SNC por su amina terciaria; la neostigmina, con amonio cuaternario, solo actúa en la periferia." },
      { text: "La fisostigmina queda confinada a la placa motora neuromuscular periférica debido a la elevada rigidez de su anillo tricíclico de indol." },
    ],
    correctIndex: 2,
    explanation: "Respecto a fisostigmina y neostigmina, hemos visto en clase que la diferencia está en el nitrógeno. La fisostigmina tiene aminas terciarias, con un pKa cercano a 8, y conserva una fracción neutra suficiente para cruzar la barrera hematoencefálica; por eso la usamos contra la intoxicación anticolinérgica central. La neostigmina lleva un amonio cuaternario con carga permanente y se queda en la periferia: miastenia gravis y reversión del bloqueo neuromuscular.\n\nProponemos descartar la A porque sus lipofilias son muy distintas; la B porque atribuye a la neostigmina un acceso al SNC que su carga impide; y la D porque es la fisostigmina, no la neostigmina, la que entra en el cerebro.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-08",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Inhibidores No Carbamatos en Alzhei",
    question: "El donepezilo es un fármaco de primera línea en la enfermedad de Alzheimer que inhibe la AChE sin formar intermediarios covalentes. ¿Cuál es su mecanismo de fijación molecular?",
    questionSmiles: "COc1cc2c(cc1OC)C(=O)C(CC1CCN(Cc3ccccc3)CC1)C2",
    options: [
      { text: "Carbamoila covalentemente la serina catalítica mediante la transferencia del fragmento carbonilo con hidrólisis celular sumamente lenta." },
      { text: "Se une de forma irreversible mediante alquilación con formación de un enlace fosfodiéster en el fondo de la triada catalítica profunda." },
      { text: "Actúa como modulador alostérico negativo uniéndose de modo selectivo a la región citoplasmática profunda del receptor muscarínico M1." },
      { text: "Interacciona de forma reversible no covalente ocupando simultáneamente el sitio catalítico (CAS) y el sitio aniónico periférico (PAS)." },
    ],
    correctIndex: 3,
    explanation: "En cuanto al donepezilo, hemos comprobado en clase que es un inhibidor reversible y no covalente que recorre toda la garganta de la AChE, de unos 20 Å: el bencilpiperidinio se apila con el Trp86 en el sitio catalítico (CAS) y la indanona dimetoxilada con el Trp286 en el sitio aniónico periférico (PAS). Su semivida de unas 70 horas permite una sola toma diaria.\n\nProponemos descartar la A porque carbamoilar la serina es lo que hace la rivastigmina; la B porque el donepezilo no tiene fósforo ni se une de forma irreversible; y la C porque su diana es la enzima, no el receptor M1.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-09",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Reactivación de la AChE por Pralido",
    question: "La pralidoxima (2-PAM) se administra como antídoto específico frente a intoxicaciones por organofosforados como el sarín. ¿Cuál es el mecanismo químico exacto de dicha reactivación?",
    questionSmiles: "O/N=C/c1cccc[n+]1C",
    options: [
      { text: "El ión oximato ataca nucleofílicamente al átomo de fósforo electrofílico desplazando el enlace con la serina catalítica de la enzima." },
      { text: "El nitrógeno piridínico desprotona a la histidina catalítica para restaurar la conformación abierta del canal de acceso al bolsillo activo." },
      { text: "La molécula actúa como aceptor competitivo del grupo acetilo libre acumulado en el espacio sináptico restableciendo el equilibrio iónico." },
      { text: "Induce la desmetilación oxidativa del residuo de colina fosforilado permitiendo la entrada directa de moléculas de agua desfosforilantes." },
    ],
    correctIndex: 0,
    explanation: "Sobre la pralidoxima, hemos visto en clase que el piridinio la orienta dentro de la garganta de la AChE y deja la oxima cerca del fósforo unido a la Ser203. Con un pKa de la oxima cercano a 8, a pH fisiológico ya hay oximato suficiente para atacar al fósforo y liberar la serina. Tenemos que administrarla pronto: con el somán la enzima envejece en pocos minutos y deja de responder.\n\nProponemos descartar la B porque la pralidoxima no actúa sobre la histidina; la C porque el problema no es el acetilo, sino la serina fosforilada; y la D porque no desmetila nada ni libera colina.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-10",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Farmacóforo General de los Antagoni",
    question: "Al transformar un agonista colinérgico muscarínico en un antagonista competitivo de alta afinidad (tipo atropina), ¿qué modificación estructural farmacofórica es imprescindible?",
    questionSmiles: "CN1C2CCC1CC(C2)OC(=O)C(CO)c3ccccc3",
    options: [
      { text: "La presencia obligatoria de un grupo nitro o sulfonamida polar conjugado con una cabeza básica libre de sustituyentes alquílicos." },
      { text: "La reducción estricta del tamaño de la molécula a un máximo de tres átomos de carbono entre el nitrógeno y el grupo carbonilo." },
      { text: "La incorporación de sustituyentes hidrófobos voluminosos (anillos aromáticos o cicloalifáticos) que ocupan bolsas accesorias." },
      { text: "La eliminación de cualquier átomo de nitrógeno para evitar interacciones electrostáticas con los residuos aniónicos del receptor." },
    ],
    correctIndex: 2,
    explanation: "Respecto al paso de agonista a antagonista, hemos trabajado en clase con la atropina: mantenemos la cabeza catiónica y el éster, pero en el acilo colgamos grupos voluminosos, un fenilo y el hidroximetilo del ácido trópico, o dos anillos en otros antimuscarínicos. Esos grupos ocupan bolsillos hidrófobos accesorios, llevan la afinidad al rango nanomolar y frenan el cambio de conformación que activa el receptor.\n\nProponemos descartar la A porque nitro y sulfonamida no forman parte de este farmacóforo; la B porque la regla de Ing describe a los agonistas, y los antagonistas son más grandes; y la D porque sin nitrógeno catiónico se pierde el par iónico con el aspartato.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-11",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Confinamiento Farmacocinético de Ip",
    question: "El bromuro de ipratropio se administra por vía inhalatoria para el broncoespasmo en la EPOC. ¿Qué característica química impide que produzca efectos adversos atropínicos centrales?",
    questionSmiles: "CC(C)[N+]1(C)C2CCC1CC(C2)OC(=O)C(CO)c3ccccc3",
    options: [
      { text: "Su mayor lipofilia molecular le permite atravesar con gran rapidez el epitelio alveolar alcanzando concentraciones plasmáticas muy altas." },
      { text: "Su cabeza de amonio cuaternario con carga permanente previene la absorción y el paso por la BHE, evitando efectos adversos en SNC." },
      { text: "Posee un enlace éster modificado químicamente que resiste la degradación hidrolítica durante más de dos semanas en el parénquima pulmonar." },
      { text: "Actúa selectivamente como agonista nicotínico facilitando la contracción de la musculatura lisa bronquial durante las crisis respiratorias." },
    ],
    correctIndex: 1,
    explanation: "En cuanto al ipratropio, hemos visto en clase que es una atropina N-isopropilada: el nitrógeno queda cuaternario y con carga permanente. Por eso, inhalado, se absorbe poco en la mucosa, no cruza la barrera hematoencefálica y bloquea los receptores M3 del músculo liso bronquial durante 4 a 6 horas, sin los efectos centrales de la atropina.\n\nProponemos descartar la A porque la carga lo hace menos lipófilo, no más; la C porque su éster es el mismo de la atropina y no dura semanas; y la D porque es un antagonista muscarínico que relaja el bronquio, no un agonista nicotínico.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-12",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Aminoalcoholes Carbinólicos: Resist",
    question: "El trihexifenidilo es un anticolinérgico empleado en la enfermedad de Parkinson. ¿Qué elemento de su diseño químico le otorga mayor estabilidad metabólica que los ésteres atropínicos?",
    questionSmiles: "OC(CCN1CCCCC1)(c2ccccc2)C3CCCCC3",
    options: [
      { text: "La presencia de un puente disulfuro cíclico que estabiliza el anillo piperidínico frente a la acción oxidativa del citocromo P450." },
      { text: "La sustitución del anillo bencénico por un resto heterocíclico de pirimidina resistente al metabolismo de fase II hepático." },
      { text: "La incorporación de un enlace carbamato fluorado que resiste la desaminación oxidativa mediada por monoamino oxidasas neuronales." },
      { text: "El reemplazo del enlace éster por un carbinol terciario lipófilo que resulta completamente inmune a las esterasas plasmáticas." },
    ],
    correctIndex: 3,
    explanation: "Sobre el trihexifenidilo, hemos comprobado en clase que la clave está en lo que le falta: no tiene éster. Conserva la amina terciaria y los dos grupos voluminosos de un antimuscarínico, fenilo y ciclohexilo, pero el éster de la atropina lo cambiamos por un alcohol terciario situado a tres carbonos del nitrógeno. Las esterasas del plasma no tienen nada que hidrolizar, y por eso lo damos por vía oral en 3 tomas al día en el Parkinson.\n\nProponemos descartar la A porque no hay ningún disulfuro; la B porque conserva el benceno y no lleva pirimidina; y la C porque no contiene carbamato ni flúor.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-13",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Directa: Metacolina y Betanecol",
    badge: "Síntesis Directa de Metacolina",
    question: "En la síntesis directa de la metacolina a partir de óxido de propileno, ¿qué secuencia de reactivos construye el éster acético sobre el alcohol secundario y la cabeza de amonio cuaternario?",
    questionSmiles: "CC(=O)OC(C)C[N+](C)(C)C",
    options: [
      { text: "Condensación de Claisen entre acetato de etilo y cloruro de trimetilamonio en etóxido sódico, con reducción final del cetoéster mediante borohidruro." },
      { text: "Apertura del óxido de propileno con amoníaco anhidro seguida de carbamoilación con fosgeno y posterior alquilación exhaustiva con bromuro de etilo." },
      { text: "Apertura del epóxido con dimetilamina por el carbono menos impedido, acetilación con anhídrido acético y cuaternización con yoduro de metilo." },
      { text: "Adición de bromuro de metilmagnesio a cloroacetato de metilo seguida de hidrólisis ácida y tratamiento directo con trimetilamina en medio acuoso." },
    ],
    correctIndex: 2,
    explanation: "Respecto a la síntesis de la metacolina, hemos trabajado en clase una ruta de tres pasos: la dimetilamina abre el óxido de propileno por el carbono menos impedido (SN2) y da 1-(dimetilamino)propan-2-ol, con el hidroxilo en el carbono secundario. Acetilamos ese alcohol con anhídrido acético y, por último, el yoduro de metilo cuaterniza la amina terciaria. Así queda el metilo en β que distingue a la metacolina de la acetilcolina.\n\nProponemos descartar la A porque una condensación de Claisen no construye el amonio; la B porque fosgeno y amoníaco dan un carbamato y el bromuro de etilo pondría etilos en el nitrógeno; y la D porque el Grignard no conduce a este esqueleto.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-14",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Directa: Metacolina y Betanecol",
    badge: "Bifurcación Sintética: Metacolina vs Betanecol",
    question: "La metacolina y el betanecol comparten el intermedio 1-cloro-2-propanol. ¿Qué etapa diferencia la obtención de cada fármaco a partir de ese precursor común?",
    questionSmiles: "CC(O)CCl",
    options: [
      { text: "La acilación con cloruro de acetilo rinde betanecol, mientras que el calentamiento con urea en ácido sulfúrico concentrado rinde metacolina." },
      { text: "La reacción con isocianato de metilo rinde metacolina, mientras que la esterificación de Fischer con ácido fórmico en medio ácido rinde betanecol." },
      { text: "La oxidación del carbinol secundario a cetona rinde metacolina, mientras que la aminación reductora posterior con amoníaco rinde betanecol." },
      { text: "La acilación del hidroxilo con anhídrido acético rinde metacolina, mientras que la carbamoilación vía fosgeno y amoníaco anhidro rinde betanecol." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la bifurcación entre metacolina y betanecol, hemos visto en clase que las dos salen del mismo 1-cloro-2-propanol y que solo cambia el acilo que ponemos en el hidroxilo. En los dos casos la trimetilamina desplaza el cloro al final. Con anhídrido acético obtenemos el acetato, la metacolina, que la AChE aún hidroliza, aunque más despacio que la acetilcolina. Con fosgeno formamos el cloroformiato y el amoníaco lo convierte en carbamato: el betanecol, que resiste la hidrólisis y se toma por vía oral 3 o 4 veces al día.\n\nProponemos descartar la A porque invierte los dos productos; la B porque el isocianato de metilo daría un N-metilcarbamato y el ácido fórmico un formiato; y la C porque oxidar y aminar el carbinol elimina el oxígeno que ambos fármacos necesitan para el éster.",
    difficulty: "Medio"
  },
  {
    id: "t01-a-15",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Directa: Metacolina y Betanecol",
    badge: "Ruta Sintética Directa de Betanecol",
    question: "En la preparación sintética directa del betanecol a partir de 1-cloro-2-propanol, ¿qué secuencia de reactivos introduce el grupo carbamato?",
    questionSmiles: "CC(O)CCl",
    options: [
      { text: "Reacción con fosgeno (COCl₂) para obtener el cloroformiato intermedio seguida de aminólisis directa con amoniaco gaseoso anhidro." },
      { text: "Calentamiento prolongado con urea en medio de ácido sulfúrico concentrado con eliminación irreversible de agua azeotrópica en reflujo." },
      { text: "Acilación del alcohol secundario con cloruro de acetilo anhidro seguida de reacción con hidrazina y transposición térmica de Curtius." },
      { text: "Tratamiento con isocianato de metilo en presencia de piridina seca rindiendo directamente un derivado de N-metilcarbamato secundario." },
    ],
    correctIndex: 0,
    explanation: "Respecto al betanecol, hemos propuesto en clase una ruta de dos etapas. Partimos del 1-cloro-2-propanol, lo tratamos con fosgeno y obtenemos el cloroformiato; después añadimos amoníaco anhidro, que desplaza el cloruro del cloroformiato y nos deja el carbamato primario. Solo al final la trimetilamina cuaterniza el cloro. Hemos visto que el metilo en β quita casi toda la actividad nicotínica y que el carbamato aguanta la hidrólisis, así que el betanecol se toma por boca 3 o 4 veces al día.\n\nProponemos descartar la B porque la urea en ácido sulfúrico concentrado no carbamoila limpiamente este alcohol; la C porque el cloruro de acetilo y la transposición de Curtius no dan un carbamato sobre el oxígeno; y la D porque el isocianato de metilo daría un N-metilcarbamato, que no es el betanecol.",
    difficulty: "Medio"
  }
];

export const MODELO_B_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "t01-b-01",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Diferenciación Estructural de Recep",
    question: "¿Qué característica estructural y funcional fundamental distingue a los receptores muscarínicos de los receptores nicotínicos en la sinapsis colinérgica?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Los receptores muscarínicos son dímeros citoplasmáticos con actividad tirosina cinasa y los nicotínicos son canales activados por voltaje." },
      { text: "Los receptores nicotínicos son receptores acoplados a proteínas G triméricas y los muscarínicos operan como canales de calcio intracelular." },
      { text: "Ambos tipos de receptores presentan una estructura idéntica de siete dominios transmembrana diferenciándose sólo por su velocidad de apertura." },
      { text: "Los receptores muscarínicos son GPCRs de siete hélices transmembrana y los nicotínicos son canales iónicos pentaméricos activados por ligando." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a las dos familias de receptores colinérgicos, hemos visto en clase que no comparten arquitectura: los muscarínicos son GPCR metabotrópicos de siete hélices transmembrana que señalizan a través de proteínas G, mientras que los nicotínicos son canales iónicos ionotrópicos pentaméricos que se abren en milisegundos al unir el ligando. Esa diferencia marca la velocidad de la respuesta.\n\nProponemos descartar la A porque invierte los dos mecanismos y atribuye al muscarínico una tirosina cinasa inexistente, la B porque vuelve a cambiar los papeles metabotrópico e ionotrópico, y la C porque los nicotínicos no tienen siete dominios transmembrana ni se distinguen solo por la velocidad de apertura.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-02",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Geometría Conformacional Gauche de ",
    question: "En disolución acuosa y en el estado cristalino, la acetilcolina adopta preferentemente una conformación respecto al enlace central O–C–C–N⁺. ¿Cuál es y cuál es su origen?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "La conformación antiperiplanar con un ángulo de torsión de 180° que aleja al máximo las densidades de carga de ambos heteroátomos polares." },
      { text: "La conformación sinclinal (gauche) con ángulo diedro de unos 60° que sitúa los centros farmacofóricos a la distancia óptima de interacción." },
      { text: "La conformación eclipsada con ángulo diedro de 0° estabilizada por enlace por puente de hidrógeno intramolecular entre los metilos catiónicos." },
      { text: "Una mezcla equimolecular desordenada sin preferencia conformacional debido a la barrera de rotación nula en torno al enlace carbono-carbono." },
    ],
    correctIndex: 1,
    explanation: "Respecto a la conformación activa de la acetilcolina, hemos comprobado en clase por RMN de ¹H y por cristalografía que prefiere la disposición sinclinal o gauche, con un ángulo diedro O–C–C–N⁺ cercano a 60°. Esa geometría coloca el nitrógeno cuaternario y el oxígeno del éster a unos 3 Å, la distancia que el receptor muscarínico necesita entre sus dos puntos de anclaje.\n\nProponemos descartar la A porque la forma antiperiplanar de 180° solo domina en fase gas y no es la bioactiva, la C porque un puente de hidrógeno entre metilos catiónicos es imposible, y la D porque la barrera de rotación del enlace C–C no es nula y sí existe una conformación preferente.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-03",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Etapa Limitante Presináptica: Recap",
    question: "En el ciclo de biosíntesis y degradación de la acetilcolina en la sinapsis colinérgica, ¿cuál es el paso limitante que modula la velocidad de síntesis del neurotransmisor?",
    questionSmiles: "OCC[N+](C)(C)C",
    options: [
      { text: "La recaptación de colina mediante el transportador de alta afinidad CHT1 dependiente de sodio, diana que resulta inhibida por hemicolinio-3." },
      { text: "La fosforilación mitocondrial del acetil-CoA catalizada por fosfotransferasas dependientes de magnesio, estimulada por toxina botulínica." },
      { text: "La condensación citoplasmática mediada por colina acetiltransferasa, la cual es bloqueada competitivamente por concentraciones de nicotina." },
      { text: "La entrada pasiva de acetato libre a través de la bicapa lipídica presináptica, proceso acelerado por agentes bloqueantes de los canales de calcio." },
    ],
    correctIndex: 0,
    explanation: "En cuanto al reciclado de la acetilcolina, hemos insistido en clase en que lo que fija la velocidad de síntesis no es ninguna enzima, sino un transporte: la recaptación de colina por el transportador de alta afinidad CHT1, que la mete en la terminal junto con Na⁺ y que el hemicolinio-3 bloquea. La colina acetiltransferasa va sobrada de capacidad, así que cuando escasea la colina es ese transportador el que decide cuánta acetilcolina fabricamos.\n\nProponemos descartar la B porque no fosforilamos el acetil-CoA para armar acetilcolina y la toxina botulínica frena la exocitosis, la C porque la ChAT nunca es el cuello de botella ni la detiene la nicotina, y la D porque el acetato libre no cruza la membrana por difusión pasiva ni pinta nada en la etapa que marca el ritmo.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-04",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Selectividad Receptor: Alfa-Metilco",
    question: "La introducción de un sustituyente metilo en la cadena etilénica de la acetilcolina modifica drásticamente la selectividad por receptores. Indique la pauta correcta:",
    questionSmiles: "CC(=O)OCC(C)[N+](C)(C)C",
    options: [
      { text: "La alfa-metilcolina es un agonista selectivo muscarínico y la beta-metilcolina carece por completo de actividad sobre cualquier receptor." },
      { text: "Ambos derivados pierden la actividad agonista y actúan como antagonistas competitivos debido al excesivo volumen estérico de los metilos." },
      { text: "La alfa-metilcolina presenta mayor afinidad por receptores nicotínicos mientras que la beta-metilcolina muestra selectividad muscarínica." },
      { text: "Ambos análogos muestran idéntica selectividad muscarínica porque el receptor colinérgico no distingue la posición relativa del sustituyente." },
    ],
    correctIndex: 2,
    explanation: "En cuanto a los metilos sobre la cadena de la colina, hemos comprobado en clase que la posición decide la selectividad: la alfa-metilcolina conserva la acción nicotínica pero pierde casi toda la muscarínica, mientras que la beta-metilcolina, la metacolina, gana selectividad muscarínica y resiste algo mejor a la acetilcolinesterasa. Un solo metilo bien colocado reparte la molécula entre las dos familias.\n\nProponemos descartar la A porque invierte las posiciones alfa y beta, la B porque ninguno de los dos pierde su condición de agonista para volverse antagonista, y la D porque el receptor sí distingue dónde está el metilo y no da la misma selectividad a ambos derivados.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-05",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Betanecol: Resistencia Combinada y ",
    question: "El betanecol es un agonista colinérgico de acción prolongada empleado en la retención urinaria posoperatoria. ¿Qué dos modificaciones moleculares sustentan su perfil?",
    questionSmiles: "NC(=O)OC(C)C[N+](C)(C)C",
    options: [
      { text: "Un anillo bencénico rígido y un grupo sulfonato que proporcionan afinidad por canales iónicos y protección química frente a esterasas." },
      { text: "Un enlace éter inalterable y una amina terciaria no protonable que impiden el ataque de la triada catalítica de la acetilcolinesterasa sináptica." },
      { text: "Un grupo éster aromático y dos centros cuaternarios que inducen resistencia enzimática pero confieren selectividad hacia nicotínicos." },
      { text: "Un grupo carbamato resistente por resonancia junto a un grupo metilo en posición beta que confiere impedimento estérico y selectividad M." },
    ],
    correctIndex: 3,
    explanation: "En cuanto al betanecol, hemos visto en clase que ganamos duración y selectividad con dos retoques sobre la molécula de acetilcolina. Cambiamos el éster por un carbamato, que resiste a la acetilcolinesterasa porque el par del nitrógeno se deslocaliza hacia el carbonilo, y añadimos un metilo en beta, que estorba a la enzima y borra la afinidad nicotínica. Nos queda un agonista muscarínico puro que actúa durante horas sobre el músculo liso de la vejiga y el intestino.\n\nProponemos descartar la A porque el betanecol no lleva anillo bencénico ni grupo sulfonato, la B porque sí tiene un éster carbámico y su amina es cuaternaria y no terciaria, y la C porque el carbamato no es aromático ni le da ninguna afinidad nicotínica.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-06",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Cevimelina: Agonista Muscarínico Es",
    question: "La cevimelina es un agonista muscarínico prescrito en el síndrome de Sjögren para la xerostomía. ¿Cuál es su elemento estructural distintivo frente a los ésteres clásicos?",
    questionSmiles: "CC1OC2(CN3CCC2CC3)SC1",
    options: [
      { text: "Posee un grupo éster fosfato unido a un anillo de piperidina que simula fielmente la densidad de carga del neurotransmisor acetilcolina." },
      { text: "Presenta un sistema bicíclico de espirooxatiolano quinuclidina que carece de enlace éster, siendo refractaria a esterasas plasmáticas." },
      { text: "Contiene un núcleo de carbamato aromático cuaternario que libera fluoruro en el bolsillo activo bloqueando la degradación enzimática." },
      { text: "Incorpora una cadena alquílica larga de doce carbonos que ancla covalentemente la molécula a la superficie externa de la membrana celular." },
    ],
    correctIndex: 1,
    explanation: "Hemos visto en clase que la cevimelina, aprobada en 2000 para la xerostomía del síndrome de Sjögren, se aparta de los ésteres clásicos de colina. En lugar de una cabeza de trimetilamonio acíclica llevamos un sistema espirocíclico de oxatiolano y quinuclidina, sin enlace éster, de modo que las esterasas plasmáticas no la rompen y su efecto dura más. Esa amina terciaria rígida estimula sobre todo los receptores M1 y M3 de las glándulas salivales y lagrimales y toca poco el M2 cardíaco.\n\nProponemos descartar la A, que le atribuye un éster fosfato y una piperidina que no tiene; la C, porque no hay carbamato aromático ni liberación de fluoruro en el bolsillo activo; y la D, porque no existe ninguna cadena de doce carbonos que la ancle de forma covalente a la membrana.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-07",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Mecanismo y Cinética de Carbamoilac",
    question: "Al inhibir la acetilcolinesterasa mediante derivados de carbamato como la neostigmina, ¿cuál es el fundamento mecanístico de su carácter pseudoirreversible?",
    questionSmiles: "CN(C)C(=O)Oc1cccc(c1)[N+](C)(C)C",
    options: [
      { text: "El fármaco se coordina de forma irreversible con el triptófano del subsitio aniónico bloqueando la salida de los reactivos polares." },
      { text: "La molécula se oxida en el fondo de la cavidad catalítica generando un precipitado insoluble que bloquea el acceso a la serina." },
      { text: "La enzima carbamoilada en Ser203 sufre una hidrólisis sumamente lenta (orden de horas) frente a la enzima acetilada rápida." },
      { text: "El grupo fenólico saliente establece un enlace covalente cruzado irreversible entre la histidina y el glutamato de la tríada." },
    ],
    correctIndex: 2,
    explanation: "En cuanto a los carbamatos como la neostigmina, hemos comprobado en clase que la serina catalítica, la Ser203, ataca al carbonilo carbámico y queda carbamoilada. Ese aducto se hidroliza con lentitud, en el orden de horas, frente a los microsegundos que tarda en regenerarse la enzima acetilada por la acetilcolina. Por eso hablamos de inhibición pseudoirreversible: la enzima vuelve, pero muy despacio.\n\nProponemos descartar la A porque no hay coordinación irreversible con un triptófano del subsitio aniónico, la B porque no se forma ningún precipitado oxidado, y la D porque el carbamato no entrecruza covalentemente la histidina con el glutamato de la tríada.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-08",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Modulación Alostérica Positiva (PAM",
    question: "La galantamina ofrece una acción terapéutica particular en el tratamiento de la enfermedad de Alzheimer gracias a un mecanismo dual. ¿En qué consiste?",
    questionSmiles: "COc1ccc2c3c1O[C@H]1C[C@@H](O)C=C[C@@]31CCN(C)C2",
    options: [
      { text: "Inhibe de forma competitiva reversible la AChE y actúa a la vez como modulador alostérico positivo (PAM) de receptores nicotínicos." },
      { text: "Actúa como inhibidor covalente irreversible de la AChE y como antagonista competitivo selectivo de los receptores muscarínicos M1." },
      { text: "Bloquea la captación neuronal de colina en la terminal presináptica y estimula la recaptación vesicular de acetato en el citosol." },
      { text: "Induce la degradación selectiva de la butirilcolinesterasa plasmática y activa los canales de calcio dependientes de voltaje en axones." },
    ],
    correctIndex: 0,
    explanation: "Hemos explicado en clase que la galantamina, aprobada en 2001 para el Alzheimer, debe su interés a que trabaja en dos frentes a la vez. Por un lado inhibe la acetilcolinesterasa de forma competitiva y reversible, y por otro se une como modulador alostérico positivo a los receptores nicotínicos neuronales de los subtipos alfa4-beta2 y alfa7. Con lo primero subimos la acetilcolina que queda en la sinapsis y con lo segundo afinamos la respuesta de la neurona a ese neurotransmisor.\n\nProponemos descartar la B, que la pinta como inhibidor covalente irreversible y antagonista muscarínico; la C, porque no interfiere en la captación de colina ni mueve acetato; y la D, porque ni degrada la butirilcolinesterasa ni abre canales de calcio dependientes de voltaje.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-09",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Fenómeno de Envejecimiento (Aging) ",
    question: "Tras la fosforilación de la acetilcolinesterasa por ciertos organofosforados como el somán o el sarín, la enzima se vuelve irreversiblemente refractaria. ¿A qué se debe?",
    questionSmiles: "CC(C)OP(=O)(C)F",
    options: [
      { text: "La protonación reversible de la histidina catalítica que desplaza el catión magnesio necesario para la catálisis enzimática fisiológica." },
      { text: "La migración intramolecular del grupo fosforilo hacia el residuo de triptófano vecino en la entrada de la garganta hidrofóbica activa." },
      { text: "La racemización del centro fosforado con pérdida de la afinidad por reactivadores derivados de oximas y desnaturalización de la proteína." },
      { text: "La desalquilación no enzimática del aducto enzima-fosforilado que genera una carga negativa neta que repele el ataque de la pralidoxima." },
    ],
    correctIndex: 3,
    explanation: "Respecto al envejecimiento de la colinesterasa fosforilada, hemos visto en clase que el aducto sobre la serina pierde uno de sus grupos alquilo por una desalquilación no enzimática, por ejemplo el isopropilo en el caso del sarín. Queda un oxígeno con carga negativa sobre el fósforo que apaga su carácter electrófilo y, con ello, el ataque de reactivadores como la pralidoxima ya no es posible.\n\nProponemos descartar la A porque no hay catión magnesio implicado en esta catálisis, la B porque el fosforilo no migra a un triptófano vecino, y la C porque el problema no es una racemización ni una desnaturalización de la proteína, sino la carga aniónica del aducto envejecido.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-10",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Atropina como Mezcla Racémica Natur",
    question: "La atropina utilizada en clínica se presenta como una mezcla racémica (±), a pesar de proceder de la planta Atropa belladonna. ¿Cuál es el origen químico de este hecho?",
    questionSmiles: "CN1C2CCC1CC(C2)OC(=O)C(CO)c3ccccc3",
    options: [
      { text: "El vegetal biosintetiza exclusivamente el racemato mediante una ruta enzimática que carece por completo de estereoselectividad óptica." },
      { text: "Se aísla a partir de la (-)-hiosciamina natural, la cual sufre una racemización espontánea en el carbono alfa del éster durante el proceso." },
      { text: "Procede de una ruta semisintética donde el acoplamiento entre tropanol y ácido trópico transcurre con pérdida total de los centros quirales." },
      { text: "Ambos enantiómeros poseen idéntica afinidad por el receptor muscarínico debido a que el centro quiral no participa en el anclaje a la diana." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la atropina, hemos comprobado en clase que la planta no fabrica el racemato: Atropa belladonna biosintetiza solo la (−)-(S)-hiosciamina. Durante la extracción en medio alcalino, el carbono alfa al carbonilo del éster trópico se enoliza con facilidad y racemiza, de modo que lo que aislamos es la (±)-atropina. La actividad antimuscarínica reside casi toda en el enantiómero levógiro.\n\nProponemos descartar la A porque la ruta vegetal sí es estereoselectiva y no produce racemato, la C porque la atropina clínica es natural, no semisintética con pérdida de quiralidad, y la D porque el centro quiral sí influye en la afinidad, ya que los dos enantiómeros no son equipotentes.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-11",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Butilescopolamina: Confinamiento Pe",
    question: "El bromuro de butilescopolamina es un fármaco ampliamente prescrito en cólicos gastrointestinales y renales. ¿Cuál es la base de su ausencia de efectos sedantes en el SNC?",
    questionSmiles: "CCCC[N+]1(C)C2CC(C1C3OC23)OC(=O)C(CO)c4ccccc4",
    options: [
      { text: "La supresión del puente epóxido en el anillo de tropano que acelera la excreción renal reduciendo de manera drástica la toxicidad sistémica." },
      { text: "La escisión del anillo bicíclico para convertirlo en una cadena alifática flexible que incrementa la selectividad espasmolítica digestiva." },
      { text: "La introducción de un resto butilo cuaternario que confiere carga formal permanente impidiendo atravesar la barrera hematoencefálica." },
      { text: "La sustitución del éster trópico por una función amida alifática primaria que confiere resistencia frente a esterasas de la luz intestinal." },
    ],
    correctIndex: 2,
    explanation: "En cuanto al bromuro de butilescopolamina, hemos comprobado en clase que su ausencia de efectos sedantes nace de una sola decisión de diseño: cuaternizar el nitrógeno del tropano con un butilo. Al hacerlo dejamos una carga positiva permanente sobre el nitrógeno y un LogP muy bajo, y ese catión fijo no logra cruzar la barrera hematoencefálica ni atravesar bien la pared intestinal. El fármaco se queda bloqueando los receptores M3 del plexo mientérico, justo donde queremos frenar el espasmo del cólico, sin llegar nunca al cerebro.\n\nProponemos descartar la A, que se inventa una supresión del puente epóxido del tropano para explicar la baja toxicidad; la B, porque el anillo bicíclico del tropano no se abre a una cadena alifática; y la D, porque mantenemos el éster trópico y en ningún momento lo convertimos en una amida.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-12",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Biperideno vs Tropicamida: Diferenc",
    question: "Al comparar las estructuras y aplicaciones del biperideno y la tropicamida, identifique la correlación molecular y clínica acertada:",
    questionSmiles: "OC(CCN1CCCCC1)(c2ccccc2)C3CC4C=CC3C4",
    options: [
      { text: "El biperideno es un aminoalcohol terciario lipófilo para Parkinson central; la tropicamida es una amida terciaria para midriasis diagnóstica." },
      { text: "El biperideno es un catión amonio cuaternario para broncodilatación en EPOC; la tropicamida es un carbinol bicíclico para tratamiento de úlcera." },
      { text: "La tropicamida posee una carga formal permanente positiva que confiere cicloplejía prolongada; el biperideno es un éster de acción ultracorta." },
      { text: "Ambos son amonios cuaternarios hidrófilos que se administran conjuntamente por vía oftálmica para tratar el glaucoma de ángulo cerrado." },
    ],
    correctIndex: 0,
    explanation: "Respecto al biperideno y la tropicamida, hemos visto en clase que comparten el patrón antimuscarínico pero con destinos opuestos. El biperideno es un aminoalcohol terciario y lipófilo que cruza bien la barrera hematoencefálica y bloquea los M1 del estriado en el Parkinson. La tropicamida es una amida terciaria de uso oftálmico tópico, midriática y ciclopléjica de acción corta, con recuperación en unas 4 a 6 horas.\n\nProponemos descartar la B porque ninguno es un amonio cuaternario ni se usan para EPOC o úlcera, la C porque la tropicamida no tiene carga permanente ni da cicloplejía prolongada y el biperideno no es un éster ultracorto, y la D porque no son amonios cuaternarios hidrófilos ni tratan el glaucoma.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-13",
    topicId: "tema-01",
    block: "Bloque 5 · Mecanismos de Acción y Síntesis Directa",
    badge: "Mecanismo de Apertura y Desensibili",
    question: "A nivel molecular, ¿qué cambio conformacional desencadena la unión de dos moléculas de acetilcolina en el receptor nicotínico muscular (nAChR)?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Fosforilación del bucle citoplasmático por cinasas celulares induciendo la escisión proteolítica irreversible del canal iónico." },
      { text: "Disociación de las subunidades alfa en monómeros citoplasmáticos solubles debido a cambios bruscos del potencial de membrana." },
      { text: "Oligomerización de varios pentámeros en la membrana plasmática formando un megaporos no selectivo permeable a proteínas globulares." },
      { text: "Rotación de las hélices transmembrana M2 desplazando el anillo de leucinas de la compuerta para permitir el influjo catiónico." },
    ],
    correctIndex: 3,
    explanation: "En cuanto al receptor nicotínico muscular, hemos visto en clase que hacen falta dos moléculas de acetilcolina, una en la interfase alfa-gamma y otra en la alfa-delta, para que se abra el canal. Esa unión concertada hace girar las hélices transmembrana M2 y desplaza el anillo de leucinas que cierra el poro, con lo que entran cationes, sobre todo Na⁺, y la membrana se despolariza.\n\nProponemos descartar la A porque el canal no se abre por fosforilación ni se escinde, la B porque las subunidades alfa no se disocian a monómeros solubles, y la C porque no se oligomerizan varios pentámeros en un megaporo permeable a proteínas.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-14",
    topicId: "tema-01",
    block: "Bloque 5 · Mecanismos de Acción y Síntesis Directa",
    badge: "Síntesis Orgánica Directa de Trihex",
    question: "En la ruta sintética directa del trihexifenidilo, ¿qué dos etapas consecutivas permiten construir el esqueleto del aminoalcohol carbinólico?",
    questionSmiles: "OC(CCN1CCCCC1)(c2ccccc2)C3CCCCC3",
    options: [
      { text: "Condensación de Claisen de fenilacetato con ciclohexanona en medio básico y posterior aminación reductora catalítica con piperidina." },
      { text: "Acilación de Friedel-Crafts de benceno con cloruro de acriloilo sobre AlCl₃ y posterior adición organometálica de tipo Reformatsky." },
      { text: "Reacción de Mannich de acetofenona, formaldehído y piperidina en medio ácido seguida de adición con bromuro de ciclohexilmagnesio." },
      { text: "Acoplamiento de Heck entre bromobenceno y 1-alilpiperidina catalizado por paladio seguido de epoxidación con perácidos aromáticos." },
    ],
    correctIndex: 2,
    explanation: "Hemos armado en clase el trihexifenidilo en dos pasos que conviene tener claros. Primero montamos una reacción de Mannich con acetofenona, formaldehído y piperidina en medio ácido, que nos da la beta-aminocetona. Después hacemos una adición de Grignard con bromuro de ciclohexilmagnesio sobre ese carbonilo y cerramos el carbinol terciario que caracteriza al aminoalcohol. Con esas dos reacciones tenemos el esqueleto entero.\n\nProponemos descartar la A porque una condensación de Claisen con aminación reductora no arma este carbinol, la B porque ni la acilación de Friedel-Crafts ni una Reformatsky meten la piperidina, y la D porque un acoplamiento de Heck con epoxidación no llega al aminoalcohol terciario.",
    difficulty: "Medio"
  },
  {
    id: "t01-b-15",
    topicId: "tema-01",
    block: "Bloque 5 · Mecanismos de Acción y Síntesis Directa",
    badge: "Síntesis Orgánica Directa de Adifen",
    question: "En la preparación sintética directa del antiespasmódico adifenina, ¿qué reactivos y condiciones conducen eficazmente al éster aminoalcohólico?",
    questionSmiles: "CCN(CC)CCOC(=O)C(c1ccccc1)c2ccccc2",
    options: [
      { text: "Condensación entre difenilcetena y dietilcloroamina en presencia de etóxido sódico en medio alcohólico anhidro a temperatura ambiente." },
      { text: "Reacción entre cloruro de difenilacetilo y 2-(dietilamino)etanol en disolvente aprótico anhidro en presencia de una base aceptora." },
      { text: "Acoplamiento radicalario entre ácido difenilacético y dietilamina libre promovido por peróxidos orgánicos a temperaturas elevadas." },
      { text: "Alquilación reductora de difenilmetano con carbonato de dietilaminoetilo catalizada por ácido sulfúrico concentrado a reflujo suave." },
    ],
    correctIndex: 1,
    explanation: "Respecto a la síntesis de la adifenina, hemos visto en clase que la vía limpia es una acilación sobre el oxígeno: hacemos reaccionar el cloruro de difenilacetilo con 2-(dietilamino)etanol en un disolvente aprótico anhidro y con una base no nucleófila, como trietilamina o piridina, que captura el HCl liberado. Así formamos el éster sin que la amina terciaria se cuaternice sobre sí misma.\n\nProponemos descartar la A porque la difenilcetena con una cloroamina no es la ruta al éster aminoalcohólico, la C porque un acoplamiento radicalario con peróxidos no esterifica el ácido difenilacético, y la D porque una alquilación reductora con ácido sulfúrico a reflujo no conduce a la adifenina.",
    difficulty: "Medio"
  }
];

export const MODELO_C_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "t01-c-01",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Interacción de Enlace de Hidrógeno ",
    question: "El oxígeno carbonílico del enlace éster de la acetilcolina desempeña un papel clave en el receptor muscarínico. ¿Cuál es su interacción molecular primaria?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Actúa como aceptor de enlace de hidrógeno con un residuo conservado (como Asn o Thr) estabilizando la conformación activa del receptor." },
      { text: "Cede electrones para formar un enlace covalente dativo irreversible con cationes de hierro presentes en el bolsillo de unión proteico." },
      { text: "Genera una repulsión estérica voluntaria que expulsa las moléculas de agua circundantes aumentando la entropía de solvatación del ligando." },
      { text: "Sufre un ataque nucleófilo por parte de un residuo de histidina desprotonada para formar un enlace acilo covalente transitorio y reversible." },
    ],
    correctIndex: 0,
    explanation: "En cuanto al oxígeno carbonílico del éster de la acetilcolina, hemos visto en clase que trabaja como aceptor de enlace de hidrógeno frente a residuos conservados del fondo de la cavidad ortostérica, como una tirosina o una asparagina, y que así orienta el dipolo de la molécula y ayuda a anclar la cabeza de amonio cuaternario. Es un carbonilo sin enlaces O-H, de modo que solo puede recibir el hidrógeno, nunca cederlo.\n\nProponemos descartar la B porque el receptor muscarínico es un GPCR sin hierro ni enlaces covalentes dativos, la C porque expulsar agua por repulsión estérica no es una interacción de reconocimiento, y la D porque un ataque de histidina formaría un acilo covalente propio de la esterasa, no del receptor.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-02",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Rotación y Flexibilidad en la Caden",
    question: "La cadena de dos carbonos (puente etilénico) de la acetilcolina posee una elevada flexibilidad conformacional. ¿Cómo influye dicha propiedad en su perfil farmacológico?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "El enlace C-C posee rotación completamente impedida por enlaces de hidrógeno intramoleculares, forzando una estructura rígida plana en agua." },
      { text: "La molécula adopta con exclusividad la conformación eclipsada de máxima energía para superar la barrera dipolar generada por el nitrógeno." },
      { text: "La rotación permite estados sinclinal y antiperiplanar, siendo la sinclinal (gauche) la predominante en el complejo de unión muscarínico." },
      { text: "El puente de dos metilenos polimeriza espontáneamente en ausencia de disolventes próticos impidiendo la rotación en medio fisiológico." },
    ],
    correctIndex: 2,
    explanation: "Respecto al puente etilénico de dos carbonos, hemos comprobado en clase que su enlace sigma C-C gira con una barrera baja, de unas 3 kcal/mol, así que en disolución la acetilcolina interconvierte sin esfuerzo confórmeros anti y gauche. El receptor muscarínico selecciona el gauche (sinclinal, ángulo cercano a 60°), que acerca el amonio y el éster a la distancia justa de reconocimiento, en torno a 3,2 Å.\n\nProponemos descartar la A porque no hay dobles enlaces ni puentes intramoleculares que bloqueen la rotación en agua, la B porque la conformación eclipsada es el máximo de energía y nunca la poblada, y la D porque un éster sencillo de dos metilenos no polimeriza en medio fisiológico.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-03",
    topicId: "tema-01",
    block: "Bloque 1 · Fundamentos y Farmacóforo de ACh",
    badge: "Catálisis Enzimática en AChE: Tríad",
    question: "En la tríada catalítica de la acetilcolinesterasa (Ser203, His447, Glu334), ¿cuál es la función mecanística coordinada de His447 y Glu334 durante la acetilación de Ser203?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Glu334 protona directamente a la serina para neutralizar su carácter nucleófilo facilitando la aproximación dipolar del grupo acetilo." },
      { text: "His447 establece un enlace covalente dativo con el nitrógeno cuaternario anclando la molécula de acetilcolina en el fondo de la cavidad." },
      { text: "La tríada catalítica estabiliza el ión oxianión intermedio por repulsión iónica sin participar en transferencias de protones en el ciclo." },
      { text: "Glu334 orienta y polariza a His447, la cual actúa como base general sustrayendo el protón de Ser203 para potenciar su ataque nucleófilo." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la tríada catalítica de la acetilcolinesterasa, hemos comprobado en clase cómo funciona su relé de carga. El carboxilato de Glu334 sujeta y polariza a His447; esta histidina, ya como base general, le quita el protón al hidroxilo de Ser203. Nos queda un alcóxido muy nucleófilo que ataca el carbonilo de la acetilcolina casi a la velocidad de difusión, y por eso la hidrólisis sale tan veloz.\n\nProponemos descartar la A porque Glu334 no protona la serina, lo que hace es estabilizar a la histidina, la B porque His447 no forma enlaces dativos con el amonio cuaternario, y la C porque la tríada sí mueve protones y el oxianión se estabiliza por puentes de hidrógeno, no por repulsión iónica.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-04",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Mimetismo Estéreo: (S)-Metacolina y",
    question: "Al comparar tridimensionalmente la (+)-muscarina natural y la (S)-metacolina, ¿qué coincidencia estereoquímica explica la superior potencia del enantiómero S?",
    questionSmiles: "CC(=O)O[C@@H](C)C[N+](C)(C)C",
    options: [
      { text: "El grupo beta-metilo en (R)-metacolina orienta el amonio hacia el exterior impidiendo toda interacción con el residuo de aspartato diana." },
      { text: "El grupo beta-metilo en configuración S reproduce la orientación del metilo en C-5 y la conformación gauche bioactiva de (+)-muscarina." },
      { text: "La configuración R provoca la desprotonación espontánea del nitrógeno cuaternario en el fondo del bolsillo del receptor colinérgico diana." },
      { text: "La orientación S incrementa el peso molecular del ligando reduciendo de manera drástica su tasa de difusión transmembrana en la sinapsis." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la eudismia de la metacolina, hemos visto que la (S)-metacolina reproduce la orientación del metilo del C-5 de la (+)-muscarina natural y su conformación gauche bioactiva, de modo que ese metilo cae en un hueco hidrófobo sin impedimento del receptor muscarínico. Esa coincidencia en tres dimensiones explica que el eutómero S sea bastante más potente que el R.\n\nProponemos descartar la A porque invierte los centros y adjudica la actividad a la forma R, la C porque un amonio cuaternario no se desprotona en el fondo del bolsillo, y la D porque un simple metilo apenas cambia el peso molecular y la difusión no decide aquí la potencia.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-05",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Jerarquía de Estabilidad Metabólica",
    question: "Considere la serie de análogos de acetilcolina: acetilcolina, metacolina, carbacol y betanecol. ¿Cuál es el orden creciente de estabilidad metabólica frente a AChE?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Carbacol < Acetilcolina < Metacolina < Betanecol, ya que los carbamatos aceleran notablemente el ataque nucleófilo en la cavidad activa." },
      { text: "Betanecol < Metacolina < Carbacol < Acetilcolina, ya que los sustituyentes beta aumentan la accesibilidad al bolsillo catalítico de la serina." },
      { text: "Acetilcolina < Metacolina < Carbacol < Betanecol, combinando sucesivamente impedimento estérico beta y resonancia donadora del carbamato." },
      { text: "Metacolina < Betanecol < Acetilcolina < Carbacol, porque la presencia del centro quiral favorece la aproximación de la serina catalítica." },
    ],
    correctIndex: 2,
    explanation: "Respecto a la estabilidad frente a la AChE, hemos comprobado en clase el orden acetilcolina < metacolina < carbacol < betanecol. La acetilcolina se hidroliza en milisegundos; el metilo en beta de la metacolina estorba a la serina y la frena algo; y el carbamato de carbacol y betanecol cede densidad al carbonilo por efecto +M y lo vuelve casi inerte a la hidrólisis.\n\nProponemos descartar la A porque coloca al carbacol como el más lábil cuando es de los más estables, la B porque invierte la serie dejando la acetilcolina como la más resistente, y la D porque el centro quiral de la metacolina no acelera el ataque de la serina.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-06",
    topicId: "tema-01",
    block: "Bloque 2 · Agonistas Directos y SAR",
    badge: "Pilocarpina: Farmacóforo y Protonac",
    question: "A diferencia de la mayoría de los agonistas muscarínicos, la pilocarpina carece de un nitrógeno cuaternario. ¿Cómo interactúa eficazmente con el receptor?",
    questionSmiles: "CCC1C(COC1=O)Cc2cnc[nH]2",
    options: [
      { text: "El nitrógeno del anillo de imidazol se protona parcialmente a pH fisiológico mimetizando la cabeza catiónica y la lactona aporta el oxígeno." },
      { text: "El heterociclo de imidazol actúa como dador de enlaces covalentes directos con el zinc catalítico del canal iónico nicotínico postsináptico." },
      { text: "La lactona aromática se abre reversiblemente en el plasma rindiendo un ácido carboxílico que interacciona con los residuos básicos del canal." },
      { text: "La molécula carece de interacciones polares actuando de forma indirecta mediante la inhibición competitiva de esterasas en la hendidura sináptica." },
    ],
    correctIndex: 0,
    explanation: "Sobre la pilocarpina, hemos visto que suple la falta de amonio cuaternario con un imidazol que a pH 7,4 queda parcialmente protonado, del orden del 20 al 30% como catión; esa forma catiónica imita la cabeza de la acetilcolina frente al carboxilato del receptor, mientras la gamma-lactona aporta el oxígeno que mimetiza al éster.\n\nProponemos descartar la B porque el imidazol ni es permanentemente cuaternario ni actúa sobre un canal nicotínico, la C porque la lactona no es aromática ni se abre para dar un ácido activo, y la D porque la pilocarpina sí establece interacciones polares y es un agonista, no un inhibidor de esterasas.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-07",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Rivastigmina: Inhibidor Pseudoirrev",
    question: "La rivastigmina se emplea en la demencia tipo Alzheimer. ¿Qué rasgo estructural le confiere una selectividad enzimática central y prolongada acción terapéutica?",
    questionSmiles: "CCN(C)C(=O)Oc1cccc([C@H](C)N(C)C)c1",
    options: [
      { text: "Un grupo amonio cuaternario hidrófilo que impide su distribución periférica facilitando un transporte activo mediado por vesículas a encéfalo." },
      { text: "Un enlace éster fosfato aromático que forma enlaces covalentes irreversibles con la butirilcolinesterasa de los miocitos periféricos." },
      { text: "Un núcleo pirroloindólico oxidable que genera radicales libres en la vecindad de las placas beta-amiloides neutralizando su toxicidad neuronal." },
      { text: "Un grupo carbamato lipófilo con amina terciaria que cruza la BHE y carbamoila la serina catalítica de la AChE cerebral durante horas." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la rivastigmina, hemos trabajado su carbamato lipófilo N-etil-N-metilo unido a un fenol, junto a una amina terciaria que a pH fisiológico guarda fracción neutra y cruza la barrera hematoencefálica. Ya en el cerebro carbamoila despacio la serina de la AChE, con una inhibición que dura en torno a 10 horas, y se elimina por sulfoconjugación sin pasar por el citocromo P450.\n\nProponemos descartar la A porque un amonio cuaternario no entraría en el SNC, la B porque no forma enlaces covalentes irreversibles de tipo fosfato, y la C porque no genera radicales libres ni actúa sobre las placas de beta-amiloide.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-08",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Evolución Molecular: De Tacrina a D",
    question: "La tacrina fue el primer inhibidor de AChE aprobado para Alzheimer pero se retiró por severa hepatotoxicidad. ¿Cómo solucionó el diseño de donepezilo este problema?",
    questionSmiles: "c1ccc2c(c1)c(c3c(n2)CCCC3)N",
    options: [
      { text: "Se incorporó un grupo amonio cuaternario con carga fija que confina la molécula al hígado impidiendo su metabolismo oxidativo por citocromos." },
      { text: "Se reemplazó el núcleo aminoacridínico reactivo por un sistema de bencilpiperidina e indanona que inhibe de modo reversible no hepatotóxico." },
      { text: "Se eliminaron todos los heteroátomos aromáticos de la molécula transformándola en un lípido insaponificable que no requiere excreción biliar." },
      { text: "Se añadió un enlace carbamato fluorado que suprime por completo la formación de metabolitos reactivos de tipo quinona imina en hepatocitos." },
    ],
    correctIndex: 1,
    explanation: "Sobre el paso de la tacrina al donepezilo, hemos visto que la tacrina, de núcleo aminoacridínico, se retiró por hepatotoxicidad grave con hipertransaminasemia. El donepezilo cambia ese núcleo reactivo por un sistema de bencilpiperidina e indanona que inhibe la AChE de forma reversible, sin metabolitos quinónicos hepatotóxicos y con una semivida larga, cercana a 70 horas, que permite una sola toma al día.\n\nProponemos descartar la A porque un amonio cuaternario no confinaría el fármaco al hígado, la C porque no se eliminan los heteroátomos aromáticos de la molécula, y la D porque el donepezilo no lleva ningún carbamato fluorado.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-09",
    topicId: "tema-01",
    block: "Bloque 3 · Inhibidores de AChE y Reactivadores",
    badge: "Función del Catión Piridinio en la ",
    question: "La pralidoxima posee un nitrógeno cuaternario de N-metilpiridinio contiguo a la función aldoxima. ¿Cuál es la justificación fisicoquímica de este catión?",
    questionSmiles: "O/N=C/c1cccc[n+]1C",
    options: [
      { text: "El catión piridinio ancla la molécula en el subsitio aniónico orientando con precisión el ión oximato frente al fósforo electrofílico." },
      { text: "El nitrógeno cuaternario permite que la pralidoxima atraviese con facilidad la barrera hematoencefálica para reactivar la enzima central." },
      { text: "El anillo aromático reacciona por sustitución electrófila desactivando las moléculas de organofosforado libres en la hendidura sináptica." },
      { text: "La carga positiva oxida al residuo de histidina catalítica impidiendo que continúe la hidrólisis anormal de fosfoésteres en la serina." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a la pralidoxima (2-PAM), hemos comprobado que su N-metilpiridinio porta una carga positiva fija que la ancla en el subsitio aniónico periférico de la enzima. Ese anclaje coloca el grupo oximato justo enfrente del átomo de fósforo del inhibidor fosforilante, de modo que el nucleófilo ataca en el ángulo adecuado y reactiva la serina bloqueada.\n\nProponemos descartar la B porque, al ser cuaternaria, apenas cruza la barrera hematoencefálica para actuar en el SNC, la C porque el anillo no hace sustitución electrófila sobre el tóxico, y la D porque el piridinio no oxida la histidina catalítica.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-10",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Bromuro de Tiotropio: Selectividad ",
    question: "El bromuro de tiotropio se administra una sola vez al día en EPOC gracias a su selectividad cinética. ¿Qué modificación molecular explica su disociación tan lenta?",
    questionSmiles: "C[N+]1(C)C2CC(C1C3OC23)OC(=O)C(O)(c4cccs4)c5cccs5",
    options: [
      { text: "La reducción de su volumen estérico que acelera el transporte activo en el músculo liso bronquial mediado por transportadores de cationes." },
      { text: "La sustitución del anillo de tropano por una amina voluminosa que resiste la hidrólisis por esterasas en el tejido respiratorio periférico." },
      { text: "La formación de un enlace covalente coordinado con el receptor muscarínico que impide la inactivación por internalización endocítica rápida." },
      { text: "La incorporación de dos anillos aromáticos ditienilo voluminosos que retardan drásticamente la constante de disociación del receptor M3." },
    ],
    correctIndex: 3,
    explanation: "Sobre el bromuro de tiotropio, hemos visto que su selectividad es cinética y no termodinámica: con afinidad parecida por M1, M2 y M3, se separa muy despacio del receptor M3 bronquial, con una semivida de disociación por encima de 35 horas, y bastante más rápido del M2. Esa lentitud se la dan los dos anillos voluminosos de ditienilo, que retrasan la constante de disociación y sostienen la broncodilatación 24 horas con una sola inhalación diaria.\n\nProponemos descartar la A porque no reduce volumen ni usa transporte activo, la B porque conserva el anillo de tropano y no incorpora amina voluminosa nueva, y la C porque no forma enlaces covalentes con el receptor.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-11",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Parámetros Fisicoquímicos y Confina",
    question: "¿Qué combinación de propiedades fisicoquímicas en una molécula anticolinérgica asegura que quede confinada en periferia sin penetrar en el encéfalo?",
    questionSmiles: "CC(C)[N+]1(C)C2CCC1CC(C2)OC(=O)C(CO)c3ccccc3",
    options: [
      { text: "Una elevada lipofilia (LogP > 4.5) combinada con un área polar superficial (TPSA) baja inferior a 25 Å² que excluye la penetración celular." },
      { text: "Un peso molecular superior a 1500 Da que supera el umbral de filtración glomerular impidiendo el transporte por transportadores endoteliales." },
      { text: "Una carga positiva neta permanente (ionización 100%), hidrofilia elevada y TPSA efectiva alta que bloquean la difusión pasiva por la BHE." },
      { text: "Una susceptibilidad extrema a la degradación por aminopeptidasas del endotelio vascular cerebral que destruyen el fármaco antes de cruzar." },
    ],
    correctIndex: 2,
    explanation: "Respecto a los anticolinérgicos confinados en periferia, hemos trabajado que una carga positiva permanente (ionización del 100%), una hidrofilia alta y una superficie polar elevada impiden la difusión pasiva por la barrera hematoencefálica. Por eso el ipratropio o la neostigmina, con amonio cuaternario y LogP negativo, se quedan en el compartimento periférico, mientras las aminas terciarias como la atropina guardan fracción neutra y sí entran en el SNC.\n\nProponemos descartar la A porque invierte la relación, ya que mucha lipofilia favorecería la entrada, la B porque ningún fármaco pesa 1500 Da, y la D porque no son las aminopeptidasas endoteliales las que frenan el paso.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-12",
    topicId: "tema-01",
    block: "Bloque 4 · Antagonistas y Farmacocinética BHE",
    badge: "Ciclopentolato vs Tropicamida: Dura",
    question: "Tanto ciclopentolato como tropicamida se emplean como midriáticos en exploraciones oculares. ¿Cuál es la base química de la acción más breve de la tropicamida?",
    questionSmiles: "CN(C)CCOC(=O)C(c1ccccc1)C2(O)CCCC2",
    options: [
      { text: "La presencia de una función amida en la tropicamida que confiere menor afinidad y disociación rápida respecto al éster de ciclopentolato." },
      { text: "El grupo amino cuaternario de la tropicamida que sufre una hidrólisis ácida instantánea en contacto con las sales del fluido lagrimal ocular." },
      { text: "La menor solubilidad de la tropicamida en el humor acuoso que induce su precipitación mecánica en forma de microcristales insolubles inertes." },
      { text: "La degradación fotoquímica del anillo de piridina de la tropicamida inducida por la luz azul empleada en la lámpara de hendidura diagnóstica." },
    ],
    correctIndex: 0,
    explanation: "En cuanto al midriático de acción más breve, hemos visto que la tropicamida lleva una función amida, menos afín y de disociación rápida del receptor M3 del músculo ciliar, por lo que la visión se recupera en unas 4 a 6 horas, cómoda para explorar el fondo de ojo. El ciclopentolato, en cambio, es un éster que se separa mucho más despacio y prolonga la cicloplejía más de 24 horas.\n\nProponemos descartar la B porque la tropicamida no tiene amonio cuaternario ni sufre hidrólisis ácida instantánea, la C porque no precipita en microcristales en el humor acuoso, y la D porque no se degrada por la luz de la lámpara de hendidura.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-13",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Orgánica Directa de Fármacos Colinérgicos",
    badge: "Síntesis Orgánica Directa de Neosti",
    question: "En la síntesis industrial de la neostigmina a partir de 3-(dimetilamino)fenol, ¿cuál es la ruta sintética directa de dos etapas empleada?",
    questionSmiles: "CN(C)C(=O)Oc1cccc(c1)[N+](C)(C)C",
    options: [
      { text: "Tratamiento fenólico con fosgeno gaseoso seguido de aminólisis con hidrazina y posterior metilación exhaustiva con diazometano." },
      { text: "Carbamoilación del fenol con cloruro de dimetilcarbamoilo en medio básico y posterior cuaternización con sulfato de dimetilo." },
      { text: "Alquilación directa del fenol con cloruro de tetrametilamonio acuoso seguida de carbamoilación con urea en ácido sulfúrico anhidro." },
      { text: "Nitración aromática del fenol seguida de hidrogenación catalítica y condensación con isocianato de metilo en amoniaco líquido." },
    ],
    correctIndex: 1,
    explanation: "Sobre la síntesis de la neostigmina, hemos trabajado la ruta de dos etapas desde el 3-(dimetilamino)fenol: primero carbamoilamos el fenol con cloruro de dimetilcarbamoilo en medio básico para fijar el éster carbámico aromático, y después cuaternizamos la amina terciaria con sulfato de dimetilo. Ese orden respeta la nucleofilia del fenol y rinde el amonio cuaternario final.\n\nProponemos descartar la A porque el fosgeno y la hidrazina no llevan a este carbamato, la C porque la urea en ácido sulfúrico no carbamoila el fenol, y la D porque la nitración y el isocianato de metilo construyen otra molécula distinta.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-14",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Orgánica Directa de Fármacos Colinérgicos",
    badge: "Síntesis Orgánica Directa de Carbac",
    question: "En la preparación sintética directa del carbacol a partir de 2-cloroetanol, ¿qué reactivos y transformaciones químicas se suceden en la ruta?",
    questionSmiles: "NC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Oxidación de 2-cloroetanol a ácido cloroacético seguida de condensación con urea anhidra y metilación con yoduro de metilo gaseoso." },
      { text: "Sustitución con cianuro sódico seguida de reducción con hidruro de litio y aluminio e introducción del carbamato con cloroformiato." },
      { text: "Reacción de óxido de etileno con amoniaco seguida de acilación con cloruro de acetilo y cuaternización final con cloruro de metilo." },
      { text: "Reacción con fosgeno para dar cloroformiato de cloroetilo, aminólisis con amoniaco y desplazamiento bimolecular con trimetilamina." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la síntesis del carbacol desde 2-cloroetanol, hemos visto la secuencia completa: tratamos el alcohol clorado con fosgeno para dar el cloroformiato de 2-cloroetilo, lo sometemos a aminólisis con amoníaco hasta el carbamato, y cerramos con una sustitución nucleófila bimolecular (SN2) con trimetilamina que instala el amonio cuaternario.\n\nProponemos descartar la A porque la urea no condensa bien con un ácido cloroacético para este fin, la B porque la ruta del cianuro y el hidruro de litio y aluminio no da este carbamato, y la C porque el óxido de etileno con amoníaco deriva hacia etanolaminas, no al carbacol.",
    difficulty: "Medio"
  },
  {
    id: "t01-c-15",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Orgánica Directa de Fármacos Colinérgicos",
    badge: "Síntesis Orgánica Directa de Metaco",
    question: "En la ruta sintética directa de la metacolina a partir de 1-bromo-2-propanol, ¿cuáles son los reactivos empleados en la secuencia de dos etapas?",
    questionSmiles: "CC(=O)OC(C)C[N+](C)(C)C",
    options: [
      { text: "(1) Fosgeno (COCl₂) en medio básico alcalino y (2) amoníaco gas anhidro en exceso para rendir directamente el éster carbámico terminal." },
      { text: "(1) Amoniaco gaseoso en autoclave para formar amina primaria y (2) cloruro de acetilo seguido de metilación con diazometano volátil." },
      { text: "(1) Trimetilamina para la cuaternización nucleófila (SN2) y (2) anhídrido acético para la acilación selectiva del alcohol secundario." },
      { text: "(1) Trietilamina para favorecer eliminación de tipo Hofmann a alqueno y (2) adición electrofílica de ácido acético concentrado caliente." },
    ],
    correctIndex: 2,
    explanation: "Respecto a la síntesis de la metacolina, hemos trabajado las dos etapas: primero cuaternizamos con trimetilamina por sustitución nucleófila bimolecular (SN2) sobre el 1-bromo-2-propanol y obtenemos el amonio cuaternario con el hidroxilo secundario libre, y después acetilamos ese alcohol con anhídrido acético. Así conservamos la ramificación metílica en beta que distingue a la metacolina.\n\nProponemos descartar la A porque el fosgeno y el amoníaco darían un carbamato, no el acetato, la B porque empezar por el amoníaco y el diazometano no construye el amonio cuaternario, y la D porque la trietilamina favorecería una eliminación hacia alqueno.",
    difficulty: "Medio"
  }
];

export const RETROSINTESIS_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "ret-01",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Desconexiones C–C y Alquilación",
    badge: "Desconexión C–C en Bencilmalonatos:",
    question: "En el análisis retrosintético del bencilmalonato de dietilo (precursor de derivados fenilalquilcarboxílicos), ¿cuál es la desconexión C–C en la posición alfa viable frente a la desconexión directa del enlace con el anillo aromático?",
    questionSmiles: "CCOC(=O)C(Cc1ccccc1)C(=O)OCC",
    options: [
      { text: "Sintón fenilo catiónico Ph⁺ (bromobenceno) y carbanión malonato ⁻CH(CO₂Et)₂, viable por ataque nucleófilo directo sobre el anillo aromático sp²." },
      { text: "Sintón benzoilo PhCO⁺ (cloruro de benzoilo) y aceptor carbaniónico ⁻C(CO₂Et)₂ (malonato), seguido de reducción con hidruro de litio y aluminio anhidro." },
      { text: "Sintón bencilo electrófilo PhCH₂⁺ (bromuro de bencilo) y nucleófilo dador ⁻CH(CO₂Et)₂ (malonato), evitando la inviable sustitución SN2 en carbono sp²." },
      { text: "Sintón radicalario bencilo PhCH₂• (tolueno) y radical malonilo •CH(CO₂Et)₂ (malonato), activados térmicamente mediante peróxido de dibenzoilo a reflujo." },
    ],
    correctIndex: 2,
    explanation: "Respecto al bencilmalonato de dietilo, hemos visto en clase que la desconexión útil es la del enlace entre el carbono alfa y el CH₂ bencílico. Nos deja el sintón PhCH₂⁺, cuyo equivalente es el bromuro de bencilo, y el anión del malonato de dietilo, que generamos con NaOEt porque su CH₂ tiene un pKa cercano a 13. La SN2 sobre un carbono bencílico primario va rápida y limpia.\n\nProponemos descartar la A porque el bromobenceno no sufre SN2: el carbono sp² del anillo no admite el ataque por detrás. La B lleva a una cetona que habría que reducir hasta CH₂, y además llama aceptor a un carbanión. La D plantea un acoplamiento radicalario que no controlamos y que no sale del tolueno.",
    difficulty: "Medio"
  },
  {
    id: "ret-02",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Desconexiones de Ésteres Acilo-Oxígeno",
    badge: "Desconexión Éster Acilo-Oxígeno en ",
    question: "En el diseño retrosintético de la adifenina (antagonista muscarínico antiespasmódico), ¿cuál es la desconexión éster más convergente y eficiente en términos de sintones y equivalentes sintéticos comerciales?",
    questionSmiles: "CCN(CC)CCOC(=O)C(c1ccccc1)c2ccccc2",
    options: [
      { text: "Desconexión C–O acilo-oxígeno: sintón aceptor Ph₂CH–CO⁺ (cloruro de difenilacetilo) y sintón dador ⁻OCH₂CH₂NEt₂ (2-(dietilamino)etanol) en medio aprótico anhidro." },
      { text: "Desconexión C–O alquilo-oxígeno: sintón carboxilato Ph₂CH–COO⁻ (difenilacetato sódico) y sintón ⁺CH₂CH₂NEt₂ con el 2-(dietilamino)etanol sin activar en medio básico." },
      { text: "Desconexión C–C central: sintón carbanión Ph₂CH⁻ (difenilmetano) y sintón carbonilo electrófilo ClCOOCH₂CH₂NEt₂ (cloroformiato) en un disolvente polar prótico." },
      { text: "Desconexión C–N amínica: éster 2-aminoetílico Ph₂CH–COOCH₂CH₂NH₂ y dos equivalentes de etanol como sintón Et⁺, calentando en medio ácido a reflujo continuo." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a la adifenina, hemos trabajado en clase la desconexión acilo-oxígeno del éster: cloruro de difenilacetilo y 2-(dietilamino)etanol. La amina del aminoalcohol es terciaria, así que no compite por el acilo, y el éster se forma en una sola etapa con trietilamina para captar el HCl. Son dos piezas comerciales unidas por un único enlace.\n\nProponemos descartar la B porque el OH del 2-(dietilamino)etanol no es grupo saliente: sin pasarlo antes a cloruro, el carboxilato no lo desplaza. La C exige un carbanión del difenilmetano (pKa cercano a 32) que un disolvente prótico destruye al instante. La D parte de un éster 2-aminoetílico que transpone el acilo al nitrógeno y da amida, y el etanol no alquila aminas.",
    difficulty: "Medio"
  },
  {
    id: "ret-03",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Reordenamientos y Transposiciones",
    badge: "Desconexión del Carbinol Terciario ",
    question: "La benactizina contiene un resto de ácido bencílico (alfa-hidroxiácido diarílico). ¿Cuál es la ruta retrosintética estratégica para generar ese fragmento alfa-hidroxiácido mediante una transposición?",
    questionSmiles: "CCN(CC)CCOC(=O)C(O)(c1ccccc1)c2ccccc2",
    options: [
      { text: "Adición nucleófila de bromuro de fenilmagnesio sobre benzofenona seguida de carboxilación con dióxido de carbono gaseoso en condiciones de anhidro constante." },
      { text: "Desconexión a benzoína (2-hidroxi-1,2-difeniletanona) mediante ruptura oxidativa con peryodato sódico e hidrólisis alcalina a reflujo continuado y prolongado en etanol." },
      { text: "Desconexión a benzaldehído mediante condensación benzoínica con cianuro potásico y posterior adición de formiato de etilo en tetrahidrofurano seco y anhidro." },
      { text: "Desconexión a Bencilo (1,2-difeniletano-1,2-diona), que experimenta transposición bencílica inducida por base (OH⁻) con migración 1,2 del grupo fenilo arílico." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la benactizina, hemos visto en clase que su parte ácida es el ácido bencílico, Ph₂C(OH)COOH, y que la desconexión natural nos lleva al bencilo, PhCO–COPh. Cuando calentamos el bencilo con KOH, el OH⁻ se suma a un carbonilo y un fenilo migra 1,2 al carbono vecino; al acidificar recuperamos el alfa-hidroxiácido. Hemos comprobado que el bencilo (C₁₄H₁₀O₂) más una molécula de agua da el ácido (C₁₄H₁₂O₃) sin perder átomos, y el bencilo lo obtenemos oxidando la benzoína con ácido nítrico.\n\nProponemos descartar la A porque PhMgBr sobre benzofenona da trifenilmetanol, sin carboxilo posible. La B corta la benzoína con peryodato hasta benzaldehído y ácido benzoico. La C añade formiato de etilo, un carbono que la molécula no tiene.",
    difficulty: "Medio"
  },
  {
    id: "ret-04",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Dianiones y Reactivo de Ivanov",
    badge: "Desconexión del Carbinol de Ciclope",
    question: "En la retrosíntesis del fragmento ácido del ciclopentolato (ácido alfa-(1-hidroxiciclopentil)fenilacético), ¿cuál es la desconexión C–C que aprovecha la reactividad de un dianión organometálico?",
    questionSmiles: "CN(C)CCOC(=O)C(c1ccccc1)C2(O)CCCC2",
    options: [
      { text: "Desconexión C–C entre el carbinol y ciclopentanol mediante ataque nucleófilo del anión mandelato activado con dos equivalentes de butillitio seco en éter." },
      { text: "Desconexión C–C carbinólica rindiendo ciclopentanona como electrófilo y el reactivo de Ivanov (dianión del ácido fenilacético) como nucleófilo dador alfa." },
      { text: "Desconexión C–C mediante condensación aldólica cruzada entre ciclopentanocarbaldehído y bromuro de bencilmagnesio en éter etílico anhidro a cero grados." },
      { text: "Desconexión radicalaria con bromociclopentano y éster metílico del ácido fenilborónico catalizada por paladio tetrakis a temperatura ambiente constante." },
    ],
    correctIndex: 1,
    explanation: "Respecto al ciclopentolato, hemos comprobado en clase que el ácido 2-(1-hidroxiciclopentil)-2-fenilacético se desconecta en el enlace entre el carbono alfa y el carbinol. Queda la ciclopentanona como electrófilo y el dianión del ácido fenilacético como nucleófilo. Ese dianión es el reactivo de Ivanov: lo preparamos con dos equivalentes de cloruro de isopropilmagnesio, el primero quita el H del ácido (pKa 4,3) y el segundo el H alfa. El carboxilato ya cargado impide que el reactivo se ataque a sí mismo, y la adición a la cetona da directamente el beta-hidroxiácido.\n\nProponemos descartar la A porque el mandelato ya lleva el OH en el carbono alfa, y el fármaco no lo tiene ahí. La C no es una aldólica: el bencilmagnesio sobre el aldehído da un alcohol secundario sin carboxilo. La D mezcla radicales y un acoplamiento de Suzuki que no forma ningún carbinol.",
    difficulty: "Medio"
  },
  {
    id: "ret-05",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Expansión de Heterociclos",
    badge: "Retrosíntesis de Piperidolato: Expa",
    question: "En la síntesis del piperidolato, el fragmento básico heterocíclico 1-etilpiperidin-3-ol se genera mediante una elegante desconexión heterocíclica. ¿Cuál es la secuencia retrosintética precursora?",
    questionSmiles: "CCN1CCCC(C1)OC(=O)C(c2ccccc2)c3ccccc3",
    options: [
      { text: "Desconexión a piridina libre y bromoetano, seguida de oxidación selectiva de la posición C3 con permanganato potásico en medio básico diluido acuoso." },
      { text: "Desconexión a alcohol furfurílico y dietilamina, con apertura de anillo por ozonólisis y ciclación intramolecular catalizada por ácido sulfúrico concentrado." },
      { text: "Desconexión a furfural y etilamina (vía N-furfuriletilamina), con expansión furánica a sal de 1-etil-3-hidroxipiridinio e hidrogenación catalítica total." },
      { text: "Desconexión a 3-bromopiridina y etanol, con acoplamiento de Ullmann a alta presión e hidrogenación catalítica sobre óxido de platino Adams activado seco." },
    ],
    correctIndex: 2,
    explanation: "En cuanto al piperidolato, hemos trabajado en clase el 1-etilpiperidin-3-ol como pieza clave y lo llevamos hasta el furfural. Condensamos el furfural con etilamina, reducimos la imina y tenemos la N-etilfurfurilamina. Su oxidación abre el furano y lo vuelve a cerrar sobre el nitrógeno: el anillo pasa de 5 a 6 átomos y aparece la sal de 1-etil-3-hidroxipiridinio, con el oxígeno ya en C3. La hidrogenación catalítica del piridinio deja el piperidinol, que esterificamos con el ácido difenilacético.\n\nProponemos descartar la A porque el permanganato no hidroxila la piridina en C3. La B usa dietilamina, que dejaría dos etilos en el nitrógeno y no el N-etilo del anillo. La D, con un Ullmann sobre etanol, pondría un etoxilo en C3 en lugar del etilo en el nitrógeno.",
    difficulty: "Medio"
  },
  {
    id: "ret-06",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Reacción de Mannich y Organometálicos",
    badge: "Retrosíntesis de Trihexifenidilo: A",
    question: "En el análisis retrosintético escalonado del trihexifenidilo, ¿cuál es la secuencia de desconexiones C–C que desglosa el fármaco en una aminocetona y tres reactivos de partida fundamentales?",
    questionSmiles: "OC(CCN1CCCCC1)(c2ccccc2)C3CCCCC3",
    options: [
      { text: "Desconexión C–C carbinólica con reactivo de Grignard ciclohexílico rindiendo una base de Mannich, y desconexión Mannich a acetofenona, formaldehído y piperidina." },
      { text: "Desconexión C–C carbinólica rindiendo fenil ciclohexil cetona y condensación nucleófila con el sintón carbaniónico derivado de 1-(2-cloroetil)piperidina comercial." },
      { text: "Desconexión C–C de tipo aldólica entre ciclohexil metil cetona y benzaldehído, seguida de adición conjugada 1,4 de piperidina pura a reflujo en etanol acuoso." },
      { text: "Desconexión C–O del carbinol rindiendo difenilcetona y alquilación de Friedel-Crafts con 3-(piperidin-1-il)propanol en presencia de tricloruro de aluminio anhidro." },
    ],
    correctIndex: 0,
    explanation: "Sobre el trihexifenidilo, hemos visto en clase una retrosíntesis en dos pasos. Primero cortamos el enlace entre el carbinol y el ciclohexilo: queda la beta-aminocetona 1-fenil-3-(piperidin-1-il)propan-1-ona y el bromuro de ciclohexilmagnesio. Después desconectamos esa base de Mannich en acetofenona, formaldehído y piperidina, que reaccionan en relación 1:1:1 en medio ácido. Con un solo Grignard sobre la cetona se forma el carbono que lleva OH, fenilo y ciclohexilo.\n\nProponemos descartar la B porque el Grignard de la 1-(2-cloroetil)piperidina tendría el nitrógeno en beta y se eliminaría a etileno. La C, con la adición 1,4 de la piperidina, deja una cetona y no el alcohol terciario. La D parte de una cetona con dos fenilos y una Friedel-Crafts que no crea el enlace C–C del carbinol.",
    difficulty: "Medio"
  },
  {
    id: "ret-07",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Transformación de Grupo Funcional (FGI)",
    badge: "Retrosíntesis de Isopropamida: Desc",
    question: "En la desconexión retrosintética de la isopropamida (antisecretor gástrico cuaternario), ¿cuál es la serie lógica de transformaciones retrosintéticas (FGI y desconexiones C–N y C–C)?",
    questionSmiles: "CC(C)[N+](C)(CCC(C(N)=O)(c1ccccc1)c2ccccc2)C(C)C",
    options: [
      { text: "Desconexión C–C directa de difenilmetano con acrilamida, seguida de adición de Markovnikov de diisopropilamina y posterior cuaternización con sulfato de dimetilo anhidro." },
      { text: "Desconexión acilo-nitrógeno a cloruro de difenilacetilo y N,N-diisopropiletilendiamina, seguida de reducción de la función carbonilo y metilación alcalina final." },
      { text: "Desconexión aldólica entre benzofenona y 4-(diisopropilamino)butanonitrilo con posterior reducción catalítica y metilación por desplazamiento nucleófilo SN2 seco." },
      { text: "Desconexión C–N (desmetilación), FGI amida a nitrilo y desconexión C–C a difenilacetonitrilo y 2-cloroetildiisopropilamina, vía el 4-(diisopropilamino)butanonitrilo." },
    ],
    correctIndex: 3,
    explanation: "Respecto a la isopropamida, hemos trabajado en clase tres pasos retrosintéticos. Quitamos primero el metilo del amonio cuaternario, que ponemos al final con yoduro de metilo. Luego hacemos la FGI de la amida primaria a nitrilo, porque el nitrilo se hidrata a amida con ácido sulfúrico concentrado. Por último cortamos el enlace C–C junto al carbono cuaternario: difenilacetonitrilo, con su CH ácido (pKa cercano a 17,5 en DMSO), y 2-cloroetildiisopropilamina, unidos con amiduro sódico.\n\nProponemos descartar la A porque el difenilmetano no se adiciona de forma útil a la acrilamida y la diisopropilamina no se suma a ningún alqueno según Markovnikov. La B pone el carbonilo en el sitio equivocado. La C, con una aldólica sobre la benzofenona, dejaría un OH en el carbono cuaternario.",
    difficulty: "Medio"
  },
  {
    id: "ret-08",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Amidas y Derivados Piridínicos",
    badge: "Retrosíntesis de Tropicamida: Desco",
    question: "En la retrosíntesis de la tropicamida (midriático de acción corta), ¿cuál es la desconexión primaria más limpia que fragmenta el fármaco en sus dos precursores comerciales principales?",
    questionSmiles: "CCN(Cc1ccncc1)C(=O)C(CO)c1ccccc1",
    options: [
      { text: "Desconexión C–C entre el carbono aromático piridínico y la etilamina, rindiendo ácido 3-hidroxi-2-fenilpropanoico y 4-cloropiridina en medio básico fuerte anhidro." },
      { text: "Desconexión C–N acilo-nitrógeno rindiendo ácido trópico (ácido 3-hidroxi-2-fenilpropanoico) y la amina secundaria N-etil-1-(piridin-4-il)metanamina como precursores." },
      { text: "Desconexión C–C aldólica rindiendo ácido fenilacético y 4-(aminometil)piridina mediante condensación en presencia de etóxido sódico a alta temperatura en autoclave sellado." },
      { text: "Desconexión C–N rindiendo nicotinamida y 2-feniletanol con desplazamiento bimolecular SN2 en dimetilformamida anhidra a reflujo durante veinticuatro horas seguidas." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la tropicamida, hemos visto en clase que la desconexión directa es la de la amida, entre el carbonilo y el nitrógeno. Nos da el ácido trópico, el mismo resto ácido de la atropina, y la N-etil-4-picolilamina, una amina secundaria. Al acoplar, el OH primario del ácido trópico compite con la amina, así que proponemos usar el cloruro de O-acetiltropoilo y liberar el OH después con una hidrólisis suave. El fármaco conserva un solo estereocentro, el C2 del ácido trópico, y se usa como racemato.\n\nProponemos descartar la A porque la piridina no está unida a la etilamina: cuelga de un CH₂ sobre el nitrógeno. La C pierde el CH₂OH del ácido trópico. La D usa nicotinamida, una piridina sustituida en C3, y el fármaco la lleva en C4.",
    difficulty: "Medio"
  },
  {
    id: "ret-09",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Apertura Regioselectiva de Oxiranos",
    badge: "Retrosíntesis de Metacolina: Descon",
    question: "En la desconexión retrosintética de la metacolina, ¿cuál es la ruta convergente óptima para acceder al haloalcohol intermedio evitando regioselectividades no deseadas?",
    questionSmiles: "CC(=O)OC(C)C[N+](C)(C)C",
    options: [
      { text: "Desconexión del éster de acetilo a 1-cloro-2-propanol, cuya retrosíntesis implica la apertura regioselectiva del óxido de propileno con ácido clorhídrico." },
      { text: "Desconexión del éster a colina cuaternaria sin sustituir, seguida de metilación del carbono beta mediante adición de yoduro de metilo en tetrahidrofurano anhidro a ebullición." },
      { text: "Desconexión C–C rindiendo 3-(trimetilamonio)propan-1-ol y condensación con anhídrido acético en diclorometano seco con piridina como catalizador nucleófilo básico suave." },
      { text: "Desconexión C–N rindiendo acetato de 1-cloropropan-2-ilo y sustitución con amoniaco gaseoso en medio alcohólico diluido para generar la amina primaria correspondiente libre." },
    ],
    correctIndex: 0,
    explanation: "Sobre la metacolina, hemos comprobado en clase que basta quitar el acetilo para llegar al 1-cloro-2-propanol. Ese haloalcohol sale de abrir el óxido de propileno (C₃H₆O) con ácido clorhídrico: el cloruro ataca el CH₂ terminal, menos impedido, y el OH queda en el carbono secundario C2. La acetilación con anhídrido acético nos da el acetato, y la trimetilamina desplaza el cloro al final para cerrar el amonio cuaternario de la metacolina.\n\nProponemos descartar la B porque no hay forma de metilar un C–H de la colina con yoduro de metilo. La C da el regioisómero lineal, con tres carbonos entre el N y el O. La D, con amoníaco, deja una amina primaria en lugar del amonio cuaternario.",
    difficulty: "Medio"
  },
  {
    id: "ret-10",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Carbamoilación y Cloroformiatos",
    badge: "Retrosíntesis de Carbacol: Desconex",
    question: "En el análisis retrosintético del carbacol (éster carbámico de colina), ¿cuál es la estrategia clásica para introducir el grupo carbamoilo primario (–O–CO–NH₂)?",
    questionSmiles: "NC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Desconexión directa del carbamato a colina y cianato potásico en agua a pH básico, sin activador, calentando a reflujo durante cuarenta y ocho horas en un reactor presurizado." },
      { text: "Desconexión C–O carbámica rindiendo 2-cloroetanol e isocianato de metilo, seguida de desplazamiento bimolecular SN2 con trimetilamina en disolvente polar aprótico anhidro." },
      { text: "Desconexión del carbamato a carbamato de 2-cloroetilo (desde 2-cloroetanol, fosgeno y amoníaco gas) y posterior cuaternización nucleófila bimolecular SN2 con trimetilamina." },
      { text: "Desconexión a urea y óxido de etileno en presencia de cantidades catalíticas de ácido sulfúrico concentrado, seguida de metilación exhaustiva con clorometano gaseoso seco." },
    ],
    correctIndex: 2,
    explanation: "Respecto al carbacol, hemos visto en clase una secuencia de tres etapas que monta el carbamato antes de cuaternizar. El 2-cloroetanol reacciona con fosgeno y da el cloroformiato de 2-cloroetilo; el amoníaco lo convierte en carbamato de 2-cloroetilo, H₂N–CO–O–CH₂CH₂Cl; y la trimetilamina desplaza el cloruro por SN2 para darnos el cloruro de carbacol. El carbamato hidroliza mucho más despacio que el acetato, y por eso el carbacol resiste a la acetilcolinesterasa.\n\nProponemos descartar la A porque el cianato en agua básica no carbamoila alcoholes: hace falta medio ácido para generar el ácido ciánico. La B, con isocianato de metilo, daría un carbamato N-metilado que no es el carbacol. La D no aporta el nitrógeno del trimetilamonio: la urea solo da un NH₂ de carbamato, y el clorometano lo metilaría.",
    difficulty: "Medio"
  },
  {
    id: "ret-11",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Sistemas Bicíclicos y Aminopropanonas",
    badge: "Retrosíntesis de Biperideno: Fragme",
    question: "El biperideno incorpora un sistema bicíclico rígido de norbornenilo unido a un carbinol terciario. ¿Cuál es la desconexión retrosintética convergente del enlace C–C carbinólico?",
    questionSmiles: "OC(CCN1CCCCC1)(c2ccccc2)C3CC4C=CC3C4",
    options: [
      { text: "Cicloadición de Diels-Alder simultánea entre ciclopentadieno y 1-fenil-3-(piperidin-1-il)prop-2-en-1-ona, seguida de reducción con borohidruro de sodio en metanol frío." },
      { text: "Desconexión C–C entre norborneno y difenilcetona en presencia de catalizadores de rutenio para acoplamiento cruzado de enlaces C–H aromáticos a temperatura elevada." },
      { text: "Desconexión C–O rindiendo biciclo[2.2.1]hept-5-eno-2-carboxilato de fenilo y posterior sustitución bimolecular con la sal lítica de piperidina en tetrahidrofurano anhidro." },
      { text: "Desconexión C–C fenilo–carbinol a bromuro de fenilmagnesio y 1-(biciclo[2.2.1]hept-5-en-2-il)-3-(piperidin-1-il)propan-1-ona, base de Mannich de una metil cetona." },
    ],
    correctIndex: 3,
    explanation: "En cuanto al biperideno, hemos visto en clase que conviene cortar el enlace entre el carbinol y el fenilo. Queda el bromuro de fenilmagnesio y una base de Mannich, la 1-(biciclo[2.2.1]hept-5-en-2-il)-3-(piperidin-1-il)propan-1-ona. Esa aminocetona sale de la metil cetona norbornénica con formaldehído y piperidina, y la metil cetona de un Diels-Alder [4+2] entre ciclopentadieno y metil vinil cetona. El Diels-Alder y el Grignard dejan mezcla de diastereómeros (endo/exo y en el carbinol) que hay que separar.\n\nProponemos descartar la A porque el borohidruro reduce la cetona a un alcohol secundario, sin fenilo nuevo. La B no construye la cadena de piperidinopropilo. La C forma un éster que no conduce a ningún carbinol terciario.",
    difficulty: "Medio"
  },
  {
    id: "ret-12",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Ésteres Acetilénicos y Reacción de Mannich",
    badge: "Retrosíntesis de Oxibutinina: Desco",
    question: "En la desconexión retrosintética de la oxibutinina (antiespasmódico vesical), ¿cuál es la fragmentación convergente del éster y la subsiguiente retrosíntesis del fragmento acetilénico?",
    questionSmiles: "CCN(CC)CC#CCOC(=O)C(O)(c1ccccc1)C2CCCCC2",
    options: [
      { text: "Desconexión a ácido difenilglicólico y 4-(dietilamino)butan-1-ol saturado, preparado mediante hidrogenación selectiva de diacetileno con catalizador de Lindlar húmedo a presión." },
      { text: "Desconexión del éster a ácido 2-ciclohexil-2-hidroxi-2-fenilacético y 4-(dietilamino)but-2-in-1-ol, este último accesible por reacción de Mannich en alcohol propargílico." },
      { text: "Desconexión a ácido mandélico y 1-(dietilamino)but-3-en-2-ol, sintetizado a partir de cloruro de alilo y dietilamina mediante sustitución nucleófila bimolecular SN2." },
      { text: "Desconexión acilo-oxígeno rindiendo ácido ciclohexanocarboxílico y but-2-ino-1,4-diol, seguido de aminación catalítica homogénea con sales de cobre en acetonitrilo seco." },
    ],
    correctIndex: 1,
    explanation: "Sobre la oxibutinina, hemos trabajado en clase la desconexión acilo-oxígeno del éster. Nos deja el ácido 2-ciclohexil-2-hidroxi-2-fenilacético y el aminoalcohol acetilénico 4-(dietilamino)but-2-in-1-ol. Ese alcohol lo proponemos por una Mannich sobre el alquino terminal: alcohol propargílico, paraformaldehído y dietilamina con cloruro de cobre(I) como catalizador. El C–H terminal del alquino, con pKa cercano a 25, se activa con el cobre y ataca al ion iminio.\n\nProponemos descartar la A porque el ácido difenilglicólico lleva dos fenilos y la oxibutinina tiene un fenilo y un ciclohexilo; además, su alcohol saturado pierde el triple enlace. La C parte del ácido mandélico, sin ciclohexilo. La D se queda sin el carbono cuaternario con OH.",
    difficulty: "Medio"
  },
  {
    id: "ret-13",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Ésteres Bicicloalifáticos Lipófilos",
    badge: "Retrosíntesis de Diciclomina: Desco",
    question: "En el análisis retrosintético de la diciclomina (antiespasmódico no atropínico), ¿qué desconexión éster C–O acilo-oxígeno define los precursores sintéticos alifáticos idóneos?",
    questionSmiles: "CCN(CC)CCOC(=O)C1(CCCCC1)C2CCCCC2",
    options: [
      { text: "Desconexión a ácido [1,1'-biciclohexil]-1-carboxílico (o su cloruro de acilo) y 2-(dietilamino)etanol, obtenidos por hidrogenación total de precursores aromáticos fenilados." },
      { text: "Desconexión a ácido difenilacético y 2-(diisopropilamino)etanol en presencia de ácido sulfúrico acuoso a reflujo constante durante setenta y dos horas en matraz esférico sellado." },
      { text: "Desconexión a cloruro de ciclohexanocarbonilo y 2-(dietilamino)etilamina en medio alcalino bifásico de Schotten-Baumann generando un enlace amida térmicamente insensible." },
      { text: "Desconexión a diciclohexilmetano y cloroformiato de dietilaminoetilo en presencia de tricloruro de aluminio anhidro mediante alquilación directa a ciento ochenta grados." },
    ],
    correctIndex: 0,
    explanation: "Respecto a la diciclomina, hemos visto en clase que no tiene anillos aromáticos y que su éster se desconecta en ácido [1,1'-biciclohexil]-1-carboxílico y 2-(dietilamino)etanol. El ácido lo preparamos por una vía aromática: el fenilacetonitrilo se dialquila con 1,5-dibromopentano y da el 1-fenilciclohexanocarbonitrilo; tras hidrolizar, hidrogenamos el fenilo con catalizador de platino hasta ciclohexilo. Solo hay que saturar uno de los dos anillos, porque el otro ya nace saturado.\n\nProponemos descartar la B porque el ácido difenilacético conserva dos fenilos y la amina lleva isopropilos, no etilos. La C forma una amida y la diciclomina es un éster. La D no tiene ningún paso que forme el éster con el aminoalcohol.",
    difficulty: "Medio"
  },
  {
    id: "ret-14",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Ésteres Tricíclicos Heterocíclicos",
    badge: "Retrosíntesis de Propantelina: Desc",
    question: "En el diseño retrosintético de la propantelina (antagonista muscarínico tricíclico), ¿cuál es la ruta secuencial de desconexiones que minimiza problemas de reactividad nucleófila?",
    questionSmiles: "CC(C)[N+](C)(CCOC(=O)C1c2ccccc2Oc3ccccc13)C(C)C",
    options: [
      { text: "Desconexión de xantona aromática con cloruro de 2-(dimetilamino)etilo catalizada por sodio metálico, seguida de adición nucleófila de yodometano en medio polar alcalino." },
      { text: "Desconexión a ácido difenilacético y 2-(diisopropilamino)etanol con posterior acoplamiento oxidativo intramolecular catalizado por paladio en atmósfera de monóxido de carbono." },
      { text: "Desconexión C–N (desmetilación) a éster terciario, y desconexión éster acilo-oxígeno a ácido xanteno-9-carboxílico (o cloruro) con 2-(diisopropilamino)etanol comercial." },
      { text: "Desconexión a fluoreno-9-carboxilato de metilo y aminoalcohol terciario, seguida de transesterificación alcalina y cuaternización final con sulfato de dimetilo anhidro." },
    ],
    correctIndex: 2,
    explanation: "En cuanto a la propantelina, hemos comprobado en clase que la primera desconexión es la del metilo del amonio cuaternario, que se pone al final con bromuro de metilo. Queda el éster terciario, que cortamos en ácido xanteno-9-carboxílico y 2-(diisopropilamino)etanol. El ácido sale del xanteno: su CH₂ en posición 9, entre dos anillos aromáticos, se desprotona con sodio o butillitio y el carbanión se carboxila con CO₂. Esterificamos por el cloruro de acilo y el anillo central de pirano no se toca.\n\nProponemos descartar la A porque la xantona tiene un carbonilo en C9 y el cloruro lleva dimetilamino, no diisopropilamino. La B no forma el puente de oxígeno del xanteno. La D parte del fluoreno, que no tiene ese oxígeno.",
    difficulty: "Medio"
  },
  {
    id: "ret-15",
    topicId: "tema-01",
    block: "Bloque Retrosíntesis · Carbamoilación de Aminofenoles",
    badge: "Retrosíntesis de Neostigmina: Desco",
    question: "En la desconexión retrosintética de la neostigmina (inhibidor reversible de la AChE), ¿qué secuencia de desconexiones garantiza que la metilación final se produzca sobre el nitrógeno?",
    questionSmiles: "CN(C)C(=O)Oc1cccc(c1)[N+](C)(C)C",
    options: [
      { text: "Desconexión a 4-(dimetilamino)fenol y cloruro de dietilcarbamoilo, seguida de cuaternización selectiva del nitrógeno anilínico para evitar la hidrólisis del éster carbamato." },
      { text: "Desconexión C–N (desmetilación) del amonio cuaternario y desconexión éster carbamato a 3-(dimetilamino)fenol y cloruro de N,N-dimetilcarbamoilo como reactivos de partida." },
      { text: "Desconexión a resorcinol y dimetilamina con introducción de fosgeno gaseoso a alta temperatura, seguida de alquilación con cloruro de metilo en medio alcalino acuoso." },
      { text: "Desconexión a 3-metoxifenol y dimetilcarbamato de metilo mediante transesterificación ácida prolongada, con posterior cuaternización directa con sulfato de dimetilo seco." },
    ],
    correctIndex: 1,
    explanation: "Sobre la neostigmina, hemos visto en clase dos desconexiones. Primero quitamos un metilo del trimetilamonio y queda el carbamato de 3-(dimetilamino)fenilo; luego cortamos el carbamato en 3-(dimetilamino)fenol y cloruro de dimetilcarbamoilo. En sentido sintético carbamoilamos el fenol con base y, ya con el oxígeno bloqueado, metilamos con bromuro de metilo o sulfato de dimetilo: el único nucleófilo que queda es el nitrógeno, en meta (1,3) respecto al carbamato.\n\nProponemos descartar la A porque pone el nitrógeno en para y usa dietilcarbamoilo, que no es el carbamato del fármaco. La C parte del resorcinol, sin nitrógeno en el anillo. La D usa un metoxifenol sin nitrógeno y no llega al dimetilamino.",
    difficulty: "Medio"
  }
];


// MODELO E TEST QUESTIONS
export const MODELO_E_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "t01-e-01",
    topicId: "tema-01",
    block: "Bloque 1 · Neurotransmisión y Biosíntesis",
    badge: "Biosíntesis ChAT Presináptica",
    question: "En el sistema colinérgico, la acetilcolina ejerce su función como neurotransmisor primordial tanto en el sistema autónomo como en la placa motora. Observe su estructura molecular. ¿Mediante qué mecanismo enzimático específico tiene lugar su biosíntesis en el terminal presináptico a partir de precursores metabólicos?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Transferencia del acetilo del acetil-CoA a la colina catalizada por la colina acetiltransferasa presináptica." },
      { text: "Condensación oxidativa de etanolamina con acetato libre dependiente de ATP mediante ligasas microsómicas citoplasmáticas." },
      { text: "Descarboxilación enzimática de serina unida a acetato por acción directa de la fosfatidilcolina descarboxilasa neuronal." },
      { text: "Metilación de fosfatidiletanolamina acoplada a una transacetilación espontánea no enzimática en las vesículas sinápticas." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a la biosíntesis de la acetilcolina, hemos visto en clase que ocurre en el citoplasma del terminal presináptico: la colina acetiltransferasa (ChAT) transfiere el acetilo del acetil-CoA al hidroxilo de la colina. La colina entra por el transportador de alta afinidad CHT1 y es el paso limitante, de modo que una sola enzima marca el ritmo del llenado vesicular.\n\nProponemos descartar la B porque no hay condensación de etanolamina con acetato dependiente de ATP, la C porque no existe una descarboxilasa que convierta serina acetilada en colina, y la D porque la acetilación no es espontánea en la vesícula sino catálisis citoplasmática estricta.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-02",
    topicId: "tema-01",
    block: "Bloque 2 · SAR de Agonistas Colinérgicos",
    badge: "Sinergia Estérica y Resonancia",
    question: "Al analizar la relación estructura-actividad de los agonistas colinérgicos directos, el betanecol presenta una estabilidad metabólica extraordinariamente superior a la acetilcolina, permitiendo su administración oral. ¿Qué combinación de factores estructurales justifica rigurosamente su resistencia a la hidrólisis por la acetilcolinesterasa?",
    questionSmiles: "CC(C[N+](C)(C)C)OC(=O)N",
    options: [
      { text: "La presencia de un grupo éter cíclico rígido que protege al enlace carboxílico y la inclusión de dos cadenas metilo sobre el nitrógeno catiónico." },
      { text: "La deslocalización del par libre amídico sobre el carbonilo y el impedimento estérico que el metilo beta ejerce sobre el ataque de Ser-203." },
      { text: "La protonación reversible de la amina terciaria y la ausencia de carga formal neta positiva sobre la cabeza polar a pH fisiológico tisular." },
      { text: "La sustitución del resto acilo por un grupo fosfonato neutro que bloquea irreversiblemente la entrada al bolsillo catalítico de la esterasa." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la estabilidad del betanecol, hemos comprobado en clase que su resistencia a la acetilcolinesterasa nace de dos cosas a la vez. El carbamato cede el par libre del nitrógeno al carbonilo por resonancia y lo vuelve mucho menos electrófilo, y el metilo del carbono beta estorba el acercamiento de la Ser-203. Por eso aguanta la vía oral mientras la acetilcolina se hidroliza en segundos.\n\nProponemos descartar la A porque el betanecol no tiene éter cíclico ni dos metilos sobre el nitrógeno, la C porque es un amonio cuaternario con carga fija a cualquier pH, y la D porque no lleva fosfonato alguno: es un éster carbámico de la colina.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-03",
    topicId: "tema-01",
    block: "Bloque 3 · Estereoquímica y Eudismia",
    badge: "Eudismia Metacolina / Muscarina",
    question: "La introducción de un centro estereogénico en el carbono beta de la acetilcolina origina los enantiómeros (S)-metacolina y (R)-metacolina. ¿Cuál es la razón fisicoquímica por la cual el eutómero (S) es más potente sobre receptores muscarínicos que el distómero (R)?",
    questionSmiles: "C[C@@H](C[N+](C)(C)C)OC(=O)C",
    options: [
      { text: "Porque el isómero (S) adopta exclusivamente una disposición antiperiplanar forzada que interacciona selectivamente con el canal nicotínico." },
      { text: "Porque la hidrólisis por la colinesterasa destruye instantáneamente al enantiómero (R) en plasma sin permitir que alcance la biofase tisular." },
      { text: "Porque la disposición tridimensional del eutómero (S) mimetiza con alta fidelidad la orientación espacial de la (+)-(2S,4R,5S)-muscarina." },
      { text: "Porque el grupo metilo en configuración (S) establece un enlace covalente transitorio con la treonina presente en la entrada del receptor." },
    ],
    correctIndex: 2,
    explanation: "En cuanto a la metacolina, hemos trabajado en clase el modelo de fijación multipunto del receptor muscarínico. El eutómero (S) coloca su metilo y su cabeza catiónica igual que la (+)-muscarina natural, de configuración (2S,4R,5S), y encaja sin choques estéricos; por eso rinde mucho más que el (R). La eudismia aquí es pura afinidad, no metabolismo.\n\nProponemos descartar la A porque la metacolina es selectiva muscarínica, no nicotínica, la B porque los dos enantiómeros se hidrolizan a velocidad parecida, y la D porque la unión al receptor es reversible, por fuerzas de Coulomb y puentes de hidrógeno, nunca covalente.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-04",
    topicId: "tema-01",
    block: "Bloque 4 · Farmacóforos y Bioisostería",
    badge: "Regla de Ing y Volumen Catiónico",
    question: "La regla de los cinco átomos de Ing establece que para mantener una actividad agonista colinérgica potente, la cadena unida al nitrógeno no debe sobrepasar cinco átomos. Si se reemplazan los tres grupos metilo del catión trimetilamonio de la acetilcolina por tres cadenas etilo (derivado trietílico), ¿qué consecuencia molecular directa se observa?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "La molécula pierde prácticamente toda afinidad por colapso de la atracción electrostática e incremento del volumen estérico del catión." },
      { text: "La molécula se transforma en un agonista nicotínico irreversible de gran potencia por sobreactivación alostérica de la subunidad alfa." },
      { text: "La velocidad de hidrólisis enzimática por acetilcolinesterasa se incrementa mil veces debido a la mayor acidez del protón beta residual." },
      { text: "La afinidad muscarínica se mantiene intacta porque el nitrógeno conserva íntegramente su carga formal catiónica en solución fisiológica." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a la regla de los cinco átomos de Ing, hemos visto en clase que el amonio de la acetilcolina funciona porque sus tres metilos encajan en un hueco anhidro a unos 3 Å del sitio aniónico. Al pasar a trietilo el volumen crece, la cabeza se aleja, entra agua de solvatación con constante dieléctrica alta y la atracción electrostática se desploma: el agonista pierde casi toda su afinidad.\n\nProponemos descartar la B porque el derivado trietílico no sobreactiva receptores nicotínicos sino que pierde afinidad, la C porque no se hidroliza más rápido sino peor, y la D porque mantener la carga formal no basta si el volumen expulsa la molécula del bolsillo.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-05",
    topicId: "tema-01",
    block: "Bloque 5 · Síntesis Industrial Directa",
    badge: "Síntesis Carbacol (Fosgeno/NH3)",
    question: "En la síntesis orgánica industrial del carbacol a partir de 2-cloroetanol, identifique la secuencia de reactivos y el mecanismo de la etapa intermedia que permite transformar el alcohol primario en el éster carbámico terminal antes de la cuaternización final:",
    questionSmiles: "C[N+](C)(C)CCOC(=O)N.[Cl-]",
    options: [
      { text: "Tratamiento sucesivo con anhídrido acético y dimetilamina mediante sustitución electrófila catalizada por bases de Lewis anhidras." },
      { text: "Tratamiento con fosgeno para dar cloroformiato de 2-cloroetilo y posterior adición-eliminación con amoniaco gas con salida de cloruro." },
      { text: "Reacción directa con cianato potásico en ácido acético glacial mediante transposición concertada de tipo Hofmann sobre el enlace éter." },
      { text: "Acilación con cloruro de acetilo seguida de nitración aromática y reducción selectiva con borohidruro sódico en medio alcohólico básico." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la síntesis del carbacol, hemos trabajado en clase la ruta en dos pasos sobre el 2-cloroetanol. Primero reacciona con fosgeno y da el cloroformiato de 2-cloroetilo; después el amoniaco gas ataca el carbonilo por adición-eliminación, expulsa cloruro y deja el carbamato. Solo al final la trimetilamina cuaterniza el nitrógeno y cierra la molécula.\n\nProponemos descartar la A porque el anhídrido acético daría un acetato, no un carbamato, la C porque el cianato se usa para ureas en medio acuoso, y la D porque el cloruro de acetilo rinde acetatos y la nitración aromática no aplica a una cadena alifática.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-06",
    topicId: "tema-01",
    block: "Bloque 6 · Síntesis Industrial Directa",
    badge: "Síntesis Metacolina (Acetilación/SN2)",
    question: "En la preparación de metacolina a partir de 1-cloro-2-propanol, ¿qué secuencia de reactivos introduce el acetilo y completa el amonio cuaternario?",
    questionSmiles: "CC(O)CCl",
    options: [
      { text: "Oxidación con permanganato potásico a carboxilato cuaternario y esterificación directa con metanol en reflujo con ácido sulfúrico." },
      { text: "Tratamiento con fosgeno gaseoso a baja temperatura y posterior desplazamiento nucleófilo con dimetilamina seca en etanol absoluto." },
      { text: "Hidrólisis alcalina con hidróxido sódico acuoso concentrado y posterior condensación deshidratante con cloruro de carbamoilo seco." },
      { text: "Acetilación del hidroxilo con anhídrido acético y posterior desplazamiento del cloro con trimetilamina en acetona." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la síntesis de la metacolina, hemos visto en clase que partimos del 1-cloro-2-propanol. El anhídrido acético acetila el OH y nos da el acetato de 1-cloro-2-propilo; después la trimetilamina desplaza el cloro por SN2 y cierra el amonio cuaternario: la metacolina. Ese orden, acilar primero y cuaternizar después, respeta la cabeza catiónica.\n\nProponemos descartar la A porque oxidar a carboxilato rompería la cadena, la B porque el fosgeno con dimetilamina daría un carbamato dimetilado y no un éster, y la C porque la hidrólisis alcalina y el cloruro de carbamoilo llevan a betanecol, no a metacolina.",
    difficulty: "Medio"
  }
,
  {
    id: "t01-e-07",
    topicId: "tema-01",
    block: "Bloque 7 · Síntesis Industrial Directa",
    badge: "Síntesis Betanecol (SN2)",
    question: "Observe la estructura del 1-cloropropan-2-ol de partida. Para obtener el fármaco betanecol a través de la formación de un cloroformiato reactivo, ¿cuál es la secuencia correcta de reactivos que permite introducir sucesivamente la función carbamato terminal y la cabeza catiónica de amonio?",
    questionSmiles: "CC(O)CCl",
    options: [
      { text: "Adición directa de cianamida en medio fuertemente alcalino y posterior neutralización con ácido clorhídrico gaseoso anhidro." },
      { text: "Condensación con urea bajo reflujo de tolueno anhidro catalizada por cantidades estequiométricas de trifluoruro de boro eterato." },
      { text: "Reacción con fosgeno seguida de amoniaco para formar el carbamato y posterior desplazamiento del cloruro con trimetilamina." },
      { text: "Tratamiento sucesivo con isocianato de metilo en diclorometano y posterior hidrólisis ácida suave con ácido sulfúrico diluido." },
    ],
    correctIndex: 2,
    explanation: "En cuanto a la síntesis del betanecol, hemos trabajado en clase la secuencia que parte del 1-cloropropan-2-ol. El alcohol secundario reacciona con fosgeno y forma el cloroformiato; el amoniaco lo convierte en carbamato por adición-eliminación acílica; y por último la trimetilamina desplaza el cloro en una SN2 e instala el amonio cuaternario. Primero el carbamato, al final la carga.\n\nProponemos descartar la A porque la cianamida lleva a guanidinas, la B porque la urea exige temperaturas que degradan el sustrato clorado, y la D porque el isocianato de metilo daría un N-metilcarbamato y el betanecol tiene el carbamato primario sin sustituir.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-08",
    topicId: "tema-01",
    block: "Bloque 8 · Arquitectura Activa de AChE",
    badge: "Tríada y Anclaje Iónico AChE",
    question: "El bolsillo de unión de la acetilcolinesterasa (AChE) está dividido en un sitio aniónico y un sitio esterásico. ¿Qué dos aminoácidos específicos del centro activo establecen, respectivamente, la atracción electrostática con el amonio cuaternario y el enlace de hidrógeno orientador con el oxígeno carbonílico de la acetilcolina?",
    questionSmiles: "CC(=O)OCC[N+](C)(C)C",
    options: [
      { text: "Un residuo de Glutamato catalítico en el sitio esterásico y un residuo de Triptófano terminal en la entrada superior del canal." },
      { text: "Un residuo de Aspartato en el sitio aniónico y una Tirosina del sitio esterásico que fija por enlace H el éster." },
      { text: "Un residuo de Lisina desprotonada en la garganta hidrófoba y un residuo de Cisteína que forma un enlace tioéter transitorio." },
      { text: "Un residuo de Arginina cargado positivamente en el fondo del bolsillo y un residuo de Fenilalanina que fija por apilamiento pi." },
    ],
    correctIndex: 1,
    explanation: "En cuanto al centro activo de la acetilcolinesterasa, hemos visto en clase que trabaja con dos sitios complementarios. En el sitio aniónico un aspartato atrae por electrostática al amonio cuaternario del sustrato, y en el sitio esterásico una tirosina dona un puente de hidrógeno al oxígeno carbonílico del éster, lo polariza y deja al carbono a tiro del ataque nucleófilo de la serina. Es el modelo clásico que usamos en clase; con la estructura cristalina de 1991 sabemos además que el amonio se apoya sobre todo en el anillo del Trp86 por interacción catión-π.\n\nProponemos descartar la A porque el glutamato asiste a la histidina en la tríada, no fija el amonio, la C porque una lisina cargada repelería al catión, y la D porque una arginina positiva en el fondo también lo rechazaría en vez de atraerlo.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-09",
    topicId: "tema-01",
    block: "Bloque 9 · Mecanismo Catalítico de AChE",
    badge: "Catálisis Ser-203 / His-440",
    question: "En el mecanismo catalítico de hidrólisis de la acetilcolina por la AChE, la reacción transcurre a través de tres fases: ataque nucleófilo, acetilación con liberación de colina y desacetilación por agua. ¿Cuál es el papel mecanístico exacto que desempeñan la Serina y la Histidina a lo largo de este ciclo catalítico?",
    questionSmiles: "C[N+](C)(C)CCO",
    options: [
      { text: "La Serina actúa como nucleófilo principal y la Histidina actúa como catalizador ácido/base asistiendo el ataque y la desacetilación." },
      { text: "La Histidina actúa exclusivamente como barrera estérica y la Serina dona un protón al agua para inactivar irreversiblemente el carbonilo." },
      { text: "La Serina actúa como electrófilo oxidante y la Histidina como grupo saliente que se libera al medio acuoso durante la fase de acetilación." },
      { text: "Ambos aminoácidos forman un enlace disulfuro covalente que almacena transitoriamente el resto acetilo antes de liberarlo como acetato." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a la hidrólisis catalítica por la acetilcolinesterasa, hemos trabajado en clase el papel de la tríada. La Ser-203 es el nucleófilo que ataca el carbonilo y forma el intermedio acetil-enzima, pero por sí sola es débil: necesita a la His-440, que como catalizador ácido-base la desprotona para activarla y luego ayuda a que el agua desacetile la enzima. Serina trabaja, histidina orquesta.\n\nProponemos descartar la B porque la histidina no es una barrera estérica sino el catalizador imprescindible, la C porque la serina es un nucleófilo hidroxílico y no un oxidante, y la D porque ninguna de las dos tiene tiol para formar puentes disulfuro.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-10",
    topicId: "tema-01",
    block: "Bloque 10 · Reactivadores Oxímicos",
    badge: "Reactivación Pralidoxima (2-PAM)",
    question: "Tras la intoxicación con agentes nerviosos organofosforados como el sarín, la Ser-203 de la AChE queda fosforilada covalentemente. Si se administra precozmente pralidoxima (2-PAM), se produce la regeneración enzimática activa. ¿Cuál es el mecanismo químico exacto de esta desfosforilación?",
    questionSmiles: "C[N+]1=CC=CC=C1C=NO",
    options: [
      { text: "El nitrógeno piridínico realiza una sustitución electrófila sobre el átomo de fósforo con expulsión inmediata del oxígeno de serina." },
      { text: "La molécula se descompone liberando gas amoniaco que desprotona el complejo enzima-inhibidor revirtiendo la unión por retro-adición." },
      { text: "El resto metilo cuaternario transfiere una carga negativa al bolsillo catalítico induciendo la hidrólisis ácida instantánea del éster." },
      { text: "El grupo oxima desprotonado actúa como nucleófilo potente que ataca al átomo de fósforo desplazando al residuo Ser-203 como saliente." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la reactivación con pralidoxima, hemos visto en clase que su piridinio se ancla en el sitio aniónico y orienta la oxima hacia el fósforo. El oximato desprotonado es un nucleófilo potentísimo por efecto alfa: ataca al fósforo del organofosforado, se lleva el grupo fosforilo como fosfato-oxima y devuelve libre el hidroxilo de la Ser-203. Hay que darla pronto, antes del envejecimiento.\n\nProponemos descartar la A porque el nitrógeno del piridinio está cuaternizado y no ataca, la B porque la 2-PAM es estable a pH 7,4 y no libera amoniaco, y la C porque los metilos no transfieren electrones ni provocan hidrólisis ácida.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-11",
    topicId: "tema-01",
    block: "Bloque 11 · Fenómeno de Aging",
    badge: "Aging y Repulsión Electrostática",
    question: "La eficacia de los reactivadores oxímicos (2-PAM) disminuye con el tiempo transcurrido tras la exposición al tóxico organofosforado debido al fenómeno denominado 'envejecimiento' (aging) de la enzima. ¿Qué transformación química define este proceso e impide la reactivación nucleofílica?",
    questionSmiles: "CC(C)OP(=O)(C)F",
    options: [
      { text: "La oxidación irreversible del azufre tiofílico a sulfonato aromático por acción de oxigenasas hepáticas de fase I microsómicas." },
      { text: "La desnaturalización térmica de la subunidad alfa del canal iónico nicotínico con colapso permanente del poro transmembrana." },
      { text: "La rotura de una unión éster alcoxílica con una carga negativa sobre el fósforo que repele electrostáticamente a la oxima." },
      { text: "La polimerización intermolecular de los residuos de histidina adyacentes formando un entramado insoluble en el fondo de la hendidura." },
    ],
    correctIndex: 2,
    explanation: "En cuanto al envejecimiento de la enzima fosforilada, hemos comprobado en clase que es una hidrólisis no enzimática: se rompe uno de los enlaces alcoxi del fósforo, en el sarín la pérdida del isopropilo, y queda un oxígeno desprotonado sobre el fósforo. Esa carga negativa estabiliza el enlace fósforo-enzima y repele a la oxima, por eso pasado un tiempo la 2-PAM ya no reactiva.\n\nProponemos descartar la A porque el sarín no lleva azufre ni depende de oxigenasas hepáticas, la B porque el daño es sobre la esterasa y no sobre el canal nicotínico, y la D porque la enzima no polimeriza: el fósforo solo queda apantallado por la carga.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-12",
    topicId: "tema-01",
    block: "Bloque 12 · Inhibidores Carbámicos (BHE)",
    badge: "Fisostigmina vs Neostigmina (BHE)",
    question: "La fisostigmina y la neostigmina son dos inhibidores carbámicos de la acetilcolinesterasa utilizados en clínica. Sin embargo, la fisostigmina es eficaz en intoxicaciones anticolinérgicas centrales mientras que la neostigmina se restringe a patologías periféricas como la miastenia gravis. ¿Qué rasgo estructural justifica esta diferencia?",
    questionSmiles: "CN(C)C(=O)OC1=CC=CC(=C1)[N+](C)(C)C",
    options: [
      { text: "La fisostigmina presenta un grupo carbamato terciario resistente mientras que la neostigmina se hidroliza de forma espontánea en el estómago." },
      { text: "La fisostigmina posee una amina terciaria capaz de cruzar la BHE mientras que la neostigmina tiene un catión cuaternario permanente." },
      { text: "La neostigmina carece de anillo aromático y se elimina por excreción biliar sin alcanzar los receptores de la unión neuromuscular." },
      { text: "La fisostigmina actúa como un inhibidor irreversible alcohólico y la neostigmina como un reactivador reversible del residuo de serina." },
    ],
    correctIndex: 1,
    explanation: "En cuanto a la fisostigmina frente a la neostigmina, hemos visto en clase que todo se decide en la carga del nitrógeno. La fisostigmina lleva una amina terciaria que a pH 7,4 viaja en parte neutra y lipófila, cruza la barrera hematoencefálica y sirve en cuadros anticolinérgicos centrales. La neostigmina es un amonio cuaternario fijo que no pasa al SNC y se queda en la periferia, en la miastenia.\n\nProponemos descartar la A porque ambas tienen carbamatos estables y el de la neostigmina aún más, la C porque la neostigmina sí tiene anillo bencénico sustituido, y la D porque las dos son inhibidores carbámicos pseudoirreversibles, ninguna reactivador.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-13",
    topicId: "tema-01",
    block: "Bloque 13 · Inhibidores Reversibles (Alzheimer)",
    badge: "Donepezilo: Unión No Covalente",
    question: "El donepezilo es un fármaco ampliamente prescrito en el tratamiento de la enfermedad de Alzheimer. A diferencia de los carbamatos (como la neostigmina) y de los organofosforados (como el sarín), ¿qué tipo de inhibición enzimática ejerce sobre la acetilcolinesterasa?",
    questionSmiles: "COC1=C(C=C2C(=C1)CC(C2=O)CC3CCN(CC3)CC4=CC=CC=C4)OC",
    options: [
      { text: "Es un inhibidor irreversible que alquila covalentemente los residuos de histidina periféricos impidiendo la catálisis ácida." },
      { text: "Es un inhibidor suicida o de transición que fosforila irreversiblemente el hidroxilo de la serina catalítica del bolsillo." },
      { text: "Es un inhibidor reversible no covalente que bloquea la enzima sin transferir acilo, carbamato ni fosforilo a la serina." },
      { text: "Es un inhibidor pseudoirreversible que carbamoila covalentemente el sitio esterásico requiriendo horas para su hidrólisis." },
    ],
    correctIndex: 2,
    explanation: "En cuanto al donepezilo, hemos visto en clase que inhibe la acetilcolinesterasa de forma reversible y sin enlace covalente. No transfiere acilo, carbamato ni fosforilo a la serina: se sujeta al bolsillo por puentes de hidrógeno, apilamiento aromático e interacciones hidrófobas y, sencillamente, tapa el paso al sustrato. Por eso su efecto cede en cuanto se retira el fármaco.\n\nProponemos descartar la A porque no alquila covalentemente la histidina, la B porque fosforilar la serina es lo propio de los organofosforados como el sarín, y la D porque la carbamoilación lenta de varias horas es el mecanismo de los carbamatos, no del donepezilo.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-14",
    topicId: "tema-01",
    block: "Bloque 14 · Bioisosterismo en Antagonistas",
    badge: "Trihexifenidilo: Alcohol Terciario",
    question: "Para superar la susceptibilidad a la hidrólisis del enlace éster carboxílico presente en la atropina y sus derivados sintéticos, se desarrollaron análogos bioisostéricos de vida media más prolongada. ¿Qué fármacos antiparkinsonianos representan la sustitución del éster por una función alcohol terciario lipófilo?",
    questionSmiles: "C1CCC(CC1)C(CCN2CCCCC2)(C3=CC=CC=C3)O",
    options: [
      { text: "El trihexifenidilo y el biperideno, donde el resto carbinol terciario y la amina terciaria mantienen la afinidad sin enlaces éster." },
      { text: "La isopropamida y el carbetopentano, donde la sustitución del oxígeno éster se efectúa mediante enlaces tioéter altamente oxidados." },
      { text: "La piridostigmina y el edrofonio, donde la función alcohol se encuentra bloqueada por derivados fosforados de liberación sostenida." },
      { text: "La metacolina y el betanecol, donde la hidrólisis se impide mediante la incorporación de anillos de oxirano parcialmente reducidos." },
    ],
    correctIndex: 0,
    explanation: "En cuanto a los antiparkinsonianos anticolinérgicos, hemos trabajado en clase el salto bioisostérico que cambia el éster hidrolizable de la atropina por un alcohol terciario. El trihexifenidilo y el biperideno llevan ese carbinol terciario flanqueado por anillos voluminosos y una amina básica: sin éster no los tocan las esterasas, duran más y cruzan bien la barrera hematoencefálica.\n\nProponemos descartar la B porque la isopropamida es una carboxamida cuaternaria periférica, la C porque la piridostigmina y el edrofonio son anticolinesterásicos, y la D porque metacolina y betanecol son agonistas, no antagonistas, y no llevan oxiranos.",
    difficulty: "Medio"
  },
  {
    id: "t01-e-15",
    topicId: "tema-01",
    block: "Bloque 15 · Antagonistas Nicotínicos (Curare)",
    badge: "Tubocurarina: Distancia 1.4 nm (14 Å)",
    question: "La tubocurarina es el alcaloide natural prototipo de los bloqueantes neuromusculares competitivos o no despolarizantes. Observe su estructura molecular bis-nitrogenada. ¿Qué parámetro estructural crítico determina la complementariedad y potencia de los bloqueantes curarizantes en el receptor nicotínico pentamérico?",
    questionSmiles: "CN1CCC2=CC(=C3C=C2C1CC4=CC=C(C=C4)OC5=C6C(CC7=CC(=C(C=C7)O)O3)[N+](CCC6=CC(=C5O)OC)(C)C)OC",
    options: [
      { text: "La presencia de un anillo lactónico insaturado unido en posición alfa a una sal cuaternaria de pirazol deslocalizada térmicamente." },
      { text: "La ausencia de carga formal catiónica en la molécula para permitir la difusión pasiva selectiva a través de los canales de sodio." },
      { text: "La inclusión obligatoria de dos enlaces tioéster alifáticos capaces de sufrir reducción enzimática por glutatión celular eritrocitario." },
      { text: "La distancia rígida inter-nitrógeno de aproximadamente 1.4 nm (14 Å) que separa a los dos centros catiónicos en la molécula." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a la tubocurarina, hemos visto en clase que su potencia curarizante depende de la distancia entre sus dos cargas. Es un alcaloide bencilisoquinolínico con un amonio cuaternario fijo y una amina terciaria protonada a pH fisiológico, separados por unos 1,4 nm, es decir 14 Å. Esa distancia encaja a la vez en las dos subunidades alfa del receptor nicotínico pentamérico y bloquea su apertura.\n\nProponemos descartar la A porque no tiene anillos lactónicos ni de pirazol, la B porque las dos cargas positivas son imprescindibles para la unión, y la C porque su esqueleto son anillos bencénicos, éteres y piperidinas, sin tioésteres.",
    difficulty: "Medio"
  }
];

export const MODELO_FIR_TEST_QUESTIONS: TestQuestion[] = [
  {
    id: "t01-fir-01",
    topicId: "tema-01",
    block: "SAR Agonistas & Bioisosterismo",
    badge: "FIR 2021 · P14 (Ministerio de Sanidad)",
    question: "El carbacol es un análogo de acetilcolina que tiene en su estructura un grupo carbamato en lugar del grupo éster. ¿Qué consecuencias tiene esta sustitución?",
    options: [
      { text: "El carbacol se hidroliza en medio ácido con mayor facilidad que la acetilcolina debido a la presencia del grupo carbamato." },
      { text: "El grupo carbamato confiere al carbacol estabilidad química y metabólica." },
      { text: "El grupo carbamato permite incrementar la afinidad por el receptor a través de una interacción π-π." },
      { text: "La sustitución bioisostérica del metilo por el grupo amino en el carbacol incrementa el efecto estérico, aumentando la afinidad por su diana terapéutica." },
    ],
    correctIndex: 1,
    explanation: "En cuanto al carbacol, hemos visto en clase que el NH₂ del carbamato cede su par solitario al carbonilo por resonancia (O–C(O⁻)=N⁺H₂). El carbono carbonílico queda menos electrófilo y ni la Ser-203 de la acetilcolinesterasa ni el agua lo atacan con facilidad. Por eso el carbacol resiste la hidrólisis química y enzimática y su acción dura mucho más que la de la acetilcolina, que la enzima destruye en menos de 1 ms.\n\nProponemos descartar la A porque el carbamato se hidroliza con más dificultad, no con más facilidad. La C cae porque no hay ningún anillo aromático que permita una interacción π-π. La D tampoco vale: cambiar CH₃ por NH₂ apenas altera el volumen y no explica ninguna ganancia de afinidad.",
    difficulty: "Fácil"
  },
  {
    id: "t01-fir-02",
    topicId: "tema-01",
    block: "SAR Agonistas & Bioisosterismo",
    badge: "FIR 2022 · P17 (Ministerio de Sanidad)",
    question: "En el diseño de fármacos, la sustitución de una función éster por un grupo carbamato, ¿qué consecuencia tiene?",
    options: [
      { text: "Un aumento de la lipofilia y, por tanto, mejor absorción oral." },
      { text: "Una disminución de la vida media plasmática." },
      { text: "Un aumento de la estabilidad metabólica." },
      { text: "Un incremento drástico del impedimento estérico." },
    ],
    correctIndex: 2,
    explanation: "Respecto al cambio de éster por carbamato, hemos comprobado en clase que el nitrógeno dona densidad electrónica al carbonilo y lo hace menos reactivo frente a las esterasas plasmáticas y tisulares. La molécula dura más y la acción se prolonga. Lo hemos visto en el carbacol y el betanecol frente a la acetilcolina, y en anticolinesterásicos como la neostigmina y la rivastigmina, que dejan la enzima carbamilada durante horas en lugar de milisegundos.\n\nProponemos descartar la A porque el NH del carbamato añade polaridad y un donador de enlace de hidrógeno, así que la lipofilia no sube. La B dice justo lo contrario de lo que ocurre, porque la vida media aumenta. La D exagera: el NH₂ ocupa casi lo mismo que un CH₃.",
    difficulty: "Fácil"
  },
  {
    id: "t01-fir-03",
    topicId: "tema-01",
    block: "Bloqueantes Neuromusculares",
    badge: "FIR 2020 · P4 (Ministerio de Sanidad)",
    question: "¿Qué es el suxametonio (succinilcolina) respecto al decametonio?",
    options: [
      { text: "Un profármaco activable por esterasas." },
      { text: "Un análogo blando." },
      { text: "Un antagonista competitivo reversible." },
      { text: "Un análogo más lipófilo para penetrar la barrera hematoencefálica." },
    ],
    correctIndex: 1,
    explanation: "Sobre el suxametonio, hemos trabajado en clase cómo nace del decametonio: se mantienen los dos amonios cuaternarios a una distancia parecida, pero la cadena de 10 metilenos se sustituye por dos ésteres de colina unidos al ácido succínico. El resultado sigue siendo un bloqueante despolarizante activo, pero la butirilcolinesterasa plasmática lo hidroliza a succinilmonocolina y luego a succinato y colina, y el bloqueo dura de 5 a 10 minutos. Eso es un análogo blando: activo tal cual y con una vía de inactivación prevista en el diseño.\n\nProponemos descartar la A porque el suxametonio ya es activo y las esterasas lo destruyen, no lo activan. La C falla porque es un agonista despolarizante. La D tampoco, porque sus dos cargas permanentes le impiden cruzar la barrera hematoencefálica.",
    difficulty: "Medio"
  },
  {
    id: "t01-fir-04",
    topicId: "tema-01",
    block: "Bloqueantes Neuromusculares",
    badge: "FIR 2022 · P12 (Ministerio de Sanidad)",
    question: "El atracurio es un bloqueante neuromuscular análogo sintético de la tubocurarina que se inactiva rápidamente en la sangre (pH = 7.4) por una reacción de:",
    options: [
      { text: "Hidrólisis enzimática de un grupo carbamato." },
      { text: "Desmetilación oxidativa de la sal de amonio cuaternario." },
      { text: "Oxidación hepática del heterociclo tetrahidroisoquinolina por CYP3A4." },
      { text: "Eliminación de Hofmann en la cadena del amonio cuaternario." },
    ],
    correctIndex: 3,
    explanation: "En cuanto al atracurio, hemos visto en clase que se diseñó para degradarse solo a pH 7,4 y 37 °C. En cada mitad, el nitrógeno cuaternario está separado del carbonilo del éster por dos carbonos, de modo que el hidrógeno en β respecto al N queda en α del carbonilo y se vuelve ácido. Una base débil lo arranca y se produce la eliminación de Hofmann, que rinde laudanosina y un acrilato. Como no depende del hígado ni del riñón, lo usamos en pacientes con insuficiencia renal o hepática; las esterasas inespecíficas contribuyen además hidrolizando los ésteres.\n\nProponemos descartar la A porque el atracurio no tiene ningún carbamato. La B no describe su vía principal y la C tampoco, porque la inactivación no requiere CYP3A4 ni metabolismo hepático.",
    difficulty: "Medio"
  },
  {
    id: "t01-fir-05",
    topicId: "tema-01",
    block: "Bloqueantes Neuromusculares",
    badge: "FIR 2022 · P13 (Ministerio de Sanidad)",
    question: "¿Cuáles de los siguientes fragmentos deben estar presentes en la estructura de los antagonistas nicotínicos de la placa motora?",
    options: [
      { text: "Dos restos de acetilcolina situados a una determinada distancia el uno del otro." },
      { text: "Un átomo de nitrógeno cuaternario, una función oxigenada y dos grupos apolares próximos a esta última." },
      { text: "Dos nitrógenos cargados unidos por un espaciador que los sitúa a una distancia determinada." },
      { text: "Un nitrógeno cuaternario central y anillos aromáticos orto-sustituidos con grupos aceptores de electrones." },
    ],
    correctIndex: 2,
    explanation: "Respecto a los bloqueantes de la placa motora, hemos visto en clase que el receptor nicotínico muscular es un pentámero (α1)₂β1δε con dos sitios de unión en las interfases de las subunidades α. Los antagonistas tipo curare llevan dos nitrógenos cargados, cuaternarios o protonados, separados por un espaciador que fija la distancia entre ellos. En la serie de los bis-amonios, la actividad bloqueante es máxima con unos 10 metilenos, como en el decametonio, y la tubocurarina y el pancuronio cumplen el mismo patrón con esqueletos más rígidos.\n\nProponemos descartar la A porque dos restos de acetilcolina dan el suxametonio, que es un despolarizante. La B describe el farmacóforo de un agonista muscarínico y la D no corresponde a ningún bloqueante neuromuscular.",
    difficulty: "Medio"
  },
  {
    id: "t01-fir-06",
    topicId: "tema-01",
    block: "Inhibidores & Reactivadores AChE",
    badge: "FIR 2021 · P16 (Ministerio de Sanidad)",
    question: "Para el diseño de los antídotos frente a los gases neurotóxicos organofosforados (sarín, tabún, somán), se utilizó la siguiente estrategia:",
    options: [
      { text: "Diseñar compuestos derivados de hidroxilamina capaces de hidrolizar la posición fosforilada en la acetilcolinesterasa y reactivar así la enzima rápidamente." },
      { text: "Diseñar compuestos derivados de hidroxilamina capaces de hidrolizar el residuo acetilado en la acetilcolinesterasa y reactivar así la enzima de forma controlada." },
      { text: "Diseñar compuestos derivados de hidroxicloroquina que debido a su elevada electrofilia son capaces de hidrolizar el residuo carbamoilado en la acetilcolinesterasa reactivando rápidamente la enzima." },
      { text: "Diseñar compuestos derivados de hidrazina capaces de hidrolizar la posición carbamoilada en la acetilcolinesterasa y reactivar la enzima rápidamente." },
    ],
    correctIndex: 0,
    explanation: "Sobre los organofosforados, hemos comprobado en clase que dejan la Ser-203 de la acetilcolinesterasa fosforilada y que el agua por sí sola no la recupera. La pralidoxima (2-PAM) lleva un piridinio que se ancla en el subsitio aniónico y coloca su oxima, derivada de la hidroxilamina, frente al fósforo. A pH 7,4 una parte de la oxima (pKa cercano a 8) está como oximato, un nucleófilo reforzado por el efecto alfa que desplaza el fosfato de la serina y libera la enzima. Hay que darla pronto: tras el envejecimiento, que con el somán ocurre en pocos minutos, ya no reactiva.\n\nProponemos descartar la B porque la enzima acetilada se hidroliza sola en microsegundos. La C mezcla un antipalúdico sin ese papel y la D habla de enzima carbamoilada e hidrazinas, que no son estos antídotos.",
    difficulty: "Medio"
  },
  {
    id: "t01-fir-07",
    topicId: "tema-01",
    block: "Antagonistas Muscarínicos",
    badge: "FIR 2024 · P9 (Ministerio de Sanidad)",
    question: "¿Cuál de los siguientes fármacos con núcleo tricíclico ejerce su acción terapéutica principalmente por interacción antagonista con receptores muscarínicos (selectividad M1)?",
    imagePath: "fir-images/FIR2024_9.jpg",
    options: [
      { text: "El compuesto A (Clozapina / dibenzodiazepina antipsicótica atípica)." },
      { text: "El compuesto B (Clomipramina / dibenzoazepina antidepresiva tricíclica)." },
      { text: "El compuesto C (Clorpromazina / fenotiazina neuroléptica clásica)." },
      { text: "El compuesto D (Pirenzepina / piridobenzodiazepina antiulcerosa)." },
    ],
    correctIndex: 3,
    explanation: "En cuanto a los tricíclicos de la lámina, hemos visto en clase que la pirenzepina comparte el esqueleto 6-7-6 de los psicofármacos, pero con un núcleo de piridobenzodiazepinona y una amida en el anillo central. Se diseñó como antagonista muscarínico con preferencia por M1 y la usamos como antiulceroso a dosis de 50 mg dos o tres veces al día: bloquea los receptores M1 de los ganglios intramurales del estómago y reduce la secreción ácida. Por su polaridad apenas atraviesa la barrera hematoencefálica, así que no produce los efectos centrales de los otros tres.\n\nProponemos descartar la A porque la clozapina actúa sobre todo en D₄, 5-HT₂A y otros receptores. La B es un antidepresivo que inhibe la recaptación de serotonina y la C, un neuroléptico que bloquea D₂.",
    difficulty: "Avanzado"
  },
  {
    id: "t01-fir-08",
    topicId: "tema-01",
    block: "Inhibidores & Reactivadores AChE",
    badge: "FIR 2021 · P7 (Ministerio de Sanidad)",
    question: "En el estudio de inhibidores enzimáticos en química farmacéutica, ¿cómo se clasifica mecanísticamente la Rivastigmina (fármaco colinérgico para Alzheimer) frente a un inhibidor suicida como la Selegilina?",
    options: [
      { text: "La rivastigmina es un inhibidor suicida porque requiere activación metabólica microsomal previa." },
      { text: "La rivastigmina es un inhibidor alostérico reversible no competitivo que no interacciona con la tríada catalítica." },
      { text: "La rivastigmina es un inhibidor pseudoirreversible: carbamila la Ser-203 y se libera por descarbamilación lenta." },
      { text: "La rivastigmina es un análogo químicamente inerte que actúa exclusivamente como antagonista de canales de calcio." },
    ],
    correctIndex: 2,
    explanation: "Respecto a la rivastigmina, hemos visto en clase que es un carbamato que la acetilcolinesterasa y la butirilcolinesterasa reconocen como sustrato. La serina catalítica (Ser-203 en la AChE) ataca el carbonilo, sale el fenol y la enzima queda carbamilada. La descarbamilación es muy lenta, de modo que la inhibición dura unas 10 horas aunque la semivida plasmática del fármaco sea de 1 a 2 horas. Por eso la llamamos pseudoirreversible. La selegilina es otra cosa: forma un aducto covalente permanente con el FAD de la MAO-B y la enzima ya no se recupera.\n\nProponemos descartar la A porque la rivastigmina no necesita activación microsomal. La B falla porque sí se une a la tríada catalítica y la D porque no tiene nada que ver con los canales de calcio.",
    difficulty: "Medio"
  },
  {
    id: "t01-fir-09",
    topicId: "tema-01",
    block: "Inhibidores & Reactivadores AChE",
    badge: "FIR 2025 · P18 (Ministerio de Sanidad)",
    question: "¿Cuál de las siguientes afirmaciones describe con exactitud el mecanismo de interacción molecular del Donepezilo con la Acetilcolinesterasa (AChE)?",
    options: [
      { text: "Es un análogo del estado de transición que fosforila de forma irreversible la serina del sitio activo." },
      { text: "Es un inhibidor reversible no covalente que ocupa a la vez el centro catalítico (Trp-86) y el sitio periférico (Trp-286)." },
      { text: "Es un inhibidor suicida que forma un enlace covalente carbono-carbono con el cofactor flavínico de la enzima." },
      { text: "Es un fármaco que actúa exclusivamente bloqueando en la terminal presináptica la síntesis de acetilcolina por la colina acetiltransferasa." },
    ],
    correctIndex: 1,
    explanation: "Sobre el donepezilo, hemos visto en clase que es una molécula alargada que recorre la garganta de unos 20 Å de la acetilcolinesterasa sin formar enlaces covalentes. La bencilpiperidina baja hasta el centro catalítico: el anillo bencílico se apila con el Trp-86 y el nitrógeno protonado de la piperidina establece una interacción catión-π. La dimetoxiindanona queda arriba, apilada con el Trp-286 del sitio periférico. Al ocupar los dos sitios, la cinética es de tipo mixto y la semivida de unas 70 horas nos permite una sola toma diaria.\n\nProponemos descartar la A porque el donepezilo no tiene fósforo ni fosforila. La C cae porque la AChE no tiene cofactor flavínico y el donepezilo no se une de forma covalente. La D es falsa porque no actúa sobre la colina acetiltransferasa.",
    difficulty: "Avanzado"
  },
  {
    id: "t01-fir-10",
    topicId: "tema-01",
    block: "SAR Agonistas & Bioisosterismo",
    badge: "FIR 2025 · P3 (Ministerio de Sanidad)",
    question: "El compuesto cuya estructura se representa a continuación incorpora un enlace éster intermedio en la cadena alifática hidrófoba respecto al cloruro de cetilpiridinio. ¿Qué concepto de diseño farmacoquímico representa esta estrategia?",
    imagePath: "fir-images/FIR2025_3.jpg",
    options: [
      { text: "Diseño de un profármaco hidrofílico para su administración por vía intravenosa en bolo." },
      { text: "Diseño de un análogo blando que, tras actuar, se inactiva de forma predecible por las esterasas." },
      { text: "Diseño de un homólogo rígido para aumentar la selectividad por los receptores nicotínicos musculares." },
      { text: "Diseño de un bioisóstero no clásico resistente a la oxidación microsomal hepática por citocromos P450." },
    ],
    correctIndex: 1,
    explanation: "Respecto al análogo del cetilpiridinio, hemos visto en clase que intercalar un éster en la cadena de 16 carbonos conserva lo que necesita la acción antiséptica, el piridinio cargado y una cola lipófila larga. Ese éster introduce un punto de rotura previsto: cuando el compuesto llega a la circulación, las esterasas lo parten en fragmentos inactivos y menos tóxicos. Es la estrategia de los fármacos blandos que sistematizó Nicholas Bodor, la misma lógica que hemos aplicado al suxametonio frente al decametonio.\n\nProponemos descartar la A porque el compuesto ya es activo y no hay que liberar nada de él. La C no encaja porque no se busca una diana nicotínica. La D tampoco, porque el éster se diseña para romperse, no para resistir el metabolismo.",
    difficulty: "Medio"
  }
];

export * from './tema02ExamsData';
import { TEMA2_MODELO_1_TEST_QUESTIONS } from './tema02ExamsData';
export * from './tema03ExamsData';
import { TEMA3_MODELO_1_TEST_QUESTIONS } from './tema03ExamsData';
import { TEMA3_FLASHCARDS } from './tema03FlashcardsData';
export * from './tema04ExamsData';
import { TEMA4_MODELO_1_TEST_QUESTIONS } from './tema04ExamsData';
import { TEMA4_FLASHCARDS } from './tema04FlashcardsData';
export * from './tema05ExamsData';
import { TEMA5_MODELO_1_TEST_QUESTIONS } from './tema05ExamsData';
import { TEMA5_FLASHCARDS } from './tema05FlashcardsData';
export * from './tema06ExamsData';
import { TEMA6_MODELO_1_TEST_QUESTIONS } from './tema06ExamsData';
export * from './tema07ExamsData';
import { TEMA7_MODELO_1_TEST_QUESTIONS } from './tema07ExamsData';
import { TEMA6_FLASHCARDS } from './tema06FlashcardsData';
import { TEMA7_FLASHCARDS } from './tema07FlashcardsData';
import { TEMA8_FLASHCARDS } from './tema08FlashcardsData';
import { TEMA8_MODELO_1_TEST_QUESTIONS } from './tema08ExamsData';
export * from './tema08ExamsData';

export const INITIAL_TOPICS: QfdosTopic[] = [
  {
    id: 'tema-00',
    number: '',
    title: 'Presentación del Curso',
    subtitle: 'Guía Docente Oficial, Evaluación Continua y Ecosistema de Aprendizaje',
    description: 'Sesión inaugural de Química Farmacéutica II (Grupo E). Presentación de la guía docente oficial aprobada por la UGR, criterios de evaluación continua (70% examen final, 20% parcial, 5% prácticas de laboratorio, 5% seminarios y trabajos), calendario de clases magistrales y prácticas, cuaderno de laboratorio y ecosistema digital de aprendizaje interactivo.',
    keyConcepts: [
      'Guía docente y competencias formativas',
      'Criterios de evaluación continua (70/20/5/5)',
      'Calendario de clases magistrales, seminarios y prácticas',
      'Normativa académica y régimen de convocatorias (UGR)',
      'Ecosistema interactivo QFDOS v3 y NotebookLM'
    ],
    slideCount: 19,
    targetName: 'Química Farmacéutica II · Guía Docente y Evaluación',
    status: 'Publicado',
    slidesPdfUrl: '',
    slidesPdfName: 'Presentación del Curso (Diapositivas).pdf',
    notesPdfUrl: '',
    notesPdfName: 'Apuntes y Guía de Presentación del Curso.pdf',
    geminiNotebookUrl: 'https://notebook.google.com/notebook/4ec999d2-6985-4cd1-8172-5ab07a892986',
    spotifyPodcastUrl: '',
    drugs: [],
    attachments: [
      {
        id: 'att-t00-notebook',
        title: 'NotebookLM: Información General del Curso',
        url: 'https://notebook.google.com/notebook/4ec999d2-6985-4cd1-8172-5ab07a892986',
        type: 'notebook',
        date: '14/09/2026'
      }
    ],
    testQuestions: [],
    flashcards: []
  },
  {
    id: 'tema-01',
    number: 'Tema 01',
    title: 'Sistema Colinérgico',
    subtitle: 'Agonistas, Inhibidores de Acetilcolinesterasa (AChE) y Reactivadores Oxímicos',
    description: 'Estudio de la transmisión colinérgica, receptores muscarínicos y nicotínicos. Relaciones estructura-actividad (SAR) de ésteres de colina y carbamatos. Mecanismo catalítico de la tríada de AChE (Ser200, His440, Glu327), fosforilación por organofosforados neurotóxicos y reactivación mediante oximas nucleofílicas como pralidoxima (2-PAM).',
    keyConcepts: [
      'Receptores muscarínicos (M1-M5) y nicotínicos (nAChR)',
      'Mecanismo catalítico de la Acetilcolinesterasa (AChE)',
      'Inhibidores reversibles y pseudoirreversibles (Carbamatos)',
      'Organofosforados y fenómeno de envejecimiento enzimático',
      'Reactivadores oxímicos (Pralidoxima / 2-PAM)',
      'Fármacos para la enfermedad de Alzheimer (Donepezilo, Rivastigmina)'
    ],
    slideCount: 59,
    pdbTargetId: '2HA4',
    targetName: 'Acetilcolinesterasa en complejo con Acetilcolina (AChE · ACh)',
    status: 'Publicado',
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 01: Diapositivas Oficiales Sistema Colinérgico.pdf',
    notesPdfUrl: 'https://drive.google.com/file/d/1h9jKvHzDiwjI0QWaHlqWjmgt1ImTNP2H/view?usp=drive_link',
    notesPdfName: 'Tema 01: Apuntes Magistrales de Fármacos Colinérgicos.pdf',
    geminiNotebookUrl: 'https://notebook.google.com/notebook/bb462eb7-e40b-42be-9356-f785b120b782',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/7wNxoaxVPBMS5HvdSByor2?si=I3iZ3wb2STmRUHVWvlAUKw',
    videoPodcastUrl: 'https://open.spotify.com/episode/7wNxoaxVPBMS5HvdSByor2?si=I3iZ3wb2STmRUHVWvlAUKw',
    audioPodcastUrl: 'audio/podcast_colinergicos.mp3',
    audioPodcastName: 'Podcast de Audio 01: Acetilcolina y Fármacos Colinérgicos (Audio MP3 · 6 min)',
    drugs: [
      {
        name: 'Acetilcolina',
        smiles: 'CC(=O)OCC[N+](C)(C)C',
        formula: 'C7H16NO2+',
        mw: 146.21,
        logP: 0.26,
        hbd: 0,
        hba: 2,
        tpsa: 26.3,
        rotBonds: 3,
        role: 'Neurotransmisor colinérgico endógeno (agonista nAChR y mAChR); catión cuaternario permanente',
        pdbId: '2HA4'
      },
      {
        name: 'Ácido L-glutámico',
        smiles: 'N[C@@H](CCC(=O)O)C(=O)O',
        formula: 'C5H9NO4',
        mw: 147.13,
        logP: -0.74,
        hbd: 3,
        hba: 3,
        tpsa: 100.62,
        rotBonds: 4,
        role: 'Principal neurotransmisor excitador del SNC (NMDA/AMPA/kainato y mGluR)'
      },
      {
        name: 'Ácido L-aspártico',
        smiles: 'N[C@@H](CC(=O)O)C(=O)O',
        formula: 'C4H7NO4',
        mw: 133.10,
        logP: -1.13,
        hbd: 3,
        hba: 3,
        tpsa: 100.62,
        rotBonds: 3,
        role: 'Aminoácido excitador del SNC; agonista de receptores NMDA'
      },
      {
        name: 'GABA (Ácido γ-aminobutírico)',
        smiles: 'NCCCC(=O)O',
        formula: 'C4H9NO2',
        mw: 103.12,
        logP: -0.19,
        hbd: 2,
        hba: 2,
        tpsa: 63.32,
        rotBonds: 3,
        role: 'Principal neurotransmisor inhibidor del SNC (receptores GABAA y GABAB)'
      },
      {
        name: 'Glicina',
        smiles: 'NCC(=O)O',
        formula: 'C2H5NO2',
        mw: 75.07,
        logP: -0.97,
        hbd: 2,
        hba: 2,
        tpsa: 63.32,
        rotBonds: 1,
        role: 'Neurotransmisor inhibidor medular y coagonista obligado del receptor NMDA'
      },
      {
        name: 'Taurina',
        smiles: 'NCCS(=O)(=O)O',
        formula: 'C2H7NO3S',
        mw: 125.15,
        logP: -1.17,
        hbd: 2,
        hba: 3,
        tpsa: 80.39,
        rotBonds: 2,
        role: 'Ácido 2-aminoetanosulfónico; neuromodulador inhibidor y osmolito celular'
      },
      {
        name: 'Noradrenalina',
        smiles: 'NC[C@H](O)c1ccc(O)c(O)c1',
        formula: 'C8H11NO3',
        mw: 169.18,
        logP: 0.09,
        hbd: 4,
        hba: 4,
        tpsa: 86.71,
        rotBonds: 2,
        role: '(R)-(-)-noradrenalina; catecolamina endógena activa sobre adrenoceptores α y β1'
      },
      {
        name: 'Dopamina',
        smiles: 'NCCc1ccc(O)c(O)c1',
        formula: 'C8H11NO2',
        mw: 153.18,
        logP: 0.60,
        hbd: 3,
        hba: 3,
        tpsa: 66.48,
        rotBonds: 2,
        role: 'Catecolamina neurotransmisora; agonista de receptores dopaminérgicos D1-D5'
      },
      {
        name: 'Serotonina (5-HT)',
        smiles: 'NCCc1c[nH]c2ccc(O)cc12',
        formula: 'C10H12N2O',
        mw: 176.22,
        logP: 1.37,
        hbd: 3,
        hba: 2,
        tpsa: 62.04,
        rotBonds: 2,
        role: '5-hidroxitriptamina; indolamina agonista de receptores 5-HT1 a 5-HT7'
      },
      {
        name: '(R)-Metacolina',
        smiles: 'C[C@H](C[N+](C)(C)C)OC(C)=O',
        formula: 'C8H18NO2+',
        mw: 160.24,
        logP: 0.64,
        hbd: 0,
        hba: 2,
        tpsa: 26.3,
        rotBonds: 3,
        role: 'Distómero colinérgico: potencia muscarínica ~200 veces inferior al eutómero (S)'
      },
      {
        name: '(S)-Metacolina',
        smiles: 'C[C@@H](C[N+](C)(C)C)OC(C)=O',
        formula: 'C8H18NO2+',
        mw: 160.24,
        logP: 0.64,
        hbd: 0,
        hba: 2,
        tpsa: 26.3,
        rotBonds: 3,
        role: 'Eutómero muscarínico: β-metilo confiere selectividad y resistencia frente a AChE'
      },
      {
        name: 'Muscarina',
        smiles: 'C[C@@H]1O[C@H](C[N+](C)(C)C)C[C@H]1O',
        formula: 'C9H20NO2+',
        mw: 174.26,
        logP: 0.23,
        hbd: 1,
        hba: 2,
        tpsa: 29.46,
        rotBonds: 2,
        role: 'L-(+)-muscarina (2S,4R,5S); agonista muscarínico natural prototípico cuaternario no éster'
      },
      {
        name: 'Carbacol',
        smiles: 'C[N+](C)(C)CCOC(N)=O',
        formula: 'C6H15N2O2+',
        mw: 147.20,
        logP: -0.21,
        hbd: 1,
        hba: 2,
        tpsa: 52.32,
        rotBonds: 3,
        role: 'Carbamato bioisóstero de acetilcolina resistente a hidrólisis; agonista mixto (M y N)'
      },
      {
        name: 'Betanecol',
        smiles: 'CC(C[N+](C)(C)C)OC(N)=O',
        formula: 'C7H17N2O2+',
        mw: 161.22,
        logP: 0.18,
        hbd: 1,
        hba: 2,
        tpsa: 52.32,
        rotBonds: 3,
        role: 'Carbamato con β-metilo: agonista muscarínico selectivo y estable por vía oral'
      },
      {
        name: 'Atropina',
        smiles: 'CN1[C@@H]2CC[C@H]1C[C@@H](OC(=O)C(CO)c1ccccc1)C2',
        formula: 'C17H23NO3',
        mw: 289.38,
        logP: 1.93,
        hbd: 1,
        hba: 4,
        tpsa: 49.77,
        rotBonds: 4,
        role: 'Alcaloide tropánico ((±)-hiosciamina); antagonista competitivo no selectivo M1-M5'
      },
      {
        name: 'Escopolamina',
        smiles: 'CN1[C@@H]2C[C@@H](OC(=O)[C@H](CO)c3ccccc3)C[C@H]1[C@@H]1O[C@@H]12',
        formula: 'C17H21NO4',
        mw: 303.36,
        logP: 0.92,
        hbd: 1,
        hba: 5,
        tpsa: 62.30,
        rotBonds: 4,
        role: '(-)-hioscina; 6,7-epóxido tropánico con penetración en SNC (cinetosis y preanestesia)'
      },
      {
        name: 'Metilescopolamina',
        smiles: 'C[N+]1(C)[C@@H]2C[C@@H](OC(=O)[C@H](CO)c3ccccc3)C[C@H]1[C@@H]1O[C@@H]12',
        formula: 'C18H24NO4+',
        mw: 318.39,
        logP: 1.06,
        hbd: 1,
        hba: 4,
        tpsa: 59.06,
        rotBonds: 4,
        role: 'N-metil amonio cuaternario; antimuscarínico confinado al territorio periférico'
      },
      {
        name: 'Genescopolamina',
        smiles: 'C[N+]1([O-])[C@@H]2C[C@@H](OC(=O)[C@H](CO)c3ccccc3)C[C@H]1[C@@H]1O[C@@H]12',
        formula: 'C17H21NO5',
        mw: 319.36,
        logP: 0.93,
        hbd: 1,
        hba: 5,
        tpsa: 82.12,
        rotBonds: 4,
        role: 'N-óxido de escopolamina; derivado polar hidrosoluble que se reduce in vivo a escopolamina'
      },
      {
        name: 'Butilescopolamina',
        smiles: 'CCCC[N+]1(C)[C@@H]2C[C@@H](OC(=O)[C@H](CO)c3ccccc3)C[C@H]1[C@@H]1O[C@@H]12',
        formula: 'C21H30NO4+',
        mw: 360.47,
        logP: 2.23,
        hbd: 1,
        hba: 4,
        tpsa: 59.06,
        rotBonds: 7,
        role: 'Butilbromuro de hioscina (Buscapina); antiespasmódico de músculo liso periférico'
      },
      {
        name: 'Metilatropina',
        smiles: 'C[N+]1(C)[C@@H]2CC[C@H]1C[C@@H](OC(=O)C(CO)c1ccccc1)C2',
        formula: 'C18H26NO3+',
        mw: 304.41,
        logP: 2.08,
        hbd: 1,
        hba: 3,
        tpsa: 46.53,
        rotBonds: 4,
        role: 'N-metilatropina cuaternaria; antimuscarínico estrictamente periférico y midriático'
      },
      {
        name: 'Genatropina',
        smiles: 'C[N+]1([O-])[C@@H]2CC[C@H]1C[C@@H](OC(=O)C(CO)c1ccccc1)C2',
        formula: 'C17H23NO4',
        mw: 305.37,
        logP: 1.94,
        hbd: 1,
        hba: 4,
        tpsa: 69.59,
        rotBonds: 4,
        role: 'N-óxido de atropina (aminóxido); forma polar con bio-reducción in vivo a amina terciaria'
      },
      {
        name: 'Ipratropio',
        smiles: 'CC(C)[N+]1(C)[C@@H]2CC[C@H]1C[C@@H](OC(=O)C(CO)c1ccccc1)C2',
        formula: 'C20H30NO3+',
        mw: 332.46,
        logP: 2.85,
        hbd: 1,
        hba: 3,
        tpsa: 46.53,
        rotBonds: 5,
        role: 'Bromuro de ipratropio (Atrovent); broncodilatador cuaternario por confinamiento local en EPOC'
      },
      {
        name: 'Fisostigmina',
        smiles: 'CNC(=O)Oc1ccc2c(c1)[C@]1(C)CCN(C)[C@@H]1N2C',
        formula: 'C15H21N3O2',
        mw: 275.35,
        logP: 1.77,
        hbd: 1,
        hba: 4,
        tpsa: 44.81,
        rotBonds: 1,
        role: '(-)-eserina; carbamato natural inhibidor pseudoirreversible de AChE con paso a SNC'
      },
      {
        name: 'Neostigmina',
        smiles: 'CN(C)C(=O)Oc1cccc([N+](C)(C)C)c1',
        formula: 'C12H19N2O2+',
        mw: 223.30,
        logP: 1.94,
        hbd: 0,
        hba: 2,
        tpsa: 29.54,
        rotBonds: 2,
        role: 'Carbamato sintético cuaternario periférico; inhibidor de AChE y agonista nicotínico'
      },
      {
        name: 'Pralidoxima (2-PAM)',
        smiles: 'C[n+]1ccccc1C=NO',
        formula: 'C7H9N2O+',
        mw: 137.16,
        logP: 0.32,
        hbd: 1,
        hba: 2,
        tpsa: 36.47,
        rotBonds: 1,
        role: 'Reactivador nucleofílico oxímico de AChE fosforilada por organofosforados'
      },
      {
        name: 'Atracurio',
        smiles: 'COc1ccc(CC2c3cc(OC)c(OC)cc3CC[N+]2(C)CCC(=O)OCCCCCOC(=O)CC[N+]2(C)CCc3cc(OC)c(OC)cc3C2Cc2ccc(OC)c(OC)c2)cc1OC',
        formula: 'C53H72N2O12+2',
        mw: 929.16,
        logP: 8.07,
        hbd: 0,
        hba: 12,
        tpsa: 126.44,
        rotBonds: 24,
        role: 'Bloqueante neuromuscular biscuaternario inactivado por degradación de Hofmann espontánea'
      },
      {
        name: 'Acetil coenzima A',
        smiles: 'CC(=O)SCCNC(=O)CCNC(=O)[C@H](O)C(C)(C)COP(=O)(O)OP(=O)(O)OC[C@H]1O[C@@H](n2cnc3c(N)ncnc32)[C@H](O)[C@@H]1OP(=O)(O)O',
        formula: 'C23H38N7O17P3S',
        mw: 809.58,
        logP: -1.32,
        hbd: 9,
        hba: 18,
        tpsa: 363.63,
        rotBonds: 19,
        role: 'Donante de acetilo en la biosíntesis presináptica de acetilcolina vía ChAT (tioéster activo de alta energía)'
      },
      {
        name: 'Adifenina',
        smiles: 'CCN(CC)CCOC(=O)C(c1ccccc1)c1ccccc1',
        formula: 'C20H25NO2',
        mw: 311.43,
        logP: 3.70,
        hbd: 0,
        hba: 3,
        tpsa: 29.54,
        rotBonds: 8,
        role: 'Aminoéster sintético; simplificación del tropano a dietilaminoetilo y éster de difenilacetato'
      },
      {
        name: 'Benactizina',
        smiles: 'CCN(CC)CCOC(=O)C(O)(c1ccccc1)c1ccccc1',
        formula: 'C20H25NO3',
        mw: 327.42,
        logP: 2.81,
        hbd: 1,
        hba: 4,
        tpsa: 49.77,
        rotBonds: 8,
        role: 'Éster del ácido bencílico (difenilglicolato); hidroxilo en alfa que incrementa la afinidad muscarínica y penetración en SNC'
      },
      {
        name: 'Propantelina',
        smiles: 'CC(C)[N+](C)(CCOC(=O)C1c2ccccc2Oc2ccccc21)C(C)C',
        formula: 'C23H30NO3+',
        mw: 368.50,
        logP: 4.73,
        hbd: 0,
        hba: 3,
        tpsa: 35.53,
        rotBonds: 6,
        role: 'Aminoéster cuaternario con puente tricíclico xanteno rígido; antiespasmódico periférico sin efectos centrales'
      },
      {
        name: 'Piperidolato',
        smiles: 'CCN1CCCC(C1)OC(=O)C(c1ccccc1)c1ccccc1',
        formula: 'C21H25NO2',
        mw: 323.44,
        logP: 3.85,
        hbd: 0,
        hba: 3,
        tpsa: 29.54,
        rotBonds: 5,
        role: 'Aminoéster con ciclo piperidínico (1-etilpiperidin-3-ilo); rigidez conformacional entre nitrógeno básico y éster'
      },
      {
        name: 'Ciclopentolato',
        smiles: 'CN(C)CCOC(=O)C(c1ccccc1)C1(O)CCCC1',
        formula: 'C17H25NO3',
        mw: 291.39,
        logP: 2.18,
        hbd: 1,
        hba: 4,
        tpsa: 49.77,
        rotBonds: 6,
        role: 'Patrón mandélico con ciclopentilo e hidroxilo terciario; midriático y ciclopléjico oftálmico de acción breve'
      },
      {
        name: 'Trihexifenidilo',
        smiles: 'OC(CCN1CCCCC1)(c1ccccc1)C1CCCCC1',
        formula: 'C20H31NO',
        mw: 301.47,
        logP: 4.33,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 5,
        role: 'Aminopropanol carbinólico sin función éster (resistente a esterasas); antiparkinsoniano anticolinérgico central'
      },
      {
        name: 'Isopropamida',
        smiles: 'CC(C)[N+](C)(CCC(C(N)=O)(c1ccccc1)c1ccccc1)C(C)C',
        formula: 'C23H33N2O+',
        mw: 353.53,
        logP: 4.11,
        hbd: 1,
        hba: 1,
        tpsa: 43.09,
        rotBonds: 8,
        role: 'Amidoamonio cuaternario (butanamida); catión periférico no hidrolizable por esterasas y acción antimuscarínica prolongada'
      },
      {
        name: 'Yoduro de isopropamida',
        smiles: 'CC(C)[N+](C)(CCC(C(N)=O)(c1ccccc1)c1ccccc1)C(C)C.[I-]',
        formula: 'C23H33IN2O',
        mw: 480.43,
        logP: 1.12,
        hbd: 1,
        hba: 1,
        tpsa: 43.09,
        rotBonds: 8,
        role: 'Forma farmacéutica en sal de yoduro comercial de la isopropamida'
      },
      {
        name: 'Benztropina',
        smiles: 'CN1[C@@H]2CC[C@H]1C[C@@H](OC(c1ccccc1)c1ccccc1)C2',
        formula: 'C21H25NO',
        mw: 307.44,
        logP: 4.42,
        hbd: 0,
        hba: 2,
        tpsa: 12.47,
        rotBonds: 4,
        role: 'Éter tropánico con benzhidrilo (híbrido atropina-difenhidramina); TPSA mínima (12.47), antiparkinsoniano central e inhibidor de DAT'
      },
      {
        name: 'Succinilcolina',
        smiles: 'C[N+](C)(C)CCOC(=O)CCC(=O)OCC[N+](C)(C)C',
        formula: 'C14H30N2O4+2',
        mw: 290.40,
        logP: 0.27,
        hbd: 0,
        hba: 4,
        tpsa: 52.60,
        rotBonds: 9,
        role: 'Suxametonio (dímero éster succínico de acetilcolina); bloqueante neuromuscular despolarizante de acción ultracorta (hidrólisis por BChE)'
      },
      {
        name: 'Pilocarpina',
        smiles: 'CC[C@@H]1C(=O)OC[C@@H]1Cc1cncn1C',
        formula: 'C11H16N2O2',
        mw: 208.26,
        logP: 1.16,
        hbd: 0,
        hba: 3,
        tpsa: 44.12,
        rotBonds: 3,
        role: 'Alcaloide de Pilocarpus jaborandi; agonista muscarínico no cuaternario con γ-butirolactona e imidazol (glaucoma y xerostomía)'
      },
      {
        name: 'Biperideno',
        smiles: 'OC(CCN1CCCCC1)(c1ccccc1)C1CC2C=CC1C2',
        formula: 'C21H29NO',
        mw: 311.47,
        logP: 3.96,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 5,
        role: 'Aminopropanol con norbornenilo rígido y piperidina; antiparkinsoniano central y corrector de extrapiramidalismos por neurolépticos'
      },
      {
        name: 'Prociclidina',
        smiles: 'OC(CCN1CCCC1)(c1ccccc1)C1CCCCC1',
        formula: 'C19H29NO',
        mw: 287.45,
        logP: 3.94,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 5,
        role: 'Aminopropanol con pirrolidina en vez de piperidina; antiparkinsoniano antimuscarínico con idéntica firma polar a trihexifenidilo'
      }
    ],
    attachments: [
      {
        id: 'att-t01-podcast-audio',
        title: 'Podcast de Audio 01: Transmisión y Fármacos Colinérgicos (Audio MP3 · 6 min)',
        type: 'audio',
        url: 'audio/podcast_colinergicos.mp3',
        size: '4.3 MB',
        date: '28/09/2026'
      },
      {
        id: 'att-t01-nachr-3d',
        title: 'Modelo 3D: "Nicotinic Acetylcholine Receptor" (British Pharmacological Society · CC BY 4.0)',
        type: 'model3d',
        url: 'models/nicotinic_acetylcholine_receptor.glb',
        size: '7.0 MB',
        date: '17/09/2026'
      },
      {
        id: 'att-t01-estructuras-xlsx',
        title: 'Base de Datos Oficial de Estructuras QFDOS (40 estructuras · Bloques 1-8)',
        type: 'data',
        url: 'estructuras/estructuras_qfdos.xlsx',
        size: '722 KB',
        date: '17/09/2026'
      },
      {
        id: 'att-t01-propiedades-csv',
        title: 'Tabla de Descriptores Fisicoquímicos y SAR QFDOS (CSV RDKit)',
        type: 'data',
        url: 'estructuras/propiedades_qfdos.csv',
        size: '42 KB',
        date: '17/09/2026'
      }
    ],
        testQuestions: MODELO_E_TEST_QUESTIONS,

flashcards: [
      {
        id: 'fc-01-01',
        topicId: 'tema-01',
        concept: 'Regla de los Cinco Átomos de Ing',
        front: '¿En qué consiste la Regla de Ing para agonistas colinérgicos y cómo se numeran los 5 átomos de la cadena de la acetilcolina?',
        back: 'En cuanto a la regla de Ing, para que un agonista muscarínico funcione bien la cadena unida al amonio cuaternario no debe pasar de **cinco átomos**, que es justo lo que mide la acetilcolina. Si la alargamos, la molécula ya no cabe en el bolsillo del receptor: pierde afinidad o acaba comportándose como antagonista.\n\nContamos los cinco átomos desde el N⁺:\n1. **Carbono α**, el –CH₂– unido al nitrógeno.\n2. **Carbono β**, el segundo –CH₂– del puente etilénico.\n3. **Oxígeno** del éster.\n4. **Carbono carbonílico**.\n5. **Metilo terminal**.\n\nSobre el efecto trietilo: si cambiamos los tres metilos por etilos, el catión se aleja del sitio aniónico, de r ≈ 3,2 Å a más de 7,5 Å. Entra agua en la cavidad, la constante dieléctrica sube de ~3 a ~80 y la atracción de Coulomb se desploma: la molécula queda inactiva.',
        smiles: 'CC(=O)OCC[N+](C)(C)C',
        imagePath: 'assets/tema-01/acetilcolina_regla_5_atomos.svg',
        difficulty: 'easy',
        category: 'SAR Agonistas'
      },
      {
        id: 'fc-01-02',
        topicId: 'tema-01',
        concept: 'Eudismia de la Metacolina ((S) vs (R))',
        front: '¿Por qué el enantiómero (S)-metacolina es más potente sobre receptores muscarínicos que el distómero (R)?',
        back: "En cuanto a la eudismia, hemos comprobado en clase que la (S)-metacolina coloca sus grupos en el espacio igual que la (+)-(2S,4R,5S)-muscarina en su conformación activa. Por eso encaja en los tres puntos de fijación del receptor muscarínico sin choques estéricos. La (R) no consigue ese ajuste y es bastante menos potente.",
        smiles: 'C[C@@H](C[N+](C)(C)C)OC(=O)C',
        difficulty: 'easy',
        category: 'Estereoquímica'
      },
      {
        id: 'fc-01-03',
        topicId: 'tema-01',
        concept: 'Sinergia Estérica y Electrónica en Betanecol',
        front: '¿Qué modificaciones estructurales convierten al Betanecol en un agonista muscarínico oral resistente a la acetilcolinesterasa?',
        back: 'En el betanecol juntamos dos protecciones distintas. La **electrónica** viene del carbamato (–O–CO–NH₂): la resonancia de la amida rebaja el carácter electrófilo del carbonilo y la AChE lo hidroliza mal. La **estérica** viene del metilo en el carbono β, que tapa el acceso de la Ser203 de la AChE. Con las dos a la vez tenemos un agonista muscarínico estable que podemos dar por vía oral.',
        smiles: 'CC(C[N+](C)(C)C)OC(=O)N',
        difficulty: 'medium',
        category: 'SAR Agonistas'
      },
      {
        id: 'fc-01-04',
        topicId: 'tema-01',
        concept: 'Aminoácidos Clave de la AChE y su Función Catalítica',
        front: '¿Cuáles son los 4 aminoácidos esenciales del centro activo de la Acetilcolinesterasa y qué papel molecular cumple cada uno?',
        back: 'Sobre el centro activo de la AChE, trabajamos con cuatro residuos. El **aspartato**, en el sitio aniónico, sujeta por atracción iónica el trimetilamonio de la acetilcolina. La **tirosina**, en el sitio esterásico, dona un enlace de hidrógeno al oxígeno del carbonilo, lo polariza y orienta el sustrato.\n\nLa **serina** es el nucleófilo: su OH ataca el éster y forma el intermedio covalente acetil-enzima. La **histidina** hace de catalizador ácido/base general y asiste a la serina tanto en la acetilación como en la desacetilación.',
        structures: [
          { name: 'Aspartato (Asp)', smiles: 'N[C@@H](CC(=O)O)C(=O)O', badge: 'Sitio Aniónico' },
          { name: 'Tirosina (Tyr)', smiles: 'N[C@@H](Cc1ccc(O)cc1)C(=O)O', badge: 'Sitio Esterásico (H-bond)' },
          { name: 'Serina (Ser)', smiles: 'N[C@@H](CO)C(=O)O', badge: 'Nucleófilo Catalítico' },
          { name: 'Histidina (His)', smiles: 'N[C@@H](Cc1c[nH]cn1)C(=O)O', badge: 'Ácido/Base General' }
        ],
        difficulty: 'hard',
        category: 'Catálisis Enzimática'
      },
      {
        id: 'fc-01-05',
        topicId: 'tema-01',
        concept: 'Mecanismo de Desfosforilación por Pralidoxima (2-PAM)',
        front: '¿Cuál es el fundamento químico de la reactivación de la AChE fosforilada mediante Pralidoxima?',
        back: 'En la reactivación con pralidoxima, el catión piridinio se ancla en el sitio aniónico, que está libre, y deja el grupo oxima (=N–OH) justo al lado del fósforo. El oximato ataca al fósforo de forma concertada, ayudado por el **efecto α**, desplaza a la Ser203 y nos devuelve la enzima activa.',
        smiles: 'C[N+]1=CC=CC=C1C=NO',
        imagePath: 'assets/tema-01/structure_image_70.png',
        difficulty: 'medium',
        category: 'Reactivadores'
      },
      {
        id: 'fc-01-06',
        topicId: 'tema-01',
        concept: 'Fenómeno de Envejecimiento (Aging) de la AChE',
        front: '¿Qué transformación química impide que un organofosforado sea revertido por oximas tras varias horas?',
        back: 'Sobre el envejecimiento, lo que ocurre con las horas es una **desalquilación hidrolítica** de una de las cadenas alcoxilo unidas al fósforo. Queda un oxígeno aniónico terminal (P–O⁻) y esa carga negativa repele a la oxima nucleófila. A partir de ahí ya no podemos reactivar la enzima; por eso la oxima hay que darla pronto.',
        smiles: 'CC(C)OP(=O)(C)F',
        difficulty: 'hard',
        category: 'Toxicología'
      },
      {
        id: 'fc-01-07',
        topicId: 'tema-01',
        concept: 'BHE: Fisostigmina vs Neostigmina',
        front: '¿Por qué la Fisostigmina cruza la BHE mientras que la Neostigmina carece de acción central?',
        back: 'Respecto a la barrera hematoencefálica, la clave está en el nitrógeno. La **fisostigmina** es una amina terciaria: a pH 7,4 convive la forma protonada con una fracción neutra y lipófila, y esa fracción **sí cruza la BHE**. Por eso la usamos para revertir intoxicaciones anticolinérgicas centrales.\n\nLa **neostigmina** lleva un trimetilamonio cuaternario (–N⁺(CH₃)₃) con carga permanente. No puede desprotonarse, es muy polar y **no cruza la BHE**: su acción se queda en la placa motora (miastenia gravis) y en las vísceras.',
        structures: [
          { name: 'Fisostigmina', smiles: 'CC12CCN(C1N(C3=C2C=C(C=C3)OC(=O)NC)C)C', badge: 'Amina 3ª · Cruza BHE' },
          { name: 'Neostigmina', smiles: 'CN(C)C(=O)OC1=CC=CC(=C1)[N+](C)(C)C', badge: 'Amonio 4º · NO Cruza BHE' }
        ],
        difficulty: 'easy',
        category: 'Farmacocinética'
      },
      {
        id: 'fc-01-08',
        topicId: 'tema-01',
        concept: 'Síntesis Industrial de Metacolina y Betanecol',
        front: "¿Cómo se diferencian las síntesis de metacolina y betanecol a partir del mismo precursor, el 1-cloro-2-propanol?",
        back: "En cuanto a la síntesis de metacolina y betanecol, hemos comprobado en clase que las dos parten del mismo 1-cloro-2-propanol. Lo que cambia es el reactivo que acila el hidroxilo: anhídrido acético para la metacolina, y fosgeno seguido de amoníaco para el betanecol, que lo convierte en carbamato.\n\nProponemos recordar que en las dos, al final, la trimetilamina desplaza el cloro y nos deja el amonio cuaternario. Es el orden que pedimos en el examen: primero el éster o el carbamato, y después la cuaternización.",
        category: 'Síntesis Orgánica'
      },
      {
        id: 'fc-01-09',
        topicId: 'tema-01',
        concept: 'Bioisostería del Enlace Éster en Antiparkinsonianos',
        front: '¿Cómo se evita la hidrólisis metabólica de los anticolinérgicos sintéticos en Trihexifenidilo y Biperideno?',
        back: 'Para que el trihexifenidilo y el biperideno no se hidrolicen, cambiamos el éster (–COO–) por un **alcohol terciario** (–C(OH)–) unido a anillos alicíclicos y a una piperidina. Las esterasas ya no tienen nada que cortar, y la molécula, lipófila, entra bien en el SNC: por eso son antiparkinsonianos centrales.',
        smiles: 'C1CCC(CC1)C(CCN2CCCCC2)(C3=CC=CC=C3)O',
        difficulty: 'medium',
        category: 'Bioisostería'
      },
      {
        id: 'fc-01-10',
        topicId: 'tema-01',
        concept: 'Tubocurarina y Distancia Nicotínica',
        front: '¿Qué características estructurales definen a la Tubocurarina como bloqueante neuromuscular competitivo prototipo?',
        back: 'La tubocurarina es un alcaloide natural con **dos centros catiónicos** separados por una distancia rígida de **1,4 nm (14 Å)**. Esa separación coincide con la que hay entre los sitios de unión de las dos subunidades α del receptor nicotínico muscular, así que los ocupa a la vez y bloquea la placa motora de forma competitiva.',
        smiles: 'CN1CCC2=CC(=C3C=C2C1CC4=CC=C(C=C4)OC5=C6C(CC7=CC(=C(C=C7)O)O3)[N+](CCC6=CC(=C5O)OC)(C)C)OC',
        imagePath: 'assets/tema-01/image_47.png',
        difficulty: 'hard',
        category: 'Antagonistas Nicotínicos'
      },
      {
        id: 'fc-01-11',
        topicId: 'tema-01',
        concept: "Neostigmina y Piridostigmina frente a Fisostigmina",
        front: "¿Por qué la neostigmina y la piridostigmina sustituyen a la fisostigmina en el tratamiento de la miastenia gravis?",
        back: "En cuanto a la fisostigmina, es un alcaloide natural con centros quirales (3aS, 8aR) que se oxida con facilidad a rubreserina, y su amina terciaria deja pasar una fracción neutra a través de la BHE, así que tiene toxicidad central.\n\nRespecto a la **neostigmina**, es una molécula más sencilla y aquiral, con un **amonio cuaternario** permanente. La **piridostigmina** lleva un **catión piridinio**, también permanente. Las dos están 100 % ionizadas a pH 7,4, no cruzan la BHE y su acción queda en la placa motora.\n\nEl dimetilcarbamato resiste además mejor la hidrólisis que el monometilcarbamato de la fisostigmina, así que la inhibición dura más.",
        smiles: "CN(C)C(=O)Oc1cccc(c1)[N+](C)(C)C",
        difficulty: 'medium',
        category: "Farmacocinética"
      },
      {
        id: 'fc-01-12',
        topicId: 'tema-01',
        concept: "Síntesis del Bromuro de Neostigmina",
        front: "¿Cómo se obtiene el bromuro de neostigmina a partir del 3-dimetilaminofenol?",
        back: "Respecto a la síntesis de la neostigmina, hemos visto en clase que partimos del **3-dimetilaminofenol** y lo acilamos con **cloruro de dimetilcarbamoilo** (Me₂N–COCl) en medio básico, en piridina o tolueno. Así formamos el **dimetilcarbamato** de fenilo.\n\nEl nitrógeno del carbamato tiene su par electrónico deslocalizado sobre el carbonilo, de modo que no reacciona con el metilo. Después tratamos con **bromuro de metilo** en acetona o acetato de etilo a temperatura ambiente: se cuaterniza solo la amina del anillo y obtenemos el bromuro de neostigmina.\n\nEs el orden que pedimos en el examen: primero el carbamato y después la cuaternización.",
        smiles: "CN(C)C(=O)Oc1cccc(c1)[N+](C)(C)C",
        difficulty: 'hard',
        category: "Síntesis Orgánica",
        ampliacion: true
      },
      {
        id: 'fc-01-13',
        topicId: 'tema-01',
        concept: "Gangliopléjicos Bis-amonio y Acción Ganglionar",
        front: "¿Por qué un bis-amonio como el hexametonio bloquea los ganglios autonómicos cuando la acetilcolina no sirve como fármaco?",
        back: "En cuanto a los gangliopléjicos, la acetilcolina no vale como fármaco exógeno: la AChE la hidroliza en menos de un milisegundo y además activa todos los receptores colinérgicos a la vez, sin selectividad.\n\nEl **hexametonio** tiene dos amonios cuaternarios separados por una cadena de **seis metilenos**. Esa distancia ocupa los sitios nicotínicos ganglionares sin ser sustrato de la colinesterasa, así que bloquea la transmisión en el ganglio.\n\nComo los amonios se absorben mal por vía oral, la distancia entre las dos cargas es el parámetro que ajustamos para la actividad.",
        smiles: "C[N+](C)(C)CCCCCC[N+](C)(C)C",
        difficulty: 'medium',
        category: "Antagonistas Nicotínicos",
        ampliacion: true
      },
      {
        id: 'fc-01-14',
        topicId: 'tema-01',
        concept: "Atracurio: Fármaco Blando y Eliminación de Hofmann",
        front: "¿Por qué la duración del atracurio no depende del hígado ni de la colinesterasa plasmática?",
        back: "En cuanto a la duración del atracurio, hemos comprobado en clase que es un bisbenzilisoquinolínico con dos amonios cuaternarios y dos ésteres. A pH 7,4 y 37 °C sufre una eliminación de Hofmann: el hidrógeno en β del amonio se pierde y se rompe la unión C–N, con formación de acrilato y laudanosina.\n\nComo el proceso depende del pH y de la temperatura, la duración no cambia con la función hepática ni renal. Por eso lo llamamos fármaco blando: lo destruye el medio y no una enzima concreta.",
        difficulty: 'hard',
        category: "Antagonistas Nicotínicos"
      },
      {
        id: 'fc-01-15',
        topicId: 'tema-01',
        concept: "Atropina: el Tropano y la Homatropina",
        front: "¿Qué estructura convierte a la atropina en antagonista muscarínico y qué cambia en la homatropina para acortar su acción?",
        back: "En cuanto a la atropina, hemos comprobado en clase que la afinidad muscarínica depende del éster del ácido trópico con la tropina. El tropano aporta un nitrógeno básico que se protona y ocupa el sitio catiónico del receptor, mientras que la parte aromática bloquea el lugar del grupo éster de la acetilcolina. Son dos piezas que hay que retener juntas.\n\nRespecto a la homatropina, mantiene el tropano y cambia el ácido trópico por el ácido mandélico. La acción es más corta, y por eso la usamos en oftalmología para dilatar la pupila.",
        smiles: "CN1C2CCC1CC(C2)OC(=O)C(CO)c1ccccc1",
        difficulty: 'medium',
        category: "Antagonistas Muscarínicos"
      },
      {
        id: 'fc-01-16',
        topicId: 'tema-01',
        concept: "Teoría de Beckett y la Ineficacia de la Acetilcolina",
        front: "¿Por qué la acetilcolina no se usa como fármaco y qué modelo explica cómo se une el sustrato al receptor?",
        back: "En cuanto a la acetilcolina, hemos visto en clase que la AChE la hidroliza en menos de un milisegundo y que activa todos los receptores colinérgicos a la vez. Como fármaco no tiene selectividad ni duración.\n\nPara explicar cómo se une el sustrato, Beckett propuso el modelo de los tres puntos: un punto aniónico para el amonio, un punto para el oxígeno del éster y un tercer punto para el grupo alquilo. Los análogos de la colina nos permiten comprobarlo con la regla de Ing y la eudismia.",
        difficulty: 'medium',
        category: "Mecanismo",
        ampliacion: true
      },
      {
        id: 'fc-01-17',
        topicId: 'tema-01',
        concept: "Donepezilo: Inhibición No Covalente de la AChE",
        front: "¿Por qué el donepezilo no carbamoila la serina de la AChE y cómo inhibe la enzima?",
        back: "Respecto al donepezilo, hemos comprobado en clase que es una amina terciaria con regiones aromáticas lipófilas, así que alcanza el SNC. No transfiere ningún grupo a la serina, como sí hacen los carbamatos: ocupa la garganta del centro activo con interacciones iónicas, hidrófobas y aromáticas, y bloquea el acceso de la acetilcolina.\n\nLa tacrina, su antecedente, tenía un núcleo acridínico plano que daba toxicidad hepática. Proponemos el donepezilo porque evita ese núcleo y su perfil de seguridad es mejor.",
        smiles: "COc1cc2c(cc1OC)C(=O)C(CC1CCN(Cc3ccccc3)CC1)C2",
        difficulty: 'medium',
        category: "Inhibidores AChE"
      },
      {
        id: 'fc-01-18',
        topicId: 'tema-01',
        concept: "Pilocarpina: Agonista Natural y su Farmacóforo",
        front: "¿Qué tienen en común la acetilcolina y la pilocarpina pese a tener esqueletos distintos?",
        back: "En cuanto a la pilocarpina, hemos comprobado en clase que es un agonista muscarínico natural con un esqueleto distinto al de la acetilcolina: un imidazol protonable, una lactona y dos centros estereogénicos. Aun así reproduce la misma separación tridimensional entre el centro catiónico y los grupos polares.\n\nSu farmacóforo repite el tipo de interacciones: iónica con el sitio aniónico, enlace de hidrógeno con el oxígeno del anillo y dipolar con el carbonilo.",
        smiles: "CC[C@@H]1C(=O)OC[C@@H]1Cc1cncn1C",
        difficulty: 'medium',
        category: "Agonistas Muscarínicos"
      }
    ]
  },
  {
    id: 'tema-02',
    number: 'Tema 02',
    title: 'Sistema Adrenérgico',
    subtitle: 'Catecolaminas, Agonistas β2 Selectivos y Antagonistas β-bloqueantes',
    description: 'Biosíntesis y degradación de catecolaminas (MAO, COMT). Diferenciación estructural entre receptores alfa (α1, α2) y beta (β1, β2, β3). SAR de feniletanolaminas y ariloxipropanolaminas. Diseño de agonistas β2 de acción corta (SABA) y prolongada (LABA/ultra-LABA) para asma/EPOC, y desarrollo de β-bloqueantes cardio-selectivos (metoprolol, atenolol, bisoprolol).',
    keyConcepts: [
      'SAR de catecolaminas y sustitución en el nitrógeno amino',
      'Protección metabólica frente a COMT (sustitución saligenina/resorcinol)',
      'Agonistas selectivos β2: Salbutamol, Salmeterol, Formoterol, Indacaterol',
      'Evolución de β-bloqueantes: Dicloroisoprenalina a Propranolol',
      'Ariloxipropanolaminas y cardio-selectividad β1 (Atenolol, Bisoprolol)',
      'Efectos vasculares adicionales (Carvedilol, Nebivolol)'
    ],
    slideCount: 64,
    pdbTargetId: '2RH1',
    targetName: 'Receptor β2-Adrenérgico Humano unido a Timolol',
    status: 'Publicado',
    // Estructuras oficiales publicadas; test oficial (3 modelos calibrados) y 16 flashcards disponibles
    testDisponible: true,
    flashcardsDisponibles: true,
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 02: Diapositivas Oficiales Sistema Adrenérgico.pdf',
    notesPdfUrl: '',
    notesPdfName: 'Tema 02: Apuntes de Agonistas β2 y β-bloqueantes.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/4EcClAu7PKvIWraUM7Ohez?si=3f_LGqt5ReenndfcslT3KA',
    videoPodcastUrl: 'https://open.spotify.com/episode/4EcClAu7PKvIWraUM7Ohez?si=3f_LGqt5ReenndfcslT3KA',
    audioPodcastUrl: 'audio/podcast_adrenergicos.mp3',
    audioPodcastName: 'Podcast de Audio 02: Noradrenalina y Sistema Adrenérgico (6,5 min)',
    drugs: [
      {
        name: 'L-Tirosina',
        smiles: 'N[C@@H](Cc1ccc(O)cc1)C(=O)O',
        formula: 'C9H11NO3',
        mw: 181.19,
        logP: 0.35,
        hbd: 3,
        hba: 3,
        tpsa: 83.55,
        rotBonds: 3,
        role: 'Aminoácido precursor inicial de la biosíntesis de catecolaminas'
      },
      {
        name: 'L-DOPA (Levodopa)',
        smiles: 'N[C@@H](Cc1ccc(O)c(O)c1)C(=O)O',
        formula: 'C9H11NO4',
        mw: 197.19,
        logP: 0.05,
        hbd: 4,
        hba: 4,
        tpsa: 103.78,
        rotBonds: 3,
        role: 'Precursor de las catecolaminas; sustrato de LAT1, cruza la BHE (tratamiento del Parkinson)',
        pdbId: '8J8L'
      },
      {
        name: 'Dopamina',
        smiles: 'NCCc1ccc(O)c(O)c1',
        formula: 'C8H11NO2',
        mw: 153.18,
        logP: 0.6,
        hbd: 3,
        hba: 3,
        tpsa: 66.48,
        rotBonds: 2,
        role: 'Neurotransmisor central y periférico, precursor biosintético directo de la noradrenalina mediante la dopamina beta-hidroxilasa (DbH)'
      },
      {
        name: 'Noradrenalina (Norepinefrina)',
        smiles: 'NC[C@H](O)c1ccc(O)c(O)c1',
        formula: 'C8H11NO3',
        mw: 169.18,
        logP: 0.09,
        hbd: 4,
        hba: 4,
        tpsa: 86.71,
        rotBonds: 2,
        role: 'Neurotransmisor principal de las terminaciones postganglionares del sistema simpático y prototipo funcional del Tema 2'
      },
      {
        name: 'Adrenalina (Epinefrina)',
        smiles: 'CNC[C@H](O)c1ccc(O)c(O)c1',
        formula: 'C9H13NO3',
        mw: 183.21,
        logP: 0.35,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 3,
        role: 'Hormona de la médula adrenal producida por N-metilación de la noradrenalina mediante la feniletanolamina N-metiltransferasa (PNMT)'
      },
      {
        name: 'α-Metiltirosina (Metirosina)',
        smiles: 'C[C@](N)(Cc1ccc(O)cc1)C(=O)O',
        formula: 'C10H13NO3',
        mw: 195.22,
        logP: 0.74,
        hbd: 3,
        hba: 3,
        tpsa: 83.55,
        rotBonds: 3,
        role: 'Inhibidor competitivo de la tirosina hidroxilasa'
      },
      {
        name: 'α-Metildopa',
        smiles: 'C[C@](N)(Cc1ccc(O)c(O)c1)C(=O)O',
        formula: 'C10H13NO4',
        mw: 211.22,
        logP: 0.44,
        hbd: 4,
        hba: 4,
        tpsa: 103.78,
        rotBonds: 3,
        role: 'Pro-fármaco antihipertensivo de elección en la hipertensión del embarazo'
      },
      {
        name: 'α-Metildopamina',
        smiles: 'CC(N)Cc1ccc(O)c(O)c1',
        formula: 'C9H13NO2',
        mw: 167.21,
        logP: 0.99,
        hbd: 3,
        hba: 3,
        tpsa: 66.48,
        rotBonds: 2,
        role: 'Metabolito de la α-metildopa formado por la L-DOPA descarboxilasa'
      },
      {
        name: 'α-Metilnoradrenalina (Corbasil)',
        smiles: 'C[C@H](N)[C@H](O)c1ccc(O)c(O)c1',
        formula: 'C9H13NO3',
        mw: 183.21,
        logP: 0.48,
        hbd: 4,
        hba: 4,
        tpsa: 86.71,
        rotBonds: 2,
        role: 'Falso neurotransmisor: sustituye a la NA en las vesículas (metabolito activo de la α-metildopa)'
      },
      {
        name: 'Carbidopa',
        smiles: 'C[C@](NN)(Cc1ccc(O)c(O)c1)C(=O)O',
        formula: 'C10H14N2O4',
        mw: 226.23,
        logP: -0.05,
        hbd: 5,
        hba: 5,
        tpsa: 115.81,
        rotBonds: 4,
        role: 'Inhibidor periférico de la L-DOPA descarboxilasa (AADC, aminoácido aromático descarboxilasa)'
      },
      {
        name: 'Disulfiramo',
        smiles: 'CCN(CC)C(=S)SSC(=S)N(CC)CC',
        formula: 'C10H20N2S4',
        mw: 296.55,
        logP: 3.62,
        hbd: 0,
        hba: 4,
        tpsa: 6.48,
        rotBonds: 4,
        role: 'Inhibidor de la dopamina β-hidroxilasa por quelación de su cobre catalítico'
      },
      {
        name: 'Reserpina',
        smiles: 'COC(=O)[C@H]1[C@H]2C[C@@H]3c4[nH]c5cc(OC)ccc5c4CCN3C[C@H]2C[C@@H](OC(=O)c2cc(OC)c(OC)c(OC)c2)[C@@H]1OC',
        formula: 'C33H40N2O9',
        mw: 608.69,
        logP: 4.17,
        hbd: 1,
        hba: 10,
        tpsa: 117.78,
        rotBonds: 8,
        role: 'Alcaloide de Rauwolfia: bloquea VMAT-2 y vacía las vesículas de noradrenalina'
      },
      {
        name: 'Mediodespidina (Deserpidina)',
        smiles: 'COC(=O)[C@H]1[C@H]2C[C@@H]3c4[nH]c5ccccc5c4CCN3C[C@H]2C[C@@H](OC(=O)c2cc(OC)c(OC)c(OC)c2)[C@@H]1OC',
        formula: 'C32H38N2O8',
        mw: 578.66,
        logP: 4.16,
        hbd: 1,
        hba: 9,
        tpsa: 108.55,
        rotBonds: 7,
        role: '11-Desmetoxirreserpina: hipotensora como la reserpina, con menor depresión central'
      },
      {
        name: 'Rescinamina',
        smiles: 'COC(=O)[C@H]1[C@H]2C[C@@H]3c4[nH]c5cc(OC)ccc5c4CCN3C[C@H]2C[C@@H](OC(=O)/C=C/c2cc(OC)c(OC)c(OC)c2)[C@@H]1OC',
        formula: 'C35H42N2O9',
        mw: 634.73,
        logP: 4.57,
        hbd: 1,
        hba: 10,
        tpsa: 117.78,
        rotBonds: 9,
        role: 'Alcaloide de Rauwolfia con éster 3,4,5-trimetoxicinámico: ejemplo de vinilogía natural'
      },
      {
        name: 'Guanidina',
        smiles: 'NC(N)=N',
        formula: 'CH5N3',
        mw: 59.07,
        logP: -1.16,
        hbd: 3,
        hba: 1,
        tpsa: 75.89,
        rotBonds: 0,
        role: 'Base muy fuerte (pKa 13,6): el catión guanidinio se estabiliza por resonancia'
      },
      {
        name: 'Guanetidina',
        smiles: 'N=C(N)NCCN1CCCCCCC1',
        formula: 'C10H22N4',
        mw: 198.31,
        logP: 0.74,
        hbd: 3,
        hba: 2,
        tpsa: 65.14,
        rotBonds: 3,
        role: 'Bloqueante neuronal presináptico que vacía las reservas de noradrenalina'
      },
      {
        name: 'Cloruro de S-metilisotiuronio',
        smiles: 'CSC(N)=[NH2+].[Cl-]',
        formula: 'C2H7ClN2S',
        mw: 126.61,
        logP: -4.57,
        hbd: 2,
        hba: 1,
        tpsa: 51.61,
        rotBonds: 0,
        role: 'Reactivo de guanidinación en la síntesis de la guanetidina'
      },
      {
        name: '3,4-Dihidroxifenilglicolaldehído (DOPEGAL)',
        smiles: 'O=CC(O)c1ccc(O)c(O)c1',
        formula: 'C8H8O4',
        mw: 168.15,
        logP: 0.33,
        hbd: 3,
        hba: 4,
        tpsa: 77.76,
        rotBonds: 2,
        role: 'Metabolito aldehídico intermediario de la inactivación de la noradrenalina por la monoaminooxidasa (MAO)'
      },
      {
        name: '(-)-Efedrina',
        smiles: 'CN[C@@H](C)[C@H](O)c1ccccc1',
        formula: 'C10H15NO',
        mw: 165.24,
        logP: 1.33,
        hbd: 2,
        hba: 2,
        tpsa: 32.26,
        rotBonds: 3,
        role: 'Alcaloide de Ephedra y prototipo de agonista adrenérgico de acción mixta (activa receptores alfa y beta directamente y estimula la liberación de noradrenalina)'
      },
      {
        name: '(+)-Pseudoefedrina',
        smiles: 'CN[C@@H](C)[C@@H](O)c1ccccc1',
        formula: 'C10H15NO',
        mw: 165.24,
        logP: 1.33,
        hbd: 2,
        hba: 2,
        tpsa: 32.26,
        rotBonds: 3,
        role: 'Diastereoisómero (1S,2S)-(+)-treo de la efedrina'
      },
      {
        name: 'Fenilpropanolamina (Norefedrina)',
        smiles: 'CC(N)C(O)c1ccccc1',
        formula: 'C9H13NO',
        mw: 151.21,
        logP: 1.07,
        hbd: 2,
        hba: 2,
        tpsa: 46.25,
        rotBonds: 2,
        role: 'Análogo desmetilado en el nitrógeno de la efedrina (propadrina)'
      },
      {
        name: 'Anfetamina',
        smiles: 'CC(N)Cc1ccccc1',
        formula: 'C9H13N',
        mw: 135.21,
        logP: 1.58,
        hbd: 1,
        hba: 1,
        tpsa: 26.02,
        rotBonds: 2,
        role: 'Prototipo de estimulante adrenérgico indirecto puro'
      },
      {
        name: 'Dextroanfetamina',
        smiles: 'C[C@H](N)Cc1ccccc1',
        formula: 'C9H13N',
        mw: 135.21,
        logP: 1.58,
        hbd: 1,
        hba: 1,
        tpsa: 26.02,
        rotBonds: 2,
        role: 'Eutómero (S)-(+) de la anfetamina'
      },
      {
        name: 'Metanfetamina',
        smiles: 'CN[C@@H](C)Cc1ccccc1',
        formula: 'C10H15N',
        mw: 149.24,
        logP: 1.84,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 3,
        role: 'Derivado N-metilado de la dextroanfetamina'
      },
      {
        name: 'Fentermina',
        smiles: 'CC(C)(N)Cc1ccccc1',
        formula: 'C10H15N',
        mw: 149.24,
        logP: 1.97,
        hbd: 1,
        hba: 1,
        tpsa: 26.02,
        rotBonds: 2,
        role: 'alfa,alfa-dimetilfeniletilamina'
      },
      {
        name: 'Mefentermina',
        smiles: 'CNC(C)(C)Cc1ccccc1',
        formula: 'C11H17N',
        mw: 163.26,
        logP: 2.23,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 3,
        role: 'Derivado N-metilado de la fentermina'
      },
      {
        name: 'Hidroxianfetamina (Paredrina)',
        smiles: 'CC(N)Cc1ccc(O)cc1',
        formula: 'C9H13NO',
        mw: 151.21,
        logP: 1.28,
        hbd: 2,
        hba: 2,
        tpsa: 46.25,
        rotBonds: 2,
        role: '4-hidroxianfetamina'
      },
      {
        name: 'Isoprenalina (Isoproterenol)',
        smiles: 'CC(C)NCC(O)c1ccc(O)c(O)c1',
        formula: 'C11H17NO3',
        mw: 211.26,
        logP: 1.13,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 4,
        role: 'Prototipo clásico de agonista beta-adrenérgico directo no selectivo (beta1 = beta2)'
      },
      {
        name: 'Isoetarina',
        smiles: 'CCC(NC(C)C)C(O)c1ccc(O)c(O)c1',
        formula: 'C13H21NO3',
        mw: 239.31,
        logP: 1.91,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 5,
        role: 'Primer agonista adrenérgico con selectividad funcional beta2 > beta1 empleado en clínica'
      },
      {
        name: 'Salbutamol (Albuterol)',
        smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CO)c1',
        formula: 'C13H21NO3',
        mw: 239.31,
        logP: 1.31,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 4,
        role: 'Hito farmacológico en el asma (Ventolin, 1969)',
        pdbId: '2RH1'
      },
      {
        name: '(R)-Salbutamol (Levosalbutamol)',
        smiles: 'CC(C)(C)NC[C@H](O)c1ccc(O)c(CO)c1',
        formula: 'C13H21NO3',
        mw: 239.31,
        logP: 1.31,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 4,
        role: 'Eutómero (R)-(-) activo del salbutamol'
      },
      {
        name: 'Normetanefrina',
        smiles: 'COc1cc(C(O)CN)ccc1O',
        formula: 'C9H13NO3',
        mw: 183.21,
        logP: 0.39,
        hbd: 3,
        hba: 4,
        tpsa: 75.71,
        rotBonds: 3,
        role: 'Metabolito inactivo generado por O-metilación del hidroxilo fenólico en C3 de la noradrenalina catalizada por la catecol-O-metiltransferasa (COMT)'
      },
      {
        name: 'Salbutamol: análogo hidroxietílico',
        smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CCO)c1',
        formula: 'C14H23NO3',
        mw: 253.34,
        logP: 1.35,
        hbd: 4,
        hba: 4,
        tpsa: 72.72,
        rotBonds: 5,
        role: 'Compuesto clave en el estudio de REA del receptor beta2: demostró que la inserción de un espaciador de dos carbonos (-CH2CH2OH) sigue permitiendo el enlace de hidrógeno con el…'
      },
      {
        name: 'Fenilefrina',
        smiles: 'CNC[C@H](O)c1cccc(O)c1',
        formula: 'C9H13NO2',
        mw: 167.21,
        logP: 0.65,
        hbd: 3,
        hba: 3,
        tpsa: 52.49,
        rotBonds: 3,
        role: 'Agonista alfa1-adrenérgico selectivo directo'
      },
      {
        name: 'Nafazolina',
        smiles: 'c1ccc2c(CC3=NCCN3)cccc2c1',
        formula: 'C14H14N2',
        mw: 210.28,
        logP: 2.38,
        hbd: 1,
        hba: 2,
        tpsa: 24.39,
        rotBonds: 2,
        role: 'Agonista alfa-adrenérgico directo derivado de la 2-imidazolina (2-(1-naftilmetil)-4,5-dihidro-1H-imidazol)'
      },
      {
        name: 'Dicloroisoproterenol (DCI)',
        smiles: 'CC(C)NCC(O)c1ccc(Cl)c(Cl)c1',
        formula: 'C11H15Cl2NO',
        mw: 248.15,
        logP: 3.02,
        hbd: 2,
        hba: 2,
        tpsa: 32.26,
        rotBonds: 4,
        role: 'Primer bloqueante beta de la historia (Powell y Slater, 1958)'
      },
      {
        name: 'Pronetalol',
        smiles: 'CC(C)NCC(O)c1ccc2ccccc2c1',
        formula: 'C15H19NO',
        mw: 229.32,
        logP: 2.87,
        hbd: 2,
        hba: 2,
        tpsa: 32.26,
        rotBonds: 4,
        role: 'Diseñado por James Black en 1962 (Alderlin) reemplazando el anillo diclorofenilo por un núcleo de 2-naftilo'
      },
      {
        name: '(S)-Propranolol',
        smiles: 'CC(C)NC[C@H](O)COc1cccc2ccccc12',
        formula: 'C16H21NO2',
        mw: 259.35,
        logP: 2.58,
        hbd: 2,
        hba: 3,
        tpsa: 41.49,
        rotBonds: 6,
        role: 'Hito cumbre de Black (1964'
      },
      {
        name: '(R)-Propranolol',
        smiles: 'CC(C)NC[C@@H](O)COc1cccc2ccccc12',
        formula: 'C16H21NO2',
        mw: 259.35,
        logP: 2.58,
        hbd: 2,
        hba: 3,
        tpsa: 41.49,
        rotBonds: 6,
        role: 'Distómero del propranolol'
      },
      {
        name: 'Practolol',
        smiles: 'CC(=O)Nc1ccc(OCC(O)CNC(C)C)cc1',
        formula: 'C14H22N2O3',
        mw: 266.34,
        logP: 1.38,
        hbd: 3,
        hba: 4,
        tpsa: 70.59,
        rotBonds: 7,
        role: 'Primer bloqueante beta1-cardioselectivo introducido en clínica (Eraldin)'
      },
      {
        name: 'Piperoxano',
        smiles: 'C1CCN(CC2COc3ccccc3O2)CC1',
        formula: 'C14H19NO2',
        mw: 233.31,
        logP: 2.31,
        hbd: 0,
        hba: 3,
        tpsa: 21.7,
        rotBonds: 2,
        role: 'Primer antagonista alfa sintético de la historia (Fourneau y Bovet, 1933'
      },
      {
        name: '(S)-Prosimpal',
        smiles: 'CCN(CC)C[C@H]1COc2ccccc2O1',
        formula: 'C13H19NO2',
        mw: 221.3,
        logP: 2.17,
        hbd: 0,
        hba: 3,
        tpsa: 21.7,
        rotBonds: 4,
        role: '2-(dietilaminometil)-1,4-benzodioxano (F 883)'
      },
      {
        name: '(R)-Prosimpal',
        smiles: 'CCN(CC)C[C@@H]1COc2ccccc2O1',
        formula: 'C13H19NO2',
        mw: 221.3,
        logP: 2.17,
        hbd: 0,
        hba: 3,
        tpsa: 21.7,
        rotBonds: 4,
        role: 'Distómero (R)-(+) del prosimpal'
      },
      {
        name: 'Prazosina',
        smiles: 'COc1cc2nc(N3CCN(C(=O)c4ccco4)CC3)nc(N)c2cc1OC',
        formula: 'C19H21N5O4',
        mw: 383.41,
        logP: 1.78,
        hbd: 1,
        hba: 8,
        tpsa: 106.95,
        rotBonds: 4,
        role: 'Antagonista alfa1 postsináptico potente y selectivo (quinazolina 4-amino-6,7-dimetoxilada sustituida con furoilpiperazina)'
      },
      {
        name: 'Tolazolina',
        smiles: 'c1ccc(CC2=NCCN2)cc1',
        formula: 'C10H12N2',
        mw: 160.22,
        logP: 1.23,
        hbd: 1,
        hba: 2,
        tpsa: 24.39,
        rotBonds: 2,
        role: '2-bencil-4,5-dihidro-1H-imidazol'
      },
      {
        name: 'Fentolamina',
        smiles: 'Cc1ccc(N(CC2=NCCN2)c2cccc(O)c2)cc1',
        formula: 'C17H19N3O',
        mw: 281.36,
        logP: 2.84,
        hbd: 2,
        hba: 4,
        tpsa: 47.86,
        rotBonds: 4,
        role: 'Antagonista alfa1/alfa2 competitivo no selectivo de tipo imidazolina'
      },
      {
        name: 'Yohimbina',
        smiles: 'COC(=O)[C@@H]1[C@H]2C[C@H]3c4[nH]c5ccccc5c4CCN3C[C@@H]2CC[C@@H]1O',
        formula: 'C21H26N2O3',
        mw: 354.45,
        logP: 2.65,
        hbd: 2,
        hba: 4,
        tpsa: 65.56,
        rotBonds: 1,
        role: 'Alcaloide indólico pentacíclico de Pausinystalia johimbe'
      },
      {
        name: 'Fenoxibenzamina',
        smiles: 'CC(COc1ccccc1)N(CCCl)Cc1ccccc1',
        formula: 'C18H22ClNO',
        mw: 303.83,
        logP: 4.19,
        hbd: 0,
        hba: 2,
        tpsa: 12.47,
        rotBonds: 8,
        role: 'Antagonista alfa irreversible no competitivo'
      },
      {
        name: 'Aziridinio de fenoxibenzamina',
        smiles: 'CC(COc1ccccc1)[N+]1(Cc2ccccc2)CC1',
        formula: 'C18H22NO+',
        mw: 268.38,
        logP: 3.48,
        hbd: 0,
        hba: 1,
        tpsa: 9.23,
        rotBonds: 6,
        role: 'Intermedio catiónico reactivo y especie biológicamente activa real de la fenoxibenzamina'
      },
      {
        name: 'Propranolol (racémico)',
        smiles: 'CC(C)NCC(O)COc1cccc2ccccc12',
        role: 'Antagonista β-adrenérgico no selectivo clásico; se comercializa como racemato',
        mw: 259.34,
        logP: 2.6,
        hbd: 2,
        hba: 3,
        tpsa: 41.5,
        rotBonds: 6
      },
      {
        name: 'Atenolol',
        smiles: 'CC(C)NCC(O)COc1ccc(CC(=O)N)cc1',
        role: 'Antagonista β1 cardio-selectivo hidrofílico',
        mw: 266.34,
        logP: 0.16,
        hbd: 3,
        hba: 4,
        tpsa: 84.6,
        rotBonds: 7
      }
    ],
    attachments: [
      {
        id: 'att-t02-lat1-8j8l-3d',
        title: 'Modelo 3D Crio-EM: Complejo LAT1 (SLC7A5) con L-DOPA (PDB 8J8L)',
        type: 'model3d',
        url: 'https://www.rcsb.org/3d-view/8J8L/1',
        size: '3.56 Å · RCSB 3D',
        date: '24/09/2026'
      },
      {
        id: 'att-t02-estructuras-xlsx',
        title: 'Base de Datos Oficial de Estructuras QFDOS — Tema 2 (49 fármacos · QFDOS-046 a 094)',
        type: 'data',
        url: 'estructuras/tema2/estructuras_qfdos.xlsx',
        size: '841 KB',
        date: '24/09/2026'
      },
      {
        id: 'att-t02-propiedades-csv',
        title: 'Tabla de Propiedades Físico-Químicas QFDOS — Tema 2 (RDKit / CSV)',
        type: 'data',
        url: 'estructuras/tema2/propiedades_qfdos.csv',
        size: '40 KB',
        date: '24/09/2026'
      }
    ],
    testQuestions: TEMA2_MODELO_1_TEST_QUESTIONS,
    flashcards: [
      {
        id: 'fc-02-01',
        topicId: 'tema-02',
        concept: 'Escalera del Sustituyente en el Nitrógeno',
        front: '¿Cómo cambia el perfil α/β al aumentar el volumen del sustituyente sobre el nitrógeno, desde la noradrenalina hasta el salbutamol?',
        back: 'En cuanto a la escalera del nitrógeno, a más volumen en el N, menos α y más β. Con **–H** (noradrenalina) domina la acción α, con algo de β1 y poca β2. Con **–CH₃** (adrenalina) tenemos un perfil mixto α + β. Con **–CH(CH₃)₂** (isoprenalina) ya es β pura, pero sin distinguir β1 de β2. Y con **–C(CH₃)₃** (salbutamol, terbutalina) llegamos a la selectividad **β2 > β1**.\n\nEse mismo volumen nos protege además de la **MAO**, que oxida bien las aminas primarias y poco sustituidas.\n\n**Ampliación:** el receptor β tiene un **bolsillo hidrofóbico** junto al Asp113 donde encajan los grupos ramificados; en el α no cabe nada mayor que un metilo.',
        structures: [
          { name: 'Noradrenalina', smiles: 'NC[C@H](O)c1ccc(O)c(O)c1', badge: 'N–H · α > β' },
          { name: 'Adrenalina', smiles: 'CNC[C@H](O)c1ccc(O)c(O)c1', badge: 'N–CH₃ · α + β' },
          { name: 'Isoprenalina', smiles: 'CC(C)NCC(O)c1ccc(O)c(O)c1', badge: 'N–iPr · β1 + β2' },
          { name: 'Salbutamol', smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CO)c1', badge: 'N–tBu · β2' }
        ],
        difficulty: 'easy',
        category: 'SAR Agonistas'
      },
      {
        id: 'fc-02-02',
        topicId: 'tema-02',
        concept: 'Metilación por COMT del 3-OH',
        front: '¿Qué hidroxilo del catecol metila la COMT, con qué cofactores, y por qué el metabolito pierde la actividad?',
        back: 'Respecto a la COMT, la enzima metila siempre el **3-OH (meta)**, nunca el 4-OH. Toma el metilo de la **S-adenosil-L-metionina (SAM)** y usa el **Mg²⁺** para coordinar los dos oxígenos del catecol en orto. Así la noradrenalina pasa a **normetanefrina**, la adrenalina a **metanefrina** y la dopamina a **3-metoxitiramina**.\n\nEl metabolito es inactivo porque el 3-OCH₃ ya no puede donar el enlace de hidrógeno a la **Ser203** del TM5 y, además, mete volumen donde el bolsillo es estrecho.',
        structures: [
          { name: '(R)-Noradrenalina', smiles: 'NC[C@H](O)c1ccc(O)c(O)c1', badge: 'Sustrato · 3-OH libre' },
          { name: 'Normetanefrina', smiles: 'NC[C@H](O)c1ccc(O)c(OC)c1', badge: 'Metabolito inactivo · 3-OCH₃' }
        ],
        difficulty: 'easy',
        category: 'Metabolismo'
      },
      {
        id: 'fc-02-03',
        topicId: 'tema-02',
        concept: 'Dos Soluciones a la COMT: Salbutamol y Terbutalina',
        front: 'Salbutamol y terbutalina resisten la COMT. ¿Qué estrategia estructural usa cada uno y qué significa que «el sitio del 3-OH es un volumen, no un punto»?',
        back: 'Sobre las dos soluciones a la COMT, el **salbutamol** cambia el 3-OH por un **3-CH₂OH** (saligenina): el donador sigue llegando a la Ser203, pero ya no hay catecol. Cambia la *identidad* del grupo. La **terbutalina** conserva dos fenoles verdaderos, pero los pone en **3,5 (meta)**: quedan demasiado separados para quelar el Mg²⁺ de la COMT. Cambia la *geometría*.\n\nDetrás está una idea que repetimos mucho: el sitio del 3-OH es un volumen, no un punto. Con –OH, –CH₂OH o –CH₂CH₂OH alcanzamos el aceptor del receptor; con **–(CH₂)₃OH** el hidroxilo ya no cabe y perdemos la actividad.',
        structures: [
          { name: 'Salbutamol', smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CO)c1', badge: '3-CH₂OH, 4-OH' },
          { name: 'Terbutalina', smiles: 'CC(C)(C)NCC(O)c1cc(O)cc(O)c1', badge: '3,5-(OH)₂' }
        ],
        difficulty: 'medium',
        category: 'SAR Agonistas β2'
      },
      {
        id: 'fc-02-04',
        topicId: 'tema-02',
        concept: 'Farmacóforo β2 en Tres Puntos y Eutómero (R)',
        front: '¿Con qué tres residuos del receptor β2 interacciona el salbutamol y por qué solo el enantiómero (R) es activo?',
        back: 'En cuanto al farmacóforo β2, el salbutamol se ancla en tres puntos del bolsillo ortostérico. La **amina protonada** forma un enlace iónico con el **Asp113** (TM3); sin carga positiva no hay agonismo. El **OH bencílico** da un enlace de hidrógeno a la **Asn293** (TM6). Y los **donadores del anillo** (3-CH₂OH y 4-OH) hablan con las **Ser203/Ser207** (TM5), que son las que disparan la activación.\n\nPor Easson-Stedman, solo la configuración **(R)** del carbono bencílico satisface los tres contactos a la vez; la (S) se queda en dos. Asignamos por CIP: **–OH > –CH₂NHR > arilo > –H**. El salbutamol se vende como racemato; el (R) puro es el **levalbuterol**.\n\n**Ampliación:** en algunos textos aparece **Ser204** (las tres serinas están en el TM5); el anillo aromático se apila con **Phe290** (TM6), y la distancia entre el anillo y el nitrógeno es estricta: **dos carbonos**.',
        smiles: 'CC(C)(C)NC[C@H](O)c1ccc(O)c(CO)c1',
        difficulty: 'hard',
        category: 'Interacción Ligando-Receptor'
      },
      {
        id: 'fc-02-05',
        topicId: 'tema-02',
        concept: 'Síntesis del Salbutamol desde el Ácido Acetilsalicílico',
        front: 'Desde el ácido acetilsalicílico, ¿cuáles son los seis pasos de la síntesis del salbutamol y qué dos decisiones de la ruta hay que saber justificar?',
        back: 'En la síntesis del salbutamol partimos de la aspirina y vamos en seis pasos:\n1. **AlCl₃, PhNO₂:** Fries; el acilo pasa del O al C, en para.\n2. **MeOH, HCl:** esterificamos el carboxilo.\n3. **Br₂:** bromamos en α del carbonilo.\n4. **N-bencil-terc-butilamina:** SN2 sobre el C–Br.\n5. **LiAlH₄, THF:** doble reducción.\n6. **H₂, Pd/C:** quitamos el bencilo y queda el salbutamol racémico.\n\nHay dos decisiones que conviene saber justificar. En el paso 4 usamos la amina **secundaria** bencilada porque da una amina terciaria que ya no vuelve a alquilar; con terc-butilamina tendríamos **polialquilación**. En el paso 5 el **LiAlH₄** reduce a la vez la cetona y el **éster**, y así nace el –CH₂OH; el NaBH₄ no toca los ésteres.',
        structures: [
          { name: 'Ácido acetilsalicílico', smiles: 'CC(=O)Oc1ccccc1C(=O)O', badge: 'Material de partida' },
          { name: '5-(Bromoacetil)salicilato de metilo', smiles: 'BrCC(=O)c1ccc(O)c(C(=O)OC)c1', badge: 'Electrófilo (paso 3)' },
          { name: 'Salbutamol', smiles: 'CC(C)(C)NCC(O)c1ccc(O)c(CO)c1', badge: 'Producto (racemato)' }
        ],
        difficulty: 'medium',
        category: 'Síntesis Orgánica'
      },
      {
        id: 'fc-02-06',
        topicId: 'tema-02',
        concept: 'Síntesis de la Guanetidina (Transposición de Beckmann)',
        front: '¿Cómo se sintetiza la guanetidina a partir de la cicloheptanona y por qué no produce sedación, a diferencia de la reserpina?',
        back: 'Sobre la guanetidina, partimos de la cicloheptanona y la pasamos a oxima con **NH₂OH**. Con la **Beckmann**, en medio ácido, migra el grupo en anti al –OH y el anillo de siete se expande a la lactama de **ocho** (azocan-2-ona). El **LiAlH₄** la reduce al **azocano**, lo alquilamos con **ClCH₂CN**, reducimos el nitrilo a amina primaria y terminamos con la guanilación con **S-metilisotiourea**.\n\nNo seda porque la guanidina, con pKa ≈ 13, está siempre **protonada** a pH 7,4 y no cruza la barrera hematoencefálica. Se queda en el terminal periférico y bloquea la liberación de NA.\n\n**Ampliación:** esa misma carga hace que se **absorba mal y de forma errática por vía oral**, igual que la **betanidina** y la **debrisoquina**, que también llevan guanidina.',
        structures: [
          { name: 'Cicloheptanona', smiles: 'O=C1CCCCCC1', badge: 'Anillo de 7' },
          { name: 'Oxima', smiles: 'ON=C1CCCCCC1', badge: 'Sustrato de Beckmann' },
          { name: 'Azocan-2-ona', smiles: 'O=C1CCCCCCN1', badge: 'Lactama de 8' },
          { name: 'Guanetidina', smiles: 'NC(=N)NCCN1CCCCCCC1', badge: 'Guanidina · pKa ≈ 13' }
        ],
        difficulty: 'hard',
        category: 'Síntesis Orgánica'
      },
      {
        id: 'fc-02-07',
        topicId: 'tema-02',
        concept: 'Falso Transmisor: α-Metildopa frente a Carbidopa',
        front: '¿Por qué la α-metildopa baja la presión arterial actuando en el SNC, mientras que la carbidopa, tan parecida, actúa solo en la periferia?',
        back: 'En cuanto a la **α-metildopa**, es un profármaco con esqueleto de α-aminoácido que entra en el SNC por **LAT1**. Allí se descarboxila a α-metildopamina y se β-hidroxila a **α-metilnoradrenalina**, un falso transmisor que estimula los **α2 centrales** y baja el tono simpático. Es de elección en la hipertensión del embarazo.\n\nLa **carbidopa** cambia el NH₂ por una **hidrazina**. Es muy polar y no cruza la barrera, así que inhibe solo la **descarboxilasa periférica**; la damos con levodopa para que esta llegue intacta al cerebro. En las dos, el **metilo en α** frena además a la MAO.\n\n**Ampliación:** la metildopa tiene un mecanismo múltiple: además de sustrato es **inhibidor competitivo de la descarboxilasa**, y su metabolito desplaza a la NA de las vesículas.',
        structures: [
          { name: 'α-Metildopa', smiles: 'C[C@](N)(Cc1ccc(O)c(O)c1)C(=O)O', badge: 'Profármaco · SNC' },
          { name: 'α-Metilnoradrenalina', smiles: 'C[C@H](N)[C@H](O)c1ccc(O)c(O)c1', badge: 'Falso transmisor · α2' },
          { name: 'Carbidopa', smiles: 'NN[C@@](C)(Cc1ccc(O)c(O)c1)C(=O)O', badge: 'Hidrazina · periférica' }
        ],
        difficulty: 'medium',
        category: 'Biosíntesis y Falsos Transmisores'
      },
      {
        id: 'fc-02-08',
        topicId: 'tema-02',
        concept: 'Agonistas Indirectos: Anfetamina y Efedrina',
        front: '¿Qué tres cambios estructurales, respecto a la noradrenalina, convierten la anfetamina en un estimulante central de acción indirecta?',
        back: 'Sobre los agonistas indirectos, la anfetamina no activa el receptor: entra en el terminal por el transportador y **desplaza la NA** de las vesículas. Para llegar ahí hacen falta tres cambios respecto a la noradrenalina. Sin **OH fenólicos** gana lipofilia, absorción oral y paso al SNC. Sin **OH bencílico** es todavía más central. Y el **metilo en α** le impide la desaminación por la MAO y alarga la acción.\n\nLa **efedrina** recupera el OH bencílico y lleva N-metilo: es más polar, menos central y de acción mixta, con dos estereocentros. La **metanfetamina**, anfetamina N-metilada, es todavía más central. El eutómero central de la anfetamina es la **(S)-(+)**, la dexanfetamina.',
        structures: [
          { name: 'Noradrenalina', smiles: 'NC[C@H](O)c1ccc(O)c(O)c1', badge: 'Directo · no cruza BHE' },
          { name: 'Anfetamina', smiles: 'CC(N)Cc1ccccc1', badge: 'Indirecto · SNC' },
          { name: 'Efedrina', smiles: 'CN[C@@H](C)[C@H](O)c1ccccc1', badge: 'Acción mixta' }
        ],
        difficulty: 'easy',
        category: 'Agonistas Indirectos'
      },
      {
        id: 'fc-02-09',
        topicId: 'tema-02',
        concept: 'Ariloxipropanolaminas (S) frente a Ariletanolaminas (R)',
        front: 'El eutómero del propranolol es (S) y el del pronetalol es (R). ¿Significa esto que se unen al receptor β con una geometría distinta?',
        back: 'No: el OH ocupa el mismo sitio; lo que cambia es la letra. En la ariletanolamina (pronetalol) priorizamos **–OH > –CH₂NHR > arilo > –H** y el eutómero sale **(R)**. En la ariloxipropanolamina (propranolol) el puente –O–CH₂– mete un oxígeno: el metileno unido al O (O,H,H) pasa por delante del unido al N (N,H,H), y queda **–OH > –CH₂O–Ar > –CH₂NHR > –H**, con eutómero **(S)**.\n\nLos dos colocan el OH igual frente al receptor. Las prioridades CIP describen la molécula, no cómo se une. Ese puente oximetilénico es el que define a todos los β-bloqueantes actuales.',
        structures: [
          { name: '(R)-Pronetalol', smiles: 'CC(C)NC[C@H](O)c1ccc2ccccc2c1', badge: 'Ariletanolamina · (R)' },
          { name: '(S)-Propranolol', smiles: 'CC(C)NC[C@H](O)COc1cccc2ccccc12', badge: 'Ariloxipropanolamina · (S)' }
        ],
        difficulty: 'hard',
        category: 'Estereoquímica'
      },
      {
        id: 'fc-02-10',
        topicId: 'tema-02',
        concept: 'Fenoxibenzamina: Ión Aziridinio y Bloqueo Irreversible',
        front: '¿Qué especie reactiva forma la fenoxibenzamina en el organismo y por qué su bloqueo α no se revierte aumentando la dosis de agonista?',
        back: 'En la fenoxibenzamina, el par libre del nitrógeno desplaza al cloruro de la cadena β-cloroetilo y cierra un **ion aziridinio**: un anillo de tres miembros con carga positiva, muy tenso y muy electrófilo. Un nucleófilo del receptor α, por ejemplo el carboxilato de un **aspartato**, lo abre y se queda unido por **enlace covalente**.\n\nPor eso el antagonismo es **irreversible e insuperable**: subir el agonista no lo desplaza, y el efecto dura días, hasta que la célula fabrica receptores nuevos. La usamos para preparar la cirugía del **feocromocitoma**.',
        structures: [
          { name: 'Fenoxibenzamina', smiles: 'ClCCN(Cc1ccccc1)C(C)COc1ccccc1', badge: 'β-Haloalquilamina' },
          { name: 'Ión aziridinio', smiles: 'C1C[N+]1(Cc1ccccc1)C(C)COc1ccccc1', badge: 'Electrófilo activo' }
        ],
        difficulty: 'medium',
        category: 'Antagonistas α'
      },
      {
        id: 'fc-02-11',
        topicId: 'tema-02',
        concept: 'Desarrollo de los β-Bloqueantes: de la Isoprenalina al Propranolol',
        front: '¿Qué tres pasos estructurales llevan de la isoprenalina al propranolol y qué problema resolvió cada uno?',
        back: 'Sobre el desarrollo de los β-bloqueantes, partimos de la isoprenalina. En 1958 cambiamos los dos OH del catecol por **cloro**: el **dicloroisoproterenol** conserva la afinidad, pero ya no activa el receptor. Es el primer β-bloqueante, aunque con **agonismo parcial** residual.\n\nEn 1962 llega el **pronetalol**, con **naftaleno**: antagonista puro, pero se retiró porque **inducía tumores** en animales. En 1964, al intercalar un puente **–O–CH₂–**, nace el **propranolol**, la primera **ariloxipropanolamina**, entre 10 y 20 veces más potente que el pronetalol y sin ese problema.\n\nTodos conservan el **N-isopropilo**, que da la afinidad β. El propranolol bloquea β1 y β2 por igual, así que está **contraindicado en el asma**.',
        structures: [
          { name: 'Isoprenalina', smiles: 'CC(C)NCC(O)c1ccc(O)c(O)c1', badge: 'Agonista β' },
          { name: 'Dicloroisoproterenol', smiles: 'CC(C)NCC(O)c1ccc(Cl)c(Cl)c1', badge: 'Agonista parcial' },
          { name: 'Pronetalol', smiles: 'CC(C)NCC(O)c1ccc2ccccc2c1', badge: 'Antagonista puro · retirado' },
          { name: 'Propranolol', smiles: 'CC(C)NCC(O)COc1cccc2ccccc12', badge: 'Ariloxipropanolamina' }
        ],
        difficulty: 'medium',
        category: 'Antagonistas β'
      },
      {
        id: 'fc-02-16',
        topicId: 'tema-02',
        concept: 'Niveles para Disminuir la Transmisión Simpática',
        front: '¿En qué niveles de la sinapsis adrenérgica se puede reducir la estimulación simpática? Da un fármaco para cada uno.',
        back: 'Para reducir la transmisión simpática podemos actuar en varios niveles. En la **biosíntesis**, la **(S)-α-metiltirosina** (metirosina) inhibe la **tirosina hidroxilasa**, el paso limitante, y el **disulfiramo** inhibe la dopamina-β-hidroxilasa. Con un **falso transmisor**, la **α-metildopa** genera α-metilnoradrenalina, agonista α2 central. En el **almacenamiento**, la **reserpina** bloquea el **VMAT**, y la NA que queda en el citosol la degrada la MAO.\n\nEn la **liberación**, la **guanetidina** entra por el transportador de NA y bloquea la salida de las vesículas. Sobre el **autorreceptor central**, la **clonidina** (α2) frena la salida simpática desde el tronco del encéfalo. Y en los **receptores postsinápticos** tenemos los α-bloqueantes (**prazosina**, **fenoxibenzamina**) y los β-bloqueantes (**propranolol**). La metirosina se reserva para el **feocromocitoma** que no se puede operar.',
        structures: [
          { name: '(S)-α-Metiltirosina', smiles: 'C[C@](N)(Cc1ccc(O)cc1)C(=O)O', badge: 'Inhibe tirosina hidroxilasa' },
          { name: 'α-Metildopa', smiles: 'C[C@](N)(Cc1ccc(O)c(O)c1)C(=O)O', badge: 'Falso transmisor' },
          { name: 'Guanetidina', smiles: 'NC(=N)NCCN1CCCCCCC1', badge: 'Bloquea la liberación' }
        ],
        difficulty: 'easy',
        category: 'Presinápticos'
      },
      {
        id: 'fc-02-12',
        topicId: 'tema-02',
        concept: 'Cardioselectividad β1 y Síntesis del Practolol',
        front: '¿Qué modificación da cardioselectividad β1 a practolol, atenolol y metoprolol frente al propranolol, y cómo se sintetiza el practolol?',
        back: 'En cuanto a la cardioselectividad, cambiamos el naftaleno por un **benceno con un sustituyente polar en para**: acetamido en el **practolol**, carbamoilmetilo en el **atenolol**, metoxietilo en el **metoprolol**. Con el benceno para-sustituido la cadena puede extenderse (conformación **transoide**) y el sustituyente en para refuerza la unión al **β1 cardíaco**. Bloquean el corazón con menos broncoespasmo que el propranolol.\n\nLa síntesis del practolol es corta. Hacemos reaccionar **paracetamol con epiclorhidrina** en NaOH: el fenolato desplaza al cloruro y queda el **glicidil éter** con el epóxido intacto. Después la **isopropilamina** abre el epóxido por **SN2 en el carbono menos sustituido** y nos da el practolol racémico, con eutómero **(S)**.\n\nEl practolol se retiró por el síndrome oculomucocutáneo; su sitio lo ocuparon el atenolol y el metoprolol.',
        structures: [
          { name: 'Paracetamol', smiles: 'CC(=O)Nc1ccc(O)cc1', badge: 'Fenol de partida' },
          { name: 'Glicidil éter', smiles: 'CC(=O)Nc1ccc(OCC2CO2)cc1', badge: 'Epóxido intermedio' },
          { name: 'Practolol', smiles: 'CC(=O)Nc1ccc(OCC(O)CNC(C)C)cc1', badge: 'β1 · p-acetamido' },
          { name: 'Atenolol', smiles: 'CC(C)NCC(O)COc1ccc(CC(N)=O)cc1', badge: 'β1 · p-carbamoilmetilo' }
        ],
        difficulty: 'hard',
        ampliacion: true,
        category: 'Antagonistas β'
      },
      {
        id: 'fc-02-13',
        topicId: 'tema-02',
        concept: 'Adrenérgico Indirecto Resistente a la MAO: Fentermina',
        front: 'Diseña un adrenérgico indirecto sin acción agonista directa y que sea mal sustrato de la MAO. ¿Por qué cumple la fentermina y cómo se sintetiza?',
        back: 'Para diseñar un indirecto sin acción directa, quitamos el catecol y el OH bencílico: sin ellos no hay ajuste en tres puntos con el receptor, y la molécula actúa **liberando NA** del terminal. Para que además sea mal sustrato de la MAO, ponemos **dos metilos en el carbono α**. La MAO necesita arrancar un **H del Cα** para oxidar la amina a imina, y la fentermina no tiene ninguno. La anfetamina, con un solo metilo, solo frena a la MAO; la fentermina la bloquea del todo.\n\nLa síntesis va por **Ritter**. El Grignard del cloruro de bencilo se adiciona a la **acetona** y da el 2-metil-1-fenilpropan-2-ol. Con **CH₃CN y H₂SO₄**, el carbocatión terciario captura el nitrilo y obtenemos la N-acetilfentermina, que hidrolizamos a **fentermina**. No podemos ir por SN2 porque sobre un carbono terciario solo hay eliminación; la Ritter pone el N justo en ese carbono.',
        structures: [
          { name: '2-Metil-1-fenilpropan-2-ol', smiles: 'CC(C)(O)Cc1ccccc1', badge: 'Alcohol terciario (Grignard)' },
          { name: 'N-Acetilfentermina', smiles: 'CC(=O)NC(C)(C)Cc1ccccc1', badge: 'Producto de Ritter' },
          { name: 'Fentermina', smiles: 'CC(C)(N)Cc1ccccc1', badge: 'Sin H en Cα · anorexígeno' }
        ],
        difficulty: 'medium',
        ampliacion: true,
        category: 'Agonistas Indirectos'
      },
      {
        id: 'fc-02-14',
        topicId: 'tema-02',
        concept: 'Síntesis de la Isoprenalina desde el Pirocatecol',
        front: '¿Cómo se sintetiza la isoprenalina a partir de pirocatecol y cloruro de cloroacetilo, y qué diferencia esta ruta de la del salbutamol?',
        back: 'En la síntesis de la isoprenalina acilamos primero el **pirocatecol** con **ClCH₂COCl**, en para respecto a un OH, por Friedel-Crafts o por transposición de Fries del éster con AlCl₃. Obtenemos la α-clorocetona, la **2-cloro-3′,4′-dihidroxiacetofenona**. Con **isopropilamina en exceso** hacemos la SN2 sobre el C–Cl y llegamos a la isoprenalona; al **reducir el carbonilo** (H₂/Pd o NaBH₄) tenemos la isoprenalina racémica, con eutómero **(R)**.\n\nFrente al salbutamol hay dos diferencias. Aquí frenamos la doble alquilación con **exceso de amina** primaria; allí usamos la amina secundaria **N-bencilada**. Y aquí basta un reductor suave porque **no hay éster**; allí el **LiAlH₄** reduce cetona y éster a la vez. El producto conserva el **catecol**, así que la COMT lo inactiva en minutos.',
        structures: [
          { name: 'Pirocatecol', smiles: 'Oc1ccccc1O', badge: 'Material de partida' },
          { name: 'α-Clorocetona', smiles: 'ClCC(=O)c1ccc(O)c(O)c1', badge: 'Friedel-Crafts' },
          { name: 'Isoprenalona', smiles: 'CC(C)NCC(=O)c1ccc(O)c(O)c1', badge: 'α-Aminocetona' },
          { name: 'Isoprenalina', smiles: 'CC(C)NCC(O)c1ccc(O)c(O)c1', badge: 'Producto (racemato)' }
        ],
        difficulty: 'hard',
        ampliacion: true,
        category: 'Síntesis Orgánica'
      },
      {
        id: 'fc-02-15',
        topicId: 'tema-02',
        concept: '2-Imidazolinas: Tipo I (Nafazolina) frente a Tipo II (Clonidina)',
        front: '¿Qué diferencia estructural separa a las imidazolinas vasoconstrictoras tópicas de la clonidina, y por qué la clonidina actúa en el SNC sobre α2?',
        back: 'Sobre las 2-imidazolinas, distinguimos dos tipos por el puente. En las de **tipo I** (nafazolina, xilometazolina, oximetazolina) el anillo aromático se une por un **–CH₂–**. Son agonistas **α1** periféricos y las usamos como **vasoconstrictores tópicos** y descongestivos nasales y oculares.\n\nEn las de **tipo II** (clonidina) el puente es un **–NH–**, que forma con la imidazolina una **guanidina cíclica**. Los dos **cloros en 2,6** chocan con la imidazolina y dejan los anillos **casi perpendiculares**. El arilo diclorado rebaja la basicidad (pKa ≈ 8), así que a pH 7,4 queda una **fracción neutra** que cruza la barrera. En el SNC estimula los **α2 presinápticos** y baja el tono simpático: es **antihipertensiva**.',
        structures: [
          { name: 'Nafazolina', smiles: 'C(c1cccc2ccccc12)C1=NCCN1', badge: 'Tipo I · α1 tópico' },
          { name: 'Oximetazolina', smiles: 'Cc1cc(C(C)(C)C)cc(CC2=NCCN2)c1O', badge: 'Tipo I · descongestivo' },
          { name: 'Clonidina', smiles: 'Clc1cccc(Cl)c1NC1=NCCN1', badge: 'Tipo II · α2 central' }
        ],
        difficulty: 'medium',
        ampliacion: true,
        category: 'Agonistas α'
      }
    ]
  },
  {
    id: 'tema-03',
    number: 'Tema 03',
    title: 'Sistema Dopaminérgico',
    subtitle: 'Agonistas Antiparkinsonianos y Antipsicóticos Clásicos vs. Atípicos (D2/5-HT2A)',
    description: 'Vías dopaminérgicas centrales (mesolímbica, mesocortical, nigroestriada y tuberoinfundibular). Diseño de precursores y agonistas dopaminérgicos para el tratamiento del Parkinson (Levodopa, Carbidopa, Pramipexol). Antipsicóticos típicos (fenotiazinas, tioxantenos, butirofenonas) y desarrollo de antipsicóticos atípicos multidiada con menor riesgo de síntomas extrapiramidales (Clozapina, Olanzapina, Risperidona, Aripiprazol).',
    keyConcepts: [
      'Receptores D1-like (D1, D5) y D2-like (D2, D3, D4)',
      'Transportador LAT1 y profármacos de dopamina (Levodopa)',
      'Inhibidores periféricos de AADC (Carbidopa, Benserazida) e inhibidores de COMT (Entacapona)',
      'SAR de Fenotiazinas (Clorpromazina) y Butirofenonas (Haloperidol)',
      'Perfil multidiada D2/5-HT2A en antipsicóticos atípicos',
      'Agonismo parcial en el receptor D2 (Aripiprazol)'
    ],
    slideCount: 52,
    pdbTargetId: '6CM4',
    targetName: 'Receptor Dopaminérgico D2 Humano unido a Risperidona',
    status: 'Publicado',
    // Test oficial: 3 modelos de 15 preguntas (consensuado 1, consolidado 2 y 3)
    testDisponible: true,
    slidesPdfUrl: 'https://drive.google.com/file/d/1yaHjyaBjp8jZyGCkLwRRaUF74u-SV-mh/view?usp=drive_link',
    slidesPdfName: 'Tema 03: Diapositivas Oficiales Sistema Dopaminérgico.pdf',
    notesPdfUrl: 'https://drive.google.com/file/d/14LlZYrGssk1amM86xHQsOCdetEOQx14t/view?usp=drive_link',
    notesPdfName: 'Tema 03: Apuntes Magistrales Fármacos Dopaminérgicos.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/02OsBEHJyoVwYOjbMXLW1r?si=oWHO5bn-TOmB7uMq_hbPBQ',
    audioPodcastUrl: 'audio/podcast_dopaminergicos.mp3',
    audioPodcastName: 'Podcast de Audio 03: Dopamina y Sistema Dopaminérgico (Audio MP3 · 9 min)',
    videoPodcastUrl: 'https://open.spotify.com/episode/02OsBEHJyoVwYOjbMXLW1r?si=oWHO5bn-TOmB7uMq_hbPBQ',
    drugs: [
      {
        name: 'Epinina (N-metildopamina)',
        smiles: 'CNCCc1ccc(O)c(O)c1',
        formula: 'C9H13NO2',
        mw: 167.21,
        logP: 0.86,
        hbd: 3,
        hba: 3,
        tpsa: 52.49,
        rotBonds: 3,
        role: 'N-metildopamina (desoxiadrenalina). Conserva el catecol y la amina básica de la dopamina con libre giro en la cadena etilamínica: muchas conformaciones accesibles.'
      },
      {
        name: 'ADTN (2-amino-6,7-dihidroxitetralina)',
        smiles: 'NC1CCc2cc(O)c(O)cc2C1',
        formula: 'C10H13NO2',
        mw: 179.22,
        logP: 0.91,
        hbd: 3,
        hba: 3,
        tpsa: 66.48,
        rotBonds: 0,
        role: '2-Amino-6,7-dihidroxi-1,2,3,4-tetrahidronaftaleno. Agonista dopaminérgico potente: la tetralina fija la cadena etilamínica de la dopamina en conformación antiperiplanar (trans extendida) con el catecol.'
      },
      {
        name: 'Apomorfina',
        smiles: 'CN1CCc2cccc3c2[C@H]1Cc1ccc(O)c(O)c1-3',
        formula: 'C17H17NO2',
        mw: 267.33,
        logP: 2.85,
        hbd: 2,
        hba: 3,
        tpsa: 43.7,
        rotBonds: 0,
        role: 'Agonista D1/D2 obtenido por transposición ácida de la morfina (HCl, deshidratación y migración que aromatiza el anillo C, ver QFDOS-130). Contiene la epinina con la conformación antiperiplanar congelada en el sistema aporfínico.'
      },
      {
        name: 'Morfina',
        smiles: 'CN1CC[C@]23c4c5ccc(O)c4O[C@H]2[C@@H](O)C=C[C@H]3[C@H]1C5',
        formula: 'C17H19NO3',
        mw: 285.34,
        logP: 1.2,
        hbd: 2,
        hba: 4,
        tpsa: 52.93,
        rotBonds: 0,
        role: 'Material de partida de la apomorfina. En medio ácido fuerte se abre el puente éter 4,5, se pierde agua y el anillo C aromatiza, generando el catecol y el esqueleto aporfínico.'
      },
      {
        name: 'Benserazida',
        smiles: 'NC(CO)C(=O)NNCc1ccc(O)c(O)c1O',
        formula: 'C10H15N3O5',
        mw: 257.25,
        logP: -1.76,
        hbd: 7,
        hba: 7,
        tpsa: 148.07,
        rotBonds: 5,
        role: 'Inhibidor de la dopa-descarboxilasa periférica (AADC) asociado a levodopa (Madopar). Hidrazida de la serina con un 2,3,4-trihidroxibencilo: la función hidrazina atrapa el piridoxal fosfato, igual que la carbidopa (QFDOS-094).'
      },
      {
        name: 'Dipivaloildopamina',
        smiles: 'CC(C)(C)C(=O)Oc1ccc(CCN)cc1OC(=O)C(C)(C)C',
        formula: 'C18H27NO4',
        mw: 321.42,
        logP: 3.09,
        hbd: 1,
        hba: 5,
        tpsa: 78.62,
        rotBonds: 4,
        role: 'Profármaco por latentización del catecol como diéster de ácido piválico. Suficientemente lipófilo para atravesar la BHE, pero no queda retenido en el cerebro y su acción es breve;'
      },
      {
        name: 'Doble profarmaco dihidropiridinico de dopamina',
        smiles: 'CN1C=CCC(C(=O)NCCc2ccc(OC(=O)C(C)(C)C)c(OC(=O)C(C)(C)C)c2)=C1',
        formula: 'C25H34N2O5',
        mw: 442.56,
        logP: 3.98,
        hbd: 1,
        hba: 6,
        tpsa: 84.94,
        rotBonds: 6,
        role: 'Sistema de liberación química de Bodor. La amina primaria va como amida del ácido 1-metil-1,4-dihidropiridina-3-carboxílico y el catecol como dipivalato: molécula neutra y lipófila que entra en el SNC.'
      },
      {
        name: 'Sal de piridinio del profarmaco (forma retenida)',
        smiles: 'C[n+]1cccc(C(=O)NCCc2ccc(O)c(O)c2)c1',
        formula: 'C15H17N2O3+',
        mw: 273.31,
        logP: 0.89,
        hbd: 3,
        hba: 3,
        tpsa: 73.44,
        rotBonds: 4,
        role: 'Intermedio del doble profármaco tras la oxidación de la dihidropiridina y la hidrólisis de los pivalatos. Catión permanente (amonio aromático cuaternario), por eso queda atrapado tras la BHE: es la forma depósito en el SNC.'
      },
      {
        name: 'Trigonelina',
        smiles: 'C[n+]1cccc(C(=O)[O-])c1',
        formula: 'C7H7NO2',
        mw: 137.14,
        logP: -1.13,
        hbd: 0,
        hba: 2,
        tpsa: 44.01,
        rotBonds: 1,
        role: 'N-metilnicotinato (betaína, sal interna). Subproducto del doble profármaco en el SNC: no tóxico, polar, se elimina. Alcaloide natural del café y de la alholva y metabolito de la niacina.'
      },
      {
        name: '(R)-Selegilina',
        smiles: 'C#CCN(C)[C@H](C)Cc1ccccc1',
        formula: 'C13H17N',
        mw: 187.29,
        logP: 2.18,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 4,
        role: 'N,α-dimetil-N-propargilfenetilamina. Inhibidor irreversible y selectivo de la MAO-B (inhibidor suicida: el propargilo se oxida y forma un aducto covalente con el FAD).'
      },
      {
        name: '(S)-Selegilina',
        smiles: 'C#CCN(C)[C@@H](C)Cc1ccccc1',
        formula: 'C13H17N',
        mw: 187.29,
        logP: 2.18,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 4,
        role: 'Distómero de la selegilina. Su N-desalquilación produce (S)-metanfetamina (dextrometanfetamina, QFDOS-068), estimulante central responsable de los efectos indeseados; por eso se comercializa el enantiómero (R).'
      },
      {
        name: 'Rasagilina',
        smiles: 'C#CCN[C@@H]1CCc2ccccc21',
        formula: 'C12H13N',
        mw: 171.24,
        logP: 1.9,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 2,
        role: 'N-propargil-1-(R)-aminoindano. Análogo cíclico de la selegilina: la cadena fenilisopropílica queda cerrada en un indano, y el nitrógeno pasa a secundario sin metilo.'
      },
      {
        name: 'Tolcapona',
        smiles: 'Cc1ccc(C(=O)c2cc(O)c(O)c([N+](=O)[O-])c2)cc1',
        formula: 'C14H11NO5',
        mw: 273.24,
        logP: 2.55,
        hbd: 2,
        hba: 5,
        tpsa: 100.67,
        rotBonds: 3,
        role: 'Inhibidor reversible de la COMT, periférico y central. El nitro en orto al catecol baja el pKa del OH adyacente (≈ 4.5): a pH 7.4 circula como fenolato y es un mal sustrato de la metilación, pero se une con alta afinidad.'
      },
      {
        name: 'Amantadina',
        smiles: 'NC12CC3CC(CC(C3)C1)C2',
        formula: 'C10H17N',
        mw: 151.25,
        logP: 1.91,
        hbd: 1,
        hba: 1,
        tpsa: 26.02,
        rotBonds: 0,
        role: '1-Aminoadamantano. Único fármaco de uso clínico que provoca la liberación presináptica de dopamina (además bloquea receptores NMDA). También antivírico frente a influenza A (bloqueo del canal M2).'
      },
      {
        name: 'N-(1-Adamantil)acetamida',
        smiles: 'CC(=O)NC12CC3CC(CC(C3)C1)C2',
        formula: 'C12H19NO',
        mw: 193.29,
        logP: 2.09,
        hbd: 1,
        hba: 1,
        tpsa: 29.1,
        rotBonds: 1,
        role: 'Producto de la reacción de Ritter: el carbocatión 1-adamantilo (a partir de adamantan-1-ol o 1-bromoadamantano en medio ácido) es atrapado por el nitrilo (acetonitrilo) y el ion nitrilio se hidrata a la amida.'
      },
      {
        name: 'Fenotiazina',
        smiles: 'c1ccc2c(c1)Nc1ccccc1S2',
        formula: 'C12H9NS',
        mw: 199.28,
        logP: 3.89,
        hbd: 1,
        hba: 2,
        tpsa: 12.03,
        rotBonds: 0,
        role: 'Núcleo tricíclico (10H-dibenzo-1,4-tiazina) de los neurolépticos tricíclicos. Numeración: N10, S5, posición 2 la que recibe el grupo atrayente (Cl, CF3, SCH3...). Se obtiene por tionación de la difenilamina con azufre e I2.'
      },
      {
        name: '3-Clorodifenilamina',
        smiles: 'Clc1cccc(Nc2ccccc2)c1',
        formula: 'C12H10ClN',
        mw: 203.67,
        logP: 4.08,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 2,
        role: 'Sustrato de la tionación (S8, I2, calor) para la síntesis de la 2-clorofenotiazina. El cierre puede producirse en orto o para al cloro y genera dos isómeros (2-cloro y 4-cloro) que deben separarse;'
      },
      {
        name: '2-Clorofenotiazina',
        smiles: 'Clc1ccc2c(c1)Nc1ccccc1S2',
        formula: 'C12H8ClNS',
        mw: 233.72,
        logP: 4.55,
        hbd: 1,
        hba: 2,
        tpsa: 12.03,
        rotBonds: 0,
        role: 'Intermedio clave de la clorpromazina. Se N-alquila con NaNH2 y 3-cloro-N,N-dimetilpropilamina. El Cl en 2 es el grupo atrayente que optimiza la actividad neuroléptica (región C del farmacóforo de Gordon).'
      },
      {
        name: 'Prometazina',
        smiles: 'CC(CN1c2ccccc2Sc2ccccc21)N(C)C',
        formula: 'C17H20N2S',
        mw: 284.43,
        logP: 4.24,
        hbd: 0,
        hba: 3,
        tpsa: 6.48,
        rotBonds: 3,
        role: 'Fenotiazina antihistamínica H1 con efecto sedante: puente de 2 carbonos ramificado con metilo entre los nitrógenos y sin sustituyente en 2.'
      },
      {
        name: 'Clorpromazina',
        smiles: 'CN(C)CCCN1c2ccccc2Sc2ccc(Cl)cc21',
        formula: 'C17H19ClN2S',
        mw: 318.87,
        logP: 4.89,
        hbd: 0,
        hba: 3,
        tpsa: 6.48,
        rotBonds: 4,
        role: 'Prototipo de los neurolépticos (1952). Cumple las tres zonas del farmacóforo de Gordon: A, amina terciaria protonable; B, cadena de exactamente 3 carbonos entre nitrógenos; C, tricíclico con Cl en 2.'
      },
      {
        name: 'Levomepromazina',
        smiles: 'COc1ccc2c(c1)N(C[C@H](C)CN(C)C)c1ccccc1S2',
        formula: 'C19H24N2OS',
        mw: 328.48,
        logP: 4.5,
        hbd: 0,
        hba: 4,
        tpsa: 15.71,
        rotBonds: 5,
        role: 'Metotrimeprazina (Sinogán). 2-Metoxi y cadena de 3 carbonos ramificada con metilo en β: perfil intermedio entre clorpromazina y prometazina, muy sedante y analgésico. Eutómero (R)-(−) (levo).'
      },
      {
        name: 'Carfenazina',
        smiles: 'CCC(=O)c1ccc2c(c1)N(CCCN1CCN(CCO)CC1)c1ccccc1S2',
        formula: 'C24H31N3O2S',
        mw: 425.6,
        logP: 3.88,
        hbd: 1,
        hba: 6,
        tpsa: 47.02,
        rotBonds: 8,
        role: '2-Propionilfenotiazina con cadena hidroxietilpiperazinilpropilo. Síntesis: N-acilación protectora con EtCOCl, Friedel-Crafts en 2 (el S dirige al desaparecer la activación del N acilado), desprotección, alquilación con…'
      },
      {
        name: 'Flufenazina',
        smiles: 'OCCN1CCN(CCCN2c3ccccc3Sc3ccc(C(F)(F)F)cc32)CC1',
        formula: 'C22H26F3N3OS',
        mw: 437.53,
        logP: 4.31,
        hbd: 1,
        hba: 5,
        tpsa: 29.95,
        rotBonds: 6,
        role: 'Neuroléptico piperazínico de alta potencia. CF3 en 2 (más atrayente y lipófilo que Cl) y N básico incluido en una piperazina, dos modificaciones que aumentan la potencia D2 frente a la clorpromazina y desplazan el perfil a más…'
      },
      {
        name: 'Decanoato de flufenazina',
        smiles: 'CCCCCCCCCC(=O)OCCN1CCN(CCCN2c3ccccc3Sc3ccc(C(F)(F)F)cc32)CC1',
        formula: 'C32H44F3N3O2S',
        mw: 591.78,
        logP: 8,
        hbd: 0,
        hba: 6,
        tpsa: 36.02,
        rotBonds: 15,
        role: 'Éster del ácido decanoico (cáprico) sobre el OH de la flufenazina. Latentización para acción muy prolongada: en solución oleosa intramuscular se libera lentamente del depósito y se hidroliza a flufenazina, con efecto de 2 a 4…'
      },
      {
        name: 'Enantato de flufenazina',
        smiles: 'CCCCCCC(=O)OCCN1CCN(CCCN2c3ccccc3Sc3ccc(C(F)(F)F)cc32)CC1',
        formula: 'C29H38F3N3O2S',
        mw: 549.7,
        logP: 6.83,
        hbd: 0,
        hba: 6,
        tpsa: 36.02,
        rotBonds: 12,
        role: 'Éster del ácido heptanoico (enántico). Cadena tres carbonos más corta que el decanoato: liberación algo más rápida y duración menor.'
      },
      {
        name: '1-(2-Hidroxietil)piperazina',
        smiles: 'OCCN1CCNCC1',
        formula: 'C6H14N2O',
        mw: 130.19,
        logP: -1.12,
        hbd: 2,
        hba: 3,
        tpsa: 35.5,
        rotBonds: 2,
        role: 'Reactivo para introducir la cadena lateral de carfenazina y flufenazina. Se prepara protegiendo un N de la piperazina como uretano (ClCOOEt), alquilando el otro con óxido de etileno y desprotegiendo con NaOH: monofuncionalización…'
      },
      {
        name: 'Clorprotixeno',
        smiles: 'CN(C)CC/C=C1/c2ccccc2Sc2ccc(Cl)cc21',
        formula: 'C18H18ClNS',
        mw: 315.87,
        logP: 5.19,
        hbd: 0,
        hba: 2,
        tpsa: 3.24,
        rotBonds: 3,
        role: 'Tioxanteno: el N10 de la fenotiazina se sustituye por un carbono sp2 unido a la cadena por un doble enlace exocíclico. Isosterismo N→C que conserva el farmacóforo. El doble enlace genera isómeros geométricos;'
      },
      {
        name: 'Estructura 1 (Ejercicio 3.3)',
        smiles: 'CN(C)C1Cc2cccc3c2N(C1)c1ccccc1S3',
        formula: 'C17H18N2S',
        mw: 282.41,
        logP: 3.78,
        hbd: 0,
        hba: 3,
        tpsa: 6.48,
        rotBonds: 1,
        role: 'Fenotiazina tetracíclica del ejercicio 3.3: la cadena trimetilénica se cierra sobre el carbono peri de un anillo bencénico.'
      },
      {
        name: 'Petidina',
        smiles: 'CCOC(=O)C1(c2ccccc2)CCN(C)CC1',
        formula: 'C15H21NO2',
        mw: 247.34,
        logP: 2.21,
        hbd: 0,
        hba: 3,
        tpsa: 29.54,
        rotBonds: 3,
        role: 'Analgésico opioide sintético (Dolantina), simplificación de la morfina por supresión de los anillos B, C y D: conserva fenilo, carbono cuaternario y piperidina N-metilada.'
      },
      {
        name: 'Analogo butirofenonico de la petidina',
        smiles: 'CCOC(=O)C1(c2ccccc2)CCN(CCCC(=O)c2ccccc2)CC1',
        formula: 'C24H29NO3',
        mw: 379.5,
        logP: 4.25,
        hbd: 0,
        hba: 4,
        tpsa: 46.61,
        rotBonds: 8,
        role: 'Intermedio conceptual (analgésico y neuroléptico). La cadena 4-oxo-4-fenilbutilo sobre el N de la petidina aporta la acción neuroléptica.'
      },
      {
        name: 'Haloperidol',
        smiles: 'O=C(CCCN1CCC(O)(c2ccc(Cl)cc2)CC1)c1ccc(F)cc1',
        formula: 'C21H23ClFNO2',
        mw: 375.87,
        logP: 4.43,
        hbd: 1,
        hba: 3,
        tpsa: 40.54,
        rotBonds: 6,
        role: 'Prototipo de las butirofenonas: 4-[4-(4-clorofenil)-4-hidroxipiperidino]-4\'-fluorobutirofenona. Antagonista D2 de alta potencia y escasa acción sobre otros receptores: poco sedante e hipotensor, muchos efectos extrapiramidales.'
      },
      {
        name: '4-(4-Clorofenil)piperidin-4-ol',
        smiles: 'OC1(c2ccc(Cl)cc2)CCNCC1',
        formula: 'C11H14ClNO',
        mw: 211.69,
        logP: 1.91,
        hbd: 2,
        hba: 2,
        tpsa: 32.26,
        rotBonds: 1,
        role: 'Fragmento 4-aril-4-piperidinol del haloperidol. En la síntesis: tetrahidropiridina (QFDOS-161) + HBr/AcOH (adición Markovnikov del acetato o bromuro) e hidrólisis con NaOH.'
      },
      {
        name: '4-Cloro-4\'-fluorobutirofenona',
        smiles: 'O=C(CCCCl)c1ccc(F)cc1',
        formula: 'C10H10ClFO',
        mw: 200.64,
        logP: 3.03,
        hbd: 0,
        hba: 1,
        tpsa: 17.07,
        rotBonds: 4,
        role: 'Agente alquilante común a casi todas las butirofenonas (haloperidol, droperidol, trifluperidol). Se obtiene por Friedel-Crafts del fluorobenceno con cloruro de 4-clorobutanoílo.'
      },
      {
        name: 'alfa-Metil-p-cloroestireno',
        smiles: 'C=C(C)c1ccc(Cl)cc1',
        formula: 'C9H9Cl',
        mw: 152.62,
        logP: 3.37,
        hbd: 0,
        hba: 0,
        tpsa: 0,
        rotBonds: 1,
        role: 'Alqueno de partida de la síntesis del haloperidol. Reacciona con formaldehído y NH4Cl (catión iminio CH2=NH2+): adición electrófila al alqueno que recuerda a la reacción de Mannich, segunda adición de formaldehído y ciclación a…'
      },
      {
        name: '4-(4-Clorofenil)-1,2,3,6-tetrahidropiridina',
        smiles: 'Clc1ccc(C2=CCNCC2)cc1',
        formula: 'C11H12ClN',
        mw: 193.68,
        logP: 2.72,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 1,
        role: 'Intermedio del haloperidol (vía Mannich/Prins). Mismo tipo de anillo que el droperidol conserva en el fármaco final.'
      },
      {
        name: 'Droperidol',
        smiles: 'O=C(CCCN1CC=C(n2c(=O)[nH]c3ccccc32)CC1)c1ccc(F)cc1',
        formula: 'C22H22FN3O2',
        mw: 379.44,
        logP: 3.68,
        hbd: 1,
        hba: 3,
        tpsa: 58.1,
        rotBonds: 6,
        role: 'Butirofenona en la que el 4-arilpiperidinol se sustituye por una 4-(2-oxobencimidazolinil)-1,2,3,6-tetrahidropiridina. Neuroléptico de acción corta y antiemético; en anestesia (neuroleptoanalgesia con fentanilo).'
      },
      {
        name: 'Pimozida',
        smiles: 'O=c1[nH]c2ccccc2n1C1CCN(CCCC(c2ccc(F)cc2)c2ccc(F)cc2)CC1',
        formula: 'C28H29F2N3O',
        mw: 461.56,
        logP: 5.86,
        hbd: 1,
        hba: 2,
        tpsa: 41.03,
        rotBonds: 7,
        role: 'Difenilbutilpiperidina: el carbonilo de la butirofenona se sustituye por un segundo anillo p-fluorofenilo, demostrando que la cetona no es imprescindible. Conserva el bencimidazolona-piperidina del droperidol.'
      },
      {
        name: 'Trifluperidol',
        smiles: 'O=C(CCCN1CCC(O)(c2cccc(C(F)(F)F)c2)CC1)c1ccc(F)cc1',
        formula: 'C22H23F4NO2',
        mw: 409.42,
        logP: 4.79,
        hbd: 1,
        hba: 3,
        tpsa: 40.54,
        rotBonds: 6,
        role: 'Análogo del haloperidol con 3-CF3-fenilo en lugar de 4-clorofenilo en el piperidinol. Más potente.'
      },
      {
        name: 'orto-Metoxiprocainamida',
        smiles: 'CCN(CC)CCNC(=O)c1ccc(N)cc1OC',
        formula: 'C14H23N3O2',
        mw: 265.36,
        logP: 1.35,
        hbd: 2,
        hba: 4,
        tpsa: 67.59,
        rotBonds: 7,
        role: 'Procainamida con 2-OMe. Mostró, además de la acción anestésica local esperada, una notable actividad antiemética. Cabeza de serie de las ortopramidas.'
      },
      {
        name: 'Metoclopramida',
        smiles: 'CCN(CC)CCNC(=O)c1cc(Cl)c(N)cc1OC',
        formula: 'C14H22ClN3O2',
        mw: 299.8,
        logP: 2,
        hbd: 2,
        hba: 4,
        tpsa: 67.59,
        rotBonds: 7,
        role: '4-Amino-5-cloro-2-metoxi-N-(2-dietilaminoetil)benzamida (Primperan). Antagonista D2 en la zona quimiorreceptora gatillo: antiemético potente, procinético (también agonista 5-HT4), anestésico local moderado.'
      },
      {
        name: 'Dopamina',
        smiles: 'NCCc1ccc(O)c(O)c1',
        formula: 'C8H11NO2',
        mw: 153.18,
        logP: 0.6,
        hbd: 3,
        hba: 3,
        tpsa: 66.48,
        rotBonds: 2,
        role: 'Protagonista del Tema 3 (misma molécula que QFDOS-008 y QFDOS-048, aquí con su contexto dopaminérgico).'
      },
      {
        name: 'L-DOPA (Levodopa)',
        smiles: 'N[C@@H](Cc1ccc(O)c(O)c1)C(=O)O',
        formula: 'C9H11NO4',
        mw: 197.19,
        logP: 0.05,
        hbd: 4,
        hba: 4,
        tpsa: 103.78,
        rotBonds: 3,
        role: 'Misma molécula que QFDOS-047, aquí como antiparkinsoniano. Profármaco de la dopamina: el resto aminoácido la hace sustrato del transportador LAT1, que la lleva a través de la mucosa intestinal y de la BHE;'
      },
      {
        name: 'Carbidopa',
        smiles: 'C[C@@](Cc1ccc(O)c(O)c1)(NN)C(=O)O',
        formula: 'C10H14N2O4',
        mw: 226.23,
        logP: -0.05,
        hbd: 5,
        hba: 5,
        tpsa: 115.81,
        rotBonds: 4,
        role: 'Misma molécula que QFDOS-094. Inhibidor de la dopa-descarboxilasa periférica (Sinemet con levodopa): análogo α-hidrazínico de la α-metildopa cuya hidrazina forma una hidrazona con el piridoxal fosfato de la AADC.'
      },
      {
        name: 'Olanzapina',
        smiles: 'Cc1cc2c(s1)Nc3ccccc3N=C2N4CCN(CC4)C',
        role: 'Antipsicótico atípico tienobenzodiazepínico D2/5-HT2A',
        mw: 312.43,
        logP: 2.80,
        hbd: 1,
        hba: 3,
        tpsa: 36.6,
        rotBonds: 1
      }
    ],
    attachments: [
      {
        id: 'att-t03-generador-estructuras',
        title: 'Generador de estructuras del Tema 3 (RDKit · Python): regenera CSV, XLSX, imágenes y figuras QFDOS-127 a 169',
        type: 'data',
        url: 'estructuras/tema3/generar_tema3_completo.py',
        size: '40 KB',
        date: '06/10/2026',
        soloDocente: true
      }
    ],
    testQuestions: TEMA3_MODELO_1_TEST_QUESTIONS,
    // 15 flashcards de los apuntes + 5 de ampliación sacadas de exámenes de otros profesores
    flashcardsDisponibles: true,
    flashcards: TEMA3_FLASHCARDS
  },
  {
    id: 'tema-04',
    number: 'Tema 04',
    title: 'Sistema Serotoninérgico',
    subtitle: 'Agonistas 5-HT1B/1D (Triptanes), Inhibidores de Recaptación (ISRS) y Antagonistas 5-HT3 (Setrones)',
    description: 'Diversidad de subtipos de receptores 5-HT (receptores acoplados a proteínas G e ionotrópico 5-HT3). Fármacos antimigrañosos: de los alcaloides del cornezuelo a los triptanes agonistas selectivos 5-HT1B/1D. Antidepresivos inhibidores selectivos de la recaptación de serotonina (ISRS: fluoxetina, citalopram, sertralina). Antieméticos antagonistas 5-HT3 en quimioterapia (ondansetrón, granisetrón).',
    keyConcepts: [
      'Subfamilias de receptores 5-HT (5-HT1 a 5-HT7)',
      'Estructura del núcleo indol y SAR de triptanes (Sumatriptán, Zolmitriptán)',
      'Transportador SERT e inhibidores selectivos (ISRS)',
      'Receptor ionotrópico 5-HT3 y antagonistas setrones (Ondansetrón)',
      'Efectos procinéticos mediados por receptores 5-HT4'
    ],
    slideCount: 48,
    pdbTargetId: '6G79',
    targetName: 'Transportador Humano de Serotonina (SERT) unido a Paroxetina',
    status: 'Próximamente',
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 04: Diapositivas Oficiales Sistema Serotoninérgico.pdf',
    notesPdfUrl: '',
    notesPdfName: 'Tema 04: Apuntes Magistrales de Triptanes e ISRS.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/5U9Qm71Ry3ERbu8Vl9hTh4?si=uBVreUMgQaSg1W_fzNXFRg',
    videoPodcastUrl: 'https://open.spotify.com/episode/5U9Qm71Ry3ERbu8Vl9hTh4?si=uBVreUMgQaSg1W_fzNXFRg',
    audioPodcastUrl: 'audio/podcast_serotoninergicos.mp3',
    audioPodcastName: 'Podcast de Audio 04: Serotonina y Sistema Serotoninérgico (Audio MP3 · 9 min)',
    // 71 compuestos del Tema 4 (QFDOS-170 a 240), generados desde public/estructuras/tema4/propiedades_qfdos.csv
    drugs: [
      {
        name: 'o-Nitrotolueno',
        smiles: 'Cc1ccccc1[N+](=O)[O-]',
        formula: 'C7H7NO2',
        mw: 137.14,
        logP: 1.9,
        hbd: 0,
        hba: 2,
        tpsa: 43.14,
        rotBonds: 1,
        role: 'Material de partida de la síntesis de la imipramina. El metilo en orto al nitro es ácido: el carbanión bencílico deslocaliza la carga sobre el grupo nitro. Con EtONa y aire se oxida a radical, que dimeriza a 2,2\'-dinitrobibencilo.'
      },
      {
        name: '2,2\'-Dinitrobibencilo',
        smiles: '[O-][N+](=O)c1ccccc1CCc1ccccc1[N+](=O)[O-]',
        formula: 'C14H12N2O4',
        mw: 272.26,
        logP: 3.29,
        hbd: 0,
        hba: 4,
        tpsa: 86.28,
        rotBonds: 5,
        role: 'Dímero del radical o-nitrobencilo. Se reduce con H₂/PtO₂ a la diamina.'
      },
      {
        name: '2,2\'-Diaminobibencilo',
        smiles: 'Nc1ccccc1CCc1ccccc1N',
        formula: 'C14H16N2',
        mw: 212.3,
        logP: 2.64,
        hbd: 2,
        hba: 2,
        tpsa: 52.04,
        rotBonds: 3,
        role: 'Diamina que cicla con H₃PO₄ a 300 °C (pérdida de NH₃) para dar el iminodibencilo.'
      },
      {
        name: 'Iminodibencilo',
        smiles: 'C1Cc2ccccc2Nc2ccccc21',
        formula: 'C14H13N',
        mw: 195.26,
        logP: 3.53,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 0,
        role: 'Núcleo tricíclico de la imipramina. El NH (diarilamina, poco básico) se desprotona con NaNH₂ y se alquila con 3-cloro-N,N-dimetilpropilamina.'
      },
      {
        name: '3-Cloro-N,N-dimetilpropilamina',
        smiles: 'CN(C)CCCCl',
        formula: 'C5H12ClN',
        mw: 121.61,
        logP: 1.18,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 3,
        role: 'Aporta la cadena de tres carbonos con amina terciaria, la misma de la clorpromazina.'
      },
      {
        name: 'Imipramina',
        smiles: 'CN(C)CCCN1c2ccccc2CCc2ccccc21',
        formula: 'C19H24N2',
        mw: 280.42,
        logP: 3.88,
        hbd: 0,
        hba: 2,
        tpsa: 6.48,
        rotBonds: 4,
        role: 'Prototipo de los antidepresivos tricíclicos. Isóstero de la clorpromazina: el puente -S- de la fenotiazina se sustituye por -CH₂-CH₂- y se pierde el Cl. Inhibe la recaptación de 5-HT y NA. Su N-desmetilación hepática da desipramina, también activa. España: Tofranil (CIMA).'
      },
      {
        name: 'Clorpromazina',
        smiles: 'CN(C)CCCN1c2ccccc2Sc2ccc(Cl)cc21',
        formula: 'C17H19ClN2S',
        mw: 318.87,
        logP: 4.89,
        hbd: 0,
        hba: 3,
        tpsa: 6.48,
        rotBonds: 4,
        role: 'Repetida del Tema 3 (QFDOS-146) con notas propias: punto de partida del diseño de la imipramina. España: Largactil.'
      },
      {
        name: 'Desipramina',
        smiles: 'CNCCCN1c2ccccc2CCc2ccccc21',
        formula: 'C18H22N2',
        mw: 266.39,
        logP: 3.53,
        hbd: 1,
        hba: 2,
        tpsa: 15.27,
        rotBonds: 4,
        role: 'Metabolito N-desmetilado de la imipramina. Más selectiva por el transportador de noradrenalina. Sin registro en CIMA; en EE. UU. sigue comercializada (Norpramin y genéricos).'
      },
      {
        name: 'Opipramol',
        smiles: 'OCCN1CCN(CCCN2c3ccccc3C=Cc3ccccc32)CC1',
        formula: 'C23H29N3O',
        mw: 363.51,
        logP: 3.31,
        hbd: 1,
        hba: 4,
        tpsa: 29.95,
        rotBonds: 6,
        role: 'Doble enlace C10=C11 en el puente y cadena de hidroxietilpiperazina (como la de la flufenazina). No inhibe de forma relevante la recaptación: actúa sobre receptores sigma y se usa como ansiolítico. Sin registro en CIMA ni en la FDA; comercializado en Alemania y Europa central (Insidon).'
      },
      {
        name: 'Amitriptilina',
        smiles: 'CN(C)CCC=C1c2ccccc2CCc2ccccc21',
        formula: 'C20H23N',
        mw: 277.41,
        logP: 4.17,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 3,
        role: 'Sustitución isostérica del N cíclico de la imipramina por un carbono sp² (grupo metilideno): la cadena sale de un doble enlace exocíclico. Hoy se usa sobre todo en dolor neuropático y profilaxis de migraña.'
      },
      {
        name: 'Isoniazida',
        smiles: 'NNC(=O)c1ccncc1',
        formula: 'C6H7N3O',
        mw: 137.14,
        logP: -0.31,
        hbd: 2,
        hba: 3,
        tpsa: 68.01,
        rotBonds: 1,
        role: 'Tuberculostático del que deriva la iproniazida. En uso (Cemidon B6, Rifinah, Tisobrif).'
      },
      {
        name: 'Iproniazida',
        smiles: 'CC(C)NNC(=O)c1ccncc1',
        formula: 'C9H13N3O',
        mw: 179.22,
        logP: 0.72,
        hbd: 2,
        hba: 3,
        tpsa: 54.02,
        rotBonds: 3,
        role: 'N\'-isopropil derivado de la isoniazida. Su efecto euforizante en tuberculosos llevó al primer IMAO antidepresivo. Retirada por hepatotoxicidad (EE. UU., 1961). Sin registros en CIMA ni en la FDA.'
      },
      {
        name: 'Pargilina',
        smiles: 'CN(CC#C)Cc1ccccc1',
        formula: 'C11H13N',
        mw: 159.23,
        logP: 1.75,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 3,
        role: 'N-metil-N-propargilbencilamina, prototipo de las 2-propinilaminas. El grupo propargilo forma un aducto covalente con el FAD de la MAO. Se usó como antihipertensivo (Eutonyl); hoy no figura en CIMA ni en Drugs@FDA.'
      },
      {
        name: 'Clorgilina',
        smiles: 'CN(CCCOc1ccc(Cl)cc1Cl)CC#C',
        formula: 'C13H15Cl2NO',
        mw: 272.18,
        logP: 3.33,
        hbd: 0,
        hba: 2,
        tpsa: 12.47,
        rotBonds: 6,
        role: 'Inhibidor irreversible y selectivo de la MAO-A. No llegó a comercializarse: es la herramienta farmacológica que define la MAO-A (y la selegilina, la MAO-B). El borrador decía que «se emplea como antidepresivo»: corregido.'
      },
      {
        name: 'Meclobemida',
        smiles: 'O=C(NCCN1CCOCC1)c1ccc(Cl)cc1',
        formula: 'C13H17ClN2O2',
        mw: 268.74,
        logP: 1.4,
        hbd: 1,
        hba: 3,
        tpsa: 41.57,
        rotBonds: 4,
        role: '4-Cloro-N-(2-morfolinoetil)benzamida. La imagen del borrador ponía F en lugar de Cl: corregido. Inhibidor reversible de la MAO-A: la tiramina de la dieta desplaza al inhibidor y el riesgo de crisis hipertensiva es mucho menor. España: Manerix 150 y 300 mg (CIMA). No autorizada en EE. UU.'
      },
      {
        name: 'Tiramina',
        smiles: 'NCCc1ccc(O)cc1',
        formula: 'C8H11NO',
        mw: 137.18,
        logP: 0.89,
        hbd: 2,
        hba: 2,
        tpsa: 46.25,
        rotBonds: 2,
        role: 'Amina presora de quesos curados, embutidos y vino. Sustrato de MAO-A y MAO-B. Con un IMAO irreversible no se degrada en el intestino, libera noradrenalina y produce la crisis hipertensiva del «efecto queso».'
      },
      {
        name: 'L-Triptófano',
        smiles: 'N[C@@H](Cc1c[nH]c2ccccc12)C(=O)O',
        formula: 'C11H12N2O2',
        mw: 204.23,
        logP: 1.12,
        hbd: 3,
        hba: 2,
        tpsa: 79.11,
        rotBonds: 3,
        role: 'Precursor de la serotonina. La triptófano hidroxilasa (TPH, dependiente de tetrahidrobiopterina) es la etapa limitante.'
      },
      {
        name: '5-Hidroxi-L-triptófano',
        smiles: 'N[C@@H](Cc1c[nH]c2ccc(O)cc12)C(=O)O',
        formula: 'C11H12N2O3',
        mw: 220.23,
        logP: 0.83,
        hbd: 4,
        hba: 3,
        tpsa: 99.34,
        rotBonds: 3,
        role: 'Producto de la TPH. Lo descarboxila la descarboxilasa de L-aminoácidos aromáticos (AADC), la misma enzima que convierte la L-DOPA en dopamina (Tema 3).'
      },
      {
        name: 'Serotonina',
        smiles: 'NCCc1c[nH]c2ccc(O)cc12',
        formula: 'C10H12N2O',
        mw: 176.22,
        logP: 1.37,
        hbd: 3,
        hba: 2,
        tpsa: 62.04,
        rotBonds: 2,
        role: '5-Hidroxitriptamina. Cerca del 90 % está fuera del SNC, en las células enterocromafines del intestino, y las plaquetas la captan y almacenan. Siete familias de receptores (5-HT1 a 5-HT7); todas son GPCR salvo 5-HT3, que es un canal iónico.'
      },
      {
        name: 'Ácido 5-hidroxiindolacético',
        smiles: 'OC(=O)Cc1c[nH]c2ccc(O)cc12',
        formula: 'C10H9NO3',
        mw: 191.19,
        logP: 1.5,
        hbd: 3,
        hba: 2,
        tpsa: 73.32,
        rotBonds: 2,
        role: 'Metabolito principal de la serotonina: desaminación oxidativa por MAO-A al aldehído y oxidación por aldehído deshidrogenasa. Su excreción urinaria es el marcador de los tumores carcinoides.'
      },
      {
        name: 'N-Acetilserotonina',
        smiles: 'CC(=O)NCCc1c[nH]c2ccc(O)cc12',
        formula: 'C12H14N2O2',
        mw: 218.26,
        logP: 1.55,
        hbd: 3,
        hba: 2,
        tpsa: 65.12,
        rotBonds: 3,
        role: 'Producto de la arilalquilamina N-acetiltransferasa (AANAT) en la glándula pineal. La estructura que el borrador rotulaba como melatonina era esta: le falta la O-metilación.'
      },
      {
        name: 'Melatonina',
        smiles: 'COc1ccc2[nH]cc(CCNC(C)=O)c2c1',
        formula: 'C13H16N2O2',
        mw: 232.28,
        logP: 1.86,
        hbd: 2,
        hba: 2,
        tpsa: 54.12,
        rotBonds: 4,
        role: 'N-Acetil-5-metoxitriptamina: N-acetilación (AANAT) y después O-metilación del 5-OH (acetilserotonina O-metiltransferasa, ASMT/HIOMT). Medicamento en la UE: Circadin (insomnio en mayores de 55 años) y Slenyto (pediatría); en EE. UU. es suplemento.'
      },
      {
        name: 'Fluoxetina',
        smiles: 'CNCCC(Oc1ccc(cc1)C(F)(F)F)c1ccccc1',
        formula: 'C17H18F3NO',
        mw: 309.33,
        logP: 4.44,
        hbd: 1,
        hba: 2,
        tpsa: 21.26,
        rotBonds: 6,
        pdbId: '6G79',
        role: 'Prozac (Lilly, 1987 en EE. UU.), racémica. El CF₃ en para del ariloxi da selectividad por SERT; su metabolito N-desmetilado (norfluoxetina) tiene semivida de 1-2 semanas.'
      },
      {
        name: 'Citalopram',
        smiles: 'CN(C)CCCC1(OCc2cc(C#N)ccc21)c1ccc(F)cc1',
        formula: 'C20H21FN2O',
        mw: 324.4,
        logP: 3.81,
        hbd: 0,
        hba: 3,
        tpsa: 36.26,
        rotBonds: 5,
        role: 'Racémico. Prolonga el QT de forma dosis-dependiente: desde 2011 (FDA y AEMPS) dosis máxima 40 mg/día y 20 mg/día en mayores de 65 años o con insuficiencia hepática.'
      },
      {
        name: 'Escitalopram',
        smiles: 'CN(C)CCC[C@]1(OCc2cc(C#N)ccc21)c1ccc(F)cc1',
        formula: 'C20H21FN2O',
        mw: 324.4,
        logP: 3.81,
        hbd: 0,
        hba: 3,
        tpsa: 36.26,
        rotBonds: 5,
        role: 'Enantiómero (S) del citalopram: ejemplo de cambio quiral («chiral switch»). Añadido en 2026/27; no estaba en el borrador.'
      },
      {
        name: 'Sertralina',
        smiles: 'CN[C@H]1CC[C@H](C2=CC=CC=C12)C3=CC(=C(C=C3)Cl)Cl',
        formula: 'C17H17Cl2N',
        mw: 306.24,
        logP: 5.18,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 2,
        role: '(1S,4S)-Sertralina, isómero cis. Fenilalquilamina con la cadena cerrada en un anillo de tetralina; el 3,4-diclorofenilo da la afinidad por SERT.'
      },
      {
        name: 'Ergolina',
        smiles: 'C1C[C@H]2[C@@H](Cc3c[nH]c4cccc2c34)NC1',
        formula: 'C14H16N2',
        mw: 212.3,
        logP: 2.56,
        hbd: 2,
        hba: 1,
        tpsa: 27.82,
        rotBonds: 0,
        role: 'Esqueleto tetracíclico de los alcaloides del cornezuelo. Contiene una triptamina rígida (por eso se une a receptores 5-HT) y una feniletilamina (receptores dopaminérgicos y adrenérgicos).'
      },
      {
        name: 'LSD (lisergida)',
        smiles: 'CCN(CC)C(=O)[C@H]1CN([C@@H]2CC3=CNC4=CC=CC(=C34)C2=C1)C',
        formula: 'C20H25N3O',
        mw: 323.44,
        logP: 2.91,
        hbd: 1,
        hba: 2,
        tpsa: 39.34,
        rotBonds: 3,
        role: '(5R,8R). Dietilamida: el borrador dibujaba una dimetilamida (CONMe₂), corregido. Agonista 5-HT2A, alucinógeno. Sin uso médico autorizado; el MM120 (tartrato de LSD, MindMed) está en fase 3 en ansiedad generalizada con designación de terapia innovadora de la FDA (marzo de 2024).'
      },
      {
        name: 'Metisergida',
        smiles: 'CC[C@@H](CO)NC(=O)[C@H]1CN([C@@H]2CC3=CN(C4=CC=CC(=C34)C2=C1)C)C',
        formula: 'C21H27N3O2',
        mw: 353.47,
        logP: 1.94,
        hbd: 2,
        hba: 3,
        tpsa: 57.5,
        rotBonds: 4,
        role: 'N1-metil y amida de (S)-2-aminobutanol. Antagonista 5-HT2 y, a través de su metabolito metilergometrina, agonista 5-HT1. Profilaxis de la migraña. Fibrosis retroperitoneal, pleural y valvular: la EMA restringió su uso en 2014 (art. 31). Sin registro en CIMA ni en Drugs@FDA.'
      },
      {
        name: '5-Carboxamidotriptamina (5-CT)',
        smiles: 'NCCc1c[nH]c2ccc(C(N)=O)cc12',
        formula: 'C11H13N3O',
        mw: 203.24,
        logP: 0.77,
        hbd: 3,
        hba: 2,
        tpsa: 84.9,
        rotBonds: 3,
        role: 'El OH de la serotonina se sustituye por carboxamida: potente pero no selectiva (hipotensión por 5-HT7 y otros subtipos).'
      },
      {
        name: '5-(N-Metilcarbamoilmetil)triptamina',
        smiles: 'CNC(=O)Cc1ccc2[nH]cc(CCN)c2c1',
        formula: 'C13H17N3O',
        mw: 231.3,
        logP: 0.96,
        hbd: 3,
        hba: 2,
        tpsa: 70.91,
        rotBonds: 4,
        role: 'Un CH₂ entre el indol y la amida, con N-metilo: gana selectividad 5-HT1B/1D, pero no tiene biodisponibilidad oral.'
      },
      {
        name: 'N,N-Didesmetilsumatriptán',
        smiles: 'CNS(=O)(=O)Cc1ccc2[nH]cc(CCN)c2c1',
        formula: 'C12H17N3O2S',
        mw: 267.35,
        logP: 0.72,
        hbd: 3,
        hba: 3,
        tpsa: 87.98,
        rotBonds: 5,
        role: 'La sulfonamida (N-metilsulfamoilmetilo) es el bioisóstero de la amida. Selectivo, pero la amina primaria se desamina rápido por la MAO-A. También es el intermedio de síntesis tras reducir el nitrilo.'
      },
      {
        name: 'Sumatriptán',
        smiles: 'CNS(=O)(=O)Cc1ccc2[nH]cc(CCN(C)C)c2c1',
        formula: 'C14H21N3O2S',
        mw: 295.41,
        logP: 1.32,
        hbd: 2,
        hba: 3,
        tpsa: 65.2,
        rotBonds: 6,
        role: 'Primer triptán (Glaxo, 1991). La N,N-dimetilamina reduce la desaminación. Biodisponibilidad oral baja (≈14 %); también vía subcutánea e intranasal.'
      },
      {
        name: 'Zolmitriptán',
        smiles: 'CN(C)CCc1c[nH]c2ccc(C[C@H]3COC(=O)N3)cc12',
        formula: 'C16H21N3O2',
        mw: 287.36,
        logP: 1.92,
        hbd: 2,
        hba: 3,
        tpsa: 57.36,
        rotBonds: 5,
        role: '(S)-Oxazolidinona en posición 5. Más lipófilo que el sumatriptán y mejor biodisponibilidad oral (≈40 %).'
      },
      {
        name: 'Almotriptán',
        smiles: 'CN(C)CCc1c[nH]c2ccc(CS(=O)(=O)N3CCCC3)cc12',
        formula: 'C17H25N3O2S',
        mw: 335.47,
        logP: 2.2,
        hbd: 1,
        hba: 3,
        tpsa: 56.41,
        rotBonds: 6,
        role: 'Almirall (España). Sulfonamida terciaria con pirrolidina. Biodisponibilidad oral cercana al 70 % (ficha técnica de Almogran), de las más altas del grupo junto con el naratriptán. Almogran y genéricos en CIMA.'
      },
      {
        name: 'Lasmiditán',
        smiles: 'CN1CCC(CC1)C(=O)c1cccc(NC(=O)c2c(F)cc(F)cc2F)n1',
        formula: 'C19H18F3N3O2',
        mw: 377.37,
        logP: 3.28,
        hbd: 1,
        hba: 4,
        tpsa: 62.3,
        rotBonds: 4,
        role: 'Agonista 5-HT1F sin indol ni actividad vasoconstrictora: alternativa a los triptanes en pacientes cardiovasculares. UE y España: Rayvow (autorizado en 2022). Produce mareo y somnolencia: no conducir en 8 h. Añadido en 2026/27.'
      },
      {
        name: 'Fenilhidrazina',
        smiles: 'NNc1ccccc1',
        formula: 'C6H8N2',
        mw: 108.14,
        logP: 0.97,
        hbd: 2,
        hba: 2,
        tpsa: 38.05,
        rotBonds: 1,
        role: 'Reactivo de la síntesis de indoles de Fischer: con un aldehído o cetona forma la fenilhidrazona.'
      },
      {
        name: '4-Amino-N-metilbencenometanosulfonamida',
        smiles: 'CNS(=O)(=O)Cc1ccc(N)cc1',
        formula: 'C8H12N2O2S',
        mw: 200.26,
        logP: 0.32,
        hbd: 2,
        hba: 3,
        tpsa: 72.19,
        rotBonds: 3,
        role: 'Anilina de partida del sumatriptán, con el grupo N-metilsulfamoilmetilo en para.'
      },
      {
        name: '4-Hidrazino-N-metilbencenometanosulfonamida',
        smiles: 'CNS(=O)(=O)Cc1ccc(NN)cc1',
        formula: 'C8H13N3O2S',
        mw: 215.28,
        logP: 0.02,
        hbd: 3,
        hba: 4,
        tpsa: 84.22,
        rotBonds: 4,
        role: 'Diazotación (HNO₂) y reducción de la sal de diazonio con SnCl₂.'
      },
      {
        name: '3-Cianopropanal',
        smiles: 'O=CCCC#N',
        formula: 'C4H5NO',
        mw: 83.09,
        logP: 0.49,
        hbd: 0,
        hba: 2,
        tpsa: 40.86,
        rotBonds: 2,
        role: 'Aporta los dos carbonos C2-C3 del indol y el CH₂CN que se reduce a la cadena etilamínica.'
      },
      {
        name: 'Hidrazona del sumatriptán',
        smiles: 'CNS(=O)(=O)Cc1ccc(NN=CCCC#N)cc1',
        formula: 'C12H16N4O2S',
        mw: 280.35,
        logP: 1.44,
        hbd: 2,
        hba: 5,
        tpsa: 94.35,
        rotBonds: 7,
        role: 'Fenilhidrazona que, en medio ácido, sufre la transposición sigmatrópica [3,3] de Fischer.'
      },
      {
        name: '5-(N-Metilsulfamoilmetil)indol-3-acetonitrilo',
        smiles: 'CNS(=O)(=O)Cc1ccc2[nH]cc(CC#N)c2c1',
        formula: 'C12H13N3O2S',
        mw: 263.32,
        logP: 1.28,
        hbd: 2,
        hba: 3,
        tpsa: 85.75,
        rotBonds: 4,
        role: 'Indol formado en la ciclación de Fischer. La reducción del nitrilo (H₂) da la amina primaria (QFDOS-201), que la aminación reductora con HCHO/NaBH₄ convierte en sumatriptán.'
      },
      {
        name: '8-OH-DPAT',
        smiles: 'CCCN(CCC)C1CCc2cccc(O)c2C1',
        formula: 'C16H25NO',
        mw: 247.38,
        logP: 3.37,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 5,
        role: 'Agonista 5-HT1A completo de referencia, con afinidad nanomolar. También agonista 5-HT7. Herramienta farmacológica, sin uso clínico.'
      },
      {
        name: 'Buspirona',
        smiles: 'O=C1CC2(CCCC2)CC(=O)N1CCCCN1CCN(c2ncccn2)CC1',
        formula: 'C21H31N5O2',
        mw: 385.51,
        logP: 2.09,
        hbd: 0,
        hba: 6,
        tpsa: 69.64,
        rotBonds: 6,
        role: 'Pirimidinilpiperazina unida por un puente de cuatro carbonos a una imida (8-azaspiro[4.5]decano-7,9-diona). El borrador omitía los dos C=O de la imida: corregido. Ansiolítico sin sedación ni dependencia, de inicio lento. Antagonista débil D2 presináptico (no agonista). Sin registro en CIMA; en EE. UU. genéricos.'
      },
      {
        name: 'Ipsapirona',
        smiles: 'O=C1c2ccccc2S(=O)(=O)N1CCCCN1CCN(c2ncccn2)CC1',
        formula: 'C19H23N5O3S',
        mw: 401.49,
        logP: 1.22,
        hbd: 0,
        hba: 7,
        tpsa: 86.71,
        rotBonds: 6,
        role: 'Misma pirimidinilpiperazina y puente de cuatro carbonos; la imida se cambia por sacarina. No llegó a comercializarse.'
      },
      {
        name: '1-(2-Pirimidinil)piperazina (1-PP)',
        smiles: 'C1CN(CCN1)c1ncccn1',
        formula: 'C8H12N4',
        mw: 164.21,
        logP: -0.11,
        hbd: 1,
        hba: 4,
        tpsa: 41.05,
        rotBonds: 1,
        role: 'Metabolito activo de buspirona e ipsapirona (N-desalquilación). Antagonista α2-adrenérgico: explica parte de los efectos noradrenérgicos de la buspirona.'
      },
      {
        name: 'Cocaína',
        smiles: 'CN1[C@H]2CC[C@@H]1[C@H]([C@H](C2)OC(=O)C3=CC=CC=C3)C(=O)OC',
        formula: 'C17H21NO4',
        mw: 303.36,
        logP: 1.87,
        hbd: 0,
        hba: 5,
        tpsa: 55.84,
        rotBonds: 3,
        role: 'Antagonista 5-HT3 débil (Fozard y cols., 1979): cabeza de serie de los setrones. Sustancia controlada; en EE. UU. existe una solución nasal tópica al 4 % para anestesia local (Goprelto). No figura como medicamento en CIMA.'
      },
      {
        name: 'Tropina',
        smiles: 'CN1[C@@H]2CC[C@H]1C[C@H](C2)O',
        formula: 'C8H15NO',
        mw: 141.21,
        logP: 0.6,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 0,
        role: 'Tropan-3α-ol (endo). Es el alcohol del tropisetrón; la cocaína deriva en cambio de la ecgonina, que lleva además el CO₂Me en C2.'
      },
      {
        name: 'Tropisetrón',
        smiles: 'CN1[C@@H]2CC[C@H]1C[C@H](C2)OC(=O)c1c[nH]c2ccccc12',
        formula: 'C17H20N2O2',
        mw: 284.36,
        logP: 2.95,
        hbd: 1,
        hba: 3,
        tpsa: 45.33,
        rotBonds: 2,
        role: 'Éster del ácido indol-3-carboxílico con tropina. El borrador conservaba el CO₂Me de la cocaína: corregido. Sin registro en CIMA ni aprobación de la FDA; retirado en Irlanda (2000) y mantenido en algunos países europeos (Navoban).'
      },
      {
        name: 'Granisetrón',
        smiles: 'CN1[C@@H]2CCC[C@H]1C[C@H](C2)NC(=O)c1nn(C)c2ccccc12',
        formula: 'C18H24N4O',
        mw: 312.42,
        logP: 2.32,
        hbd: 1,
        hba: 3,
        tpsa: 50.16,
        rotBonds: 2,
        role: 'Amida del ácido 1-metilindazol-3-carboxílico con 9-metil-9-azabiciclo[3.3.1]nonan-3-amina endo (homólogo superior del tropano). Oral, IV y parche transdérmico.'
      },
      {
        name: 'Ondansetrón',
        smiles: 'Cc1nccn1CC1CCc2c(C1=O)c1ccccc1n2C',
        formula: 'C18H19N3O',
        mw: 293.37,
        logP: 3.13,
        hbd: 0,
        hba: 2,
        tpsa: 39.82,
        rotBonds: 2,
        role: 'Racémico. Base de Mannich de la N-metiltetrahidrocarbazolona con HCHO, con el 2-metilimidazol como nucleófilo (en realidad, adición de Michael del imidazol a la metilencetona formada). La FDA retiró en 2012 la dosis IV única de 32 mg por prolongación del QT.'
      },
      {
        name: 'Palonosetrón',
        smiles: 'O=C1N([C@@H]2CN3CCC2CC3)C[C@H]2CCCc3cccc1c32',
        formula: 'C19H24N2O',
        mw: 296.41,
        logP: 2.66,
        hbd: 0,
        hba: 2,
        tpsa: 23.55,
        rotBonds: 1,
        role: '(3aS,3S). Quinuclidina y lactama tricíclica rígida. Semivida de unas 40 h y eficacia en la fase tardía de la emesis. Añadido en 2026/27.'
      },
      {
        name: 'Metoclopramida',
        smiles: 'CCN(CC)CCNC(=O)c1cc(Cl)c(N)cc1OC',
        formula: 'C14H22ClN3O2',
        mw: 299.8,
        logP: 2.0,
        hbd: 2,
        hba: 4,
        tpsa: 67.59,
        rotBonds: 7,
        role: 'Repetida del Tema 3. Su componente antagonista 5-HT3 (a dosis altas) inspiró la búsqueda de antagonistas 5-HT3 puros. EMA (2013): máximo 5 días y 0,5 mg/kg/día.'
      },
      {
        name: '9-Metil-1,2,3,9-tetrahidro-4H-carbazol-4-ona',
        smiles: 'Cn1c2ccccc2c2C(=O)CCCc21',
        formula: 'C13H13NO',
        mw: 199.25,
        logP: 2.7,
        hbd: 0,
        hba: 1,
        tpsa: 22.0,
        rotBonds: 0,
        role: 'Cetona de partida del ondansetrón.'
      },
      {
        name: '2-Metilimidazol',
        smiles: 'Cc1ncc[nH]1',
        formula: 'C4H6N2',
        mw: 82.11,
        logP: 0.72,
        hbd: 1,
        hba: 1,
        tpsa: 28.68,
        rotBonds: 0,
        role: 'Nucleófilo que se incorpora en la etapa final de la síntesis del ondansetrón.'
      },
      {
        name: 'Ácido 2-(2-feniletil)benzoico (2)',
        smiles: 'OC(=O)c1ccccc1CCc1ccccc1',
        formula: 'C15H14O2',
        mw: 226.27,
        logP: 3.17,
        hbd: 1,
        hba: 1,
        tpsa: 37.3,
        rotBonds: 4,
        role: 'Material de partida del ejercicio 4.4.'
      },
      {
        name: 'Dibenzosuberona (3)',
        smiles: 'O=C1c2ccccc2CCc2ccccc21',
        formula: 'C15H12O',
        mw: 208.26,
        logP: 3.02,
        hbd: 0,
        hba: 1,
        tpsa: 17.07,
        rotBonds: 0,
        role: 'Acilación de Friedel-Crafts intramolecular con ácido polifosfórico.'
      },
      {
        name: '10-Bromodibenzosuberona (4)',
        smiles: 'O=C1c2ccccc2CC(Br)c2ccccc21',
        formula: 'C15H11BrO',
        mw: 287.16,
        logP: 3.91,
        hbd: 0,
        hba: 1,
        tpsa: 17.07,
        rotBonds: 0,
        role: 'Bromación bencílica radicalaria con NBS.'
      },
      {
        name: 'Dibenzosuberenona (5)',
        smiles: 'O=C1c2ccccc2C=Cc2ccccc21',
        formula: 'C15H10O',
        mw: 206.24,
        logP: 3.35,
        hbd: 0,
        hba: 1,
        tpsa: 17.07,
        rotBonds: 0,
        role: 'Eliminación E2 de HBr con Et₃N: aparece el doble enlace C10=C11.'
      },
      {
        name: '4-Cloro-1-metilpiperidina',
        smiles: 'CN1CCC(Cl)CC1',
        formula: 'C6H12ClN',
        mw: 133.62,
        logP: 1.32,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 0,
        role: 'Con Mg en éter forma el cloruro de 1-metilpiperidin-4-ilmagnesio.'
      },
      {
        name: 'Alcohol terciario (6)',
        smiles: 'CN1CCC(CC1)C1(O)c2ccccc2C=Cc2ccccc21',
        formula: 'C21H23NO',
        mw: 305.42,
        logP: 3.75,
        hbd: 1,
        hba: 2,
        tpsa: 23.47,
        rotBonds: 1,
        role: 'Adición del Grignard al carbonilo. La deshidratación en medio ácido da la ciproheptadina.'
      },
      {
        name: 'Ciproheptadina (1)',
        smiles: 'CN1CCC(CC1)=C1c2ccccc2C=Cc2ccccc21',
        formula: 'C21H21N',
        mw: 287.41,
        logP: 4.7,
        hbd: 0,
        hba: 1,
        tpsa: 3.24,
        rotBonds: 0,
        role: 'Antihistamínico H1 con actividad antagonista 5-HT2 y anticolinérgica. El enunciado del borrador le atribuía «actividad antidepresiva»: corregido. Ficha española (Periactin 4 mg): manifestaciones alérgicas y coadyuvante en anafilaxia; fuera de ficha, en el síndrome serotoninérgico.'
      },
      {
        name: 'Pirrolidina',
        smiles: 'C1CCNC1',
        formula: 'C4H9N',
        mw: 71.12,
        logP: 0.37,
        hbd: 1,
        hba: 1,
        tpsa: 12.03,
        rotBonds: 0,
        role: 'Nucleófilo que forma la sulfonamida terciaria.'
      },
      {
        name: 'Cloruro de (4-nitrofenil)metanosulfonilo',
        smiles: 'O=[N+]([O-])c1ccc(CS(=O)(=O)Cl)cc1',
        formula: 'C7H6ClNO4S',
        mw: 235.65,
        logP: 1.66,
        hbd: 0,
        hba: 4,
        tpsa: 77.28,
        rotBonds: 3,
        role: 'Electrófilo de la primera etapa.'
      },
      {
        name: 'Nitro-sulfonamida (16)',
        smiles: 'O=[N+]([O-])c1ccc(CS(=O)(=O)N2CCCC2)cc1',
        formula: 'C11H14N2O4S',
        mw: 270.31,
        logP: 1.52,
        hbd: 0,
        hba: 4,
        tpsa: 80.52,
        rotBonds: 4,
        role: 'Sulfonamida de pirrolidina.'
      },
      {
        name: 'Anilina (17)',
        smiles: 'Nc1ccc(CS(=O)(=O)N2CCCC2)cc1',
        formula: 'C11H16N2O2S',
        mw: 240.33,
        logP: 1.19,
        hbd: 1,
        hba: 3,
        tpsa: 63.4,
        rotBonds: 3,
        role: 'Reducción del nitro con H₂ / Ni Raney.'
      },
      {
        name: 'Sal de diazonio (18)',
        smiles: 'N#[N+]c1ccc(CS(=O)(=O)N2CCCC2)cc1',
        formula: 'C11H14N3O2S+',
        mw: 252.32,
        logP: 2.1,
        hbd: 0,
        hba: 3,
        tpsa: 65.53,
        rotBonds: 3,
        role: 'Diazotación con NaNO₂ / HCl a 0 °C.'
      },
      {
        name: 'Arilhidrazina del almotriptán',
        smiles: 'NNc1ccc(CS(=O)(=O)N2CCCC2)cc1',
        formula: 'C11H17N3O2S',
        mw: 255.34,
        logP: 0.9,
        hbd: 2,
        hba: 4,
        tpsa: 75.43,
        rotBonds: 4,
        role: 'Reducción de la sal de diazonio con SnCl₂ (paso a del esquema).'
      },
      {
        name: '4-Clorobutanal',
        smiles: 'O=CCCCCl',
        formula: 'C4H7ClO',
        mw: 106.55,
        logP: 1.2,
        hbd: 0,
        hba: 1,
        tpsa: 17.07,
        rotBonds: 3,
        role: 'Variante de Grandberg: el cloro terminal lo desplaza el nitrógeno que la ciclación de Fischer deja libre, y se obtiene directamente la triptamina primaria.'
      },
      {
        name: 'Hidrazona del almotriptán',
        smiles: 'ClCCCC=NNc1ccc(CS(=O)(=O)N2CCCC2)cc1',
        formula: 'C15H22ClN3O2S',
        mw: 343.88,
        logP: 3.03,
        hbd: 1,
        hba: 4,
        tpsa: 61.77,
        rotBonds: 8,
        role: 'Fenilhidrazona del 4-clorobutanal.'
      },
      {
        name: 'Triptamina primaria (19)',
        smiles: 'NCCc1c[nH]c2ccc(CS(=O)(=O)N3CCCC3)cc12',
        formula: 'C15H21N3O2S',
        mw: 307.42,
        logP: 1.59,
        hbd: 2,
        hba: 3,
        tpsa: 79.19,
        rotBonds: 5,
        role: 'Aminación reductora final con HCHO / NaBH₄ (paso b) para dar almotriptán (QFDOS-204).'
      }
    ],
    // Estructuras del Tema 4 (QFDOS-170 a 240): de momento solo para el profesorado
    attachments: [
      {
        id: 'att-t04-estructuras-xlsx',
        title: 'Estructuras QFDOS del Tema 4 (Excel): 71 compuestos, QFDOS-170 a 240, con propiedades RDKit, verificación ChEMBL, estado regulatorio y estructuras embebidas',
        type: 'data',
        url: 'estructuras/tema4/estructuras_qfdos.xlsx',
        size: '1,6 MB',
        date: '14/10/2026',
        soloDocente: true
      },
      {
        id: 'att-t04-propiedades-csv',
        title: 'Propiedades de las estructuras del Tema 4 (CSV): MW, logP, TPSA, CIP, InChIKey, Lipinski, QED y verificación ChEMBL',
        type: 'data',
        url: 'estructuras/tema4/propiedades_qfdos.csv',
        size: '47 KB',
        date: '14/10/2026',
        soloDocente: true
      },
      {
        id: 'att-t04-maestro-csv',
        title: 'Maestro de estructuras del Tema 4 (CSV): SMILES neutro y a pH 7,4, CAS, ChEMBL, estado regulatorio y notas docentes',
        type: 'data',
        url: 'estructuras/tema4/estructuras_qfdos.csv',
        size: '25 KB',
        date: '14/10/2026',
        soloDocente: true
      },
      {
        id: 'att-t04-generador-estructuras',
        title: 'Generador de estructuras del Tema 4 (RDKit · Python): regenera CSV, XLSX, imágenes y figuras QFDOS-170 a 240',
        type: 'data',
        url: 'estructuras/tema4/generar_tema4_completo.py',
        size: '49 KB',
        date: '14/10/2026',
        soloDocente: true
      }
    ],
    testQuestions: TEMA4_MODELO_1_TEST_QUESTIONS,
    flashcards: TEMA4_FLASHCARDS
  },
  {
    id: 'tema-05',
    number: 'Tema 05',
    title: 'Sistema GABAérgico',
    subtitle: 'GABA y Glicina: Benzodiazepinas, Neuroesteroides, Fármacos Z y Barbitúricos',
    description: 'Aminoácidos como neurotransmisores (glutamato, GABA y glicina) y el metabolismo del GABA dependiente del PLP (GAD y GABA-AT), diana de la vigabatrina. Receptor GABA-A, canal de Cl⁻ pentamérico con tres sitios moduladores: benzodiazepinas (interfaz α/γ2), neuroesteroides y barbitúricos. SAR, síntesis y metabolismo de las 1,4-benzodiazepinas, de la ruta de Sternbach a los anillos fusionados (triazolam, midazolam), y el antagonista flumazenilo. Neuroesteroides orales (ganaxolona, zuranolona), fármacos Z (zolpidem, zopiclona) y barbitúricos (SAR de C5, tiopental).',
    keyConcepts: [
      'Shunt del GABA: GAD, GABA-AT y SSADH, con el fosfato de piridoxal (PLP) como cofactor',
      'Vigabatrina, inhibidor suicida de la GABA-AT, y valproato',
      'SAR de las 1,4-benzodiazepinas: atrayente en C7, 5-fenilo con 2′-halógeno y lactama en C2',
      'Metabolitos activos y profármacos: nordazepam, oxazepam, clorazepato y prazepam',
      'Anillos fusionados (triazolam, alprazolam, midazolam) y flumazenilo, antagonista del sitio BZD',
      'Neuroesteroides: alopregnanolona y su paso a la vía oral (ganaxolona, zuranolona) con un 3β-metilo que impide oxidar el 3α-OH',
      'Fármacos Z (zolpidem, zopiclona): preferencia α1 e hipnosis',
      'Barbitúricos: 5,5-disustitución y acidez, SAR de C5 y tiopental de acción ultracorta por redistribución'
    ],
    slideCount: 50,
    pdbTargetId: '6HUP',
    targetName: 'Receptor GABAA Humano unido a Diazepam y GABA',
    // En revisión: el alumnado ve los materiales que se van subiendo y la baraja; test y flashcards, no
    status: 'En Revisión',
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 05: Diapositivas Oficiales Sistema GABAérgico.pdf',
    notesPdfUrl: '',
    notesPdfName: 'Tema 05: Apuntes Magistrales Benzodiazepinas y GABAA.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/5ABvgSKtoDcXNUdd3XUvBd?si=CZk5osD8SU-b4o72XBJ6rw',
    videoPodcastUrl: 'https://open.spotify.com/episode/5ABvgSKtoDcXNUdd3XUvBd?si=CZk5osD8SU-b4o72XBJ6rw',
    audioPodcastUrl: 'audio/podcast_gabaergicos.mp3',
    audioPodcastName: 'Podcast de Audio 05: GABA y Sistema GABAérgico (Audio MP3 · 9 min)',
    drugs: [
      {
        name: 'Diazepam',
        smiles: 'CN1C(=O)CN=C(c2ccccc2)c3cc(Cl)ccc13',
        role: 'Modulador alostérico positivo prototípico del receptor GABAA',
        mw: 284.74,
        logP: 2.82,
        hbd: 0,
        hba: 2,
        tpsa: 32.7,
        rotBonds: 1,
        pdbId: '6HUP'
      },
      {
        name: 'Zolpidem',
        smiles: 'CC1=CC=C(C=C1)C2=C(N3C=C(C=CC3=N2)C)CC(=O)N(C)C',
        role: 'Hipnótico imidazopiridina agonista selectivo del sitio α1 de GABAA',
        mw: 307.39,
        logP: 2.40,
        hbd: 0,
        hba: 3,
        tpsa: 38.1,
        rotBonds: 3
      },
      {
        name: 'Flumazenil',
        smiles: 'CCOC(=O)C1=C2CN(C(=O)C3=C(N2C=N1)C=CC(=C3)F)C',
        role: 'Antagonista puro del sitio benzodiazepínico (antídoto de rescate)',
        mw: 303.29,
        logP: 1.65,
        hbd: 0,
        hba: 4,
        tpsa: 58.6,
        rotBonds: 2
      }
    ],
    attachments: [],
    // Test y flashcards del Tema 5 listos; con el tema en revisión solo los abre el profesorado.
    testDisponible: true,
    flashcardsDisponibles: true,
    testQuestions: TEMA5_MODELO_1_TEST_QUESTIONS,
    flashcards: TEMA5_FLASHCARDS
  },
  {
    id: 'tema-06',
    number: 'Tema 06',
    title: 'Sistema Opioide & Manejo del Dolor',
    subtitle: 'Morfina, Análogos Semisintéticos, Péptidos Opioides y Antagonistas Puros',
    description: 'Transmisión nociceptiva y receptores opioides acoplados a proteína Gi (Mu, Kappa, Delta). El núcleo morfinano y sus derivados semisintéticos y sintéticos (codeína, heroína, oximorfona, metadona, fentanilo). Farmacóforo opioide (modelo de Beckett-Casy). Modificaciones estructurales críticas en C3, C6, C14 y sobre el nitrógeno terciario (conversión de agonistas a antagonistas como Naloxona y Naltrexona).',
    keyConcepts: [
      'Subtipos de receptores opioides (MOR, KOR, DOR)',
      'Estructura pentacíclica de la morfina y simplificación estructural',
      'Papel del fenol C3 libre en la afinidad y glucuronidación metabólica (M3G vs M6G)',
      'Modificaciones en C6: desoxigenación e incremento de potencia lipofílica',
      'Sustitución en el átomo de Nitrógeno: N-metilo (agonista) vs. N-alilo / N-ciclopropilmetilo (antagonista puro)',
      'Familia de las fenilpiperidinas y análogos 4-anilidopiperidinas (Fentanilo)'
    ],
    slideCount: 58,
    pdbTargetId: '4DKL',
    targetName: 'Receptor Opioide Mu Humano unido al Antagonista β-FNA',
    status: 'Publicado',
    // Abierto al alumnado por indicación de Juan (28 nov 19:22): Modelos 1-3 y Modelo D visibles.
    // Test (3 modelos JEV, 45P) y 31 flashcards listos para revisión docente.
    testDisponible: true,
    flashcardsDisponibles: true,
    slidesPdfUrl: 'https://drive.google.com/file/d/1-xrR7TUlIIFtBtAEKIf-HiBl-Zdj6iHr/view?usp=sharing',
    slidesPdfName: 'Tema 06: Diapositivas Oficiales Sistema Opioide.pdf',
    notesPdfUrl: 'https://drive.google.com/file/d/1VhIEife2fmcxbY0Dj0SxUmqIj-PxEaMX/view?usp=sharing',
    notesPdfName: 'Tema 06: Apuntes Magistrales Fármacos Opioides y SAR.pdf',
    geminiNotebookUrl: 'https://notebooklm.google.com/notebook/8afc8f10-9e63-4173-96f9-fea1d0a8f5bf',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/4rUqkxorRiMB0EefCBO4S5',
    audioPodcastUrl: 'audio/podcast_opioides.mp3',
    audioPodcastName: 'Podcast de Audio 06: Fármacos Opioides y Manejo del Dolor (Audio MP3 · 11 min)',
    drugs: [
      {
        name: 'Morfina',
        smiles: 'CN1CC[C@]23[C@@H]4[C@H]1CC5=C2C(=C(C=C5)O)O[C@H]3[C@H](C=C4)O',
        role: 'Agonista opioide prototípico de referencia analgésica',
        mw: 285.34,
        logP: 0.89,
        hbd: 2,
        hba: 4,
        tpsa: 49.3,
        rotBonds: 0,
        pdbId: '4DKL'
      },
      {
        name: 'Fentanilo',
        smiles: 'CCC(=O)N(c1ccccc1)C2CCN(CCc3ccccc3)CC2',
        role: 'Analgésico opioide sintético de ultra-alta potencia y rápida acción',
        mw: 336.47,
        logP: 4.05,
        hbd: 0,
        hba: 2,
        tpsa: 23.6,
        rotBonds: 6
      },
      {
        name: 'Naloxona',
        smiles: 'C=CCN1CC[C@]23[C@@H]4C(=O)CC[C@]2([C@H]1CC5=C3C(=C(C=C5)O)O4)O',
        role: 'Antagonista puro de receptores opioides (reversión de sobredosis)',
        mw: 327.37,
        logP: 1.40,
        hbd: 2,
        hba: 4,
        tpsa: 69.7,
        rotBonds: 2
      }
    ],
    attachments: [],
    testQuestions: TEMA6_MODELO_1_TEST_QUESTIONS,
    flashcards: TEMA6_FLASHCARDS
  },
  {
    id: 'tema-07',
    number: 'Tema 07',
    title: 'Sistema Histaminérgico',
    subtitle: 'Antihistamínicos H1 (Clásicos y No Sedantes) y Antiulcerosos Antagonistas H2',
    description: 'Biosíntesis y tautomería de la histamina. Receptores H1 (alergia/inflamación) y H2 (secreción ácida gástrica). SAR de antihistamínicos H1 de primera generación (etanolaminas, etilendiaminas, piperazinas) y diseño de fármacos de segunda generación que no cruzan la BHE (cetirizina, fexofenadina, loratadina). Desarrollo de antagonistas H2 a partir del modelo de guanilhistamina y burimamida hasta cimetidina, ranitidina y famotidina.',
    keyConcepts: [
      'Tautomería tele (Nτ) y pros (Nπ) de la histamina',
      'Antihistamínicos H1 de 1ª generación: lipofilia y penetración en BHE (sedación)',
      'Estrategias para evitar la BHE en H1 de 2ª generación: zwitteriones y cadenas ácidas',
      'Desarrollo de antagonistas H2: cadena flexible espaciadora y grupo terminal neutro polar (ciano-guanidina, nitroetenodiamina)',
      'Interacciones farmacológicas por inhibición de CYP450 (Cimetidina vs. Ranitidina)'
    ],
    slideCount: 46,
    pdbTargetId: '3RZE',
    targetName: 'Receptor Histaminérgico H1 Humano unido a Doxepina',
    status: 'Publicado',
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 07: Diapositivas Oficiales Sistema Histaminérgico.pdf',
    notesPdfUrl: '',
    notesPdfName: 'Tema 07: Apuntes Magistrales Antihistamínicos H1 y H2.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: '',
    audioPodcastUrl: 'audio/podcast_histamina.mp3',
    audioPodcastName: 'Podcast de Audio 07: Histamina y Antihistamínicos (Audio MP3 · 9 min)',
    drugs: [
      {
        name: 'Cetirizina',
        smiles: 'c1ccc(cc1)C(c2ccc(Cl)cc2)N3CCN(CC3)CCOCC(=O)O',
        role: 'Antihistamínico H1 de 2ª generación no sedante (zwitterión)',
        mw: 388.89,
        logP: 1.70,
        hbd: 1,
        hba: 4,
        tpsa: 53.6,
        rotBonds: 6,
        pdbId: '3RZE'
      },
      {
        name: 'Ranitidina',
        smiles: 'CN/C(=C\[N+](=O)[O-])/NCCSCC1=CC=C(O1)CN(C)C',
        role: 'Antagonista H2 antiulceroso con grupo nitroetenodiamina',
        mw: 314.41,
        logP: 0.27,
        hbd: 2,
        hba: 6,
        tpsa: 85.5,
        rotBonds: 8
      },
      {
        name: 'Difenhidramina',
        smiles: 'CN(C)CCOC(c1ccccc1)c2ccccc2',
        role: 'Antihistamínico H1 clásico de 1ª generación sedante',
        mw: 255.35,
        logP: 3.27,
        hbd: 0,
        hba: 2,
        tpsa: 12.5,
        rotBonds: 5
      }
    ],
    attachments: [],
    testQuestions: TEMA7_MODELO_1_TEST_QUESTIONS,
    flashcardsDisponibles: true,
    flashcards: TEMA7_FLASHCARDS
  },
  {
    id: 'tema-08',
    number: 'Tema 08',
    title: 'Inhibidores enzimáticos farmacodinámicos I',
    subtitle: 'Inhibidores de ECA (IECA Peptidomiméticos) y Antagonistas de Receptores AT1 (ARA-II)',
    description: 'Fisiopatología del eje renina-angiotensina-aldosterona (SRAA). Diseño racional de inhibidores de la Enzima Convertidora de Angiotensina (ECA, metaloproteasa con Zn2+): de los venenos de serpiente (Bothrops jararaca) y el modelo de carboxipeptidasa A al diseño de Captopril (grupo sulfhidrilo), Enalapril (profármaco dicarboxílico) y Lisinopril. Antagonistas de receptores de Angiotensina II (ARA-II) basados en el sistema bifenil-tetrazol (Losartán, Valsartán, Candesartán).',
    keyConcepts: [
      'Cascada proteolítica: Angiotensinógeno -> Angiotensina I -> Angiotensina II',
      'Centro activo de la ECA: átomo de Zinc catalítico (Zn2+) y bolsas S1, S1\', S2\'',
      'Captopril y el quelante tiol (-SH): toxicidad dérmica y disgeusia',
      'Transición a quelantes dicarboxílicos e inhibidores con profármacos éster (Enalaprilat/Enalapril)',
      'Modelo farmacofórico de ARA-II: bioisosterismo entre el carboxilato C-terminal de Ang II y el anillo 1H-tetrazol'
    ],
    slideCount: 54,
    pdbTargetId: '1E86',
    targetName: 'ECA Humana Somática Complejada con Captopril (Zn2+)',
    status: 'Publicado',
    // Flashcards abiertas al alumnado (29 tarjetas, tema08FlashcardsData.ts).
    // Test abierto al alumnado: 4 modelos (tema08ExamsData.ts y tema08ModeloD.ts).
    flashcardsDisponibles: true,
    slidesPdfUrl: 'https://drive.google.com/file/d/1vBxkN2prso2fGM7R-vDRBeBYsROWTG2c/view?usp=sharing',
    slidesPdfName: 'Tema 08: Diapositivas Oficiales SRAA (IECA & ARA-II).pdf',
    notesPdfUrl: 'https://drive.google.com/file/d/1oexSavKrWxp6rzsf4r-78fdu6AWCasvp/view?usp=sharing',
    notesPdfName: 'Tema 08: Apuntes de Inhibidores de ECA y Antagonistas AT1.pdf',
    geminiNotebookUrl: 'https://notebooklm.google.com/notebook/da716072-ed11-4fe6-88c3-796e1dc24559',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/6EkIQNSeY4bZNj7YAcEP55?si=chE34Q23Tj20pF6ldtBLUw',
    audioPodcastUrl: 'audio/podcast_ieca.mp3',
    audioPodcastName: 'Podcast de Audio 08: Inhibidores enzimáticos farmacodinámicos I · IECA y ARA-II (Audio MP3 · 9:24 min)',
    drugs: [
      {
        name: 'Captopril',
        smiles: 'C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O',
        role: 'Inhibidor pionero de ECA con grupo sulfhidrilo quelante de Zn2+',
        mw: 217.29,
        logP: 0.84,
        hbd: 2,
        hba: 3,
        tpsa: 57.6,
        rotBonds: 3,
        pdbId: '1E86'
      },
      {
        name: 'Enalapril',
        smiles: 'CCOC(=O)[C@H](CCC1=CC=CC=C1)N[C@@H](C)C(=O)N2CCC[C@H]2C(=O)O',
        role: 'Profármaco éster etílico dicarboxilato de Enalaprilat',
        mw: 376.45,
        logP: 1.38,
        hbd: 2,
        hba: 5,
        tpsa: 78.7,
        rotBonds: 8
      },
      {
        name: 'Losartán',
        smiles: 'CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl',
        role: 'Antagonista de receptores AT1 (ARA-II) con anillo bifenil-tetrazol',
        mw: 422.91,
        logP: 4.40,
        hbd: 2,
        hba: 5,
        tpsa: 75.3,
        rotBonds: 6
      }
    ],
    attachments: [],
    testQuestions: TEMA8_MODELO_1_TEST_QUESTIONS,
    testDisponible: true,
    flashcards: TEMA8_FLASHCARDS
  },
  {
    id: 'tema-09',
    number: 'Tema 09',
    title: 'AINEs & Coxibs',
    subtitle: 'Inhibición de Ciclooxigenasas (COX-1/COX-2), Profenos y Bolsillo Alostérico Val523',
    description: 'Ruta del ácido araquidónico y síntesis de prostanoides y tromboxano. Mecanismo de acetilación irreversible de Ser530 en COX-1 y Ser516 en COX-2 por el ácido acetilsalicílico (aspirina). SAR de derivados de ácido arilacético (diclofenaco, indometacina) y arilpropiónico (profenos: ibuprofeno, naproxeno, ketoprofeno) y su inversión quiral metabólica in vivo. Descubrimiento de COX-2 y diseño racional de coxibs (celecoxib, etoricoxib) aprovechando el bolsillo secundario accesible por la presencia de Val523 frente a Ile523 en COX-1.',
    keyConcepts: [
      'Diferencias estructurales entre COX-1 constitutiva y COX-2 inducible',
      'Mecanismo de acción de Aspirina y cardioprotección antiagregante',
      'SAR de Profenos e inversión metabólica unidireccional (R) a (S)',
      'Bolsillo hidrofóbico lateral en COX-2 delimitado por Val523 (frente al impedimento de Ile523 en COX-1)',
      'Inhibidores selectivos Coxibs (Celecoxib) y seguridad gastrointestinal vs. riesgo cardiovascular'
    ],
    slideCount: 62,
    pdbTargetId: '3LN1',
    targetName: 'Complejo COX-2 Humana unida a Celecoxib (Bolsillo Val523)',
    status: 'Publicado',
    testDisponible: false,
    flashcardsDisponibles: false,
    slidesPdfUrl: 'https://drive.google.com/file/d/1xz943K3xEosDMQ5P_wjCeiLI25igvu__/view',
    slidesPdfName: 'Tema 9. QFDOS COMPLETA - revisada.pdf',
    notesPdfUrl: 'https://drive.google.com/file/d/1wLUoJ0QbFE889UzC3sjUYJKY-Ojmlj1c/view',
    notesPdfName: 'Tema 9 QFDOS - Apuntes de lectura.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: 'https://open.spotify.com/episode/5u2qXJzgm1gUI1hcBQOH8b?si=QpcyOm3KToCqSToB1VYNXg',
    videoPodcastUrl: 'https://open.spotify.com/episode/5u2qXJzgm1gUI1hcBQOH8b?si=QpcyOm3KToCqSToB1VYNXg',
    drugs: [
      {
        name: 'Celecoxib',
        smiles: 'Cc1ccc(cc1)c2cc(nn2c3ccc(cc3)S(=O)(=O)N)C(F)(F)F',
        role: 'Inhibidor selectivo de COX-2 con grupo sulfonamida complementario a Val523',
        mw: 381.37,
        logP: 3.99,
        hbd: 1,
        hba: 4,
        tpsa: 77.9,
        rotBonds: 3,
        pdbId: '3LN1'
      },
      {
        name: 'Ibuprofeno',
        smiles: 'CC(C)Cc1ccc(cc1)C(C)C(=O)O',
        role: 'AINE clásico no selectivo derivado del ácido arilpropiónico (profeno)',
        mw: 206.28,
        logP: 3.50,
        hbd: 1,
        hba: 2,
        tpsa: 37.3,
        rotBonds: 4
      },
      {
        name: 'Ácido Acetilsalicílico',
        smiles: 'CC(=O)Oc1ccccc1C(=O)O',
        role: 'Inhibidor irreversible por acetilación de Ser530/516',
        mw: 180.16,
        logP: 1.19,
        hbd: 1,
        hba: 3,
        tpsa: 63.6,
        rotBonds: 2
      }
    ],
    attachments: [],
    testQuestions: [
      {
        id: 't09-q1',
        topicId: 'tema-09',
        block: 'Selectividad COX-2',
        question: '¿Cuál es la diferencia de aminoácido clave en el canal catalítico entre COX-1 y COX-2 que permite el diseño de inhibidores voluminosos selectivos (Coxibs)?',
        questionSmiles: 'Cc1ccc(cc1)c2cc(nn2c3ccc(cc3)S(=O)(=O)N)C(F)(F)F',
        options: [
          'La sustitución de un residuo de Triptófano por Alanina.',
          'La presencia de Valina en posición 523 en COX-2 en lugar de Isoleucina 523 en COX-1, lo que genera un bolsillo lateral auxiliar hidrofóbico accesible.',
          'La ausencia total del residuo de Tirosina catalítica en COX-2.',
          'La presencia de un ion Cobre en lugar de un grupo hemo.'
        ],
        correctIndex: 1,
        explanation: 'La Isoleucina 523 en COX-1 tiene una cadena lateral más larga con un grupo metilo extra que bloquea estéricamente el acceso a la cavidad lateral. En COX-2, la Valina 523 (más pequeña por un grupo metileno) deja abierta una cavidad adicional donde encajan los grupos sulfonamida o metilsulfonilo de los coxibs.',
        difficulty: 'Medio'
      }
    ],
    flashcards: [
      {
        id: 'fc-09-1',
        topicId: 'tema-09',
        concept: 'Inversión Quiral de Profenos',
        front: '¿En qué consiste el fenómeno de inversión metabólica quiral de los profenos (ej. Ibuprofeno) en el organismo?',
        back: 'El enantiómero (R)-ibuprofeno inactivo es transformado enzimáticamente in vivo en su forma activa (S)-ibuprofeno a través de la formación de un intermediario acil-CoA tioéster por la acil-CoA sintetasa, racemización por 2-arilpropionil-CoA epimerasa e hidrólisis subsiguiente. El proceso es unidireccional (R) -> (S).',
        smiles: 'CC(C)Cc1ccc(cc1)C(C)C(=O)O',
        difficulty: 'hard',
        category: 'Estereoquímica & Metabolismo'
      }
    ]
  },
  {
    id: 'tema-10',
    number: 'Tema 10',
    title: 'Transporte de Membrana & Perfil ADMET',
    subtitle: 'Transportadores ABC/SLC (P-gp, PEPT1), Profármacos y Estabilidad CYP450',
    description: 'Mecanismos de permeabilidad y transporte transmembrana en el diseño farmacéutico. Superfamilias de transportadores de eflujo ABC (Glicoproteína-P / MDR1, BCRP) y de influjo SLC (PEPT1, OATP, OCT). Estrategias de diseño de profármacos de absorción y targeting. Optimización de la estabilidad metabólica frente a isoformas de citocromo P450 (CYP3A4, CYP2D6, CYP2C9) y reducción de la inhibición del canal cardíaco hERG.',
    keyConcepts: [
      'Clasificación Biofarmacéutica (BCS: Clases I a IV)',
      'Transportador de eflujo P-glicoproteína (P-gp / ABCB1) y resistencia a fármacos',
      'Targeting al transportador de péptidos intestinal PEPT1 (Valaciclovir, Valganciclovir)',
      'Reglas de Lipinski (Ro5) y extensiones de Veber para biodisponibilidad oral',
      'Puntos calientes metabólicos (soft spots) de CYP450 y deuteración de fármacos',
      'Riesgo de cardiotoxicidad por bloqueo del canal de potasio hERG'
    ],
    slideCount: 52,
    pdbTargetId: '6QEX',
    targetName: 'Glicoproteína P Humana (P-gp / ABCB1) en Estado de Eflujo',
    status: 'Próximamente',
    slidesPdfUrl: '',
    slidesPdfName: 'Tema 10: Diapositivas Oficiales Transporte de Membrana y ADMET.pdf',
    notesPdfUrl: '',
    notesPdfName: 'Tema 10: Apuntes Magistrales de Transportadores y P-gp.pdf',
    geminiNotebookUrl: '',
    spotifyPodcastUrl: '',
    drugs: [
      {
        name: 'Valaciclovir',
        smiles: 'CC(C)[C@@H](C(=O)OCCOCN1C=NC2=C1N=C(NC2=O)N)N',
        role: 'Profármaco éster L-valilo sustrato de PEPT1 con 55% de biodisponibilidad oral',
        mw: 324.34,
        logP: -1.38,
        hbd: 3,
        hba: 7,
        tpsa: 128.8,
        rotBonds: 7
      },
      {
        name: 'Aciclovir',
        smiles: 'C1=NC2=C(N1COCCO)N=C(NC2=O)N',
        role: 'Fármaco antiviral libre con baja permeabilidad y absorción limitada (~15%)',
        mw: 225.20,
        logP: -1.56,
        hbd: 3,
        hba: 6,
        tpsa: 102.5,
        rotBonds: 3
      },
      {
        name: 'Verapamilo',
        smiles: 'COc1ccc(cc1OC)C(C#N)(C(C)C)CCCN(C)CCc2ccc(OC)c(OC)c2',
        role: 'Inhibidor potente de Glicoproteína-P (P-gp)',
        mw: 454.60,
        logP: 3.79,
        hbd: 0,
        hba: 5,
        tpsa: 63.9,
        rotBonds: 13
      }
    ],
    attachments: [],
    testQuestions: [
      {
        id: 't10-q1',
        topicId: 'tema-10',
        block: 'Profármacos & PEPT1',
        question: '¿Por qué la esterificación del aciclovir con L-valina (valaciclovir) incrementa su biodisponibilidad oral de un 15% a más del 55%?',
        questionSmiles: 'CC(C)[C@@H](C(=O)OCCOCN1C=NC2=C1N=C(NC2=O)N)N',
        options: [
          'Porque el valaciclovir destruye la mucosa intestinal para difundir pasivamente.',
          'Porque el resto L-valilo mimetiza un dipéptido natural y es reconocido como sustrato de alta afinidad por el transportador intestinal de influjo PEPT1 (SLC15A1).',
          'Porque el valaciclovir inhibe irreversiblemente a la P-glicoproteína.',
          'Porque el valaciclovir polimeriza en el estómago protegiéndose de la degradación.'
        ],
        correctIndex: 1,
        explanation: 'El transportador de oligopéptidos PEPT1 reconoce dipéptidos y profármacos conjugados con aminoácidos como la L-valina. El valaciclovir es transportado activamente al interior del enterocito donde la enzima valaciclovirasa hidroliza el éster liberando aciclovir puro en sangre.',
        difficulty: 'Medio'
      }
    ],
    flashcards: [
      {
        id: 'fc-10-1',
        topicId: 'tema-10',
        concept: 'Criterios de Veber para Biodisponibilidad Oral',
        front: '¿Cuáles son los 2 criterios clave de Veber que complementan la Regla de Lipinski para predecir buena biodisponibilidad oral?',
        back: '1) Área de Superficie Polar Tópica (TPSA) <= 140 Å² (o <= 12 donadores + aceptores de enlaces de H).\n2) Número de enlaces rotables (RotBonds) <= 10.\nMoléculas que cumplen estos criterios presentan una tasa de permeabilidad membranar y biodisponibilidad significativamente mayor.',
        difficulty: 'medium',
        category: 'ADMET & Profiling'
      }
    ]
  },
  {
    id: 'tema-varios',
    number: 'Varios',
    title: 'Material General del Curso y Documentación Complementaria',
    subtitle: 'Informes regulatorios FDA, panorama de dianas terapéuticas y recursos transversales',
    description: 'Espacio de recursos generales y lecturas complementarias de Química Farmacéutica II. Contiene los informes oficiales de aprobación de nuevos fármacos por la FDA (Q3 2026), revisiones especializadas sobre el panorama evolutivo de dianas farmacológicas e infografías de referencia.',
    category: 'general',
    keyConcepts: [
      'Aprobaciones de Fármacos FDA (Q3 2026)',
      'Panorama Evolutivo de Dianas Farmacológicas',
      'Química Médica Traslacional',
      'Documentación y Recursos Transversales'
    ],
    slideCount: 0,
    status: 'Publicado',
    slidesPdfUrl: '',
    notesPdfUrl: '',
    geminiNotebookUrl: 'https://notebook.google.com/notebook/4ec999d2-6985-4cd1-8172-5ab07a892986',
    attachments: [
      {
        id: 'att-var-fda-2026',
        title: 'FDA Drug Approvals Q3 2026 (Informe Oficial de Nuevas Moléculas y Biológicos)',
        type: 'pdf',
        url: 'varios/FDA_drug_approved_Q3_2026.pdf',
        size: '1.2 MB',
        date: '28/09/2026'
      },
      {
        id: 'att-var-targets-paper',
        title: 'The Evolving Landscape of Drug Targets (Nature Reviews Drug Discovery)',
        type: 'pdf',
        url: 'varios/The_evolving_landscape_of_drug_targets.pdf',
        size: '1.7 MB',
        date: '28/09/2026'
      },
      {
        id: 'att-var-mapa-dianas',
        title: 'Mapa Infográfico de Dianas Terapéuticas y Familias Farmacológicas (PNG HD)',
        type: 'data',
        url: 'varios/Mapa_de_las_dianas_terapeuticas.png',
        size: '5.1 MB',
        date: '28/09/2026'
      },
      {
        id: 'att-var-aminoacidos',
        title: 'Guía de los 20 aminoácidos comunes · Infografía © Compound Interest 2014 (compoundchem.com)',
        type: 'data',
        url: 'varios/aminoacidos-guia-compound-interest-2014.jpg',
        size: '244 KB',
        date: '13/11/2026',
        credito: '© Compound Interest 2014 · www.compoundchem.com',
        creditoUrl: 'https://www.compoundchem.com/2014/09/16/aminoacids/'
      },
      {
        id: 'att-var-resumen-final-2627',
        title: 'Resumen final del cuatrimestre (vídeo 1:55)',
        type: 'video',
        url: 'historias/resumen-final-qfdos-2627.mp4',
        size: '11,7 MB',
        date: '15/12/2026'
      }
    ],
    drugs: [],
    testQuestions: [],
    flashcards: []
  }
];

export const INITIAL_GLOSSARY: QfdosGlossaryTerm[] = [
  {
    id: 'glo-1',
    term: 'Afinidad (Kd)',
    category: 'Afinidad & Receptor',
    definition: 'Constante de disociación en el equilibrio termodinámico entre el ligando y su diana macromolecular. A menor valor numérico de Kd, mayor es la fuerza intrínseca de unión (afinidad). Relacionada con la energía libre de Gibbs: ΔG° = R · T · ln(Kd).',
    technicalCode: 'TERMO-KD-01',
    clinicalRelevance: 'Permite seleccionar cabezas de serie con afinidad nanomolar (Kd < 10 nM) para minimizar dosis y toxicidad fuera de diana (off-target).'
  },
  {
    id: 'glo-2',
    term: 'Constante de Inhibición (Ki)',
    category: 'Afinidad & Receptor',
    definition: 'Constante termodinámica de equilibrio de disociación del complejo enzima-inhibidor. Es una propiedad intrínseca e independiente de la concentración de sustrato [S], a diferencia de la IC50.',
    technicalCode: 'TERMO-KI-02',
    clinicalRelevance: 'Parámetro fundamental en el diseño racional de fármacos dirigidos a quinasas, proteasas y enzimas del SNC.'
  },
  {
    id: 'glo-3',
    term: 'Ecuación de Cheng-Prusoff',
    category: 'Afinidad & Receptor',
    definition: 'Ecuación matemática que relaciona el valor experimental de IC50 con la constante absoluta de inhibición Ki en inhibición competitiva: IC50 = Ki · (1 + [S]/Km).',
    technicalCode: 'CIN-CP-03',
    clinicalRelevance: 'Demuestra por qué el valor de IC50 medido in vitro varía entre diferentes laboratorios y protocolos experimentales.'
  },
  {
    id: 'glo-4',
    term: 'Eficiencia de Ligando (LE)',
    category: 'ADMET & Profiling',
    definition: 'Medida que normaliza la energía libre de Gibbs de unión por cada átomo no-hidrógeno (átomo pesado): LE = -ΔG° / Nheavy = (1.37 / Nheavy) · pIC50. Valores >= 0.3 kcal/(mol·átomo) son deseables.',
    technicalCode: 'LEAD-LE-04',
    clinicalRelevance: 'Evita la tendencia perjudicial de inflar el peso molecular y la lipofilia durante la optimización de cabezas de serie.'
  },
  {
    id: 'glo-5',
    term: 'Bioisosterismo Clásico y No Clásico',
    category: 'Afinidad & Receptor',
    definition: 'Sustitución de átomos o grupos funcionales por otros con propiedades fisicoquímicas o electrónicas similares (mismo número de electrones de valencia o distribución de densidad) para mejorar estabilidad metabólica, selectividad o biodisponibilidad.',
    technicalCode: 'SAR-BIO-05',
    clinicalRelevance: 'Ejemplo clave: reemplazo del ácido carboxílico por un anillo 1H-tetrazol en los ARA-II (Losartán) o del catecol por alcohol saligenina en Salbutamol.'
  },
  {
    id: 'glo-6',
    term: 'Bolsillo Alostérico Val523 (COX-2)',
    category: 'Cardiovascular',
    definition: 'Cavidad hidrofóbica lateral accesible en la ciclooxigenasa-2 (COX-2) debido a la presencia del aminoácido Valina 523 (más pequeño que la Isoleucina 523 presente en COX-1), permitiendo el anclaje selectivo de Coxibs (Celecoxib).',
    technicalCode: 'COX2-VAL523',
    clinicalRelevance: 'Base molecular del diseño de AINEs con protección gástrica selectiva.'
  },
  {
    id: 'glo-7',
    term: 'Transportador PEPT1 (SLC15A1)',
    category: 'ADMET & Profiling',
    definition: 'Transportador de influjo transmembrana dependiente de gradiente de protones ubicado en el borde en cepillo del enterocito intestinal. Reconoce dipéptidos y profármacos peptídicos como Valaciclovir.',
    technicalCode: 'SLC-PEPT1-07',
    clinicalRelevance: 'Estrategia de química médica para triplicar la absorción oral de fármacos hidrofílicos poco absorbibles.'
  },
  {
    id: 'glo-8',
    term: 'Glicoproteína-P (P-gp / ABCB1)',
    category: 'ADMET & Profiling',
    definition: 'Bomba de eflujo transmembrana dependiente de ATP que expulsa xenobióticos y fármacos lipofílicos desde el citoplasma al exterior celular en la barrera hematoencefálica, intestino y túbulo renal.',
    technicalCode: 'ABC-PGP-08',
    clinicalRelevance: 'Principal causa de resistencia a quimioterápicos y limitante de la penetración de fármacos en el sistema nervioso central.'
  }
];

export const INITIAL_STUDENT_PROFILES: StudentEvaluationProfile[] = [];

export const INITIAL_STUDENT_EVALUATION_DATA = INITIAL_STUDENT_PROFILES;

export const INITIAL_STUDENT_QUESTIONS: StudentQuestion[] = [];
