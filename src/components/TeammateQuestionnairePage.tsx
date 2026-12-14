import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Send,
  UserCheck,
} from 'lucide-react';
import { Teammate, TrainingManager, TrainingMeeting } from '../types';
import { formatReadableDate, formatTime12h } from '../utils/dateUtils';

interface TeammateQuestionnairePageProps {
  meeting?: TrainingMeeting;
  manager: TrainingManager;
  teammates: Teammate[];
  onSubmitAnswers: (meetingId: string, teammateId: string, answers: Record<string, string>) => void;
  onBackToPortal: (meetingId?: string) => void;
}

export const TeammateQuestionnairePage: React.FC<TeammateQuestionnairePageProps> = ({
  meeting,
  manager,
  teammates,
  onSubmitAnswers,
  onBackToPortal,
}) => {
  const teammateMap = useMemo(() => new Map(teammates.map((t) => [t.id, t])), [teammates]);

  const invitedTeammates = useMemo(() => {
    if (!meeting) return [];
    return meeting.attendeeIds
      .map((id) => teammateMap.get(id))
      .filter(Boolean) as Teammate[];
  }, [meeting, teammateMap]);

  const submittedIds = useMemo(
    () => new Set(meeting?.submissions.map((s) => s.teammateId) || []),
    [meeting]
  );

  const defaultSelectedId = useMemo(() => {
    const firstPending = invitedTeammates.find((t) => !submittedIds.has(t.id));
    return firstPending?.id || invitedTeammates[0]?.id || '';
  }, [invitedTeammates, submittedIds]);

  const [selectedTeammateId, setSelectedTeammateId] = useState<string>(defaultSelectedId);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [justSubmittedFor, setJustSubmittedFor] = useState<string | null>(null);

  if (!meeting) {
    return (
      <div className="questionnaire-page">
        <div className="questionnaire-container">
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 40 }}>
              <h2>Questionnaire Not Found</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 8, marginBottom: 20 }}>
                This training questionnaire link is invalid or the demo data was reset.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => onBackToPortal()}>
                <ArrowLeft size={15} /> Back to Training Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeTeammate = teammateMap.get(selectedTeammateId);
  const existingSubmission = meeting.submissions.find((s) => s.teammateId === selectedTeammateId);

  const handleTeammateChange = (tid: string) => {
    setSelectedTeammateId(tid);
    setJustSubmittedFor(null);
    setError('');
    const prevSub = meeting.submissions.find((s) => s.teammateId === tid);
    setAnswers(prevSub ? { ...prevSub.answers } : {});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeammateId) {
      setError('Please select your name from the teammate list.');
      return;
    }

    for (const q of meeting.questions) {
      if (q.required && !(answers[q.id] || '').trim()) {
        setError('Please answer all required questions before submitting.');
        return;
      }
    }

    onSubmitAnswers(meeting.id, selectedTeammateId, answers);
    setJustSubmittedFor(activeTeammate?.name || 'Teammate');
    setError('');
  };

  return (
    <div className="questionnaire-page">
      <div className="questionnaire-container">
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onBackToPortal(meeting.id)}
          >
            <ArrowLeft size={15} />
            Back to Manager Portal (Review Answers)
          </button>
          <span className="badge badge-blue">
            <ClipboardList size={13} /> Post-Training Teammate Form
          </span>
        </div>

        {/* Header Card */}
        <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-gray">
                <Calendar size={12} /> {formatReadableDate(meeting.date)}
              </span>
              <span className="meeting-time-pill">
                <Clock size={12} /> {formatTime12h(meeting.startTime)}
              </span>
              <span className="badge badge-indigo">Trainer: {manager.name}</span>
            </div>
            <h1 style={{ fontSize: 23 }}>{meeting.title}</h1>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{meeting.topic}</p>
          </div>
        </div>

        {justSubmittedFor ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 999,
                  background: 'var(--success-soft)',
                  color: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle2 size={30} />
              </div>
              <h2>Thank you, {justSubmittedFor}!</h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 460 }}>
                Your training responses have been submitted to <strong>{manager.name}</strong> for review and
                individual feedback.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setJustSubmittedFor(null);
                    setAnswers({});
                  }}
                >
                  Submit Another Teammate
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onBackToPortal(meeting.id)}
                >
                  View in Manager Portal
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Teammate Selector */}
            <div className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <UserCheck size={16} color="var(--primary)" />
                  Select Your Name (Invited Teammate) *
                </label>
                <select
                  className="form-select"
                  value={selectedTeammateId}
                  onChange={(e) => handleTeammateChange(e.target.value)}
                >
                  {invitedTeammates.map((tm) => {
                    const already = submittedIds.has(tm.id);
                    return (
                      <option key={tm.id} value={tm.id}>
                        {tm.name} — {tm.role} {already ? '(Already Submitted — Edit Reply)' : '(Pending)'}
                      </option>
                    );
                  })}
                </select>
                {existingSubmission && (
                  <div className="notice-banner info">
                    You already submitted a reply on{' '}
                    {new Date(existingSubmission.submittedAt).toLocaleString()}. Submitting again will update your
                    answers.
                  </div>
                )}
              </div>
            </div>

            {error && <div className="notice-banner warning">{error}</div>}

            {/* Questions */}
            {meeting.questions.length === 0 ? (
              <div className="card">
                <div className="card-body">
                  <p style={{ color: 'var(--text-muted)' }}>
                    No questions have been added to this meeting yet.
                  </p>
                </div>
              </div>
            ) : (
              meeting.questions.map((q, index) => (
                <div key={q.id} className="card">
                  <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                      <label className="form-label" style={{ fontSize: 14.5, lineHeight: 1.4 }}>
                        <span style={{ color: 'var(--primary)', marginRight: 6 }}>Q{index + 1}.</span>
                        {q.text}
                        {q.required && <span style={{ color: 'var(--danger)', marginLeft: 4 }}>*</span>}
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      className="form-textarea"
                      placeholder="Write your answer here..."
                      value={answers[q.id] || ''}
                      onChange={(e) => {
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                        setError('');
                      }}
                    />
                  </div>
                </div>
              ))
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={meeting.questions.length === 0}
                style={{ padding: '11px 22px', fontSize: 14.5 }}
              >
                <Send size={15} />
                Submit Questionnaire Answers
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
