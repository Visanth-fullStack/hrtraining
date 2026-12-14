import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, Mail, AlertCircle, Users } from 'lucide-react';
import { Teammate, TrainingMeeting } from '../types';

interface TeamRosterViewProps {
  teammates: Teammate[];
  meetings: TrainingMeeting[];
  onScheduleWithSelected: (attendeeIds: string[]) => void;
}

export const TeamRosterView: React.FC<TeamRosterViewProps> = ({
  teammates,
  meetings,
  onScheduleWithSelected,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 17 }}>HR Team Under Your Management ({teammates.length} Teammates)</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
              Select 1 teammate for a 1-on-1 or 2–3 teammates for a focused group training session.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {selectedIds.length > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedIds([])}>
                Clear ({selectedIds.length})
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={selectedIds.length === 0}
              onClick={() => onScheduleWithSelected(selectedIds)}
            >
              <CalendarPlus size={14} />
              {selectedIds.length === 0
                ? 'Select Teammates to Invite'
                : selectedIds.length === 1
                ? 'Schedule 1-on-1 Call'
                : `Schedule Group Call (${selectedIds.length})`}
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onScheduleWithSelected(teammates.map((t) => t.id))}
            >
              <Users size={14} />
              Invite Whole Team (10)
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>Pick</th>
                <th>Teammate</th>
                <th>Role & Department</th>
                <th>Trainings Invited</th>
                <th>Latest Manager Feedback</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {teammates.map((tm) => {
                const invitedCount = meetings.filter((m) => m.attendeeIds.includes(tm.id)).length;
                const feedbacksForUser = meetings
                  .map((m) => ({ meeting: m, fb: m.feedbacks[tm.id] }))
                  .filter((item) => Boolean(item.fb))
                  .sort((a, b) => (b.fb!.updatedAt || '').localeCompare(a.fb!.updatedAt || ''));

                const latest = feedbacksForUser[0];
                const isSelected = selectedIds.includes(tm.id);

                return (
                  <tr key={tm.id} style={isSelected ? { background: '#f8fbff' } : undefined}>
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(tm.id)}
                        style={{ width: 16, height: 16, cursor: 'pointer' }}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="avatar avatar-md" style={{ backgroundColor: tm.avatarColor }}>
                          {tm.initials}
                        </span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{tm.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Mail size={11} /> {tm.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{tm.role}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tm.department}</div>
                    </td>
                    <td>
                      <span className="badge badge-gray">{invitedCount} sessions</span>
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      {!latest ? (
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No feedback recorded yet</span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {latest.fb!.outcome === 'needs_followup' ? (
                            <span className="badge badge-red" style={{ alignSelf: 'flex-start' }}>
                              <AlertCircle size={12} /> Further Training Needed
                            </span>
                          ) : latest.fb!.outcome === 'proficient' ? (
                            <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
                              <CheckCircle2 size={12} /> Proficient
                            </span>
                          ) : null}
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                            {latest.fb!.comment}
                          </span>
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onScheduleWithSelected([tm.id])}
                      >
                        Schedule 1-on-1
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
