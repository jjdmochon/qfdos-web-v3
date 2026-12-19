import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MoleculeDrug } from '../../data/qfdosData';
import { CartasDeckView, BARAJAS, TemaCartas } from './CartasDeckView';
import { X, Layers, ShieldCheck, ExternalLink } from 'lucide-react';
import { CartasTema10Global, TEMA10_CARTAS } from './CartasTema10Global';
export type TemaCartasGlobal = TemaCartas | 10;

/** Versión pública de las barajas (repositorio qfdos-cartas): se abre sin iniciar sesión y se puede compartir */
const URL_CARTAS_PUBLICAS = 'https://jjdmochon.github.io/qfdos-cartas/';

interface CartasDocenteModalProps {
  onClose: () => void;
  onOpenAdmet?: (drug: MoleculeDrug) => void;
  /** Baraja con la que se abre el modal; se puede cambiar desde la cabecera. */
  temaInicial?: TemaCartasGlobal;
  /** Barajas que se pueden elegir; por defecto, todas. */
  temasDisponibles?: TemaCartasGlobal[];
}

export const CartasDocenteModal: React.FC<CartasDocenteModalProps> = ({
  onClose,
  onOpenAdmet,
  temaInicial = 1,
  temasDisponibles
}) => {
  const { isProfesor } = useAuth();
  const [tema, setTema] = useState<TemaCartasGlobal>(temaInicial);
  useEffect(() => { setTema(temaInicial); }, [temaInicial]);
  // En móvil las pestañas se desplazan: la del tema abierto tiene que quedar a la vista
  const pestanasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lista = pestanasRef.current;
    const activa = lista?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!lista || !activa) return;
    const izq = activa.offsetLeft - lista.offsetLeft;
    if (izq < lista.scrollLeft || izq + activa.offsetWidth > lista.scrollLeft + lista.clientWidth) {
      lista.scrollLeft = izq - (lista.clientWidth - activa.offsetWidth) / 2;
    }
  }, [tema]);
  const visibleTema = temasDisponibles && !temasDisponibles.includes(tema) ? temasDisponibles[0] ?? 1 : tema;
  const baraja = visibleTema === 10 ? null : BARAJAS[visibleTema];
  const nCartas = baraja?.farmacos.length ?? TEMA10_CARTAS.cantidad;
  const datosTema=(t:TemaCartasGlobal)=>t===10?TEMA10_CARTAS:{familia:BARAJAS[t].familia,cantidad:BARAJAS[t].farmacos.length};

  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAdmetFromDeck = (drug: MoleculeDrug) => {
    onClose();
    onOpenAdmet?.(drug);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-container qf-modal-cartas"
        style={{
          maxWidth: '1280px',
          width: '95vw',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del Modal */}
        <div
          className="modal-header"
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            background: 'var(--surface)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: '1 1 320px' }}>
            <div
              className="qf-modal-logo"
              style={{
                width: 42,
                height: 42,
                borderRadius: 9,
                background: '#ffffff',
                border: '1px solid var(--border-color, #e2e8f0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(30, 58, 138, 0.12)',
                overflow: 'hidden',
                flexShrink: 0,
                padding: 3
              }}
            >
              <img
                src={`${import.meta.env.BASE_URL}assets/Marca/qfdos-isotipo.png`}
                alt="Logo QFDOS"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('i.ibb.co')) {
                    target.src = 'https://i.ibb.co/HLCYDc3c/Logo-primario-QFDOS.png';
                  }
                }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)' }}>
                  Baraja de Fármacos QFDOS · Tema {visibleTema}
                </h3>
                <span className="qfdos-badge badge-mint" style={{ fontSize: '0.62rem', padding: '1px 6px', fontWeight: 800 }}>
                  <Layers size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                  Colección Oficial · {nCartas} Cartas
                </span>
              </div>
              <p className="qf-modal-desc" style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {nCartas} Cartas Coleccionables · {baraja?.titulo ?? TEMA10_CARTAS.titulo}{baraja?.farmacos.some(f => Object.values(f.indices ?? {}).some(v => typeof v === 'number')) ? ' · Escala comparativa de afinidad e índices SAR' : ''}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, maxWidth: '100%', marginLeft: 'auto' }}>
            {/* Selector de baraja por tema: en pantallas estrechas se desplaza en horizontal */}
            <div ref={pestanasRef} role="tablist" aria-label="Elegir baraja por tema" style={{ display: 'flex', gap: 4, minWidth: 0, overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: 2 }}>
              {(temasDisponibles ?? (Object.keys(BARAJAS).map(Number) as TemaCartas[])).map(t => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={visibleTema === t}
                  onClick={() => setTema(t)}
                  className={`btn btn-sm ${visibleTema === t ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '5px 12px', fontWeight: 800, fontSize: '0.74rem', whiteSpace: 'nowrap', flexShrink: 0 }}
                  title={`Baraja del Tema ${t} · ${datosTema(t).familia} (${datosTema(t).cantidad} cartas)`}
                >
                  Tema {t} · {datosTema(t).familia}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              className="btn btn-sm btn-ghost-clean"
              title="Cerrar ventana (Esc)"
              style={{ padding: '6px', borderRadius: '50%', flexShrink: 0 }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Cuerpo del Modal */}
        <div
          className="modal-body"
          style={{
            padding: '20px',
            overflowY: 'auto',
            background: 'var(--neutral-bg, #f8fafc)'
          }}
        >
          {visibleTema===10 ? <CartasTema10Global docente={isProfesor}/> : <CartasDeckView onOpenAdmet={handleAdmetFromDeck} showDocenteBanner={true} tema={visibleTema} />}
        </div>

        {/* Pie del Modal */}
        <div
          className="modal-footer"
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            background: 'var(--surface)'
          }}
        >
          <div className="qf-modal-pie-texto" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            Química Farmacéutica II (Grupo E) · Curso 2026/2027 · Universidad de Granada
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {visibleTema!==10 && <a
              href={`${URL_CARTAS_PUBLICAS}#tema-${String(visibleTema).padStart(2, '0')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline"
              style={{ padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="Versión de acceso abierto: se abre sin iniciar sesión y se puede compartir"
            >
              <ExternalLink size={14} /> Abrir la baraja pública
            </a>}
            <button onClick={onClose} className="btn btn-sm btn-primary" style={{ padding: '6px 16px' }}>
              Cerrar Baraja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
