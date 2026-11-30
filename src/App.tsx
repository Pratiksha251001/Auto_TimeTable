import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { GeneratorControls } from './components/GeneratorControls';
import { DataManagement } from './components/DataManagement';
import { TimetableGrid } from './components/TimetableGrid';
import { ConflictAudit } from './components/ConflictAudit';
import { UploadModal } from './components/UploadModal';

import {
  defaultRooms,
  defaultFaculty,
  defaultClassGroups,
  defaultAllocations
} from './data/defaultData';

import {
  Room,
  Faculty,
  ClassGroup,
  SubjectAllocation,
  ConstraintSettings,
  GenerationResult
} from './types/timetable';

import { generateTimetable } from './utils/aiSolver';
import { exportToExcel, exportElementToPDF } from './utils/exportUtils';
import { ParsedDataset } from './utils/excelParser';

export const App: React.FC = () => {
  // Datasets
  const [rooms, setRooms] = useState<Room[]>(defaultRooms);
  const [faculty, setFaculty] = useState<Faculty[]>(defaultFaculty);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>(defaultClassGroups);
  const [allocations, setAllocations] = useState<SubjectAllocation[]>(defaultAllocations);

  // Settings
  const [settings, setSettings] = useState<ConstraintSettings>({
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    periodsPerDay: 7,
    startTime: '09:00',
    periodDurationMinutes: 60,
    lunchBreakPeriod: 4, // Period 4 (12:00 PM - 01:00 PM / 01:00 PM - 02:00 PM)
    populationSize: 50,
    maxGenerations: 100,
    mutationRate: 0.1,
    preferMorningTheory: true
  });

  // Solver State
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Trigger AI Solver
  const handleRunSolver = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const result = generateTimetable(allocations, rooms, settings);
      setGenerationResult(result);
      setIsGenerating(false);

      if (result.hardConflictsCount === 0) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }, 200);
  };

  // Run initial solver on load
  useEffect(() => {
    handleRunSolver();
  }, []);

  // Handle uploaded data
  const handleUploadedData = (data: ParsedDataset) => {
    setRooms(data.rooms);
    setFaculty(data.faculty);
    setClassGroups(data.classGroups);
    setAllocations(data.allocations);

    // Re-run solver with new dataset
    setTimeout(() => {
      const result = generateTimetable(data.allocations, data.rooms, settings);
      setGenerationResult(result);
    }, 100);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '2rem' }}>
      {/* Navigation Header */}
      <Header
        generationResult={generationResult}
        isGenerating={isGenerating}
        onGenerate={handleRunSolver}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenUpload={() => setIsUploadOpen(true)}
        onExportExcel={() => generationResult && exportToExcel(generationResult.schedule, settings)}
        onExportPDF={() => exportElementToPDF('timetable-render-container', 'AI_Timetable_Schedule')}
        totalFaculty={faculty.length}
        totalClasses={classGroups.length}
        totalRooms={rooms.length}
      />

      {/* Main Grid View */}
      <TimetableGrid
        schedule={generationResult?.schedule || []}
        settings={settings}
        classGroups={classGroups}
        faculty={faculty}
        rooms={rooms}
        conflicts={generationResult?.conflicts || []}
      />

      {/* Conflict Audit & Diagnostic Status */}
      <ConflictAudit
        generationResult={generationResult}
        onReGenerate={handleRunSolver}
      />

      {/* Dataset Inspector & Management */}
      <DataManagement
        faculty={faculty}
        allocations={allocations}
        rooms={rooms}
        classGroups={classGroups}
        onUpdateAllocations={setAllocations}
        onUpdateRooms={setRooms}
      />

      {/* Modals */}
      <GeneratorControls
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(newSet) => {
          setSettings(newSet);
          setTimeout(handleRunSolver, 100);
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
