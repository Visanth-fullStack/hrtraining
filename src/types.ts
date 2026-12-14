export type AudienceType = 'whole_team' | 'small_group' | 'one_on_one';

export type MeetingStatus = 'scheduled' | 'in_progress' | 'completed';

export type FeedbackOutcome = 'pending' | 'proficient' | 'needs_followup';

export interface TrainingManager {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  initials: string;
}

export interface Teammate {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  initials: string;
  avatarColor: string;
}

export interface Question {
  id: string;
  text: string;
  required: boolean;
}

export interface TeammateSubmission {
  teammateId: string;
  submittedAt: string;
  answers: Record<string, string>;
}

export interface TeammateFeedback {
  teammateId: string;
  comment: string;
  outcome: FeedbackOutcome;
  updatedAt: string;
  followUpMeetingId?: string;
}

export interface TrainingMeeting {
  id: string;
  title: string;
  topic: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  audienceType: AudienceType;
  attendeeIds: string[];
  meetingLink: string;
  status: MeetingStatus;
  questions: Question[];
  questionnaireShared: boolean;
  questionnaireLink?: string;
  questionnaireSharedAt?: string;
  submissions: TeammateSubmission[];
  feedbacks: Record<string, TeammateFeedback>;
  gmailNotifiedAt?: string;
  parentMeetingId?: string;
}

export interface PortalNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}
