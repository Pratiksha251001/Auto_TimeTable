import type {
  Room,
  SubjectAllocation,
  ScheduleEntry,
  ConstraintSettings,
  GenerationResult,
  ConflictItem
} from '../types/timetable';

export const BATCH_A = 'B1';
export const BATCH_B = 'B2';
export const SHORT_BREAK_AFTER_PERIOD = 2;
export const SHORT_BREAK_MINUTES = 15;
export const LUNCH_BREAK_MINUTES = 45;

export const ALL_DAYS: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

interface PracticalSubjectInfo {
  key: string;
  allocationId: string;
  department: string;
  className: string;
  subjectName: string;
  facultyByBatch: {
    [BATCH_A]: string;
    [BATCH_B]: string;
  };
  preferredLabByBatch: {
    [BATCH_A]: string;
    [BATCH_B]: string;
  };
}

interface TheorySubjectTemplate {
  key: string;
  allocationId: string;
  department: string;
  className: string;
  subjectName: string;
  facultyName: string;
  targetLectures: number;
}

interface LabPairSpec {
  subjectA: PracticalSubjectInfo; // Assigned to Batch A
  subjectB: PracticalSubjectInfo; // Assigned to Batch B (guaranteed !== subjectA)
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isFallbackRoom(roomNo: string): boolean {
  const upper = roomNo.toUpperCase();
  return (
    upper.startsWith('AUTO-CR-') ||
    upper.startsWith('AUTO-LAB-') ||
    upper.includes('GENERAL') ||
    upper === 'NA' ||
    upper === 'N/A'
  );
}

function formatClockMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  const displayM = m < 10 ? `0${m}` : `${m}`;
  return `${displayH}:${displayM} ${period}`;
}

/**
 * Standardizes imported practical batch labels strictly to Batch A and Batch B.
 * Drops any 3rd+ batch (e.g., B3, C3) and normalizes B1/A1 -> Batch A, B2/A2 -> Batch B.
 */
export function normalizeBatchesToAB(rawBatches: string[], practicalBatches: number): string[] {
  const cleaned = rawBatches
    .map(b => b.trim().toUpperCase())
    .filter(b => b && !['0', '0.0', 'NA', 'N/A', 'NONE'].includes(b));

  if (cleaned.length > 0) {
    const mapped = new Set<string>();
    const hasExplicitBatchA = cleaned.some(
      b => b === 'BATCH A' || b === 'A' || b === 'B1' || b === 'A1' || b === 'C1' || b === 'S1'
    );
    const hasExplicitBatchB = cleaned.some(
      b => b === 'BATCH B' || b === 'B' || b === 'B2' || b === 'A2' || b === 'C2' || b === 'S2'
    );

    if (hasExplicitBatchA || hasExplicitBatchB) {
      if (hasExplicitBatchA) mapped.add(BATCH_A);
      if (hasExplicitBatchB) mapped.add(BATCH_B);
      return [BATCH_A, BATCH_B].filter(b => mapped.has(b));
    }

    if (cleaned.every(b => /^B[3-9]\d*$/.test(b) || /^BATCH\s*[C-Z]$/.test(b))) {
      return [];
    }

    return cleaned.length === 1 && practicalBatches === 1 ? [BATCH_A] : [BATCH_A, BATCH_B];
  }

  if (practicalBatches <= 0) return [];
  return [BATCH_A, BATCH_B];
}

/**
 * Returns the exact 15-minute Short Break window immediately after Period 2
 * (e.g. 11:00 AM - 11:15 AM when startTime is 09:00 and periodDurationMinutes is 60).
 */
export function getShortBreakTimeRange(settings: ConstraintSettings) {
  const startHour = parseInt(settings.startTime.split(':')[0], 10) || 9;
  const startMinute = parseInt(settings.startTime.split(':')[1], 10) || 0;
  const startTotal = startHour * 60 + startMinute + SHORT_BREAK_AFTER_PERIOD * settings.periodDurationMinutes;
  const endTotal = startTotal + SHORT_BREAK_MINUTES;
  const startTime = formatClockMinutes(startTotal);
  const endTime = formatClockMinutes(endTotal);
  return {
    startTime,
    endTime,
    timeRange: `${startTime} - ${endTime}`,
    durationMinutes: SHORT_BREAK_MINUTES
  };
}

/**
 * Generate standard time slots with:
 * - P1-P2 (first 2 hours, e.g. 9:00 AM - 11:00 AM)
 * - 15-minute Short Break (11:00 AM - 11:15 AM)
 * - P3-P4 (second 2 hours, e.g. 11:15 AM - 1:15 PM)
 * - P5: 45-minute Lunch Break (1:15 PM - 2:00 PM)
 * - P6-P8: Final 3-hour academic block (2:00 PM - 5:00 PM)
 */
export function getStandardTimeSlots(settings: ConstraintSettings) {
  const slots: {
    day: string;
    periodIndex: number;
    startTime: string;
    endTime: string;
    timeString: string;
    isLunch: boolean;
  }[] = [];
  const days = settings.workingDays;
  const numPeriods = settings.periodsPerDay;
  const startHour = parseInt(settings.startTime.split(':')[0], 10) || 9;
  const startMinute = parseInt(settings.startTime.split(':')[1], 10) || 0;
  const hasShortBreak = settings.lunchBreakPeriod >= 5;

  for (const day of days) {
    let currentMinutes = startHour * 60 + startMinute;
    for (let p = 1; p <= numPeriods; p++) {
      const isLunch = p === settings.lunchBreakPeriod;
      const duration = isLunch ? LUNCH_BREAK_MINUTES : settings.periodDurationMinutes;
      const endMinutes = currentMinutes + duration;

      const startStr = formatClockMinutes(currentMinutes);
      const endStr = formatClockMinutes(endMinutes);
      const timeString = isLunch
        ? `LUNCH BREAK (${startStr} - ${endStr})`
        : `${startStr} - ${endStr}`;

      slots.push({
        day,
        periodIndex: p,
        startTime: startStr,
        endTime: endStr,
        timeString,
        isLunch
      });

      currentMinutes = endMinutes;

      // Insert 15-minute short break after the first 2-hour block (P2)
      if (hasShortBreak && p === SHORT_BREAK_AFTER_PERIOD) {
        currentMinutes += SHORT_BREAK_MINUTES;
      }
    }
  }
  return slots;
}

// Match room for a 1-hour lecture or 2-hour practical block without overlapping existing bookings or parallel slots
function findAvailableRoomForPeriods(
  session: {
    sessionType: 'lecture' | 'practical';
    preferredLab: string;
    department: string;
    subjectName: string;
    className: string;
  },
  rooms: Room[],
  day: string,
  periodIndices: number[],
  roomSlots: Set<string>,
  roundReservedRooms: Set<string>
): string {
  const isFree = (roomNo: string) => {
    if (roundReservedRooms.has(roomNo)) return false;
    return periodIndices.every(p => !roomSlots.has(`${day}-${p}-${roomNo}`));
  };

  if (session.sessionType === 'practical') {
    const preferred = session.preferredLab.trim().toLowerCase();

    if (preferred) {
      const exactLab = rooms.find(
        r =>
          r.type === 'lab' &&
          (r.name?.toLowerCase().includes(preferred) ||
            r.roomNo.toLowerCase() === preferred ||
            preferred.includes(r.roomNo.toLowerCase())) &&
          isFree(r.roomNo)
      );
      if (exactLab) return exactLab.roomNo;
    }

    const deptLab = rooms.find(
      r =>
        r.type === 'lab' &&
        r.department.toLowerCase().includes(session.department.toLowerCase()) &&
        isFree(r.roomNo)
    );
    if (deptLab) return deptLab.roomNo;

    const anyLab = rooms.find(r => r.type === 'lab' && isFree(r.roomNo));
    if (anyLab) return anyLab.roomNo;

    if (session.preferredLab && isFree(session.preferredLab)) {
      return session.preferredLab;
    }
    const subjTag =
      session.subjectName.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase() || 'GEN';
    let fallback = `AUTO-LAB-${subjTag}`;
    let suffix = 2;
    while (!isFree(fallback)) {
      fallback = `AUTO-LAB-${subjTag}-${suffix++}`;
    }
    return fallback;
  } else {
    const deptClassroom = rooms.find(
      r =>
        r.type === 'classroom' &&
        r.department.toLowerCase().includes(session.department.toLowerCase()) &&
        isFree(r.roomNo)
    );
    if (deptClassroom) return deptClassroom.roomNo;

    const anyClassroom = rooms.find(r => r.type === 'classroom' && isFree(r.roomNo));
    if (anyClassroom) return anyClassroom.roomNo;

    const safeClassTag = session.className.replace(/[^A-Za-z0-9]/g, '').slice(0, 6) || 'GEN';
    let fallback = `AUTO-CR-${safeClassTag}`;
    let suffix = 2;
    while (!isFree(fallback)) {
      fallback = `AUTO-CR-${safeClassTag}-${suffix++}`;
    }
    return fallback;
  }
}

function buildPracticalSubjectsForClass(
  className: string,
  allocations: SubjectAllocation[]
): PracticalSubjectInfo[] {
  const classAllocs = allocations.filter(a => a.className === className);
  const bySubject = new Map<
    string,
    {
      allocationId: string;
      department: string;
      subjectName: string;
      facA?: string;
      facB?: string;
      labA?: string;
      labB?: string;
      anyFac: string;
      anyLab: string;
    }
  >();

  for (const alloc of classAllocs) {
    const batches = normalizeBatchesToAB(alloc.batches, alloc.practicalBatches);
    if (batches.length === 0) continue;

    const key = normalizeKey(alloc.subjectName);
    if (!bySubject.has(key)) {
      bySubject.set(key, {
        allocationId: alloc.id,
        department: alloc.department,
        subjectName: alloc.subjectName,
        anyFac: alloc.facultyName,
        anyLab: alloc.practicalLabName
      });
    }
    const entry = bySubject.get(key)!;
    if (batches.includes(BATCH_A) && !entry.facA) {
      entry.facA = alloc.facultyName;
      entry.labA = alloc.practicalLabName;
    }
    if (batches.includes(BATCH_B) && !entry.facB) {
      entry.facB = alloc.facultyName;
      entry.labB = alloc.practicalLabName;
    }
  }

  const result: PracticalSubjectInfo[] = [];
  bySubject.forEach((entry, key) => {
    result.push({
      key,
      allocationId: entry.allocationId,
      department: entry.department,
      className,
      subjectName: entry.subjectName,
      facultyByBatch: {
        [BATCH_A]: entry.facA || entry.anyFac,
        [BATCH_B]: entry.facB || entry.anyFac
      },
      preferredLabByBatch: {
        [BATCH_A]: entry.labA || entry.anyLab,
        [BATCH_B]: entry.labB || entry.anyLab
      }
    });
  });

  // If a class only has 1 practical row in the sheet, borrow a second distinct subject from that class
  // so Batch A and Batch B can still attend different practicals simultaneously.
  if (result.length === 1) {
    const existingKey = result[0].key;
    const existingFac = normalizeKey(result[0].facultyByBatch[BATCH_A]);
    const otherAlloc =
      classAllocs.find(
        a => normalizeKey(a.subjectName) !== existingKey && normalizeKey(a.facultyName) !== existingFac
      ) || classAllocs.find(a => normalizeKey(a.subjectName) !== existingKey);

    if (otherAlloc) {
      result.push({
        key: normalizeKey(otherAlloc.subjectName),
        allocationId: otherAlloc.id,
        department: otherAlloc.department,
        className,
        subjectName: otherAlloc.subjectName.toLowerCase().includes('lab')
          ? otherAlloc.subjectName
          : `${otherAlloc.subjectName} Lab`,
        facultyByBatch: {
          [BATCH_A]: otherAlloc.facultyName,
          [BATCH_B]: otherAlloc.facultyName
        },
        preferredLabByBatch: {
          [BATCH_A]: otherAlloc.practicalLabName,
          [BATCH_B]: otherAlloc.practicalLabName
        }
      });
    }
  }

  return result;
}

/**
 * Generates all valid ordered (Batch A subject, Batch B subject) lab slot pairs where:
 * - Batch A and Batch B have DIFFERENT subjects
 * - Batch A and Batch B have DIFFERENT teachers in both forward and exchanged orientations
 */
function buildCompatibleLabPairs(subjects: PracticalSubjectInfo[]): LabPairSpec[] {
  const pairs: LabPairSpec[] = [];
  for (let i = 0; i < subjects.length; i++) {
    for (let j = i + 1; j < subjects.length; j++) {
      const s1 = subjects[i];
      const s2 = subjects[j];

      const forwardSafe =
        normalizeKey(s1.facultyByBatch[BATCH_A]) !== normalizeKey(s2.facultyByBatch[BATCH_B]);
      const swappedSafe =
        normalizeKey(s2.facultyByBatch[BATCH_A]) !== normalizeKey(s1.facultyByBatch[BATCH_B]);

      if (forwardSafe && swappedSafe) {
        pairs.push({ subjectA: s1, subjectB: s2 });
      }
    }
  }

  if (pairs.length === 0 && subjects.length >= 2) {
    for (let i = 0; i < subjects.length; i++) {
      for (let j = i + 1; j < subjects.length; j++) {
        pairs.push({ subjectA: subjects[i], subjectB: subjects[j] });
      }
    }
  }

  return pairs;
}

function swapPair(pair: LabPairSpec): LabPairSpec {
  return { subjectA: pair.subjectB, subjectB: pair.subjectA };
}

/**
 * Single scheduling attempt implementing the Rotating 3-Day Weekly Timetable Structure (Mon–Sat):
 *
 * - Day 1 & Day 2 (Monday & Tuesday):
 *   - 2 practical labs of 2 hours each (P1-P2, 15-min Short Break, P3-P4)
 *   - 45-min Lunch Break (P5)
 *   - 3 different theory lectures of 1 hour each after lunch (P6, P7, P8), varied between Mon & Tue
 *   - Batch A & Batch B attend different practical subjects simultaneously and exchange on Tuesday
 *
 * - Day 3 & Day 4 (Wednesday & Thursday):
 *   - Morning/Mid-day theory lectures (P1, P2, 15-min Short Break, P3, P4), 45-min Lunch Break (P5)
 *   - Final 3-hour academic period (P6, P7, P8): 1 theory lecture (1 hr) + 1 practical lab (2 hrs)
 *   - Wednesday's practical assignments are exchanged between Batch A and Batch B on Thursday
 *   - Theory lecture subjects remain consistent between Wednesday and Thursday (1 subject may repeat if required)
 *
 * - Day 5 & Day 6 (Friday & Saturday):
 *   - Regular lecture subjects across the day (with 15-min Short Break & 45-min Lunch Break)
 *   - NO compulsory practical sessions; only schedule pending practicals if any imported practical subject
 *     was not yet covered by both batches during Mon–Thu
 *   - Schedule any pending/regular theory lectures fairly without conflicts
 */
function runSingleGenerationAttempt(
  allocations: SubjectAllocation[],
  rooms: Room[],
  settings: ConstraintSettings,
  attemptSeed: number
): GenerationResult {
  const startTimeMs = performance.now();

  const effectiveSettings: ConstraintSettings = {
    ...settings,
    workingDays: settings.workingDays.length === 6 ? settings.workingDays : ALL_DAYS,
    periodsPerDay: Math.max(8, settings.periodsPerDay),
    lunchBreakPeriod: settings.lunchBreakPeriod === 5 ? 5 : Math.max(5, settings.lunchBreakPeriod)
  };

  const timeSlotGrid = getStandardTimeSlots(effectiveSettings);
  const days = effectiveSettings.workingDays;
  const lunchPeriod = effectiveSettings.lunchBreakPeriod;

  const mon = days[0];
  const tue = days[1];
  const wed = days[2];
  const thu = days[3];
  const fri = days[4];
  const sat = days[5];

  const lab1Start = 1; // P1-P2 (2 hours)
  const lab2Start = 3; // P3-P4 (2 hours)
  const morningPeriods = [1, 2, 3, 4];
  const afternoonPeriods = [lunchPeriod + 1, lunchPeriod + 2, lunchPeriod + 3].filter(
    p => p <= effectiveSettings.periodsPerDay
  ); // [6, 7, 8]
  const allTeachingPeriods = [...morningPeriods, ...afternoonPeriods];

  const baseClassNames = Array.from(new Set(allocations.map(a => a.className)));
  const allClassNames =
    attemptSeed === 0 || baseClassNames.length <= 1
      ? baseClassNames
      : baseClassNames.map((_, i) => baseClassNames[(i + attemptSeed) % baseClassNames.length]);

  const schedule: ScheduleEntry[] = [];
  const facultySlots = new Set<string>(); // `${day}-${p}-${facultyName}`
  const roomSlots = new Set<string>(); // `${day}-${p}-${roomNo}`
  const classBatchSlots = new Set<string>(); // `${day}-${p}-${className}-${batch}`
  const classAnySlot = new Set<string>(); // `${day}-${p}-${className}`

  // Track practical coverage per class so Fri/Sat only runs practicals if genuinely pending
  const practicalUsageByClass = new Map<string, Map<string, number>>();
  const practicalCoveredByBatch = new Map<
    string,
    { [BATCH_A]: Set<string>; [BATCH_B]: Set<string> }
  >();
  const wedThuAfternoonTheorySlotByClass = new Map<string, number>();

  let entryCounter = 1;

  const getTimeString = (day: string, p: number) =>
    timeSlotGrid.find(t => t.day === day && t.periodIndex === p)?.timeString || `Period ${p}`;

  // Plan atomic 2-hour parallel lab slot (Batch A + Batch B simultaneously on DIFFERENT subjects)
  const planLabSlot = (
    className: string,
    day: string,
    p1: number,
    pair: LabPairSpec
  ):
    | {
        subA: PracticalSubjectInfo;
        facA: string;
        roomA: string;
        subB: PracticalSubjectInfo;
        facB: string;
        roomB: string;
      }
    | null => {
    const p2 = p1 + 1;
    if (pair.subjectA.key === pair.subjectB.key) return null;

    if (
      classAnySlot.has(`${day}-${p1}-${className}`) ||
      classAnySlot.has(`${day}-${p2}-${className}`)
    ) {
      return null;
    }

    const facA = pair.subjectA.facultyByBatch[BATCH_A];
    const facB = pair.subjectB.facultyByBatch[BATCH_B];

    if (normalizeKey(facA) === normalizeKey(facB)) return null;

    if (
      facultySlots.has(`${day}-${p1}-${facA}`) ||
      facultySlots.has(`${day}-${p2}-${facA}`) ||
      facultySlots.has(`${day}-${p1}-${facB}`) ||
      facultySlots.has(`${day}-${p2}-${facB}`)
    ) {
      return null;
    }

    const reserved = new Set<string>();
    const roomA = findAvailableRoomForPeriods(
      {
        sessionType: 'practical',
        preferredLab: pair.subjectA.preferredLabByBatch[BATCH_A],
        department: pair.subjectA.department,
        subjectName: pair.subjectA.subjectName,
        className
      },
      rooms,
      day,
      [p1, p2],
      roomSlots,
      reserved
    );
    if (roomSlots.has(`${day}-${p1}-${roomA}`) || roomSlots.has(`${day}-${p2}-${roomA}`)) {
      return null;
    }
    reserved.add(roomA);

    const roomB = findAvailableRoomForPeriods(
      {
        sessionType: 'practical',
        preferredLab: pair.subjectB.preferredLabByBatch[BATCH_B],
        department: pair.subjectB.department,
        subjectName: pair.subjectB.subjectName,
        className
      },
      rooms,
      day,
      [p1, p2],
      roomSlots,
      reserved
    );
    if (roomSlots.has(`${day}-${p1}-${roomB}`) || roomSlots.has(`${day}-${p2}-${roomB}`)) {
      return null;
    }
    if (roomA === roomB) return null;

    return { subA: pair.subjectA, facA, roomA, subB: pair.subjectB, facB, roomB };
  };

  const commitLabSlot = (
    className: string,
    day: string,
    p1: number,
    plan: NonNullable<ReturnType<typeof planLabSlot>>
  ) => {
    const p2 = p1 + 1;
    const t1 = getTimeString(day, p1);
    const t2 = getTimeString(day, p2);

    const items: {
      batch: typeof BATCH_A | typeof BATCH_B;
      sub: PracticalSubjectInfo;
      fac: string;
      room: string;
    }[] = [
      { batch: BATCH_A, sub: plan.subA, fac: plan.facA, room: plan.roomA },
      { batch: BATCH_B, sub: plan.subB, fac: plan.facB, room: plan.roomB }
    ];

    const usageMap = practicalUsageByClass.get(className);
    const covMap = practicalCoveredByBatch.get(className);

    for (const item of items) {
      facultySlots.add(`${day}-${p1}-${item.fac}`);
      facultySlots.add(`${day}-${p2}-${item.fac}`);
      roomSlots.add(`${day}-${p1}-${item.room}`);
      roomSlots.add(`${day}-${p2}-${item.room}`);
      classBatchSlots.add(`${day}-${p1}-${className}-${item.batch}`);
      classBatchSlots.add(`${day}-${p2}-${className}-${item.batch}`);

      if (usageMap) {
        usageMap.set(item.sub.key, (usageMap.get(item.sub.key) || 0) + 1);
      }
      if (covMap) {
        covMap[item.batch].add(item.sub.key);
      }

      schedule.push({
        id: `lab-${entryCounter++}-p1`,
        day,
        periodIndex: p1,
        timeString: t1,
        department: item.sub.department,
        className,
        subjectName: item.sub.subjectName,
        facultyName: item.fac,
        roomNo: item.room,
        sessionType: 'practical',
        batchName: item.batch
      });

      schedule.push({
        id: `lab-${entryCounter++}-p2`,
        day,
        periodIndex: p2,
        timeString: t2,
        department: item.sub.department,
        className,
        subjectName: item.sub.subjectName,
        facultyName: item.fac,
        roomNo: item.room,
        sessionType: 'practical',
        batchName: item.batch
      });
    }

    classAnySlot.add(`${day}-${p1}-${className}`);
    classAnySlot.add(`${day}-${p2}-${className}`);
  };

  // =========================================================================
  // PHASE 1: PRACTICAL LABS FOLLOWING THE 3-DAY ROTATING STRUCTURE
  // - Mon & Tue: Two 2-hr practicals (P1-P2 & P3-P4), exchanged Tue <-> Mon
  // - Wed & Thu: One 2-hr practical inside the final 3-hr block (P7-P8, or P6-P7 fallback),
  //              exchanged Thu <-> Wed
  // - Fri & Sat: NO compulsory practicals; ONLY schedule pending practicals if any subject
  //              was not yet covered by both Batch A and Batch B during Mon–Thu
  // =========================================================================
  for (let classIdx = 0; classIdx < allClassNames.length; classIdx++) {
    const className = allClassNames[classIdx];
    const practicalSubjects = buildPracticalSubjectsForClass(className, allocations);

    const usageMap = new Map<string, number>();
    for (const s of practicalSubjects) usageMap.set(s.key, 0);
    practicalUsageByClass.set(className, usageMap);
    practicalCoveredByBatch.set(className, {
      [BATCH_A]: new Set<string>(),
      [BATCH_B]: new Set<string>()
    });

    if (practicalSubjects.length < 2) continue;

    const compatiblePairs = buildCompatibleLabPairs(practicalSubjects);
    if (compatiblePairs.length === 0) continue;

    // -----------------------------------------------------------------------
    // 1A. DAY 1 & DAY 2 (Monday & Tuesday): 2 Practical Labs (2 hrs each)
    //     P1-P2 + 15-min Short Break + P3-P4, exchanged between Batch A & B on Tuesday
    // -----------------------------------------------------------------------
    const monTueTemplates: [LabPairSpec, LabPairSpec][] = [];
    for (let i = 0; i < compatiblePairs.length; i++) {
      for (let j = 0; j < compatiblePairs.length; j++) {
        const p1 = compatiblePairs[i];
        const p2 = compatiblePairs[j];
        const p2Candidate = i === j && practicalSubjects.length === 2 ? swapPair(p1) : p2;

        if (
          p1.subjectA.key === p2Candidate.subjectA.key ||
          p1.subjectB.key === p2Candidate.subjectB.key
        ) {
          continue;
        }
        monTueTemplates.push([p1, p2Candidate]);
      }
    }
    if (monTueTemplates.length === 0) {
      for (const p of compatiblePairs) {
        monTueTemplates.push([p, swapPair(p)]);
      }
    }

    const rankedMonTue = [...monTueTemplates].sort((a, b) => {
      const distinctA = new Set([
        a[0].subjectA.key,
        a[0].subjectB.key,
        a[1].subjectA.key,
        a[1].subjectB.key
      ]).size;
      const distinctB = new Set([
        b[0].subjectA.key,
        b[0].subjectB.key,
        b[1].subjectA.key,
        b[1].subjectB.key
      ]).size;
      if (distinctA !== distinctB) return distinctB - distinctA;

      const idxA = (monTueTemplates.indexOf(a) + attemptSeed + classIdx) % monTueTemplates.length;
      const idxB = (monTueTemplates.indexOf(b) + attemptSeed + classIdx) % monTueTemplates.length;
      return idxA - idxB;
    });

    let placedMonTue = false;
    for (const [lab1Pair, lab2Pair] of rankedMonTue) {
      const m1 = planLabSlot(className, mon, lab1Start, lab1Pair);
      if (!m1) continue;
      const m2 = planLabSlot(className, mon, lab2Start, lab2Pair);
      if (!m2) continue;

      const ex1 = swapPair(lab1Pair);
      const ex2 = swapPair(lab2Pair);
      let t1 = planLabSlot(className, tue, lab1Start, ex1);
      let t2 = t1 ? planLabSlot(className, tue, lab2Start, ex2) : null;

      if (!t1 || !t2) {
        t1 = planLabSlot(className, tue, lab1Start, ex2);
        t2 = t1 ? planLabSlot(className, tue, lab2Start, ex1) : null;
      }
      if (!t1 || !t2) continue;

      commitLabSlot(className, mon, lab1Start, m1);
      commitLabSlot(className, mon, lab2Start, m2);
      commitLabSlot(className, tue, lab1Start, t1);
      commitLabSlot(className, tue, lab2Start, t2);
      placedMonTue = true;
      break;
    }

    if (!placedMonTue) {
      let monPairs: [LabPairSpec, LabPairSpec] | null = null;
      for (const day of [mon, tue]) {
        const candidates: [LabPairSpec, LabPairSpec][] = monPairs
          ? [[swapPair(monPairs[0]), swapPair(monPairs[1])], ...rankedMonTue]
          : rankedMonTue;
        for (const [lab1Pair, lab2Pair] of candidates) {
          const p1 = planLabSlot(className, day, lab1Start, lab1Pair);
          if (!p1) continue;
          const p2 = planLabSlot(className, day, lab2Start, lab2Pair);
          if (!p2) continue;
          commitLabSlot(className, day, lab1Start, p1);
          commitLabSlot(className, day, lab2Start, p2);
          monPairs = [lab1Pair, lab2Pair];
          break;
        }
      }
    }

    // -----------------------------------------------------------------------
    // 1B. DAY 3 & DAY 4 (Wednesday & Thursday):
    //     1 Practical Session (2 hrs) + 1 Theory Lecture (1 hr) inside the
    //     final 3-hour academic period (P6, P7, P8).
    //     Prefer P6 = Theory (2-3 PM) + P7-P8 = Practical Lab (3-5 PM),
    //     with P6-P7 Lab + P8 Theory fallback if needed.
    //     Wednesday's practical is EXCHANGED between Batch A & B on Thursday!
    // -----------------------------------------------------------------------
    const cov = practicalCoveredByBatch.get(className)!;
    const rankedWedThuPairs = [...compatiblePairs].sort((a, b) => {
      // Prioritize uncovered practical subjects first so every practical gets covered fairly!
      const uncoveredA =
        (cov[BATCH_A].has(a.subjectA.key) ? 0 : 1) +
        (cov[BATCH_B].has(a.subjectB.key) ? 0 : 1) +
        (cov[BATCH_A].has(a.subjectB.key) ? 0 : 1) +
        (cov[BATCH_B].has(a.subjectA.key) ? 0 : 1);
      const uncoveredB =
        (cov[BATCH_A].has(b.subjectA.key) ? 0 : 1) +
        (cov[BATCH_B].has(b.subjectB.key) ? 0 : 1) +
        (cov[BATCH_A].has(b.subjectB.key) ? 0 : 1) +
        (cov[BATCH_B].has(b.subjectA.key) ? 0 : 1);
      if (uncoveredA !== uncoveredB) return uncoveredB - uncoveredA;

      const loadA = (usageMap.get(a.subjectA.key) || 0) + (usageMap.get(a.subjectB.key) || 0);
      const loadB = (usageMap.get(b.subjectA.key) || 0) + (usageMap.get(b.subjectB.key) || 0);
      if (loadA !== loadB) return loadA - loadB;

      const idxA = (compatiblePairs.indexOf(a) + attemptSeed + classIdx) % compatiblePairs.length;
      const idxB = (compatiblePairs.indexOf(b) + attemptSeed + classIdx) % compatiblePairs.length;
      return idxA - idxB;
    });

    // Candidate 2-hour windows inside the final 3-hour post-lunch period [P6, P7, P8]:
    // Preferred: Lab at P7-P8 (3:00-5:00 PM) with Theory at P6 (2:00-3:00 PM)
    // Fallback:  Lab at P6-P7 (2:00-4:00 PM) with Theory at P8 (4:00-5:00 PM)
    const finalBlockConfigs = [
      { labStart: lunchPeriod + 2, theorySlot: lunchPeriod + 1 }, // P7-P8 lab, P6 theory
      { labStart: lunchPeriod + 1, theorySlot: lunchPeriod + 3 } // P6-P7 lab, P8 theory
    ].filter(cfg => cfg.labStart + 1 <= effectiveSettings.periodsPerDay);

    let placedWedThu = false;
    for (const cfg of finalBlockConfigs) {
      for (const pair of rankedWedThuPairs) {
        const wPlan = planLabSlot(className, wed, cfg.labStart, pair);
        if (!wPlan) continue;
        const tPlan = planLabSlot(className, thu, cfg.labStart, swapPair(pair));
        if (!tPlan) continue;

        commitLabSlot(className, wed, cfg.labStart, wPlan);
        commitLabSlot(className, thu, cfg.labStart, tPlan);
        wedThuAfternoonTheorySlotByClass.set(className, cfg.theorySlot);
        placedWedThu = true;
        break;
      }
      if (placedWedThu) break;
    }

    if (!placedWedThu) {
      // Fallback: place Wed and Thu independently if heavy cross-class contention hit same window
      const cfg = finalBlockConfigs[0];
      let wedPair: LabPairSpec | null = null;
      for (const pair of rankedWedThuPairs) {
        const wPlan = planLabSlot(className, wed, cfg.labStart, pair);
        if (wPlan) {
          commitLabSlot(className, wed, cfg.labStart, wPlan);
          wedPair = pair;
          break;
        }
      }
      const thuCandidates = wedPair ? [swapPair(wedPair), ...rankedWedThuPairs] : rankedWedThuPairs;
      for (const pair of thuCandidates) {
        const tPlan = planLabSlot(className, thu, cfg.labStart, pair);
        if (tPlan) {
          commitLabSlot(className, thu, cfg.labStart, tPlan);
          break;
        }
      }
      wedThuAfternoonTheorySlotByClass.set(className, cfg.theorySlot);
    }

    // -----------------------------------------------------------------------
    // 1C. DAY 5 & DAY 6 (Friday & Saturday):
    //     DO NOT schedule compulsory practical sessions!
    //     ONLY if any practical subject in the class's sheet is still PENDING
    //     (not yet covered by both Batch A and Batch B during Mon–Thu), schedule
    //     those pending practicals cleanly on Friday (and exchange on Saturday).
    // -----------------------------------------------------------------------
    const getPendingPracticals = () =>
      practicalSubjects.filter(
        s => !cov[BATCH_A].has(s.key) || !cov[BATCH_B].has(s.key)
      );

    let pendingPracticals = getPendingPracticals();
    const friSatLabWindows = [lunchPeriod + 2, lab1Start, lab2Start]; // Prefer afternoon P7-P8, then morning if multiple pending

    for (const winStart of friSatLabWindows) {
      if (pendingPracticals.length === 0) break;

      // Pick a compatible pair covering as many pending practical subjects as possible
      const pendingKeys = new Set(pendingPracticals.map(p => p.key));
      const pendingPairs = compatiblePairs
        .filter(p => pendingKeys.has(p.subjectA.key) || pendingKeys.has(p.subjectB.key))
        .sort((a, b) => {
          const scoreA =
            (pendingKeys.has(a.subjectA.key) ? 2 : 0) +
            (pendingKeys.has(a.subjectB.key) ? 2 : 0);
          const scoreB =
            (pendingKeys.has(b.subjectA.key) ? 2 : 0) +
            (pendingKeys.has(b.subjectB.key) ? 2 : 0);
          return scoreB - scoreA;
        });

      for (const pair of pendingPairs) {
        const fPlan = planLabSlot(className, fri, winStart, pair);
        if (!fPlan) continue;
        const sPlan = planLabSlot(className, sat, winStart, swapPair(pair));
        if (!sPlan) continue;

        commitLabSlot(className, fri, winStart, fPlan);
        commitLabSlot(className, sat, winStart, sPlan);
        break;
      }

      pendingPracticals = getPendingPracticals();
    }
  }

  // =========================================================================
  // PHASE 2: THEORY LECTURES FOLLOWING THE 3-DAY ROTATING STRUCTURE
  // - Mon & Tue: Exactly 3 different theory lectures after lunch (P6, P7, P8), varied fairly
  // - Wed & Thu: Morning/mid-day lectures (P1, P2, P3, P4) + 1 lecture in final 3-hr block (P6 or P8)
  //              kept CONSISTENT between Wednesday and Thursday (1 subject may repeat if required)
  // - Fri & Sat: Regular & pending theory lectures distributed fairly across all open slots
  // =========================================================================
  const theoryTemplatesByClass = new Map<string, TheorySubjectTemplate[]>();

  for (const alloc of allocations) {
    if (alloc.theoryLectures <= 0) continue;
    const list = theoryTemplatesByClass.get(alloc.className) || [];
    const key = normalizeKey(alloc.subjectName);
    const existing = list.find(t => t.key === key);
    if (existing) {
      existing.targetLectures += alloc.theoryLectures;
    } else {
      list.push({
        key,
        allocationId: alloc.id,
        department: alloc.department,
        className: alloc.className,
        subjectName: alloc.subjectName,
        facultyName: alloc.facultyName,
        targetLectures: alloc.theoryLectures
      });
    }
    theoryTemplatesByClass.set(alloc.className, list);
  }

  // Ensure every class has at least 3 theory subjects (borrowing from its own imported rows if needed)
  for (const className of allClassNames) {
    const list = theoryTemplatesByClass.get(className) || [];
    if (list.length < 3) {
      const classAllocs = allocations.filter(a => a.className === className);
      for (const alloc of classAllocs) {
        const key = normalizeKey(alloc.subjectName);
        if (!list.some(t => t.key === key)) {
          list.push({
            key,
            allocationId: alloc.id,
            department: alloc.department,
            className,
            subjectName: alloc.subjectName,
            facultyName: alloc.facultyName,
            targetLectures: Math.max(1, alloc.theoryLectures)
          });
        }
      }
      theoryTemplatesByClass.set(className, list);
    }
  }

  const canPlaceTheoryAt = (
    tpl: TheorySubjectTemplate,
    day: string,
    p: number
  ): string | null => {
    if (classAnySlot.has(`${day}-${p}-${tpl.className}`)) return null;
    if (facultySlots.has(`${day}-${p}-${tpl.facultyName}`)) return null;

    const roomNo = findAvailableRoomForPeriods(
      {
        sessionType: 'lecture',
        preferredLab: '',
        department: tpl.department,
        subjectName: tpl.subjectName,
        className: tpl.className
      },
      rooms,
      day,
      [p],
      roomSlots,
      new Set()
    );
    if (roomSlots.has(`${day}-${p}-${roomNo}`)) return null;
    return roomNo;
  };

  const commitTheory = (
    tpl: TheorySubjectTemplate,
    day: string,
    p: number,
    roomNo: string
  ) => {
    facultySlots.add(`${day}-${p}-${tpl.facultyName}`);
    roomSlots.add(`${day}-${p}-${roomNo}`);
    classBatchSlots.add(`${day}-${p}-${tpl.className}-All`);
    classAnySlot.add(`${day}-${p}-${tpl.className}`);

    schedule.push({
      id: `lec-${entryCounter++}`,
      day,
      periodIndex: p,
      timeString: getTimeString(day, p),
      department: tpl.department,
      className: tpl.className,
      subjectName: tpl.subjectName,
      facultyName: tpl.facultyName,
      roomNo,
      sessionType: 'lecture',
      batchName: 'All'
    });
  };

  for (let classIdx = 0; classIdx < allClassNames.length; classIdx++) {
    const className = allClassNames[classIdx];
    const templates = theoryTemplatesByClass.get(className) || [];
    if (templates.length === 0) continue;

    const weeklyUsage = new Map<string, number>();
    for (const t of templates) weeklyUsage.set(t.key, 0);

    // -----------------------------------------------------------------------
    // 2A. DAY 1 & DAY 2 (Monday & Tuesday):
    //     Exactly 3 different 1-hour theory lectures after lunch (P6, P7, P8),
    //     varied cleanly between Monday and Tuesday.
    // -----------------------------------------------------------------------
    let monSeqKey = '';
    let monFirstSubj = '';

    for (const [dayIdx, day] of [mon, tue].entries()) {
      const openSlots = afternoonPeriods.filter(p => !classAnySlot.has(`${day}-${p}-${className}`));
      if (openSlots.length === 3 && templates.length >= 3) {
        const [p1, p2, p3] = openSlots;
        interface TripleChoice {
          s1: TheorySubjectTemplate;
          r1: string;
          s2: TheorySubjectTemplate;
          r2: string;
          s3: TheorySubjectTemplate;
          r3: string;
          score: number;
          seqKey: string;
        }
        const choices: TripleChoice[] = [];

        const validP1 = templates
          .map(t => ({ t, r: canPlaceTheoryAt(t, day, p1) }))
          .filter((x): x is { t: TheorySubjectTemplate; r: string } => x.r !== null);
        const validP2 = templates
          .map(t => ({ t, r: canPlaceTheoryAt(t, day, p2) }))
          .filter((x): x is { t: TheorySubjectTemplate; r: string } => x.r !== null);
        const validP3 = templates
          .map(t => ({ t, r: canPlaceTheoryAt(t, day, p3) }))
          .filter((x): x is { t: TheorySubjectTemplate; r: string } => x.r !== null);

        for (const c1 of validP1) {
          for (const c2 of validP2) {
            if (c2.t.key === c1.t.key) continue;
            for (const c3 of validP3) {
              if (c3.t.key === c1.t.key || c3.t.key === c2.t.key) continue;

              const seqKey = `${c1.t.key}>${c2.t.key}>${c3.t.key}`;
              const totalUsed =
                (weeklyUsage.get(c1.t.key) || 0) +
                (weeklyUsage.get(c2.t.key) || 0) +
                (weeklyUsage.get(c3.t.key) || 0);
              const deficit =
                Math.max(0, c1.t.targetLectures - (weeklyUsage.get(c1.t.key) || 0)) +
                Math.max(0, c2.t.targetLectures - (weeklyUsage.get(c2.t.key) || 0)) +
                Math.max(0, c3.t.targetLectures - (weeklyUsage.get(c3.t.key) || 0));

              const sameSeqPenalty = seqKey === monSeqKey ? 60 : 0;
              const sameStartPenalty = c1.t.key === monFirstSubj ? 10 : 0;
              const tieBreak =
                ((templates.indexOf(c1.t) * 7 +
                  templates.indexOf(c2.t) * 3 +
                  templates.indexOf(c3.t) +
                  dayIdx +
                  classIdx +
                  attemptSeed) %
                  11) *
                0.01;

              choices.push({
                s1: c1.t,
                r1: c1.r,
                s2: c2.t,
                r2: c2.r,
                s3: c3.t,
                r3: c3.r,
                score: totalUsed * 10 - deficit * 3 + sameSeqPenalty + sameStartPenalty + tieBreak,
                seqKey
              });
            }
          }
        }

        if (choices.length > 0) {
          choices.sort((a, b) => a.score - b.score);
          const best = choices[0];
          commitTheory(best.s1, day, p1, best.r1);
          commitTheory(best.s2, day, p2, best.r2);
          commitTheory(best.s3, day, p3, best.r3);
          weeklyUsage.set(best.s1.key, (weeklyUsage.get(best.s1.key) || 0) + 1);
          weeklyUsage.set(best.s2.key, (weeklyUsage.get(best.s2.key) || 0) + 1);
          weeklyUsage.set(best.s3.key, (weeklyUsage.get(best.s3.key) || 0) + 1);
          monSeqKey = best.seqKey;
          monFirstSubj = best.s1.key;
          continue;
        }
      }

      // Fallback if fewer than 3 distinct theory subjects exist
      const usedToday = new Set<string>();
      for (const p of openSlots) {
        const sorted = [...templates].sort((a, b) => {
          const dupA = usedToday.has(a.key) ? 1 : 0;
          const dupB = usedToday.has(b.key) ? 1 : 0;
          if (dupA !== dupB) return dupA - dupB;
          return (weeklyUsage.get(a.key) || 0) - (weeklyUsage.get(b.key) || 0);
        });
        for (const tpl of sorted) {
          const r = canPlaceTheoryAt(tpl, day, p);
          if (!r) continue;
          commitTheory(tpl, day, p, r);
          weeklyUsage.set(tpl.key, (weeklyUsage.get(tpl.key) || 0) + 1);
          usedToday.add(tpl.key);
          break;
        }
      }
    }

    // -----------------------------------------------------------------------
    // 2B. DAY 3 & DAY 4 (Wednesday & Thursday):
    //     Consistent lecture subjects across morning (P1, P2, P3, P4) + the
    //     1-hour lecture in the final 3-hour period (P6 or P8).
    //     - One lecture subject may repeat once on the day if required (e.g., < 5 subjects)
    //     - Placed atomically on BOTH Wednesday and Thursday so both days share
    //       consistent lecture subjects!
    // -----------------------------------------------------------------------
    const wedThuTheorySlots = allTeachingPeriods.filter(
      p => !classAnySlot.has(`${wed}-${p}-${className}`) && !classAnySlot.has(`${thu}-${p}-${className}`)
    );

    const wedThuSubjectCounts = new Map<string, number>();
    let prevWedThuKey = '';
    const maxPerDayWedThu = templates.length >= wedThuTheorySlots.length ? 1 : 2;
    let repeatedCountUsed = 0;

    for (let slotIdx = 0; slotIdx < wedThuTheorySlots.length; slotIdx++) {
      const p = wedThuTheorySlots[slotIdx];

      const ranked = [...templates].sort((a, b) => {
        const countA = wedThuSubjectCounts.get(a.key) || 0;
        const countB = wedThuSubjectCounts.get(b.key) || 0;

        // Strongly prefer distinct subjects first; allow at most 1 repeat if required
        const overMaxA = countA >= maxPerDayWedThu ? 1 : 0;
        const overMaxB = countB >= maxPerDayWedThu ? 1 : 0;
        if (overMaxA !== overMaxB) return overMaxA - overMaxB;

        if (countA !== countB) return countA - countB;

        // Avoid placing the exact same subject in consecutive periods
        const adjA = a.key === prevWedThuKey ? 1 : 0;
        const adjB = b.key === prevWedThuKey ? 1 : 0;
        if (adjA !== adjB) return adjA - adjB;

        // Prefer subjects with highest remaining weekly need / lowest usage so far
        const needA = a.targetLectures - (weeklyUsage.get(a.key) || 0);
        const needB = b.targetLectures - (weeklyUsage.get(b.key) || 0);
        if (needA !== needB) return needB - needA;

        const usedA = weeklyUsage.get(a.key) || 0;
        const usedB = weeklyUsage.get(b.key) || 0;
        if (usedA !== usedB) return usedA - usedB;

        const idxA = (templates.indexOf(a) + slotIdx + classIdx + attemptSeed) % templates.length;
        const idxB = (templates.indexOf(b) + slotIdx + classIdx + attemptSeed) % templates.length;
        return idxA - idxB;
      });

      // Try placing the EXACT SAME subject on BOTH Wednesday and Thursday atomically!
      let placedPair = false;
      for (const tpl of ranked) {
        const existingCount = wedThuSubjectCounts.get(tpl.key) || 0;
        // Allow at most 1 repeated lecture subject per day unless fewer than 3 subjects exist
        if (existingCount >= 1 && repeatedCountUsed >= 1 && templates.length >= wedThuTheorySlots.length - 1) {
          continue;
        }
        const wedRoom = canPlaceTheoryAt(tpl, wed, p);
        if (!wedRoom) continue;
        const thuRoom = canPlaceTheoryAt(tpl, thu, p);
        if (!thuRoom) continue;

        commitTheory(tpl, wed, p, wedRoom);
        commitTheory(tpl, thu, p, thuRoom);
        weeklyUsage.set(tpl.key, (weeklyUsage.get(tpl.key) || 0) + 2);
        if (existingCount >= 1) repeatedCountUsed += 1;
        wedThuSubjectCounts.set(tpl.key, existingCount + 1);
        prevWedThuKey = tpl.key;
        placedPair = true;
        break;
      }

      // Fallback if cross-class faculty clash prevented exact same slot on both days
      if (!placedPair) {
        for (const day of [wed, thu]) {
          if (classAnySlot.has(`${day}-${p}-${className}`)) continue;
          for (const tpl of ranked) {
            const r = canPlaceTheoryAt(tpl, day, p);
            if (!r) continue;
            commitTheory(tpl, day, p, r);
            weeklyUsage.set(tpl.key, (weeklyUsage.get(tpl.key) || 0) + 1);
            wedThuSubjectCounts.set(tpl.key, (wedThuSubjectCounts.get(tpl.key) || 0) + 1);
            prevWedThuKey = tpl.key;
            break;
          }
        }
      }
    }

    // Fill any single remaining open Wed/Thu slot if Wed & Thu had asymmetric lab fallback
    for (const day of [wed, thu]) {
      const remaining = allTeachingPeriods.filter(p => !classAnySlot.has(`${day}-${p}-${className}`));
      for (const p of remaining) {
        const sorted = [...templates].sort(
          (a, b) => (weeklyUsage.get(a.key) || 0) - (weeklyUsage.get(b.key) || 0)
        );
        for (const tpl of sorted) {
          const r = canPlaceTheoryAt(tpl, day, p);
          if (!r) continue;
          commitTheory(tpl, day, p, r);
          weeklyUsage.set(tpl.key, (weeklyUsage.get(tpl.key) || 0) + 1);
          break;
        }
      }
    }

    // -----------------------------------------------------------------------
    // 2C. DAY 5 & DAY 6 (Friday & Saturday):
    //     Regular & pending theory lectures distributed fairly across all open slots
    //     without back-to-back duplicate lectures or conflicts!
    // -----------------------------------------------------------------------
    let prevDayStartKey = '';

    for (const [dayOffset, day] of [fri, sat].entries()) {
      const openSlots = allTeachingPeriods.filter(p => !classAnySlot.has(`${day}-${p}-${className}`));
      const dailyCounts = new Map<string, number>();
      let prevSlotKey = '';
      let firstSlotKey = '';

      for (let slotIdx = 0; slotIdx < openSlots.length; slotIdx++) {
        const p = openSlots[slotIdx];

        const ranked = [...templates].sort((a, b) => {
          // 1. Avoid back-to-back duplicate lecture in consecutive periods (same morning/afternoon block)
          const prevP = slotIdx > 0 ? openSlots[slotIdx - 1] : -1;
          const isConsecutivePeriod = prevP === p - 1;
          const adjA = isConsecutivePeriod && a.key === prevSlotKey ? 1 : 0;
          const adjB = isConsecutivePeriod && b.key === prevSlotKey ? 1 : 0;
          if (adjA !== adjB) return adjA - adjB;

          // 2. Balance daily distribution (prefer subjects not yet scheduled today, then at most 2/day)
          const dA = dailyCounts.get(a.key) || 0;
          const dB = dailyCounts.get(b.key) || 0;
          if (dA !== dB) return dA - dB;

          // 3. Prioritize pending theory lectures (those still below imported weekly target)
          const pendingA = Math.max(0, a.targetLectures - (weeklyUsage.get(a.key) || 0));
          const pendingB = Math.max(0, b.targetLectures - (weeklyUsage.get(b.key) || 0));
          if (pendingA !== pendingB) return pendingB - pendingA;

          // 4. Overall weekly fairness so no subject is missed or neglected
          const usedA = weeklyUsage.get(a.key) || 0;
          const usedB = weeklyUsage.get(b.key) || 0;
          if (usedA !== usedB) return usedA - usedB;

          // 5. Vary Saturday opening subject relative to Friday
          if (slotIdx === 0 && prevDayStartKey) {
            const sameStartA = a.key === prevDayStartKey ? 1 : 0;
            const sameStartB = b.key === prevDayStartKey ? 1 : 0;
            if (sameStartA !== sameStartB) return sameStartA - sameStartB;
          }

          const idxA =
            (templates.indexOf(a) + slotIdx + dayOffset * 2 + classIdx + attemptSeed) %
            templates.length;
          const idxB =
            (templates.indexOf(b) + slotIdx + dayOffset * 2 + classIdx + attemptSeed) %
            templates.length;
          return idxA - idxB;
        });

        for (const tpl of ranked) {
          const roomNo = canPlaceTheoryAt(tpl, day, p);
          if (!roomNo) continue;
          commitTheory(tpl, day, p, roomNo);
          weeklyUsage.set(tpl.key, (weeklyUsage.get(tpl.key) || 0) + 1);
          dailyCounts.set(tpl.key, (dailyCounts.get(tpl.key) || 0) + 1);
          prevSlotKey = tpl.key;
          if (slotIdx === 0) firstSlotKey = tpl.key;
          break;
        }
      }

      if (firstSlotKey) prevDayStartKey = firstSlotKey;
    }
  }

  // Silence unused map warning if no class needed lookup outside this function
  void wedThuAfternoonTheorySlotByClass;

  const conflicts = auditScheduleConflicts(schedule, effectiveSettings);
  const hardConflictsCount = conflicts.filter(c => c.severity === 'hard').length;
  const softConflictsCount = conflicts.filter(c => c.severity === 'soft').length;
  const fitness = Math.max(
    0,
    Math.min(100, Math.round(100 - (hardConflictsCount * 25 + softConflictsCount * 5)))
  );

  return {
    schedule,
    fitness,
    hardConflictsCount,
    softConflictsCount,
    conflicts,
    executionTimeMs: Math.round(performance.now() - startTimeMs)
  };
}

/**
 * Main Entry Point: automatically tries multiple valid arrangements if any conflict or
 * validation issue occurs, returning the highest-scoring conflict-free Monday–Saturday timetable.
 */
export function generateTimetable(
  allocations: SubjectAllocation[],
  rooms: Room[],
  settings: ConstraintSettings,
  _onProgress?: (progressPercent: number, currentFitness: number) => void
): GenerationResult {
  const MAX_ATTEMPTS = 16;
  let bestResult: GenerationResult | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const result = runSingleGenerationAttempt(allocations, rooms, settings, attempt);

    if (
      !bestResult ||
      result.hardConflictsCount < bestResult.hardConflictsCount ||
      (result.hardConflictsCount === bestResult.hardConflictsCount &&
        (result.softConflictsCount < bestResult.softConflictsCount ||
          result.schedule.length > bestResult.schedule.length))
    ) {
      bestResult = result;
    }

    if (result.hardConflictsCount === 0 && result.softConflictsCount === 0) {
      return result;
    }
  }

  return bestResult!;
}

/**
 * Comprehensive Conflict & 3-Day Rotating Structure Audit:
 * - Zero teacher double-booking
 * - Zero lab/classroom double-booking
 * - Zero class/batch overlapping sessions
 * - Batch A & Batch B never attend the same practical subject simultaneously
 * - Monday & Tuesday: 3 distinct post-lunch theory lectures (no same-day theory duplicates)
 * - Complete Monday–Saturday coverage without missing days
 */
export function auditScheduleConflicts(
  schedule: ScheduleEntry[],
  settings: ConstraintSettings
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  if (schedule.length === 0) return conflicts;

  const slotMap = new Map<string, ScheduleEntry[]>();
  for (const entry of schedule) {
    const key = `${entry.day}-${entry.periodIndex}`;
    if (!slotMap.has(key)) slotMap.set(key, []);
    slotMap.get(key)!.push(entry);
  }

  slotMap.forEach((entries, key) => {
    // 1. No teacher assigned to two different sessions simultaneously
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
          message: `Teacher ${facName} double-booked on ${facEntries[0].day} Period ${facEntries[0].periodIndex} (${facEntries.map(e => `${e.className} ${e.batchName || ''}`.trim()).join(', ')})`,
          affectedEntries: facEntries
        });
      }
    });

    // 2. No lab/classroom assigned to two different sessions simultaneously
    const roomCount = new Map<string, ScheduleEntry[]>();
    for (const e of entries) {
      if (!roomCount.has(e.roomNo)) roomCount.set(e.roomNo, []);
      roomCount.get(e.roomNo)!.push(e);
    }
    roomCount.forEach((roomEntries, roomNo) => {
      if (roomEntries.length > 1 && !isFallbackRoom(roomNo)) {
        conflicts.push({
          id: `conf-room-${key}-${roomNo}`,
          severity: 'hard',
          category: 'Room Conflict',
          message: `Lab/Room ${roomNo} occupied by multiple sessions on ${roomEntries[0].day} Period ${roomEntries[0].periodIndex}`,
          affectedEntries: roomEntries
        });
      }
    });

    // 3. Per-class simultaneous checks
    const byClass = new Map<string, ScheduleEntry[]>();
    for (const e of entries) {
      if (!byClass.has(e.className)) byClass.set(e.className, []);
      byClass.get(e.className)!.push(e);
    }
    byClass.forEach((clsEntries, className) => {
      const lectures = clsEntries.filter(e => e.sessionType === 'lecture');
      const labs = clsEntries.filter(e => e.sessionType === 'practical');

      if (lectures.length > 1 || (lectures.length > 0 && labs.length > 0)) {
        conflicts.push({
          id: `conf-class-${key}-${className}`,
          severity: 'hard',
          category: 'Class Conflict',
          message: `${className} has overlapping sessions on ${clsEntries[0].day} Period ${clsEntries[0].periodIndex}`,
          affectedEntries: clsEntries
        });
      }

      // No overlapping sessions for the same batch
      const byBatch = new Map<string, ScheduleEntry[]>();
      for (const lab of labs) {
        const bKey = lab.batchName || 'All';
        if (!byBatch.has(bKey)) byBatch.set(bKey, []);
        byBatch.get(bKey)!.push(lab);
      }
      byBatch.forEach((batchEntries, batchName) => {
        if (batchEntries.length > 1) {
          conflicts.push({
            id: `conf-batch-${key}-${className}-${batchName}`,
            severity: 'hard',
            category: 'Class Conflict',
            message: `${batchName} of ${className} double-booked on ${batchEntries[0].day} Period ${batchEntries[0].periodIndex}`,
            affectedEntries: batchEntries
          });
        }
      });

      // Batch A & Batch B must NOT attend the same practical subject simultaneously
      if (labs.length >= 2) {
        const subjs = labs.map(l => normalizeKey(l.subjectName));
        if (new Set(subjs).size < subjs.length) {
          conflicts.push({
            id: `conf-samesubj-${key}-${className}`,
            severity: 'hard',
            category: 'Lab Continuity',
            message: `Both batches of ${className} were assigned the same practical subject simultaneously on ${labs[0].day} Period ${labs[0].periodIndex}`,
            affectedEntries: labs
          });
        }
      }
    });
  });

  // Per-class daily & weekly checks
  const uniqueClasses = Array.from(new Set(schedule.map(e => e.className)));
  const expectedDays = settings.workingDays.length === 6 ? settings.workingDays : ALL_DAYS;
  const monTueDays = new Set([expectedDays[0], expectedDays[1]]);

  for (const className of uniqueClasses) {
    const classEntries = schedule.filter(e => e.className === className);

    for (const day of expectedDays) {
      const dayEntries = classEntries.filter(e => e.day === day);
      if (dayEntries.length === 0) {
        conflicts.push({
          id: `conf-missing-day-${className}-${day}`,
          severity: 'soft',
          category: 'Class Conflict',
          message: `${className} has no scheduled sessions on ${day}`,
          affectedEntries: []
        });
        continue;
      }

      // Monday & Tuesday: 3 distinct post-lunch theory lectures (no duplicate theory subjects)
      if (monTueDays.has(day)) {
        const dayLectures = dayEntries.filter(e => e.sessionType === 'lecture');
        const seenSubjects = new Map<string, ScheduleEntry[]>();
        for (const lec of dayLectures) {
          const sKey = normalizeKey(lec.subjectName);
          if (!seenSubjects.has(sKey)) seenSubjects.set(sKey, []);
          seenSubjects.get(sKey)!.push(lec);
        }
        seenSubjects.forEach(dupEntries => {
          if (dupEntries.length > 1) {
            conflicts.push({
              id: `conf-duptheory-${className}-${day}-${dupEntries[0].subjectName}`,
              severity: 'soft',
              category: 'Class Conflict',
              message: `${className} has duplicate theory subject "${dupEntries[0].subjectName}" on ${day}`,
              affectedEntries: dupEntries
            });
          }
        });
      }
    }
  }

  return conflicts;
}
