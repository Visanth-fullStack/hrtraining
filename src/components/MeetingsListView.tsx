import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  MessageSquare,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import { Teammate, TrainingMeeting } from '../types';
import {
  formatReadableDate,
  formatTime12h,
  getAudienceLabel,
  getStatusLabel,
} from '../utils/dateUtils';

interface MeetingsListViewProps {
  meetings: TrainingMeeting[];
  teammates: Teammate[];
  onOpenMeeting: (meetingId: string, tab?: 'overview' | 'settings' | 'responses') => void;
  onOpenCreateModal: () => void;
  onOpenQuestionnaireForm: (meetingId: string) => void;
}

export const MeetingsListView: React.FC<MeetingsListViewProps> = ({
  meetings,
  teammates,
  onOpenMeeting,
  onOpenCreateModal,
  onOpenQuestionnaireForm,
}) => {
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');
  const teammateMap = new Map(teammates.map((t) => [t.id, t]));

  const sorted = [...meetings]
    .filter((m) => {
      if (filter === 'all') return true;
      if (filter === 'completed') return m.status === 'completed';
      return m.status !== 'completed';
    })
    .sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['all', 'scheduled', 'completed'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${filter === key ? 'btn-soft' : 'btn-secondary'}`}
              onClick={() => setFilter(key)}
            >
              {key === 'all'
                ? `All Meetings (${meetings.length})`
                : key === 'scheduled'
                ? `Upcoming / Active (${meetings.filter((m) => m.status !== 'completed').length})`
                : `Completed (${meetings.filter((m) => m.status === 'completed').length})`}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-primary btn-sm" onClick={onOpenCreateModal}>
          <Plus size={15} />
          New Training Meeting
        </button>
      </div>

      <div className="meeting-list">
        {sorted.map((m) => {
          const attendees = m.attendeeIds.map((id) => teammateMap.get(id)).filter(Boolean) as Teammate[];
          const followUpCount = Object.values(m.feedbacks).filter((f) => f.outcome === 'needs_followup').length;

          return (
            <div key={m.id} className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <span className="badge badge-gray">
                        <Calendar size={12} />
                        {formatReadableDate(m.date)}
                      </span>
                      <span className="meeting-time-pill">
                        <Clock size={12} />
                        {formatTime12h(m.startTime)} · {m.durationMinutes}m
                      </span>
                      <span
                        className={`badge ${
                          m.audienceType === 'whole_team'
                            ? 'badge-blue'
                            : m.audienceType === 'one_on_one'
                            ? 'badge-amber'
                            : 'badge-indigo'
                        }`}
                      >
                        <Users size={12} />
                        {getAudienceLabel(m.audienceType, m.attendeeIds.length)}
                      </span>
                      <span className={`badge ${m.status === 'completed' ? 'badge-green' : 'badge-gray'}`}>
                        {getStatusLabel(m.status)}
                      </span>
                      {m.parentMeetingId && <span className="badge badge-amber">Follow-Up Session</span>}
                    </div>

                    <h3 style={{ fontSize: 16.5, marginBottom: 4 }}>{m.title}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.45 }}>{m.topic}</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <div className="avatar-stack">
                      {attendees.slice(0, 5).map((a) => (
                        <span key={a.id} className="avatar avatar-sm" style={{ backgroundColor: a.avatarColor }}>
                          {a.initials}
                        </span>
                      ))}
                      {attendees.length > 5 && (
                        <span className="avatar-overflow">+{attendees.length - 5}</span>
                      )}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {m.questions.length} {m.questions.length === 1 ? 'question' : 'questions'} configured
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-color)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 12.5 }}>
                    {m.questionnaireShared ? (
                      <span className="badge badge-green">
                        <CheckCircle2 size={12} />
                        Questionnaire Shared ({m.submissions.length}/{m.attendeeIds.length} replied)
                      </span>
                    ) : (
                      <span className="badge badge-gray">Questionnaire not shared yet</span>
                    )}

                    {followUpCount > 0 && (
                      <span className="badge badge-red">
                        {followUpCount} flagged for follow-up
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {m.questionnaireShared && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onOpenQuestionnaireForm(m.id)}
                      >
                        <ExternalLink size={13} />
                        Questionnaire Link
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onOpenMeeting(m.id, 'settings')}
                    >
                      <Settings size={13} />
                      Settings & Questions
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onOpenMeeting(m.id, 'responses')}
                    >
                      {m.status === 'completed' ? <MessageSquare size={13} /> : <ClipboardList size={13} />}
                      {m.status === 'completed' ? 'Responses & Feedback' : 'Manage Meeting'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
