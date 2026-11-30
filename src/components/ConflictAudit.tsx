import React from 'react';
import { ShieldCheck, AlertOctagon, CheckCircle2, RefreshCw } from 'lucide-react';
import { GenerationResult } from '../types/timetable';

interface ConflictAuditProps {
  generationResult: GenerationResult | null;
  onReGenerate: () => void;
}

export const ConflictAudit: React.FC<ConflictAuditProps> = ({
  generationResult,
  onReGenerate
}) => {
  if (!generationResult) return null;

  const { fitness, hardConflictsCount, softConflictsCount, conflicts, executionTimeMs } = generationResult;

  return (
    <div className="glass-panel" style={{ margin: '1rem', padding: '1.2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Status Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {hardConflictsCount === 0 ? (
            <div style={{ padding: '0.6rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}>
              <ShieldCheck size={28} />
            </div>
          ) : (
            <div style={{ padding: '0.6rem', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.2)', color: '#f87171' }}>
              <AlertOctagon size={28} />
            </div>
          )}

          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700' }}>
              {hardConflictsCount === 0
                ? '🎉 100% Conflict-Free Timetable Generated!'
                : `⚠️ Diagnostic Audit: ${hardConflictsCount} Conflicts Detected`}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              AI Solver finished in {executionTimeMs}ms • Fitness Score: {fitness}%
            </p>
          </div>
        </div>

        {/* Action button */}
        <button className="btn-secondary" onClick={onReGenerate}>
          <RefreshCw size={15} />
          <span>Re-optimize Schedule</span>
        </button>
      </div>

      {/* Details breakdown */}
      {hardConflictsCount > 0 && (
        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {conflicts.map(c => (
            <div
              key={c.id}
              className="glass-card"
              style={{
                padding: '0.6rem 0.9rem',
                borderLeft: '4px solid #f43f5e',
                background: 'rgba(244, 63, 94, 0.1)',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <strong style={{ color: '#fda4af' }}>[{c.category}]</strong> {c.message}
              </div>
              <span className="badge badge-conflict">HARD CLASH</span>
            </div>
          ))}
        </div>
      )}

      {hardConflictsCount === 0 && (
        <div style={{ marginTop: '0.8rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#34d399' }}>
            <CheckCircle2 size={16} /> 0 Faculty Double Bookings
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#34d399' }}>
            <CheckCircle2 size={16} /> 0 Room / Lab Collisions
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#34d399' }}>
            <CheckCircle2 size={16} /> 0 Student Class Overlaps
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#34d399' }}>
            <CheckCircle2 size={16} /> Continuous 2-Hour Practical Lab Integrity Preserved
          </div>
        </div>
      )}
    </div>
  );
};
