import * as XLSX from 'xlsx';
import { Room, Faculty, SubjectAllocation, ClassGroup } from '../types/timetable';

export interface ParsedDataset {
  rooms: Room[];
  faculty: Faculty[];
  classGroups: ClassGroup[];
  allocations: SubjectAllocation[];
}

export function parseExcelFile(file: File): Promise<ParsedDataset> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const parsedRooms: Room[] = [];
        const parsedFacultyMap = new Map<string, Faculty>();
        const parsedClassMap = new Map<string, ClassGroup>();
        const parsedAllocations: SubjectAllocation[] = [];

        workbook.SheetNames.forEach((sheetName) => {
          const sheet = workbook.Sheets[sheetName];
          const jsonRows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
          if (!jsonRows || jsonRows.length === 0) return;

          const cleanSheetName = sheetName.trim().toUpperCase();

          if (cleanSheetName.includes('CLASS ROOM')) {
            // Classroom details
            jsonRows.slice(1).forEach((row, i) => {
              if (row && row.length >= 2 && row[1]) {
                const roomNo = String(row[1]).trim();
                if (roomNo && roomNo !== 'SR.NO.') {
                  parsedRooms.push({
                    id: `upload-room-${i}`,
                    roomNo: roomNo,
                    floor: row[3] ? String(row[3]).trim() : 'GROUND',
                    department: row[4] ? String(row[4]).trim() : 'GENERAL',
                    type: 'classroom'
                  });
                }
              }
            });
          } else if (cleanSheetName.includes('LAB')) {
            // Lab details
            jsonRows.slice(1).forEach((row, i) => {
              if (row && row.length >= 2 && row[1]) {
                const labName = String(row[1]).trim();
                const roomNo = row[2] ? String(row[2]).trim().replace(/\(|\)/g, '') : `LAB-${i}`;
                if (labName && labName !== 'NAME OF LAB') {
                  parsedRooms.push({
                    id: `upload-lab-${i}`,
                    roomNo: roomNo || `LAB-${i}`,
                    name: labName,
                    floor: row[3] ? String(row[3]).trim() : 'GROUND',
                    department: row[4] ? String(row[4]).trim() : 'GENERAL',
                    sharingDept: row[5] ? String(row[5]).trim() : '',
                    type: 'lab'
                  });
                }
              }
            });
          } else {
            // Department workloads (CE, MRE, CSE, ECE, ETC, FE, etc.)
            jsonRows.slice(1).forEach((row, i) => {
              if (row && row.length >= 4 && row[1] && String(row[1]).trim() !== 'NAME OF FACULTY') {
                const facName = String(row[1]).trim();
                const className = row[2] ? String(row[2]).trim() : '';
                const subjectName = row[3] ? String(row[3]).trim() : '';

                if (!facName || !className || !subjectName) return;

                const th = row[4] ? parseFloat(String(row[4])) || 0 : 0;
                const pr = row[5] ? parseFloat(String(row[5])) || 0 : 0;
                const labName = row[6] ? String(row[6]).trim() : '';
                const totalLoad = row[7] ? parseFloat(String(row[7])) || (th + pr * 2) : (th + pr * 2);
                const batchStr = row[8] ? String(row[8]).trim() : '';

                const batches = batchStr
                  .split(/,|\n/)
                  .map(b => b.trim())
                  .filter(b => b && b !== '0' && b !== 'NA');

                parsedAllocations.push({
                  id: `upload-alloc-${sheetName}-${i}`,
                  facultyName: facName,
                  department: cleanSheetName,
                  className: className,
                  subjectName: subjectName,
                  theoryLectures: Math.round(th),
                  practicalBatches: Math.round(pr),
                  practicalLabName: labName,
                  totalLoad: Math.round(totalLoad),
                  batches: batches
                });

                // Faculty aggregation
                if (!parsedFacultyMap.has(facName)) {
                  parsedFacultyMap.set(facName, {
                    id: `upload-fac-${parsedFacultyMap.size + 1}`,
                    name: facName,
                    department: cleanSheetName,
                    totalLoad: 0
                  });
                }
                parsedFacultyMap.get(facName)!.totalLoad += Math.round(totalLoad);

                // Class group aggregation
                if (!parsedClassMap.has(className)) {
                  parsedClassMap.set(className, {
                    id: `upload-class-${parsedClassMap.size + 1}`,
                    name: className,
                    department: cleanSheetName,
                    batches: []
                  });
                }
                const currentBatches = new Set(parsedClassMap.get(className)!.batches);
                batches.forEach(b => currentBatches.add(b));
                parsedClassMap.get(className)!.batches = Array.from(currentBatches);
              }
            });
          }
        });

        resolve({
          rooms: parsedRooms,
          faculty: Array.from(parsedFacultyMap.values()),
          classGroups: Array.from(parsedClassMap.values()),
          allocations: parsedAllocations
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
