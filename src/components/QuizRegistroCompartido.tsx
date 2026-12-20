import {Search} from 'lucide-react';
import type {QuizRegistrationRecord} from '../data/qfdosData';

export function quizRegistroCoincide(r: QuizRegistrationRecord, search: string) {
  const q = search.trim().toLowerCase();
  return !q || r.studentName?.toLowerCase().includes(q) || r.studentEmail?.toLowerCase().includes(q);
}

export function QuizRegistroBuscador({value,onChange}:{value:string;onChange:(next:string)=>void}) {
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 'min(220px, 100%)' }}>
    <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label="Buscar por alumno o correo"
      placeholder="Buscar por alumno o correo..."
      className="form-control"
      style={{
        width: '100%',
        padding: '7px 12px 7px 32px',
        fontSize: '0.82rem',
        borderRadius: 'var(--radius-md)',
        border: '1.5px solid var(--border-color)'
      }}
    />
  </div>
  );
}

export function QuizRegistroEstadisticas({records}:{records:QuizRegistrationRecord[]}) {
  const dashboardStats = (() => {
    if (records.length === 0) {
      return { total: 0, avg: '0.0', passCount: 0, passRate: '0%', maxScore: '0.0' };
    }
    const total = records.length;
    const sum = records.reduce((acc, r) => acc + r.score, 0);
    const avg = (sum / total).toFixed(1);
    const passCount = records.filter(r => r.score >= 5.0).length;
    const passRate = ((passCount / total) * 100).toFixed(0) + '%';
    const maxScore = Math.max(...records.map(r => r.score)).toFixed(1);
    return { total, avg, passCount, passRate, maxScore };
  })();
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(130px, 100%), 1fr))',
      gap: '10px',
      marginBottom: '1.25rem'
    }}>
      <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Total Evaluaciones</span>
        <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-ink)' }}>
          {dashboardStats.total}
        </span>
      </div>
      <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Nota Media</span>
        <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: Number(dashboardStats.avg) >= 5 ? 'var(--teal-ink)' : 'var(--accent-red)' }}>
          {dashboardStats.avg} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 10</span>
        </span>
      </div>
      <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Aprobados</span>
        <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--teal-ink)' }}>
          {dashboardStats.passCount} ({dashboardStats.passRate})
        </span>
      </div>
      <div className="qfdos-card" style={{ padding: '10px 14px', background: 'var(--surface-raised)' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Puntuación Máxima</span>
        <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-ink)' }}>
          {dashboardStats.maxScore} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 10</span>
        </span>
      </div>
    </div>
  );
}
