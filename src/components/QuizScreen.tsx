import { ArrowRight, Send, User } from "lucide-react";
import "./QuizScreen.css";
import type { CSSProperties, ReactNode } from 'react';

type Slot = { children: ReactNode; style?: CSSProperties };

export function QuizScreenOverlay({ children, onBackdrop }: { children: ReactNode; onBackdrop?: () => void }) {
  return <div className="modal-overlay" onClick={onBackdrop ? event => { if (event.target === event.currentTarget) onBackdrop(); } : undefined}>{children}</div>;
}

export function QuizScreenDialog({ children, label, style, stopClick = false }: Slot & { label?: string; stopClick?: boolean }) {
  return <div className="modal-container" role={label ? 'dialog' : undefined} aria-modal={label ? true : undefined} aria-label={label}
    style={style} onClick={stopClick ? event => event.stopPropagation() : undefined}>{children}</div>;
}

export function QuizScreenHeader({ children, style }: Slot) {
  return <div className="modal-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 12, ...style }}>{children}</div>;
}

export function QuizScreenBody({ children, style, tabPanel = false }: Slot & { tabPanel?: boolean }) {
  return <div className="modal-body" role={tabPanel ? 'tabpanel' : undefined} style={{ maxHeight: '75vh', overflowY: 'auto', padding: '1.25rem', ...style }}>{children}</div>;
}

export function QuizScreenFooter({ children, style }: Slot) {
  return <div className="modal-footer" style={style}>{children}</div>;
}

export function QuizScreenNotice({ children, style, error = false }: Slot & { error?: boolean }) {
  return <p role={error ? 'alert' : 'status'} style={error ? { color: 'var(--bad-ink)', ...style } : style}>{children}</p>;
}

export function QuizScreenResult({ children, style, live = false }: Slot & { live?: boolean }) {
  return <section className={`qfdos-card${live ? ' card-teal' : ''}`} role={live ? 'status' : undefined} style={style}>{children}</section>;
}

type QuestionItem = { id: string | number; number: number; answered: boolean };
export function QuizQuestionNavigation({ items, current, onChoose, showCount = false }: {
  items: QuestionItem[]; current: number; onChoose: (index: number) => void; showCount?: boolean;
}) {
  return <nav aria-label="Preguntas del modelo" style={{ display: 'flex', gap: showCount ? 6 : 5, flexWrap: 'wrap', ...(showCount && {
    alignItems: 'center', padding: '8px 10px', marginBottom: '0.85rem', borderRadius: 'var(--radius-md)',
    background: 'var(--surface-alt)', border: '1px solid var(--border-color)',
  }) }}>
    {showCount && <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: 4 }}>
      Respondidas {items.filter(item => item.answered).length} / {items.length}
    </span>}
    {items.map(({ id, number, answered }, index) => {
      const active = index === current;
      return <button key={id} type="button" onClick={() => onChoose(index)} aria-current={active ? 'step' : undefined}
        title={`Pregunta ${number} (${answered ? 'respondida' : 'sin responder'})`}
        className={showCount ? 'font-mono' : `btn btn-sm ${active ? 'btn-primary' : answered ? 'btn-teal' : 'btn-outline'}`}
        style={showCount ? { width: 26, height: 26, borderRadius: 6, cursor: 'pointer', fontSize: '0.72rem', fontWeight: 800,
          border: active ? '2px solid var(--navy)' : '1px solid var(--border-color)',
          background: answered ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface)', color: answered ? 'var(--ok-ink)' : 'var(--text-muted)' } : undefined}>{number}</button>;
    })}
  </nav>;
}

export function QuizInProgressBar({ identity, modeLabel, modelLabel, modelColor = 'var(--navy)', number, total }: {
  identity?: { name: string; email?: string }; modeLabel: string; modelLabel: string; modelColor?: string; number: number; total: number;
}) {
  return <div className="quiz-in-progress-user-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem',
    padding: '6px 12px', background: 'var(--surface-raised)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', flexWrap: 'wrap', gap: 8 }}>
    <div className="quiz-in-progress-identity" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', minWidth: 0 }}>
      <User size={14} color="var(--navy)" style={{ flexShrink: 0 }}/>
      {identity ? <><span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Evaluando a:</span><strong className="quiz-identity-value quiz-identity-name" title={identity.name} style={{ color: 'var(--text-title)' }}>{identity.name}</strong>
        {identity.email && <span className="font-mono quiz-identity-value" title={identity.email} style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>({identity.email})</span>}</> :
        <span style={{ color: 'var(--text-muted)' }}>{modeLabel}</span>}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
      <span className="qfdos-badge" style={{ fontSize: '0.68rem', background: modelColor, color: '#fff', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>{modelLabel} · {modeLabel}</span>
      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy-ink)', whiteSpace: 'nowrap' }}>Pregunta {number} de {total}</span>
    </div>
  </div>;
}

export function QuizQuestionMetadata({ id, children }: { id: string; children: ReactNode }) {
  return <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 6 }}>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>{children}</div>
    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>ID: {id}</div>
  </div>;
}

export function QuizQuestionTitle({ number, children }: { number: number; children: ReactNode }) {
  return <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-title)', lineHeight: 1.5, marginBottom: '1.25rem' }}>{number}. {children}</div>;
}

export function QuizOptionLetter({ index, selected }: { index: number; selected: boolean }) {
  return <span className="font-mono" style={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center',
    background: selected ? 'var(--navy)' : 'var(--surface-alt)', color: selected ? '#fff' : 'var(--text-main)', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{String.fromCharCode(65 + index)}</span>;
}

export function QuizNativeOption({ questionId, index, checked, onChoose, children, figures }: {
  questionId: string; index: number; checked: boolean; onChoose: () => void; children: ReactNode; figures?: ReactNode;
}) {
  return <div className={`quiz-native-option${checked ? ' quiz-native-option-selected' : ''}`}>
    <label>
      <input className="quiz-visually-hidden" type="radio" name={questionId} checked={checked} onChange={onChoose}/>
      <QuizOptionLetter index={index} selected={checked}/><span>{children}</span>
    </label>
    {figures && <div className="quiz-native-option-figures">{figures}</div>}
  </div>;
}

export function QuizExamFooterRow({ onExit, children }: { onExit: () => void; children: ReactNode }) {
  return <div className="quiz-in-progress-footer" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
    <button type="button" onClick={onExit} className="btn btn-sm btn-outline" style={{ whiteSpace: 'nowrap' }}>Salir del Examen</button>{children}
  </div>;
}

export function QuizExamNavActions({ onPrev, onNext, onSubmit, prevDisabled, nextDisabled, submitDisabled, submitText, submitTitle }: {
  onPrev: () => void; onNext: () => void; onSubmit: () => void; prevDisabled: boolean; nextDisabled: boolean; submitDisabled?: boolean; submitText: string; submitTitle?: string;
}) {
  return <div className="quiz-exam-nav" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
    <button type="button" onClick={onPrev} disabled={prevDisabled} className="btn btn-sm btn-outline">Anterior</button>
    <button type="button" onClick={onNext} disabled={nextDisabled} className="btn btn-sm btn-secondary">Siguiente <ArrowRight size={14}/></button>
    <button type="button" onClick={onSubmit} disabled={submitDisabled} className="btn btn-primary quiz-exam-submit" style={{ fontWeight: 700, whiteSpace: 'nowrap' }} title={submitTitle}>
      <Send size={15}/> {submitText}
    </button>
  </div>;
}
