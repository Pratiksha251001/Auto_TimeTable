import React from 'react';
import { Sparkles, Upload, Settings, Download, ShieldCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import { GenerationResult } from '../types/timetable';

interface HeaderProps {
  generationResult: GenerationResult | null;
  isGenerating: boolean;
  onGenerate: () => void;
  onOpenSettings: () => void;
  onOpenUpload: () => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
  totalFaculty: number;
  totalClasses: number;
  totalRooms: number;
}

export const Header: React.FC<HeaderProps> = ({
  generationResult,
  isGenerating,
  onGenerate,
  onOpenSettings,
  onOpenUpload,
  onExportExcel,
  onExportPDF,
  totalFaculty,
  totalClasses,
  totalRooms
}) => {
  const [showExportMenu, setShowExportMenu] = React.useState(false);

  return (
    <header className="glass-panel" style={{ margin: '1rem', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
      {/* Brand Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          width: '46px',
          height: '46px',
          borderRadius: '14px',
          background: 'var(--gradient-brand)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <Sparkles size={26} color="#ffffff" />
        </div>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.5px', lineHeight: '1.2' }}>
            AI Timetable Studio
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Automatic Conflict-Free University & College Scheduler
          </p>
        </div>
      </div>

      {/* Dataset & Fitness Badges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div className="glass-card" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', gap: '0.8rem' }}>
          <div><strong style={{ color: 'var(--accent-secondary)' }}>{totalFaculty}</strong> Staff</div>
          <div style={{ color: 'var(--border-color)' }}>|</div>
          <div><strong style={{ color: 'var(--accent-purple)' }}>{totalClasses}</strong> Classes</div>
          <div style={{ color: 'var(--border-color)' }}>|</div>
          <div><strong style={{ color: 'var(--accent-emerald)' }}>{totalRooms}</strong> Rooms/Labs</div>
        </div>

        {generationResult && (
          <div className="glass-card pulse-active" style={{
            padding: '0.4rem 0.9rem',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            borderColor: generationResult.hardConflictsCount === 0 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)',
            background: generationResult.hardConflictsCount === 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)'
          }}>
            {generationResult.hardConflictsCount === 0 ? (
              <ShieldCheck size={18} color="#10b981" />
            ) : (
              <AlertTriangle size={18} color="#f43f5e" />
            )}
            <div>
              <span style={{ fontWeight: '700', color: generationResult.hardConflictsCount === 0 ? '#34d399' : '#f87171' }}>
                {generationResult.fitness}% Fitness
              </span>
              <span style={{ marginLeft: '0.5rem', color: 'var(--text-secondary)' }}>
                ({generationResult.hardConflictsCount} Conflicts)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <button className="btn-secondary" onClick={onOpenUpload} title="Upload custom Excel sheet">
          <Upload size={16} />
          <span>Import Excel</span>
        </button>

        <button className="btn-secondary" onClick={onOpenSettings} title="Configure AI Solver Rules">
          <Settings size={16} />
          <span>Rules</span>
        </button>

        <button className="btn-primary" onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? (
            <>
              <RefreshCw size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
              <span>Solving...</span>
            </>
          ) : (
            <>
              <Sparkles size={16} />
              <span>Generate Timetable</span>
            </>
          )}
        </button>

        {/* Export Dropdown */}
        <div style={{ position: 'relative' }}>
          <button className="btn-secondary" onClick={() => setShowExportMenu(!showExportMenu)}>
            <Download size={16} />
            <span>Export</span>
          </button>

          {showExportMenu && (
            <div className="glass-panel" style={{
              position: 'absolute',
              right: 0,
              top: '115%',
              width: '180px',
              padding: '0.5rem',
              zIndex: 50,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.3rem'
            }}>
              <button
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}
                onClick={() => { setShowExportMenu(false); onExportExcel(); }}
              >
                📊 Excel (.xlsx)
              </button>
              <button
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}
                onClick={() => { setShowExportMenu(false); onExportPDF(); }}
              >
                📄 PDF Document
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
