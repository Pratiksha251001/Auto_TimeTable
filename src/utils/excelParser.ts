import * as XLSX from 'xlsx';
import { Room, Faculty, SubjectAllocation, ClassGroup } from '../types/timetable';

export interface ParsedDataset {
  rooms: Room[];
  faculty: Faculty[];
  classGroups: ClassGroup[];
  allocations: SubjectAllocation[];
}

export interface ParsedDepartment {
  department: string;
  faculty: Faculty[];
  classGroups: ClassGroup[];
  allocations: SubjectAllocation[];
}

export interface ParsedWorkbook {
  rooms: Room[];
  departments: ParsedDepartment[];
}

type SheetRow = unknown[];

const DEPARTMENT_ALIASES: Record<string, string[]> = {
  CE: ['CE', 'CIVIL', 'CIVIL ENGINEERING'],
  MRE: ['MRE', 'MECH', 'MECHANICAL', 'MECHANICAL ENGINEERING'],
  CSE: ['CSE', 'COMPUTER SCIENCE', 'COMPUTER SCIENCE AND ENGINEERING'],
  ECE: ['ECE', 'ELECTRONICS AND COMMUNICATIONS'],
  ETC: ['ETC', 'ELECTRONICS AND TELECOMMUNICATION'],
  FE: ['FE', 'FY', 'FIRST YEAR', 'FIRST YEAR DEPT', 'FIRST YEAR DEPARTMENT']
};

function normalizeText(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();
}

function normalizeDepartment(value: string): string {
  return normalizeText(value);
}

function findColumn(headers: SheetRow, aliases: string[]): number {
  const normalizedAliases = aliases.map(normalizeText);
  return headers.findIndex(header => normalizedAliases.includes(normalizeText(header)));
}

function readCell(row: SheetRow, column: number): unknown {
  return column >= 0 ? row[column] : undefined;
}

function readText(value: unknown): string {
  if (value === undefined || value === null) return '';
  const text = String(value).trim();
  return ['-', 'NA', 'N/A', 'NONE', 'NULL'].includes(text.toUpperCase()) ? '' : text;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  const text = readText(value);
  if (!text) return undefined;
  const number = Number.parseFloat(text);
  return Number.isFinite(number) ? number : undefined;
}

function findWorkloadColumns(headers: SheetRow) {
  const faculty = findColumn(headers, ['NAME OF FACULTY', 'FACULTY NAME', 'FACULTY']);
  const className = findColumn(headers, ['CLASS', 'CLASS NAME']);
  const subject = findColumn(headers, ['SUBJECT', 'SUBJECT NAME']);
  const theory = findColumn(headers, ['NO. OF THEORY LECTURE', 'NO OF THEORY LECTURE', 'THEORY LECTURES']);
  const practical = findColumn(headers, ['PRACTICAL BATCHES', 'NO. OF PRACTICAL BATCHES']);
  const lab = findColumn(headers, [
    'PRACTICAL CONDUCTION LAB NAME',
    'PRACTICAL CONDUCTIO LAB NAME',
    'PRACTICAL CONDUCTION LAB',
    'LAB NAME'
  ]);
  const totalLoad = findColumn(headers, ['TOTAL LOAD']);
  const batchList = findColumn(headers, ['BATCHES', 'BATCH LIST']);
  const extraBatchColumn = headers.findIndex((header, index) =>
    index > totalLoad && normalizeText(header).startsWith('UNNAMED')
  );

  if (faculty < 0 || className < 0 || subject < 0 || theory < 0 || practical < 0) {
    return null;
  }

  return {
    faculty,
    className,
    subject,
    theory,
    practical,
    lab,
    totalLoad,
    batchList: batchList >= 0 ? batchList : extraBatchColumn
  };
}

function parseRoomSheet(
  sheetName: string,
  rows: SheetRow[],
  rooms: Room[]
): void {
  const headers = rows[0] ?? [];
  const isClassroomSheet = normalizeText(sheetName).includes('CLASS ROOM');
  const roomColumn = isClassroomSheet
    ? findColumn(headers, ['CLASS ROOM NO', 'CLASSROOM NO', 'ROOM NO'])
    : findColumn(headers, ['LAB ROOM NUMBER', 'LAB ROOM NUMNER', 'ROOM NUMBER', 'ROOM NO']);
  const nameColumn = isClassroomSheet
    ? -1
    : findColumn(headers, ['NAME OF LAB', 'LAB NAME']);
  const floorColumn = findColumn(headers, ['FLOOR']);
  const departmentColumn = findColumn(headers, ['DEPARTMENT']);
  const sharingColumn = findColumn(headers, ['SHARING DEPARTMENT', 'SHARING DEPT']);

  if (roomColumn < 0 || departmentColumn < 0 || (!isClassroomSheet && nameColumn < 0)) return;

  rows.slice(1).forEach((row) => {
    const roomNo = readText(readCell(row, roomColumn)).replace(/[()]/g, '').trim();
    const name = isClassroomSheet ? '' : readText(readCell(row, nameColumn));
    if (!roomNo || (!isClassroomSheet && !name)) return;

    const room: Room = {
      id: `upload-${isClassroomSheet ? 'room' : 'lab'}-${rooms.length + 1}`,
      roomNo,
      floor: readText(readCell(row, floorColumn)) || 'GROUND',
      department: readText(readCell(row, departmentColumn)) || 'GENERAL',
      type: isClassroomSheet ? 'classroom' : 'lab'
    };

    if (name) room.name = name;
    if (!isClassroomSheet) {
      room.sharingDept = readText(readCell(row, sharingColumn));
    }

    rooms.push(room);
  });
}

function parseDepartmentSheet(sheetName: string, rows: SheetRow[]): ParsedDepartment | null {
  const headers = rows[0] ?? [];
  const columns = findWorkloadColumns(headers);
  if (!columns) return null;

  const department = sheetName.trim().toUpperCase();
  const facultyMap = new Map<string, Faculty>();
  const classMap = new Map<string, ClassGroup>();
  const allocations: SubjectAllocation[] = [];
  let previousFaculty = '';

  rows.slice(1).forEach((row, index) => {
    const rowFaculty = readText(readCell(row, columns.faculty));
    if (rowFaculty) previousFaculty = rowFaculty;

    const facultyName = rowFaculty || previousFaculty;
    const className = readText(readCell(row, columns.className));
    const subjectName = readText(readCell(row, columns.subject));
    if (!facultyName || !className || !subjectName) return;

    const theory = Math.round(readNumber(readCell(row, columns.theory)) ?? 0);
    const practical = Math.round(readNumber(readCell(row, columns.practical)) ?? 0);
    const totalLoad = Math.round(
      readNumber(readCell(row, columns.totalLoad)) ?? (theory + practical * 2)
    );
    const rawBatches = readText(readCell(row, columns.batchList));
    const batches = rawBatches
      .split(/,|\n/)
      .map(batch => batch.trim())
      .filter(batch => batch && !['0', '0.0', 'NA', 'N/A', 'NONE'].includes(batch.toUpperCase()));

    allocations.push({
      id: `upload-alloc-${department}-${index + 1}`,
      facultyName,
      department,
      className,
      subjectName,
      theoryLectures: theory,
      practicalBatches: practical,
      practicalLabName: readText(readCell(row, columns.lab)),
      totalLoad,
      batches
    });

    const faculty = facultyMap.get(facultyName);
    if (faculty) {
      faculty.totalLoad += totalLoad;
    } else {
      facultyMap.set(facultyName, {
        id: `upload-fac-${department}-${facultyMap.size + 1}`,
        name: facultyName,
        department,
        totalLoad
      });
    }

    const classGroup = classMap.get(className);
    if (classGroup) {
      classGroup.batches = Array.from(new Set([...classGroup.batches, ...batches]));
    } else {
      classMap.set(className, {
        id: `upload-class-${department}-${classMap.size + 1}`,
        name: className,
        department,
        batches
      });
    }
  });

  return allocations.length > 0
    ? {
        department,
        faculty: Array.from(facultyMap.values()),
        classGroups: Array.from(classMap.values()),
        allocations
      }
    : null;
}

function departmentMatches(value: string, department: string): boolean {
  const normalizedValue = normalizeDepartment(value);
  const normalizedDepartment = normalizeDepartment(department);
  const aliases = (DEPARTMENT_ALIASES[normalizedDepartment] ?? [normalizedDepartment])
    .map(normalizeDepartment);
  return aliases.includes(normalizedValue);
}

export function selectDepartmentDataset(
  workbook: ParsedWorkbook,
  department: string
): ParsedDataset {
  const selected = workbook.departments.find(item => item.department === department);
  if (!selected) {
    throw new Error(`No timetable data found for ${department}.`);
  }

  const rooms = workbook.rooms.filter(room => {
    if (room.type === 'classroom') {
      return room.department === 'GENERAL' || departmentMatches(room.department, department);
    }

    const sharedDepartments = (room.sharingDept ?? '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);
    return room.department === 'GENERAL' ||
      departmentMatches(room.department, department) ||
      sharedDepartments.some(item => departmentMatches(item, department));
  });

  return {
    rooms,
    faculty: selected.faculty,
    classGroups: selected.classGroups,
    allocations: selected.allocations
  };
}

export function parseExcelFile(file: File): Promise<ParsedWorkbook> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const result = event.target?.result;
        if (!(result instanceof ArrayBuffer)) {
          throw new Error('The selected file could not be read.');
        }

        const workbook = XLSX.read(new Uint8Array(result), { type: 'array' });
        const rooms: Room[] = [];
        const departments: ParsedDepartment[] = [];

        workbook.SheetNames.forEach((sheetName) => {
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json<SheetRow>(sheet, { header: 1, defval: '' });
          if (rows.length === 0) return;

          const normalizedSheetName = normalizeText(sheetName);
          if (normalizedSheetName.includes('CLASS ROOM') || normalizedSheetName === 'ROOM DETAILS') {
            parseRoomSheet(sheetName, rows, rooms);
            return;
          }
          if (normalizedSheetName.includes('LAB')) {
            parseRoomSheet(sheetName, rows, rooms);
            return;
          }

          const departmentData = parseDepartmentSheet(sheetName, rows);
          if (departmentData) departments.push(departmentData);
        });

        resolve({ rooms, departments });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
