import os
import json
import random
import time
from flask import Flask, request, jsonify, render_template_string

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), 'parsed_excel_data.json')

# College Timings: 09:15 AM to 05:30 PM
# Short Break: 10:15 AM - 10:30 AM (15 Mins)
# Lunch Break: 01:30 PM - 02:15 PM (45 Mins)
CUSTOM_PERIODS = [
    {"index": 1, "time": "09:15 AM - 10:15 AM", "type": "lecture"},
    {"index": 2, "time": "10:15 AM - 10:30 AM", "type": "short_break", "name": "SHORT BREAK"},
    {"index": 3, "time": "10:30 AM - 11:30 AM", "type": "lecture"},
    {"index": 4, "time": "11:30 AM - 12:30 PM", "type": "lecture"},
    {"index": 5, "time": "12:30 PM - 01:30 PM", "type": "lecture"},
    {"index": 6, "time": "01:30 PM - 02:15 PM", "type": "lunch_break", "name": "LUNCH BREAK"},
    {"index": 7, "time": "02:15 PM - 03:15 PM", "type": "lecture"},
    {"index": 8, "time": "03:15 PM - 04:15 PM", "type": "lecture"},
    {"index": 9, "time": "04:15 PM - 05:30 PM", "type": "lecture"}
]

# Valid 2-Hour Practical Contiguous Blocks (skipping breaks)
PRACTICAL_BLOCKS = [
    (3, 4),   # 10:30 AM - 12:30 PM (After Short Break)
    (4, 5),   # 11:30 AM - 01:30 PM (Before Lunch Break)
    (7, 8),   # 02:15 PM - 04:15 PM (After Lunch Break)
    (8, 9)    # 03:15 PM - 05:30 PM (Evening Block)
]

LECTURE_PERIOD_INDICES = [1, 3, 4, 5, 7, 8, 9]

def load_dataset():
    if not os.path.exists(DATA_FILE):
        return {"rooms": [], "faculty": [], "classGroups": [], "allocations": []}

    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        raw_data = json.load(f)

    # ── Fast path: pre-parsed keys present (from new parser) ──────────────────
    if raw_data.get('allocations') and raw_data.get('faculty'):
        return {
            "rooms":       raw_data.get('rooms', []),
            "faculty":     raw_data.get('faculty', []),
            "classGroups": raw_data.get('classGroups', []),
            "allocations": raw_data.get('allocations', [])
        }

    # ── Legacy path: raw sheet rows ───────────────────────────────────────────
    # Classrooms
    rooms = []
    c_rows = raw_data.get('CLASS ROOM DETAIL', [])
    for i, r in enumerate(c_rows[1:], 1):
        if len(r) >= 5 and r[1] and r[1] != 'SR.NO.':
            rooms.append({
                'id': f'room-{i}',
                'roomNo': r[1].strip(),
                'floor': r[3].strip() if len(r) > 3 else 'GROUND',
                'department': r[4].strip() if len(r) > 4 else 'GENERAL',
                'type': 'classroom'
            })

    # Labs
    l_rows = raw_data.get('LAB DETAILS', [])
    for i, r in enumerate(l_rows[1:], 1):
        if len(r) >= 5 and r[1] and r[1] != 'NAME OF LAB':
            r_no = r[2].strip().replace('(', '').replace(')', '') if len(r) > 2 else ''
            if not r_no:
                r_no = f'LAB-{i}'
            rooms.append({
                'id': f'lab-{i}',
                'roomNo': r_no,
                'name': r[1].strip(),
                'floor': r[3].strip() if len(r) > 3 else 'GROUND',
                'department': r[4].strip() if len(r) > 4 else 'GENERAL',
                'sharingDept': r[5].strip() if len(r) > 5 else '',
                'type': 'lab'
            })

    # Allocations
    allocations = []
    faculty_set = {}
    class_set = {}

    def parse_num(val):
        try:
            return float(val) if val and str(val).strip() not in ('', '-', 'None', '0.0') else 0.0
        except:
            return 0.0

    for dept in ['CE', 'MRE', 'CSE', 'ECE', 'ETC', 'FE ']:
        dept_code = dept.strip()
        sheet = raw_data.get(dept, [])
        if not sheet: continue

        prev_fac = ''
        for i, r in enumerate(sheet[1:], 1):
            if len(r) < 4: continue
            # carry faculty name forward when cell is blank
            raw_fac = str(r[1]).strip() if r[1] and str(r[1]).strip() not in ('None', 'NAME OF FACULTY', 'SR.NO.') else ''
            if raw_fac:
                prev_fac = raw_fac
            fac = prev_fac
            if not fac: continue

            cls = str(r[2]).strip() if r[2] and str(r[2]) not in ('None',) else ''
            sub = str(r[3]).strip() if r[3] and str(r[3]) not in ('None',) else ''
            if not cls or not sub: continue

            th  = int(parse_num(r[4] if len(r) > 4 else 0))
            pr  = int(parse_num(r[5] if len(r) > 5 else 0))
            raw_lab = str(r[6]).strip() if len(r) > 6 and r[6] and str(r[6]).strip() not in ('None','0','0.0','') else ''
            lab = raw_lab if raw_lab not in ('0.0', '0', 'NA', '-') else ''
            tot = int(parse_num(r[7] if len(r) > 7 else 0)) or (th + pr)
            b_raw = str(r[8]).strip() if len(r) > 8 and r[8] and str(r[8]).strip() not in ('None','') else ''

            batches = [b.strip() for b in b_raw.replace('\n', ',').split(',') if b.strip() and b.strip() not in ['0.0', '0', 'NA', 'None']]

            alloc_id = f'alloc-{dept_code}-{i}'
            allocations.append({
                'id': alloc_id,
                'facultyName': fac,
                'department': dept_code,
                'className': cls,
                'subjectName': sub,
                'theoryLectures': th,
                'practicalBatches': pr,
                'practicalLabName': lab,
                'totalLoad': tot,
                'batches': batches
            })

            if fac not in faculty_set:
                faculty_set[fac] = {'id': f'fac-{len(faculty_set)+1}', 'name': fac, 'department': dept_code, 'totalLoad': 0}
            faculty_set[fac]['totalLoad'] += tot

            if cls not in class_set:
                class_set[cls] = {'id': f'class-{len(class_set)+1}', 'name': cls, 'department': dept_code, 'batches': set()}
            for b in batches:
                class_set[cls]['batches'].add(b)

    class_list = []
    for c_name, c_data in class_set.items():
        class_list.append({
            'id': c_data['id'],
            'name': c_data['name'],
            'department': c_data['department'],
            'batches': sorted(list(c_data['batches']))
        })

    faculty_list = list(faculty_set.values())

    return {
        "rooms": rooms,
        "faculty": faculty_list,
        "classGroups": class_list,
        "allocations": allocations
    }

def find_best_room(session, rooms, day, period, occupied_rooms):
    """Find best available room. Returns (room_no, is_virtual).
    Virtual rooms are unique per-session fallbacks that bypass room conflict checks.
    """
    if session['sessionType'] == 'practical':
        if session.get('preferredLab'):
            pref = session['preferredLab'].lower()
            for r in rooms:
                if r['type'] == 'lab':
                    r_no = r['roomNo'].lower()
                    r_name = (r.get('name') or '').lower()
                    if (pref in r_no or r_no in pref or pref in r_name) and f"{day}-{period}-{r['roomNo']}" not in occupied_rooms:
                        return r['roomNo'], False
        for r in rooms:
            if r['type'] == 'lab' and session['department'].lower() in r['department'].lower() and f"{day}-{period}-{r['roomNo']}" not in occupied_rooms:
                return r['roomNo'], False
        for r in rooms:
            if r['type'] == 'lab' and f"{day}-{period}-{r['roomNo']}" not in occupied_rooms:
                return r['roomNo'], False
        # Virtual fallback — unique per session so doesn't block others
        pref = session.get('preferredLab') or ''
        virtual = f"LAB-{session['department']}-{session['className'][:4]}".replace(' ', '_')
        return virtual, True
    else:
        for r in rooms:
            if r['type'] == 'classroom' and session['department'].lower() in r['department'].lower() and f"{day}-{period}-{r['roomNo']}" not in occupied_rooms:
                return r['roomNo'], False
        for r in rooms:
            if r['type'] == 'classroom' and f"{day}-{period}-{r['roomNo']}" not in occupied_rooms:
                return r['roomNo'], False
        # Virtual fallback — unique per class+dept so doesn't block others
        virtual = f"CR-{session['department']}-{session['className'][:4]}".replace(' ', '_')
        return virtual, True

def solve_timetable(allocations, rooms, settings):
    start_time_ms = time.time() * 1000
    days = settings.get('workingDays', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])

    time_map = {p['index']: p['time'] for p in CUSTOM_PERIODS if p['type'] == 'lecture'}

    session_queue = []
    sid = 1
    for alloc in allocations:
        for _ in range(alloc['theoryLectures']):
            session_queue.append({
                'id': f"sess-{sid}",
                'department': alloc['department'],
                'className': alloc['className'],
                'subjectName': alloc['subjectName'],
                'facultyName': alloc['facultyName'],
                'sessionType': 'lecture',
                'batchName': 'All',
                'preferredLab': '',
                'duration': 1
            })
            sid += 1

        num_b = alloc['practicalBatches']
        b_list = alloc['batches'] if alloc['batches'] else [f"B{i+1}" for i in range(num_b)]
        for batch in b_list:
            session_queue.append({
                'id': f"sess-{sid}",
                'department': alloc['department'],
                'className': alloc['className'],
                'subjectName': alloc['subjectName'],
                'facultyName': alloc['facultyName'],
                'sessionType': 'practical',
                'batchName': batch,
                'preferredLab': alloc['practicalLabName'],
                'duration': 2
            })
            sid += 1

    practicals = [s for s in session_queue if s['sessionType'] == 'practical']
    lectures = [s for s in session_queue if s['sessionType'] == 'lecture']
    ordered_sessions = practicals + lectures

    schedule = []
    faculty_slots = set()
    room_slots = set()
    class_batch_slots = set()
    class_subject_day_count = {}
    occupied_rooms_map = {}

    for sess in ordered_sessions:
        placed = False
        shuffled_days = list(days)
        random.shuffle(shuffled_days)

        for day in shuffled_days:
            if placed: break

            if sess['sessionType'] == 'practical':
                valid_blocks = list(PRACTICAL_BLOCKS)
                random.shuffle(valid_blocks)

                for (p1, p2) in valid_blocks:
                    fac_k1 = f"{day}-{p1}-{sess['facultyName']}"
                    fac_k2 = f"{day}-{p2}-{sess['facultyName']}"
                    if fac_k1 in faculty_slots or fac_k2 in faculty_slots:
                        continue

                    batch_k1 = f"{day}-{p1}-{sess['className']}-{sess['batchName']}"
                    batch_k2 = f"{day}-{p2}-{sess['className']}-{sess['batchName']}"
                    all_k1 = f"{day}-{p1}-{sess['className']}-All"
                    all_k2 = f"{day}-{p2}-{sess['className']}-All"

                    if batch_k1 in class_batch_slots or batch_k2 in class_batch_slots or all_k1 in class_batch_slots or all_k2 in class_batch_slots:
                        continue

                    room_no, is_virtual = find_best_room(sess, rooms, day, p1, occupied_rooms_map)
                    room_k1 = f"{day}-{p1}-{room_no}"
                    room_k2 = f"{day}-{p2}-{room_no}"

                    # Only check room conflict for real (non-virtual) rooms
                    if not is_virtual and (room_k1 in room_slots or room_k2 in room_slots):
                        continue

                    faculty_slots.add(fac_k1)
                    faculty_slots.add(fac_k2)
                    if not is_virtual:
                        room_slots.add(room_k1)
                        room_slots.add(room_k2)
                    class_batch_slots.add(batch_k1)
                    class_batch_slots.add(batch_k2)
                    occupied_rooms_map[room_k1] = sess['id']
                    occupied_rooms_map[room_k2] = sess['id']

                    schedule.append({
                        'id': f"{sess['id']}-p1",
                        'day': day,
                        'periodIndex': p1,
                        'timeString': time_map.get(p1, f"P{p1}"),
                        'department': sess['department'],
                        'className': sess['className'],
                        'subjectName': sess['subjectName'],
                        'facultyName': sess['facultyName'],
                        'roomNo': room_no,
                        'sessionType': 'practical',
                        'batchName': sess['batchName']
                    })
                    schedule.append({
                        'id': f"{sess['id']}-p2",
                        'day': day,
                        'periodIndex': p2,
                        'timeString': time_map.get(p2, f"P{p2}"),
                        'department': sess['department'],
                        'className': sess['className'],
                        'subjectName': sess['subjectName'],
                        'facultyName': sess['facultyName'],
                        'roomNo': room_no,
                        'sessionType': 'practical',
                        'batchName': sess['batchName']
                    })
                    placed = True
                    break

            else:
                day_subj_k = f"{sess['className']}-{sess['subjectName']}-{day}"
                if class_subject_day_count.get(day_subj_k, 0) >= 1:
                    continue

                valid_p = list(LECTURE_PERIOD_INDICES)
                random.shuffle(valid_p)

                for p in valid_p:
                    fac_k = f"{day}-{p}-{sess['facultyName']}"
                    if fac_k in faculty_slots: continue

                    class_all_k = f"{day}-{p}-{sess['className']}-All"
                    if class_all_k in class_batch_slots: continue

                    room_no, is_virtual = find_best_room(sess, rooms, day, p, occupied_rooms_map)
                    room_k = f"{day}-{p}-{room_no}"

                    # Only block on room conflict for real rooms
                    if not is_virtual and room_k in room_slots: continue

                    faculty_slots.add(fac_k)
                    if not is_virtual:
                        room_slots.add(room_k)
                    class_batch_slots.add(class_all_k)
                    occupied_rooms_map[room_k] = sess['id']
                    class_subject_day_count[day_subj_k] = class_subject_day_count.get(day_subj_k, 0) + 1

                    schedule.append({
                        'id': f"{sess['id']}",
                        'day': day,
                        'periodIndex': p,
                        'timeString': time_map.get(p, f"P{p}"),
                        'department': sess['department'],
                        'className': sess['className'],
                        'subjectName': sess['subjectName'],
                        'facultyName': sess['facultyName'],
                        'roomNo': room_no,
                        'sessionType': 'lecture',
                        'batchName': 'All'
                    })
                    placed = True
                    break

        if not placed and sess['sessionType'] == 'lecture':
            for day in days:
                if placed: break
                for p in LECTURE_PERIOD_INDICES:
                    fac_k = f"{day}-{p}-{sess['facultyName']}"
                    if fac_k in faculty_slots: continue

                    class_all_k = f"{day}-{p}-{sess['className']}-All"
                    if class_all_k in class_batch_slots: continue

                    room_no, is_virtual = find_best_room(sess, rooms, day, p, occupied_rooms_map)
                    room_k = f"{day}-{p}-{room_no}"
                    if not is_virtual and room_k in room_slots: continue

                    faculty_slots.add(fac_k)
                    if not is_virtual:
                        room_slots.add(room_k)
                    class_batch_slots.add(class_all_k)
                    occupied_rooms_map[room_k] = sess['id']

                    schedule.append({
                        'id': f"{sess['id']}-fb",
                        'day': day,
                        'periodIndex': p,
                        'timeString': time_map.get(p, f"P{p}"),
                        'department': sess['department'],
                        'className': sess['className'],
                        'subjectName': sess['subjectName'],
                        'facultyName': sess['facultyName'],
                        'roomNo': room_no,
                        'sessionType': 'lecture',
                        'batchName': 'All'
                    })
                    placed = True
                    break

    # Audit
    conflicts = []
    slot_groups = {}
    for entry in schedule:
        k = f"{entry['day']}-{entry['periodIndex']}"
        if k not in slot_groups: slot_groups[k] = []
        slot_groups[k].append(entry)

    for k, entries in slot_groups.items():
        fac_m = {}
        for e in entries:
            fac_m.setdefault(e['facultyName'], []).append(e)
        for fac_name, f_entries in fac_m.items():
            if len(f_entries) > 1:
                conflicts.append({
                    'id': f"conf-fac-{k}-{fac_name}",
                    'severity': 'hard',
                    'category': 'Faculty Conflict',
                    'message': f"Faculty {fac_name} double-booked at {f_entries[0]['day']} P{f_entries[0]['periodIndex']}",
                    'affectedEntries': f_entries
                })

        room_m = {}
        for e in entries:
            room_m.setdefault(e['roomNo'], []).append(e)
        for room_no, r_entries in room_m.items():
            if len(r_entries) > 1 and 'GENERAL' not in room_no:
                conflicts.append({
                    'id': f"conf-room-{k}-{room_no}",
                    'severity': 'hard',
                    'category': 'Room Conflict',
                    'message': f"Room {room_no} double-booked at {r_entries[0]['day']} P{r_entries[0]['periodIndex']}",
                    'affectedEntries': r_entries
                })

    hard_count = len([c for c in conflicts if c['severity'] == 'hard'])
    fitness = max(0, min(100, 100 - hard_count * 25))
    exec_time = int(time.time() * 1000 - start_time_ms)

    return {
        "schedule": schedule,
        "fitness": fitness,
        "hardConflictsCount": hard_count,
        "softConflictsCount": 0,
        "conflicts": conflicts,
        "executionTimeMs": exec_time,
        "customPeriods": CUSTOM_PERIODS
    }

@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify(load_dataset())

@app.route('/api/periods', methods=['GET'])
def get_periods():
    return jsonify(CUSTOM_PERIODS)

@app.route('/api/generate', methods=['POST'])
def api_generate():
    req = request.json or {}
    allocations = req.get('allocations', [])
    rooms = req.get('rooms', [])
    settings = req.get('settings', {})

    if not allocations or not rooms:
        ds = load_dataset()
        allocations = ds['allocations']
        rooms = ds['rooms']

    result = solve_timetable(allocations, rooms, settings)
    return jsonify(result)

@app.route('/')
def home():
    with open(os.path.join(os.path.dirname(__file__), 'templates', 'index.html'), 'r', encoding='utf-8') as f:
        return render_template_string(f.read())

if __name__ == '__main__':
    print("Starting AI Timetable Studio on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
