import { Room, Faculty, SubjectAllocation, ClassGroup } from '../types/timetable';

export const defaultRooms: Room[] = [
  {
    "id": "room-1",
    "roomNo": "A-114",
    "floor": "GROUND",
    "department": "CIVIL ENGINEERING",
    "type": "classroom"
  },
  {
    "id": "room-2",
    "roomNo": "A-115",
    "floor": "GROUND",
    "department": "CIVIL ENGINEERING",
    "type": "classroom"
  },
  {
    "id": "room-3",
    "roomNo": "A-212",
    "floor": "FIRST",
    "department": "MRE",
    "type": "classroom"
  },
  {
    "id": "room-4",
    "roomNo": "A-213",
    "floor": "FIRST",
    "department": "MRE",
    "type": "classroom"
  },
  {
    "id": "room-5",
    "roomNo": "A-216",
    "floor": "FIRST",
    "department": "MRE",
    "type": "classroom"
  },
  {
    "id": "room-6",
    "roomNo": "A-312",
    "floor": "SECOND",
    "department": "ETC",
    "type": "classroom"
  },
  {
    "id": "room-7",
    "roomNo": "A-316",
    "floor": "SECOND",
    "department": "ETC",
    "type": "classroom"
  },
  {
    "id": "room-8",
    "roomNo": "A-317",
    "floor": "SECOND",
    "department": "ECE",
    "type": "classroom"
  },
  {
    "id": "room-9",
    "roomNo": "A-318",
    "floor": "SECOND",
    "department": "ETC",
    "type": "classroom"
  },
  {
    "id": "room-10",
    "roomNo": "A-404",
    "floor": "THIRD",
    "department": "CSE",
    "type": "classroom"
  },
  {
    "id": "room-11",
    "roomNo": "A-417",
    "floor": "THIRD",
    "department": "CSE",
    "type": "classroom"
  },
  {
    "id": "room-12",
    "roomNo": "A-408",
    "floor": "THIRD",
    "department": "CSE",
    "type": "classroom"
  },
  {
    "id": "room-13",
    "roomNo": "A-407",
    "floor": "THIRD",
    "department": "CSE",
    "type": "classroom"
  },
  {
    "id": "room-14",
    "roomNo": "A-312",
    "floor": "SECOND",
    "department": "ECE",
    "type": "classroom"
  },
  {
    "id": "lab-1",
    "roomNo": "B105",
    "name": "Fluid Mechanics Lab (B105)",
    "floor": "BASMENT",
    "department": "CIVIL",
    "sharingDept": "MECH",
    "type": "lab"
  },
  {
    "id": "lab-2",
    "roomNo": "B106",
    "name": "Material Testing Lab (B106)",
    "floor": "BASMENT",
    "department": "CIVIL",
    "sharingDept": "MECH",
    "type": "lab"
  },
  {
    "id": "lab-3",
    "roomNo": "A103",
    "name": "Environmental Engineering Lab (A103)",
    "floor": "GROUND",
    "department": "CIVIL",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-4",
    "roomNo": "A104",
    "name": "Surveying Lab (A104)",
    "floor": "GROUND",
    "department": "CIVIL",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-5",
    "roomNo": "A105",
    "name": "Transportation Engineering Lab (A105)",
    "floor": "GROUND",
    "department": "CIVIL",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-6",
    "roomNo": "A116",
    "name": "Geotechnical Engineering Lab (A116)",
    "floor": "GROUND",
    "department": "CIVIL",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-7",
    "roomNo": "LAB-7",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-8",
    "roomNo": "LAB-8",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-9",
    "roomNo": "A406",
    "name": "Database Lab (A406)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "ECE,ETC,CIVIL,MECH",
    "type": "lab"
  },
  {
    "id": "lab-10",
    "roomNo": "A409",
    "name": "Programming Lab2 (A409)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-11",
    "roomNo": "A410",
    "name": "Computer Center (A410)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "ECE,ETC,CIVIL,MECH",
    "type": "lab"
  },
  {
    "id": "lab-12",
    "roomNo": "A413",
    "name": "Hardware & Networking Lab (A413)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-13",
    "roomNo": "A414",
    "name": "Programming Lab1 (A414)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-14",
    "roomNo": "A415",
    "name": "Open Source lab (A415)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-15",
    "roomNo": "A416",
    "name": "Project Lab (A416)",
    "floor": "THIRD",
    "department": "CSE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-16",
    "roomNo": "LAB-16",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-17",
    "roomNo": "A306",
    "name": "BEEE Lab (A306)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "ECE,ETC,First Year Dept",
    "type": "lab"
  },
  {
    "id": "lab-18",
    "roomNo": "A307",
    "name": "ECAD Lab (A307)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-19",
    "roomNo": "A308",
    "name": "Communication Lab (A308)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-20",
    "roomNo": "A309",
    "name": "Project Lab (A309)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-21",
    "roomNo": "A314",
    "name": "Microprocessor Lab (A314)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-22",
    "roomNo": "A315",
    "name": "Microwave Engineering Lab (A315)",
    "floor": "SECOND",
    "department": "ETC",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-23",
    "roomNo": "LAB-23",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-24",
    "roomNo": "B109",
    "name": "Heat Transfer (B109)",
    "floor": "GROUND",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-25",
    "roomNo": "B110",
    "name": "Metallurgy & Manufacturing Process (B110)",
    "floor": "GROUND",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-26",
    "roomNo": "B108-A",
    "name": "Refrigeration & Air Conditioning (B108-A)",
    "floor": "GROUND",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-27",
    "roomNo": "B107A",
    "name": "Internal Combustion Engine (B107A)",
    "floor": "GROUND",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-28",
    "roomNo": "A214",
    "name": "Theory of Machines (A214)",
    "floor": "FIRST",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-29",
    "roomNo": "A215",
    "name": "Metrology & Applied Thermodynamics (A215)",
    "floor": "FIRST",
    "department": "MRE",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-30",
    "roomNo": "LAB-30",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-31",
    "roomNo": "LAB-31",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-32",
    "roomNo": "LAB-32",
    "name": "",
    "floor": "",
    "department": "",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-33",
    "roomNo": "A304",
    "name": "Engg.Physics Lab (A304)",
    "floor": "SECOND",
    "department": "FY",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-34",
    "roomNo": "A203",
    "name": "Engg. Chemistry Lab (A203)",
    "floor": "FIRST",
    "department": "FY",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-35",
    "roomNo": "A117",
    "name": "Language Lab (A117)",
    "floor": "GROUND",
    "department": "FY",
    "sharingDept": "",
    "type": "lab"
  },
  {
    "id": "lab-36",
    "roomNo": "A105",
    "name": "Engineering Mechanics Lab (A105)",
    "floor": "GROUND",
    "department": "FY",
    "sharingDept": "",
    "type": "lab"
  }
];

export const defaultFaculty: Faculty[] = [
  {
    "id": "fac-1",
    "name": "Faculty 01",
    "department": "CE",
    "totalLoad": 14
  },
  {
    "id": "fac-2",
    "name": "Faculty 02",
    "department": "CE",
    "totalLoad": 16
  },
  {
    "id": "fac-3",
    "name": "Faculty 03",
    "department": "CE",
    "totalLoad": 16
  },
  {
    "id": "fac-4",
    "name": "Faculty 04",
    "department": "CE",
    "totalLoad": 16
  },
  {
    "id": "fac-5",
    "name": "Faculty 05",
    "department": "CE",
    "totalLoad": 15
  },
  {
    "id": "fac-6",
    "name": "Faculty 06",
    "department": "CE",
    "totalLoad": 19
  },
  {
    "id": "fac-7",
    "name": "Faculty 07",
    "department": "CE",
    "totalLoad": 19
  },
  {
    "id": "fac-8",
    "name": "Faculty 08",
    "department": "CE",
    "totalLoad": 8
  },
  {
    "id": "fac-9",
    "name": "Faculty 09",
    "department": "CE",
    "totalLoad": 27
  },
  {
    "id": "fac-10",
    "name": "X1",
    "department": "CE",
    "totalLoad": 18
  },
  {
    "id": "fac-11",
    "name": "X2",
    "department": "CE",
    "totalLoad": 18
  },
  {
    "id": "fac-12",
    "name": "Faculty 10",
    "department": "MRE",
    "totalLoad": 20
  },
  {
    "id": "fac-13",
    "name": "Faculty 11",
    "department": "MRE",
    "totalLoad": 21
  },
  {
    "id": "fac-14",
    "name": "Faculty 12",
    "department": "MRE",
    "totalLoad": 19
  },
  {
    "id": "fac-15",
    "name": "Faculty 13",
    "department": "MRE",
    "totalLoad": 17
  },
  {
    "id": "fac-16",
    "name": "Faculty 14",
    "department": "MRE",
    "totalLoad": 19
  },
  {
    "id": "fac-17",
    "name": "Faculty 15",
    "department": "MRE",
    "totalLoad": 17
  },
  {
    "id": "fac-18",
    "name": "Faculty 16",
    "department": "MRE",
    "totalLoad": 17
  },
  {
    "id": "fac-19",
    "name": "Faculty 17",
    "department": "MRE",
    "totalLoad": 14
  },
  {
    "id": "fac-20",
    "name": "XYZ",
    "department": "MRE",
    "totalLoad": 27
  },
  {
    "id": "fac-21",
    "name": "Faculty 18",
    "department": "CSE",
    "totalLoad": 4
  },
  {
    "id": "fac-22",
    "name": "Faculty 19",
    "department": "CSE",
    "totalLoad": 20
  },
  {
    "id": "fac-23",
    "name": "Faculty 20",
    "department": "CSE",
    "totalLoad": 9
  },
  {
    "id": "fac-24",
    "name": "Faculty 21",
    "department": "CSE",
    "totalLoad": 10
  },
  {
    "id": "fac-25",
    "name": "Faculty 22",
    "department": "CSE",
    "totalLoad": 13
  },
  {
    "id": "fac-26",
    "name": "Faculty 23",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-27",
    "name": "Faculty 24",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-28",
    "name": "Faculty 25",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-29",
    "name": "Faculty 26",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-30",
    "name": "Faculty 27",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-31",
    "name": "Faculty 28",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-32",
    "name": "Faculty 29",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-33",
    "name": "Faculty 30",
    "department": "CSE",
    "totalLoad": 0
  },
  {
    "id": "fac-34",
    "name": "Faculty 31",
    "department": "ECE",
    "totalLoad": 10
  },
  {
    "id": "fac-35",
    "name": "Faculty 31.",
    "department": "ECE",
    "totalLoad": 9
  },
  {
    "id": "fac-36",
    "name": "Faculty 33",
    "department": "ECE",
    "totalLoad": 11
  },
  {
    "id": "fac-37",
    "name": "Faculty 33.",
    "department": "ECE",
    "totalLoad": 9
  },
  {
    "id": "fac-38",
    "name": "Faculty 35",
    "department": "ECE",
    "totalLoad": 14
  },
  {
    "id": "fac-39",
    "name": "Faculty 36",
    "department": "ECE",
    "totalLoad": 19
  },
  {
    "id": "fac-40",
    "name": "Faculty 37",
    "department": "ECE",
    "totalLoad": 10
  },
  {
    "id": "fac-41",
    "name": "Faculty 38",
    "department": "ETC",
    "totalLoad": 12
  },
  {
    "id": "fac-42",
    "name": "Faculty 39",
    "department": "ETC",
    "totalLoad": 14
  },
  {
    "id": "fac-43",
    "name": "Faculty 40",
    "department": "ETC",
    "totalLoad": 15
  },
  {
    "id": "fac-44",
    "name": "Faculty 41",
    "department": "ETC",
    "totalLoad": 15
  },
  {
    "id": "fac-45",
    "name": "Faculty 42",
    "department": "ETC",
    "totalLoad": 15
  },
  {
    "id": "fac-46",
    "name": "Faculty 43",
    "department": "ETC",
    "totalLoad": 15
  },
  {
    "id": "fac-47",
    "name": "Faculty 44",
    "department": "ETC",
    "totalLoad": 16
  },
  {
    "id": "fac-48",
    "name": "Faculty 45",
    "department": "ETC",
    "totalLoad": 13
  },
  {
    "id": "fac-49",
    "name": "Faculty 46",
    "department": "ETC",
    "totalLoad": 16
  },
  {
    "id": "fac-50",
    "name": "Faculty 47",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-51",
    "name": "Faculty 48",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-52",
    "name": "Faculty 49",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-53",
    "name": "Faculty 50",
    "department": "FE",
    "totalLoad": 23
  },
  {
    "id": "fac-54",
    "name": "Faculty 51",
    "department": "FE",
    "totalLoad": 23
  },
  {
    "id": "fac-55",
    "name": "Faculty 52",
    "department": "FE",
    "totalLoad": 23
  },
  {
    "id": "fac-56",
    "name": "Faculty 53",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-57",
    "name": "Faculty 54",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-58",
    "name": "Faculty 55",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-59",
    "name": "Faculty 56",
    "department": "FE",
    "totalLoad": 19
  },
  {
    "id": "fac-60",
    "name": "Faculty 57",
    "department": "FE",
    "totalLoad": 19
  },
  {
    "id": "fac-61",
    "name": "Faculty 58",
    "department": "FE",
    "totalLoad": 17
  },
  {
    "id": "fac-62",
    "name": "X1 Faculty 1",
    "department": "FE",
    "totalLoad": 18
  },
  {
    "id": "fac-63",
    "name": "X2 Faculty 2",
    "department": "FE",
    "totalLoad": 19
  }
];

export const defaultClassGroups: ClassGroup[] = [
  {
    "id": "class-1",
    "name": "TE(Civil)",
    "department": "CE",
    "batches": [
      "MDM-III-CE-1",
      "MDM-III-CE-2",
      "TE-CIVIL-1",
      "TE-CIVIL-2"
    ]
  },
  {
    "id": "class-2",
    "name": "FE-C",
    "department": "CE",
    "batches": [
      "C1",
      "C2",
      "C3"
    ]
  },
  {
    "id": "class-3",
    "name": "SE(Civil)",
    "department": "CE",
    "batches": [
      "MDM-I-CE-1",
      "SE-CIVIL-1",
      "SE-CIVIL-2",
      "SE-CIVIL-3"
    ]
  },
  {
    "id": "class-4",
    "name": "FE",
    "department": "CE",
    "batches": [
      "A1",
      "A2",
      "A3",
      "B1",
      "B2",
      "B3",
      "C1",
      "D1",
      "D2",
      "D3",
      "E1",
      "E2",
      "E3",
      "F1",
      "F2",
      "F3"
    ]
  },
  {
    "id": "class-5",
    "name": "BE(Civil)",
    "department": "CE",
    "batches": [
      "BE-CIVIL-1"
    ]
  },
  {
    "id": "class-6",
    "name": "BE(all)",
    "department": "CE",
    "batches": []
  },
  {
    "id": "class-7",
    "name": "B.E. (Mech.)",
    "department": "MRE",
    "batches": [
      "B.E.",
      "B.E. MECH-1",
      "B.E. MECH-2",
      "B.E. MECH-3",
      "B.E. Mech-1"
    ]
  },
  {
    "id": "class-8",
    "name": "T.Y. (Mech.)",
    "department": "MRE",
    "batches": [
      "T.Y Mech-1",
      "T.Y. MECH-1",
      "T.Y. Mech-2",
      "T.Y.-1 (All branch)",
      "T.Y.-2 T.Y.-3",
      "TY Mech-1"
    ]
  },
  {
    "id": "class-9",
    "name": "F.Y.",
    "department": "MRE",
    "batches": [
      "F.Y. -2",
      "F.Y.-1",
      "F.Y.-2",
      "F.Y.-3"
    ]
  },
  {
    "id": "class-10",
    "name": "S.Y. ( Mech)",
    "department": "MRE",
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3",
      "SY Mech-1"
    ]
  },
  {
    "id": "class-11",
    "name": "S.Y.",
    "department": "MRE",
    "batches": [
      "S.Y.-1",
      "S.Y.-1 S.Y. 2",
      "S.Y.-2",
      "S.Y.-3"
    ]
  },
  {
    "id": "class-12",
    "name": "S.Y. Mech",
    "department": "MRE",
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "class-13",
    "name": "S.E. Mech",
    "department": "MRE",
    "batches": [
      "S.E. Mech-1",
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "class-14",
    "name": "S.Y.(A)",
    "department": "CSE",
    "batches": [
      "CSESYA1-PL2-409",
      "SA2-PL2-409",
      "SA3-PL2-409"
    ]
  },
  {
    "id": "class-15",
    "name": "TY(A)",
    "department": "CSE",
    "batches": [
      "CSETA1-OSL-415",
      "CSETYA1-OSL-415",
      "CSETYA1-PL2-409",
      "TA2-CC-410",
      "TA2-HNL-413",
      "TA2-PL2-409",
      "TA3-HNL-413",
      "TA3-PL2-409"
    ]
  },
  {
    "id": "class-16",
    "name": "B.Tech(B)",
    "department": "CSE",
    "batches": [
      "CSEBTECHB1-DBL 406",
      "CSEBTECHB2-406"
    ]
  },
  {
    "id": "class-17",
    "name": "S.Y.(A&B)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-18",
    "name": "B.Tech",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-19",
    "name": "SY(ECE)",
    "department": "CSE",
    "batches": [
      "ECESY1-OSL-415",
      "ECESY2-CC-410"
    ]
  },
  {
    "id": "class-20",
    "name": "TY",
    "department": "CSE",
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "class-21",
    "name": "TY(B)",
    "department": "CSE",
    "batches": [
      "CSETYB1-DBL-406",
      "TB2-DBL-406"
    ]
  },
  {
    "id": "class-22",
    "name": "TY(ECE)",
    "department": "CSE",
    "batches": [
      "ECETY3-HNL-413"
    ]
  },
  {
    "id": "class-23",
    "name": "B.Tech(A)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-24",
    "name": "SY(B)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-25",
    "name": "SY(Mech,Civil,ETC))",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-26",
    "name": "SY",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-27",
    "name": "T.Y.(A&B)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-28",
    "name": "S.Y.(B)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-29",
    "name": "SY(A)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-30",
    "name": "SY (B)",
    "department": "CSE",
    "batches": []
  },
  {
    "id": "class-31",
    "name": "SY ECE",
    "department": "ECE",
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "class-32",
    "name": "TY ECE",
    "department": "ECE",
    "batches": [
      "T1",
      "T2",
      "T2.T3",
      "T3"
    ]
  },
  {
    "id": "class-33",
    "name": "FY",
    "department": "ECE",
    "batches": [
      "F1",
      "F2",
      "F4"
    ]
  },
  {
    "id": "class-34",
    "name": "S.Y",
    "department": "ETC",
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "class-35",
    "name": "FY-A",
    "department": "ETC",
    "batches": [
      "FY-A1",
      "FY-A2",
      "FY-A3"
    ]
  },
  {
    "id": "class-36",
    "name": "Final Year",
    "department": "ETC",
    "batches": [
      "6.0",
      "B!",
      "B1",
      "B2",
      "B3"
    ]
  },
  {
    "id": "class-37",
    "name": "TY All",
    "department": "ETC",
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "class-38",
    "name": "S.Y ALL",
    "department": "ETC",
    "batches": [
      "T2"
    ]
  },
  {
    "id": "class-39",
    "name": "SY All",
    "department": "ETC",
    "batches": [
      "T!"
    ]
  },
  {
    "id": "class-40",
    "name": "FY( A )",
    "department": "ETC",
    "batches": [
      "FY-A1",
      "FY-A2",
      "FY-A3"
    ]
  },
  {
    "id": "class-41",
    "name": "SY(ALL)",
    "department": "ETC",
    "batches": [
      "T3"
    ]
  },
  {
    "id": "class-42",
    "name": "FE Degree",
    "department": "FE",
    "batches": []
  },
  {
    "id": "class-43",
    "name": "FY Diploma",
    "department": "FE",
    "batches": []
  },
  {
    "id": "class-44",
    "name": "FYDiploma",
    "department": "FE",
    "batches": []
  },
  {
    "id": "class-45",
    "name": "SY Degree",
    "department": "FE",
    "batches": []
  }
];

export const defaultAllocations: SubjectAllocation[] = [
  {
    "id": "alloc-CE-1",
    "facultyName": "Faculty 01",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "Design of Steel Structures",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-CE-2",
    "facultyName": "Faculty 01",
    "department": "CE",
    "className": "FE-C",
    "subjectName": "Engineering Mechanics- C",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "C1",
      "C2",
      "C3"
    ]
  },
  {
    "id": "alloc-CE-3",
    "facultyName": "Faculty 01",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Building and Infrastructure Drawing Lab",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Computer Center/Language Lab",
    "totalLoad": 2,
    "batches": [
      "SE-CIVIL-1",
      "SE-CIVIL-2"
    ]
  },
  {
    "id": "alloc-CE-4",
    "facultyName": "Faculty 02",
    "department": "CE",
    "className": "FE",
    "subjectName": "Engineering Mechanics- A",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "A1",
      "A2",
      "A3"
    ]
  },
  {
    "id": "alloc-CE-5",
    "facultyName": "Faculty 02",
    "department": "CE",
    "className": "BE(Civil)",
    "subjectName": "Design of Concrete Structures-II",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-CE-6",
    "facultyName": "Faculty 02",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Building and Infrastructure Drawing Lab",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Computer Center/Language Lab",
    "totalLoad": 2,
    "batches": [
      "SE-CIVIL-3"
    ]
  },
  {
    "id": "alloc-CE-7",
    "facultyName": "Faculty 02",
    "department": "CE",
    "className": "BE(all)",
    "subjectName": "MD Minor-V (Finance Management and Marketing)",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-CE-8",
    "facultyName": "Faculty 03",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Surveying and Geomatics",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Survey Lab",
    "totalLoad": 5,
    "batches": [
      "SE-CIVIL-1"
    ]
  },
  {
    "id": "alloc-CE-9",
    "facultyName": "Faculty 03",
    "department": "CE",
    "className": "BE(Civil)",
    "subjectName": "Estimating Costing and Valuation",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "Geotechnical Engineering Lab",
    "totalLoad": 4,
    "batches": [
      "BE-CIVIL-1"
    ]
  },
  {
    "id": "alloc-CE-10",
    "facultyName": "Faculty 03",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "Geotechnical Engineering",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Geotechnical Engineering Lab",
    "totalLoad": 7,
    "batches": [
      "TE-CIVIL-1",
      "TE-CIVIL-2"
    ]
  },
  {
    "id": "alloc-CE-11",
    "facultyName": "Faculty 04",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Fluid Mechanics and Machines",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Fluid Mechanics Lab",
    "totalLoad": 5,
    "batches": [
      "SE-CIVIL-1"
    ]
  },
  {
    "id": "alloc-CE-12",
    "facultyName": "Faculty 04",
    "department": "CE",
    "className": "BE(Civil)",
    "subjectName": "Programme Elective Course -IV(HSWPE)",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": []
  },
  {
    "id": "alloc-CE-13",
    "facultyName": "Faculty 04",
    "department": "CE",
    "className": "FE",
    "subjectName": "Basic Civil Engineering-C",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Survey Lab",
    "totalLoad": 5,
    "batches": [
      "C1"
    ]
  },
  {
    "id": "alloc-CE-14",
    "facultyName": "Faculty 04",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "MD Minor-III (Operation Research and Management)",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Enviromental Engineering Lab",
    "totalLoad": 2,
    "batches": [
      "MDM-III-CE-1"
    ]
  },
  {
    "id": "alloc-CE-15",
    "facultyName": "Faculty 05",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "Underground structures in Railway",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Transportation Engineering Lab",
    "totalLoad": 7,
    "batches": [
      "TE-CIVIL-1",
      "TE-CIVIL-2"
    ]
  },
  {
    "id": "alloc-CE-16",
    "facultyName": "Faculty 05",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "MD Minor-I",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "Classroom No.-A114",
    "totalLoad": 4,
    "batches": [
      "MDM-I-CE-1"
    ]
  },
  {
    "id": "alloc-CE-17",
    "facultyName": "Faculty 05",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "MD Minor-III (Operation Research and Management)",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": [
      "MDM-III-CE-2"
    ]
  },
  {
    "id": "alloc-CE-18",
    "facultyName": "Faculty 06",
    "department": "CE",
    "className": "FE",
    "subjectName": "Engineering Mechanics- B",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "B1",
      "B2",
      "B3"
    ]
  },
  {
    "id": "alloc-CE-19",
    "facultyName": "Faculty 06",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Structural Mechanics -I",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-CE-20",
    "facultyName": "Faculty 06",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "Transportation Engineering",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Transportation Engineering Lab",
    "totalLoad": 7,
    "batches": [
      "TE-CIVIL-1",
      "TE-CIVIL-2"
    ]
  },
  {
    "id": "alloc-CE-21",
    "facultyName": "Faculty 07",
    "department": "CE",
    "className": "FE",
    "subjectName": "Engineering Mechanics- D",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "D1",
      "D2",
      "D3"
    ]
  },
  {
    "id": "alloc-CE-22",
    "facultyName": "Faculty 07",
    "department": "CE",
    "className": "TE(Civil)",
    "subjectName": "Programme Electives Course -I (Water and Sanitation Infrastructure)",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Survey Lab",
    "totalLoad": 7,
    "batches": [
      "TE-CIVIL-1",
      "TE-CIVIL-2"
    ]
  },
  {
    "id": "alloc-CE-23",
    "facultyName": "Faculty 07",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Railway Track structure",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-CE-24",
    "facultyName": "Faculty 08",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Open Elective-I",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "CLASS ROOM 213",
    "totalLoad": 8,
    "batches": [
      "SE-CIVIL-1",
      "SE-CIVIL-2",
      "SE-CIVIL-3"
    ]
  },
  {
    "id": "alloc-CE-25",
    "facultyName": "Faculty 09",
    "department": "CE",
    "className": "BE(Civil)",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "CLASS ROOM 216",
    "totalLoad": 5,
    "batches": [
      "BE-CIVIL-1"
    ]
  },
  {
    "id": "alloc-CE-26",
    "facultyName": "X1",
    "department": "CE",
    "className": "FE",
    "subjectName": "Engineering Mechanics- E",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "E1",
      "E2",
      "E3"
    ]
  },
  {
    "id": "alloc-CE-27",
    "facultyName": "X1",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Surveying and Geomatics",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Survey Lab",
    "totalLoad": 4,
    "batches": [
      "SE-CIVIL-2",
      "SE-CIVIL-3"
    ]
  },
  {
    "id": "alloc-CE-28",
    "facultyName": "X1",
    "department": "CE",
    "className": "FE",
    "subjectName": "Basic Civil Engineering-A",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Survey Lab",
    "totalLoad": 5,
    "batches": [
      "A1"
    ]
  },
  {
    "id": "alloc-CE-29",
    "facultyName": "X2",
    "department": "CE",
    "className": "FE",
    "subjectName": "Engineering Mechanics- F",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engineering Mechanics Lab",
    "totalLoad": 9,
    "batches": [
      "F1",
      "F2",
      "F3"
    ]
  },
  {
    "id": "alloc-CE-30",
    "facultyName": "X2",
    "department": "CE",
    "className": "SE(Civil)",
    "subjectName": "Fluid Mechanics and Machines",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Fluid Mechanics Lab",
    "totalLoad": 4,
    "batches": [
      "SE-CIVIL-2",
      "SE-CIVIL-3"
    ]
  },
  {
    "id": "alloc-CE-31",
    "facultyName": "X2",
    "department": "CE",
    "className": "FE",
    "subjectName": "Basic Civil Engineering-B",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Survey Lab",
    "totalLoad": 5,
    "batches": [
      "B1"
    ]
  },
  {
    "id": "alloc-MRE-1",
    "facultyName": "Faculty 09",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Refrigeration & Air Conditioning",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-MRE-2",
    "facultyName": "Faculty 09",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Rerearch Methodology & IPR",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Classroom No. 216",
    "totalLoad": 9,
    "batches": [
      "B.E. MECH-1",
      "B.E. MECH-2",
      "B.E. MECH-3"
    ]
  },
  {
    "id": "alloc-MRE-3",
    "facultyName": "Faculty 09",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Interdisplinary Mini Project",
    "theoryLectures": 1,
    "practicalBatches": 1,
    "practicalLabName": "Workshop",
    "totalLoad": 3,
    "batches": [
      "T.Y. MECH-1"
    ]
  },
  {
    "id": "alloc-MRE-4",
    "facultyName": "Faculty 09",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Capstone Project",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Workshop",
    "totalLoad": 8,
    "batches": [
      "B.E. Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-5",
    "facultyName": "Faculty 10",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Multidisciplinary Minor-III",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Classroom No. 216",
    "totalLoad": 8,
    "batches": [
      "T.Y.-1 (All branch)",
      "T.Y.-2 T.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-6",
    "facultyName": "Faculty 10",
    "department": "MRE",
    "className": "F.Y.",
    "subjectName": "Basic Civil and Mechanical Engineering",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "BCME LAb",
    "totalLoad": 8,
    "batches": [
      "F.Y.-1",
      "F.Y.-2",
      "F.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-7",
    "facultyName": "Faculty 10",
    "department": "MRE",
    "className": "S.Y. ( Mech)",
    "subjectName": "Mini Project on Workshop practices",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Workshop",
    "totalLoad": 4,
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-8",
    "facultyName": "Faculty 11",
    "department": "MRE",
    "className": "S.Y. ( Mech)",
    "subjectName": "Thermodynamics ( TD)",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Thermodynamics Lab",
    "totalLoad": 8,
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "alloc-MRE-9",
    "facultyName": "Faculty 11",
    "department": "MRE",
    "className": "F.Y.",
    "subjectName": "Basic Civil and Mechanical Engineering",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "BCME LAb",
    "totalLoad": 8,
    "batches": [
      "F.Y.-1",
      "F.Y.-2",
      "F.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-10",
    "facultyName": "Faculty 11",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Hn-Mini Project",
    "theoryLectures": 1,
    "practicalBatches": 3,
    "practicalLabName": "Workshop",
    "totalLoad": 5,
    "batches": [
      "B.E. MECH-1",
      "B.E. MECH-2",
      "B.E."
    ]
  },
  {
    "id": "alloc-MRE-11",
    "facultyName": "Faculty 12",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Design of Machine Elements",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Classroom No. 213",
    "totalLoad": 4,
    "batches": [
      "TY Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-12",
    "facultyName": "Faculty 12",
    "department": "MRE",
    "className": "S.Y. ( Mech)",
    "subjectName": "Strength of Materials",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Classroom No. 212",
    "totalLoad": 4,
    "batches": [
      "SY Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-13",
    "facultyName": "Faculty 12",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "(PEC-IV) Railway Systems\n Management",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Classroom No 208",
    "totalLoad": 5,
    "batches": [
      "B.E. Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-14",
    "facultyName": "Faculty 12",
    "department": "MRE",
    "className": "F.Y.",
    "subjectName": "Workshop Practices",
    "theoryLectures": 0,
    "practicalBatches": 3,
    "practicalLabName": "Workshop",
    "totalLoad": 6,
    "batches": [
      "F.Y.-1",
      "F.Y.-2",
      "F.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-15",
    "facultyName": "Faculty 13",
    "department": "MRE",
    "className": "F.Y.",
    "subjectName": "Workshop Practices",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "workshop",
    "totalLoad": 4,
    "batches": [
      "F.Y.-1",
      "F.Y.-2"
    ]
  },
  {
    "id": "alloc-MRE-16",
    "facultyName": "Faculty 13",
    "department": "MRE",
    "className": "S.Y.",
    "subjectName": "MDM-I (I & RM)",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Classroom no 212",
    "totalLoad": 4,
    "batches": [
      "S.Y.-1 S.Y. 2"
    ]
  },
  {
    "id": "alloc-MRE-17",
    "facultyName": "Faculty 13",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Advanced Manufacturing Technology",
    "theoryLectures": 2,
    "practicalBatches": 2,
    "practicalLabName": "MP lab",
    "totalLoad": 6,
    "batches": [
      "T.Y Mech-1",
      "T.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-18",
    "facultyName": "Faculty 13",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Automation and Robotics",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "-",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-MRE-19",
    "facultyName": "Faculty 14",
    "department": "MRE",
    "className": "S.Y. Mech",
    "subjectName": "Elements of Railway Engineering Systems",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Lab no 206",
    "totalLoad": 8,
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "alloc-MRE-20",
    "facultyName": "Faculty 14",
    "department": "MRE",
    "className": "S.Y.",
    "subjectName": "(OE-I) Industrial and Quality Management",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Classroom no 212",
    "totalLoad": 8,
    "batches": [
      "S.Y.-1",
      "S.Y.-2",
      "S.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-21",
    "facultyName": "Faculty 14",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Metallurgy",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "-",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-MRE-22",
    "facultyName": "Faculty 15",
    "department": "MRE",
    "className": "S.Y.",
    "subjectName": "(OE-I) Industrial and Quality Management",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Classroom no 212",
    "totalLoad": 8,
    "batches": [
      "S.Y.-1",
      "S.Y.-2",
      "S.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-23",
    "facultyName": "Faculty 15",
    "department": "MRE",
    "className": "S.Y.",
    "subjectName": "MDM-I (I & RM)",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "-",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-MRE-24",
    "facultyName": "Faculty 15",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "(PEC-I) Metrology and Quality control",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "MQC Lab",
    "totalLoad": 7,
    "batches": [
      "T.Y Mech-1",
      "T.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-25",
    "facultyName": "Faculty 16",
    "department": "MRE",
    "className": "S.Y. Mech",
    "subjectName": "Hn- Introduction to Automobile\n Engg",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Classroom no 212",
    "totalLoad": 9,
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "alloc-MRE-26",
    "facultyName": "Faculty 16",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Metallurgy",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Meta Lab",
    "totalLoad": 4,
    "batches": [
      "T.Y Mech-1",
      "T.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-27",
    "facultyName": "Faculty 16",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "MDM-V (Marketing Management)",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "-",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-MRE-28",
    "facultyName": "Faculty 16",
    "department": "MRE",
    "className": "B.E. (Mech.)",
    "subjectName": "Refrigeration & Air Conditioning",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "RAC lab",
    "totalLoad": 2,
    "batches": [
      "B.E. Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-29",
    "facultyName": "Faculty 17",
    "department": "MRE",
    "className": "F.Y.",
    "subjectName": "Basic Civil and Mechanical Engineering",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "BCME LAb",
    "totalLoad": 8,
    "batches": [
      "F.Y.-1",
      "F.Y. -2",
      "F.Y.-3"
    ]
  },
  {
    "id": "alloc-MRE-30",
    "facultyName": "Faculty 17",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Honors-Battery Technology and Charging Infrastructure",
    "theoryLectures": 2,
    "practicalBatches": 2,
    "practicalLabName": "Classroom no 216",
    "totalLoad": 6,
    "batches": [
      "T.Y Mech-1",
      "T.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-31",
    "facultyName": "XYZ",
    "department": "MRE",
    "className": "S.E. Mech",
    "subjectName": "Product Development & Entrepreneurship",
    "theoryLectures": 1,
    "practicalBatches": 1,
    "practicalLabName": "Classroom no 212",
    "totalLoad": 2,
    "batches": [
      "S.E. Mech-1"
    ]
  },
  {
    "id": "alloc-MRE-32",
    "facultyName": "XYZ",
    "department": "MRE",
    "className": "T.Y. (Mech.)",
    "subjectName": "Creativity and Design Thinking",
    "theoryLectures": 1,
    "practicalBatches": 2,
    "practicalLabName": "Classroom no 216",
    "totalLoad": 5,
    "batches": [
      "T.Y Mech-1",
      "T.Y. Mech-2"
    ]
  },
  {
    "id": "alloc-MRE-33",
    "facultyName": "XYZ",
    "department": "MRE",
    "className": "S.E. Mech",
    "subjectName": "Universal Human Values",
    "theoryLectures": 1,
    "practicalBatches": 3,
    "practicalLabName": "Classroom no 216",
    "totalLoad": 7,
    "batches": [
      "S.Y. Mech-1",
      "S.Y. Mech-2",
      "S.Y. Mech-3"
    ]
  },
  {
    "id": "alloc-CSE-1",
    "facultyName": "Faculty 18",
    "department": "CSE",
    "className": "S.Y.(A)",
    "subjectName": "Discrete Mathematical Structure",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-2",
    "facultyName": "Faculty 18",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "Design and Analysis of Algorithm",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "3.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-3",
    "facultyName": "Faculty 18",
    "department": "CSE",
    "className": "B.Tech(B)",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Database Lab",
    "totalLoad": 4,
    "batches": [
      "CSEBTECHB1-DBL 406",
      "CSEBTECHB2-406"
    ]
  },
  {
    "id": "alloc-CSE-4",
    "facultyName": "Faculty 19",
    "department": "CSE",
    "className": "S.Y.(A)",
    "subjectName": "Data Structure",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "Programming Lab2",
    "totalLoad": 10,
    "batches": [
      "CSESYA1-PL2-409",
      "SA2-PL2-409",
      "SA3-PL2-409"
    ]
  },
  {
    "id": "alloc-CSE-5",
    "facultyName": "Faculty 19",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "DataBase Engineering",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "Programming Lab2",
    "totalLoad": 10,
    "batches": [
      "CSETYA1-PL2-409",
      "TA2-PL2-409",
      "TA3-PL2-409"
    ]
  },
  {
    "id": "alloc-CSE-6",
    "facultyName": "Faculty 20",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "Programme Elective Course - I",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Open Source lab,Computer Center",
    "totalLoad": 7,
    "batches": [
      "CSETYA1-OSL-415",
      "TA2-CC-410"
    ]
  },
  {
    "id": "alloc-CSE-7",
    "facultyName": "Faculty 20",
    "department": "CSE",
    "className": "S.Y.(A&B)",
    "subjectName": "Hon-AIML",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-8",
    "facultyName": "Faculty 20",
    "department": "CSE",
    "className": "B.Tech",
    "subjectName": "MDM-V",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-9",
    "facultyName": "Faculty 20",
    "department": "CSE",
    "className": "SY(ECE)",
    "subjectName": "MDM-I",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Open Source lab (A415)",
    "totalLoad": 2,
    "batches": [
      "ECESY1-OSL-415"
    ]
  },
  {
    "id": "alloc-CSE-10",
    "facultyName": "Faculty 20",
    "department": "CSE",
    "className": "TY",
    "subjectName": "Interdis Project",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-11",
    "facultyName": "Faculty 21",
    "department": "CSE",
    "className": "B.Tech(B)",
    "subjectName": "Programme Elective Course - IV",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-12",
    "facultyName": "Faculty 21",
    "department": "CSE",
    "className": "TY(B)",
    "subjectName": "DataBase Engineering",
    "theoryLectures": 4,
    "practicalBatches": 2,
    "practicalLabName": "Database Lab",
    "totalLoad": 8,
    "batches": [
      "CSETYB1-DBL-406",
      "TB2-DBL-406"
    ]
  },
  {
    "id": "alloc-CSE-13",
    "facultyName": "Faculty 21",
    "department": "CSE",
    "className": "TY(B)",
    "subjectName": "Interdis Project",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-14",
    "facultyName": "Faculty 21",
    "department": "CSE",
    "className": "SY(ECE)",
    "subjectName": "MDM-I",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Computer Center (A410)",
    "totalLoad": 2,
    "batches": [
      "ECESY2-CC-410"
    ]
  },
  {
    "id": "alloc-CSE-15",
    "facultyName": "Faculty 22",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "Operating System",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Open Source lab (A415)",
    "totalLoad": 9,
    "batches": [
      "CSETA1-OSL-415",
      "TA2-HNL-413",
      "TA3-HNL-413"
    ]
  },
  {
    "id": "alloc-CSE-16",
    "facultyName": "Faculty 22",
    "department": "CSE",
    "className": "TY(ECE)",
    "subjectName": "MDM-III",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "Hardware & Networking Lab (A413)",
    "totalLoad": 4,
    "batches": [
      "ECETY3-HNL-413"
    ]
  },
  {
    "id": "alloc-CSE-17",
    "facultyName": "Faculty 22",
    "department": "CSE",
    "className": "B.Tech(A)",
    "subjectName": "AIML",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "3.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-18",
    "facultyName": "Faculty 22",
    "department": "CSE",
    "className": "TY",
    "subjectName": "Interdis Project",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-19",
    "facultyName": "Faculty 23",
    "department": "CSE",
    "className": "SY(B)",
    "subjectName": "Python Programming",
    "theoryLectures": 1,
    "practicalBatches": 3,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-20",
    "facultyName": "Faculty 23",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "Design and Analysis of Algorithm",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-21",
    "facultyName": "Faculty 23",
    "department": "CSE",
    "className": "TY(A)",
    "subjectName": "Interdisciplinary Mini Project",
    "theoryLectures": 1,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-22",
    "facultyName": "Faculty 23",
    "department": "CSE",
    "className": "SY(Mech,Civil,ETC))",
    "subjectName": "MDM-I",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-23",
    "facultyName": "Faculty 23",
    "department": "CSE",
    "className": "TY",
    "subjectName": "MDM-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-24",
    "facultyName": "Faculty 24",
    "department": "CSE",
    "className": "B.Tech(A)",
    "subjectName": "Information And Cyber Security",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-25",
    "facultyName": "Faculty 24",
    "department": "CSE",
    "className": "S.Y.(A&B)",
    "subjectName": "Cryptography",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-26",
    "facultyName": "Faculty 24",
    "department": "CSE",
    "className": "TY(B)",
    "subjectName": "Interdisciplinary Mini Project",
    "theoryLectures": 1,
    "practicalBatches": 1,
    "practicalLabName": "3.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-27",
    "facultyName": "Faculty 24",
    "department": "CSE",
    "className": "SY",
    "subjectName": "MDM-I",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-28",
    "facultyName": "Faculty 24",
    "department": "CSE",
    "className": "TY",
    "subjectName": "MDM-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-29",
    "facultyName": "Faculty 25",
    "department": "CSE",
    "className": "S.Y.(A)",
    "subjectName": "Computer Graphics",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "10.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-30",
    "facultyName": "Faculty 25",
    "department": "CSE",
    "className": "TY(ECE)",
    "subjectName": "MDM-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-31",
    "facultyName": "Faculty 25",
    "department": "CSE",
    "className": "TY(B)",
    "subjectName": "Programme Elective Course - I",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "10.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-32",
    "facultyName": "Faculty 26",
    "department": "CSE",
    "className": "T.Y.(A&B)",
    "subjectName": "Hn Natural Language Processing",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "5.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-33",
    "facultyName": "Faculty 26",
    "department": "CSE",
    "className": "S.Y.(B)",
    "subjectName": "Computer Graphics",
    "theoryLectures": 4,
    "practicalBatches": 1,
    "practicalLabName": "6.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-34",
    "facultyName": "Faculty 26",
    "department": "CSE",
    "className": "TY(B)",
    "subjectName": "Operating System",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-35",
    "facultyName": "Faculty 27",
    "department": "CSE",
    "className": "B.Tech(B)",
    "subjectName": "Information And Cyber Security",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-36",
    "facultyName": "Faculty 27",
    "department": "CSE",
    "className": "SY(A)",
    "subjectName": "Python Programming",
    "theoryLectures": 1,
    "practicalBatches": 3,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-37",
    "facultyName": "Faculty 27",
    "department": "CSE",
    "className": "SY(ECE)",
    "subjectName": "MDM-I",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-38",
    "facultyName": "Faculty 27",
    "department": "CSE",
    "className": "T.Y.(A&B)",
    "subjectName": "Hn Natural Language Processing",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-39",
    "facultyName": "Faculty 28",
    "department": "CSE",
    "className": "B.Tech(A)",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "7.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-40",
    "facultyName": "Faculty 28",
    "department": "CSE",
    "className": "B.Tech(B)",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "3.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-42",
    "facultyName": "Faculty 29",
    "department": "CSE",
    "className": "SY (B)",
    "subjectName": "Data Structure",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "10.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-43",
    "facultyName": "Faculty 29",
    "department": "CSE",
    "className": "B.Tech(B)",
    "subjectName": "AIML",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-44",
    "facultyName": "Faculty 29",
    "department": "CSE",
    "className": "T.Y.(A&B)",
    "subjectName": "Hn. Cyber Forensic",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-45",
    "facultyName": "Faculty 29",
    "department": "CSE",
    "className": "SY",
    "subjectName": "MDM-I",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-46",
    "facultyName": "Faculty 30",
    "department": "CSE",
    "className": "S.Y.(B)",
    "subjectName": "Discrete Mathematical Structure",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-47",
    "facultyName": "Faculty 30",
    "department": "CSE",
    "className": "S.Y.(B)",
    "subjectName": "Computer Graphics",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-48",
    "facultyName": "Faculty 30",
    "department": "CSE",
    "className": "B.Tech(A)",
    "subjectName": "Programme Elective Course - IV",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "4.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-49",
    "facultyName": "Faculty 30",
    "department": "CSE",
    "className": "SY",
    "subjectName": "MDM-I",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-CSE-50",
    "facultyName": "Faculty 30",
    "department": "CSE",
    "className": "TY",
    "subjectName": "MDM-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "2.0",
    "totalLoad": 0,
    "batches": []
  },
  {
    "id": "alloc-ECE-1",
    "facultyName": "Faculty 31",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "Fundaments of Digital Techniques",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "MCA LAB -313",
    "totalLoad": 10,
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "alloc-ECE-2",
    "facultyName": "Faculty 31.",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "Embedded System",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "OSL LAB-415",
    "totalLoad": 9,
    "batches": [
      "T1",
      "T2.T3"
    ]
  },
  {
    "id": "alloc-ECE-3",
    "facultyName": "Faculty 33",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "Electronics Devices and Circuits",
    "theoryLectures": 5,
    "practicalBatches": 3,
    "practicalLabName": "ECAD and BEEE Lab - 306, 307",
    "totalLoad": 11,
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "alloc-ECE-4",
    "facultyName": "Faculty 33.",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "Cloud Computing for IoT Application",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Project Lab - 416",
    "totalLoad": 9,
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ECE-5",
    "facultyName": "Faculty 35",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "Data Structure and Algorithms",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": []
  },
  {
    "id": "alloc-ECE-6",
    "facultyName": "Faculty 35",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "Database Manegment system",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "PL 2-409, Proj. CSE-416, PL 1-414",
    "totalLoad": 10,
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ECE-7",
    "facultyName": "Faculty 36",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "IoT Architecture and Protocol",
    "theoryLectures": 5,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 5,
    "batches": []
  },
  {
    "id": "alloc-ECE-8",
    "facultyName": "Faculty 36",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "VLSI",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "PL 1-414, CC lab-410",
    "totalLoad": 9,
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ECE-9",
    "facultyName": "Faculty 36",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "IMP",
    "theoryLectures": 1,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 1,
    "batches": []
  },
  {
    "id": "alloc-ECE-10",
    "facultyName": "Faculty 36",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "ECE MDM-III",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "MCA LAB-313",
    "totalLoad": 4,
    "batches": [
      "T1"
    ]
  },
  {
    "id": "alloc-ECE-11",
    "facultyName": "Faculty 37",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "Python and Data Structure Programming",
    "theoryLectures": 0,
    "practicalBatches": 3,
    "practicalLabName": "CC Lab-410",
    "totalLoad": 6,
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "alloc-ECE-12",
    "facultyName": "Faculty 37",
    "department": "ECE",
    "className": "TY ECE",
    "subjectName": "Analog Communication",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": []
  },
  {
    "id": "alloc-ECE-13",
    "facultyName": "XYZ",
    "department": "ECE",
    "className": "SY ECE",
    "subjectName": "MDM -I",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "MCA LAB -313",
    "totalLoad": 4,
    "batches": [
      "S1"
    ]
  },
  {
    "id": "alloc-ECE-14",
    "facultyName": "XYZ",
    "department": "ECE",
    "className": "FY",
    "subjectName": "Basic Electrical and Electronics Engineering",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "BEEE Lab - 306",
    "totalLoad": 9,
    "batches": [
      "F1",
      "F2",
      "F4"
    ]
  },
  {
    "id": "alloc-ETC-1",
    "facultyName": "Faculty 38",
    "department": "ETC",
    "className": "S.Y",
    "subjectName": "Electronic Circuit Analysis  and Design",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "ECAD Lab,BEEE Lab",
    "totalLoad": 9,
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "alloc-ETC-2",
    "facultyName": "Faculty 38",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Electromagnetic Field Theory",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-ETC-3",
    "facultyName": "Faculty 39",
    "department": "ETC",
    "className": "S.Y",
    "subjectName": "Network Theory and Analysis",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-ETC-4",
    "facultyName": "Faculty 39",
    "department": "ETC",
    "className": "FY-A",
    "subjectName": "Basic Electrical and Electronics",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "BEEE Lab",
    "totalLoad": 9,
    "batches": [
      "FY-A1",
      "FY-A2",
      "FY-A3"
    ]
  },
  {
    "id": "alloc-ETC-5",
    "facultyName": "Faculty 39",
    "department": "ETC",
    "className": "S.Y",
    "subjectName": "Analog and Digital Communication",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Communication Lab",
    "totalLoad": 2,
    "batches": [
      "S3"
    ]
  },
  {
    "id": "alloc-ETC-6",
    "facultyName": "Faculty 40",
    "department": "ETC",
    "className": "S.Y",
    "subjectName": "Analog and Digital Communication",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Communication Lab",
    "totalLoad": 7,
    "batches": [
      "S2",
      "S1"
    ]
  },
  {
    "id": "alloc-ETC-7",
    "facultyName": "Faculty 40",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Data Communication",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Communication Lab",
    "totalLoad": 8,
    "batches": [
      "B1",
      "B2",
      "B3"
    ]
  },
  {
    "id": "alloc-ETC-8",
    "facultyName": "Faculty 41",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Microcontroller & Application",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Project Lab",
    "totalLoad": 9,
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-9",
    "facultyName": "Faculty 41",
    "department": "ETC",
    "className": "TY All",
    "subjectName": "MD Minor-III (IOT N/W & Security)",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "Project Lab",
    "totalLoad": 4,
    "batches": [
      "T1"
    ]
  },
  {
    "id": "alloc-ETC-10",
    "facultyName": "Faculty 41",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Project Lab",
    "totalLoad": 2,
    "batches": [
      "B!"
    ]
  },
  {
    "id": "alloc-ETC-11",
    "facultyName": "Faculty 42",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Program Elective Course-I( Digital Logic Design )",
    "theoryLectures": 3,
    "practicalBatches": 1,
    "practicalLabName": "Microwave Engineering Lab",
    "totalLoad": 5,
    "batches": [
      "T1"
    ]
  },
  {
    "id": "alloc-ETC-12",
    "facultyName": "Faculty 42",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Honors- Railway Engineering: A Beginner\u2019s Perspective",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": []
  },
  {
    "id": "alloc-ETC-13",
    "facultyName": "Faculty 42",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Honor Project",
    "theoryLectures": 0,
    "practicalBatches": 6,
    "practicalLabName": "ECAD Lab",
    "totalLoad": 6,
    "batches": [
      "6.0"
    ]
  },
  {
    "id": "alloc-ETC-14",
    "facultyName": "Faculty 43",
    "department": "ETC",
    "className": "TY All",
    "subjectName": "MD Minor-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Communication Lab",
    "totalLoad": 2,
    "batches": [
      "T2"
    ]
  },
  {
    "id": "alloc-ETC-15",
    "facultyName": "Faculty 43",
    "department": "ETC",
    "className": "S.Y ALL",
    "subjectName": "MD Minor-I",
    "theoryLectures": 2,
    "practicalBatches": 1,
    "practicalLabName": "Programming Lab1",
    "totalLoad": 4,
    "batches": [
      "T2"
    ]
  },
  {
    "id": "alloc-ETC-16",
    "facultyName": "Faculty 43",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Program Elective Course-I( Digital Logic Design )",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Microwave Engineering Lab",
    "totalLoad": 4,
    "batches": [
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-17",
    "facultyName": "Faculty 43",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Honors- Applications of IT and Control Engineering in Railway",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "classroom",
    "totalLoad": 5,
    "batches": [
      "T1",
      "T2",
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-18",
    "facultyName": "Faculty 44",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Prog Elecv-04(CMOS VLSI)",
    "theoryLectures": 4,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 4,
    "batches": []
  },
  {
    "id": "alloc-ETC-19",
    "facultyName": "Faculty 44",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Research Methodology and IPR",
    "theoryLectures": 0,
    "practicalBatches": 3,
    "practicalLabName": "Project Lab",
    "totalLoad": 4,
    "batches": [
      "B2",
      "B3"
    ]
  },
  {
    "id": "alloc-ETC-20",
    "facultyName": "Faculty 44",
    "department": "ETC",
    "className": "S.Y",
    "subjectName": "PCB Design Lab",
    "theoryLectures": 0,
    "practicalBatches": 3,
    "practicalLabName": "Project Lab",
    "totalLoad": 6,
    "batches": [
      "S1",
      "S2",
      "S3"
    ]
  },
  {
    "id": "alloc-ETC-21",
    "facultyName": "Faculty 44",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Digital Signal Processing",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Hardware & Networking Lab",
    "totalLoad": 2,
    "batches": [
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-22",
    "facultyName": "Faculty 45",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "MDM-V (IoT Cloud Platform)",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-ETC-23",
    "facultyName": "Faculty 45",
    "department": "ETC",
    "className": "TY",
    "subjectName": "Digital Signal Processing",
    "theoryLectures": 3,
    "practicalBatches": 2,
    "practicalLabName": "Hardware & Networking Lab",
    "totalLoad": 7,
    "batches": [
      "T1",
      "T2"
    ]
  },
  {
    "id": "alloc-ETC-24",
    "facultyName": "Faculty 45",
    "department": "ETC",
    "className": "SY",
    "subjectName": "PDE",
    "theoryLectures": 2,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-ETC-25",
    "facultyName": "Faculty 45",
    "department": "ETC",
    "className": "SY All",
    "subjectName": "MD Minor-I( Sensor Technology )",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Hardware & Networking Lab",
    "totalLoad": 2,
    "batches": [
      "T!"
    ]
  },
  {
    "id": "alloc-ETC-26",
    "facultyName": "Faculty 46",
    "department": "ETC",
    "className": "FY( A )",
    "subjectName": "Basic Electrical and Electronics",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "BEEE Lab",
    "totalLoad": 9,
    "batches": [
      "FY-A1",
      "FY-A2",
      "FY-A3"
    ]
  },
  {
    "id": "alloc-ETC-27",
    "facultyName": "Faculty 46",
    "department": "ETC",
    "className": "SY(ALL)",
    "subjectName": "MD Minor-I( Sensor Technology )",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Open Source lab",
    "totalLoad": 2,
    "batches": [
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-28",
    "facultyName": "Faculty 46",
    "department": "ETC",
    "className": "TY All",
    "subjectName": "MD Minor-III",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "ECAD Lab",
    "totalLoad": 2,
    "batches": [
      "T3"
    ]
  },
  {
    "id": "alloc-ETC-29",
    "facultyName": "Faculty 46",
    "department": "ETC",
    "className": "Final Year",
    "subjectName": "Microwave Engineering",
    "theoryLectures": 3,
    "practicalBatches": 0,
    "practicalLabName": "",
    "totalLoad": 3,
    "batches": []
  },
  {
    "id": "alloc-FE-1",
    "facultyName": "Faculty 47",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Chemistry A",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-2",
    "facultyName": "Faculty 47",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Chemistry Poly A div",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-3",
    "facultyName": "Faculty 48",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Chemistry B",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-4",
    "facultyName": "Faculty 48",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Chemistry Poly B div",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-5",
    "facultyName": "Faculty 49",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Chemistry C",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-6",
    "facultyName": "Faculty 49",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Chemistry Poly C div",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg. Chemistry Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-7",
    "facultyName": "Faculty 50",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Communication Skills-B+D+E",
    "theoryLectures": 3,
    "practicalBatches": 9,
    "practicalLabName": "Language Lab",
    "totalLoad": 21,
    "batches": []
  },
  {
    "id": "alloc-FE-8",
    "facultyName": "Faculty 50",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "English Poly C",
    "theoryLectures": 0,
    "practicalBatches": 2,
    "practicalLabName": "Language Lab",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-FE-9",
    "facultyName": "Faculty 51",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Communication Skills-A + C+F",
    "theoryLectures": 3,
    "practicalBatches": 9,
    "practicalLabName": "Language Lab",
    "totalLoad": 21,
    "batches": []
  },
  {
    "id": "alloc-FE-10",
    "facultyName": "Faculty 51",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "English Poly C",
    "theoryLectures": 0,
    "practicalBatches": 1,
    "practicalLabName": "Language Lab",
    "totalLoad": 2,
    "batches": []
  },
  {
    "id": "alloc-FE-11",
    "facultyName": "Faculty 52",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "English Poly A+B+C",
    "theoryLectures": 9,
    "practicalBatches": 6,
    "practicalLabName": "Language Lab",
    "totalLoad": 23,
    "batches": []
  },
  {
    "id": "alloc-FE-12",
    "facultyName": "Faculty 53",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engg. Physics A",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-13",
    "facultyName": "Faculty 53",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "Physics Poly A div",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-14",
    "facultyName": "Faculty 54",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engg. Physics B",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-15",
    "facultyName": "Faculty 54",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "Physics Poly B div",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-16",
    "facultyName": "Faculty 55",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engg. Physics C",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-17",
    "facultyName": "Faculty 55",
    "department": "FE",
    "className": "FYDiploma",
    "subjectName": "Physics Poly Cdiv",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Engg.Physics Lab",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-18",
    "facultyName": "Faculty 56",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Mathematics-I- B",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-19",
    "facultyName": "Faculty 56",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Mathematics Poly. A div",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 10,
    "batches": []
  },
  {
    "id": "alloc-FE-20",
    "facultyName": "Faculty 57",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Mathematics-I- A",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-21",
    "facultyName": "Faculty 57",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Mathematics Poly. B div",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 10,
    "batches": []
  },
  {
    "id": "alloc-FE-22",
    "facultyName": "Faculty 58",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Mathematics-I- C",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-23",
    "facultyName": "Faculty 58",
    "department": "FE",
    "className": "SY Degree",
    "subjectName": "Mathematics for software and Hardware (SY)",
    "theoryLectures": 2,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 8,
    "batches": []
  },
  {
    "id": "alloc-FE-24",
    "facultyName": "X1 Faculty 1",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Mathematics-I- D+E",
    "theoryLectures": 6,
    "practicalBatches": 6,
    "practicalLabName": "Class room",
    "totalLoad": 18,
    "batches": []
  },
  {
    "id": "alloc-FE-25",
    "facultyName": "X2 Faculty 2",
    "department": "FE",
    "className": "FE Degree",
    "subjectName": "Engineering Mathematics-I- F",
    "theoryLectures": 3,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 9,
    "batches": []
  },
  {
    "id": "alloc-FE-26",
    "facultyName": "X2 Faculty 2",
    "department": "FE",
    "className": "FY Diploma",
    "subjectName": "Mathematics Poly. Cdiv",
    "theoryLectures": 4,
    "practicalBatches": 3,
    "practicalLabName": "Class room",
    "totalLoad": 10,
    "batches": []
  }
];
