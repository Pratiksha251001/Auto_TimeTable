import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Play,
  Upload
} from 'lucide-react';
import { ClassGroup, GenerationResult } from '../types/timetable';
import {
  AcademicYearKey,
  YEAR_CATEGORIES,
  classifyClassYear,
  normalizeDepartmentCode
} from '../utils/yearClassifier';
import fullDeptMatrixImg from '../assets/images/full_department_matrix_dark_1796070438849.jpg';
import fullClassGridImg from '../assets/images/full_class_timetable_dark_1796070437181.jpg';
import fullLightExportImg from '../assets/images/full_export_timetable_light_1796070441726.jpg';

const EXAMPLE_PREVIEWS = [
  {
    id: 'year-matrix',
    tabLabel: 'Year & Lab Matrix',
    title: 'Department & Academic Year Timetable (100% Populated)',
    caption:
      'Every morning lecture slot in cerulean blue and every afternoon parallel lab batch in neon rose across 1st–4th Year with zero empty gaps.',
    meta: 'Department View · 1st–4th Year',
    image: fullDeptMatrixImg,
    alt: 'Fully populated dark-mode department weekly timetable organized by 1st, 2nd, 3rd, and 4th year tabs with zero empty slots'
  },
  {
    id: 'class-grid',
    tabLabel: 'Weekly Class Grid',
    title: 'Weekly Class Schedule (Dark Theme)',
    caption:
      'Dense Monday–Saturday weekly schedule balancing core theory lectures, continuous 2-hour practical labs, and a fixed lunch break.',
    meta: 'Class View · Lectures & 2-Hr Labs',
    image: fullClassGridImg,
    alt: 'Densely scheduled dark-mode weekly college timetable with cerulean blue lectures and neon rose lab blocks'
  },
  {
    id: 'light-export',
    tabLabel: 'Printable Sheet',
    title: 'Export-Ready Timetable Sheet (Light Theme)',
    caption:
      'High-contrast alternating rows formatted for instant PDF, PNG, and multi-sheet Excel downloads across all working days.',
    meta: 'Export Preview · PDF & Excel',
    image: fullLightExportImg,
    alt: 'Densely filled light-mode printable engineering college weekly timetable ready for PDF and Excel export'
  }
] as const;

interface HomeScreenProps {
  classGroups: ClassGroup[];
  facultyCount: number;
  roomCount: number;
  generationResult: GenerationResult | null;
  onGetStarted: () => void;
  onSelectYearAndStart: (year: AcademicYearKey) => void;
  onOpenYearDirectory: () => void;
  onOpenUpload: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  classGroups,
  facultyCount,
  roomCount,
  generationResult,
  onGetStarted,
  onSelectYearAndStart,
  onOpenYearDirectory,
  onOpenUpload
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeExampleId, setActiveExampleId] = useState<string>(EXAMPLE_PREVIEWS[0].id);
  const activeExample =
    EXAMPLE_PREVIEWS.find(item => item.id === activeExampleId) ?? EXAMPLE_PREVIEWS[0];

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12;

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = hours * 30 + minutes * 0.5;

  const formattedTime = useMemo(() => {
    return now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }, [now]);

  const formattedDate = useMemo(() => {
    return now.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, [now]);

  const hasData = classGroups.length > 0;

  const departmentCount = useMemo(() => {
    return new Set(classGroups.map(c => normalizeDepartmentCode(c.department))).size;
  }, [classGroups]);

  const yearCounts = useMemo(() => {
    const counts: Record<Exclude<AcademicYearKey, 'ALL'>, number> = {
      FY: 0,
      SY: 0,
      TY: 0,
      BE: 0,
      OTHER: 0
    };
    for (const c of classGroups) {
      counts[classifyClassYear(c.name)] += 1;
    }
    return counts;
  }, [classGroups]);

  const conflictCount = generationResult?.hardConflictsCount ?? 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-12 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* Left Column */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-[#0077B6] dark:text-[#38B6FF]">
            Smart Academic Time Management
          </p>

          <h1
            className="mt-3 font-['Outfit'] font-extrabold tracking-tight text-[#090A0F] dark:text-[#F5F7FA]"
            style={{ fontSize: 'clamp(2.5rem, 4.6vw, 3.85rem)', lineHeight: 1.06 }}
          >
            Automatic
            <span className="mt-1 block text-[#0077B6] dark:text-[#38B6FF]">
              Timetable Generator
            </span>
          </h1>

          <svg
            aria-hidden="true"
            viewBox="0 0 280 14"
            className="mt-2 h-3.5 w-60 max-w-full"
            fill="none"
          >
            <path
              d="M3 10.5C68 3.5 182 2.2 276 8.5"
              className="stroke-[#0077B6] dark:stroke-[#38B6FF]"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M150 11.5C192 9.5 232 9.2 262 11"
              className="stroke-[#D8116D] dark:stroke-[#FF1F8E]"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4F5969] dark:text-[#8D95A5] sm:text-lg">
            Import your Excel or CSV workload sheet and generate a conflict-free college timetable
            by department, academic year, and class — with zero sample clutter.
          </p>

          <ul className="mt-7 space-y-3.5">
            {[
              {
                title: 'Import-Driven & Zero Dummy Data',
                detail: 'Starts completely clean and builds the timetable only from your uploaded file.'
              },
              {
                title: 'Department, Year & Class Filters',
                detail: 'Automatically groups imported classes into 1st, 2nd, 3rd, and 4th Year.'
              },
              {
                title: 'Save & Multi-Format Download',
                detail: 'Save generated tables locally or export to Excel, PDF, and PNG in one click.'
              }
            ].map(item => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]">
                  <Check size={12} strokeWidth={3} />
                </span>
                <div className="text-sm leading-snug">
                  <span className="font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                    {item.title}
                  </span>
                  <span className="text-[#4F5969] dark:text-[#8D95A5]"> — {item.detail}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Primary CTA */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            {!hasData ? (
              <>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#0077B6] px-7 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
                >
                  <Upload size={16} />
                  <span>Import Excel &amp; Generate</span>
                </button>

                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#D2DAE6] bg-white px-5 text-sm font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
                >
                  <span>Open Workspace</span>
                  <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#0077B6] px-7 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
                >
                  <Play size={15} className="fill-current" />
                  <span>Open Schedule</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenYearDirectory}
                  className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#D2DAE6] bg-white px-5 text-sm font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
                >
                  <span>Browse by Year</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="inline-flex h-12 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 text-sm font-medium text-[#4F5969] transition-colors hover:text-[#D8116D] dark:text-[#8D95A5] dark:hover:text-[#FF3399]"
                >
                  <Upload size={15} />
                  <span>Import New File</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Live Analog Clock + Real-Time Digital Display */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-[#D2DAE6] bg-white p-6 shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              {/* Live Analog Wall Clock */}
              <div className="flex flex-col items-center sm:col-span-5">
                <svg
                  viewBox="0 0 220 220"
                  className="h-48 w-48 sm:h-52 sm:w-52"
                  role="img"
                  aria-label={`Analog clock showing ${formattedTime}`}
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="102"
                    className="fill-[#F3F6FA] stroke-[#090A0F] dark:fill-[#050608] dark:stroke-[#282E40]"
                    strokeWidth="10"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="92"
                    className="fill-white stroke-[#D2DAE6] dark:fill-[#0D1017] dark:stroke-[#1D202B]"
                    strokeWidth="1.5"
                  />

                  {Array.from({ length: 12 }, (_, idx) => {
                    const num = idx + 1;
                    const rad = ((num * 30 - 90) * Math.PI) / 180;
                    const tx = 110 + Math.cos(rad) * 72;
                    const ty = 110 + Math.sin(rad) * 72;
                    const mx1 = 110 + Math.cos(rad) * 86;
                    const my1 = 110 + Math.sin(rad) * 86;
                    const mx2 = 110 + Math.cos(rad) * 90;
                    const my2 = 110 + Math.sin(rad) * 90;
                    return (
                      <g key={num}>
                        <line
                          x1={mx1}
                          y1={my1}
                          x2={mx2}
                          y2={my2}
                          className="stroke-[#0077B6] dark:stroke-[#38B6FF]"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[#090A0F] font-['Outfit'] text-[15px] font-bold dark:fill-[#F5F7FA]"
                        >
                          {num}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1="110"
                    y1="110"
                    x2="110"
                    y2="62"
                    transform={`rotate(${hourAngle} 110 110)`}
                    className="stroke-[#090A0F] dark:stroke-[#F5F7FA]"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />

                  <line
                    x1="110"
                    y1="110"
                    x2="110"
                    y2="46"
                    transform={`rotate(${minuteAngle} 110 110)`}
                    className="stroke-[#0077B6] dark:stroke-[#38B6FF]"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />

                  <line
                    x1="110"
                    y1="126"
                    x2="110"
                    y2="40"
                    transform={`rotate(${secondAngle} 110 110)`}
                    className="stroke-[#D8116D] dark:stroke-[#FF1F8E]"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  <circle
                    cx="110"
                    cy="110"
                    r="5.5"
                    className="fill-[#D8116D] dark:fill-[#FF1F8E]"
                  />
                </svg>

                <div className="mt-5 w-44 space-y-1.5" aria-hidden="true">
                  <div className="flex h-7 items-center justify-center rounded-md bg-[#0077B6] text-[11px] font-semibold tracking-wide text-white dark:bg-[#38B6FF] dark:text-[#030305]">
                    Learn
                  </div>
                  <div className="mx-1.5 flex h-7 items-center justify-center rounded-md bg-[#D8116D] text-[11px] font-semibold tracking-wide text-white dark:bg-[#FF1F8E] dark:text-white">
                    Plan
                  </div>
                  <div className="flex h-7 items-center justify-center rounded-md border border-[#D2DAE6] bg-[#EDF1F7] text-[11px] font-semibold tracking-wide text-[#090A0F] dark:border-[#282E40] dark:bg-[#12151F] dark:text-[#F5F7FA]">
                    Achieve
                  </div>
                </div>
              </div>

              {/* Live Digital Display Frame */}
              <div className="sm:col-span-7">
                <div className="overflow-hidden rounded-xl border border-[#D2DAE6] bg-[#F5F7FB] dark:border-[#242938] dark:bg-[#050608]">
                  <div className="flex items-center justify-between border-b border-[#D2DAE6] bg-[#EDF1F7] px-3.5 py-2.5 dark:border-[#1D202B] dark:bg-[#0D1017]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0077B6] dark:text-[#38B6FF]">
                      <Calendar size={14} />
                      <span>Current Time</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#4F5969] dark:text-[#8D95A5]">
                      Live Sync
                    </span>
                  </div>

                  <div className="px-5 py-6 text-center">
                    <div className="font-mono text-3xl font-bold tracking-tight text-[#090A0F] tabular-nums dark:text-[#F5F7FA] sm:text-4xl">
                      {formattedTime}
                    </div>
                    <div className="mt-2 text-xs font-medium text-[#4F5969] dark:text-[#8D95A5]">
                      {formattedDate}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#D2DAE6] border-t border-[#D2DAE6] bg-white text-center dark:divide-[#1D202B] dark:border-[#1D202B] dark:bg-[#0A0B0F]">
                    <div className="px-2 py-3">
                      <div className="font-mono text-base font-bold text-[#0077B6] tabular-nums dark:text-[#38B6FF]">
                        {departmentCount}
                      </div>
                      <div className="text-[11px] text-[#4F5969] dark:text-[#8D95A5]">Depts</div>
                    </div>
                    <div className="px-2 py-3">
                      <div className="font-mono text-base font-bold text-[#090A0F] tabular-nums dark:text-[#F5F7FA]">
                        {classGroups.length}
                      </div>
                      <div className="text-[11px] text-[#4F5969] dark:text-[#8D95A5]">Classes</div>
                    </div>
                    <div className="px-2 py-3">
                      <div
                        className={`font-mono text-base font-bold tabular-nums ${
                          !generationResult || conflictCount === 0
                            ? 'text-[#0077B6] dark:text-[#38B6FF]'
                            : 'text-[#D8116D] dark:text-[#FF1F8E]'
                        }`}
                      >
                        {generationResult ? conflictCount : hasData ? 'Ready' : 'Empty'}
                      </div>
                      <div className="text-[11px] text-[#4F5969] dark:text-[#8D95A5]">
                        {generationResult ? 'Conflicts' : 'Status'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contextual bottom box: Import prompt when empty, Year shortcuts once imported */}
                {!hasData ? (
                  <div className="mt-4 rounded-xl border border-dashed border-[#C6D0DF] bg-[#F5F7FB] p-4 dark:border-[#242938] dark:bg-[#050608]">
                    <p className="text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                      No workbook loaded yet
                    </p>
                    <p className="mt-1 text-xs text-[#4F5969] dark:text-[#8D95A5]">
                      Upload your department Excel or CSV file to preview sheets and generate your
                      timetable automatically.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenUpload}
                      className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-[#D8116D] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#B50D5B] dark:bg-[#FF1F8E] dark:hover:bg-[#FF3D9D]"
                    >
                      <Upload size={14} />
                      <span>Upload Excel / CSV</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-xs text-[#4F5969] dark:text-[#8D95A5]">
                      <span>Jump to an imported academic year</span>
                      <span className="font-mono tabular-nums">
                        {facultyCount} Staff · {roomCount} Rooms
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {YEAR_CATEGORIES.filter(y => y.key !== 'OTHER').map(year => {
                        const count = yearCounts[year.key];
                        return (
                          <button
                            key={year.key}
                            type="button"
                            disabled={count === 0}
                            onClick={() => onSelectYearAndStart(year.key)}
                            className="group flex items-center justify-between rounded-lg border border-[#D2DAE6] bg-[#F5F7FB] px-3 py-2.5 text-left transition-colors hover:border-[#0077B6] hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1D202B] dark:bg-[#050608] dark:hover:border-[#38B6FF] dark:hover:bg-[#11131C]"
                          >
                            <div>
                              <div className="text-xs font-semibold text-[#090A0F] group-hover:text-[#0077B6] dark:text-[#F5F7FA] dark:group-hover:text-[#38B6FF]">
                                {year.label}
                              </div>
                              <div className="font-mono text-[11px] text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                                {count} classes
                              </div>
                            </div>
                            <ArrowRight
                              size={14}
                              className="text-[#8D95A5] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D8116D] dark:group-hover:text-[#FF3399]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-[#D2DAE6] py-12 dark:border-[#1D202B]">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-['Outfit'] text-2xl font-bold tracking-tight text-[#090A0F] dark:text-[#F5F7FA]">
              How It Works
            </h2>
            <p className="mt-1 text-sm text-[#4F5969] dark:text-[#8D95A5]">
              Three direct steps from your Excel workbook to a verified weekly schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={hasData ? onGetStarted : onOpenUpload}
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0077B6] hover:underline dark:text-[#38B6FF] sm:self-auto"
          >
            <span>{hasData ? 'Open Timetable Workspace' : 'Import Your Excel Sheet'}</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              num: '01.',
              title: 'Import Your Excel / CSV Sheet',
              body: 'Upload your college workload file, preview detected department tabs, and pick the department you want to schedule.'
            },
            {
              num: '02.',
              title: 'Generate Conflict-Free Slots',
              body: 'The timetable builds automatically from your imported data with zero faculty overlaps, room clashes, or split lab blocks.'
            },
            {
              num: '03.',
              title: 'Filter, Save & Download',
              body: 'Filter by Department, Year, and Class, save schedules locally, and download clean Excel, PDF, or PNG files.'
            }
          ].map(step => (
            <div
              key={step.num}
              className="rounded-xl border border-[#D2DAE6] bg-white p-6 shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none"
            >
              <div className="font-mono text-sm font-semibold text-[#D8116D] dark:text-[#FF3399]">
                {step.num}
              </div>
              <h3 className="mt-2 font-['Outfit'] text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4F5969] dark:text-[#8D95A5]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Example Timetable Previews (Visual Demo Only — No Dummy Data Loaded) */}
      <section className="border-t border-[#D2DAE6] py-14 dark:border-[#1D202B]">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#D8116D] dark:text-[#FF3399]">
              Visual Examples
            </p>
            <h2 className="mt-1.5 font-['Outfit'] text-2xl font-bold tracking-tight text-[#090A0F] dark:text-[#F5F7FA] sm:text-3xl">
              Example Generated Timetables
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#4F5969] dark:text-[#8D95A5]">
              Preview how your weekly schedule will look once you import your Excel or CSV file.
              These sample previews are visual only — your workspace stays completely clean until
              you upload.
            </p>
          </div>

          {/* Interactive Example View Switcher */}
          <div className="flex flex-wrap items-center gap-1 self-start rounded-lg border border-[#D2DAE6] bg-[#EDF1F7] p-1 dark:border-[#1D202B] dark:bg-[#0A0B0F] lg:self-auto">
            {EXAMPLE_PREVIEWS.map(item => {
              const isSelected = item.id === activeExample.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveExampleId(item.id)}
                  className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                      : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Large Example Image */}
        <div className="overflow-hidden rounded-2xl border border-[#D2DAE6] bg-white shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <div className="aspect-video w-full overflow-hidden bg-[#06070B]">
            <img
              src={activeExample.image}
              alt={activeExample.alt}
              className="h-full w-full object-cover object-top"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#D2DAE6] px-5 py-4 dark:border-[#1D202B] sm:flex-row sm:items-center sm:px-6">
            <div>
              <div className="text-xs font-medium text-[#4F5969] dark:text-[#8D95A5]">
                {activeExample.meta}
              </div>
              <h3 className="mt-0.5 font-['Outfit'] text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                {activeExample.title}
              </h3>
              <p className="mt-1 text-sm text-[#4F5969] dark:text-[#8D95A5]">
                {activeExample.caption}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg bg-[#0077B6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF] sm:self-center"
            >
              <Upload size={14} />
              <span>Generate Yours</span>
            </button>
          </div>
        </div>

        {/* 3-Card Example Thumbnail Strip */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {EXAMPLE_PREVIEWS.map(item => {
            const isSelected = item.id === activeExample.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveExampleId(item.id)}
                className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                  isSelected
                    ? 'border-[#0077B6] bg-white ring-1 ring-[#0077B6]/30 dark:border-[#38B6FF] dark:bg-[#0A0B0F] dark:ring-[#38B6FF]/30'
                    : 'border-[#D2DAE6] bg-white hover:border-[#0077B6]/70 dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:hover:border-[#38B6FF]/70'
                }`}
              >
                <div className="aspect-video w-full overflow-hidden border-b border-[#D2DAE6] bg-[#06070B] dark:border-[#1D202B]">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-medium text-[#4F5969] dark:text-[#8D95A5]">
                    {item.meta}
                  </div>
                  <div
                    className={`mt-1 font-['Outfit'] text-sm font-semibold ${
                      isSelected
                        ? 'text-[#0077B6] dark:text-[#38B6FF]'
                        : 'text-[#090A0F] group-hover:text-[#0077B6] dark:text-[#F5F7FA] dark:group-hover:text-[#38B6FF]'
                    }`}
                  >
                    {item.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Structured Footer */}
      <footer className="border-t border-[#D2DAE6] py-12 dark:border-[#1D202B]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand & Summary */}
          <div className="md:col-span-5">
            <div className="font-['Outfit'] text-lg font-bold tracking-tight">
              <span className="text-[#0077B6] dark:text-[#38B6FF]">TimeTable</span>{' '}
              <span className="text-[#D8116D] dark:text-[#FF1F8E]">Studio</span>
            </div>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#4F5969] dark:text-[#8D95A5]">
              Automatic conflict-free academic timetable generator organized by department,
              academic year, and class — built directly from your Excel or CSV workload sheets.
            </p>
            <button
              type="button"
              onClick={onOpenUpload}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#D8116D] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B50D5B] dark:bg-[#FF1F8E] dark:hover:bg-[#FF3D9D]"
            >
              <Upload size={14} />
              <span>Import Excel / CSV</span>
            </button>
          </div>

          {/* Workspace Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">Workspace</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="text-[#4F5969] transition-colors hover:text-[#0077B6] dark:text-[#8D95A5] dark:hover:text-[#38B6FF]"
                >
                  Weekly Schedule
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenYearDirectory}
                  className="text-[#4F5969] transition-colors hover:text-[#0077B6] dark:text-[#8D95A5] dark:hover:text-[#38B6FF]"
                >
                  Classes by Year
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="text-[#4F5969] transition-colors hover:text-[#0077B6] dark:text-[#8D95A5] dark:hover:text-[#38B6FF]"
                >
                  Import Workbook
                </button>
              </li>
            </ul>
          </div>

          {/* Core Capabilities */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
              Scheduling Capabilities
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4F5969] dark:text-[#8D95A5]">
              <li>Department → Year → Class cascading filters</li>
              <li>Zero faculty clashes &amp; continuous 2-hour lab blocks</li>
              <li>Local Save Table library for quick restore</li>
              <li>One-click Excel (.xlsx), PDF, and PNG downloads</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#D2DAE6] pt-6 text-xs text-[#4F5969] dark:border-[#1D202B] dark:text-[#8D95A5]">
          <span>
            © {now.getFullYear()}{' '}
            <span className="font-semibold text-[#0077B6] dark:text-[#38B6FF]">TimeTable</span>{' '}
            <span className="font-semibold text-[#D8116D] dark:text-[#FF1F8E]">Studio</span>. All
            rights reserved.
          </span>
          <span>Import-Only Academic Scheduler · Dark &amp; Light Themes</span>
        </div>
      </footer>
    </div>
  );
};
