import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ScheduleEntry, ConstraintSettings } from '../types/timetable';
import { getStandardTimeSlots } from './aiSolver';

function buildPivotRows(
  entries: ScheduleEntry[],
  settings: ConstraintSettings
): string[][] {
  const timeSlots = getStandardTimeSlots(settings);
  const days = settings.workingDays;
  const sheetData: string[][] = [['Period / Time', ...days]];

  for (let p = 1; p <= settings.periodsPerDay; p++) {
    const isLunch = p === settings.lunchBreakPeriod;
    const timeSample = timeSlots.find(t => t.periodIndex === p)?.timeString || `Period ${p}`;

    if (isLunch) {
      sheetData.push([`P${p} (${timeSample})`, ...days.map(() => 'LUNCH BREAK')]);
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
              `${e.subjectName} (${e.sessionType === 'practical' ? e.batchName : 'Lecture'})\n${e.facultyName} [${e.roomNo}]`
          )
          .join(' | ');
        row.push(cellStr);
      }
    }
    sheetData.push(row);
  }

  return sheetData;
}

export function exportCurrentViewToExcel(
  visibleEntries: ScheduleEntry[],
  settings: ConstraintSettings,
  title: string = 'Timetable'
) {
  const wb = XLSX.utils.book_new();
  const rows = buildPivotRows(visibleEntries, settings);
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const cleanSheetName = title.replace(/[\\/?*[\]]/g, '').slice(0, 30) || 'Schedule';
  XLSX.utils.book_append_sheet(wb, sheet, cleanSheetName);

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
    Type: e.sessionType.toUpperCase()
  }));

  const rawSheet = XLSX.utils.json_to_sheet(rawData);
  XLSX.utils.book_append_sheet(wb, rawSheet, 'Master Data');

  // 2. Class-wise Pivot Sheets
  const uniqueClasses = Array.from(new Set(schedule.map(s => s.className))).sort();

  uniqueClasses.forEach(className => {
    const classSchedule = schedule.filter(s => s.className === className);
    const sheetData = buildPivotRows(classSchedule, settings);
    const classSheet = XLSX.utils.aoa_to_sheet(sheetData);
    const cleanSheetName = className.replace(/[\\/?*[\]]/g, '').slice(0, 30);
    XLSX.utils.book_append_sheet(wb, classSheet, cleanSheetName || 'Class');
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
