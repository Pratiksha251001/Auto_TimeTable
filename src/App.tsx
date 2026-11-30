import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { ActivePage, Header, ThemeMode } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { GeneratorControls } from './components/GeneratorControls';
import { DataManagement } from './components/DataManagement';
import { SavedTimetableRecord, TimetableGrid } from './components/TimetableGrid';
import { YearDirectory } from './components/YearDirectory';
import { UploadModal } from './components/UploadModal';

import {
  defaultAllocations,
  defaultClassGroups,
  defaultFaculty,
  defaultRooms
} from './data/defaultData';

import {
  ClassGroup,
  ConstraintSettings,
  Faculty,
  GenerationResult,
  Room,
  SubjectAllocation
} from './types/timetable';

import { generateTimetable } from './utils/aiSolver';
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

  // Start on Front Home Screen; timetable generates only after user clicks Generate
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<AcademicYearKey>('ALL');
  const [selectedClass, setSelectedClass] = useState<string>(defaultClassGroups[0]?.name || '');

  // Datasets
  const [rooms, setRooms] = useState<Room[]>(defaultRooms);
  const [faculty, setFaculty] = useState<Faculty[]>(defaultFaculty);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>(defaultClassGroups);
  const [allocations, setAllocations] = useState<SubjectAllocation[]>(defaultAllocations);

  // Solver Settings
  const [settings, setSettings] = useState<ConstraintSettings>({
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    periodsPerDay: 7,
    startTime: '09:00',
    periodDurationMinutes: 60,
    lunchBreakPeriod: 4,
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

  const handleRunSolver = useCallback(() => {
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
      settings
    };
    persistSavedTables([newRecord, ...savedTimetables].slice(0, 12));
  };

  const handleLoadSavedTimetable = (record: SavedTimetableRecord) => {
    setSettings(record.settings);
    setGenerationResult(record.result);
    setActivePage('schedule');
  };

  const handleDeleteSavedTimetable = (id: string) => {
    persistSavedTables(savedTimetables.filter(item => item.id !== id));
  };

  const handleUploadedData = (data: ParsedDataset) => {
    setRooms(data.rooms);
    setFaculty(data.faculty);
    setClassGroups(data.classGroups);
    setAllocations(data.allocations);
    setSelectedDept('ALL');
    setSelectedYear('ALL');
    if (data.classGroups.length > 0) {
      setSelectedClass(data.classGroups[0].name);
    }
    setGenerationResult(null);
    setActivePage('schedule');
  };

  const handleUpdateAllocations = (updated: SubjectAllocation[]) => {
    setAllocations(updated);
    if (generationResult) {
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
    <div className="min-h-screen bg-[#E8ECF2] text-[#090A0F] transition-colors duration-200 dark:bg-[#030305] dark:text-[#F5F7FA]">
      <Header
        activePage={activePage}
        onChangePage={setActivePage}
        isGenerating={isGenerating}
        onGenerate={handleRunSolver}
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
  );
};
