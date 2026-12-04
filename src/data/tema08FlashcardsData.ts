// ==========================================================================
// QFDOS - Flashcards Tema 08: Inhibidores enzimáticos farmacodinámicos I
// Asignatura: Química Farmacéutica II (2627 QFDOS E) - Universidad de Granada
// Total tarjetas generadas: 29
// Consolidado contra los apuntes del Tema 8 (Apuntes/raw/Tema 8) y la presentación revisada (Tema 8. QFDOS COMPLETA revisada).
// Tipografía científica: texto plano y caracteres Unicode directos (cero LaTeX crudo)
// Las marcas «[pendiente]» de los borradores no se muestran al alumnado: se filtran al pintar (src/utils/textoPendiente.ts).
// ==========================================================================

import type { Flashcard } from './qfdosData';

export const TEMA8_FLASHCARDS: Flashcard[] = [
  {
    id: "fc-08-01",
    topicId: 'tema-08',
    concept: "Enzimas frente a receptores; farmacodinámicos y quimioterápicos",
    front: "¿Por qué una enzima es una diana más cómoda que un receptor de membrana y qué distingue a un inhibidor farmacodinámico de uno quimioterápico?",
    back: "Una enzima se aísla, se purifica, se cristaliza y se estudia su catálisis con facilidad; un receptor de membrana, inmerso en la bicapa lipídica, es mucho más difícil de caracterizar. Eso favorece el **diseño racional**.\n\nLos **inhibidores farmacodinámicos** actúan sobre enzimas propias del organismo que mantienen la homeostasis (anhidrasa carbónica, renina, ECA). Los **quimioterápicos** actúan sobre enzimas de agentes externos (bacterias, virus, hongos, parásitos) o de células tumorales, y su selectividad se apoya en diferencias bioquímicas frente al hospedador.",
    structures: [

    ],
    difficulty: 'easy',
    category: "Anhidrasa carbónica y sulfonamidas"
  },
  {
    id: "fc-08-02",
    topicId: 'tema-08',
    concept: "El CO₂: hibridación y polaridad",
    front: "¿Qué hibridación tiene el carbono del CO₂, qué geometría y qué momento dipolar, y qué consecuencia tiene para la anhidrasa carbónica?",
    back: "El carbono es **sp**: dos enlaces dobles C=O, geometría **lineal a 180°**. Los dos momentos dipolares se anulan y el **momento dipolar neto es cero**: molécula apolar y poco soluble en agua.\n\nLa anhidrasa carbónica convierte ese CO₂ apolar en HCO₃⁻, una especie iónica y soluble de geometría trigonal plana (carbono sp²). Es una pregunta que el profesor marcó para el examen.",
    structures: [

    ],
    difficulty: 'easy',
    category: "Anhidrasa carbónica y sulfonamidas"
  },
  {
    id: "fc-08-03",
    topicId: 'tema-08',
    concept: "La anhidrasa carbónica y el zinc",
    front: "¿Qué reacción cataliza la anhidrasa carbónica y cómo está coordinado el zinc de su centro activo?",
    back: "CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺.\n\nEs una **metaloenzima** con un catión **Zn²⁺** coordinado por tres histidinas, **His94, His96 y His119** (según las diapositivas). El Zn²⁺ activa una molécula de agua. En el túbulo proximal permite recuperar HCO₃⁻ con Na⁺ y agua hacia el plasma; al inhibirla se pierde esa reabsorción y aparece el efecto diurético. En el epitelio ciliar produce el HCO₃⁻ que impulsa la secreción de humor acuoso.",
    structures: [

    ],
    difficulty: 'medium',
    category: "Anhidrasa carbónica y sulfonamidas"
  },
  {
    id: "fc-08-04",
    topicId: 'tema-08',
    concept: "Sulfonamidas primarias: farmacóforo y acidez",
    front: "¿Por qué una sulfonamida primaria inhibe la anhidrasa carbónica y qué papel tiene el sustituyente aromático?",
    back: "El grupo –SO₂NH₂ tiene el azufre **tetraédrico**, como el estado de transición de la hidratación del CO₂. La enzima solo se une a la forma **desprotonada, R–SO₂NH⁻**, que se coordina al Zn²⁺ y desplaza al agua.\n\nPor eso la sulfonamida debe ser suficientemente ácida (pKa bajo). Un heteroarilo **electroatractor** (el 1,3,4-tiadiazol de la acetazolamida y la metazolamida) estabiliza la carga negativa. Un grupo **electrodonante** (metilo, amino) sube el pKa y el compuesto deja de inhibir.",
    smiles: "CC(=O)NC1=NN=C(S1)S(=O)(=O)N",
    structures: [
      { name: "Acetazolamida", imagePath: "estructuras/tema-08/QFDOS-413_acetazolamida.png", smiles: "CC(=O)NC1=NN=C(S1)S(=O)(=O)N", badge: "1,3,4-tiadiazol electroatractor" },
      { name: "Metazolamida", imagePath: "estructuras/tema-08/QFDOS-507_metazolamida.png", smiles: "CC(=O)/N=c1/sc(S(N)(=O)=O)nn1C", badge: "análogo N-metilado" }
    ],
    difficulty: 'medium',
    category: "Anhidrasa carbónica y sulfonamidas"
  },
  {
    id: "fc-08-05",
    topicId: 'tema-08',
    concept: "Inhibidores de la anhidrasa carbónica en el glaucoma",
    front: "¿Qué fármacos inhiben la anhidrasa carbónica en el glaucoma y cómo reducen la presión intraocular?",
    back: "En el epitelio ciliar la anhidrasa carbónica genera el HCO₃⁻ que impulsa la secreción de humor acuoso. Al inhibirla baja la producción de humor acuoso y la presión intraocular.\n\nLa **acetazolamida** se usa por vía oral o intravenosa; la **dorzolamida** y la **brinzolamida** son análogos tópicos, en colirio. La inhibición de la enzima también reduce la formación de líquido cefalorraquídeo (uso en el mal de altura).",
    smiles: "CC(=O)NC1=NN=C(S1)S(=O)(=O)N",
    structures: [
      { name: "Acetazolamida", imagePath: "estructuras/tema-08/QFDOS-413_acetazolamida.png", smiles: "CC(=O)NC1=NN=C(S1)S(=O)(=O)N", badge: "vía oral o i.v." },
      { name: "Dorzolamida", imagePath: "estructuras/tema-08/QFDOS-416_dorzolamida.png", smiles: "CCN[C@H]1C[C@@H](S(=O)(=O)C2=C1C=C(S2)S(=O)(=O)N)C", badge: "tópica" },
      { name: "Brinzolamida", imagePath: "estructuras/tema-08/QFDOS-506_brinzolamida.png", smiles: "CCN[C@H]1CN(CCCOC)S(=O)(=O)c2sc(S(N)(=O)=O)cc21", badge: "tópica" }
    ],
    difficulty: 'medium',
    category: "Anhidrasa carbónica y sulfonamidas"
  },
  {
    id: "fc-08-06",
    topicId: 'tema-08',
    concept: "De la diclorodisulfonamida a las tiazidas",
    front: "¿Cómo se pasó de un inhibidor de la anhidrasa carbónica a las tiazidas y cuál es el mecanismo de estas?",
    back: "En la 4,6-diclorobencenodisulfonamida se cambió un **Cl electroatractor por un NH₂ electrodonante**. La acidez de la sulfonamida bajó y el compuesto dejó de inhibir la anhidrasa carbónica, pero resultó más diurético. La ciclación con **formaldehído** dio la hidroclorotiazida (núcleo 1,2,4-benzotiadiazina).\n\nLas tiazidas **no** actúan sobre la anhidrasa carbónica: inhiben el **cotransportador Na⁺/Cl⁻ (NCC)** del túbulo contorneado distal, aumentan la excreción de NaCl y agua y bajan el volumen circulante.",
    smiles: "NS(=O)(=O)c1cc(S(N)(=O)=O)c(Cl)cc1Cl",
    structures: [
      { name: "4,6-Diclorobenceno-1,3-disulfonamida", imagePath: "estructuras/tema-08/QFDOS-528_4_6_diclorobenceno_1_3_disulfonamida.png", smiles: "NS(=O)(=O)c1cc(S(N)(=O)=O)c(Cl)cc1Cl", badge: "Punto de partida" },
      { name: "4-Amino-6-clorobenceno-1,3-disulfonamida", imagePath: "estructuras/tema-08/QFDOS-505_4_amino_6_clorobenceno_1_3_disulfonamida.png", smiles: "Nc1cc(Cl)c(S(N)(=O)=O)cc1S(N)(=O)=O", badge: "anilinodisulfonamida, intermedio" },
      { name: "Hidroclorotiazida", imagePath: "estructuras/tema-08/QFDOS-415_hidroclorotiazida.png", smiles: "C1NC2=CC(=C(C=C2S(=O)(=O)N1)S(=O)(=O)N)Cl", badge: "benzotiadiazina" }
    ],
    difficulty: 'medium',
    category: "De la serendipia a las tiazidas"
  },
  {
    id: "fc-08-07",
    topicId: 'tema-08',
    concept: "La cascada renina-angiotensina",
    front: "¿Qué enlace corta la renina, qué enlace corta la ECA y qué produce cada corte?",
    back: "El **angiotensinógeno** (452 aa, hígado) es cortado por la **renina** (endopeptidasa) en el enlace **Leu¹⁰–Val¹¹**: libera el decapéptido inactivo **angiotensina I** (Asp-Arg-Val-Tyr-Ile-His-Pro-Phe-His-Leu).\n\nLa **ECA** rompe el enlace **Phe⁸–His⁹** y libera el dipéptido C-terminal **His⁹–Leu¹⁰**. Queda la **angiotensina II** (octapéptido), que actúa en el receptor **AT₁** (vasoconstricción, aldosterona, hipertensión). El AT₂ produce vasodilatación y antiproliferación.",
    structures: [

    ],
    difficulty: 'easy',
    category: "Sistema renina-angiotensina y peptidasas"
  },
  {
    id: "fc-08-08",
    topicId: 'tema-08',
    concept: "Tres puntos de intervención en el SRAA",
    front: "¿Qué fármaco ilustra cada punto de intervención del sistema renina-angiotensina?",
    back: "- **Renina:** aliskirén.\n- **ECA:** captopril (y enalapril, lisinopril). Evitan la formación de angiotensina II.\n- **Receptor AT₁:** losartán y valsartán (ARA-II), que bloquean de forma competitiva sin inhibir ninguna enzima.",
    smiles: "COCCCOc1cc(C[C@@H](C[C@H](N)[C@@H](O)C[C@H](C(=O)NCC(C)(C)C(N)=O)C(C)C)C(C)C)ccc1OC",
    structures: [
      { name: "Aliskirén", imagePath: "estructuras/tema-08/QFDOS-508_aliskiren.png", smiles: "COCCCOc1cc(C[C@@H](C[C@H](N)[C@@H](O)C[C@H](C(=O)NCC(C)(C)C(N)=O)C(C)C)C(C)C)ccc1OC", badge: "inhibidor de renina" },
      { name: "Captopril", imagePath: "estructuras/tema-08/QFDOS-421_captopril.png", smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O", badge: "IECA" },
      { name: "Losartán", imagePath: "estructuras/tema-08/QFDOS-417_losartan.png", smiles: "CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl", badge: "ARA-II" }
    ],
    difficulty: 'easy',
    category: "Sistema renina-angiotensina y peptidasas"
  },
  {
    id: "fc-08-09",
    topicId: 'tema-08',
    concept: "Péptidos y peptidasas",
    front: "¿Cómo se leen los extremos de un péptido y cómo se clasifican las peptidasas? ¿Qué tipo de enzima es la ECA?",
    back: "Un péptido se escribe del **N-terminal** (NH₂ libre, izquierda) al **C-terminal** (CO₂H libre, derecha). En L-Val–Gly–L-Ser–L-Ala, el N-terminal es la valina y el C-terminal la alanina.\n\n**Endopeptidasas:** cortan enlaces internos (renina). **Exopeptidasas:** cortan desde un extremo (**aminopeptidasas** en el N-terminal, **carboxipeptidasas** en el C-terminal). La **ECA** es una **dipeptidil-carboxipeptidasa**: libera un dipéptido C-terminal.",
    smiles: "CC(C)[C@H](N)C(=O)NCC(=O)N[C@@H](CO)C(=O)N[C@@H](C)C(=O)O",
    structures: [
      { name: "Tetrapéptido Val-Gly-Ser-Ala", imagePath: "estructuras/tema-08/QFDOS-509_tetrapeptido_val_gly_ser_ala.png", smiles: "CC(C)[C@H](N)C(=O)NCC(=O)N[C@@H](CO)C(=O)N[C@@H](C)C(=O)O", badge: "extremos N y C" }
    ],
    difficulty: 'medium',
    category: "Sistema renina-angiotensina y peptidasas"
  },
  {
    id: "fc-08-10",
    topicId: 'tema-08',
    concept: "Configuración R/S de los aminoácidos",
    front: "¿Qué configuración CIP tienen los L-aminoácidos naturales y cuál es la excepción?",
    back: "Todos son de la serie **L**. La mayoría tiene configuración **(S)**. La excepción es la **L-cisteína, que es (R)**: el azufre de –CH₂SH tiene mayor número atómico que el oxígeno del carboxilo, lo que cambia el orden de prioridad sin cambiar la disposición espacial. La **glicina** no tiene centro estereogénico.",
    structures: [

    ],
    difficulty: 'easy',
    category: "Sistema renina-angiotensina y peptidasas"
  },
  {
    id: "fc-08-11",
    topicId: 'tema-08',
    concept: "Modelado por homología y AlphaFold",
    front: "¿Cómo se diseñaba un inhibidor cuando no se conocía la estructura 3D de la diana y qué cambió con AlphaFold?",
    back: "Con estructura 3D (rayos X, RMN, crio-ME) se diseña la molécula para el centro activo. Sin ella se construye un modelo por **homología** a partir de una proteína parecida de estructura conocida: así se usó la **carboxipeptidasa A** para la ECA.\n\n**AlphaFold** (Google DeepMind) predice la estructura 3D a partir de la secuencia. El dominio C de la ECA humana se cristalizó en 2003 (PDB 1O86, con lisinopril).",
    structures: [

    ],
    difficulty: 'medium',
    category: "Sistema renina-angiotensina y peptidasas"
  },
  {
    id: "fc-08-12",
    topicId: 'tema-08',
    concept: "Centro activo de la carboxipeptidasa A",
    front: "¿Qué elementos tiene el centro activo de la carboxipeptidasa A y qué hace cada uno?",
    back: "- **Zn²⁺:** ácido de Lewis; polariza el carbonilo del enlace que se corta y hace al carbono más electrófilo.\n- **Arg-145:** fija por **enlace iónico** el carboxilato C-terminal del sustrato.\n- **Bolsillo hidrófobo S1′:** aloja la cadena lateral aromática (Phe).\n\nLa hidrólisis libera el aminoácido C-terminal y deja un carboxilato coordinado al Zn²⁺.",
    structures: [

    ],
    difficulty: 'medium',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-13",
    topicId: 'tema-08',
    concept: "Ácido (R)-2-bencilsuccínico, la plantilla",
    front: "¿Por qué el ácido (R)-2-bencilsuccínico inhibe la carboxipeptidasa A y no se hidroliza?",
    back: "Reúne los motivos de unión sin enlace peptídico: el **bencilo** ocupa **S1′**, un **carboxilato** interacciona con **Arg-145** y el **segundo carboxilato** coordina el **Zn²⁺**, imitando el producto de la hidrólisis. Al no haber nitrógeno amídico, no se puede hidrolizar. Es inhibición reversible (Byers y Wolfenden, 1973) y sirvió de plantilla a los IECA.",
    smiles: "O=C(O)C[C@@H](Cc1ccccc1)C(=O)O",
    structures: [
      { name: "Ácido (R)-2-bencilsuccínico", imagePath: "estructuras/tema-08/QFDOS-418_acido_r_2_bencilsuccinico.png", smiles: "O=C(O)C[C@@H](Cc1ccccc1)C(=O)O", badge: "configuración R" }
    ],
    difficulty: 'medium',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-14",
    topicId: 'tema-08',
    concept: "Del teprótido a la succinil-L-prolina",
    front: "¿Qué aportó el veneno de *Bothrops jararaca* al diseño de los IECA y por qué se pasó a un dipéptido mimético?",
    back: "El **teprótido** (pirGlu–Trp–Pro–Arg–Pro–Gln–Ile–Pro–Pro) es un nonapéptido del veneno. Inhibe la ECA (CI₅₀ = 0,9 µM) pero no se absorbe por vía oral. Los péptidos activos tenían **L-prolina en el C-terminal**.\n\nComo la ECA corta un **dipéptido**, la distancia entre el Zn²⁺ y el sitio catiónico del carboxilato debe ser mayor que en la carboxipeptidasa A. El mimético **succinil-L-prolina** fue el primer prototipo no peptídico: débil pero selectivo (CI₅₀ = 628 µM).",
    smiles: "O=C1CC[C@@H](C(=O)O)N1",
    structures: [
      { name: "Ácido L-piroglutámico", imagePath: "estructuras/tema-08/QFDOS-510_acido_l_piroglutamico.png", smiles: "O=C1CC[C@@H](C(=O)O)N1", badge: "residuo N-terminal del teprótido" },
      { name: "Succinil-L-prolina", imagePath: "estructuras/tema-08/QFDOS-419_succinil_l_prolina.png", smiles: "C1C[C@H](N(C1)C(=O)CCC(=O)O)C(=O)O", badge: "primer prototipo" }
    ],
    difficulty: 'medium',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-15",
    topicId: 'tema-08',
    concept: "Optimización hasta el captopril",
    front: "¿Qué dos cambios llevan de la succinil-L-prolina al captopril y qué aporta cada uno?",
    back: "1. **Metilo (2R) en el resto succinilo (SQ 13297):** llena el bolsillo **S1′** y mejora unas 12 veces (628 → 52 µM).\n2. **Carboxilato → tiol (–SH):** el tiol es un ligando del **Zn²⁺** mucho mejor (CI₅₀ = 23 nM).\n\nEn la ECA humana, el carboxilato terminal se une a **Lys511/Tyr520** (equivalentes a Arg-145 de la carboxipeptidasa A).",
    smiles: "C1C[C@H](N(C1)C(=O)CCC(=O)O)C(=O)O",
    structures: [
      { name: "Succinil-L-prolina", imagePath: "estructuras/tema-08/QFDOS-419_succinil_l_prolina.png", smiles: "C1C[C@H](N(C1)C(=O)CCC(=O)O)C(=O)O", badge: "628 µM" },
      { name: "(2R)-Metilsuccinil-L-prolina (SQ 13297)", imagePath: "estructuras/tema-08/QFDOS-420_2r_metilsuccinil_l_prolina_sq_13297.png", smiles: "C[C@H](CC(=O)O)C(=O)N1CCC[C@H]1C(=O)O", badge: "52 µM" },
      { name: "Captopril", imagePath: "estructuras/tema-08/QFDOS-421_captopril.png", smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O", badge: "23 nM" }
    ],
    difficulty: 'medium',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-16",
    topicId: 'tema-08',
    concept: "Inconvenientes del tiol del captopril",
    front: "¿Qué problemas da el grupo –SH del captopril y cómo se resolvieron?",
    back: "El tiol se asocia a **disgeusia** (sabor metálico) y **exantema cutáneo**, y se **oxida** a disulfuro. El profesor citó además vida media corta y neutropenia.\n\nSe sustituyó por un **carboxilato** como ligando del Zn²⁺ y se extendió la molécula al bolsillo **S1** con un fenetilo: nació el **enalaprilato**, nanomolar y sin tiol.",
    structures: [

    ],
    difficulty: 'medium',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-17",
    topicId: 'tema-08',
    concept: "Enalaprilato: qué interacciones hace con la ECA",
    front: "¿Qué grupos del enalaprilato interaccionan con la ECA y con qué bolsillos?",
    back: "- **Carboxilato central:** coordina el Zn²⁺.\n- **Carboxilato de la prolina:** enlace iónico con el sitio catiónico (Lys511/Tyr520).\n- **Anillo de prolina:** bolsillo **S2′**.\n- **Fenetilo:** bolsillo hidrófobo **S1**.\n- **C=O amídico:** enlace de hidrógeno.\n\nOcupa a la vez S1, S1′ y S2′.",
    smiles: "C[C@@H](C(=O)N1CCC[C@H]1C(=O)O)N[C@@H](CCC2=CC=CC=C2)C(=O)O",
    structures: [
      { name: "Enalaprilato", imagePath: "estructuras/tema-08/QFDOS-422_enalaprilato.png", smiles: "C[C@@H](C(=O)N1CCC[C@H]1C(=O)O)N[C@@H](CCC2=CC=CC=C2)C(=O)O", badge: "dicarboxilato, activo" }
    ],
    difficulty: 'hard',
    category: "Diseño racional de los IECA"
  },
  {
    id: "fc-08-18",
    topicId: 'tema-08',
    concept: "Enalapril y lisinopril: absorción oral",
    front: "¿Por qué el enalapril es un profármaco y por qué el lisinopril no lo necesita?",
    back: "El enalaprilato es un diácido con tres cargas a pH fisiológico: muy polar, absorción oral **< 10 %**; solo vía i.v. El **enalapril** es su **monoéster etílico**: más lipófilo, absorción **~60 %**, y las **esterasas hepáticas** liberan el enalaprilato.\n\nEl **lisinopril** cambia la alanina por **L-lisina** y conserva absorción oral suficiente (~25 %, lenta e incompleta) sin esterificar; no necesita activación hepática.",
    smiles: "C[C@@H](C(=O)N1CCC[C@H]1C(=O)O)N[C@@H](CCC2=CC=CC=C2)C(=O)O",
    structures: [
      { name: "Enalaprilato", imagePath: "estructuras/tema-08/QFDOS-422_enalaprilato.png", smiles: "C[C@@H](C(=O)N1CCC[C@H]1C(=O)O)N[C@@H](CCC2=CC=CC=C2)C(=O)O", badge: "activo" },
      { name: "Enalapril", imagePath: "estructuras/tema-08/QFDOS-423_enalapril.png", smiles: "CCOC(=O)[C@H](CCC1=CC=CC=C1)N[C@@H](C)C(=O)N2CCC[C@H]2C(=O)O", badge: "profármaco etílico" },
      { name: "Lisinopril", imagePath: "estructuras/tema-08/QFDOS-424_lisinopril.png", smiles: "C1C[C@H](N(C1)C(=O)[C@H](CCCCN)N[C@@H](CCC2=CC=CC=C2)C(=O)O)C(=O)O", badge: "L-lisina" }
    ],
    difficulty: 'medium',
    category: "Profármacos éster y variaciones estructurales"
  },
  {
    id: "fc-08-19",
    topicId: 'tema-08',
    concept: "Bioactivación del fosinopril",
    front: "¿Cómo se bioactiva el fosinopril y qué grupo coordina el zinc?",
    back: "Las **esterasas** hidrolizan el **éster propionílico** (no el enlace P–O). El **hidroxiéster** resultante es inestable, se degrada de forma espontánea y pierde **isobutiraldehído**. Queda el **fosfinato libre (–PO₂⁻)** del fosinoprilato, que coordina el **Zn²⁺**. El fenilbutilo ocupa S1 y el carboxilato terminal forma el enlace iónico.",
    smiles: "CCC(=O)O[C@@H](O[P@](=O)(CCCCc1ccccc1)CC(=O)N1C[C@H](C2CCCCC2)C[C@H]1C(=O)O)C(C)C",
    structures: [
      { name: "Fosinopril", imagePath: "estructuras/tema-08/QFDOS-517_fosinopril.png", smiles: "CCC(=O)O[C@@H](O[P@](=O)(CCCCc1ccccc1)CC(=O)N1C[C@H](C2CCCCC2)C[C@H]1C(=O)O)C(C)C", badge: "profármaco" },
      { name: "Hidroxiisobutilfosfinato del fosinopril", imagePath: "estructuras/tema-08/QFDOS-518_hidroxiisobutilfosfinato_del_fosinopril.png", smiles: "CC(C)C(O)OP(=O)(CCCCc1ccccc1)CC(=O)N1C[C@H](C2CCCCC2)C[C@H]1C(=O)O", badge: "hidroxiéster intermedio" },
      { name: "Fosinoprilato", imagePath: "estructuras/tema-08/QFDOS-519_fosinoprilato.png", smiles: "O=C(O)[C@@H]1C[C@@H](C2CCCCC2)CN1C(=O)CP(=O)(O)CCCCc1ccccc1", badge: "activo" }
    ],
    difficulty: 'hard',
    category: "Profármacos éster y variaciones estructurales"
  },
  {
    id: "fc-08-20",
    topicId: 'tema-08',
    concept: "Ramipril y perindopril: sustitutos de la prolina",
    front: "¿Qué cambio estructural introducen ramipril y perindopril y para qué?",
    back: "Sustituyen la prolina por **biciclos hidrófobos** para optimizar el bolsillo **S2′**: ramipril lleva un biciclo [3.3.0]; perindopril, el ácido octahidroindol-2-carboxílico. Mantienen la configuración (S) en todos los centros.",
    smiles: "CCOC(=O)[C@H](CCc1ccccc1)N[C@@H](C)C(=O)N1[C@H](C(=O)O)C[C@@H]2CCC[C@@H]21",
    structures: [
      { name: "Ramipril", imagePath: "estructuras/tema-08/QFDOS-520_ramipril.png", smiles: "CCOC(=O)[C@H](CCc1ccccc1)N[C@@H](C)C(=O)N1[C@H](C(=O)O)C[C@@H]2CCC[C@@H]21", badge: "ramipril" },
      { name: "Perindopril", imagePath: "estructuras/tema-08/QFDOS-521_perindopril.png", smiles: "CCC[C@H](N[C@@H](C)C(=O)N1[C@H](C(=O)O)C[C@@H]2CCCC[C@@H]21)C(=O)OCC", badge: "perindopril" }
    ],
    difficulty: 'medium',
    category: "Profármacos éster y variaciones estructurales"
  },
  {
    id: "fc-08-21",
    topicId: 'tema-08',
    concept: "IECA frente a ARA-II",
    front: "¿Qué diferencia hay entre un IECA y un ARA-II y por qué los IECA dan tos seca?",
    back: "Los **IECA** inhiben la ECA; al hacerlo, también frenan la degradación de la **bradicinina**, que se acumula (tos seca, edema). Los **ARA-II** (losartán, valsartán) bloquean el receptor **AT₁** sin inhibir ninguna enzima y sin acumular bradicinina, sea cual sea la ruta de síntesis de la angiotensina II.",
    smiles: "CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl",
    structures: [
      { name: "Losartán", imagePath: "estructuras/tema-08/QFDOS-417_losartan.png", smiles: "CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl", badge: "losartán" },
      { name: "Valsartán", imagePath: "estructuras/tema-08/QFDOS-522_valsartan.png", smiles: "CCCCC(=O)N(Cc1ccc(-c2ccccc2-c2nnn[nH]2)cc1)[C@H](C(=O)O)C(C)C", badge: "valsartán" }
    ],
    difficulty: 'easy',
    category: "IECA frente a ARA-II"
  },
  {
    id: "fc-08-22",
    topicId: 'tema-08',
    concept: "Síntesis del captopril",
    front: "¿Cuáles son los cuatro pasos de la síntesis estereoselectiva del captopril?",
    back: "1. **Adición de Michael 1,4** del ácido tioacético al ácido metacrílico → ácido 3-(acetiltio)-2-metilpropanoico (racémico).\n2. **Cloruro de acilo** con SOCl₂.\n3. **Amida con L-prolina** → mezcla de dos diastereoisómeros; se separa por cristalización el (S,S).\n4. **Aminólisis del tioéster** con NH₃ → captopril.",
    smiles: "C=C(C)C(=O)O",
    structures: [
      { name: "Ácido metacrílico", imagePath: "estructuras/tema-08/QFDOS-511_acido_metacrilico.png", smiles: "C=C(C)C(=O)O", badge: "aceptor de Michael" },
      { name: "Ácido tioacético", imagePath: "estructuras/tema-08/QFDOS-512_acido_tioacetico.png", smiles: "CC(=O)S", badge: "nucleófilo" },
      { name: "Ácido 3-(acetiltio)-2-metilpropanoico", imagePath: "estructuras/tema-08/QFDOS-513_acido_3_acetiltio_2_metilpropanoico.png", smiles: "CC(=O)SCC(C)C(=O)O", badge: "aducto racémico" },
      { name: "Cloruro de 3-(acetiltio)-2-metilpropanoilo", imagePath: "estructuras/tema-08/QFDOS-514_cloruro_de_3_acetiltio_2_metilpropanoilo.png", smiles: "CC(=O)SCC(C)C(=O)Cl", badge: "cloruro de acilo" },
      { name: "L-Prolina", imagePath: "estructuras/tema-08/QFDOS-515_l_prolina.png", smiles: "O=C(O)[C@@H]1CCCN1", badge: "enantiopura" },
      { name: "S-Acetilcaptopril", imagePath: "estructuras/tema-08/QFDOS-516_s_acetilcaptopril.png", smiles: "CC(=O)SC[C@@H](C)C(=O)N1CCC[C@H]1C(=O)O", badge: "(S,S)" },
      { name: "Captopril", imagePath: "estructuras/tema-08/QFDOS-421_captopril.png", smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O", badge: "captopril" }
    ],
    difficulty: 'medium',
    category: "Síntesis y estereoquímica"
  },
  {
    id: "fc-08-23",
    topicId: 'tema-08',
    concept: "Por qué L-prolina pura en la síntesis del captopril",
    front: "¿Por qué se obtienen diastereoisómeros y no enantiómeros al acoplar el cloruro de acilo con L-prolina?",
    back: "El acilo es **racémico** en C2 (50 % R, 50 % S) y la L-prolina es **enantiopura (S)**. El producto es una mezcla de **diastereoisómeros** (2S,1′S) y (2R,1′S). Los diastereoisómeros tienen **propiedades físicas distintas** (solubilidad, punto de fusión), de modo que se separan por **cristalización**; los enantiómeros serían idénticos en un medio aquiral y no se podrían separar así.",
    structures: [

    ],
    difficulty: 'hard',
    category: "Síntesis y estereoquímica"
  },
  {
    id: "fc-08-24",
    topicId: 'tema-08',
    concept: "Aminólisis del tioéster",
    front: "¿Por qué se puede quitar el acetilo del azufre con NH₃ y por qué sale el tiolato?",
    back: "El NH₃ ataca el carbonilo del tioéster (adición-eliminación) y sale el **tiolato**. El azufre, de tercer periodo, es más grande y polarizable que el oxígeno: estabiliza mejor la carga negativa, así que un tiolato es mejor grupo saliente que un alcóxido.",
    smiles: "CC(=O)SC[C@@H](C)C(=O)N1CCC[C@H]1C(=O)O",
    structures: [
      { name: "S-Acetilcaptopril", imagePath: "estructuras/tema-08/QFDOS-516_s_acetilcaptopril.png", smiles: "CC(=O)SC[C@@H](C)C(=O)N1CCC[C@H]1C(=O)O", badge: "tioéster" },
      { name: "Captopril", imagePath: "estructuras/tema-08/QFDOS-421_captopril.png", smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O", badge: "tiol libre" }
    ],
    difficulty: 'medium',
    category: "Síntesis y estereoquímica"
  },
  {
    id: "fc-08-25",
    topicId: 'tema-08',
    concept: "Estereocentros del captopril (S,S)",
    front: "¿Cómo se asigna la configuración CIP de los dos centros del captopril?",
    back: "- **Prolina (C2):** N del anillo > COOH > CH₂ del anillo > H → **S**.\n- **Cadena propanoilo (C2′):** CH₂SH > C(=O)N > CH₃ > H → **S**.\n\nEl captopril es **(S,S)** y hay que obtenerlo enantiopuro.",
    smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O",
    structures: [
      { name: "Captopril", imagePath: "estructuras/tema-08/QFDOS-421_captopril.png", smiles: "C[C@H](CS)C(=O)N1CCC[C@H]1C(=O)O", badge: "(S,S)" }
    ],
    difficulty: 'hard',
    category: "Síntesis y estereoquímica"
  },
  {
    id: "fc-08-26",
    topicId: 'tema-08',
    concept: "Síntesis del lisinopril (ejercicio 8.2)",
    front: "¿Qué reacciones llevan del 2-oxo-4-fenilbutanoato de etilo y la Nε-Boc-L-lisina al lisinopril?",
    back: "1. **Aminación reductora** con NaBH₃CN: imina y reducción *in situ* a la amina secundaria (intermedio B). El **Boc** protege el NH₂ ε.\n2. **Acoplamiento peptídico** con L-prolina y **DCC**.\n3. **Desprotección ácida** del Boc con **TFA**.\n4. **Saponificación** del éster etílico con NaOH/H₂O → lisinopril.",
    smiles: "CCOC(=O)C(=O)CCc1ccccc1",
    structures: [
      { name: "2-Oxo-4-fenilbutanoato de etilo", imagePath: "estructuras/tema-08/QFDOS-425_2_oxo_4_fenilbutanoato_de_etilo.png", smiles: "CCOC(=O)C(=O)CCc1ccccc1", badge: "cetoéster" },
      { name: "Nε-Boc-L-lisina", imagePath: "estructuras/tema-08/QFDOS-426_n_boc_l_lisina.png", smiles: "CC(C)(C)OC(=O)NCCCC[C@H](N)C(=O)O", badge: "Boc protege el NH₂ ε" },
      { name: "N-Carboxialquil-Nε-Boc-L-lisina", imagePath: "estructuras/tema-08/QFDOS-427_n_carboxialquil_n_boc_l_lisina.png", smiles: "CCOC(=O)[C@H](CCc1ccccc1)N[C@@H](CCCCNC(=O)OC(C)(C)C)C(=O)O", badge: "intermedio B" },
      { name: "Lisinopril", imagePath: "estructuras/tema-08/QFDOS-424_lisinopril.png", smiles: "C1C[C@H](N(C1)C(=O)[C@H](CCCCN)N[C@@H](CCC2=CC=CC=C2)C(=O)O)C(=O)O", badge: "lisinopril" }
    ],
    difficulty: 'hard',
    category: "Síntesis y estereoquímica"
  },
  {
    id: "fc-08-27",
    topicId: 'tema-08',
    concept: "Sacubitrilo y neprilisina",
    front: "¿Qué es el sacubitrilo y por qué se asocia a valsartán?",
    back: "El **sacubitrilo** es un **profármaco** (éster etílico) cuyo diácido activo coordina el **Zn²⁺** de la **neprilisina**, endopeptidasa neutra de zinc que degrada péptidos vasodilatadores (ANP y BNP). Se asocia a **valsartán** (sacubitrilo/valsartán): se frena la degradación de los vasodilatadores y se bloquea el AT₁.",
    smiles: "CCOC(=O)[C@H](C)C[C@@H](Cc1ccc(-c2ccccc2)cc1)NC(=O)CCC(=O)O",
    structures: [
      { name: "Sacubitril", imagePath: "estructuras/tema-08/QFDOS-523_sacubitril.png", smiles: "CCOC(=O)[C@H](C)C[C@@H](Cc1ccc(-c2ccccc2)cc1)NC(=O)CCC(=O)O", badge: "profármaco" },
      { name: "Valsartán", imagePath: "estructuras/tema-08/QFDOS-522_valsartan.png", smiles: "CCCCC(=O)N(Cc1ccc(-c2ccccc2-c2nnn[nH]2)cc1)[C@H](C(=O)O)C(C)C", badge: "asociado" }
    ],
    difficulty: 'medium',
    category: "Novedades terapéuticas del eje"
  },
  {
    id: "fc-08-28",
    topicId: 'tema-08',
    concept: "Otras dianas del eje: aldosterona sintasa, endotelina y mineralocorticoide",
    front: "¿Qué dianas tienen baxdrostat, esparsentán, aprocitentán y finerenona?",
    back: "- **Baxdrostat:** inhibidor selectivo de la **aldosterona sintasa (CYP11B2)**.\n- **Esparsentán:** antagonista dual de **AT₁ y ETA** (endotelina), con bifenilo tipo sartán.\n- **Aprocitentán:** antagonista de receptores de **endotelina** (hipertensión resistente).\n- **Finerenona:** antagonista no esteroideo del **receptor mineralocorticoide**.",
    smiles: "CCC(=O)N[C@@H]1CCCc2c(-c3ccc4c(c3)CCC(=O)N4C)cncc21",
    structures: [
      { name: "Baxdrostat", imagePath: "estructuras/tema-08/QFDOS-524_baxdrostat.png", smiles: "CCC(=O)N[C@@H]1CCCc2c(-c3ccc4c(c3)CCC(=O)N4C)cncc21", badge: "CYP11B2" },
      { name: "Esparsentán", imagePath: "estructuras/tema-08/QFDOS-525_esparsentan.png", smiles: "CCCCC1=NC2(CCCC2)C(=O)N1Cc1ccc(-c2ccccc2S(=O)(=O)Nc2noc(C)c2C)c(COCC)c1", badge: "AT₁/ETA" },
      { name: "Aprocitentán", imagePath: "estructuras/tema-08/QFDOS-526_aprocitentan.png", smiles: "NS(=O)(=O)Nc1ncnc(OCCOc2ncc(Br)cn2)c1-c1ccc(Br)cc1", badge: "endotelina" },
      { name: "Finerenona", imagePath: "estructuras/tema-08/QFDOS-527_finerenona.png", smiles: "CCOc1ncc(C)c2c1[C@H](c1ccc(C#N)cc1OC)C(C(N)=O)=C(C)N2", badge: "mineralocorticoide" }
    ],
    difficulty: 'medium',
    category: "Novedades terapéuticas del eje"
  },
  {
    id: "fc-08-29",
    topicId: 'tema-08',
    concept: "Bifenilo con tetrazol: losartán y valsartán",
    front: "¿Qué grupo estructural permite reconocer a losartán y valsartán y qué diana tienen?",
    back: "Los apuntes dan esta clave de reconocimiento: **bifenilo con tetrazol**. Es el rasgo común de los **ARA-II** losartán y valsartán, que son antagonistas del receptor **AT₁** de la angiotensina II. Bloquean el receptor sin inhibir ninguna enzima, de modo que no acumulan bradicinina.\n\nEl valsartán es un derivado acilado de la L-valina.\n\n[pendiente: el papel del tetrazol como bioisóstero del carboxilato no consta en los apuntes ni en las diapositivas revisadas; no se desarrolla aquí.]",
    smiles: "CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl",
    structures: [
      { name: "Losartán", imagePath: "estructuras/tema-08/QFDOS-417_losartan.png", smiles: "CCCCC1=NC(=C(N1CC2=CC=C(C=C2)C3=CC=CC=C3C4=NNN=N4)CO)Cl", badge: "ARA-II · bifenilo con tetrazol" },
      { name: "Valsartán", imagePath: "estructuras/tema-08/QFDOS-522_valsartan.png", smiles: "CCCCC(=O)N(Cc1ccc(-c2ccccc2-c2nnn[nH]2)cc1)[C@H](C(=O)O)C(C)C", badge: "ARA-II · bifenilo con tetrazol" }
    ],
    difficulty: 'easy',
    category: "IECA frente a ARA-II"
  }
];
