import random
import re
import time


CUSTOM_PERIODS = [
    {"index": 1, "time": "09:15 AM - 10:15 AM", "type": "lecture"},
    {"index": 2, "time": "10:15 AM - 11:15 AM", "type": "lecture"},
    {"index": None, "afterPeriod": 2, "time": "11:15 AM - 11:30 AM", "type": "short_break", "name": "SHORT BREAK"},
    {"index": 3, "time": "11:30 AM - 12:30 PM", "type": "lecture"},
    {"index": 4, "time": "12:30 PM - 01:30 PM", "type": "lecture"},
    {"index": None, "afterPeriod": 4, "time": "01:30 PM - 02:15 PM", "type": "lunch_break", "name": "LUNCH BREAK"},
    {"index": 5, "time": "02:15 PM - 03:15 PM", "type": "lecture"},
    {"index": 6, "time": "03:15 PM - 04:15 PM", "type": "lecture"}
]

PRACTICAL_BLOCKS = [(1, 2), (3, 4), (5, 6)]
LECTURE_PERIOD_INDICES = [1, 2, 3, 4, 5, 6]
WORKING_DAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")


def _compact(value):
    return re.sub(r"[^A-Z0-9]+", "", str(value or "").upper())


def _academic_year(class_name, department, batches):
    compact_class = _compact(class_name)
    compact_batches = _compact(" ".join(batches))
    if str(department).strip().upper() == "FE" and compact_class.startswith("FEDEGREE"):
        return "First Year"
    if any(token in compact_class or token in compact_batches for token in ("ECE", "ETC", "MECH", "CIVIL")):
        return None
    if compact_class.startswith("SY"):
        return "Second Year"
    if compact_class.startswith("TY"):
        return "Third Year"
    if compact_class.startswith(("BTECH", "BE")):
        return "Fourth Year"
    return None


def _positive_int(value):
    try:
        return max(0, int(float(value or 0)))
    except (TypeError, ValueError):
        return 0


def _batch_names(value):
    if isinstance(value, str):
        values = re.split(r",|\n", value)
    elif isinstance(value, (tuple, list)):
        values = value
    else:
        values = []
    return [str(batch).strip() for batch in values if str(batch).strip()]


def _matching_labs(preference, rooms):
    requested_names = [
        _compact(part)
        for part in re.split(r"[,;/\n]+", str(preference or ""))
        if _compact(part)
    ]
    return [
        room for room in rooms
        if room.get("type") == "lab"
        and room.get("roomNo")
        and any(
            name in _compact(room.get("name")) or name in _compact(room.get("roomNo"))
            for name in requested_names
        )
    ]


def solve_timetable(allocations, rooms, settings=None):
    start_time = time.perf_counter()
    settings = settings or {}
    configured_days = settings.get("workingDays", list(WORKING_DAYS))
    days = [day for day in configured_days if day in WORKING_DAYS] or list(WORKING_DAYS)
    time_by_period = {
        period["index"]: period["time"]
        for period in CUSTOM_PERIODS
        if period["type"] == "lecture"
    }
    classrooms = [
        room for room in rooms
        if room.get("type") == "classroom" and room.get("roomNo")
    ]
    issues = []
    audit_rows = []
    audit_by_id = {}
    sessions = []
    session_number = 0

    def report(category, message, allocation_id=""):
        issues.append({
            "id": f"validation-{len(issues) + 1}",
            "severity": "hard",
            "category": category,
            "message": message,
            "affectedEntries": [],
            "allocationId": allocation_id
        })

    if not allocations:
        report("Missing Subject Allocation", "No workload allocations were provided.")

    for index, allocation in enumerate(allocations):
        allocation_id = str(allocation.get("id") or f"allocation-{index + 1}")
        class_name = str(allocation.get("className") or "").strip()
        subject_name = str(allocation.get("subjectName") or "").strip()
        faculty_name = str(allocation.get("facultyName") or "").strip()
        department = str(allocation.get("department") or "").strip()
        batches = _batch_names(allocation.get("batches"))
        year = allocation.get("academicYear") or _academic_year(class_name, department, batches)
        theory_required = _positive_int(allocation.get("theoryLectures"))
        practical_required = _positive_int(allocation.get("practicalBatches"))
        expected_periods = theory_required + practical_required * 2
        audit = {
            "allocationId": allocation_id,
            "academicYear": year or "Unassigned",
            "className": class_name,
            "subjectName": subject_name,
            "facultyName": faculty_name,
            "requiredTheory": theory_required,
            "placedTheory": 0,
            "requiredPracticalBatches": practical_required,
            "placedPracticalBatches": 0,
            "requiredPeriods": expected_periods,
            "placedPeriods": 0
        }
        audit_rows.append(audit)
        audit_by_id[allocation_id] = audit

        if not subject_name:
            report("Missing Subject Allocation", f"Allocation {allocation_id} has no subject name.", allocation_id)
            continue
        if not class_name or not year:
            report("Unassigned Class", f"{subject_name}: class/year could not be identified from '{class_name or 'blank'}'.", allocation_id)
            continue
        if not faculty_name:
            report("Unassigned Teacher", f"{subject_name} ({class_name}) has no assigned teacher.", allocation_id)
            continue

        declared_load = _positive_int(allocation.get("totalLoad"))
        if declared_load and declared_load != expected_periods:
            report(
                "Weekly Load Mismatch",
                f"{class_name} / {subject_name}: workbook load is {declared_load}, but the stated theory and practical counts require {expected_periods} periods.",
                allocation_id
            )

        for occurrence in range(theory_required):
            session_number += 1
            sessions.append({
                "id": f"session-{session_number}",
                "allocationId": allocation_id,
                "academicYear": year,
                "department": department,
                "className": class_name,
                "subjectName": subject_name,
                "facultyName": faculty_name,
                "sessionType": "lecture",
                "batchName": "All",
                "rooms": classrooms,
                "duration": 1,
                "occurrence": occurrence + 1
            })

        if not practical_required:
            continue
        batches_valid = len(batches) == practical_required
        if not batches_valid:
            report(
                "Missing Practical Sessions",
                f"{class_name} / {subject_name}: {practical_required} practical batches are required, but the workbook names {len(batches)}. Unnamed batch identifiers were not created.",
                allocation_id
            )

        labs = _matching_labs(allocation.get("practicalLabName"), rooms)
        if not labs:
            preferred_lab = str(allocation.get("practicalLabName") or "").strip() or "not specified"
            report(
                "Missing Suitable Laboratory",
                f"{class_name} / {subject_name}: no available laboratory matches '{preferred_lab}'.",
                allocation_id
            )
        if not batches_valid or not labs:
            continue

        for batch in batches:
            session_number += 1
            sessions.append({
                "id": f"session-{session_number}",
                "allocationId": allocation_id,
                "academicYear": year,
                "department": department,
                "className": class_name,
                "subjectName": subject_name,
                "facultyName": faculty_name,
                "sessionType": "practical",
                "batchName": batch,
                "rooms": labs,
                "duration": 2,
                "occurrence": batch
            })

    schedule = []
    faculty_slots = set()
    room_slots = set()
    class_slots = set()
    subject_day_counts = {}
    class_room_preference = {}
    randomizer = random.Random(0)
    ordered_sessions = (
        [session for session in sessions if session["sessionType"] == "practical"]
        + [session for session in sessions if session["sessionType"] == "lecture"]
    )

    for session in ordered_sessions:
        placed = False
        days_order = list(days)
        randomizer.shuffle(days_order)
        days_order.sort(key=lambda day: subject_day_counts.get(
            (session["className"], session["subjectName"], day), 0
        ))
        blocks = PRACTICAL_BLOCKS if session["sessionType"] == "practical" else [
            (period, period) for period in LECTURE_PERIOD_INDICES
        ]

        for day in days_order:
            candidate_blocks = list(blocks)
            randomizer.shuffle(candidate_blocks)
            for first_period, last_period in candidate_blocks:
                period_range = range(first_period, last_period + 1)
                faculty_keys = [
                    (day, period, session["facultyName"].casefold())
                    for period in period_range
                ]
                class_keys = [
                    (day, period, session["className"].casefold())
                    for period in period_range
                ]
                if any(key in faculty_slots for key in faculty_keys):
                    continue
                if any(key in class_slots for key in class_keys):
                    continue

                preferred_room = class_room_preference.get(session["className"])
                candidate_rooms = sorted(
                    session["rooms"],
                    key=lambda room: (
                        room.get("roomNo") != preferred_room,
                        str(room.get("roomNo", ""))
                    )
                )
                chosen_room = next((
                    room for room in candidate_rooms
                    if all(
                        (day, period, str(room["roomNo"]).casefold()) not in room_slots
                        for period in period_range
                    )
                ), None)
                if chosen_room is None:
                    continue

                for period in period_range:
                    faculty_slots.add((day, period, session["facultyName"].casefold()))
                    class_slots.add((day, period, session["className"].casefold()))
                    room_slots.add((day, period, str(chosen_room["roomNo"]).casefold()))
                    schedule.append({
                        "id": f"{session['id']}-p{period}",
                        "sessionId": session["id"],
                        "allocationId": session["allocationId"],
                        "academicYear": session["academicYear"],
                        "day": day,
                        "periodIndex": period,
                        "timeString": time_by_period[period],
                        "department": session["department"],
                        "className": session["className"],
                        "subjectName": session["subjectName"],
                        "facultyName": session["facultyName"],
                        "roomNo": chosen_room["roomNo"],
                        "floor": chosen_room.get("floor", ""),
                        "sessionType": session["sessionType"],
                        "batchName": session["batchName"]
                    })

                class_room_preference[session["className"]] = chosen_room["roomNo"]
                subject_key = (session["className"], session["subjectName"], day)
                subject_day_counts[subject_key] = subject_day_counts.get(subject_key, 0) + 1
                audit = audit_by_id[session["allocationId"]]
                if session["sessionType"] == "practical":
                    audit["placedPracticalBatches"] += 1
                else:
                    audit["placedTheory"] += 1
                audit["placedPeriods"] += session["duration"]
                placed = True
                break
            if placed:
                break

        if not placed:
            session_detail = (
                f" ({session['batchName']})"
                if session["sessionType"] == "practical"
                else ""
            )
            report(
                "Unscheduled Teaching",
                f"{session['academicYear']} / {session['className']} / {session['subjectName']}{session_detail} "
                "could not be placed with available teachers, rooms, classes, and time slots.",
                session["allocationId"]
            )

    for audit in audit_rows:
        missing_theory = audit["requiredTheory"] - audit["placedTheory"]
        missing_practicals = audit["requiredPracticalBatches"] - audit["placedPracticalBatches"]
        if missing_theory > 0 or missing_practicals > 0:
            report(
                "Unmet Weekly Teaching Hours",
                f"{audit['className']} / {audit['subjectName']}: {missing_theory} theory periods "
                f"and {missing_practicals} practical batches remain unscheduled.",
                audit["allocationId"]
            )

    unassigned_classes = {
        row["className"]
        for row in audit_rows
        if row["requiredPeriods"] and row["placedPeriods"] == 0 and row["className"]
    }
    for class_name in sorted(unassigned_classes):
        report("Unassigned Class", f"{class_name} has no scheduled teaching periods.")

    unassigned_teachers = {
        row["facultyName"]
        for row in audit_rows
        if row["requiredPeriods"] and row["placedPeriods"] == 0 and row["facultyName"]
    }
    for faculty_name in sorted(unassigned_teachers):
        report("Unassigned Teacher", f"{faculty_name} has no scheduled teaching periods.")

    entries_by_slot = {}
    for entry in schedule:
        entries_by_slot.setdefault((entry["day"], entry["periodIndex"]), []).append(entry)
    room_types = {
        str(room.get("roomNo", "")).casefold(): room.get("type")
        for room in rooms
    }
    for (day, period), entries in entries_by_slot.items():
        for field, category in (
            ("facultyName", "Teacher Conflict"),
            ("roomNo", None),
            ("className", "Class Conflict")
        ):
            by_resource = {}
            for entry in entries:
                by_resource.setdefault(str(entry[field]).casefold(), []).append(entry)
            for matching_entries in by_resource.values():
                if len(matching_entries) > 1:
                    resource = matching_entries[0][field]
                    issue_category = category or (
                        "Laboratory Conflict"
                        if room_types.get(str(resource).casefold()) == "lab"
                        else "Classroom Conflict"
                    )
                    issues.append({
                        "id": f"conflict-{len(issues) + 1}",
                        "severity": "hard",
                        "category": issue_category,
                        "message": f"{resource} is assigned more than once on {day}, period {period}.",
                        "affectedEntries": matching_entries
                    })

    required_periods = sum(row["requiredPeriods"] for row in audit_rows)
    placed_periods = sum(row["placedPeriods"] for row in audit_rows)
    fitness = round(100 * placed_periods / required_periods) if required_periods else 100
    if issues:
        fitness = min(fitness, 99)

    return {
        "schedule": schedule,
        "fitness": fitness,
        "hardConflictsCount": len(issues),
        "softConflictsCount": 0,
        "conflicts": issues,
        "allocationAudit": audit_rows,
        "requiredPeriods": required_periods,
        "placedPeriods": placed_periods,
        "isComplete": not issues and placed_periods == required_periods,
        "executionTimeMs": round((time.perf_counter() - start_time) * 1000),
        "customPeriods": CUSTOM_PERIODS
    }
