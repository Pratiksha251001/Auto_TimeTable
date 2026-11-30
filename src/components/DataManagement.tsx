import React, { useEffect, useMemo, useState } from 'react';
import { Search, Trash2, Upload, X } from 'lucide-react';
import {
  ClassGroup,
  Faculty,
  GenerationResult,
  Room,
  SubjectAllocation
} from '../types/timetable';
import {
  AcademicYearKey,
  YEAR_CATEGORIES,
  classifyClassYear,
  getDepartmentLabel,
  getYearMeta,
  normalizeDepartmentCode
} from '../utils/yearClassifier';
import { ConflictAudit } from './ConflictAudit';

interface DataManagementProps {
  faculty: Faculty[];
  allocations: SubjectAllocation[];
  rooms: Room[];
  classGroups: ClassGroup[];
  generationResult: GenerationResult | null;
  isGenerating: boolean;
  onReGenerate: () => void;
  onOpenUpload: () => void;
  onUpdateAllocations: (allocs: SubjectAllocation[]) => void;
  onUpdateRooms: (rooms: Room[]) => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  faculty,
  allocations,
  rooms,
  classGroups,
  generationResult,
  isGenerating,
  onReGenerate,
  onOpenUpload,
  onUpdateAllocations
}) => {
  const [activeTab, setActiveTab] = useState<'allocations' | 'faculty' | 'rooms'>('allocations');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [yearFilter, setYearFilter] = useState<AcademicYearKey>('ALL');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const departments = useMemo(() => {
    const set = new Set<string>();
    faculty.forEach(f => set.add(normalizeDepartmentCode(f.department)));
    rooms.forEach(r => {
      if (r.department) set.add(normalizeDepartmentCode(r.department));
    });
    allocations.forEach(a => set.add(normalizeDepartmentCode(a.department)));
    return Array.from(set).filter(Boolean).sort();
  }, [faculty, rooms, allocations]);

  // Available classes scoped by Department -> Year
  const availableClasses = useMemo(() => {
    return classGroups
      .filter(c => {
        if (deptFilter !== 'ALL' && normalizeDepartmentCode(c.department) !== deptFilter) {
          return false;
        }
        if (yearFilter !== 'ALL' && classifyClassYear(c.name) !== yearFilter) {
          return false;
        }
        return true;
      })
      .map(c => c.name);
  }, [classGroups, deptFilter, yearFilter]);

  useEffect(() => {
    if (classFilter !== 'ALL' && !availableClasses.includes(classFilter)) {
      setClassFilter('ALL');
    }
  }, [availableClasses, classFilter]);

  const filteredAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allocations.filter(a => {
      if (deptFilter !== 'ALL' && normalizeDepartmentCode(a.department) !== deptFilter) {
        return false;
      }
      if (yearFilter !== 'ALL' && classifyClassYear(a.className) !== yearFilter) return false;
      if (classFilter !== 'ALL' && a.className !== classFilter) return false;
      if (q) {
        const match =
          a.facultyName.toLowerCase().includes(q) ||
          a.subjectName.toLowerCase().includes(q) ||
          a.className.toLowerCase().includes(q) ||
          a.practicalLabName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [allocations, deptFilter, yearFilter, classFilter, searchQuery]);

  const filteredFaculty = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faculty.filter(f => {
      if (deptFilter !== 'ALL' && normalizeDepartmentCode(f.department) !== deptFilter) {
        return false;
      }
      if (q && !f.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [faculty, deptFilter, searchQuery]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter(r => {
      if (!r.roomNo || (!r.name && r.type === 'lab' && !r.department)) return false;
      if (deptFilter !== 'ALL' && normalizeDepartmentCode(r.department) !== deptFilter) {
        return false;
      }
      if (q) {
        const match =
          r.roomNo.toLowerCase().includes(q) ||
          (r.name && r.name.toLowerCase().includes(q)) ||
          r.floor.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [rooms, deptFilter, searchQuery]);

  const hasActiveFilters =
    deptFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    classFilter !== 'ALL' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setDeptFilter('ALL');
    setYearFilter('ALL');
    setClassFilter('ALL');
    setSearchQuery('');
  };

  const handleDeleteAllocation = (id: string) => {
    onUpdateAllocations(allocations.filter(a => a.id !== id));
  };

  return (
    <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="border-b border-[#D2DAE6] pb-5 dark:border-[#1D202B]">
        <h1 className="font-['Outfit'] text-3xl font-bold tracking-tight text-[#090A0F] dark:text-[#F5F7FA] sm:text-4xl">
          <span className="text-[#0077B6] dark:text-[#38B6FF]">Data</span>{' '}
          <span className="text-[#D8116D] dark:text-[#FF1F8E]">&amp; Audit</span>
        </h1>
        <p className="mt-1.5 text-sm text-[#4F5969] dark:text-[#8D95A5]">
          {allocations.length === 0 && faculty.length === 0 && rooms.length === 0
            ? 'Import your Excel or CSV workbook to inspect subject loads, faculty, rooms, and conflict checks.'
            : 'Review schedule conflicts and filter workloads by department, academic year, and class.'}
        </p>
      </div>

      {allocations.length === 0 && faculty.length === 0 && rooms.length === 0 ? (
        <section className="rounded-xl border border-[#D2DAE6] bg-white px-6 py-16 text-center shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
          <p className="text-xs font-semibold tracking-wide text-[#0077B6] dark:text-[#38B6FF]">
            No Data Loaded
          </p>
          <h2 className="mt-2 font-['Outfit'] text-2xl font-bold text-[#090A0F] dark:text-[#F5F7FA]">
            Import Your Workbook to Inspect Data &amp; Audit
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4F5969] dark:text-[#8D95A5]">
            Once you upload an Excel or CSV sheet, all subjects, faculty workloads, classrooms,
            labs, and automated conflict diagnostics will appear here.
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
          {/* Conflict Audit Section */}
          <ConflictAudit
            generationResult={generationResult}
            onReGenerate={onReGenerate}
            isGenerating={isGenerating}
          />

          {/* Directory Container */}
          <section className="overflow-hidden rounded-xl border border-[#D2DAE6] bg-white shadow-xs dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:shadow-none">
        {/* Tabs & Cascading Filters: Department -> Year -> Class */}
        <div className="flex flex-col gap-3 border-b border-[#D2DAE6] p-4 dark:border-[#1D202B] xl:flex-row xl:items-center xl:justify-between">
          {/* Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#D2DAE6] bg-[#EDF1F7] p-1 dark:border-[#1D202B] dark:bg-[#030305]">
            <button
              type="button"
              onClick={() => setActiveTab('allocations')}
              className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                activeTab === 'allocations'
                  ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                  : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
              }`}
            >
              Subjects &amp; Load
              <span className="ml-1.5 font-mono text-[11px] opacity-80 tabular-nums">
                {allocations.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faculty')}
              className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                activeTab === 'faculty'
                  ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                  : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
              }`}
            >
              Faculty
              <span className="ml-1.5 font-mono text-[11px] opacity-80 tabular-nums">
                {faculty.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rooms')}
              className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                activeTab === 'rooms'
                  ? 'bg-[#0077B6] text-white dark:bg-[#38B6FF] dark:text-[#030305]'
                  : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
              }`}
            >
              Rooms &amp; Labs
              <span className="ml-1.5 font-mono text-[11px] opacity-80 tabular-nums">
                {rooms.filter(r => r.roomNo && (r.name || r.department)).length}
              </span>
            </button>
          </div>

          {/* 1. Department -> 2. Year -> 3. Class -> Search */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-3 text-xs font-medium text-[#090A0F] hover:border-[#0077B6] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
            >
              <option value="ALL">All Departments</option>
              {departments.map(d => (
                <option key={d} value={d}>
                  {getDepartmentLabel(d)}
                </option>
              ))}
            </select>

            {activeTab === 'allocations' && (
              <>
                <select
                  aria-label="Filter subjects by academic year"
                  value={yearFilter}
                  onChange={e => setYearFilter(e.target.value as AcademicYearKey)}
                  className="h-9 rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-3 text-xs font-medium text-[#090A0F] hover:border-[#0077B6] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
                >
                  <option value="ALL">All Years</option>
                  {YEAR_CATEGORIES.filter(y => y.key !== 'OTHER').map(y => (
                    <option key={y.key} value={y.key}>
                      {y.label} ({y.codeHint})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter subjects by class"
                  value={classFilter}
                  onChange={e => setClassFilter(e.target.value)}
                  className="h-9 rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] px-3 text-xs font-medium text-[#090A0F] hover:border-[#0077B6] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF]"
                >
                  <option value="ALL">All Classes ({availableClasses.length})</option>
                  {availableClasses.map(cls => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </>
            )}

            <div className="relative min-w-[180px] flex-1 sm:flex-initial">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7285]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="h-9 w-full rounded-lg border border-[#D2DAE6] bg-[#F6F8FB] pl-8 pr-3 text-xs text-[#090A0F] placeholder-[#6B7285] hover:border-[#0077B6] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#F5F7FA] dark:placeholder-[#5B6475] dark:hover:border-[#38B6FF]"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#D2DAE6] bg-white px-2.5 text-xs font-medium text-[#D8116D] hover:border-[#D8116D] hover:bg-[#D8116D]/5 dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#FF3399] dark:hover:border-[#FF1F8E] dark:hover:bg-[#FF1F8E]/10"
              >
                <X size={13} />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Table Content with Clear Row Highlighting in Light Mode */}
        <div className="max-h-[540px] overflow-auto">
          {activeTab === 'allocations' && (
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[#D2DAE6] bg-[#EDF1F7] text-[#4F5969] dark:border-[#1D202B] dark:bg-[#050608] dark:text-[#8D95A5]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Dept</th>
                  <th className="px-4 py-3 font-semibold">Year</th>
                  <th className="px-4 py-3 font-semibold">Class</th>
                  <th className="px-4 py-3 font-semibold">Subject</th>
                  <th className="px-4 py-3 font-semibold">Faculty</th>
                  <th className="px-4 py-3 text-right font-semibold">Theory</th>
                  <th className="px-4 py-3 font-semibold">Lab Batches</th>
                  <th className="px-4 py-3 text-right font-semibold">Load</th>
                  <th className="w-12 px-3 py-3 text-right font-semibold">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2EC] dark:divide-[#1D202B]/80">
                {filteredAllocations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-[#4F5969] dark:text-[#8D95A5]"
                    >
                      No subject allocations match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredAllocations.map(alloc => {
                    const yearMeta = getYearMeta(classifyClassYear(alloc.className));
                    return (
                      <tr
                        key={alloc.id}
                        className="transition-colors odd:bg-white even:bg-[#F5F7FB] hover:bg-[#E4F1FA] dark:odd:bg-[#0A0B0F] dark:even:bg-[#0E1018] dark:hover:bg-[#141824]"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-[#4F5969] dark:text-[#8D95A5]">
                          {normalizeDepartmentCode(alloc.department)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#4F5969] dark:text-[#8D95A5]">
                          {yearMeta.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                          {alloc.className}
                        </td>
                        <td className="max-w-[260px] truncate px-4 py-3 font-medium text-[#0077B6] dark:text-[#38B6FF]">
                          {alloc.subjectName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151] dark:text-[#D0D7E5]">
                          {alloc.facultyName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[#374151] tabular-nums dark:text-[#D0D7E5]">
                          {alloc.theoryLectures}h
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 font-medium text-[#D8116D] dark:text-[#FF3399]">
                          {alloc.practicalBatches > 0
                            ? `${alloc.practicalBatches} (${alloc.batches.join(', ') || 'Lab'})`
                            : '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold text-[#090A0F] tabular-nums dark:text-[#F5F7FA]">
                          {alloc.totalLoad}h
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteAllocation(alloc.id)}
                            aria-label={`Remove ${alloc.subjectName}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#8D95A5] transition-colors hover:bg-[#D8116D]/10 hover:text-[#D8116D] dark:hover:bg-[#FF1F8E]/15 dark:hover:text-[#FF3399]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'faculty' && (
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[#D2DAE6] bg-[#EDF1F7] text-[#4F5969] dark:border-[#1D202B] dark:bg-[#050608] dark:text-[#8D95A5]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Faculty Name</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 text-right font-semibold">Weekly Load</th>
                  <th className="w-56 px-4 py-3 font-semibold">Capacity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2EC] dark:divide-[#1D202B]/80">
                {filteredFaculty.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-[#4F5969] dark:text-[#8D95A5]"
                    >
                      No faculty members match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredFaculty.map(member => {
                    const overloaded = member.totalLoad > 18;
                    const pct = Math.min(100, (member.totalLoad / 24) * 100);
                    return (
                      <tr
                        key={member.id}
                        className="transition-colors odd:bg-white even:bg-[#F5F7FB] hover:bg-[#E4F1FA] dark:odd:bg-[#0A0B0F] dark:even:bg-[#0E1018] dark:hover:bg-[#141824]"
                      >
                        <td className="px-4 py-3 font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
                          {member.name}
                        </td>
                        <td className="px-4 py-3 text-[#4F5969] dark:text-[#8D95A5]">
                          {getDepartmentLabel(member.department)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                            overloaded
                              ? 'text-[#D8116D] dark:text-[#FF3399]'
                              : 'text-[#0077B6] dark:text-[#38B6FF]'
                          }`}
                        >
                          {member.totalLoad} hrs
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#DCE2EC] dark:bg-[#1D202B]">
                              <div
                                className={`h-full rounded-full ${
                                  overloaded
                                    ? 'bg-[#D8116D] dark:bg-[#FF1F8E]'
                                    : 'bg-[#0077B6] dark:bg-[#38B6FF]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-16 text-right text-[11px] text-[#4F5969] dark:text-[#8D95A5]">
                              {overloaded
                                ? 'High'
                                : member.totalLoad === 0
                                ? 'Unassigned'
                                : 'Normal'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'rooms' && (
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[#D2DAE6] bg-[#EDF1F7] text-[#4F5969] dark:border-[#1D202B] dark:bg-[#050608] dark:text-[#8D95A5]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Room / Lab</th>
                  <th className="px-4 py-3 font-semibold">Facility Name</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Floor</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Shared With</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2EC] dark:divide-[#1D202B]/80">
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[#4F5969] dark:text-[#8D95A5]"
                    >
                      No classrooms or labs match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map(room => (
                    <tr
                      key={room.id}
                      className="transition-colors odd:bg-white even:bg-[#F5F7FB] hover:bg-[#E4F1FA] dark:odd:bg-[#0A0B0F] dark:even:bg-[#0E1018] dark:hover:bg-[#141824]"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-[#090A0F] tabular-nums dark:text-[#F5F7FA]">
                        {room.roomNo}
                      </td>
                      <td className="px-4 py-3 text-[#374151] dark:text-[#D0D7E5]">
                        {room.name || 'Standard Classroom'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold">
                        <span
                          className={
                            room.type === 'lab'
                              ? 'text-[#D8116D] dark:text-[#FF3399]'
                              : 'text-[#0077B6] dark:text-[#38B6FF]'
                          }
                        >
                          {room.type === 'lab' ? 'Lab' : 'Classroom'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#4F5969] dark:text-[#8D95A5]">
                        {room.floor || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#4F5969] dark:text-[#8D95A5]">
                        {getDepartmentLabel(room.department)}
                      </td>
                      <td className="px-4 py-3 text-[#6B7285] dark:text-[#6B7285]">
                        {room.sharingDept || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
        </>
      )}
    </main>
  );
};
