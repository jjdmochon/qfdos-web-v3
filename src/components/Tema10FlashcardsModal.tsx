import {ilustracionesEstaticasT10} from '../services/ilustracionesEstaticas';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, LoaderCircle, X } from 'lucide-react';
import type { Flashcard, QfdosTopic } from '../data/qfdosData';
import { consultarT9 } from '../services/lecturaT9';
import { FlashcardsModal } from './FlashcardsModal';

const cms = (import.meta.env.VITE_PRACTICAS_WEBAPP_URL ?? '').trim();
const revision = 'T10-r6';

type FichaT10 = {
  id: string;
  concept: string;
  front: string;
  back: string;
  structures: { name: string; asset: string }[];
};

async function leerT10(op: string, more: object, signal: AbortSignal) {
  if (!cms) return null;
  const r = await consultarT9(`${cms}?accion=tema10Recursos`, { op, revision, ...more }, signal, 33000);
  return r.estado === 'lista' && r.datos.revision === revision ? r.datos : null;
}

export function Tema10FlashcardsModal({
  topic,
  estudio,
  onClose
}: {
  topic: QfdosTopic;
  estudio: boolean;
  onClose: () => void;
}) {
  const [texto, setTexto] = useState<FichaT10[] | null>(null);
  const [imagenes, setImagenes] = useState<Record<string, Record<string, string>>>({});
  const [estadoImg, setEstadoImg] = useState<Record<string, 'cargando' | 'error' | 'lista'>>({});
  const [activa, setActiva] = useState<{ id: string; volteada: boolean } | null>(null);
  const [errorTexto, setErrorTexto] = useState(false);
  const [intentoTexto, setIntentoTexto] = useState(0);
  const [intentoImg, setIntentoImg] = useState(0);
  const imgReq = useRef<AbortController | null>(null);

  useEffect(() => {
    const c = new AbortController();
    setErrorTexto(false);
    void leerT10('fichasTexto', {}, c.signal).then(d => {
      if (c.signal.aborted) return;
      if (d && Array.isArray(d.cards) && d.cards.length === 20) {
        setTexto(d.cards as FichaT10[]);
      } else {
        setErrorTexto(true);
      }
    }).catch(() => {
      if (!c.signal.aborted) setErrorTexto(true);
    });
    return () => {
      c.abort();
      imgReq.current?.abort();
    };
  }, [intentoTexto]);

  const alCambiarTarjeta = useCallback((card: Flashcard, volteada: boolean) => {
    setActiva(prev => (prev?.id === card.id && prev.volteada === volteada ? prev : { id: card.id, volteada }));
  }, []);

  // Carga bajo demanda las ilustraciones solo de la ficha volteada (sin precarga global)
  useEffect(() => {
    if (!texto || !activa?.volteada) return;
    const ficha = texto.find(f => f.id === activa.id);
    if (!ficha || !ficha.structures.length) return;
    const estadoActual = estadoImg[ficha.id];
    if (estadoActual === 'lista' || estadoActual === 'cargando' || estadoActual === 'error') return;

    imgReq.current?.abort();
    const c = new AbortController();
    imgReq.current = c;
    setEstadoImg(prev => ({ ...prev, [ficha.id]: 'cargando' }));
    void ilustracionesEstaticasT10(ficha.structures.map(a=>a.asset),c.signal).then(images=>images?{images}:c.signal.aborted?null:leerT10('fichasIlustraciones',{card:ficha.id},c.signal)).then(d => {
      if (c.signal.aborted || imgReq.current !== c) return;
      if (d && d.images && typeof d.images === 'object' && !Array.isArray(d.images)) {
        const map = d.images as Record<string, string>;
        setImagenes(prev => ({ ...prev, [ficha.id]: map }));
        setEstadoImg(prev => ({ ...prev, [ficha.id]: 'lista' }));
      } else {
        setEstadoImg(prev => ({ ...prev, [ficha.id]: 'error' }));
      }
    }).catch(() => {
      if (!c.signal.aborted && imgReq.current === c) {
        setEstadoImg(prev => ({ ...prev, [ficha.id]: 'error' }));
      }
    });
    return () => {
      c.abort();
      if (imgReq.current === c) imgReq.current = null;
      setEstadoImg(prev => {
        if (prev[ficha.id] !== 'cargando') return prev;
        const next = { ...prev };
        delete next[ficha.id];
        return next;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, activa?.id, activa?.volteada, intentoImg]);

  const reintentarImagen = () => {
    if (!activa) return;
    setEstadoImg(prev => {
      if (prev[activa.id] !== 'error') return prev;
      const next = { ...prev };
      delete next[activa.id];
      return next;
    });
    setIntentoImg(x => x + 1);
  };

  if (texto) {
    const cards: Flashcard[] = texto.map(f => ({
      id: f.id,
      topicId: topic.id,
      concept: f.concept,
      front: f.front,
      back: f.back,
      structures: f.structures.map(s => {
        const b64 = imagenes[f.id]?.[s.asset];
        return {
          name: s.name,
          imagePath: typeof b64 === 'string' && b64 ? `data:image/png;base64,${b64}` : undefined
        };
      })
    }));
    const stActiva = activa?.volteada ? estadoImg[activa.id] : undefined;
    const estadoEstructuras = stActiva === 'cargando' || stActiva === 'error' ? stActiva : undefined;
    return (
      <FlashcardsModal
        topic={{ ...topic, flashcards: cards }}
        privado
        repasoEstudio={estudio}
        onClose={onClose}
        onTarjetaActiva={alCambiarTarjeta}
        estadoEstructuras={estadoEstructuras}
        onReintentarEstructuras={reintentarImagen}
      />
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-container" role="dialog" aria-modal="true" aria-label="Flashcards del Tema 10" style={{ maxWidth: 820, width: '100%' }}>
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, fontSize: '1.05rem' }}>
            <Award size={19} /> Flashcards · Tema 10
          </h2>
          <button className="btn btn-sm btn-outline" onClick={onClose} aria-label="Cerrar flashcards">
            <X size={17} />
          </button>
        </div>
        <div className="modal-body" role="status" style={{ display: 'grid', gap: 10 }}>
          {errorTexto ? (
            <>
              <p>No se han podido cargar las fichas. Comprueba tu sesión o inténtalo otra vez.</p>
              <button type="button" className="btn btn-teal" onClick={() => setIntentoTexto(x => x + 1)}>Reintentar</button>
            </>
          ) : (
            <p><LoaderCircle size={16} style={{ verticalAlign: 'middle' }} /> Preparando las 20 fichas de estudio…</p>
          )}
        </div>
      </div>
    </div>
  );
}
