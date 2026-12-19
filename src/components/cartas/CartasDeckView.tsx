import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import rawTema01 from '../../data/farmacosTema01.json';
import rawTema02 from '../../data/farmacosTema02.json';
import rawTema03 from '../../data/farmacosTema03.json';
import rawTema04 from '../../data/farmacosTema04.json';
import rawTema05 from '../../data/farmacosTema05.json';
import rawTema06 from '../../data/farmacosTema06.json';
import rawTema07 from '../../data/farmacosTema07.json';
import rawTema08 from '../../data/farmacosTema08.json';
import rawTema09 from '../../data/farmacosTema09.json';
import { limpiarPendienteProfundo } from '../../utils/textoPendiente';
import { MoleculeDrug } from '../../data/qfdosData';
import './cartas.css';
import {
  RotateCw,
  Search,
  Copy,
  Check,
  Sparkles,
  Layers,
  ShieldCheck,
  Info,
  Sun,
  Moon,
  Maximize2
} from 'lucide-react';
import { ImageLightboxModal, LightboxImagePayload } from '../ImageLightboxModal';

export interface FarmacoCartaIndices {
  AFI: number | null;
  SEL: number | null;
  EST: number | null;
  ORA: number | null;
  SNC: number | null;
  DUR: number | null;
  [key: string]: number | null;
}

export interface FarmacoCarta {
  id: string;
  nombre: string;
  relevancia: number | null;
  rol: string;
  grupo: string;
  badge: string;
  clase: string;
  formula: string;
  masa: number | null;
  smiles: string;
  estructura: string;
  indices: FarmacoCartaIndices;
  accion: string;
  indicacion?: string;
  diseno: string;
  examen: string;
  /** Situación de mercado: clave de `estados` en la baraja (en uso, retirado, nunca comercializado...). */
  estado?: string;
  /** Rótulo breve que acompaña al estado en la franja del anverso. */
  estadoCorto?: string;
  /** Detalle regulatorio (agencia, fecha y motivo) que se muestra al dorso. */
  regulatorio?: string;
  fuenteAFI?: { url: string; detalle: string };
  comparacion?: string;
}

export type TemaCartas = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Barajas que solo ve el profesor (el alumnado no las ve aunque el tema esté publicado). Para abrirlas, quitar el tema de esta lista. */
export const BARAJAS_SOLO_DOCENTE: TemaCartas[] = [];

export interface EstadoRegulatorio {
  etiqueta: string;
  color: string;
}

export interface BarajaTema {
  tema: number;
  titulo: string;
  grupos: Record<string, string>;
  /** Opcional: si la baraja lo define, las cartas muestran su estado regulatorio y se puede filtrar por él. */
  estados?: Record<string, EstadoRegulatorio>;
  /** Nota metodológica de la baraja (se muestra bajo el aviso docente solo en barajas del profesor). */
  nota?: string;
  /** Texto de un índice sin valor (por defecto «sin fuente»; el Tema 8 usa «sin datos»). */
  etiquetaSinDato?: string;
  /** Si se define, solo se pintan estos índices en el anverso (el Tema 8 muestra solo AFI). */
  indicesVisibles?: string[];
  farmacos: FarmacoCarta[];
}

/** Sello sobre la estructura para los fármacos que no están en el mercado o volvieron con restricciones. */
const SELLO_ESTADO: Record<string, string> = {
  retirado: 'RETIRADO',
  descatalogado: 'DESCATALOGADO',
  nunca: 'NO COMERCIAL.',
  reintroducido: 'REINTRODUCIDO',
  controlado: 'CONTROLADA',
};

/** Barajas disponibles. Para añadir un tema: JSON en src/data, SVG en public/cartas/estructuras y una entrada aquí. */
export const BARAJAS: Record<TemaCartas, BarajaTema & { familia: string }> = {
  1: { ...(rawTema01 as unknown as BarajaTema), familia: 'Colinérgicos' },
  2: { ...(rawTema02 as unknown as BarajaTema), familia: 'Adrenérgicos' },
  3: { ...(rawTema03 as unknown as BarajaTema), familia: 'Dopaminérgicos' },
  4: { ...(rawTema04 as unknown as BarajaTema), familia: 'Serotoninérgicos' },
  5: { ...(rawTema05 as unknown as BarajaTema), familia: 'GABAérgicos' },
  6: { ...(rawTema06 as unknown as BarajaTema), familia: 'Opioides' },
  7: { ...(rawTema07 as unknown as BarajaTema), familia: 'Histaminérgicos' },
  // Tema 8: el JSON puede marcar con «[pendiente]» lo que no consta en las fuentes; se filtra aquí. Los índices sin valor dicen «sin datos».
  8: { ...(limpiarPendienteProfundo(rawTema08) as unknown as BarajaTema), etiquetaSinDato: 'sin datos', indicesVisibles: ['AFI'], familia: 'Inhibidores' },
  9: { ...(rawTema09 as unknown as BarajaTema), familia: 'AINEs y prostanoides' },
};

export interface CartasDeckViewProps {
  onOpenAdmet?: (drug: MoleculeDrug) => void;
  showDocenteBanner?: boolean;
  /** Tema cuya baraja se muestra (1 por defecto). */
  tema?: TemaCartas | 10;
  barajaAutenticada?: BarajaTema & {familia:string};
  alVerCarta?: (id:string,reintentar?:boolean)=>void;
  estadoCarta?: (id:string)=>'pendiente'|'error'|'lista';
  mostrarMetodologia?: boolean;
}

const ORDEN_INDICES = ['AFI', 'SEL', 'EST', 'ORA', 'SNC', 'DUR'] as const;

/**
 * Los rótulos en mayúsculas convierten α y β en Α y Β, idénticas a la A y la B latinas.
 * Las letras griegas se envuelven en un span que anula el text-transform.
 */
const conGriegas = (texto: string): React.ReactNode =>
  texto.split(/([\u0391-\u03A9\u03B1-\u03C9]+)/).map((trozo, i) =>
    /[\u0391-\u03A9\u03B1-\u03C9]/.test(trozo)
      ? <span key={i} className="qf-griega">{trozo}</span>
      : trozo
  );

export const CartasDeckView: React.FC<CartasDeckViewProps> = ({
  showDocenteBanner = true,
  tema = 1, barajaAutenticada, alVerCarta, estadoCarta, mostrarMetodologia = true
}) => {
  const baraja = barajaAutenticada ?? (tema===10 ? BARAJAS[1] : BARAJAS[tema]);
  const gridPrivado=useRef<HTMLDivElement|null>(null);
  const [activeGroup, setActiveGroup] = useState<string>('todos');
  const [activeEstado, setActiveEstado] = useState<string>('todos');
  const estados = baraja.estados;
  const [searchTerm, setSearchTerm] = useState('');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cardTheme, setCardTheme] = useState<'clean' | 'dark'>('clean');
  const [lightboxImage, setLightboxImage] = useState<LightboxImagePayload | null>(null);

  const farmacos = useMemo(() => {
    return (baraja.farmacos || []) as FarmacoCarta[];
  }, [baraja]);
  // Los índices 0-99 solo se pintan si alguna carta de la baraja los trae
  const hayIndices = useMemo(
    () => tema===10 && !!baraja.indicesVisibles?.length || farmacos.some(f => ORDEN_INDICES.some(k => typeof f.indices?.[k] === 'number')),
    [farmacos,baraja.indicesVisibles,tema]
  );

  // Al cambiar de baraja se reinician filtro, búsqueda y cartas volteadas
  useEffect(() => {
    setActiveGroup('todos');
    setActiveEstado('todos');
    setSearchTerm('');
    setFlippedCards({});
  }, [tema]);

  const baseUrl = import.meta.env.BASE_URL || '/';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  // Agrupaciones y conteos
  const gruposConteo = useMemo(() => {
    const counts: Record<string, number> = { todos: farmacos.length };
    Object.keys(baraja.grupos || {}).forEach(g => { counts[g] = 0; });
    farmacos.forEach(f => {
      if (counts[f.grupo] !== undefined) {
        counts[f.grupo]++;
      }
    });
    return counts;
  }, [farmacos, baraja]);

  const estadosConteo = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!estados) return counts;
    Object.keys(estados).forEach(k => { counts[k] = 0; });
    farmacos.forEach(f => {
      if (f.estado && counts[f.estado] !== undefined) counts[f.estado]++;
    });
    return counts;
  }, [farmacos, estados]);

  // Solo los estados con alguna carta: la barra y el filtro no muestran categorías vacías
  const estadosVisibles = useMemo(
    () => (estados ? Object.entries(estados).filter(([k]) => estadosConteo[k] > 0) : []),
    [estados, estadosConteo]
  );

  // Fármacos filtrados
  const filteredFarmacos = useMemo(() => {
    const term = searchTerm.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    return farmacos.filter(f => {
      const matchGrupo = activeGroup === 'todos' || f.grupo === activeGroup;
      if (!matchGrupo) return false;
      if (activeEstado !== 'todos' && f.estado !== activeEstado) return false;

      if (!term) return true;

      const n = (f.nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const r = (f.rol || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const c = (f.clase || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const ind = (f.indicacion || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const acc = (f.accion || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const dis = (f.diseno || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const s = (f.smiles || '').toLowerCase();
      const reg = (f.regulatorio || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      return (tema===10 && f.id.toLowerCase().includes(term)) || n.includes(term) || r.includes(term) || c.includes(term) || ind.includes(term) || acc.includes(term) || dis.includes(term) || s.includes(term) || reg.includes(term);
    });
  }, [farmacos, activeGroup, activeEstado, searchTerm, tema]);
  useEffect(()=>{
    if(!alVerCarta || !gridPrivado.current)return;
    const tarjetas=gridPrivado.current.querySelectorAll<HTMLElement>('[data-carta-privada]');
    if(typeof IntersectionObserver==='undefined'){tarjetas.forEach(e=>{if(e.dataset.cartaPrivada)alVerCarta(e.dataset.cartaPrivada);});return;}
    const observar = new IntersectionObserver(entradas=>entradas.forEach(e=>{
      if(!e.isIntersecting)return;
      const id=(e.target as HTMLElement).dataset.cartaPrivada;
      if(id)alVerCarta(id);
      observar.unobserve(e.target);
    }),{rootMargin:'110px'});
    tarjetas.forEach(e=>observar.observe(e));
    return()=>observar.disconnect();
  },[alVerCarta,filteredFarmacos]);

  // Manejo de giro individual
  const toggleFlip = useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    alVerCarta?.(id);
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }, [alVerCarta]);

  // Girar todas las cartas
  const handleToggleAll = () => {
    const anyFlipped = Object.values(flippedCards).some(Boolean);
    if (anyFlipped) {
      setFlippedCards({});
    } else {
      const allFlipped: Record<string, boolean> = {};
      farmacos.forEach(f => {
        allFlipped[f.id] = true;
      });
      setFlippedCards(allFlipped);
    }
  };

  // Copiar SMILES
  const handleCopySmiles = (id: string, smiles: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(smiles);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const isAnyFlipped = Object.values(flippedCards).some(Boolean);

  return (
    <div className={`qf-deck-container qf-deck--theme-${cardTheme}`}>
      {/* Cabecera Docente */}
      {showDocenteBanner && (
        <div className="qf-deck-header-banner">
          <div className="qf-deck-header-info">
            <div
              className="qf-deck-header-icon"
              style={{
                background: '#ffffff',
                border: '1px solid rgba(30, 58, 138, 0.15)',
                padding: 3,
                overflow: 'hidden'
              }}
            >
              <img
                src={`${cleanBase}assets/Marca/qfdos-isotipo.png`}
                alt="Logo QFDOS"
                style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 6 }}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('i.ibb.co')) {
                    target.src = 'https://i.ibb.co/HLCYDc3c/Logo-primario-QFDOS.png';
                  }
                }}
              />
            </div>
            <div className="qf-deck-header-titles">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2>Cartas Coleccionables de Fármacos · Tema {tema}</h2>
                <span className="qf-deck-badge-docente">
                  <Sparkles size={13} /> Material Oficial de Estudio · QFDOS
                </span>
              </div>
              <p>
                {farmacos.length} Fármacos {baraja.familia} · {baraja.titulo}. Sistema <strong>2627 QFDOS Structural Affinity Identity</strong>.
              </p>
            </div>
          </div>
          <div className="qf-deck-header-version" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="qfdos-badge badge-teal" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
              QFDOS v3.0 · Curso 2026/27
            </span>
          </div>
        </div>
      )}

      {/* Nota Metodológica */}
      {mostrarMetodologia && <div className="qf-deck-nota">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <Info size={16} color="var(--secondary, #0d9488)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Aviso docente:</strong> {tema === 10 ? 'AFI del Tema 10: Ki con fuente y diana verificadas.' : tema === 9 ? 'Cartas de estudio. El AFI expresa afinidad comparativa, no una pauta clínica.' : hayIndices ? 'Los índices de 0 a 99 (AFI, SEL, EST, ORA, SNC, DUR) constituyen una escala docente comparativa calibrada para la docencia de QFDOS, no constantes experimentales directas. Las fórmulas moleculares, masas isotópicas, SMILES, dianas moleculares, acciones farmacológicas e indicaciones clínicas sí son datos experimentales certificados.' : 'Las fórmulas moleculares, masas isotópicas, SMILES, dianas moleculares, acciones farmacológicas e indicaciones clínicas proceden de los apuntes del tema y de las bases de datos citadas en cada carta.'}
            {baraja.nota ? (
              <span style={{ display: 'block', marginTop: 6 }}>{baraja.nota}</span>
            ) : null}
          </div>
        </div>
      </div>}

      {/* Estado regulatorio: reparto y filtro (solo en barajas que lo definen) */}
      {estados && (
        <div className="qf-estados">
          <div className="qf-estados-barra" role="img" aria-label="Reparto de la baraja por estado regulatorio">
            {estadosVisibles.map(([k, e]) => (
              <span
                key={k}
                style={{ width: `${(estadosConteo[k] / Math.max(farmacos.length, 1)) * 100}%`, background: e.color }}
                title={`${e.etiqueta}: ${estadosConteo[k]}`}
              />
            ))}
          </div>
          <div className="qf-deck-filters" role="group" aria-label="Filtrar por estado regulatorio">
            <button
              type="button"
              className={`qf-filtro-btn ${activeEstado === 'todos' ? 'active' : ''}`}
              onClick={() => setActiveEstado('todos')}
            >
              Todos los estados <span className="qf-filtro-count">{farmacos.length}</span>
            </button>
            {estadosVisibles.map(([k, e]) => (
              <button
                key={k}
                type="button"
                className={`qf-filtro-btn qf-filtro-estado ${activeEstado === k ? 'active' : ''}`}
                style={{ ['--qf-st' as string]: e.color } as React.CSSProperties}
                onClick={() => setActiveEstado(k)}
              >
                <i aria-hidden="true" /> {e.etiqueta} <span className="qf-filtro-count">{estadosConteo[k] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Barra de Herramientas: Filtros + Búsqueda + Giro */}
      <div className="qf-deck-toolbar">
        {/* Filtros de grupo */}
        <div className="qf-deck-filters">
          <button
            type="button"
            className={`qf-filtro-btn ${activeGroup === 'todos' ? 'active' : ''}`}
            onClick={() => setActiveGroup('todos')}
          >
            Todos <span className="qf-filtro-count">{gruposConteo.todos}</span>
          </button>
          {Object.entries(baraja.grupos || {}).map(([clave, etiqueta]) => (
            <button
              key={clave}
              type="button"
              className={`qf-filtro-btn ${activeGroup === clave ? 'active' : ''}`}
              onClick={() => setActiveGroup(clave)}
            >
              {conGriegas(etiqueta)} <span className="qf-filtro-count">{gruposConteo[clave] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* Acciones: Buscador y Flip All */}
        <div className="qf-deck-actions">
          <div className="qf-search-input-wrap">
            <Search size={14} className="qf-search-icon" />
            <input
              type="text"
              placeholder="Buscar fármaco, diana o SMILES..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="qf-theme-toggle-btn"
            onClick={() => setCardTheme(t => t === 'clean' ? 'dark' : 'clean')}
            title={cardTheme === 'clean' ? 'Cambiar a modo marino oscuro' : 'Cambiar a modo limpio'}
            aria-label="Alternar diseño limpio u oscuro de las cartas"
          >
            {cardTheme === 'clean' ? <Moon size={13} /> : <Sun size={13} />}
            <span>{cardTheme === 'clean' ? 'Modo Marino' : 'Modo Limpio'}</span>
          </button>

          <button
            type="button"
            className="qf-flip-all-btn"
            onClick={handleToggleAll}
            title="Girar todas las cartas al anverso o dorso"
          >
            <RotateCw size={13} />
            <span>{isAnyFlipped ? 'Ver Anverso' : 'Voltear Todas'}</span>
          </button>
        </div>
      </div>

      {/* Grid de Cartas */}
      {filteredFarmacos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            {searchTerm
              ? <>No se encontraron cartas que coincidan con el filtro &quot;{searchTerm}&quot;.</>
              : <>Ninguna carta combina ese estado y esa clase.</>}
          </p>
        </div>
      ) : (
        <div className="qf-cartas-grid" ref={gridPrivado}>
          {filteredFarmacos.map(f => {
            const isFlipped = !!flippedCards[f.id];
            const sinImagen = !f.estructura;
            const privada=tema===10&&/^data:image\/png;base64,iVBOR/.test(f.estructura);
            const estadoPrivado=estadoCarta?.(f.id);
            const isReshiki = !sinImagen && /^estructuras\/(tema-06|tema-08|cartas-tema-07)\//.test(f.estructura);
            const fondoSinInvertir = privada || isReshiki || (!sinImagen && /^estructuras\/tema-09\//.test(f.estructura));
            const imgSrc = sinImagen
              ? ''
              : privada ? f.estructura : isReshiki
                ? `${cleanBase}${f.estructura}`
                : `${cleanBase}cartas/${f.estructura}`;
            const est = estados && f.estado ? estados[f.estado] : undefined;
            const sello = f.estado ? SELLO_ESTADO[f.estado] : undefined;

            return (
              <div
                key={f.id}
                className={`qf-carta-item ${isFlipped ? 'is-flipped' : ''}`}
                data-grupo={f.grupo}
                data-carta-privada={alVerCarta ? f.id : undefined}
                data-estado={f.estado}
                style={est ? ({ ['--qf-st' as string]: est.color } as React.CSSProperties) : undefined}
                onClick={(e) => toggleFlip(f.id, e)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFlip(f.id);
                  }
                }}
                aria-pressed={isFlipped}
                aria-label={`Carta de ${f.nombre}${est ? `, ${est.etiqueta}` : ''}, pulsar para ver reverso con acción y farmacóforo`}
              >
                <div className="qf-carta-inner">
                  {/* ANVERSO */}
                  <div className="qf-cara qf-cara--frente">
                    {/* Hexagon Mesh Pattern SVG */}
                    <svg className="qf-trama-mesh" viewBox="0 0 240 340" aria-hidden="true">
                      <defs>
                        <pattern id={`qf-hex-${f.id}`} width="52" height="45" patternUnits="userSpaceOnUse">
                          <polygon
                            points="13,0 39,0 52,22.5 39,45 13,45 0,22.5"
                            fill="none"
                            stroke={cardTheme === 'clean' ? '#1e3a8a' : '#ffffff'}
                            strokeOpacity={cardTheme === 'clean' ? '0.1' : '0.4'}
                            strokeWidth="1.2"
                          />
                        </pattern>
                      </defs>
                      <rect width="240" height="340" fill={`url(#qf-hex-${f.id})`} />
                    </svg>

                    {/* Franja de estado regulatorio */}
                    {est && (
                      <div className="qf-estado-franja">
                        <span>{est.etiqueta}</span>
                        {f.estadoCorto && <small>{f.estadoCorto}</small>}
                      </div>
                    )}

                    {/* Cabecera: Relevancia, Rol y Badge con sello oficial QFDOS */}
                    <div className="qf-cabecera">
                      <div>
                        {f.relevancia != null && <div className="qf-rel">{f.relevancia}</div>}
                        {f.rol && <div className="qf-rol">{conGriegas(f.rol)}</div>}
                      </div>
                      <div className="qf-cabecera-der">
                        <span className="qf-badge">{f.badge}</span>
                        <div className="qf-card-brand-stamp" title="Química Farmacéutica II (Grupo E)">
                          <img
                            src={`${cleanBase}assets/Marca/qfdos-isotipo.png`}
                            alt="QFDOS"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.src.includes('i.ibb.co')) {
                                target.src = 'https://i.ibb.co/HLCYDc3c/Logo-primario-QFDOS.png';
                              }
                            }}
                          />
                          <span>QFDOS</span>
                        </div>
                      </div>
                    </div>

                    {/* Contenedor Molecular con render ReShiki o SVG */}
                    <div className={`qf-estructura ${fondoSinInvertir ? 'qf-estructura--reshiki' : ''}`}>
                      {sinImagen ? (
                        estadoPrivado==='error' ? <button type="button" className="btn btn-sm btn-outline" onClick={e=>{e.stopPropagation();alVerCarta?.(f.id,true);}}>Reintentar imagen</button> :
                        <span className="qf-sin-estructura">{estadoPrivado==='pendiente'?'Cargando estructura ReShiki…':'Estructura no dibujada en el tema'}</span>
                      ) : (
                      <img
                        src={imgSrc}
                        alt={`Estructura molecular 2D de ${f.nombre}`}
                        loading="lazy"
                        onError={(e) => {
                          if(privada)return;
                          // Fallback si la ruta relativa falla
                          const target = e.currentTarget;
                          if (!target.src.includes('public')) {
                            target.src = f.estructura.startsWith('estructuras/')
                              ? `/${f.estructura}`
                              : `/cartas/${f.estructura}`;
                          }
                        }}
                      />
                      )}
                      {sello && <span className="qf-estado-sello">{sello}</span>}
                      {!sinImagen && (
                        <button
                          type="button"
                          className="qf-zoom-btn"
                          aria-label={`Ampliar estructura de ${f.nombre}`}
                          title="Ampliar estructura a pantalla completa"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxImage({
                              src: imgSrc,
                              alt: `Estructura molecular 2D de ${f.nombre}`,
                              title: f.nombre,
                              subtitle: f.clase,
                              tag: f.badge,
                              hideDownload: privada || tema === 10
                            });
                          }}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <Maximize2 size={13} />
                        </button>
                      )}
                    </div>

                    {/* Nombre y Clase Farmacológica */}
                    <div className="qf-nombre">{f.nombre}</div>
                    <div className="qf-clase">{f.clase}</div>

                    {/* Regla separadora */}
                    <div className="qf-regla" />

                    {/* Índices Comparativos */}
                    {hayIndices && f.indices && (
                    <div className="qf-indices">
                      {ORDEN_INDICES.filter(k => !baraja.indicesVisibles || baraja.indicesVisibles.includes(k)).map(key => {
                        const val = f.indices[key];
                        const text = val === null || val === undefined ? (baraja.etiquetaSinDato ?? 'sin fuente') : String(val).padStart(2, '0');
                        const widthPct = val === null || val === undefined ? 0 : val;
                        return (
                          <div key={key} className="qf-indice">
                            <b>{key}</b>
                            <i>
                              <span style={{ width: `${widthPct}%` }} />
                            </i>
                            <em className={val === null || val === undefined ? 'qf-indice-sf' : undefined}>{text}</em>
                          </div>
                        );
                      })}
                    </div>
                    )}

                    {/* Pie: Fórmula y Masa Molecular */}
                    <div className="qf-pie">
                      <span>{[f.formula, f.masa != null ? `${Number(f.masa).toFixed(2)} Da` : ''].filter(Boolean).join(' · ')}</span>
                      <span className="qf-flip-hint">
                        <RotateCw size={10} /> Girar
                      </span>
                    </div>
                  </div>

                  {/* DORSO */}
                  <div className="qf-cara qf-cara--dorso">
                    {/* Hexagon Mesh Pattern SVG */}
                    <svg className="qf-trama-mesh" viewBox="0 0 240 340" aria-hidden="true">
                      <rect width="240" height="340" fill={`url(#qf-hex-${f.id})`} />
                    </svg>

                    {/* Cabecera Dorso */}
                    <div className="qf-dorso-header" onClick={(e) => toggleFlip(f.id, e)} title="Pulsar para voltear al anverso">
                      <div className="qf-nombre">{f.nombre}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="qf-badge" style={{ fontSize: '9px', padding: '2px 6px' }}>{f.badge}</span>
                        <div className="qf-card-brand-stamp" title="Química Farmacéutica II (Grupo E)">
                          <img
                            src={`${cleanBase}assets/Marca/qfdos-isotipo.png`}
                            alt="QFDOS"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.src.includes('i.ibb.co')) {
                                target.src = 'https://i.ibb.co/HLCYDc3c/Logo-primario-QFDOS.png';
                              }
                            }}
                          />
                          <span>QFDOS</span>
                        </div>
                      </div>
                    </div>

                    {/* Contenido Desplazable del Dorso */}
                    <div className="qf-dorso-scroll" onClick={(e) => e.stopPropagation()}>
                      {/* SMILES con botón de copiado */}
                      {f.smiles && (
                      <div className="qf-smiles-box">
                        <span className="qf-smiles-text">{f.smiles}</span>
                        <button
                          type="button"
                          className="qf-smiles-copy-btn"
                          onClick={(e) => handleCopySmiles(f.id, f.smiles, e)}
                          title="Copiar código SMILES al portapapeles"
                        >
                          {copiedId === f.id ? <Check size={12} color="#0d9488" /> : <Copy size={12} />}
                        </button>
                      </div>
                      )}

                      {est && f.regulatorio && (
                        <div className="qf-estado-dorso">
                          <h3>{est.etiqueta}</h3>
                          <p>{f.regulatorio}</p>
                        </div>
                      )}

                      <h3>Acción Farmacológica</h3>
                      <p>{f.accion || (estadoPrivado==='error'?'No se ha podido cargar la carta. Voltea y reintenta.':estadoPrivado==='pendiente'?'Cargando carta…':'')}</p>
                      {f.fuenteAFI&&<><h3>Fuente AFI</h3><p>{f.fuenteAFI.detalle} · <a href={f.fuenteAFI.url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()}>Ver fuente</a></p></>}

                      {f.indicacion && (<><h3>Indicación Clínica</h3>
                      <p>{f.indicacion}</p></>)}

                      {f.diseno && (<><h3>Clave de Diseño Molecular</h3>
                      <p>{f.diseno}</p></>)}

                      {f.comparacion&&<><h3>Con qué compararlo</h3><p>{f.comparacion}</p></>}

                      {f.examen && (
                      <div className="qf-examen">
                        <strong>
                          <Sparkles size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                          Clave Examen QFDOS
                        </strong>
                        {f.examen}
                      </div>
                      )}
                    </div>

                    {/* Botón de voltear en dorso */}
                    <div className="qf-dorso-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="qf-dorso-btn qf-dorso-btn--secondary"
                        onClick={(e) => toggleFlip(f.id, e)}
                        title="Voltear carta al anverso"
                        style={{ width: '100%', padding: '7px 12px', fontSize: '11px', gap: '6px' }}
                      >
                        <RotateCw size={12} /> Voltear al anverso
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <ImageLightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
};
