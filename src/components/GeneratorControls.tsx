import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { ConstraintSettings } from '../types/timetable';

interface GeneratorControlsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ConstraintSettings;
  onSaveSettings: (newSettings: ConstraintSettings) => void;
}

const ALL_DAYS: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

export const GeneratorControls: React.FC<GeneratorControlsProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings
}) => {
  const [localSettings, setLocalSettings] = useState<ConstraintSettings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const toggleDay = (
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'
  ) => {
    const current = localSettings.workingDays;
    const exists = current.includes(day);
    if (exists && current.length <= 1) return;
    const updated = exists ? current.filter(d => d !== day) : [...current, day];
    setLocalSettings({ ...localSettings, workingDays: updated });
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#E2E6EF] bg-white p-6 shadow-2xl dark:border-[#1D202B] dark:bg-[#0A0B0F]"
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-[#E2E6EF] pb-4 dark:border-[#1D202B]">
          <h2
            id="rules-modal-title"
            className="text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]"
          >
            Schedule Rules
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5B6475] transition-colors hover:bg-[#F2F4F8] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:bg-[#12141C] dark:hover:text-[#F5F7FA]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-xs font-medium text-[#5B6475] dark:text-[#8D95A5]">
              Working Days
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map(day => {
                const isSelected = localSettings.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#0077B6] bg-[#0077B6]/10 text-[#0077B6] dark:border-[#38B6FF] dark:bg-[#38B6FF]/15 dark:text-[#38B6FF]'
                        : 'border-[#E2E6EF] bg-[#FAFAFC] text-[#5B6475] hover:border-[#0077B6]/50 dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:border-[#38B6FF]/50'
                    }`}
                  >
                    {isSelected && <Check size={13} />}
                    <span>{day.slice(0, 3)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5B6475] dark:text-[#8D95A5]">
                Periods per Day
              </label>
              <input
                type="number"
                min={4}
                max={9}
                value={localSettings.periodsPerDay}
                onChange={e =>
                  setLocalSettings({
                    ...localSettings,
                    periodsPerDay: Math.max(4, Math.min(9, Number(e.target.value) || 7))
                  })
                }
                className="h-10 w-full rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3 font-mono text-sm text-[#090A0F] tabular-nums dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5B6475] dark:text-[#8D95A5]">
                Start Time
              </label>
              <input
                type="time"
                value={localSettings.startTime}
                onChange={e => setLocalSettings({ ...localSettings, startTime: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3 font-mono text-sm text-[#090A0F] tabular-nums dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5B6475] dark:text-[#8D95A5]">
                Period Duration
              </label>
              <select
                value={localSettings.periodDurationMinutes}
                onChange={e =>
                  setLocalSettings({
                    ...localSettings,
                    periodDurationMinutes: Number(e.target.value)
                  })
                }
                className="h-10 w-full rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3 text-sm text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA]"
              >
                <option value={50}>50 Minutes</option>
                <option value={60}>60 Minutes (1 Hour)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5B6475] dark:text-[#8D95A5]">
                Lunch Break Slot
              </label>
              <select
                value={localSettings.lunchBreakPeriod}
                onChange={e =>
                  setLocalSettings({
                    ...localSettings,
                    lunchBreakPeriod: Number(e.target.value)
                  })
                }
                className="h-10 w-full rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3 text-sm text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA]"
              >
                {Array.from({ length: localSettings.periodsPerDay }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Period {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E2E6EF] pt-4 dark:border-[#1D202B]">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-4 text-sm font-medium text-[#5B6475] transition-colors hover:text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-10 rounded-lg bg-[#0077B6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
          >
            Save &amp; Regenerate
          </button>
        </div>
      </div>
    </div>
  );
};
