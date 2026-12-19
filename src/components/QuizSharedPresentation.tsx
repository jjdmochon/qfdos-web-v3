import type { ReactNode } from 'react';

export function QuizModelGrid({ children, label, compact = false }: { children: ReactNode; label?: string; compact?: boolean }) {
  return <div role={label ? 'group' : undefined} aria-label={label} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: compact ? 8 : 12, marginBottom: compact ? undefined : 12 }}>{children}</div>;
}

export function QuizModeSelector({ examMode, onMode, description, disabled = false }: {
  examMode: boolean; onMode: (exam: boolean) => void; description: string; disabled?: boolean;
}) {
  const buttonStyle = { fontSize: '0.78rem', fontWeight: 700, padding: '7px 14px', whiteSpace: 'nowrap' };
  return <section className="quiz-mode-selector-wrap" aria-label="Modalidad de Realización" style={{
    marginTop: 12, padding: '12px 14px', background: 'var(--surface-raised)', border: '1.5px solid var(--border-color)',
    borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
  }}>
    <div style={{ flex: 1, minWidth: 'min(220px, 100%)' }}>
      <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-title)' }}>Modalidad de Realización:</div>
      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{description}</div>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button type="button" aria-pressed={examMode} disabled={disabled} onClick={() => onMode(true)} className={`btn btn-sm ${examMode ? 'btn-primary' : 'btn-outline'}`} style={buttonStyle}>Modo Examen</button>
      <button type="button" aria-pressed={!examMode} disabled={disabled} onClick={() => onMode(false)} className={`btn btn-sm ${!examMode ? 'btn-teal' : 'btn-outline'}`} style={buttonStyle}>Modo Preparación / Estudio</button>
    </div>
  </section>;
}

export function QuizResultScore({ score, passed }: { score: string | number; passed?: boolean }) {
  return <div className="font-mono quiz-result-score" style={{ fontSize: '2.8rem', fontWeight: 900, color: passed === undefined ? 'var(--text-title)' : passed ? 'var(--teal-ink)' : 'var(--accent-red)', lineHeight: 1 }}>
    {score} <span style={{ fontSize: '1.3rem', color: 'var(--text-muted)' }}>/ 10</span>
  </div>;
}
