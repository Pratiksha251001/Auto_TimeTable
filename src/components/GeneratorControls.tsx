import React from 'react';
import { X, Sliders, Check, Zap } from 'lucide-react';
import { ConstraintSettings } from '../types/timetable';

interface GeneratorControlsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ConstraintSettings;
  onSaveSettings: (newSettings: ConstraintSettings) => void;
}

const ALL_DAYS: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const GeneratorControls: React.FC<GeneratorControlsProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings
}) => {
  const [localSettings, setLocalSettings] = React.useState<ConstraintSettings>(settings);

  if (!isOpen) return null;

  const toggleDay = (day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday') => {
    const current = localSettings.workingDays;
    const exists = current.includes(day);
    const updated = exists ? current.filter(d => d !== day) : [...current, day];
    setLocalSettings({ ...localSettings, workingDays: updated });
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{ width: '100%', maxWidth: '580px', padding: '1.8rem', position: 'relative' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Sliders color="var(--accent-primary)" size={22} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700' }}>AI Timetable & Solver Rules</h2>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '0.3rem' }}>
          {/* Working Days */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
              Working Days per Week
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {ALL_DAYS.map(day => {
                const isSelected = localSettings.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className="glass-card"
                    style={{
                      padding: '0.45rem 0.8rem',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                      background: isSelected ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.03)',
                      color: isSelected ? '#a5b4fc' : 'var(--text-secondary)'
                    }}
                  >
                    {isSelected && <Check size={14} style={{ display: 'inline', marginRight: '0.2rem' }} />}
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time & Slot Grid Specs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                Periods per Day
              </label>
              <input
                type="number"
                min={4}
                max={9}
                value={localSettings.periodsPerDay}
                onChange={e => setLocalSettings({ ...localSettings, periodsPerDay: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                Start Time
              </label>
              <input
                type="time"
                value={localSettings.startTime}
                onChange={e => setLocalSettings({ ...localSettings, startTime: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                Period Duration (Mins)
              </label>
              <select
                value={localSettings.periodDurationMinutes}
                onChange={e => setLocalSettings({ ...localSettings, periodDurationMinutes: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white'
                }}
              >
                <option value={50}>50 Minutes</option>
                <option value={60}>60 Minutes (1 Hour)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                Lunch Break Slot
              </label>
              <select
                value={localSettings.lunchBreakPeriod}
                onChange={e => setLocalSettings({ ...localSettings, lunchBreakPeriod: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white'
                }}
              >
                {Array.from({ length: localSettings.periodsPerDay }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Period {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Genetic Algorithm Optimization Controls */}
          <div className="glass-card" style={{ padding: '1rem', border: '1px dashed var(--border-glow)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.6rem' }}>
              <Zap size={16} color="var(--accent-amber)" />
              <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fcd34d' }}>AI Solver Optimization Tuning</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Max Iteration Depth</label>
                <input
                  type="number"
                  value={localSettings.maxGenerations}
                  onChange={e => setLocalSettings({ ...localSettings, maxGenerations: Number(e.target.value) })}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    color: 'white'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Population Size</label>
                <input
                  type="number"
                  value={localSettings.populationSize}
                  onChange={e => setLocalSettings({ ...localSettings, populationSize: Number(e.target.value) })}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    color: 'white'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.5rem' }}>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save Rules</button>
        </div>
      </div>
    </div>
  );
};
