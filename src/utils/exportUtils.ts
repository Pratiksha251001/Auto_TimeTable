import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ScheduleEntry, ConstraintSettings } from '../types/timetable';
import { getStandardTimeSlots } from './aiSolver';

export function exportToExcel(
  schedule: ScheduleEntry[],
  settings: ConstraintSettings,
  fileName: string = 'Timetable_Schedule.xlsx'
) {
  const wb = XLSX.utils.book_new();
  const timeSlots = getStandardTimeSlots(settings);
  const days = settings.workingDays;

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
    const sheetData: any[][] = [];

    // Header row
    const header = ['Period / Time', ...days];
    sheetData.push(header);

    for (let p = 1; p <= settings.periodsPerDay; p++) {
      const isLunch = p === settings.lunchBreakPeriod;
      const timeSample = timeSlots.find(t => t.periodIndex === p)?.timeString || `Period ${p}`;

      if (isLunch) {
        sheetData.push([`P${p} (${timeSample})`, ...days.map(() => 'LUNCH BREAK')]);
        continue;
      }

      const row: string[] = [`P${p} (${timeSample})`];
      for (const day of days) {
        const slotEntries = classSchedule.filter(s => s.day === day && s.periodIndex === p);
        if (slotEntries.length === 0) {
          row.push('---');
        } else {
          const cellStr = slotEntries
            .map(e => `${e.subjectName} (${e.sessionType === 'practical' ? e.batchName : 'All'})\n${e.facultyName} [${e.roomNo}]`)
            .join(' | ');
          row.push(cellStr);
        }
      }
      sheetData.push(row);
    }

    const classSheet = XLSX.utils.aoa_to_sheet(sheetData);
    const cleanSheetName = className.replace(/[\\/?*\[\]]/g, '').slice(0, 30);
    XLSX.utils.book_append_sheet(wb, classSheet, cleanSheetName || 'Class');
  });

  XLSX.writeFile(wb, fileName);
}

export async function exportElementToPDF(elementId: string, title: string = 'Timetable Document') {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#0f172a' // match dark sleek backdrop or white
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

    pdf.setFontSize(16);
    pdf.text(title, 14, 15);
    pdf.addImage(imgData, 'PNG', 10, 22, imgWidth, Math.min(imgHeight, pageHeight));
    pdf.save(`${title.replace(/\s+/g, '_')}.pdf`);
  } catch (err) {
    console.error('PDF Export Error:', err);
  }
}
