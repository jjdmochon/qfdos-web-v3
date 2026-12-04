// Los borradores del curso marcan con «[pendiente]» lo que aún no consta en las fuentes.
// Ese marcador nunca debe llegar al alumnado: se filtra aquí, en la capa de presentación.

/**
 * Devuelve el texto sin marcadores de pendiente.
 * - «[pendiente]» solo, o «[pendiente: …]» solo → cadena vacía (el bloque no se pinta).
 * - Frase útil seguida de «[pendiente…]» → se queda la frase; lo que sigue al marcador se descarta.
 */
export function limpiarPendiente(texto: string | null | undefined): string {
  if (typeof texto !== 'string') return '';
  const i = texto.search(/\[pendiente\b/i);
  return (i < 0 ? texto : texto.slice(0, i)).trim();
}

/** Copia profunda de un objeto de datos aplicando `limpiarPendiente` a todas sus cadenas. */
export function limpiarPendienteProfundo<T>(valor: T): T {
  if (typeof valor === 'string') return (/\[pendiente\b/i.test(valor) ? limpiarPendiente(valor) : valor) as unknown as T;
  if (Array.isArray(valor)) return valor.map(limpiarPendienteProfundo) as unknown as T;
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor as Record<string, unknown>).map(([k, v]) => [k, limpiarPendienteProfundo(v)])) as T;
  }
  return valor;
}
