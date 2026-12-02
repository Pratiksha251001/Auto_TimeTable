import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ScheduleEntry, ConstraintSettings } from '../types/timetable';
import {
  BATCH_A,
  BATCH_B,
  SHORT_BREAK_AFTER_PERIOD,
  getShortBreakTimeRange,
  getStandardTimeSlots
} from './aiSolver';
import { getShortSubjectName } from './subjectShortener';

function buildBatchTableRows(
  entries: ScheduleEntry[],
  settings: ConstraintSettings,
  batchName: string
): string[][] {
  const timeSlots = getStandardTimeSlots(settings);
  const slotByPeriod = new Map<number, (typeof timeSlots)[number]>();
  for (const s of timeSlots) {
    if (!slotByPeriod.has(s.periodIndex)) {
      slotByPeriod.set(s.periodIndex, s);
    }
  }
  const lunchSlot = slotByPeriod.get(settings.lunchBreakPeriod);
  const shortBreak = getShortBreakTimeRange(settings);
  const showShortBreak = settings.lunchBreakPeriod >= 5;
  const days = settings.workingDays;

  const rows: string[][] = [
    [
      'Day',
      'Time Slot',
      'Subject Name',
      'Practical / Theory',
      'Batch',
      'Teacher Name',
      'Lab / Classroom'
    ]
  ];

  for (const day of days) {
    const dayEntries = entries
      .filter(
        e =>
          e.day === day &&
          (e.sessionType === 'lecture' || e.batchName === batchName)
      )
      .sort((a, b) => a.periodIndex - b.periodIndex);

    if (dayEntries.length === 0) continue;

    let insertedShortBreak = false;
    let insertedLunch = false;
    const hasBlock1 = dayEntries.some(e => e.periodIndex <= SHORT_BREAK_AFTER_PERIOD);
    const hasBlock2 = dayEntries.some(
      e => e.periodIndex > SHORT_BREAK_AFTER_PERIOD && e.periodIndex < settings.lunchBreakPeriod
    );
    const hasMorning = dayEntries.some(e => e.periodIndex < settings.lunchBreakPeriod);
    const hasAfternoon = dayEntries.some(e => e.periodIndex > settings.lunchBreakPeriod);

    let i = 0;
    while (i < dayEntries.length) {
      const curr = dayEntries[i];

      if (
        showShortBreak &&
        hasBlock1 &&
        hasBlock2 &&
        !insertedShortBreak &&
        curr.periodIndex > SHORT_BREAK_AFTER_PERIOD
      ) {
        rows.push([
          day,
          shortBreak.timeRange,
          'Short Break',
          'Break (15 min)',
          batchName,
          '-',
          '-'
        ]);
        insertedShortBreak = true;
      }

      if (
        hasMorning &&
        hasAfternoon &&
        !insertedLunch &&
        curr.periodIndex > settings.lunchBreakPeriod
      ) {
        rows.push([
          day,
          lunchSlot ? `${lunchSlot.startTime} - ${lunchSlot.endTime}` : '1:15 PM - 2:00 PM',
          'Lunch Break',
          'Break (45 min)',
          batchName,
          '-',
          '-'
        ]);
        insertedLunch = true;
      }

      const next = dayEntries[i + 1];
      const isTwoHourPractical =
        curr.sessionType === 'practical' &&
        next &&
        next.sessionType === 'practical' &&
        next.periodIndex === curr.periodIndex + 1 &&
        next.subjectName === curr.subjectName &&
        next.facultyName === curr.facultyName &&
        next.roomNo === curr.roomNo;

      if (isTwoHourPractical) {
        const startSlot = slotByPeriod.get(curr.periodIndex);
        const endSlot = slotByPeriod.get(next.periodIndex);
        const timeRange =
          startSlot && endSlot
            ? `${startSlot.startTime} - ${endSlot.endTime}`
            : curr.timeString;
        rows.push([
          day,
          timeRange,
          `${getShortSubjectName(curr.subjectName)} (${curr.subjectName})`,
          'Practical (2 hrs)',
          batchName,
          curr.facultyName,
          curr.roomNo
        ]);
        i += 2;
      } else {
        const slot = slotByPeriod.get(curr.periodIndex);
        const timeRange = slot ? `${slot.startTime} - ${slot.endTime}` : curr.timeString;
        rows.push([
          day,
          timeRange,
          `${getShortSubjectName(curr.subjectName)} (${curr.subjectName})`,
          curr.sessionType === 'practical' ? 'Practical (1 hr)' : 'Theory (1 hr)',
          batchName,
          curr.facultyName,
          curr.roomNo
        ]);
        i += 1;
      }
    }
  }

  return rows;
}

function makeUniqueSheetName(wb: XLSX.WorkBook, rawName: string): string {
  const cleaned = rawName.replace(/[\\/?*[\]:]/g, '').trim() || 'Sheet';
  let candidate = cleaned.slice(0, 31);
  let suffix = 2;
  while (wb.SheetNames.includes(candidate)) {
    const tag = `_${suffix++}`;
    candidate = `${cleaned.slice(0, 31 - tag.length)}${tag}`;
  }
  return candidate;
}

function buildPivotRows(
  entries: ScheduleEntry[],
  settings: ConstraintSettings
): string[][] {
  const timeSlots = getStandardTimeSlots(settings);
  const shortBreak = getShortBreakTimeRange(settings);
  const showShortBreak = settings.lunchBreakPeriod >= 5;
  const days = settings.workingDays;
  const sheetData: string[][] = [['Period / Time', ...days]];

  for (let p = 1; p <= settings.periodsPerDay; p++) {
    const isLunch = p === settings.lunchBreakPeriod;
    const slotObj = timeSlots.find(t => t.periodIndex === p);
    const timeSample = slotObj ? `${slotObj.startTime} - ${slotObj.endTime}` : `Period ${p}`;

    if (isLunch) {
      sheetData.push([`Lunch (${timeSample})`, ...days.map(() => 'LUNCH BREAK (45 min)')]);
      continue;
    }

    const row: string[] = [`P${p} (${timeSample})`];
    for (const day of days) {
      const slotEntries = entries.filter(s => s.day === day && s.periodIndex === p);
      if (slotEntries.length === 0) {
        row.push('---');
      } else {
        const cellStr = slotEntries
          .map(
            e =>
              `${getShortSubjectName(e.subjectName)} (${e.sessionType === 'practical' ? e.batchName : 'Theory'})\n${e.facultyName} [${e.roomNo}]`
          )
          .join(' | ');
        row.push(cellStr);
      }
    }
    sheetData.push(row);

    if (showShortBreak && p === SHORT_BREAK_AFTER_PERIOD) {
      sheetData.push([
        `Break (${shortBreak.timeRange})`,
        ...days.map(() => 'SHORT BREAK (15 min)')
      ]);
    }
  }

  return sheetData;
}

export function exportCurrentViewToExcel(
  visibleEntries: ScheduleEntry[],
  settings: ConstraintSettings,
  title: string = 'Timetable'
) {
  const wb = XLSX.utils.book_new();
  const hasBatchB1B2 = visibleEntries.some(
    e => e.batchName === BATCH_A || e.batchName === BATCH_B
  );

  // 1. Unified Class Weekly Grid showing B1 & B2 parallel labs side-by-side
  const rows = buildPivotRows(visibleEntries, settings);
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(
    wb,
    sheet,
    makeUniqueSheetName(wb, hasBatchB1B2 ? `${title} - Grid` : title)
  );

  // 2. Individual Batch B1 & B2 tables
  if (hasBatchB1B2) {
    const batch1Rows = buildBatchTableRows(visibleEntries, settings, BATCH_A);
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.aoa_to_sheet(batch1Rows),
      makeUniqueSheetName(wb, `${title} - B1`)
    );

    const batch2Rows = buildBatchTableRows(visibleEntries, settings, BATCH_B);
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.aoa_to_sheet(batch2Rows),
      makeUniqueSheetName(wb, `${title} - B2`)
    );
  }

  const safeFile = title.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Timetable';
  XLSX.writeFile(wb, `${safeFile}_Schedule.xlsx`);
}

export function exportToExcel(
  schedule: ScheduleEntry[],
  settings: ConstraintSettings,
  fileName: string = 'Full_Timetable_Schedule.xlsx'
) {
  const wb = XLSX.utils.book_new();

  // 1. Master Raw Sheet
  const rawData = schedule.map(e => ({
    Day: e.day,
    'Period Index': e.periodIndex,
    Time: e.timeString,
    Department: e.department,
    Class: e.className,
    Batch: e.batchName || 'All',
    Subject: e.subjectName,
    Faculty: e.facultyName,
    'Room / Lab': e.roomNo,
    Type: e.sessionType === 'practical' ? 'Practical' : 'Theory'
  }));

  const rawSheet = XLSX.utils.json_to_sheet(rawData);
  XLSX.utils.book_append_sheet(wb, rawSheet, 'Master Data');

  // 2. Class-wise Weekly Grid (B1 & B2 parallel), plus B1 and B2 sheets
  const uniqueClasses = Array.from(new Set(schedule.map(s => s.className))).sort();

  uniqueClasses.forEach(className => {
    const classSchedule = schedule.filter(s => s.className === className);
    const hasBatchB1B2 = classSchedule.some(
      e => e.batchName === BATCH_A || e.batchName === BATCH_B
    );

    const sheetData = buildPivotRows(classSchedule, settings);
    const classSheet = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(
      wb,
      classSheet,
      makeUniqueSheetName(wb, hasBatchB1B2 ? `${className} - Grid` : className)
    );

    if (hasBatchB1B2) {
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(buildBatchTableRows(classSchedule, settings, BATCH_A)),
        makeUniqueSheetName(wb, `${className} - B1`)
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(buildBatchTableRows(classSchedule, settings, BATCH_B)),
        makeUniqueSheetName(wb, `${className} - B2`)
      );
    }
  });

  XLSX.writeFile(wb, fileName);
}

export async function exportElementToPDF(elementId: string, title: string = 'Timetable Document') {
  const element = document.getElementById(elementId);
  if (!element) return;

  const isDark = document.documentElement.classList.contains('dark');

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: isDark ? '#030305' : '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const imgWidth = 280;
    const pageHeight = 190;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.setFontSize(14);
    pdf.text(title, 14, 14);
    pdf.addImage(imgData, 'PNG', 10, 20, imgWidth, Math.min(imgHeight, pageHeight));
    const safeFile = title.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Timetable';
    pdf.save(`${safeFile}.pdf`);
  } catch (err) {
    console.error('PDF Export Error:', err);
  }
}

export async function exportElementToPNG(elementId: string, title: string = 'Timetable') {
  const element = document.getElementById(elementId);
  if (!element) return;

  const isDark = document.documentElement.classList.contains('dark');

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: isDark ? '#030305' : '#ffffff'
    });

    const link = document.createElement('a');
    const safeFile = title.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Timetable';
    link.download = `${safeFile}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('PNG Export Error:', err);
  }
}
