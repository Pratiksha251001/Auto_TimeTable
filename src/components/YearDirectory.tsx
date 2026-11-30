import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, Upload, X } from 'lucide-react';
import { ClassGroup, ScheduleEntry } from '../types/timetable';
import {
  AcademicYearKey,
  YEAR_CATEGORIES,
  classifyClassYear,
  getDepartmentLabel,
  normalizeDepartmentCode
} from '../utils/yearClassifier';

interface YearDirectoryProps {
  classGroups: ClassGroup[];
  schedule: ScheduleEntry[];
  selectedDept: string;
  onSelectDept: (dept: string) => void;
  selectedYear: AcademicYearKey;
  onSelectYear: (year: AcademicYearKey) => void;
  onOpenClassSchedule: (className: string, year: AcademicYearKey, dept: string) => void;
  onOpenUpload: () => void;
}

export const YearDirectory: React.FC<YearDirectoryProps> = ({
  classGroups,
  schedule,
  selectedDept,
  onSelectDept,
  selectedYear,
  onSelectYear,
  onOpenClassSchedule,
  onOpenUpload
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const classStats = useMemo(() => {
    const map = new Map<string, { lectures: number; labs: number }>();
    for (const entry of schedule) {
      if (!map.has(entry.className)) {
        map.set(entry.className, { lectures: 0, labs: 0 });
      }
      const stat = map.get(entry.className)!;
      if (entry.sessionType === 'practical') {
        stat.labs += 1;
      } else {
        stat.lectures += 1;
      }
    }
    return map;
  }, [schedule]);

  const departments = useMemo(() => {
    const set = new Set(classGroups.map(c => normalizeDepartmentCode(c.department)));
    return Array.from(set).sort();
  }, [classGroups]);

  // Year counts scoped to selected Department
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

  const visibleYearCategories = useMemo(() => {
    return YEAR_CATEGORIES.filter(y => {
      if (y.key === 'OTHER' && yearCounts.OTHER === 0) return false;
      if (selectedYear !== 'ALL' && selectedYear !== y.key) return false;
      return true;
    });
  }, [selectedYear, yearCounts.OTHER]);

  const filteredByYear = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleYearCategories.map(yearMeta => {
      const classes = classGroups.filter(c => {
        if (classifyClassYear(c.name) !== yearMeta.key) return false;
        const normDept = normalizeDepartmentCode(c.department);
        if (selectedDept !== 'ALL' && normDept !== selectedDept) return false;
        if (q) {
          const matchesName = c.name.toLowerCase().includes(q);
          const matchesDept =
            normDept.toLowerCase().includes(q) ||
            getDepartmentLabel(c.department).toLowerCase().includes(q);
          const matchesBatch = c.batches.some(b => b.toLowerCase().includes(q));
          if (!matchesName && !matchesDept && !matchesBatch) return false;
        }
        return true;
      });
      return { yearMeta, classes };
    });
  }, [visibleYearCategories, classGroups, selectedDept, searchQuery]);

  const totalMatching = filteredByYear.reduce((acc, g) => acc + g.classes.length, 0);
  const hasActiveFilters =
    selectedDept !== 'ALL' || selectedYear !== 'ALL' || searchQuery.trim() !== '';

  const resetFilters = () => {
    onSelectDept('ALL');
    onSelectYear('ALL');
    setSearchQuery('');
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Heading */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#D2DAE6] pb-6 dark:border-[#1D202B] md:flex-row md:items-end">
        <div>
          <h1 className="font-['Outfit'] text-3xl font-bold tracking-tight text-[#090A0F] dark:text-[#F5F7FA] sm:text-4xl">
            <span className="text-[#0077B6] dark:text-[#38B6FF]">Classes</span>{' '}
            <span className="text-[#D8116D] dark:text-[#FF1F8E]">by Year</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#4F5969] dark:text-[#8D95A5]">
            {classGroups.length === 0
              ? 'Import your college Excel or CSV file to browse classes grouped by department and academic year.'
              : 'Filter by department, then academic year, and click any class to open its timetable.'}
          </p>
        </div>

        {classGroups.length > 0 && (
          <div className="flex items-center gap-3 text-xs text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
            <span>{totalMatching} classes shown</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#0077B6] dark:text-[#38B6FF]">Lectures</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#D8116D] dark:text-[#FF3399]">Labs</span>
          </div>
        )}
      </div>

      {classGroups.length === 0 ? (
        <section className="rounded-xl border border-[#D2DAE6] bg-white px-6 py-16 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <p className="text-xs font-semibold tracking-wide text-[#0077B6] dark:text-[#38B6FF]">
            No Workbook Imported
          </p>
          <h2 className="mt-2 font-['Outfit'] text-2xl font-bold text-[#090A0F] dark:text-[#F5F7FA]">
            Import an Excel or CSV File to View Classes
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4F5969] dark:text-[#8D95A5]">
            No sample classes are preloaded. Upload your workload sheet and we will automatically
            group every class into 1st, 2nd, 3rd, and 4th Year and generate its schedule.
          </p>
          <button
            type="button"
            onClick={onOpenUpload}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#0077B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
          >
            <Upload size={16} />
            <span>Import Excel / CSV</span>
          </button>
        </section>
      ) : (
        <>
          {/* Cascading Filters: Department -> Year -> Search */}
          <div className="mb-8 rounded-xl border border-[#D2DAE6] bg-white shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
        {/* Step 1: Department */}
        <div className="flex flex-wrap items-center gap-1.5 p-3.5">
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

        {/* Step 2: Year + Search */}
        <div className="flex flex-col gap-3 border-t border-[#D2DAE6] bg-[#F6F8FB] p-3.5 dark:border-[#1D202B] dark:bg-[#07080C] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1.5 text-xs font-semibold text-[#4F5969] dark:text-[#8D95A5]">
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
              const active = selectedYear === year.key;
              const isEmpty = yearCounts[year.key] === 0;
              return (
                <button
                  key={year.key}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => onSelectYear(year.key)}
                  className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    active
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:flex-initial">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7285]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search class or batch..."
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
        </div>
      </div>

      {/* Categorized Year Sections */}
      {totalMatching === 0 ? (
        <div className="rounded-xl border border-[#D2DAE6] bg-white p-12 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <p className="text-base font-medium text-[#090A0F] dark:text-[#F5F7FA]">
            No classes match your filters
          </p>
          <p className="mt-1 text-sm text-[#4F5969] dark:text-[#8D95A5]">
            Try choosing another department, academic year, or clearing your search.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#0077B6] px-4 text-sm font-semibold text-white hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {filteredByYear.map(({ yearMeta, classes }) => {
            if (classes.length === 0) return null;
            return (
              <section key={yearMeta.key}>
                <div className="mb-4 flex items-baseline justify-between border-b border-[#D2DAE6] pb-2.5 dark:border-[#1D202B]">
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                      {yearMeta.label}
                    </h2>
                    <span className="font-mono text-xs text-[#4F5969] dark:text-[#6B7285]">
                      {yearMeta.codeHint}
                    </span>
                  </div>
                  <span className="text-xs text-[#4F5969] tabular-nums dark:text-[#8D95A5]">
                    {classes.length} {classes.length === 1 ? 'class' : 'classes'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {classes.map(cls => {
                    const stats = classStats.get(cls.name);
                    const lectureHrs = stats?.lectures || 0;
                    const labHrs = stats?.labs || 0;
                    const normDept = normalizeDepartmentCode(cls.department);

                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => onOpenClassSchedule(cls.name, yearMeta.key, normDept)}
                        className="group flex flex-col justify-between rounded-xl border border-[#D2DAE6] bg-white p-4 text-left shadow-xs transition-colors duration-150 hover:border-[#0077B6] hover:bg-[#F4F9FD] dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none dark:hover:border-[#38B6FF] dark:hover:bg-[#11131C]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-base font-semibold text-[#090A0F] group-hover:text-[#0077B6] dark:text-[#F5F7FA] dark:group-hover:text-[#38B6FF]">
                              {cls.name}
                            </h3>
                            <ArrowRight
                              size={16}
                              className="mt-0.5 shrink-0 text-[#8D95A5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#0077B6] dark:group-hover:text-[#38B6FF]"
                            />
                          </div>

                          <div className="mt-1.5 flex items-center gap-2 text-xs text-[#4F5969] dark:text-[#8D95A5]">
                            <span>{getDepartmentLabel(cls.department)}</span>
                            {cls.batches.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {cls.batches.length}{' '}
                                  {cls.batches.length === 1 ? 'batch' : 'batches'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-3 border-t border-[#E2E8F0] pt-3 font-mono text-xs tabular-nums dark:border-[#1D202B]">
                          <span className="font-medium text-[#0077B6] dark:text-[#38B6FF]">
                            {lectureHrs}h Lec
                          </span>
                          <span className="text-[#CBD2E0] dark:text-[#282C3B]" aria-hidden="true">
                            /
                          </span>
                          <span className="font-medium text-[#D8116D] dark:text-[#FF3399]">
                            {labHrs}h Lab
                          </span>
                          <span className="ml-auto text-[#4F5969] dark:text-[#6B7285]">
                            {lectureHrs + labHrs}h total
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
        </>
      )}
    </main>
  );
};
