import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Link2,
  Mail,
  MessageSquare,
  Plus,
  Save,
  Send,
  Settings,
  Trash2,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import {
  AudienceType,
  FeedbackOutcome,
  MeetingStatus,
  Question,
  Teammate,
  TrainingMeeting,
} from '../types';
import {
  formatReadableDate,
  formatTime12h,
  getAudienceLabel,
  getStatusLabel,
} from '../utils/dateUtils';
import { buildQuestionnaireUrl } from '../data/seedData';

interface MeetingDetailViewProps {
  meeting: TrainingMeeting;
  teammates: Teammate[];
  initialTab?: 'overview' | 'settings' | 'responses';
  onBack: () => void;
  onUpdateMeeting: (updated: TrainingMeeting) => void;
  onShareQuestionnaire: (meetingId: string) => void;
  onSaveFeedback: (
    meetingId: string,
    teammateId: string,
    comment: string,
    outcome: FeedbackOutcome
  ) => void;
  onScheduleFollowUp: (prefill: {
    attendeeIds: string[];
    title: string;
    topic: string;
    parentMeetingId: string;
  }) => void;
  onOpenQuestionnaireForm: (meetingId: string) => void;
  onCopyLink: (link: string, label?: string) => void;
}

const PRESET_QUESTIONS = [
  'What was your single biggest takeaway from this training?',
  'Which step or policy from this session still feels unclear or needs more practice?',
  'How will you apply what we covered in your day-to-day HR tasks this week?',
];

export const MeetingDetailView: React.FC<MeetingDetailViewProps> = ({
  meeting,
  teammates,
  initialTab = 'overview',
  onBack,
  onUpdateMeeting,
  onShareQuestionnaire,
  onSaveFeedback,
  onScheduleFollowUp,
  onOpenQuestionnaireForm,
  onCopyLink,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'responses'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, meeting.id]);

  const teammateMap = new Map(teammates.map((t) => [t.id, t]));
  const attendees = meeting.attendeeIds
    .map((id) => teammateMap.get(id))
    .filter(Boolean) as Teammate[];

  // Settings form state
  const [editTitle, setEditTitle] = useState(meeting.title);
  const [editTopic, setEditTopic] = useState(meeting.topic);
  const [editDate, setEditDate] = useState(meeting.date);
  const [editTime, setEditTime] = useState(meeting.startTime);
  const [editDuration, setEditDuration] = useState(meeting.durationMinutes);
  const [editAttendeeIds, setEditAttendeeIds] = useState<string[]>(meeting.attendeeIds);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionRequired, setNewQuestionRequired] = useState(true);
  const [editingQId, setEditingQId] = useState<string | null>(null);
  const [editingQText, setEditingQText] = useState('');
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Feedback state per teammate
  const [draftFeedbacks, setDraftFeedbacks] = useState<
    Record<string, { comment: string; outcome: FeedbackOutcome }>
  >({});
  const [selectedFollowUpIds, setSelectedFollowUpIds] = useState<string[]>([]);

  useEffect(() => {
    setEditTitle(meeting.title);
    setEditTopic(meeting.topic);
    setEditDate(meeting.date);
    setEditTime(meeting.startTime);
    setEditDuration(meeting.durationMinutes);
    setEditAttendeeIds(meeting.attendeeIds);

    const initialDrafts: Record<string, { comment: string; outcome: FeedbackOutcome }> = {};
    meeting.attendeeIds.forEach((tid) => {
      const existing = meeting.feedbacks[tid];
      initialDrafts[tid] = {
        comment: existing?.comment || '',
        outcome: existing?.outcome || 'pending',
      };
    });
    setDraftFeedbacks(initialDrafts);

    const flagged = Object.values(meeting.feedbacks)
      .filter((fb) => fb.outcome === 'needs_followup')
      .map((fb) => fb.teammateId);
    setSelectedFollowUpIds(flagged);
  }, [meeting]);

  const handleStatusChange = (status: MeetingStatus) => {
    onUpdateMeeting({ ...meeting, status });
  };

  const handleSaveGeneralSettings = () => {
    if (!editTitle.trim() || editAttendeeIds.length === 0) return;
    const derivedAudience: AudienceType =
      editAttendeeIds.length === teammates.length
        ? 'whole_team'
        : editAttendeeIds.length === 1
        ? 'one_on_one'
        : 'small_group';

    onUpdateMeeting({
      ...meeting,
      title: editTitle.trim(),
      topic: editTopic.trim(),
      date: editDate,
      startTime: editTime,
      durationMinutes: editDuration,
      attendeeIds: editAttendeeIds,
      audienceType: derivedAudience,
    });
    setSettingsSavedMsg('Meeting settings updated.');
    setTimeout(() => setSettingsSavedMsg(''), 2500);
  };

  const toggleEditAttendee = (id: string) => {
    setEditAttendeeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddQuestion = (textToAdd?: string) => {
    const clean = (textToAdd ?? newQuestionText).trim();
    if (!clean) return;
    const newQ: Question = {
      id: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      text: clean,
      required: newQuestionRequired,
    };
    onUpdateMeeting({
      ...meeting,
      questions: [...meeting.questions, newQ],
    });
    if (!textToAdd) setNewQuestionText('');
  };

  const handleDeleteQuestion = (qId: string) => {
    onUpdateMeeting({
      ...meeting,
      questions: meeting.questions.filter((q) => q.id !== qId),
    });
  };

  const handleMoveQuestion = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= meeting.questions.length) return;
    const copy = [...meeting.questions];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onUpdateMeeting({ ...meeting, questions: copy });
  };

  const handleSaveQuestionEdit = (qId: string) => {
    if (!editingQText.trim()) return;
    onUpdateMeeting({
      ...meeting,
      questions: meeting.questions.map((q) =>
        q.id === qId ? { ...q, text: editingQText.trim() } : q
      ),
    });
    setEditingQId(null);
    setEditingQText('');
  };

  const toggleFollowUpSelect = (teammateId: string) => {
    setSelectedFollowUpIds((prev) =>
      prev.includes(teammateId) ? prev.filter((id) => id !== teammateId) : [...prev, teammateId]
    );
  };

  const handleTriggerFollowUp = (ids: string[]) => {
    if (ids.length === 0) return;
    const names = ids.map((id) => teammateMap.get(id)?.name).filter(Boolean).join(', ');
    const notesSummary = ids
      .map((id) => {
        const tm = teammateMap.get(id);
        const fb = meeting.feedbacks[id];
        return fb?.comment ? `${tm?.name}: ${fb.comment}` : null;
      })
      .filter(Boolean)
      .join(' | ');

    onScheduleFollowUp({
      attendeeIds: ids,
      title: `Follow-Up ${ids.length === 1 ? '1-on-1' : 'Group'} Session: ${meeting.title}`,
      topic: notesSummary
        ? `Follow-up training for ${names}. Review notes: ${notesSummary}`
        : `Targeted follow-up training for ${names} following ${meeting.title}.`,
      parentMeetingId: meeting.id,
    });
  };

  const questionnaireLink = meeting.questionnaireLink || buildQuestionnaireUrl(meeting.id);
  const submissionMap = new Map(meeting.submissions.map((s) => [s.teammateId, s]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Back + Top Header Card */}
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ paddingLeft: 0, marginBottom: 6 }}
                onClick={onBack}
              >
                <ArrowLeft size={15} />
                Back to Meetings
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="badge badge-gray">
                  <Calendar size={12} /> {formatReadableDate(meeting.date)}
                </span>
                <span className="meeting-time-pill">
                  <Clock size={12} /> {formatTime12h(meeting.startTime)} · {meeting.durationMinutes} min
                </span>
                <span
                  className={`badge ${
                    meeting.audienceType === 'whole_team'
                      ? 'badge-blue'
                      : meeting.audienceType === 'one_on_one'
                      ? 'badge-amber'
                      : 'badge-indigo'
                  }`}
                >
                  <Users size={12} /> {getAudienceLabel(meeting.audienceType, meeting.attendeeIds.length)}
                </span>
              </div>
              <h2 style={{ fontSize: 21 }}>{meeting.title}</h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4, maxWidth: 760 }}>
                {meeting.topic}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
                {(['scheduled', 'in_progress', 'completed'] as MeetingStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`btn btn-sm ${
                      meeting.status === st
                        ? st === 'completed'
                          ? 'btn-success'
                          : 'btn-primary'
                        : 'btn-secondary'
                    }`}
                    onClick={() => handleStatusChange(st)}
                  >
                    {getStatusLabel(st)}
                  </button>
                ))}
              </div>
              {meeting.gmailNotifiedAt && (
                <span className="badge badge-green">
                  <Mail size={12} /> Gmail invite sent to {meeting.attendeeIds.length}{' '}
                  {meeting.attendeeIds.length === 1 ? 'teammate' : 'teammates'}
                </span>
              )}
            </div>
          </div>

          {/* Meeting Link + Share Questionnaire CTA Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 12,
              paddingTop: 12,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div className="link-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Video size={15} color="var(--primary)" />
                <span style={{ fontWeight: 600 }}>Call Link:</span>
                <code>{meeting.meetingLink}</code>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onCopyLink(meeting.meetingLink, 'Online meeting link copied')}
              >
                <Copy size={13} /> Copy
              </button>
            </div>

            {meeting.questionnaireShared ? (
              <div className="link-box" style={{ background: 'var(--success-soft)', borderColor: 'var(--success-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Link2 size={15} color="var(--success)" />
                  <span style={{ fontWeight: 600, color: '#065f46' }}>Questionnaire Link:</span>
                  <code style={{ color: '#047857' }}>{questionnaireLink}</code>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onCopyLink(questionnaireLink, 'Questionnaire link copied')}
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => onOpenQuestionnaireForm(meeting.id)}
                  >
                    <ExternalLink size={13} /> Open Form
                  </button>
                </div>
              </div>
            ) : (
              <div className="link-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ClipboardList size={15} color="var(--text-muted)" />
                  <span>
                    <strong>{meeting.questions.length}</strong>{' '}
                    {meeting.questions.length === 1 ? 'question' : 'questions'} ready in Settings
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={meeting.questions.length === 0}
                  onClick={() => onShareQuestionnaire(meeting.id)}
                  title={meeting.questions.length === 0 ? 'Add at least 1 question in Settings first' : ''}
                >
                  <Send size={13} />
                  Share Questionnaire with Teammates
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Users size={15} />
          Overview & Attendees ({attendees.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={15} />
          Meeting Settings & Questions ({meeting.questions.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'responses' ? 'active' : ''}`}
          onClick={() => setActiveTab('responses')}
        >
          <MessageSquare size={15} />
          Responses & Feedback ({meeting.submissions.length}/{attendees.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & ATTENDEES */}
      {activeTab === 'overview' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Invited Teammates ({attendees.length})</h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                All invited teammates receive Gmail notifications for the meeting link and post-training questionnaire.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('settings')}
            >
              Edit Attendees / Questions
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Teammate</th>
                  <th>Role & Department</th>
                  <th>Gmail Notification</th>
                  <th>Questionnaire Reply</th>
                  <th>Manager Outcome</th>
                </tr>
              </thead>
              <tbody>
                {attendees.map((tm) => {
                  const sub = submissionMap.get(tm.id);
                  const fb = meeting.feedbacks[tm.id];
                  return (
                    <tr key={tm.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="avatar avatar-md" style={{ backgroundColor: tm.avatarColor }}>
                            {tm.initials}
                          </span>
                          <div>
                            <div style={{ fontWeight: 600 }}>{tm.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tm.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{tm.role}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tm.department}</div>
                      </td>
                      <td>
                        <span className="badge badge-green">
                          <Check size={12} /> Notified
                        </span>
                      </td>
                      <td>
                        {sub ? (
                          <span className="badge badge-blue">Submitted</span>
                        ) : meeting.questionnaireShared ? (
                          <span className="badge badge-amber">Awaiting Reply</span>
                        ) : (
                          <span className="badge badge-gray">Not Shared Yet</span>
                        )}
                      </td>
                      <td>
                        {fb?.outcome === 'proficient' ? (
                          <span className="badge badge-green">Proficient</span>
                        ) : fb?.outcome === 'needs_followup' ? (
                          <span className="badge badge-red">Further Training Needed</span>
                        ) : (
                          <span className="badge badge-gray">Pending Review</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MEETING SETTINGS & QUESTIONNAIRE BUILDER */}
      {activeTab === 'settings' && (
        <div className="dashboard-grid">
          {/* Questionnaire Builder (Questions Only) */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Post-Training Questionnaire (Questions Only)</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Add questions only—no preset answers. Share the link with teammates once training is done.
                </p>
              </div>
              <span className="badge badge-blue">{meeting.questions.length} Questions</span>
            </div>

            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {meeting.questions.length === 0 ? (
                <div className="notice-banner warning">
                  <AlertCircle size={17} />
                  <div>No questions added yet. Add at least one question below before sharing with teammates.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {meeting.questions.map((q, index) => (
                    <div
                      key={q.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="badge badge-indigo">Q{index + 1}</span>
                          {q.required && <span className="badge badge-gray">Required</span>}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: 4 }}
                            disabled={index === 0}
                            onClick={() => handleMoveQuestion(index, -1)}
                            title="Move up"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: 4 }}
                            disabled={index === meeting.questions.length - 1}
                            onClick={() => handleMoveQuestion(index, 1)}
                            title="Move down"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: 4 }}
                            onClick={() => {
                              setEditingQId(q.id);
                              setEditingQText(q.text);
                            }}
                            title="Edit question"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-sm"
                            style={{ padding: 4 }}
                            onClick={() => handleDeleteQuestion(q.id)}
                            title="Remove question"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {editingQId === q.id ? (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input
                            type="text"
                            className="form-input"
                            value={editingQText}
                            onChange={(e) => setEditingQText(e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleSaveQuestionEdit(q.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingQId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>
                          {q.text}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add Question Box */}
              <div
                style={{
                  padding: 14,
                  borderRadius: 11,
                  border: '1.5px dashed var(--border-strong)',
                  background: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <label className="form-label">Add a New Question</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Type a question for teammates to answer after training..."
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddQuestion();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleAddQuestion()}
                    disabled={!newQuestionText.trim()}
                  >
                    <Plus size={15} /> Add
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newQuestionRequired}
                      onChange={(e) => setNewQuestionRequired(e.target.checked)}
                    />
                    Required response
                  </label>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {PRESET_QUESTIONS.map((pq, i) => (
                      <button
                        key={i}
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: 11.5, border: '1px solid var(--border-color)' }}
                        onClick={() => handleAddQuestion(pq)}
                      >
                        + Preset {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Share Questionnaire Footer */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: meeting.questionnaireShared ? 'var(--success-soft)' : 'var(--primary-soft)',
                  border: `1px solid ${meeting.questionnaireShared ? 'var(--success-border)' : 'var(--primary-border)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    {meeting.questionnaireShared
                      ? 'Questionnaire Link is Active & Shared!'
                      : 'Ready to collect teammate responses?'}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {meeting.questionnaireShared
                      ? 'Teammates can open this link to submit their answers.'
                      : 'Creates a dedicated questionnaire link and notifies all attendees in Gmail.'}
                  </div>
                </div>

                {meeting.questionnaireShared ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onCopyLink(questionnaireLink, 'Questionnaire link copied')}
                    >
                      <Copy size={13} /> Copy Link
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => onOpenQuestionnaireForm(meeting.id)}
                    >
                      <ExternalLink size={13} /> Open Questionnaire UI
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={meeting.questions.length === 0}
                    onClick={() => onShareQuestionnaire(meeting.id)}
                  >
                    <Send size={14} />
                    Share Questionnaire with Teammates
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* General Meeting Settings & Attendees Editor */}
          <div className="card">
            <div className="card-header">
              <h3>General Meeting Settings</h3>
              {settingsSavedMsg && <span className="badge badge-green">{settingsSavedMsg}</span>}
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Meeting Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Topic / Agenda</label>
                <textarea
                  rows={2}
                  className="form-textarea"
                  value={editTopic}
                  onChange={(e) => setEditTopic(e.target.value)}
                />
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <select
                    className="form-select"
                    value={editDuration}
                    onChange={(e) => setEditDuration(Number(e.target.value))}
                  >
                    <option value={15}>15m</option>
                    <option value={30}>30m</option>
                    <option value={45}>45m</option>
                    <option value={60}>60m</option>
                    <option value={90}>90m</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Attendees ({editAttendeeIds.length} selected)</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditAttendeeIds(teammates.map((t) => t.id))}
                    >
                      Select Whole Team
                    </button>
                  </div>
                </div>
                <div className="teammate-picker-grid">
                  {teammates.map((tm) => {
                    const selected = editAttendeeIds.includes(tm.id);
                    return (
                      <button
                        key={tm.id}
                        type="button"
                        className={`teammate-chip ${selected ? 'selected' : ''}`}
                        onClick={() => toggleEditAttendee(tm.id)}
                      >
                        <span className="avatar avatar-sm" style={{ backgroundColor: tm.avatarColor }}>
                          {tm.initials}
                        </span>
                        <span style={{ fontSize: 12.5, fontWeight: 600, flex: 1 }}>{tm.name}</span>
                        {selected && <Check size={14} color="var(--primary)" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveGeneralSettings}
                disabled={!editTitle.trim() || editAttendeeIds.length === 0}
              >
                <Save size={15} />
                Save Meeting Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RESPONSES & FEEDBACK */}
      {activeTab === 'responses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Shareable Link Banner or Prompt */}
          {!meeting.questionnaireShared ? (
            <div className="notice-banner warning" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertCircle size={18} />
                <div>
                  <strong>Questionnaire not shared yet.</strong> Configure your questions in Meeting Settings and click{' '}
                  <strong>Share Questionnaire with Teammates</strong> so teammates can submit answers.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('settings')}
                >
                  Edit Questions ({meeting.questions.length})
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={meeting.questions.length === 0}
                  onClick={() => onShareQuestionnaire(meeting.id)}
                >
                  <Send size={13} /> Share Now
                </button>
              </div>
            </div>
          ) : (
            <div className="notice-banner success" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Link2 size={18} />
                <div>
                  <strong>Questionnaire Link Active:</strong> Teammates can open the form link to submit their responses.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onCopyLink(questionnaireLink, 'Questionnaire link copied')}
                >
                  <Copy size={13} /> Copy Link
                </button>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => onOpenQuestionnaireForm(meeting.id)}
                >
                  <ExternalLink size={13} /> Open Questionnaire Link
                </button>
              </div>
            </div>
          )}

          {/* Group Follow-Up Action Bar */}
          <div className="card">
            <div
              className="card-body"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                padding: '14px 18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>
                  Submissions: {meeting.submissions.length} / {attendees.length}
                </span>
                <span className="badge badge-green">
                  {Object.values(meeting.feedbacks).filter((f) => f.outcome === 'proficient').length} Proficient
                </span>
                <span className="badge badge-red">
                  {Object.values(meeting.feedbacks).filter((f) => f.outcome === 'needs_followup').length} Further Training Needed
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {selectedFollowUpIds.length} selected for follow-up
                </span>
                <button
                  type="button"
                  className="btn btn-warning-soft btn-sm"
                  disabled={selectedFollowUpIds.length === 0}
                  onClick={() => handleTriggerFollowUp(selectedFollowUpIds)}
                >
                  <UserPlus size={14} />
                  Schedule Follow-Up Call ({selectedFollowUpIds.length})
                </button>
              </div>
            </div>
          </div>

          {/* Teammate Answers & Manager Feedback Cards */}
          {attendees.map((tm) => {
            const sub = submissionMap.get(tm.id);
            const savedFb = meeting.feedbacks[tm.id];
            const draft = draftFeedbacks[tm.id] || {
              comment: savedFb?.comment || '',
              outcome: savedFb?.outcome || 'pending',
            };
            const isCheckedForFollowUp = selectedFollowUpIds.includes(tm.id);

            return (
              <div key={tm.id} className="card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <input
                      type="checkbox"
                      checked={isCheckedForFollowUp}
                      onChange={() => toggleFollowUpSelect(tm.id)}
                      title="Select for follow-up training call"
                      style={{ width: 16, height: 16, cursor: 'pointer' }}
                    />
                    <span className="avatar avatar-md" style={{ backgroundColor: tm.avatarColor }}>
                      {tm.initials}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{tm.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {tm.role} · {tm.department}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {sub ? (
                      <span className="badge badge-blue">
                        Replied {new Date(sub.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    ) : (
                      <span className="badge badge-gray">No Reply Yet</span>
                    )}

                    {savedFb?.outcome === 'proficient' && (
                      <span className="badge badge-green">
                        <CheckCircle2 size={12} /> Proficient
                      </span>
                    )}
                    {savedFb?.outcome === 'needs_followup' && (
                      <span className="badge badge-red">
                        <AlertCircle size={12} /> Further Training Needed
                      </span>
                    )}
                  </div>
                </div>

                <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
                  {/* Left: Teammate's Answers */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                      Teammate Responses
                    </div>
                    {!sub ? (
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '14px', background: 'var(--bg-subtle)', borderRadius: 9 }}>
                        {meeting.questionnaireShared
                          ? 'Waiting for this teammate to submit via the questionnaire link.'
                          : 'Share the questionnaire link so this teammate can submit their answers.'}
                      </div>
                    ) : (
                      meeting.questions.map((q, idx) => (
                        <div
                          key={q.id}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 9,
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border-color)',
                          }}
                        >
                          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                            Q{idx + 1}. {q.text}
                          </div>
                          <div style={{ fontSize: 13.5, color: 'var(--text-primary)', lineHeight: 1.45 }}>
                            {sub.answers[q.id] || <em style={{ color: 'var(--text-muted)' }}>No answer provided</em>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Right: Manager Review & Feedback */}
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 11,
                      background: '#fafcff',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      alignSelf: 'start',
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                      Training Manager Feedback
                    </div>

                    <div className="form-group">
                      <label className="form-label">Assessment Outcome</label>
                      <select
                        className="form-select"
                        value={draft.outcome}
                        onChange={(e) =>
                          setDraftFeedbacks((prev) => ({
                            ...prev,
                            [tm.id]: { ...draft, outcome: e.target.value as FeedbackOutcome },
                          }))
                        }
                      >
                        <option value="pending">Pending Review</option>
                        <option value="proficient">Completed / Proficient</option>
                        <option value="needs_followup">Further Training Needed</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Feedback Notes</label>
                      <textarea
                        rows={3}
                        className="form-textarea"
                        placeholder="Write personalized feedback, strengths, or areas to improve..."
                        value={draft.comment}
                        onChange={(e) =>
                          setDraftFeedbacks((prev) => ({
                            ...prev,
                            [tm.id]: { ...draft, comment: e.target.value },
                          }))
                        }
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          onSaveFeedback(meeting.id, tm.id, draft.comment, draft.outcome);
                          if (draft.outcome === 'needs_followup' && !isCheckedForFollowUp) {
                            setSelectedFollowUpIds((prev) => [...prev, tm.id]);
                          }
                        }}
                      >
                        <Save size={13} /> Save Feedback
                      </button>

                      {draft.outcome === 'needs_followup' && (
                        <button
                          type="button"
                          className="btn btn-warning-soft btn-sm"
                          onClick={() => handleTriggerFollowUp([tm.id])}
                        >
                          <UserPlus size={13} /> Schedule 1-on-1
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
