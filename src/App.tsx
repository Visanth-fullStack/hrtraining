import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Plus,
  RotateCcw,
  Users,
} from 'lucide-react';
import {
  FeedbackOutcome,
  PortalNotification,
  TrainingMeeting,
} from './types';
import {
  buildQuestionnaireUrl,
  createInitialMeetings,
  INITIAL_TEAMMATES,
  TRAINING_MANAGER,
} from './data/seedData';
import { DashboardView } from './components/DashboardView';
import { CalendarView } from './components/CalendarView';
import { MeetingsListView } from './components/MeetingsListView';
import { MeetingDetailView } from './components/MeetingDetailView';
import { TeamRosterView } from './components/TeamRosterView';
import { CreateMeetingModal } from './components/CreateMeetingModal';
import { TeammateQuestionnairePage } from './components/TeammateQuestionnairePage';

const STORAGE_KEY = 'justgroup_hr_training_demo_v1';

type ActiveSection = 'dashboard' | 'calendar' | 'meetings' | 'team';

function parseQuestionnaireHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#\/questionnaire\/([^/?#]+)/);
  return match ? match[1] : null;
}

export function App() {
  const [meetings, setMeetings] = useState<TrainingMeeting[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to seeded data
    }
    return createInitialMeetings();
  });

  const teammates = INITIAL_TEAMMATES;
  const manager = TRAINING_MANAGER;

  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [selectedMeetingTab, setSelectedMeetingTab] = useState<'overview' | 'settings' | 'responses'>('overview');
  const [questionnaireRouteId, setQuestionnaireRouteId] = useState<string | null>(() =>
    parseQuestionnaireHash()
  );

  const [createModalPrefill, setCreateModalPrefill] = useState<{
    attendeeIds?: string[];
    title?: string;
    topic?: string;
    parentMeetingId?: string;
  } | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [toasts, setToasts] = useState<PortalNotification[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings));
    } catch {
      // Ignore storage quota issues in demo
    }
  }, [meetings]);

  useEffect(() => {
    const onHashChange = () => {
      setQuestionnaireRouteId(parseQuestionnaireHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pushToast = (title: string, detail: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, detail, timestamp: new Date().toISOString() }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleCopyLink = (link: string, label = 'Link copied to clipboard') => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    pushToast(label, link);
  };

  const handleOpenMeeting = (
    meetingId: string,
    tab: 'overview' | 'settings' | 'responses' = 'overview'
  ) => {
    setSelectedMeetingId(meetingId);
    setSelectedMeetingTab(tab);
    setActiveSection('meetings');
  };

  const handleOpenCreateModal = (prefill?: {
    attendeeIds?: string[];
    title?: string;
    topic?: string;
    parentMeetingId?: string;
  }) => {
    setCreateModalPrefill(prefill || null);
    setIsCreateModalOpen(true);
  };

  const handleCreateMeeting = (newMeeting: TrainingMeeting) => {
    setMeetings((prev) => [newMeeting, ...prev]);
    setIsCreateModalOpen(false);
    setCreateModalPrefill(null);
    setSelectedMeetingId(newMeeting.id);
    setSelectedMeetingTab('overview');
    setActiveSection('meetings');

    pushToast(
      'Training Meeting Scheduled',
      `Gmail notification with meeting link sent to ${newMeeting.attendeeIds.length} ${
        newMeeting.attendeeIds.length === 1 ? 'teammate' : 'teammates'
      }.`
    );
  };

  const handleUpdateMeeting = (updated: TrainingMeeting) => {
    setMeetings((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleShareQuestionnaire = (meetingId: string) => {
    const link = buildQuestionnaireUrl(meetingId);
    let attendeeCount = 0;
    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        attendeeCount = m.attendeeIds.length;
        return {
          ...m,
          status: 'completed',
          questionnaireShared: true,
          questionnaireLink: link,
          questionnaireSharedAt: new Date().toISOString(),
        };
      })
    );
    pushToast(
      'Questionnaire Shared with Teammates',
      `Questionnaire link created and all ${attendeeCount} teammates have been notified in Gmail.`
    );
  };

  const handleSaveFeedback = (
    meetingId: string,
    teammateId: string,
    comment: string,
    outcome: FeedbackOutcome
  ) => {
    const tmName = teammates.find((t) => t.id === teammateId)?.name || 'Teammate';
    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        return {
          ...m,
          feedbacks: {
            ...m.feedbacks,
            [teammateId]: {
              teammateId,
              comment,
              outcome,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      })
    );
    pushToast('Feedback Saved', `Updated training review for ${tmName}.`);
  };

  const handleSubmitQuestionnaireAnswers = (
    meetingId: string,
    teammateId: string,
    answers: Record<string, string>
  ) => {
    const tmName = teammates.find((t) => t.id === teammateId)?.name || 'Teammate';
    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        const filtered = m.submissions.filter((s) => s.teammateId !== teammateId);
        return {
          ...m,
          submissions: [
            ...filtered,
            {
              teammateId,
              submittedAt: new Date().toISOString(),
              answers,
            },
          ],
        };
      })
    );
    pushToast('Answers Submitted', `${tmName} submitted their post-training answers.`);
  };

  const handleOpenQuestionnaireForm = (meetingId: string) => {
    window.location.hash = `#/questionnaire/${meetingId}`;
    setQuestionnaireRouteId(meetingId);
  };

  const handleBackFromQuestionnaire = (meetingId?: string) => {
    window.location.hash = '';
    setQuestionnaireRouteId(null);
    if (meetingId) {
      setSelectedMeetingId(meetingId);
      setSelectedMeetingTab('responses');
      setActiveSection('meetings');
    }
  };

  const handleResetDemo = () => {
    const fresh = createInitialMeetings();
    setMeetings(fresh);
    setSelectedMeetingId(null);
    setActiveSection('dashboard');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast('Demo Data Reset', 'Restored default 10 teammates, today’s schedule, and sample reviews.');
  };

  // Standalone Teammate Questionnaire Link View
  if (questionnaireRouteId) {
    const targetMeeting = meetings.find((m) => m.id === questionnaireRouteId);
    return (
      <>
        <TeammateQuestionnairePage
          meeting={targetMeeting}
          manager={manager}
          teammates={teammates}
          onSubmitAnswers={handleSubmitQuestionnaireAnswers}
          onBackToPortal={handleBackFromQuestionnaire}
        />
        <div className="toast-stack">
          {toasts.map((t) => (
            <div key={t.id} className="toast-card">
              <CheckCircle2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <div style={{ fontWeight: 700 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>{t.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const activeMeeting = selectedMeetingId
    ? meetings.find((m) => m.id === selectedMeetingId) || null
    : null;

  const pendingReviewsCount = meetings.reduce(
    (acc, m) =>
      acc +
      m.submissions.filter(
        (s) => !m.feedbacks[s.teammateId] || m.feedbacks[s.teammateId].outcome === 'pending'
      ).length,
    0
  );

  const pageHeaderMap: Record<ActiveSection, { title: string; subtitle: string }> = {
    dashboard: {
      title: `Welcome back, ${manager.name}`,
      subtitle: 'HR Training Manager Portal · Day-to-day planning & team readiness overview',
    },
    calendar: {
      title: 'Training Calendar',
      subtitle: 'Schedule whole-team sessions, small groups, or 1-on-1 coaching calls',
    },
    meetings: {
      title: activeMeeting ? activeMeeting.title : 'Meetings, Settings & Reviews',
      subtitle: activeMeeting
        ? 'Manage meeting settings, share questionnaires, and review teammate feedback'
        : 'Open any training session to configure questions, share forms, and review answers',
    },
    team: {
      title: 'Team Roster',
      subtitle: `${teammates.length} teammates reporting to ${manager.name}`,
    },
  };

  const currentHeader = pageHeaderMap[activeSection];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={21} />
          </div>
          <div>
            <div className="brand-title">JustGroup HR</div>
            <div className="brand-subtitle">Training Management</div>
          </div>
        </div>

        <div className="nav-section-label">Manager Workspace</div>
        <nav className="nav-list">
          <button
            type="button"
            className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('dashboard');
              setSelectedMeetingId(null);
            }}
          >
            <span className="nav-item-left">
              <LayoutDashboard size={17} />
              Dashboard
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'calendar' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('calendar');
              setSelectedMeetingId(null);
            }}
          >
            <span className="nav-item-left">
              <Calendar size={17} />
              Training Calendar
            </span>
            <span className="nav-badge">{meetings.length}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'meetings' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('meetings');
              setSelectedMeetingId(null);
            }}
          >
            <span className="nav-item-left">
              <ClipboardList size={17} />
              Meetings & Reviews
            </span>
            {pendingReviewsCount > 0 && <span className="nav-badge">{pendingReviewsCount}</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'team' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('team');
              setSelectedMeetingId(null);
            }}
          >
            <span className="nav-item-left">
              <Users size={17} />
              Team Roster
            </span>
            <span className="nav-badge">{teammates.length}</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="manager-card">
            <div className="manager-avatar">{manager.initials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="manager-name">{manager.name}</div>
              <div className="manager-role">{manager.title}</div>
            </div>
          </div>

          <button type="button" className="reset-btn" onClick={handleResetDemo}>
            <RotateCcw size={13} />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title-group">
            <h1>{currentHeader.title}</h1>
            <p className="topbar-subtitle">{currentHeader.subtitle}</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleOpenCreateModal()}
            >
              <Plus size={16} />
              Schedule Training
            </button>
          </div>
        </header>

        <main className="content-container">
          {activeSection === 'dashboard' && (
            <DashboardView
              teammates={teammates}
              meetings={meetings}
              onOpenMeeting={handleOpenMeeting}
              onOpenCreateModal={handleOpenCreateModal}
              onNavigateCalendar={() => setActiveSection('calendar')}
              onCopyLink={handleCopyLink}
            />
          )}

          {activeSection === 'calendar' && (
            <CalendarView
              meetings={meetings}
              teammates={teammates}
              onOpenMeeting={handleOpenMeeting}
              onOpenCreateModal={() => handleOpenCreateModal()}
            />
          )}

          {activeSection === 'meetings' && activeMeeting && (
            <MeetingDetailView
              meeting={activeMeeting}
              teammates={teammates}
              initialTab={selectedMeetingTab}
              onBack={() => setSelectedMeetingId(null)}
              onUpdateMeeting={handleUpdateMeeting}
              onShareQuestionnaire={handleShareQuestionnaire}
              onSaveFeedback={handleSaveFeedback}
              onScheduleFollowUp={(prefill) => handleOpenCreateModal(prefill)}
              onOpenQuestionnaireForm={handleOpenQuestionnaireForm}
              onCopyLink={handleCopyLink}
            />
          )}

          {activeSection === 'meetings' && !activeMeeting && (
            <MeetingsListView
              meetings={meetings}
              teammates={teammates}
              onOpenMeeting={handleOpenMeeting}
              onOpenCreateModal={() => handleOpenCreateModal()}
              onOpenQuestionnaireForm={handleOpenQuestionnaireForm}
            />
          )}

          {activeSection === 'team' && (
            <TeamRosterView
              teammates={teammates}
              meetings={meetings}
              onScheduleWithSelected={(attendeeIds) =>
                handleOpenCreateModal({ attendeeIds })
              }
            />
          )}
        </main>
      </div>

      {/* Create / Follow-up Meeting Modal */}
      {isCreateModalOpen && (
        <CreateMeetingModal
          teammates={teammates}
          initialAttendeeIds={createModalPrefill?.attendeeIds}
          initialTitle={createModalPrefill?.title}
          initialTopic={createModalPrefill?.topic}
          parentMeetingId={createModalPrefill?.parentMeetingId}
          onClose={() => {
            setIsCreateModalOpen(false);
            setCreateModalPrefill(null);
          }}
          onCreate={handleCreateMeeting}
        />
      )}

      {/* Toast Stack */}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className="toast-card">
            <CheckCircle2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ fontWeight: 700 }}>{t.title}</div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>{t.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
