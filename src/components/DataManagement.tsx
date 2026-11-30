import React, { useState } from 'react';
import { Users, BookOpen, Building2, Search, Filter, Plus, Trash2 } from 'lucide-react';
import { Room, Faculty, SubjectAllocation, ClassGroup } from '../types/timetable';

interface DataManagementProps {
  faculty: Faculty[];
  allocations: SubjectAllocation[];
  rooms: Room[];
  classGroups: ClassGroup[];
  onUpdateAllocations: (allocs: SubjectAllocation[]) => void;
  onUpdateRooms: (rooms: Room[]) => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  faculty,
  allocations,
  rooms,
  classGroups,
  onUpdateAllocations,
  onUpdateRooms
}) => {
  const [activeTab, setActiveTab] = useState<'allocations' | 'faculty' | 'rooms'>('allocations');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  const departments = Array.from(new Set([
    ...faculty.map(f => f.department),
    ...rooms.map(r => r.department),
    ...allocations.map(a => a.department)
  ])).filter(Boolean);

  const filteredAllocations = allocations.filter(a => {
    const matchesSearch = 
      a.facultyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.className.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'ALL' || a.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const filteredFaculty = faculty.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'ALL' || f.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const filteredRooms = rooms.filter(r => {
    const matchesSearch = 
      r.roomNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.name && r.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDept = deptFilter === 'ALL' || r.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="glass-panel" style={{ margin: '1rem', padding: '1.2rem' }}>
      {/* Sub-Header & Navigation Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={`btn-secondary ${activeTab === 'allocations' ? 'pulse-active' : ''}`}
            style={{
              borderColor: activeTab === 'allocations' ? 'var(--accent-primary)' : 'var(--border-color)',
              background: activeTab === 'allocations' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              color: activeTab === 'allocations' ? '#a5b4fc' : 'var(--text-secondary)'
            }}
            onClick={() => setActiveTab('allocations')}
          >
            <BookOpen size={16} />
            <span>Subjects & Load ({allocations.length})</span>
          </button>

          <button
            className="btn-secondary"
            style={{
              borderColor: activeTab === 'faculty' ? 'var(--accent-primary)' : 'var(--border-color)',
              background: activeTab === 'faculty' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              color: activeTab === 'faculty' ? '#a5b4fc' : 'var(--text-secondary)'
            }}
            onClick={() => setActiveTab('faculty')}
          >
            <Users size={16} />
            <span>Faculty Members ({faculty.length})</span>
          </button>

          <button
            className="btn-secondary"
            style={{
              borderColor: activeTab === 'rooms' ? 'var(--accent-primary)' : 'var(--border-color)',
              background: activeTab === 'rooms' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              color: activeTab === 'rooms' ? '#a5b4fc' : 'var(--text-secondary)'
            }}
            onClick={() => setActiveTab('rooms')}
          >
            <Building2 size={16} />
            <span>Classrooms & Labs ({rooms.length})</span>
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search data..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                padding: '0.45rem 0.6rem 0.45rem 2.2rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)',
                color: 'white',
                fontSize: '0.85rem'
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Filter size={15} color="var(--text-muted)" />
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              style={{
                padding: '0.45rem 0.6rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)',
                color: 'white',
                fontSize: '0.85rem'
              }}
            >
              <option value="ALL">All Depts</option>
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Views */}
      <div style={{ overflowX: 'auto', maxHeight: '350px', overflowY: 'auto' }}>
        {activeTab === 'allocations' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.6rem' }}>Dept</th>
                <th style={{ padding: '0.6rem' }}>Faculty Member</th>
                <th style={{ padding: '0.6rem' }}>Class Group</th>
                <th style={{ padding: '0.6rem' }}>Subject Name</th>
                <th style={{ padding: '0.6rem' }}>Theory L</th>
                <th style={{ padding: '0.6rem' }}>Lab Batches</th>
                <th style={{ padding: '0.6rem' }}>Lab Room</th>
                <th style={{ padding: '0.6rem' }}>Total Load</th>
              </tr>
            </thead>
            <tbody>
              {filteredAllocations.map(a => (
                <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} className="glass-card">
                  <td style={{ padding: '0.5rem 0.6rem' }}>
                    <span className="badge badge-lecture">{a.department}</span>
                  </td>
                  <td style={{ padding: '0.5rem 0.6rem', fontWeight: '600' }}>{a.facultyName}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>{a.className}</td>
                  <td style={{ padding: '0.5rem 0.6rem', color: 'var(--accent-secondary)' }}>{a.subjectName}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>{a.theoryLectures} hrs</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>
                    {a.practicalBatches > 0 ? (
                      <span className="badge badge-practical">
                        {a.practicalBatches} ({a.batches.join(', ') || 'Default'})
                      </span>
                    ) : '---'}
                  </td>
                  <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-muted)' }}>{a.practicalLabName || '---'}</td>
                  <td style={{ padding: '0.5rem 0.6rem', fontWeight: '700', color: 'var(--accent-amber)' }}>{a.totalLoad} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'faculty' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.6rem' }}>Faculty Name</th>
                <th style={{ padding: '0.6rem' }}>Department</th>
                <th style={{ padding: '0.6rem' }}>Assigned Workload</th>
                <th style={{ padding: '0.6rem' }}>Workload Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredFaculty.map(f => (
                <tr key={f.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.5rem 0.6rem', fontWeight: '600' }}>{f.name}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>
                    <span className="badge badge-lecture">{f.department}</span>
                  </td>
                  <td style={{ padding: '0.5rem 0.6rem', fontWeight: '700', color: 'var(--accent-emerald)' }}>{f.totalLoad} hrs / week</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>
                    <div style={{ width: '120px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${Math.min(100, (f.totalLoad / 20) * 100)}%`,
                        height: '100%',
                        background: f.totalLoad > 18 ? 'var(--accent-rose)' : 'var(--accent-emerald)'
                      }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'rooms' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.6rem' }}>Room / Lab No</th>
                <th style={{ padding: '0.6rem' }}>Facility Name</th>
                <th style={{ padding: '0.6rem' }}>Type</th>
                <th style={{ padding: '0.6rem' }}>Floor</th>
                <th style={{ padding: '0.6rem' }}>Department</th>
                <th style={{ padding: '0.6rem' }}>Shared With</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.5rem 0.6rem', fontWeight: '700', color: 'var(--accent-purple)' }}>{r.roomNo}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>{r.name || 'Standard Classroom'}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>
                    <span className={r.type === 'lab' ? 'badge badge-practical' : 'badge badge-lecture'}>
                      {r.type.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>{r.floor}</td>
                  <td style={{ padding: '0.5rem 0.6rem' }}>{r.department}</td>
                  <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-muted)' }}>{r.sharingDept || '---'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
