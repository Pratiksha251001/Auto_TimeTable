export type DepartmentCode = 'CE' | 'MRE' | 'CSE' | 'ECE' | 'ETC' | 'FE' | string;

export interface Room {
  id: string;
  roomNo: string;
  floor: string;
  department: string;
  type: 'classroom' | 'lab';
  name?: string; // e.g. "Fluid Mechanics Lab (B105)"
  sharingDept?: string;
}

export interface Faculty {
  id: string;
  name: string;
  department: DepartmentCode;
  totalLoad: number;
  maxDailyHours?: number;
}

export interface SubjectAllocation {
  id: string;
  facultyName: string;
  department: DepartmentCode;
  className: string;
  subjectName: string;
  theoryLectures: number;
  practicalBatches: number;
  practicalLabName: string;
  totalLoad: number;
  batches: string[]; // e.g. ['C1', 'C2', 'C3']
}

export interface ClassGroup {
  id: string;
  name: string; // e.g. "TE(Civil)", "S.Y.(A)"
  department: DepartmentCode;
  batches: string[];
}

export interface TimeSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  periodIndex: number; // 1 to N
  startTime: string;   // e.g. "09:00 AM"
  endTime: string;     // e.g. "10:00 AM"
  isLunchBreak: boolean;
}

export interface ScheduleEntry {
  id: string;
  day: string;
  periodIndex: number;
  timeString: string;
  department: DepartmentCode;
  className: string;
  subjectName: string;
  facultyName: string;
  roomNo: string;
  sessionType: 'lecture' | 'practical';
  batchName?: string; // 'All' for lectures, or 'S1', 'A1' etc for labs
  isLocked?: boolean;
}

export interface ConstraintSettings {
  workingDays: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[];
  periodsPerDay: number;
  startTime: string; // e.g. "09:00"
  periodDurationMinutes: number; // e.g. 60
  lunchBreakPeriod: number; // 1-indexed period e.g. 4 for 12:00-01:00 or 1:00-2:00
  populationSize: number;
  maxGenerations: number;
  mutationRate: number;
  preferMorningTheory: boolean;
}

export interface ConflictItem {
  id: string;
  severity: 'hard' | 'soft';
  category: 'Faculty Conflict' | 'Room Conflict' | 'Class Conflict' | 'Lab Continuity' | 'Overload';
  message: string;
  affectedEntries: ScheduleEntry[];
}

export interface GenerationResult {
  schedule: ScheduleEntry[];
  fitness: number; // 0 to 100
  hardConflictsCount: number;
  softConflictsCount: number;
  conflicts: ConflictItem[];
  executionTimeMs: number;
}
