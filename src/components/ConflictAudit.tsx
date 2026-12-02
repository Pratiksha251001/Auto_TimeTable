import React from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { GenerationResult } from '../types/timetable';

interface ConflictAuditProps {
  generationResult: GenerationResult | null;
  onReGenerate: () => void;
  isGenerating?: boolean;
}

export const ConflictAudit: React.FC<ConflictAuditProps> = ({
  generationResult,
  onReGenerate,
  isGenerating = false
}) => {
  if (!generationResult) {
    return (
      <section className="rounded-xl border border-[#D2DAE6] bg-white p-5 shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
              Timetable Not Generated Yet
            </h2>
            <p className="mt-1 text-xs text-[#4F5969] dark:text-[#8D95A5]">
              Click Generate Timetable to create a weekly schedule and run conflict checks.
            </p>
          </div>
          <button
            type="button"
            onClick={onReGenerate}
            disabled={isGenerating}
            className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077B6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#005F92] disabled:opacity-60 dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
          >
            <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
            <span>{isGenerating ? 'Generating...' : 'Generate Timetable'}</span>
          </button>
        </div>
      </section>
    );
  }

  const { fitness, hardConflictsCount, conflicts, executionTimeMs } = generationResult;
  const isClean = hardConflictsCount === 0;

  return (
    <section className="rounded-xl border border-[#D2DAE6] bg-white p-5 shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {isClean ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0 text-[#0077B6] dark:text-[#38B6FF]"
            />
          ) : (
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-[#D8116D] dark:text-[#FF1F8E]"
            />
          )}

          <div>
            <h2 className="text-base font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
              {isClean
                ? 'Schedule Verified — No Conflicts Found'
                : `${hardConflictsCount} Schedule ${
                    hardConflictsCount === 1 ? 'Conflict' : 'Conflicts'
                  } Detected`}
            </h2>
            <p className="mt-1 text-xs text-[#5B6475] tabular-nums dark:text-[#8D95A5]">
              {fitness}% fit · Solved in {executionTimeMs}ms · 3-Day Rotating Mon–Sat verified
              (Mon–Tue dual labs · Wed–Thu mixed · Fri–Sat lectures · 15m short + 45m lunch breaks)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReGenerate}
          disabled={isGenerating}
          className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3.5 text-xs font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] disabled:opacity-60 dark:border-[#1D202B] dark:bg-[#12141C] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
        >
          <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
          <span>Re-optimize</span>
        </button>
      </div>

      {!isClean && (
        <div className="mt-4 divide-y divide-[#E2E6EF] rounded-lg border border-[#D8116D]/30 bg-[#D8116D]/5 dark:divide-[#1D202B] dark:border-[#FF1F8E]/35 dark:bg-[#FF1F8E]/10">
          {conflicts.map(conflict => (
            <div
              key={conflict.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
            >
              <div className="text-[#090A0F] dark:text-[#F5F7FA]">
                <span className="font-semibold text-[#D8116D] dark:text-[#FF3399]">
                  {conflict.category}
                </span>
                <span className="mx-2 text-[#9AA3B5] dark:text-[#4B556B]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#374151] dark:text-[#D0D7E5]">{conflict.message}</span>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#D8116D] dark:text-[#FF3399]">
                Hard clash
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
