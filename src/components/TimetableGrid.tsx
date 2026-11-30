import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  FolderOpen,
  RefreshCw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import {
  ClassGroup,
  ConflictItem,
  ConstraintSettings,
  Faculty,
  GenerationResult,
  Room,
  ScheduleEntry,
  SubjectAllocation
} from '../types/timetable';
import { getStandardTimeSlots } from '../utils/aiSolver';
import {
  exportCurrentViewToExcel,
  exportElementToPDF,
  exportElementToPNG
} from '../utils/exportUtils';
import {
  AcademicYearKey,
  YEAR_CATEGORIES,
  classifyClassYear,
  getDepartmentLabel,
  getYearMeta,
  normalizeDepartmentCode
} from '../utils/yearClassifier';

export interface SavedTimetableRecord {
  id: string;
  name: string;
  savedAt: string;
  result: GenerationResult;
  settings: ConstraintSettings;
  rooms?: Room[];
  faculty?: Faculty[];
  classGroups?: ClassGroup[];
  allocations?: SubjectAllocation[];
}

interface TimetableGridProps {
  hasData: boolean;
  generationResult: GenerationResult | null;
  isGenerating: boolean;
  onGenerate: () => void;
  settings: ConstraintSettings;
  classGroups: ClassGroup[];
  faculty: Faculty[];
  rooms: Room[];
  selectedDept: string;
  onSelectDept: (dept: string) => void;
  selectedYear: AcademicYearKey;
  onSelectYear: (year: AcademicYearKey) => void;
  selectedClass: string;
  onSelectClass: (className: string) => void;
  savedTimetables: SavedTimetableRecord[];
  onSaveTimetable: (label: string) => void;
  onLoadSavedTimetable: (record: SavedTimetableRecord) => void;
  onDeleteSavedTimetable: (id: string) => void;
  onOpenSettings: () => void;
  onOpenUpload: () => void;
  onExportAllExcel: () => void;
  onOpenAudit: () => void;
}

type ViewMode = 'class' | 'faculty' | 'room' | 'master';
type SessionFilter = 'all' | 'lecture' | 'practical';

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  hasData,
  generationResult,
  isGenerating,
  onGenerate,
  settings,
  classGroups,
  faculty,
  rooms,
  selectedDept,
  onSelectDept,
  selectedYear,
  onSelectYear,
  selectedClass,
  onSelectClass,
  savedTimetables,
  onSaveTimetable,
  onLoadSavedTimetable,
  onDeleteSavedTimetable,
  onOpenSettings,
  onOpenUpload,
  onExportAllExcel,
  onOpenAudit
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('class');
  const [selectedFaculty, setSelectedFaculty] = useState<string>(faculty[0]?.name || '');
  const [selectedRoom, setSelectedRoom] = useState<string>(rooms[0]?.roomNo || '');
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showDownloadMenu, setShowDownloadMenu] = useState<boolean>(false);
  const [showSavedMenu, setShowSavedMenu] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);

  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const savedMenuRef = useRef<HTMLDivElement>(null);

  const schedule = generationResult?.schedule || [];
  const conflicts = generationResult?.conflicts || [];
  const hasGenerated = generationResult !== null;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
      if (savedMenuRef.current && !savedMenuRef.current.contains(event.target as Node)) {
        setShowSavedMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const days = settings.workingDays;
  const timeSlots = useMemo(() => getStandardTimeSlots(settings), [settings]);
  const periods = useMemo(
    () => Array.from({ length: settings.periodsPerDay }, (_, i) => i + 1),
    [settings.periodsPerDay]
  );

  // Step 1: Departments
  const departments = useMemo(() => {
    const set = new Set<string>();
    classGroups.forEach(c => set.add(normalizeDepartmentCode(c.department)));
    faculty.forEach(f => set.add(normalizeDepartmentCode(f.department)));
    return Array.from(set).filter(Boolean).sort();
  }, [classGroups, faculty]);

  // Step 2: Year counts scoped to selected Department
  const yearCounts = useMemo(() => {
    const counts: Record<AcademicYearKey, number> = {
      ALL: 0,
      FY: 0,
      SY: 0,
      TY: 0,
      BE: 0,
      OTHER: 0
    };
    for (const c of classGroups) {
      if (selectedDept !== 'ALL' && normalizeDepartmentCode(c.department) !== selectedDept) {
        continue;
      }
      counts.ALL += 1;
      counts[classifyClassYear(c.name)] += 1;
    }
    return counts;
  }, [classGroups, selectedDept]);

  useEffect(() => {
    if (selectedYear !== 'ALL' && yearCounts[selectedYear] === 0) {
      onSelectYear('ALL');
    }
  }, [selectedDept, selectedYear, yearCounts, onSelectYear]);

  // Step 3: Classes filtered by Department -> Year
  const filteredClasses = useMemo(() => {
    return classGroups.filter(c => {
      if (selectedDept !== 'ALL' && normalizeDepartmentCode(c.department) !== selectedDept) {
        return false;
      }
      if (selectedYear !== 'ALL' && classifyClassYear(c.name) !== selectedYear) {
        return false;
      }
      return true;
    });
  }, [classGroups, selectedDept, selectedYear]);

  const classesGroupedByYear = useMemo(() => {
    return YEAR_CATEGORIES.map(meta => ({
      meta,
      items: filteredClasses.filter(c => classifyClassYear(c.name) === meta.key)
    })).filter(group => group.items.length > 0);
  }, [filteredClasses]);

  const filteredFaculty = useMemo(() => {
    return faculty.filter(f => {
      if (selectedDept !== 'ALL' && normalizeDepartmentCode(f.department) !== selectedDept) {
        return false;
      }
      return true;
    });
  }, [faculty, selectedDept]);

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => {
      if (!r.roomNo || (!r.name && r.type === 'lab' && !r.department)) return false;
      if (selectedDept !== 'ALL' && normalizeDepartmentCode(r.department) !== selectedDept) {
        return false;
      }
      return true;
    });
  }, [rooms, selectedDept]);

  useEffect(() => {
    if (filteredClasses.length > 0 && !filteredClasses.some(c => c.name === selectedClass)) {
      onSelectClass(filteredClasses[0].name);
    } else if (filteredClasses.length === 0 && selectedClass !== '') {
      onSelectClass('');
    }
  }, [filteredClasses, selectedClass, onSelectClass]);

  useEffect(() => {
    if (filteredFaculty.length > 0 && !filteredFaculty.some(f => f.name === selectedFaculty)) {
      setSelectedFaculty(filteredFaculty[0].name);
    } else if (filteredFaculty.length === 0 && selectedFaculty !== '') {
      setSelectedFaculty('');
    }
  }, [filteredFaculty, selectedFaculty]);

  useEffect(() => {
    if (filteredRooms.length > 0 && !filteredRooms.some(r => r.roomNo === selectedRoom)) {
      setSelectedRoom(filteredRooms[0].roomNo);
    } else if (filteredRooms.length === 0 && selectedRoom !== '') {
      setSelectedRoom('');
    }
  }, [filteredRooms, selectedRoom]);

  const visibleScheduleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return schedule.filter(entry => {
      if (viewMode === 'class') {
        if (entry.className !== selectedClass) return false;
      } else if (viewMode === 'faculty') {
        if (entry.facultyName !== selectedFaculty) return false;
        if (selectedYear !== 'ALL' && classifyClassYear(entry.className) !== selectedYear) {
          return false;
        }
      } else if (viewMode === 'room') {
        if (entry.roomNo !== selectedRoom) return false;
        if (selectedYear !== 'ALL' && classifyClassYear(entry.className) !== selectedYear) {
          return false;
        }
      } else if (viewMode === 'master') {
        if (
          selectedDept !== 'ALL' &&
          normalizeDepartmentCode(entry.department) !== selectedDept
        ) {
          return false;
        }
        if (selectedYear !== 'ALL' && classifyClassYear(entry.className) !== selectedYear) {
          return false;
        }
      }

      if (sessionFilter !== 'all' && entry.sessionType !== sessionFilter) return false;

      if (q) {
        const match =
          entry.subjectName.toLowerCase().includes(q) ||
          entry.facultyName.toLowerCase().includes(q) ||
          entry.roomNo.toLowerCase().includes(q) ||
          entry.className.toLowerCase().includes(q) ||
          (entry.batchName && entry.batchName.toLowerCase().includes(q));
        if (!match) return false;
      }

      return true;
    });
  }, [
    schedule,
    viewMode,
    selectedClass,
    selectedFaculty,
    selectedRoom,
    selectedYear,
    selectedDept,
    sessionFilter,
    searchQuery
  ]);

  const entriesBySlot = useMemo(() => {
    const map = new Map<string, ScheduleEntry[]>();
    for (const entry of visibleScheduleEntries) {
      const key = `${entry.day}-${entry.periodIndex}`;
      const list = map.get(key);
      if (list) list.push(entry);
      else map.set(key, [entry]);
    }
    return map;
  }, [visibleScheduleEntries]);

  // Only show working days and period rows that actually contain scheduled sessions
  const activeDays = useMemo(() => {
    if (visibleScheduleEntries.length === 0) return days;
    const used = new Set(visibleScheduleEntries.map(e => e.day));
    const filtered = days.filter(d => used.has(d));
    return filtered.length > 0 ? filtered : days;
  }, [days, visibleScheduleEntries]);

  const activePeriods = useMemo(() => {
    if (visibleScheduleEntries.length === 0) return periods;
    const used = new Set(visibleScheduleEntries.map(e => e.periodIndex));
    const hasBeforeLunch = Array.from(used).some(p => p < settings.lunchBreakPeriod);
    const hasAfterLunch = Array.from(used).some(p => p > settings.lunchBreakPeriod);
    const filtered = periods.filter(
      p => used.has(p) || (p === settings.lunchBreakPeriod && hasBeforeLunch && hasAfterLunch)
    );
    return filtered.length > 0 ? filtered : periods;
  }, [periods, visibleScheduleEntries, settings.lunchBreakPeriod]);

  const openSlotLabel = useMemo(() => {
    if (viewMode === 'class') return 'Self-Study / Library';
    if (viewMode === 'faculty') return 'Prep / Office Hours';
    if (viewMode === 'room') return 'Room Available';
    return 'Open Academic Slot';
  }, [viewMode]);

  const conflictMapByEntryId = useMemo(() => {
    const map = new Map<string, ConflictItem>();
    for (const c of conflicts) {
      for (const e of c.affectedEntries) {
        map.set(e.id, c);
      }
    }
    return map;
  }, [conflicts]);

  const summaryCounts = useMemo(() => {
    let lectures = 0;
    let labs = 0;
    for (const e of visibleScheduleEntries) {
      if (e.sessionType === 'practical') labs += 1;
      else lectures += 1;
    }
    return { lectures, labs };
  }, [visibleScheduleEntries]);

  const hardConflictsCount = useMemo(
    () => conflicts.filter(c => c.severity === 'hard').length,
    [conflicts]
  );

  const activeClassObj = useMemo(
    () => classGroups.find(c => c.name === selectedClass),
    [classGroups, selectedClass]
  );

  const hasActiveFilters =
    selectedDept !== 'ALL' ||
    selectedYear !== 'ALL' ||
    sessionFilter !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    onSelectDept('ALL');
    onSelectYear('ALL');
    setSessionFilter('all');
    setSearchQuery('');
  };

  const activeTitle = useMemo(() => {
    if (viewMode === 'class') return selectedClass || 'No Class Selected';
    if (viewMode === 'faculty') return selectedFaculty || 'No Faculty Selected';
    if (viewMode === 'room') return `Room ${selectedRoom}`;
    return 'Master Timetable';
  }, [viewMode, selectedClass, selectedFaculty, selectedRoom]);

  const activeSubtitle = useMemo(() => {
    const parts: string[] = [];
    if (viewMode === 'class' && activeClassObj) {
      parts.push(getDepartmentLabel(activeClassObj.department));
      parts.push(getYearMeta(classifyClassYear(activeClassObj.name)).label);
    } else {
      if (selectedDept !== 'ALL') parts.push(getDepartmentLabel(selectedDept));
      if (selectedYear !== 'ALL') parts.push(getYearMeta(selectedYear).label);
      if (parts.length === 0) parts.push('All Departments & Years');
    }
    return parts.join(' · ');
  }, [viewMode, activeClassObj, selectedDept, selectedYear]);

  const handleSaveClick = () => {
    if (!hasGenerated) return;
    const label = `${activeTitle} (${activeSubtitle})`;
    onSaveTimetable(label);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2200);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
      {/* Editorial Top Summary & Actions Band */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#D2DAE6] pb-5 dark:border-[#1D202B] lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
            {!hasData ? (
              <span className="font-medium text-[#4F5969] dark:text-[#8D95A5]">
                No workbook imported yet · Upload an Excel or CSV file to generate
              </span>
            ) : (
              <>
                <span>{departments.length} Departments</span>
                <span aria-hidden="true">·</span>
                <span>{classGroups.length} Classes</span>
                <span aria-hidden="true">·</span>
                <span>{faculty.length} Faculty</span>
                <span aria-hidden="true">·</span>
                {hasGenerated ? (
                  <button
                    type="button"
                    onClick={onOpenAudit}
                    className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                      hardConflictsCount === 0
                        ? 'text-[#0077B6] hover:underline dark:text-[#38B6FF]'
                        : 'text-[#D8116D] hover:underline dark:text-[#FF3399]'
                    }`}
                  >
                    {hardConflictsCount === 0 ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>Conflict-Free</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={13} />
                        <span>{hardConflictsCount} Conflicts</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="font-medium text-[#4F5969] dark:text-[#8D95A5]">
                    Not generated yet
                  </span>
                )}
              </>
            )}
          </div>

          <h1 className="mt-2 font-['Outfit'] text-3xl font-bold tracking-tight text-[#090A0F] dark:text-[#F5F7FA] sm:text-4xl">
            <span className="text-[#0077B6] dark:text-[#38B6FF]">Weekly</span>{' '}
            <span className="text-[#D8116D] dark:text-[#FF1F8E]">Schedule</span>
          </h1>
        </div>

        {/* Utility, Save & Download Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-white px-3.5 text-xs font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
          >
            <Upload size={14} />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-white px-3.5 text-xs font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
          >
            <SlidersHorizontal size={14} />
            <span>Rules</span>
          </button>

          {/* Saved Timetables Library */}
          <div className="relative" ref={savedMenuRef}>
            <button
              type="button"
              onClick={() => setShowSavedMenu(prev => !prev)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-white px-3.5 text-xs font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
            >
              <FolderOpen size={14} />
              <span>Saved</span>
              {savedTimetables.length > 0 && (
                <span className="font-mono text-[11px] text-[#0077B6] tabular-nums dark:text-[#38B6FF]">
                  ({savedTimetables.length})
                </span>
              )}
            </button>

            {showSavedMenu && (
              <div className="absolute right-0 top-12 z-30 w-72 rounded-xl border border-[#D2DAE6] bg-white p-2 shadow-xl dark:border-[#1D202B] dark:bg-[#0A0B0F]">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] px-2.5 pb-2 pt-1 dark:border-[#1D202B]">
                  <span className="text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                    Saved Timetables
                  </span>
                  <span className="font-mono text-[11px] text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                    {savedTimetables.length} saved
                  </span>
                </div>

                {savedTimetables.length === 0 ? (
                  <p className="px-2.5 py-5 text-center text-xs text-[#4F5969] dark:text-[#8D95A5]">
                    No saved tables yet. Generate a timetable and click Save Table.
                  </p>
                ) : (
                  <div className="mt-1.5 max-h-60 space-y-1 overflow-y-auto">
                    {savedTimetables.map(item => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#EDF1F7] dark:hover:bg-[#12141C]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onLoadSavedTimetable(item);
                            setShowSavedMenu(false);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="truncate text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                            {item.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                            {item.savedAt} · {item.result.hardConflictsCount} conflicts
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSavedTimetable(item.id)}
                          aria-label={`Delete saved timetable ${item.name}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6B7285] hover:bg-[#D8116D]/10 hover:text-[#D8116D] dark:hover:bg-[#FF1F8E]/15 dark:hover:text-[#FF3399]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Save Table Button */}
          <button
            type="button"
            onClick={handleSaveClick}
            disabled={!hasGenerated}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
              justSaved
                ? 'border-[#0077B6] bg-[#0077B6] text-white dark:border-[#38B6FF] dark:bg-[#38B6FF] dark:text-[#030305]'
                : 'border-[#0077B6]/60 bg-white text-[#0077B6] hover:bg-[#0077B6] hover:text-white dark:border-[#38B6FF]/60 dark:bg-[#0A0B0F] dark:text-[#38B6FF] dark:hover:bg-[#38B6FF] dark:hover:text-[#030305]'
            }`}
          >
            {justSaved ? <Check size={14} /> : <Save size={14} />}
            <span>{justSaved ? 'Saved' : 'Save Table'}</span>
          </button>

          {/* Download Dropdown */}
          <div className="relative" ref={downloadMenuRef}>
            <button
              type="button"
              disabled={!hasGenerated}
              onClick={() => setShowDownloadMenu(prev => !prev)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D8116D] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#B50D5B] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#FF1F8E] dark:text-white dark:hover:bg-[#FF3D9D]"
            >
              <Download size={14} />
              <span>Download</span>
            </button>

            {showDownloadMenu && hasGenerated && (
              <div className="absolute right-0 top-12 z-30 w-56 rounded-xl border border-[#D2DAE6] bg-white p-1.5 shadow-xl dark:border-[#1D202B] dark:bg-[#0A0B0F]">
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    exportCurrentViewToExcel(visibleScheduleEntries, settings, activeTitle);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#090A0F] transition-colors hover:bg-[#EDF1F7] hover:text-[#0077B6] dark:text-[#F5F7FA] dark:hover:bg-[#12141C] dark:hover:text-[#38B6FF]"
                >
                  <span>Current Table (Excel)</span>
                  <span className="font-mono text-[11px] text-[#5B6475] dark:text-[#8D95A5]">
                    .xlsx
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    onExportAllExcel();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#090A0F] transition-colors hover:bg-[#EDF1F7] hover:text-[#0077B6] dark:text-[#F5F7FA] dark:hover:bg-[#12141C] dark:hover:text-[#38B6FF]"
                >
                  <span>All Classes Workbook</span>
                  <span className="font-mono text-[11px] text-[#5B6475] dark:text-[#8D95A5]">
                    .xlsx
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    exportElementToPDF('timetable-render-container', `${activeTitle}_Timetable`);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#090A0F] transition-colors hover:bg-[#EDF1F7] hover:text-[#D8116D] dark:text-[#F5F7FA] dark:hover:bg-[#12141C] dark:hover:text-[#FF3399]"
                >
                  <span>PDF Document</span>
                  <span className="font-mono text-[11px] text-[#5B6475] dark:text-[#8D95A5]">
                    .pdf
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    exportElementToPNG('timetable-render-container', `${activeTitle}_Timetable`);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#090A0F] transition-colors hover:bg-[#EDF1F7] hover:text-[#D8116D] dark:text-[#F5F7FA] dark:hover:bg-[#12141C] dark:hover:text-[#FF3399]"
                >
                  <span>PNG Image</span>
                  <span className="font-mono text-[11px] text-[#5B6475] dark:text-[#8D95A5]">
                    .png
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cascading Filter Panel: only shown once workbook data is imported */}
      {hasData && (
        <section className="mb-6 rounded-xl border border-[#D2DAE6] bg-white shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
        {/* Step 1: Department Filter Bar + View Mode Switcher */}
        <div className="flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1.5 text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]">
              Department
            </span>
            <button
              type="button"
              onClick={() => onSelectDept('ALL')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                selectedDept === 'ALL'
                  ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                  : 'bg-[#F3F6FA] text-[#4F5969] hover:bg-[#E4EAF3] hover:text-[#090A0F] dark:bg-[#12141C] dark:text-[#8D95A5] dark:hover:bg-[#1B1F2C] dark:hover:text-[#F5F7FA]'
              }`}
            >
              All
            </button>
            {departments.map(dept => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => onSelectDept(dept)}
                  title={getDepartmentLabel(dept)}
                  className={`h-8 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                      : 'bg-[#F3F6FA] text-[#4F5969] hover:bg-[#E4EAF3] hover:text-[#090A0F] dark:bg-[#12141C] dark:text-[#8D95A5] dark:hover:bg-[#1B1F2C] dark:hover:text-[#F5F7FA]'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* View Mode Segmented Switcher */}
          <div className="flex items-center gap-1 self-start rounded-lg border border-[#D2DAE6] bg-[#EDF1F7] p-1 dark:border-[#1D202B] dark:bg-[#030305] lg:self-auto">
            {(
              [
                { key: 'class', label: 'Class' },
                { key: 'faculty', label: 'Faculty' },
                { key: 'room', label: 'Room' },
                { key: 'master', label: 'Master' }
              ] as { key: ViewMode; label: string }[]
            ).map(mode => (
              <button
                key={mode.key}
                type="button"
                onClick={() => setViewMode(mode.key)}
                className={`h-8 shrink-0 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                  viewMode === mode.key
                    ? 'bg-white text-[#0077B6] shadow-xs ring-1 ring-[#D2DAE6] dark:bg-[#12141C] dark:text-[#38B6FF] dark:ring-[#282C3B]'
                    : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 & 3: Year -> Class -> Session Type -> Search */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[#D2DAE6] bg-[#F6F8FB] p-3.5 dark:border-[#1D202B] dark:bg-[#07080C]">
          {/* Step 2: Year Selector */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]">
              Year
            </span>
            <button
              type="button"
              onClick={() => onSelectYear('ALL')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                selectedYear === 'ALL'
                  ? 'bg-[#D8116D] text-white dark:bg-[#FF1F8E] dark:text-white'
                  : 'bg-white text-[#4F5969] ring-1 ring-[#D2DAE6] hover:text-[#090A0F] dark:bg-[#12141C] dark:text-[#8D95A5] dark:ring-[#1D202B] dark:hover:text-[#F5F7FA]'
              }`}
            >
              All
              <span className="ml-1 font-mono text-[11px] opacity-80 tabular-nums">
                {yearCounts.ALL}
              </span>
            </button>

            {YEAR_CATEGORIES.filter(y => y.key !== 'OTHER' || yearCounts.OTHER > 0).map(year => {
              const isActive = selectedYear === year.key;
              const isEmpty = yearCounts[year.key] === 0;
              return (
                <button
                  key={year.key}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => onSelectYear(year.key)}
                  className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    isActive
                      ? 'bg-[#D8116D] text-white dark:bg-[#FF1F8E] dark:text-white'
                      : 'bg-white text-[#4F5969] ring-1 ring-[#D2DAE6] hover:text-[#090A0F] dark:bg-[#12141C] dark:text-[#8D95A5] dark:ring-[#1D202B] dark:hover:text-[#F5F7FA]'
                  }`}
                >
                  {year.label}
                  <span className="ml-1 font-mono text-[11px] opacity-80 tabular-nums">
                    {yearCounts[year.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <span
            className="hidden h-5 w-px bg-[#D2DAE6] dark:bg-[#1D202B] xl:inline-block"
            aria-hidden="true"
          />

          {/* Step 3: Class / Faculty / Room Picker */}
          {viewMode === 'class' && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="schedule-class-select"
                className="text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]"
              >
                Class
              </label>
              <select
                id="schedule-class-select"
                value={selectedClass}
                onChange={e => onSelectClass(e.target.value)}
                disabled={filteredClasses.length === 0}
                className="h-9 min-w-[195px] rounded-lg border border-[#0077B6]/50 bg-white px-3 text-sm font-semibold text-[#090A0F] transition-colors hover:border-[#0077B6] dark:border-[#38B6FF]/50 dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
              >
                {filteredClasses.length === 0 ? (
                  <option value="">No classes in filter</option>
                ) : selectedYear === 'ALL' ? (
                  classesGroupedByYear.map(group => (
                    <optgroup
                      key={group.meta.key}
                      label={`${group.meta.label} (${group.meta.codeHint})`}
                    >
                      {group.items.map(cls => (
                        <option key={cls.id} value={cls.name}>
                          {cls.name} — {normalizeDepartmentCode(cls.department)}
                        </option>
                      ))}
                    </optgroup>
                  ))
                ) : (
                  filteredClasses.map(cls => (
                    <option key={cls.id} value={cls.name}>
                      {cls.name} — {normalizeDepartmentCode(cls.department)}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {viewMode === 'faculty' && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="schedule-faculty-select"
                className="text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]"
              >
                Faculty
              </label>
              <select
                id="schedule-faculty-select"
                value={selectedFaculty}
                onChange={e => setSelectedFaculty(e.target.value)}
                className="h-9 min-w-[195px] rounded-lg border border-[#0077B6]/50 bg-white px-3 text-sm font-semibold text-[#090A0F] transition-colors hover:border-[#0077B6] dark:border-[#38B6FF]/50 dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
              >
                {filteredFaculty.map(f => (
                  <option key={f.id} value={f.name}>
                    {f.name} ({normalizeDepartmentCode(f.department)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'room' && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="schedule-room-select"
                className="text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]"
              >
                Room
              </label>
              <select
                id="schedule-room-select"
                value={selectedRoom}
                onChange={e => setSelectedRoom(e.target.value)}
                className="h-9 min-w-[205px] rounded-lg border border-[#0077B6]/50 bg-white px-3 text-sm font-semibold text-[#090A0F] transition-colors hover:border-[#0077B6] dark:border-[#38B6FF]/50 dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
              >
                {filteredRooms.map(r => (
                  <option key={r.id} value={r.roomNo}>
                    {r.roomNo} {r.name ? `— ${r.name}` : `(${r.type})`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Session Type Toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-[#D2DAE6] bg-white p-0.5 dark:border-[#1D202B] dark:bg-[#030305]">
            <button
              type="button"
              onClick={() => setSessionFilter('all')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                sessionFilter === 'all'
                  ? 'bg-[#E8ECF2] text-[#090A0F] dark:bg-[#12141C] dark:text-[#F5F7FA]'
                  : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSessionFilter('lecture')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                sessionFilter === 'lecture'
                  ? 'bg-[#0077B6]/15 text-[#0077B6] dark:bg-[#38B6FF]/18 dark:text-[#38B6FF]'
                  : 'text-[#4F5969] hover:text-[#0077B6] dark:text-[#8D95A5] dark:hover:text-[#38B6FF]'
              }`}
            >
              Lectures
            </button>
            <button
              type="button"
              onClick={() => setSessionFilter('practical')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                sessionFilter === 'practical'
                  ? 'bg-[#D8116D]/15 text-[#D8116D] dark:bg-[#FF1F8E]/18 dark:text-[#FF3399]'
                  : 'text-[#4F5969] hover:text-[#D8116D] dark:text-[#8D95A5] dark:hover:text-[#FF3399]'
              }`}
            >
              Labs
            </button>
          </div>

          {/* Search Input */}
          <div className="relative min-w-[180px] flex-1 sm:max-w-[230px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7285]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search subject, room..."
              className="h-9 w-full rounded-lg border border-[#D2DAE6] bg-white pl-8 pr-3 text-xs text-[#090A0F] placeholder-[#6B7285] transition-colors hover:border-[#0077B6] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA] dark:placeholder-[#5B6475] dark:hover:border-[#38B6FF]"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-white px-2.5 text-xs font-medium text-[#D8116D] transition-colors hover:border-[#D8116D] hover:bg-[#D8116D]/5 dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#FF3399] dark:hover:border-[#FF1F8E] dark:hover:bg-[#FF1F8E]/10"
            >
              <X size={13} />
              <span>Reset</span>
            </button>
          )}
        </div>
        </section>
      )}

      {/* Main Content Area: Generating / No Data Yet / Generate-on-Click / Generated Timetable */}
      {isGenerating ? (
        <section className="flex flex-col items-center justify-center rounded-xl border border-[#D2DAE6] bg-white px-6 py-20 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <RefreshCw
            size={32}
            className="animate-spin text-[#0077B6] dark:text-[#38B6FF]"
          />
          <h2 className="mt-4 font-['Outfit'] text-xl font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
            Generating Conflict-Free Timetable...
          </h2>
          <p className="mt-1.5 text-sm text-[#4F5969] dark:text-[#8D95A5]">
            Assigning theory lectures, continuous 2-hour lab batches, and rooms across{' '}
            {classGroups.length} classes.
          </p>
        </section>
      ) : !hasData ? (
        <section className="rounded-xl border border-[#D2DAE6] bg-white px-6 py-16 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <p className="text-xs font-semibold tracking-wide text-[#0077B6] dark:text-[#38B6FF]">
            Import-Only Workspace
          </p>
          <h2 className="mt-2 font-['Outfit'] text-2xl font-bold text-[#090A0F] dark:text-[#F5F7FA] sm:text-3xl">
            Import Your Excel or CSV Sheet to Generate
          </h2>
          <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4F5969] dark:text-[#8D95A5]">
            No dummy timetable is loaded. Upload your college workload workbook, pick your
            department, and the conflict-free weekly schedule will generate automatically — ready
            to filter, save, and download.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
            >
              <Upload size={16} />
              <span>Import Excel / CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-5 text-sm font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#050608] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
            >
              <SlidersHorizontal size={15} />
              <span>Configure Rules</span>
            </button>
          </div>

          {savedTimetables.length > 0 && (
            <div className="mx-auto mt-10 max-w-2xl border-t border-[#E2E8F0] pt-6 text-left dark:border-[#1D202B]">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]">
                <span className="inline-flex items-center gap-1.5">
                  <Bookmark size={13} className="text-[#D8116D] dark:text-[#FF3399]" />
                  <span>Or Open a Saved Timetable</span>
                </span>
                <span className="font-mono tabular-nums">{savedTimetables.length} available</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {savedTimetables.slice(0, 4).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedTimetable(item)}
                    className="flex items-center justify-between rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-3.5 py-2.5 text-left transition-colors hover:border-[#0077B6] hover:bg-white dark:border-[#1D202B] dark:bg-[#050608] dark:hover:border-[#38B6FF] dark:hover:bg-[#11131C]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                        {item.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                        {item.savedAt}
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 text-xs font-semibold text-[#0077B6] dark:text-[#38B6FF]">
                      Open
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : !hasGenerated ? (
        <section className="rounded-xl border border-[#D2DAE6] bg-white px-6 py-16 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <p className="text-xs font-semibold tracking-wide text-[#0077B6] dark:text-[#38B6FF]">
            Ready to Schedule
          </p>
          <h2 className="mt-2 font-['Outfit'] text-2xl font-bold text-[#090A0F] dark:text-[#F5F7FA] sm:text-3xl">
            Click Generate to Build Your Timetable
          </h2>
          <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4F5969] dark:text-[#8D95A5]">
            Your imported data is ready for{' '}
            <strong className="font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
              {activeTitle}
            </strong>{' '}
            ({activeSubtitle}). Press the button below to generate a conflict-free weekly table,
            then save or download it in Excel, PDF, or PNG format.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
            >
              <RefreshCw size={16} />
              <span>Generate Timetable</span>
            </button>

            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-5 text-sm font-medium text-[#090A0F] transition-colors hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#1D202B] dark:bg-[#050608] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
            >
              <Upload size={15} />
              <span>Import Another File</span>
            </button>
          </div>

          {savedTimetables.length > 0 && (
            <div className="mx-auto mt-10 max-w-2xl border-t border-[#E2E8F0] pt-6 text-left dark:border-[#1D202B]">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]">
                <span className="inline-flex items-center gap-1.5">
                  <Bookmark size={13} className="text-[#D8116D] dark:text-[#FF3399]" />
                  <span>Or Open a Saved Timetable</span>
                </span>
                <span className="font-mono tabular-nums">{savedTimetables.length} available</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {savedTimetables.slice(0, 4).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedTimetable(item)}
                    className="flex items-center justify-between rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-3.5 py-2.5 text-left transition-colors hover:border-[#0077B6] hover:bg-white dark:border-[#1D202B] dark:bg-[#050608] dark:hover:border-[#38B6FF] dark:hover:bg-[#11131C]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                        {item.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                        {item.savedAt}
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 text-xs font-semibold text-[#0077B6] dark:text-[#38B6FF]">
                      Open
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section
          id="timetable-render-container"
          className="overflow-hidden rounded-xl border border-[#D2DAE6] bg-white shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none"
        >
          {/* Sheet Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2DAE6] bg-white px-5 py-4 dark:border-[#1D202B] dark:bg-[#0A0B0F]">
            <div>
              <h2 className="text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                {activeTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#4F5969] dark:text-[#8D95A5]">{activeSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
              <span className="text-[#0077B6] dark:text-[#38B6FF]">
                {summaryCounts.lectures} {summaryCounts.lectures === 1 ? 'Lecture' : 'Lectures'}
              </span>
              <span className="text-[#CBD2E0] dark:text-[#282C3B]" aria-hidden="true">
                /
              </span>
              <span className="text-[#D8116D] dark:text-[#FF3399]">
                {summaryCounts.labs} {summaryCounts.labs === 1 ? 'Lab Slot' : 'Lab Slots'}
              </span>
            </div>
          </div>

          {/* Table Body */}
          {viewMode === 'class' && filteredClasses.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-medium text-[#090A0F] dark:text-[#F5F7FA]">
                No classes found for the selected Department and Year.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#0077B6] px-4 text-xs font-semibold text-white hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D2DAE6] bg-[#EDF1F7] dark:border-[#1D202B] dark:bg-[#050608]">
                    <th className="w-[126px] border-r border-[#D2DAE6] px-3.5 py-3 text-xs font-semibold text-[#4F5969] dark:border-[#1D202B] dark:text-[#8D95A5]">
                      Time
                    </th>
                    {activeDays.map(day => (
                      <th
                        key={day}
                        className="border-r border-[#D2DAE6] px-3.5 py-3 text-xs font-semibold text-[#090A0F] last:border-r-0 dark:border-[#1D202B] dark:text-[#F5F7FA]"
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {activePeriods.map(periodIndex => {
                    const slotObj = timeSlots.find(t => t.periodIndex === periodIndex);
                    const cleanTime = (slotObj?.timeString || `Period ${periodIndex}`)
                      .replace('LUNCH BREAK (', '')
                      .replace(')', '');

                    if (periodIndex === settings.lunchBreakPeriod) {
                      return (
                        <tr
                          key={periodIndex}
                          className="border-b border-[#D2DAE6] bg-[#E2E7F0] dark:border-[#1D202B] dark:bg-[#050608]"
                        >
                          <td className="border-r border-[#D2DAE6] px-3.5 py-3 font-mono text-xs tabular-nums dark:border-[#1D202B]">
                            <div className="font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                              P{periodIndex}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#4F5969] dark:text-[#8D95A5]">
                              {cleanTime}
                            </div>
                          </td>
                          <td
                            colSpan={activeDays.length}
                            className="px-4 py-3 text-center text-xs font-semibold tracking-wide text-[#4F5969] dark:text-[#6B7285]"
                          >
                            Lunch Break · {cleanTime}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={periodIndex}
                        className="border-b border-[#D2DAE6] transition-colors odd:bg-white even:bg-[#F5F7FB] hover:bg-[#E7F2FA] last:border-b-0 dark:border-[#1D202B] dark:odd:bg-[#0A0B0F] dark:even:bg-[#0E1018] dark:hover:bg-[#141824]"
                      >
                        <td className="border-r border-[#D2DAE6] bg-[#EDF1F7]/70 px-3.5 py-3 align-top font-mono text-xs tabular-nums dark:border-[#1D202B] dark:bg-[#050608]/70">
                          <div className="font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                            P{periodIndex}
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#4F5969] dark:text-[#6B7285]">
                            {cleanTime}
                          </div>
                        </td>

                        {activeDays.map(day => {
                          const entries = entriesBySlot.get(`${day}-${periodIndex}`) || [];

                          return (
                            <td
                              key={day}
                              className="h-[94px] border-r border-[#D2DAE6] p-2 align-top last:border-r-0 dark:border-[#1D202B]"
                            >
                              {entries.length === 0 ? (
                                <div className="flex h-full min-h-[78px] flex-col items-center justify-center rounded-lg border border-dashed border-[#D2DAE6] bg-[#F5F7FB]/80 px-2 text-center dark:border-[#1D202B] dark:bg-[#0D1017]/60">
                                  <span className="text-[11px] font-medium text-[#5B6475] dark:text-[#6B7285]">
                                    {openSlotLabel}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex flex-col gap-1.5">
                                  {entries.map(entry => {
                                    const conflict = conflictMapByEntryId.get(entry.id);
                                    const isLab = entry.sessionType === 'practical';

                                    const cardStyle = conflict
                                      ? 'border-[#D8116D] bg-[#D8116D]/12 dark:border-[#FF1F8E] dark:bg-[#FF1F8E]/15'
                                      : isLab
                                      ? 'border-[#D8116D]/30 bg-white shadow-xs hover:border-[#D8116D] dark:border-[#FF1F8E]/35 dark:bg-[#FF1F8E]/[0.10] dark:shadow-none dark:hover:border-[#FF1F8E]/65'
                                      : 'border-[#0077B6]/30 bg-white shadow-xs hover:border-[#0077B6] dark:border-[#38B6FF]/35 dark:bg-[#38B6FF]/[0.09] dark:shadow-none dark:hover:border-[#38B6FF]/65';

                                    return (
                                      <div
                                        key={entry.id}
                                        className={`rounded-lg border p-2.5 transition-colors duration-150 ${cardStyle}`}
                                      >
                                        <div className="line-clamp-2 text-xs font-semibold leading-snug text-[#090A0F] dark:text-[#F5F7FA]">
                                          {entry.subjectName}
                                        </div>

                                        <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]">
                                          <span
                                            className={`font-semibold ${
                                              isLab
                                                ? 'text-[#D8116D] dark:text-[#FF3399]'
                                                : 'text-[#0077B6] dark:text-[#38B6FF]'
                                            }`}
                                          >
                                            {isLab
                                              ? `Lab${entry.batchName ? ` · ${entry.batchName}` : ''}`
                                              : 'Lecture'}
                                          </span>

                                          {viewMode !== 'room' && (
                                            <>
                                              <span
                                                className="text-[#9AA3B5] dark:text-[#4B556B]"
                                                aria-hidden="true"
                                              >
                                                ·
                                              </span>
                                              <span className="font-mono font-medium text-[#374151] tabular-nums dark:text-[#D0D7E5]">
                                                {entry.roomNo}
                                              </span>
                                            </>
                                          )}
                                        </div>

                                        <div className="mt-1 truncate text-[11px] text-[#4F5969] dark:text-[#8D95A5]">
                                          {viewMode !== 'class' && (
                                            <span className="font-medium text-[#090A0F] dark:text-[#D0D7E5]">
                                              {entry.className}
                                              {viewMode !== 'faculty' ? ' · ' : ''}
                                            </span>
                                          )}
                                          {viewMode !== 'faculty' && (
                                            <span>{entry.facultyName}</span>
                                          )}
                                        </div>

                                        {conflict && (
                                          <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#D8116D] dark:text-[#FF3399]">
                                            <AlertTriangle size={12} className="shrink-0" />
                                            <span className="truncate">{conflict.category}</span>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
