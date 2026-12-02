import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { ActivePage, Header, ThemeMode } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { GeneratorControls } from './components/GeneratorControls';
import { DataManagement } from './components/DataManagement';
import { SavedTimetableRecord, TimetableGrid } from './components/TimetableGrid';
import { YearDirectory } from './components/YearDirectory';
import { UploadModal } from './components/UploadModal';
import { NetworkBackground } from './components/NetworkBackground';

import {
  ClassGroup,
  ConstraintSettings,
  Faculty,
  GenerationResult,
  Room,
  SubjectAllocation
} from './types/timetable';

import { generateTimetable, normalizeBatchesToAB } from './utils/aiSolver';
import { exportToExcel } from './utils/exportUtils';
import { ParsedDataset } from './utils/excelParser';
import { AcademicYearKey } from './utils/yearClassifier';

const SAVED_TABLES_STORAGE_KEY = 'timetable-studio-saved-tables-v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('timetable-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'dark';
}

function getInitialSavedTables(): SavedTimetableRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_TABLES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('timetable-theme', theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Start on Front Home Screen with zero dummy data; populate and generate only when imported
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<AcademicYearKey>('ALL');
  const [selectedClass, setSelectedClass] = useState<string>('');

  // Datasets (empty until user imports an Excel / CSV file or opens a saved table)
  const [rooms, setRooms] = useState<Room[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([]);
  const [allocations, setAllocations] = useState<SubjectAllocation[]>([]);

  // Solver Settings (8 slots/day = 7 teaching periods + 1 Lunch Break: Mon-Fri 2x2hr labs + 3 lectures, Sat 7 lectures)
  const [settings, setSettings] = useState<ConstraintSettings>({
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    periodsPerDay: 8,
    startTime: '09:00',
    periodDurationMinutes: 60,
    lunchBreakPeriod: 5,
    populationSize: 50,
    maxGenerations: 100,
    mutationRate: 0.1,
    preferMorningTheory: true
  });

  // Solver State (null until user clicks Generate or loads a saved table)
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Saved Timetables Library (persisted in localStorage)
  const [savedTimetables, setSavedTimetables] = useState<SavedTimetableRecord[]>(
    getInitialSavedTables
  );

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const persistSavedTables = (records: SavedTimetableRecord[]) => {
    setSavedTimetables(records);
    try {
      localStorage.setItem(SAVED_TABLES_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore quota errors
    }
  };

  const runSolverWith = useCallback(
    (
      nextAllocations: SubjectAllocation[],
      nextRooms: Room[],
      nextSettings: ConstraintSettings,
      celebrate: boolean
    ) => {
      setIsGenerating(true);
      setTimeout(() => {
        const result = generateTimetable(nextAllocations, nextRooms, nextSettings);
        setGenerationResult(result);
        setIsGenerating(false);

        if (celebrate && result.hardConflictsCount === 0) {
          confetti({
            particleCount: 60,
            spread: 65,
            origin: { y: 0.6 },
            colors: ['#38B6FF', '#0077B6', '#FF1F8E', '#D8116D']
          });
        }
      }, 350);
    },
    []
  );

  const hasData =
    allocations.length > 0 ||
    classGroups.length > 0 ||
    (generationResult !== null && generationResult.schedule.length > 0);

  const handleRunSolver = useCallback(() => {
    if (allocations.length === 0) {
      setIsUploadOpen(true);
      return;
    }
    setActivePage('schedule');
    runSolverWith(allocations, rooms, settings, true);
  }, [allocations, rooms, settings, runSolverWith]);

  const handleSaveTimetable = (label: string) => {
    if (!generationResult) return;
    const timestamp = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const newRecord: SavedTimetableRecord = {
      id: `saved-${Date.now()}`,
      name: label,
      savedAt: timestamp,
      result: generationResult,
      settings,
      rooms,
      faculty,
      classGroups,
      allocations
    };
    persistSavedTables([newRecord, ...savedTimetables].slice(0, 12));
  };

  const handleLoadSavedTimetable = (record: SavedTimetableRecord) => {
    setSettings(record.settings);
    setGenerationResult(record.result);

    let restoredClasses = record.classGroups;
    let restoredFaculty = record.faculty;
    let restoredRooms = record.rooms;

    if (!restoredClasses || restoredClasses.length === 0) {
      const classMap = new Map<string, ClassGroup>();
      for (const entry of record.result.schedule) {
        if (!classMap.has(entry.className)) {
          classMap.set(entry.className, {
            id: `cls-${entry.className}`,
            name: entry.className,
            department: entry.department,
            batches: entry.batchName ? [entry.batchName] : []
          });
        } else if (entry.batchName) {
          const existing = classMap.get(entry.className)!;
          if (!existing.batches.includes(entry.batchName)) {
            existing.batches.push(entry.batchName);
          }
        }
      }
      restoredClasses = Array.from(classMap.values());
    }

    if (!restoredFaculty || restoredFaculty.length === 0) {
      const facultyMap = new Map<string, Faculty>();
      for (const entry of record.result.schedule) {
        if (!facultyMap.has(entry.facultyName)) {
          facultyMap.set(entry.facultyName, {
            id: `fac-${entry.facultyName}`,
            name: entry.facultyName,
            department: entry.department,
            totalLoad: 1
          });
        } else {
          facultyMap.get(entry.facultyName)!.totalLoad += 1;
        }
      }
      restoredFaculty = Array.from(facultyMap.values());
    }

    if (!restoredRooms || restoredRooms.length === 0) {
      const roomMap = new Map<string, Room>();
      for (const entry of record.result.schedule) {
        if (!roomMap.has(entry.roomNo)) {
          roomMap.set(entry.roomNo, {
            id: `room-${entry.roomNo}`,
            roomNo: entry.roomNo,
            name: '',
            type: entry.sessionType === 'practical' ? 'lab' : 'classroom',
            floor: '',
            department: entry.department
          });
        }
      }
      restoredRooms = Array.from(roomMap.values());
    }

    setClassGroups(restoredClasses);
    setFaculty(restoredFaculty);
    setRooms(restoredRooms);
    if (record.allocations) {
      setAllocations(record.allocations);
    }
    setSelectedDept('ALL');
    setSelectedYear('ALL');
    setSelectedClass(restoredClasses[0]?.name || '');
    setActivePage('schedule');
  };

  const handleDeleteSavedTimetable = (id: string) => {
    persistSavedTables(savedTimetables.filter(item => item.id !== id));
  };

  const handleUploadedData = (data: ParsedDataset) => {
    const normalizedAllocations = data.allocations.map(alloc => {
      const batches = normalizeBatchesToAB(alloc.batches, alloc.practicalBatches);
      return {
        ...alloc,
        batches,
        practicalBatches: batches.length
      };
    });

    const normalizedClassGroups = data.classGroups.map(cls => {
      const classBatchSet = new Set<string>();
      for (const alloc of normalizedAllocations) {
        if (alloc.className === cls.name) {
          alloc.batches.forEach(b => classBatchSet.add(b));
        }
      }
      const fallbackBatches = normalizeBatchesToAB(cls.batches, cls.batches.length);
      const finalBatches =
        classBatchSet.size > 0 ? Array.from(classBatchSet).sort() : fallbackBatches;
      return {
        ...cls,
        batches: finalBatches
      };
    });

    setRooms(data.rooms);
    setFaculty(data.faculty);
    setClassGroups(normalizedClassGroups);
    setAllocations(normalizedAllocations);
    setSelectedDept('ALL');
    setSelectedYear('ALL');
    setSelectedClass(normalizedClassGroups[0]?.name || '');
    setActivePage('schedule');
    if (normalizedAllocations.length > 0) {
      runSolverWith(normalizedAllocations, data.rooms, settings, true);
    } else {
      setGenerationResult(null);
    }
  };

  const handleUpdateAllocations = (updated: SubjectAllocation[]) => {
    setAllocations(updated);
    if (updated.length === 0) {
      setGenerationResult(null);
    } else if (generationResult) {
      runSolverWith(updated, rooms, settings, false);
    }
  };

  const handleOpenClassFromDirectory = (
    className: string,
    year: AcademicYearKey,
    dept: string
  ) => {
    setSelectedDept(dept);
    setSelectedYear(year);
    setSelectedClass(className);
    setActivePage('schedule');
  };

  const handleSelectYearFromHome = (year: AcademicYearKey) => {
    setSelectedDept('ALL');
    setSelectedYear(year);
    setActivePage('schedule');
  };

  return (
    <div className="relative min-h-screen bg-[#E8ECF2] text-[#090A0F] transition-colors duration-200 dark:bg-[#030305] dark:text-[#F5F7FA]">
      <NetworkBackground theme={theme} />

      <div className="relative z-10">
        <Header
          activePage={activePage}
          onChangePage={setActivePage}
          hasData={hasData}
          isGenerating={isGenerating}
          onGenerate={handleRunSolver}
          onOpenUpload={() => setIsUploadOpen(true)}
          conflictCount={generationResult?.hardConflictsCount || 0}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {activePage === 'home' && (
          <HomeScreen
            classGroups={classGroups}
            facultyCount={faculty.length}
            roomCount={rooms.length}
            generationResult={generationResult}
            onGetStarted={() => setActivePage('schedule')}
            onSelectYearAndStart={handleSelectYearFromHome}
            onOpenYearDirectory={() => setActivePage('years')}
            onOpenUpload={() => setIsUploadOpen(true)}
          />
        )}

        {activePage === 'schedule' && (
          <TimetableGrid
            hasData={hasData}
            generationResult={generationResult}
            isGenerating={isGenerating}
            onGenerate={handleRunSolver}
            settings={settings}
            classGroups={classGroups}
            faculty={faculty}
            rooms={rooms}
            selectedDept={selectedDept}
            onSelectDept={setSelectedDept}
            selectedYear={selectedYear}
            onSelectYear={setSelectedYear}
            selectedClass={selectedClass}
            onSelectClass={setSelectedClass}
            savedTimetables={savedTimetables}
            onSaveTimetable={handleSaveTimetable}
            onLoadSavedTimetable={handleLoadSavedTimetable}
            onDeleteSavedTimetable={handleDeleteSavedTimetable}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenUpload={() => setIsUploadOpen(true)}
            onExportAllExcel={() =>
              generationResult && exportToExcel(generationResult.schedule, settings)
            }
            onOpenAudit={() => setActivePage('data')}
          />
        )}

        {activePage === 'years' && (
          <YearDirectory
            classGroups={classGroups}
            schedule={generationResult?.schedule || []}
            selectedDept={selectedDept}
            onSelectDept={setSelectedDept}
            selectedYear={selectedYear}
            onSelectYear={setSelectedYear}
            onOpenClassSchedule={handleOpenClassFromDirectory}
            onOpenUpload={() => setIsUploadOpen(true)}
          />
        )}

        {activePage === 'data' && (
          <DataManagement
            faculty={faculty}
            allocations={allocations}
            rooms={rooms}
            classGroups={classGroups}
            generationResult={generationResult}
            isGenerating={isGenerating}
            onReGenerate={handleRunSolver}
            onOpenUpload={() => setIsUploadOpen(true)}
            onUpdateAllocations={handleUpdateAllocations}
            onUpdateRooms={setRooms}
          />
        )}

        <GeneratorControls
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSaveSettings={newSettings => {
            setSettings(newSettings);
            if (generationResult) {
              runSolverWith(allocations, rooms, newSettings, true);
            }
          }}
        />

        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onDataLoaded={handleUploadedData}
        />
      </div>
    </div>
  );
};
