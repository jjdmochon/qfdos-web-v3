export type TemaCartas = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Barajas que solo ve el profesor (el alumnado no las ve aunque el tema esté publicado). Para abrirlas, quitar el tema de esta lista. */
export const BARAJAS_SOLO_DOCENTE: TemaCartas[] = [];

export interface BarajaMeta {
  familia: string;
  cantidad: number;
  titulo: string;
}

/** Metadatos ligeros para Header, TemasSection y App sin arrastrar los 9 JSON completos ni CartasDeckView al bundle inicial. */
export const BARAJAS_META: Record<TemaCartas, BarajaMeta> = {
  1: { familia: 'Colinérgicos', cantidad: 20, titulo: 'Acetilcolina y neurotransmisión colinérgica' },
  2: { familia: 'Adrenérgicos', cantidad: 25, titulo: 'Noradrenalina y transmisión adrenérgica' },
  3: { familia: 'Dopaminérgicos', cantidad: 27, titulo: 'Dopamina: antiparkinsonianos y neurolépticos' },
  4: { familia: 'Serotoninérgicos', cantidad: 33, titulo: 'Serotonina: antidepresivos, antimigrañosos, ansiolíticos y antieméticos' },
  5: { familia: 'GABAérgicos', cantidad: 35, titulo: 'Aminoácidos como neurotransmisores: GABA, benzodiazepinas, neuroesteroides, fármacos Z y barbitúricos' },
  6: { familia: 'Opioides', cantidad: 35, titulo: 'Péptidos como neurotransmisores e hipnoanalgésicos' },
  7: { familia: 'Histaminérgicos', cantidad: 35, titulo: 'Histamina y antihistamínicos' },
  8: { familia: 'Inhibidores', cantidad: 27, titulo: 'Inhibidores enzimáticos farmacodinámicos I' },
  9: { familia: 'AINEs y prostanoides', cantidad: 22, titulo: 'Inhibidores enzimáticos farmacodinámicos II' }
};
