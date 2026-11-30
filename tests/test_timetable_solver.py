import unittest

from timetable_solver import CUSTOM_PERIODS, solve_timetable


class TimetableSolverTests(unittest.TestCase):
    def setUp(self):
        self.rooms = [
            {"id": "cr-1", "roomNo": "A-404", "floor": "THIRD", "type": "classroom"},
            {"id": "lab-1", "roomNo": "A-409", "name": "Programming Lab2 (A409)", "floor": "THIRD", "type": "lab"}
        ]

    def test_six_period_day_and_breaks_match_confirmed_times(self):
        teaching = [period for period in CUSTOM_PERIODS if period["type"] == "lecture"]
        breaks = [period for period in CUSTOM_PERIODS if period["type"] != "lecture"]

        self.assertEqual(len(teaching), 6)
        self.assertEqual(teaching[0]["time"], "09:15 AM - 10:15 AM")
        self.assertEqual(teaching[1]["time"], "10:15 AM - 11:15 AM")
        self.assertEqual(teaching[-1]["time"], "03:15 PM - 04:15 PM")
        self.assertEqual(
            [(period["type"], period["afterPeriod"]) for period in breaks],
            [("short_break", 2), ("lunch_break", 4)]
        )

    def test_practical_uses_named_lab_and_two_consecutive_periods(self):
        result = solve_timetable([{
            "id": "lab-allocation",
            "academicYear": "Second Year",
            "department": "CSE",
            "className": "SY(A)",
            "subjectName": "Data Structures Lab",
            "facultyName": "Teacher One",
            "theoryLectures": 0,
            "practicalBatches": 1,
            "batches": ["A1"],
            "practicalLabName": "Programming Lab2",
            "totalLoad": 2
        }], self.rooms)

        self.assertTrue(result["isComplete"])
        self.assertEqual(len(result["schedule"]), 2)
        self.assertEqual({entry["roomNo"] for entry in result["schedule"]}, {"A-409"})
        self.assertEqual({entry["batchName"] for entry in result["schedule"]}, {"A1"})
        self.assertIn(
            sorted(entry["periodIndex"] for entry in result["schedule"]),
            ([1, 2], [3, 4], [5, 6])
        )

    def test_missing_batch_names_do_not_generate_placeholder_sessions(self):
        result = solve_timetable([{
            "id": "missing-batches",
            "academicYear": "First Year",
            "department": "FE",
            "className": "FE Degree A",
            "subjectName": "Physics Lab",
            "facultyName": "Teacher Two",
            "theoryLectures": 0,
            "practicalBatches": 3,
            "batches": [],
            "practicalLabName": "Engineering Physics Lab",
            "totalLoad": 6
        }], self.rooms)

        self.assertEqual(result["schedule"], [])
        self.assertFalse(result["isComplete"])
        self.assertIn("Missing Practical Sessions", {issue["category"] for issue in result["conflicts"]})

    def test_missing_classroom_reports_unplaced_lecture_without_virtual_room(self):
        result = solve_timetable([{
            "id": "lecture-allocation",
            "academicYear": "Fourth Year",
            "department": "CSE",
            "className": "B.Tech(A)",
            "subjectName": "Artificial Intelligence",
            "facultyName": "Teacher Three",
            "theoryLectures": 1,
            "practicalBatches": 0,
            "batches": [],
            "practicalLabName": "",
            "totalLoad": 1
        }], [])

        self.assertEqual(result["schedule"], [])
        self.assertFalse(result["isComplete"])
        self.assertIn("Unscheduled Teaching", {issue["category"] for issue in result["conflicts"]})

    def test_four_years_share_global_room_and_teacher_constraints(self):
        allocations = [
            {
                "id": f"allocation-{year}",
                "academicYear": year,
                "department": "CSE",
                "className": f"Group {index}",
                "subjectName": f"Subject {index}",
                "facultyName": f"Teacher {index}",
                "theoryLectures": 6,
                "practicalBatches": 0,
                "batches": [],
                "practicalLabName": "",
                "totalLoad": 6
            }
            for index, year in enumerate(
                ["First Year", "Second Year", "Third Year", "Fourth Year"],
                start=1
            )
        ]
        result = solve_timetable(allocations, self.rooms)

        occupied = set()
        for entry in result["schedule"]:
            key = (entry["day"], entry["periodIndex"], entry["roomNo"])
            self.assertNotIn(key, occupied)
            occupied.add(key)
        self.assertEqual({entry["academicYear"] for entry in result["schedule"]}, {
            "First Year", "Second Year", "Third Year", "Fourth Year"
        })


if __name__ == "__main__":
    unittest.main()
