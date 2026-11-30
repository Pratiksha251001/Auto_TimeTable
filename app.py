import json
import os
import re

from flask import Flask, jsonify, render_template_string, request

from timetable_solver import CUSTOM_PERIODS, solve_timetable


app = Flask(__name__)
DATA_FILE = os.path.join(os.path.dirname(__file__), "parsed_excel_data.json")


def _compact(value):
    return re.sub(r"[^A-Z0-9]+", "", str(value or "").upper())


def _first_year_class(subject_name):
    match = re.search(r"\b([A-F](?:\s*[+&]\s*[A-F])*)\s*$", subject_name, re.IGNORECASE)
    if not match:
        return "FE Degree"
    section = re.sub(r"\s+", "", match.group(1).upper()).replace("&", "+")
    return f"FE Degree {section}"


def _academic_year(class_name, department, batches):
    compact_class = _compact(class_name)
    compact_batches = _compact(" ".join(batches))
    if department == "FE" and compact_class.startswith("FEDEGREE"):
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


def _prepare_csp_dataset(raw_data):
    allocations = []
    faculty_by_name = {}
    classes_by_name = {}

    for source in raw_data.get("allocations", []):
        allocation = dict(source)
        department = str(allocation.get("department") or "").strip().upper()
        class_name = str(allocation.get("className") or "").strip()
        subject_name = str(allocation.get("subjectName") or "").strip()
        batches = allocation.get("batches") or []

        if department == "CSE":
            year = _academic_year(class_name, department, batches)
            if year is None:
                continue
        elif department == "FE" and _compact(class_name).startswith("FEDEGREE"):
            year = "First Year"
            class_name = _first_year_class(subject_name)
        else:
            continue

        allocation["className"] = class_name
        allocation["academicYear"] = year
        allocations.append(allocation)

        faculty_name = str(allocation.get("facultyName") or "").strip()
        if faculty_name:
            faculty = faculty_by_name.setdefault(faculty_name, {
                "id": f"faculty-{len(faculty_by_name) + 1}",
                "name": faculty_name,
                "department": department,
                "totalLoad": 0
            })
            faculty["totalLoad"] += int(allocation.get("totalLoad") or 0)

        class_group = classes_by_name.setdefault(class_name, {
            "id": f"class-{len(classes_by_name) + 1}",
            "name": class_name,
            "department": department,
            "academicYear": year,
            "batches": []
        })
        class_group["batches"] = sorted(set(class_group["batches"]) | set(batches))

    rooms = []
    seen_rooms = set()
    for room in raw_data.get("rooms", []):
        room_type = room.get("type")
        if room_type == "classroom":
            relevant = True
        else:
            department = str(room.get("department") or "").strip().upper()
            sharing = _compact(room.get("sharingDept", ""))
            relevant = department in {"CSE", "FE", "FY"} or "CSE" in sharing or "FE" in sharing

        room_key = (room_type, _compact(room.get("roomNo")))
        if relevant and room_key[1] and room_key not in seen_rooms:
            rooms.append(room)
            seen_rooms.add(room_key)

    return {
        "rooms": rooms,
        "faculty": list(faculty_by_name.values()),
        "classGroups": list(classes_by_name.values()),
        "allocations": allocations
    }


def load_dataset():
    if not os.path.exists(DATA_FILE):
        return {"rooms": [], "faculty": [], "classGroups": [], "allocations": []}

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        raw_data = json.load(file)
    return _prepare_csp_dataset(raw_data)


@app.route("/api/data", methods=["GET"])
def get_data():
    return jsonify(load_dataset())


@app.route("/api/periods", methods=["GET"])
def get_periods():
    return jsonify(CUSTOM_PERIODS)


@app.route("/api/generate", methods=["POST"])
def api_generate():
    req = request.get_json(silent=True) or {}
    allocations = req.get("allocations")
    rooms = req.get("rooms")
    if allocations is None or rooms is None:
        dataset = load_dataset()
        allocations = dataset["allocations"]
        rooms = dataset["rooms"]

    result = solve_timetable(allocations, rooms, req.get("settings", {}))
    return jsonify(result)


@app.route("/")
def home():
    template_path = os.path.join(os.path.dirname(__file__), "templates", "index.html")
    with open(template_path, "r", encoding="utf-8") as file:
        return render_template_string(file.read())


if __name__ == "__main__":
    print("Starting CSP Timetable Generator on http://localhost:5000")
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)
