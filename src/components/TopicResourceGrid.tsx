import type { ReactNode } from 'react';

type Tone = 'teal' | 'navy' | 'mint' | 'amber' | 'spotify';
const tones: Record<Tone, { back: string; ink: string; badge: string; status?: string }> = {
  teal: { back: 'rgba(13, 148, 136, 0.14)', ink: 'var(--teal-ink)', badge: 'badge-teal' },
  navy: { back: 'rgba(30, 58, 138, 0.12)', ink: 'var(--navy-ink)', badge: 'badge-navy' },
  mint: { back: 'rgba(45, 212, 191, 0.22)', ink: 'var(--teal-ink)', badge: 'badge-mint', status: '✨ IA Activa' },
  amber: { back: 'rgba(245, 158, 11, 0.16)', ink: 'var(--amber)', badge: 'badge-amber' },
  spotify: { back: 'rgba(29, 185, 84, 0.14)', ink: '#1db954', badge: 'badge-teal' },
};

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 14 };
export function TopicResourceGrid({ label, children }: { label?: string; children: ReactNode }) {
  return label
    ? <section aria-label={label} style={{ ...grid, gridColumn: '1 / -1' }}>{children}</section>
    : <div style={grid}>{children}</div>;
}

export function TopicResourceCard({ title, description, tone, icon, available, unavailable = 'Próximamente disponible', children }: {
  title: ReactNode; description: ReactNode; tone: Tone; icon: ReactNode; available: boolean;
  unavailable?: string; children?: ReactNode;
}) {
  const style = tones[tone];
  return <div className={`qfdos-card card-${tone} resource-card ${available ? 'is-active' : 'is-inactive'}`}>
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            background: available ? style.back : 'var(--surface-alt)', color: available ? style.ink : 'var(--text-muted)' }}>{icon}</div>
          <strong style={{ fontSize: '0.88rem', color: available ? 'var(--text-title)' : 'var(--text-muted)' }}>{title}</strong>
        </div>
        {available && <span className={`qfdos-badge ${style.badge}`} style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px' }}>{style.status ?? '✓ Disponible'}</span>}
      </div>
      <p style={{ fontSize: '0.78rem', color: available ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: 12, lineHeight: 1.45 }}>{description}</p>
    </div>
    {children || <span className="qfdos-badge badge-neutral" style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: 6 }}>{unavailable}</span>}
  </div>;
}
