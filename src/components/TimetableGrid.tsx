import React, { useState } from 'react';
import { Calendar, User, Building, LayoutGrid, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ScheduleEntry, ConstraintSettings, ClassGroup, Faculty, Room, ConflictItem } from '../types/timetable';
import { getStandardTimeSlots } from '../utils/aiSolver';

interface TimetableGridProps {
  schedule: ScheduleEntry[];
  settings: ConstraintSettings;
  classGroups: ClassGroup[];
  faculty: Faculty[];
  rooms: Room[];
  conflicts: ConflictItem[];
  onManualSlotMove?: (entryId: string, newDay: string, newPeriod: number) => void;
}

type ViewMode = 'class' | 'faculty' | 'room' | 'master';

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  schedule,
  settings,
  classGroups,
  faculty,
  rooms,
  conflicts
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('class');
  const [selectedClass, setSelectedClass] = useState<string>(classGroups[0]?.name || '');
  const [selectedFaculty, setSelectedFaculty] = useState<string>(faculty[0]?.name || '');
  const [selectedRoom, setSelectedRoom] = useState<string>(rooms[0]?.roomNo || '');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const days = settings.workingDays;
  const timeSlots = getStandardTimeSlots(settings);
  const periods = Array.from({ length: settings.periodsPerDay }, (_, i) => i + 1);

  // Sync state if selections change
  React.useEffect(() => {
    if (!selectedClass && classGroups.length > 0) setSelectedClass(classGroups[0].name);
    if (!selectedFaculty && faculty.length > 0) setSelectedFaculty(faculty[0].name);
    if (!selectedRoom && rooms.length > 0) setSelectedRoom(rooms[0].roomNo);
  }, [classGroups, faculty, rooms]);

  // Conflict lookup helper
  const getSlotConflict = (day: string, periodIndex: number, filterVal: string) => {
    return conflicts.find(c => {
      const matchSlot = c.affectedEntries.some(e => e.day === day && e.periodIndex === periodIndex);
      if (!matchSlot) return false;

      if (viewMode === 'class') return c.affectedEntries.some(e => e.className === filterVal);
      if (viewMode === 'faculty') return c.affectedEntries.some(e => e.facultyName === filterVal);
      if (viewMode === 'room') return c.affectedEntries.some(e => e.roomNo === filterVal);
      return true;
    });
  };

  // Helper to render single cell content
  const renderCellContent = (day: string, periodIndex: number) => {
    if (periodIndex === settings.lunchBreakPeriod) {
      return (
        <div style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(245, 158, 11, 0.08)',
          borderRadius: 'var(--radius-sm)',
          border: '1px dashed rgba(245, 158, 11, 0.3)',
          color: '#fcd34d',
          fontWeight: '600',
          fontSize: '0.78rem'
        }}>
          ☕ LUNCH BREAK
        </div>
      );
    }

    let entries: ScheduleEntry[] = [];

    if (viewMode === 'class') {
      entries = schedule.filter(s => s.day === day && s.periodIndex === periodIndex && s.className === selectedClass);
    } else if (viewMode === 'faculty') {
      entries = schedule.filter(s => s.day === day && s.periodIndex === periodIndex && s.facultyName === selectedFaculty);
    } else if (viewMode === 'room') {
      entries = schedule.filter(s => s.day === day && s.periodIndex === periodIndex && s.roomNo === selectedRoom);
    } else if (viewMode === 'master') {
      entries = schedule.filter(s => 
        s.day === day && 
        s.periodIndex === periodIndex && 
        (selectedDept === 'ALL' || s.department === selectedDept)
      );
    }

    if (entries.length === 0) {
      return (
        <div style={{ height: '100%', minHeight: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
          Free Slot
        </div>
      );
    }

    const conflict = getSlotConflict(day, periodIndex, viewMode === 'class' ? selectedClass : viewMode === 'faculty' ? selectedFaculty : selectedRoom);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', height: '100%' }}>
        {entries.map(e => (
          <div
            key={e.id}
            className="glass-card"
            style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              borderLeft: e.sessionType === 'practical' ? '4px solid #10b981' : '4px solid #6366f1',
              background: conflict ? 'rgba(244, 63, 94, 0.2)' : e.sessionType === 'practical' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(99, 102, 241, 0.12)',
              fontSize: '0.78rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.2rem'
            }}
          >
            <div style={{ fontWeight: '700', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--accent-secondary)' }}>{e.subjectName}</span>
              <span className={e.sessionType === 'practical' ? 'badge badge-practical' : 'badge badge-lecture'}>
                {e.sessionType === 'practical' ? `LAB (${e.batchName})` : 'LEC'}
              </span>
            </div>

            {viewMode !== 'class' && (
              <div style={{ color: '#cbd5e1', fontWeight: '500' }}>🎓 {e.className}</div>
            )}
            {viewMode !== 'faculty' && (
              <div style={{ color: '#94a3b8' }}>👨‍🏫 {e.facultyName}</div>
            )}
            {viewMode !== 'room' && (
              <div style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>📍 Room: {e.roomNo}</div>
            )}

            {conflict && (
              <div style={{ color: '#fda4af', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.2rem' }}>
                <AlertTriangle size={12} /> {conflict.message}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="glass-panel" style={{ margin: '1rem', padding: '1.4rem' }}>
      {/* Control Bar: View Switcher & Selection Filters */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.2rem' }}>
        
        {/* Mode Buttons */}
        <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-secondary)', padding: '0.3rem', borderRadius: 'var(--radius-md)' }}>
          <button
            className="btn-secondary"
            style={{
              border: 'none',
              background: viewMode === 'class' ? 'var(--gradient-brand)' : 'transparent',
              color: 'white',
              fontWeight: '600'
            }}
            onClick={() => setViewMode('class')}
          >
            <Calendar size={16} /> Class View
          </button>

          <button
            className="btn-secondary"
            style={{
              border: 'none',
              background: viewMode === 'faculty' ? 'var(--gradient-brand)' : 'transparent',
              color: 'white',
              fontWeight: '600'
            }}
            onClick={() => setViewMode('faculty')}
          >
            <User size={16} /> Faculty View
          </button>

          <button
            className="btn-secondary"
            style={{
              border: 'none',
              background: viewMode === 'room' ? 'var(--gradient-brand)' : 'transparent',
              color: 'white',
              fontWeight: '600'
            }}
            onClick={() => setViewMode('room')}
          >
            <Building size={16} /> Room Occupancy
          </button>

          <button
            className="btn-secondary"
            style={{
              border: 'none',
              background: viewMode === 'master' ? 'var(--gradient-brand)' : 'transparent',
              color: 'white',
              fontWeight: '600'
            }}
            onClick={() => setViewMode('master')}
          >
            <LayoutGrid size={16} /> Master Matrix
          </button>
        </div>

        {/* Dynamic Selector Dropdown based on View Mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {viewMode === 'class' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Select Class:</span>
              <select
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value)}
                style={{
                  padding: '0.5rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}
              >
                {classGroups.map(c => (
                  <option key={c.id} value={c.name}>{c.name} ({c.department})</option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'faculty' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Select Teacher:</span>
              <select
                value={selectedFaculty}
                onChange={e => setSelectedFaculty(e.target.value)}
                style={{
                  padding: '0.5rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}
              >
                {faculty.map(f => (
                  <option key={f.id} value={f.name}>{f.name} ({f.department})</option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'room' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Select Room/Lab:</span>
              <select
                value={selectedRoom}
                onChange={e => setSelectedRoom(e.target.value)}
                style={{
                  padding: '0.5rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.roomNo}>
                    {r.roomNo} - {r.name || r.type.toUpperCase()} ({r.department})
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'master' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Department Filter:</span>
              <select
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
                style={{
                  padding: '0.5rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}
              >
                <option value="ALL">All Departments</option>
                <option value="CE">Civil (CE)</option>
                <option value="MRE">Mechatronics (MRE)</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="ETC">ETC</option>
                <option value="FE">First Year (FE)</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Printable Grid Container */}
      <div id="timetable-render-container" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
        
        {/* Printable Title Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--accent-secondary)' }}>
            {viewMode === 'class' && `Timetable for Class: ${selectedClass}`}
            {viewMode === 'faculty' && `Faculty Schedule: ${selectedFaculty}`}
            {viewMode === 'room' && `Facility Schedule: ${selectedRoom}`}
            {viewMode === 'master' && `Master Matrix (${selectedDept} Dept)`}
          </h3>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Academic Session 2026 • AI Conflict-Free Schedule
          </div>
        </div>

        {/* Timetable Table */}
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '6px', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              <th style={{ width: '120px', padding: '0.6rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem' }}>
                Period / Day
              </th>
              {days.map(day => (
                <th key={day} style={{ padding: '0.6rem', background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: '700' }}>
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {periods.map(periodIndex => {
              const timeSlotObj = timeSlots.find(t => t.periodIndex === periodIndex);
              const timeStr = timeSlotObj?.timeString || `Period ${periodIndex}`;

              return (
                <tr key={periodIndex}>
                  {/* Period Time Header */}
                  <td style={{
                    padding: '0.6rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    textAlign: 'center',
                    color: 'var(--text-secondary)'
                  }}>
                    <div style={{ color: 'white', fontWeight: '700' }}>P{periodIndex}</div>
                    <div style={{ fontSize: '0.7rem', marginTop: '0.2rem', color: 'var(--text-muted)' }}>
                      {timeStr.replace('LUNCH BREAK (', '').replace(')', '')}
                    </div>
                  </td>

                  {/* Day Slots */}
                  {days.map(day => (
                    <td key={day} style={{ verticalAlign: 'top', height: '90px' }}>
                      {renderCellContent(day, periodIndex)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
