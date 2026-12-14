import React, { useMemo, useState } from 'react';
import { Calendar, Check, Link2, Mail, Users, UserCheck, X } from 'lucide-react';
import { AudienceType, Teammate, TrainingMeeting } from '../types';
import { getTodayStr, slugifyMeetingLink } from '../utils/dateUtils';
import { buildQuestionnaireUrl } from '../data/seedData';

interface CreateMeetingModalProps {
  teammates: Teammate[];
  initialAttendeeIds?: string[];
  initialTitle?: string;
  initialTopic?: string;
  parentMeetingId?: string;
  onClose: () => void;
  onCreate: (meeting: TrainingMeeting) => void;
}

export const CreateMeetingModal: React.FC<CreateMeetingModalProps> = ({
  teammates,
  initialAttendeeIds,
  initialTitle = '',
  initialTopic = '',
  parentMeetingId,
  onClose,
  onCreate,
}) => {
  const isPreselectedIndividuals = Boolean(initialAttendeeIds && initialAttendeeIds.length > 0 && initialAttendeeIds.length < teammates.length);

  const [title, setTitle] = useState(initialTitle);
  const [topic, setTopic] = useState(initialTopic);
  const [date, setDate] = useState(getTodayStr());
  const [startTime, setStartTime] = useState('14:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [audienceScope, setAudienceScope] = useState<'whole_team' | 'selected'>(
    isPreselectedIndividuals ? 'selected' : 'whole_team'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    isPreselectedIndividuals ? initialAttendeeIds! : teammates.slice(0, 2).map((t) => t.id)
  );
  const [initialQuestion, setInitialQuestion] = useState('');
  const [error, setError] = useState('');

  const previewLink = useMemo(() => slugifyMeetingLink(title || 'hr-training'), [title]);

  const effectiveAttendeeIds =
    audienceScope === 'whole_team' ? teammates.map((t) => t.id) : selectedIds;

  const derivedAudienceType: AudienceType =
    audienceScope === 'whole_team'
      ? 'whole_team'
      : effectiveAttendeeIds.length === 1
      ? 'one_on_one'
      : 'small_group';

  const toggleTeammate = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a training meeting title.');
      return;
    }
    if (effectiveAttendeeIds.length === 0) {
      setError('Please select at least one teammate for this meeting.');
      return;
    }

    const id = `mtg-${Date.now().toString(36)}`;
    const newMeeting: TrainingMeeting = {
      id,
      title: title.trim(),
      topic: topic.trim() || 'Online HR training and skill calibration session.',
      date,
      startTime,
      durationMinutes,
      audienceType: derivedAudienceType,
      attendeeIds: effectiveAttendeeIds,
      meetingLink: previewLink,
      status: 'scheduled',
      gmailNotifiedAt: new Date().toISOString(),
      parentMeetingId,
      questionnaireShared: false,
      questionnaireLink: buildQuestionnaireUrl(id),
      questions: initialQuestion.trim()
        ? [{ id: `q-${Date.now()}`, text: initialQuestion.trim(), required: true }]
        : [],
      submissions: [],
      feedbacks: {},
    };

    onCreate(newMeeting);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{parentMeetingId ? 'Schedule Follow-Up Training' : 'Schedule New Training Meeting'}</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
              Create an online session for the whole team or selected teammates.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="notice-banner warning">{error}</div>}

            <div className="form-group">
              <label className="form-label">Training Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Empathy in Employee Exit Interviews"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Agenda / Session Description</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Key topics, goals, or follow-up areas to cover during this online session..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input
                  type="time"
                  className="form-input"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Duration</label>
                <select
                  className="form-select"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                >
                  <option value={15}>15 mins</option>
                  <option value={30}>30 mins</option>
                  <option value={45}>45 mins</option>
                  <option value={60}>60 mins</option>
                  <option value={90}>90 mins</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Who should attend?</label>
              <div className="audience-toggle">
                <button
                  type="button"
                  className={`audience-option ${audienceScope === 'whole_team' ? 'selected' : ''}`}
                  onClick={() => setAudienceScope('whole_team')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5 }}>
                    <Users size={16} color="var(--primary)" />
                    Whole Team ({teammates.length} Teammates)
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Includes everyone under your management
                  </div>
                </button>

                <button
                  type="button"
                  className={`audience-option ${audienceScope === 'selected' ? 'selected' : ''}`}
                  onClick={() => setAudienceScope('selected')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5 }}>
                    <UserCheck size={16} color="var(--indigo)" />
                    1-on-1 or Specific Teammates
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Pick 1 person or 2–3 teammates
                  </div>
                </button>
              </div>
            </div>

            {audienceScope === 'selected' && (
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">
                    Select Teammates ({selectedIds.length} selected —{' '}
                    {selectedIds.length === 1 ? '1-on-1 Call' : selectedIds.length > 1 ? 'Small Group Call' : 'None'})
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setSelectedIds([])}
                  >
                    Clear
                  </button>
                </div>
                <div className="teammate-picker-grid">
                  {teammates.map((tm) => {
                    const isSelected = selectedIds.includes(tm.id);
                    return (
                      <button
                        key={tm.id}
                        type="button"
                        className={`teammate-chip ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleTeammate(tm.id)}
                      >
                        <span
                          className="avatar avatar-sm"
                          style={{ backgroundColor: tm.avatarColor }}
                        >
                          {tm.initials}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                            {tm.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {tm.role}
                          </div>
                        </div>
                        {isSelected && <Check size={15} color="var(--primary)" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Quick First Question (Optional — can add more in Meeting Settings)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., What is one key takeaway you will apply this week?"
                value={initialQuestion}
                onChange={(e) => setInitialQuestion(e.target.value)}
              />
            </div>

            <div className="link-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Link2 size={15} color="var(--primary)" />
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Meeting Link:</span>
                <code>{previewLink}</code>
              </div>
              <span className="badge badge-blue">Auto-generated</span>
            </div>

            <div className="notice-banner info">
              <Mail size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Gmail Notification:</strong> All <strong>{effectiveAttendeeIds.length}</strong> included{' '}
                {effectiveAttendeeIds.length === 1 ? 'teammate' : 'teammates'} will automatically receive a Gmail
                notification with the calendar invite and online meeting link.
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Calendar size={15} />
              Create Meeting & Notify Team
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
