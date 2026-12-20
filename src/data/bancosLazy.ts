import type { Flashcard, TestQuestion } from './qfdosData';

/** Conteos exactos de catálogo para evitar empaquetar ~768 KB de bancos de preguntas y flashcards en el chunk inicial. */
export const TOTALES_TEST_CATALOGO_T6T7: Record<string, { modelos: number; preguntas: number }> = {
  'tema-06': { modelos: 4, preguntas: 60 },
  'tema-07': { modelos: 4, preguntas: 60 }
};

export const CANTIDAD_PREGUNTAS_MODELO_1: Record<string, number> = {
  'tema-02': 15,
  'tema-03': 15,
  'tema-04': 15,
  'tema-05': 15,
  'tema-06': 15,
  'tema-07': 15,
  'tema-08': 15
};

export const CANTIDAD_FLASHCARDS_TEMA: Record<string, number> = {
  'tema-03': 21,
  'tema-04': 15,
  'tema-05': 31,
  'tema-06': 31,
  'tema-07': 34,
  'tema-08': 29
};

export function contarPreguntas(t: { id: string; testQuestions?: TestQuestion[] }): number {
  return (t.testQuestions?.length ?? 0) > 0 ? t.testQuestions!.length : (CANTIDAD_PREGUNTAS_MODELO_1[t.id] ?? 0);
}

export function contarFlashcards(t: { id: string; flashcards?: Flashcard[] }): number {
  return (t.flashcards?.length ?? 0) > 0 ? t.flashcards!.length : (CANTIDAD_FLASHCARDS_TEMA[t.id] ?? 0);
}

export function tieneBancoFlashcardsLazy(topicId: string): boolean {
  return Object.hasOwn(CANTIDAD_FLASHCARDS_TEMA, topicId);
}

export async function cargarBancoFlashcards(topicId: string): Promise<Flashcard[]> {
  switch (topicId) {
    case 'tema-03': return (await import('./tema03FlashcardsData')).TEMA3_FLASHCARDS;
    case 'tema-04': return (await import('./tema04FlashcardsData')).TEMA4_FLASHCARDS;
    case 'tema-05': return (await import('./tema05FlashcardsData')).TEMA5_FLASHCARDS;
    case 'tema-06': return (await import('./tema06FlashcardsData')).TEMA6_FLASHCARDS;
    case 'tema-07': return (await import('./tema07FlashcardsData')).TEMA7_FLASHCARDS;
    case 'tema-08': return (await import('./tema08FlashcardsData')).TEMA8_FLASHCARDS;
    default: return [];
  }
}

/** Banco ya compilado del primer modelo, solo para consumidores que necesitan las preguntas. */
export async function cargarBancoPreguntas(topicId: string): Promise<TestQuestion[]> {
  switch (topicId) {
    case 'tema-02': return (await import('./tema02ExamsData')).TEMA2_MODELO_1_TEST_QUESTIONS;
    case 'tema-03': return (await import('./tema03ExamsData')).TEMA3_MODELO_1_TEST_QUESTIONS;
    case 'tema-04': return (await import('./tema04ExamsData')).TEMA4_MODELO_1_TEST_QUESTIONS;
    case 'tema-05': return (await import('./tema05ExamsData')).TEMA5_MODELO_1_TEST_QUESTIONS;
    case 'tema-06': return (await import('./tema06ExamsData')).TEMA6_MODELO_1_TEST_QUESTIONS;
    case 'tema-07': return (await import('./tema07ExamsData')).TEMA7_MODELO_1_TEST_QUESTIONS;
    case 'tema-08': return (await import('./tema08ExamsData')).TEMA8_MODELO_1_TEST_QUESTIONS;
    default: return [];
  }
}

export async function completarPreguntasTema<T extends { id: string; testQuestions?: TestQuestion[] }>(tema: T): Promise<T> {
  if (tema.testQuestions?.length || !Object.hasOwn(CANTIDAD_PREGUNTAS_MODELO_1, tema.id)) return tema;
  return { ...tema, testQuestions: await cargarBancoPreguntas(tema.id) };
}

/** Únicamente para materializar un envío CMS ya solicitado, no para el arranque. */
export async function completarBancosTema<T extends { id: string; testQuestions?: TestQuestion[]; flashcards?: Flashcard[] }>(tema: T): Promise<T> {
  const [temaConPreguntas, fichas] = await Promise.all([
    completarPreguntasTema(tema),
    !tema.flashcards?.length && tieneBancoFlashcardsLazy(tema.id) ? cargarBancoFlashcards(tema.id) : undefined,
  ]);
  return fichas ? { ...temaConPreguntas, flashcards: fichas } : temaConPreguntas;
}
