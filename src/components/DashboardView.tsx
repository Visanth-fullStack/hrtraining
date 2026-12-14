import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Link2,
  Plus,
  Settings,
  Users,
  Video,
} from 'lucide-react';
import { Teammate, TrainingMeeting } from '../types';
import {
  formatReadableDate,
  formatTime12h,
  getAudienceLabel,
  getStatusLabel,
  getTodayStr,
} from '../utils/dateUtils';

interface DashboardViewProps {
  teammates: Teammate[];
  meetings: TrainingMeeting[];
  onOpenMeeting: (meetingId: string, tab?: 'overview' | 'settings' | 'responses') => void;
  onOpenCreateModal: (prefill?: { attendeeIds?: string[]; title?: string; topic?: string; parentMeetingId?: string }) => void;
  onNavigateCalendar: () => void;
  onCopyLink: (link: string, label?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  teammates,
  meetings,
  onOpenMeeting,
  onOpenCreateModal,
  onNavigateCalendar,
  onCopyLink,
}) => {
  const today = getTodayStr();
  const teammateMap = new Map(teammates.map((t) => [t.id, t]));

  const todaysMeetings = meetings
    .filter((m) => m.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const upcomingMeetings = meetings
    .filter((m) => m.date > today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    .slice(0, 3);

  // Count submissions that do not have feedback yet
  const pendingReviewItems = meetings.flatMap((m) =>
    m.submissions
      .filter((sub) => !m.feedbacks[sub.teammateId] || m.feedbacks[sub.teammateId].outcome === 'pending')
      .map((sub) => ({
        meeting: m,
        teammate: teammateMap.get(sub.teammateId),
        submittedAt: sub.submittedAt,
      }))
  );

  // Teammates flagged for follow-up across latest feedbacks
  const followUpItems = meetings.flatMap((m) =>
    Object.values(m.feedbacks)
      .filter((fb) => fb.outcome === 'needs_followup')
      .map((fb) => ({
        meeting: m,
        feedback: fb,
        teammate: teammateMap.get(fb.teammateId),
      }))
  );

  const completedCount = meetings.filter((m) => m.status === 'completed').length;

  return (
    <div>
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Team Under Manager</div>
            <div className="kpi-value">{teammates.length}</div>
            <div className="kpi-hint">Active HR & People Ops teammates</div>
          </div>
          <div className="kpi-icon blue">
            <Users size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Today’s Meetings</div>
            <div className="kpi-value">{todaysMeetings.length}</div>
            <div className="kpi-hint">
              {todaysMeetings.filter((m) => m.status !== 'completed').length} remaining today
            </div>
          </div>
          <div className="kpi-icon indigo">
            <Calendar size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Pending Answer Reviews</div>
            <div className="kpi-value">{pendingReviewItems.length}</div>
            <div className="kpi-hint">Submitted replies awaiting feedback</div>
          </div>
          <div className="kpi-icon amber">
            <ClipboardCheck size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Follow-Ups Flagged</div>
            <div className="kpi-value">{followUpItems.length}</div>
            <div className="kpi-hint">{completedCount} trainings completed overall</div>
          </div>
          <div className="kpi-icon green">
            <CheckCircle2 size={21} />
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="dashboard-grid">
        {/* Left: Today's Day-to-Day Planner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Today’s Day-to-Day Planner</h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Your scheduled training meetings for {formatReadableDate(today)}
                </p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenCreateModal()}>
                <Plus size={15} />
                New Meeting
              </button>
            </div>

            <div className="card-body">
              {todaysMeetings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--text-muted)' }}>
                  No meetings scheduled for today. Click <strong>New Meeting</strong> to add one.
                </div>
              ) : (
                <div className="meeting-list">
                  {todaysMeetings.map((m) => {
                    const attendees = m.attendeeIds
                      .map((id) => teammateMap.get(id))
                      .filter(Boolean) as Teammate[];

                    return (
                      <div key={m.id} className="meeting-item">
                        <div className="meeting-item-top">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span className="meeting-time-pill">
                                <Clock size={13} />
                                {formatTime12h(m.startTime)} · {m.durationMinutes} min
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
                                {getAudienceLabel(m.audienceType, m.attendeeIds.length)}
                              </span>
                              <span
                                className={`badge ${
                                  m.status === 'completed'
                                    ? 'badge-green'
                                    : m.status === 'in_progress'
                                    ? 'badge-blue'
                                    : 'badge-gray'
                                }`}
                              >
                                {getStatusLabel(m.status)}
                              </span>
                            </div>
                            <div className="meeting-title">{m.title}</div>
                          </div>

                          <div className="avatar-stack" title={attendees.map((a) => a.name).join(', ')}>
                            {attendees.slice(0, 4).map((a) => (
                              <span
                                key={a.id}
                                className="avatar avatar-sm"
                                style={{ backgroundColor: a.avatarColor }}
                              >
                                {a.initials}
                              </span>
                            ))}
                            {attendees.length > 4 && (
                              <span className="avatar-overflow">+{attendees.length - 4}</span>
                            )}
                          </div>
                        </div>

                        <p className="meeting-topic">{m.topic}</p>

                        <div className="meeting-item-bottom">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                            <Video size={14} color="var(--primary)" />
                            <span style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {m.meetingLink}
                            </span>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '3px 7px' }}
                              onClick={() => onCopyLink(m.meetingLink, 'Meeting link copied')}
                            >
                              <Copy size={13} />
                            </button>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onOpenMeeting(m.id, 'settings')}
                            >
                              <Settings size={13} />
                              Settings ({m.questions.length} Qs)
                            </button>
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() =>
                                onOpenMeeting(m.id, m.status === 'completed' ? 'responses' : 'overview')
                              }
                            >
                              {m.status === 'completed' ? 'Share / Review' : 'Open Meeting'}
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Trainings */}
          <div className="card">
            <div className="card-header">
              <h3>Upcoming Schedule</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onNavigateCalendar}>
                Full Calendar <ArrowRight size={14} />
              </button>
            </div>
            <div className="card-body">
              {upcomingMeetings.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No upcoming sessions scheduled yet.</p>
              ) : (
                <div className="meeting-list">
                  {upcomingMeetings.map((m) => (
                    <div
                      key={m.id}
                      className="meeting-item"
                      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span className="badge badge-gray">{formatReadableDate(m.date)}</span>
                          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {formatTime12h(m.startTime)}
                          </span>
                          <span className="badge badge-indigo">
                            {getAudienceLabel(m.audienceType, m.attendeeIds.length)}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{m.title}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onOpenMeeting(m.id, 'overview')}
                      >
                        Manage
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Action Center */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Pending Answer Reviews */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Answers Awaiting Review</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Review responses & add individual feedback
                </p>
              </div>
              <span className="badge badge-amber">{pendingReviewItems.length} pending</span>
            </div>
            <div className="card-body">
              {pendingReviewItems.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={16} color="var(--success)" />
                  All submitted questionnaires have been reviewed!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pendingReviewItems.map((item) => {
                    if (!item.teammate) return null;
                    return (
                      <div
                        key={`${item.meeting.id}-${item.teammate.id}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-subtle)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <span
                            className="avatar avatar-md"
                            style={{ backgroundColor: item.teammate.avatarColor }}
                          >
                            {item.teammate.initials}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.teammate.name}</div>
                            <div
                              style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.meeting.title}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => onOpenMeeting(item.meeting.id, 'responses')}
                        >
                          Review
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Teammates Flagged for Follow-Up */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Needs Follow-Up Training</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Schedule 1-on-1 or small group coaching
                </p>
              </div>
              <span className="badge badge-red">{followUpItems.length}</span>
            </div>
            <div className="card-body">
              {followUpItems.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  No teammates currently flagged for follow-up.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {followUpItems.map((item) => {
                    if (!item.teammate) return null;
                    return (
                      <div
                        key={`${item.meeting.id}-${item.teammate.id}`}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          border: '1px solid var(--warning-border)',
                          background: '#fffdf7',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <span
                              className="avatar avatar-sm"
                              style={{ backgroundColor: item.teammate.avatarColor }}
                            >
                              {item.teammate.initials}
                            </span>
                            <div>
                              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.teammate.name}</div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                From: {item.meeting.title}
                              </div>
                            </div>
                          </div>
                          <AlertCircle size={16} color="var(--warning)" />
                        </div>
                        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          “{item.feedback.comment}”
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-warning-soft btn-sm"
                            onClick={() =>
                              onOpenCreateModal({
                                attendeeIds: [item.teammate!.id],
                                title: `Follow-Up 1-on-1: ${item.meeting.title}`,
                                topic: `Targeted coaching based on review feedback: ${item.feedback.comment}`,
                                parentMeetingId: item.meeting.id,
                              })
                            }
                          >
                            Schedule 1-on-1
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Shareable Questionnaire Tip */}
          <div className="notice-banner info">
            <Link2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Post-Training Workflow:</strong> Open any completed meeting, review its questions in{' '}
              <strong>Meeting Settings</strong>, and click <strong>Share Questionnaire with Teammates</strong> to
              generate a live form link.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
