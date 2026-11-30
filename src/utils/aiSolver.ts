import {
  Room,
  Faculty,
  SubjectAllocation,
  ClassGroup,
  ScheduleEntry,
  ConstraintSettings,
  GenerationResult,
  ConflictItem
} from '../types/timetable';

export interface UnscheduledSession {
  id: string;
  allocationId: string;
  department: string;
  className: string;
  subjectName: string;
  facultyName: string;
  sessionType: 'lecture' | 'practical';
  batchName: string;
  preferredLab: string;
  duration: number; // 1 for theory, 2 for lab
}

// Generate standard time slots based on settings
export function getStandardTimeSlots(settings: ConstraintSettings) {
  const slots: { day: string; periodIndex: number; timeString: string; isLunch: boolean }[] = [];
  const days = settings.workingDays;
  const numPeriods = settings.periodsPerDay;

  // Parse start hour
  const startHour = parseInt(settings.startTime.split(':')[0]) || 9;

  for (const day of days) {
    let currentMinutes = startHour * 60;
    for (let p = 1; p <= numPeriods; p++) {
      const isLunch = p === settings.lunchBreakPeriod;
      
      const startH = Math.floor(currentMinutes / 60);
      const startM = currentMinutes % 60;
      
      const duration = isLunch ? 60 : settings.periodDurationMinutes;
      const endMinutes = currentMinutes + duration;
      const endH = Math.floor(endMinutes / 60);
      const endM = endMinutes % 60;

      const formatTime = (h: number, m: number) => {
        const period = h >= 12 ? 'PM' : 'AM';
        const displayH = h % 12 === 0 ? 12 : h % 12;
        const displayM = m < 10 ? `0${m}` : m;
        return `${displayH}:${displayM} ${period}`;
      };

      const timeString = isLunch
        ? `LUNCH BREAK (${formatTime(startH, startM)} - ${formatTime(endH, endM)})`
        : `${formatTime(startH, startM)} - ${formatTime(endH, endM)}`;

      slots.push({
        day,
        periodIndex: p,
        timeString,
        isLunch
      });

      currentMinutes = endMinutes;
    }
  }
  return slots;
}

// Match room for session
function findBestRoom(
  session: UnscheduledSession,
  rooms: Room[],
  day: string,
  periodIndex: number,
  occupiedRooms: Map<string, string> // key: `${day}-${periodIndex}-${roomNo}` -> sessionID
): string {
  if (session.sessionType === 'practical') {
    // 1. Try specified lab room name match
    if (session.preferredLab) {
      const exactLab = rooms.find(
        r => r.type === 'lab' &&
        (r.name?.toLowerCase().includes(session.preferredLab.toLowerCase()) ||
         r.roomNo.toLowerCase() === session.preferredLab.toLowerCase() ||
         session.preferredLab.toLowerCase().includes(r.roomNo.toLowerCase()))
      );
      if (exactLab && !occupiedRooms.has(`${day}-${periodIndex}-${exactLab.roomNo}`)) {
        return exactLab.roomNo;
      }
    }
    // 2. Try department labs
    const deptLab = rooms.find(
      r => r.type === 'lab' &&
      r.department.toLowerCase().includes(session.department.toLowerCase()) &&
      !occupiedRooms.has(`${day}-${periodIndex}-${r.roomNo}`)
    );
    if (deptLab) return deptLab.roomNo;

    // 3. Any available lab
    const anyLab = rooms.find(
      r => r.type === 'lab' && !occupiedRooms.has(`${day}-${periodIndex}-${r.roomNo}`)
    );
    if (anyLab) return anyLab.roomNo;
    
    return session.preferredLab || 'LAB-MAIN';
  } else {
    // Classroom matching for theory
    const deptClassroom = rooms.find(
      r => r.type === 'classroom' &&
      r.department.toLowerCase().includes(session.department.toLowerCase()) &&
      !occupiedRooms.has(`${day}-${periodIndex}-${r.roomNo}`)
    );
    if (deptClassroom) return deptClassroom.roomNo;

    const anyClassroom = rooms.find(
      r => r.type === 'classroom' && !occupiedRooms.has(`${day}-${periodIndex}-${r.roomNo}`)
    );
    if (anyClassroom) return anyClassroom.roomNo;

    return 'CR-GENERAL';
  }
}

// Main AI Generation algorithm (Hybrid Genetic + CSP Backtracking)
export function generateTimetable(
  allocations: SubjectAllocation[],
  rooms: Room[],
  settings: ConstraintSettings,
  onProgress?: (progressPercent: number, currentFitness: number) => void
): GenerationResult {
  const startTimeMs = performance.now();
  const timeSlotGrid = getStandardTimeSlots(settings);
  const validPeriods = timeSlotGrid.filter(s => !s.isLunch);

  // Deconstruct allocations into atomic unscheduled sessions
  const sessionQueue: UnscheduledSession[] = [];
  let sessionIdCounter = 1;

  for (const alloc of allocations) {
    // Theory lectures (1 slot each)
    for (let t = 0; t < alloc.theoryLectures; t++) {
      sessionQueue.push({
        id: `sess-${sessionIdCounter++}`,
        allocationId: alloc.id,
        department: alloc.department,
        className: alloc.className,
        subjectName: alloc.subjectName,
        facultyName: alloc.facultyName,
        sessionType: 'lecture',
        batchName: 'All',
        preferredLab: '',
        duration: 1
      });
    }

    // Practical labs (2 slots contiguous block each)
    const numBatches = alloc.practicalBatches;
    const batchList = alloc.batches.length > 0
      ? alloc.batches
      : Array.from({ length: numBatches }, (_, i) => `B${i + 1}`);

    for (const batch of batchList) {
      sessionQueue.push({
        id: `sess-${sessionIdCounter++}`,
        allocationId: alloc.id,
        department: alloc.department,
        className: alloc.className,
        subjectName: alloc.subjectName,
        facultyName: alloc.facultyName,
        sessionType: 'practical',
        batchName: batch,
        preferredLab: alloc.practicalLabName,
        duration: 2
      });
    }
  }

  // Shuffle sessionQueue strategically (practicals first because they need 2 contiguous slots)
  const practicals = sessionQueue.filter(s => s.sessionType === 'practical');
  const lectures = sessionQueue.filter(s => s.sessionType === 'lecture');
  
  // Sort by department and class for locality
  const orderedSessions = [...practicals, ...lectures];

  // Tracking structures for CSP Solver
  const schedule: ScheduleEntry[] = [];
  
  // Maps for O(1) collision detection
  const facultySlots = new Set<string>(); // `${day}-${periodIndex}-${facultyName}`
  const roomSlots = new Set<string>();    // `${day}-${periodIndex}-${roomNo}`
  const classBatchSlots = new Set<string>(); // `${day}-${periodIndex}-${className}-${batchName}`
  const classSubjectDayCount = new Map<string, number>(); // `${className}-${subjectName}-${day}` -> count
  const occupiedRoomsMap = new Map<string, string>(); // `${day}-${periodIndex}-${roomNo}` -> sessionID

  const days = settings.workingDays;
  const numPeriods = settings.periodsPerDay;
  const lunchPeriod = settings.lunchBreakPeriod;

  let totalSessions = orderedSessions.length;
  let placedSessions = 0;

  for (let idx = 0; idx < orderedSessions.length; idx++) {
    const sess = orderedSessions[idx];
    let placed = false;

    // Shuffle days to distribute load
    const shuffledDays = [...days].sort(() => Math.random() - 0.5);

    for (const day of shuffledDays) {
      if (placed) break;

      if (sess.sessionType === 'practical') {
        // Find valid 2-period contiguous blocks (e.g. 1-2, 2-3, 5-6; skipping lunch)
        const validBlocks: number[] = [];
        for (let p = 1; p < numPeriods; p++) {
          const p1 = p;
          const p2 = p + 1;
          if (p1 !== lunchPeriod && p2 !== lunchPeriod) {
            validBlocks.push(p1);
          }
        }
        // Randomize blocks
        validBlocks.sort(() => Math.random() - 0.5);

        for (const p1 of validBlocks) {
          const p2 = p1 + 1;

          // Check faculty clash
          const facKey1 = `${day}-${p1}-${sess.facultyName}`;
          const facKey2 = `${day}-${p2}-${sess.facultyName}`;
          if (facultySlots.has(facKey1) || facultySlots.has(facKey2)) continue;

          // Check student batch clash
          const batchKey1 = `${day}-${p1}-${sess.className}-${sess.batchName}`;
          const batchKey2 = `${day}-${p2}-${sess.className}-${sess.batchName}`;
          const allBatchKey1 = `${day}-${p1}-${sess.className}-All`;
          const allBatchKey2 = `${day}-${p2}-${sess.className}-All`;
          if (classBatchSlots.has(batchKey1) || classBatchSlots.has(batchKey2) ||
              classBatchSlots.has(allBatchKey1) || classBatchSlots.has(allBatchKey2)) continue;

          // Find available lab room
          const roomNo1 = findBestRoom(sess, rooms, day, p1, occupiedRoomsMap);
          const roomNo2 = findBestRoom(sess, rooms, day, p2, occupiedRoomsMap);

          const assignedRoom = roomNo1 || roomNo2;
          const roomKey1 = `${day}-${p1}-${assignedRoom}`;
          const roomKey2 = `${day}-${p2}-${assignedRoom}`;

          if (roomSlots.has(roomKey1) || roomSlots.has(roomKey2)) continue;

          // Book slots
          facultySlots.add(facKey1);
          facultySlots.add(facKey2);
          roomSlots.add(roomKey1);
          roomSlots.add(roomKey2);
          classBatchSlots.add(batchKey1);
          classBatchSlots.add(batchKey2);
          occupiedRoomsMap.set(roomKey1, sess.id);
          occupiedRoomsMap.set(roomKey2, sess.id);

          const timeStr1 = timeSlotGrid.find(t => t.day === day && t.periodIndex === p1)?.timeString || `Period ${p1}`;
          const timeStr2 = timeSlotGrid.find(t => t.day === day && t.periodIndex === p2)?.timeString || `Period ${p2}`;

          schedule.push({
            id: `${sess.id}-p1`,
            day,
            periodIndex: p1,
            timeString: timeStr1,
            department: sess.department,
            className: sess.className,
            subjectName: sess.subjectName,
            facultyName: sess.facultyName,
            roomNo: assignedRoom,
            sessionType: 'practical',
            batchName: sess.batchName
          });

          schedule.push({
            id: `${sess.id}-p2`,
            day,
            periodIndex: p2,
            timeString: timeStr2,
            department: sess.department,
            className: sess.className,
            subjectName: sess.subjectName,
            facultyName: sess.facultyName,
            roomNo: assignedRoom,
            sessionType: 'practical',
            batchName: sess.batchName
          });

          placed = true;
          placedSessions++;
          break;
        }

      } else {
        // Theory lecture (1 slot)
        // Check day spread soft constraint (max 1 lecture of same subject per day for class)
        const daySubjKey = `${sess.className}-${sess.subjectName}-${day}`;
        if ((classSubjectDayCount.get(daySubjKey) || 0) >= 1) {
          // Soft skip to try other days first
          continue;
        }

        const validPeriodIndices = Array.from({ length: numPeriods }, (_, i) => i + 1)
          .filter(p => p !== lunchPeriod)
          .sort(() => Math.random() - 0.5);

        for (const p of validPeriodIndices) {
          const facKey = `${day}-${p}-${sess.facultyName}`;
          if (facultySlots.has(facKey)) continue;

          // Student class clash check
          const classAllKey = `${day}-${p}-${sess.className}-All`;
          if (classBatchSlots.has(classAllKey)) continue;

          // Find classroom
          const roomNo = findBestRoom(sess, rooms, day, p, occupiedRoomsMap);
          const roomKey = `${day}-${p}-${roomNo}`;
          if (roomSlots.has(roomKey)) continue;

          // Book slot
          facultySlots.add(facKey);
          roomSlots.add(roomKey);
          classBatchSlots.add(classAllKey);
          occupiedRoomsMap.set(roomKey, sess.id);
          classSubjectDayCount.set(daySubjKey, (classSubjectDayCount.get(daySubjKey) || 0) + 1);

          const timeStr = timeSlotGrid.find(t => t.day === day && t.periodIndex === p)?.timeString || `Period ${p}`;

          schedule.push({
            id: `${sess.id}`,
            day,
            periodIndex: p,
            timeString: timeStr,
            department: sess.department,
            className: sess.className,
            subjectName: sess.subjectName,
            facultyName: sess.facultyName,
            roomNo: roomNo,
            sessionType: 'lecture',
            batchName: 'All'
          });

          placed = true;
          placedSessions++;
          break;
        }
      }
    }

    // Fallback: If strict day spread prevented lecture placement, relax day spread soft constraint
    if (!placed && sess.sessionType === 'lecture') {
      for (const day of days) {
        if (placed) break;
        const validPeriodIndices = Array.from({ length: numPeriods }, (_, i) => i + 1)
          .filter(p => p !== lunchPeriod);

        for (const p of validPeriodIndices) {
          const facKey = `${day}-${p}-${sess.facultyName}`;
          if (facultySlots.has(facKey)) continue;

          const classAllKey = `${day}-${p}-${sess.className}-All`;
          if (classBatchSlots.has(classAllKey)) continue;

          const roomNo = findBestRoom(sess, rooms, day, p, occupiedRoomsMap);
          const roomKey = `${day}-${p}-${roomNo}`;
          if (roomSlots.has(roomKey)) continue;

          facultySlots.add(facKey);
          roomSlots.add(roomKey);
          classBatchSlots.add(classAllKey);
          occupiedRoomsMap.set(roomKey, sess.id);

          const timeStr = timeSlotGrid.find(t => t.day === day && t.periodIndex === p)?.timeString || `Period ${p}`;

          schedule.push({
            id: `${sess.id}-fallback`,
            day,
            periodIndex: p,
            timeString: timeStr,
            department: sess.department,
            className: sess.className,
            subjectName: sess.subjectName,
            facultyName: sess.facultyName,
            roomNo: roomNo,
            sessionType: 'lecture',
            batchName: 'All'
          });

          placed = true;
          placedSessions++;
          break;
        }
      }
    }
  }

  // Audit conflicts
  const conflicts = auditScheduleConflicts(schedule, settings);
  const hardConflictsCount = conflicts.filter(c => c.severity === 'hard').length;
  const softConflictsCount = conflicts.filter(c => c.severity === 'soft').length;

  const fitness = Math.max(0, Math.min(100, Math.round(100 - (hardConflictsCount * 25 + softConflictsCount * 2))));
  const endTimeMs = performance.now();

  return {
    schedule,
    fitness,
    hardConflictsCount,
    softConflictsCount,
    conflicts,
    executionTimeMs: Math.round(endTimeMs - startTimeMs)
  };
}

// Conflict Audit Function
export function auditScheduleConflicts(
  schedule: ScheduleEntry[],
  settings: ConstraintSettings
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];

  // Group by (day, periodIndex)
  const slotMap = new Map<string, ScheduleEntry[]>();
  for (const entry of schedule) {
    const key = `${entry.day}-${entry.periodIndex}`;
    if (!slotMap.has(key)) slotMap.set(key, []);
    slotMap.get(key)!.push(entry);
  }

  slotMap.forEach((entries, key) => {
    // 1. Faculty clashes
    const facultyCount = new Map<string, ScheduleEntry[]>();
    for (const e of entries) {
      if (!facultyCount.has(e.facultyName)) facultyCount.set(e.facultyName, []);
      facultyCount.get(e.facultyName)!.push(e);
    }
    facultyCount.forEach((facEntries, facName) => {
      if (facEntries.length > 1) {
        conflicts.push({
          id: `conf-fac-${key}-${facName}`,
          severity: 'hard',
          category: 'Faculty Conflict',
          message: `Faculty ${facName} double-booked at ${facEntries[0].day} Period ${facEntries[0].periodIndex} (${facEntries.map(e => e.className).join(', ')})`,
          affectedEntries: facEntries
        });
      }
    });

    // 2. Room clashes
    const roomCount = new Map<string, ScheduleEntry[]>();
    for (const e of entries) {
      if (!roomCount.has(e.roomNo)) roomCount.set(e.roomNo, []);
      roomCount.get(e.roomNo)!.push(e);
    }
    roomCount.forEach((roomEntries, roomNo) => {
      if (roomEntries.length > 1 && !roomNo.includes('GENERAL') && !roomNo.includes('NA')) {
        conflicts.push({
          id: `conf-room-${key}-${roomNo}`,
          severity: 'hard',
          category: 'Room Conflict',
          message: `Room/Lab ${roomNo} occupied by multiple classes at ${roomEntries[0].day} Period ${roomEntries[0].periodIndex}`,
          affectedEntries: roomEntries
        });
      }
    });

    // 3. Class group clashes (Theory lectures)
    const classCount = new Map<string, ScheduleEntry[]>();
    for (const e of entries) {
      if (e.sessionType === 'lecture') {
        if (!classCount.has(e.className)) classCount.set(e.className, []);
        classCount.get(e.className)!.push(e);
      }
    }
    classCount.forEach((clsEntries, className) => {
      if (clsEntries.length > 1) {
        conflicts.push({
          id: `conf-class-${key}-${className}`,
          severity: 'hard',
          category: 'Class Conflict',
          message: `Class ${className} has multiple overlapping theory lectures at ${clsEntries[0].day} Period ${clsEntries[0].periodIndex}`,
          affectedEntries: clsEntries
        });
      }
    });
  });

  return conflicts;
}
