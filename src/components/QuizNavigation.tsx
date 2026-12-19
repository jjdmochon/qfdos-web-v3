import type { ReactNode } from 'react';
import { BarChart3, HelpCircle } from 'lucide-react';

interface Props {
  quizLabel: string;
  registerLabel?: string;
  selected: 'quiz' | 'register';
  setSelected: (tab: 'quiz' | 'register') => void;
  count?: number;
  label?: string;
  extra?: ReactNode;
}

export function QuizNavigation({quizLabel, registerLabel, selected, setSelected, count, label = 'Cuestionario', extra}: Props) {
  const tabStyle=(on:boolean)=>({padding:'8px 14px',minWidth:0,background:on?'var(--surface)':'transparent',color:on?'var(--navy-ink)':'var(--text-muted)',fontWeight:on?800:600,fontSize:'.84rem',border:'1px solid transparent',borderTop:`3px solid ${on?'var(--navy)':'transparent'}`,borderRadius:'8px 8px 0 0',display:'inline-flex',gap:6,alignItems:'center',cursor:'pointer'});
  return <div role="tablist" aria-label={label} style={{display:'flex',flexShrink:0,flexWrap:'wrap',gap:6,padding:'6px 12px 0',borderBottom:'1.5px solid var(--border-color)',background:'var(--surface-raised)'}}>
    <button type="button" role="tab" aria-selected={selected==='quiz'} style={tabStyle(selected==='quiz')} onClick={()=>setSelected('quiz')}><HelpCircle size={15}/>{quizLabel}</button>
    {registerLabel && <button type="button" role="tab" aria-selected={selected==='register'} style={tabStyle(selected==='register')} onClick={()=>setSelected('register')}><BarChart3 size={15}/>{registerLabel}{count!==undefined&&<span className="qfdos-badge badge-navy">{count}</span>}</button>}
    {extra}
  </div>;
}
