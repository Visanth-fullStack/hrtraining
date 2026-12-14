import { Teammate, TrainingManager, TrainingMeeting } from '../types';

export const TRAINING_MANAGER: TrainingManager = {
  id: 'mgr-1',
  name: 'Arjun Menon',
  title: 'HR Training Manager',
  department: 'People & Learning',
  email: 'arjun.menon@justgroup.hr',
  initials: 'AM',
};

export const INITIAL_TEAMMATES: Teammate[] = [
  {
    id: 'tm-1',
    name: 'Priya Nair',
    role: 'HR Operations Coordinator',
    department: 'HR Operations',
    email: 'priya.nair@justgroup.hr',
    initials: 'PN',
    avatarColor: '#2563eb',
  },
  {
    id: 'tm-2',
    name: 'Rahul Sharma',
    role: 'Talent Acquisition Specialist',
    department: 'Recruitment',
    email: 'rahul.sharma@justgroup.hr',
    initials: 'RS',
    avatarColor: '#0d9488',
  },
  {
    id: 'tm-3',
    name: 'Sneha Kulkarni',
    role: 'Onboarding Specialist',
    department: 'People Experience',
    email: 'sneha.kulkarni@justgroup.hr',
    initials: 'SK',
    avatarColor: '#7c3aed',
  },
  {
    id: 'tm-4',
    name: 'Vikram Patel',
    role: 'Payroll & Compliance Analyst',
    department: 'HR Compliance',
    email: 'vikram.patel@justgroup.hr',
    initials: 'VP',
    avatarColor: '#d97706',
  },
  {
    id: 'tm-5',
    name: 'Ananya Iyer',
    role: 'Learning & Development Associate',
    department: 'L&D',
    email: 'ananya.iyer@justgroup.hr',
    initials: 'AI',
    avatarColor: '#db2777',
  },
  {
    id: 'tm-6',
    name: 'Karthik Reddy',
    role: 'Employee Relations Executive',
    department: 'Employee Relations',
    email: 'karthik.reddy@justgroup.hr',
    initials: 'KR',
    avatarColor: '#0284c7',
  },
  {
    id: 'tm-7',
    name: 'Meera Krishnan',
    role: 'HRIS Systems Specialist',
    department: 'People Tech',
    email: 'meera.krishnan@justgroup.hr',
    initials: 'MK',
    avatarColor: '#059669',
  },
  {
    id: 'tm-8',
    name: 'Rohan Verma',
    role: 'Performance & Engagement Lead',
    department: 'Talent Management',
    email: 'rohan.verma@justgroup.hr',
    initials: 'RV',
    avatarColor: '#4f46e5',
  },
  {
    id: 'tm-9',
    name: 'Divya Menon',
    role: 'Compensation & Benefits Analyst',
    department: 'Total Rewards',
    email: 'divya.menon@justgroup.hr',
    initials: 'DM',
    avatarColor: '#e11d48',
  },
  {
    id: 'tm-10',
    name: 'Siddharth Joshi',
    role: 'Campus Hiring Coordinator',
    department: 'Recruitment',
    email: 'siddharth.joshi@justgroup.hr',
    initials: 'SJ',
    avatarColor: '#0f766e',
  },
];

function formatDateOffset(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildQuestionnaireUrl(meetingId: string): string {
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}${window.location.pathname}#/questionnaire/${meetingId}`;
  }
  return `#/questionnaire/${meetingId}`;
}

export function createInitialMeetings(): TrainingMeeting[] {
  const allTeamIds = INITIAL_TEAMMATES.map((t) => t.id);
  const twoDaysAgo = formatDateOffset(-2);
  const today = formatDateOffset(0);
  const tomorrow = formatDateOffset(1);
  const inThreeDays = formatDateOffset(3);

  return [
    {
      id: 'mtg-posh-q4',
      title: 'Workplace Compliance & POSH Refresher',
      topic:
        'Annual policy guidelines, escalation SLAs, confidential documentation standards, and scenario walkthroughs for all HR team members.',
      date: twoDaysAgo,
      startTime: '11:00',
      durationMinutes: 60,
      audienceType: 'whole_team',
      attendeeIds: allTeamIds,
      meetingLink: 'https://meet.justgroup.hr/posh-compliance-q4',
      status: 'completed',
      gmailNotifiedAt: `${twoDaysAgo}T09:00:00`,
      questionnaireShared: true,
      questionnaireLink: buildQuestionnaireUrl('mtg-posh-q4'),
      questionnaireSharedAt: `${twoDaysAgo}T12:15:00`,
      questions: [
        {
          id: 'q-posh-1',
          text: 'What is the maximum SLA window to acknowledge a formal workplace grievance and initiate first contact?',
          required: true,
        },
        {
          id: 'q-posh-2',
          text: 'Describe two key precautions required when documenting confidential employee witness statements.',
          required: true,
        },
        {
          id: 'q-posh-3',
          text: 'Which scenario from the training do you feel needs clearer guidelines or extra practice for your role?',
          required: false,
        },
      ],
      submissions: [
        {
          teammateId: 'tm-1',
          submittedAt: `${twoDaysAgo}T14:20:00`,
          answers: {
            'q-posh-1': 'Within 24 business hours of receiving the complaint, followed by formal committee routing within 3 working days.',
            'q-posh-2': 'Keep notes factual without personal opinions, and store signed transcripts only in the restricted compliance vault.',
            'q-posh-3': 'Handling anonymous third-party reports during remote onboarding.',
          },
        },
        {
          teammateId: 'tm-2',
          submittedAt: `${twoDaysAgo}T15:05:00`,
          answers: {
            'q-posh-1': '24 hours for initial acknowledgment and logging in the case tracker.',
            'q-posh-2': 'Use exact quotes rather than paraphrasing, and avoid sharing case identifiers over regular email or chat.',
            'q-posh-3': 'Clear on everything covered in this session.',
          },
        },
        {
          teammateId: 'tm-3',
          submittedAt: `${twoDaysAgo}T16:10:00`,
          answers: {
            'q-posh-1': '24 hours acknowledgment; immediate escalation for urgent safety concerns.',
            'q-posh-2': 'Redact unrelated personal details and restrict document access strictly to the IC panel.',
            'q-posh-3': 'Would appreciate a quick template checklist for new hire orientation.',
          },
        },
        {
          teammateId: 'tm-4',
          submittedAt: `${twoDaysAgo}T16:45:00`,
          answers: {
            'q-posh-1': 'Acknowledge within 24 hours and schedule intake review within 72 hours.',
            'q-posh-2': 'Timestamp every entry and store evidence files with role-based permissions.',
            'q-posh-3': 'Cross-location contractor cases need a quick reference sheet.',
          },
        },
        {
          teammateId: 'tm-6',
          submittedAt: `${twoDaysAgo}T17:30:00`,
          answers: {
            'q-posh-1': 'I believe it is 48 to 72 hours depending on the manager availability.',
            'q-posh-2': 'Write a summary in our shared team folder and notify the reporting manager right away.',
            'q-posh-3': 'Need clarity on when the reporting manager should NOT be informed.',
          },
        },
        {
          teammateId: 'tm-8',
          submittedAt: `${twoDaysAgo}T18:00:00`,
          answers: {
            'q-posh-1': '24 hours for initial acknowledgment and ticket assignment.',
            'q-posh-2': 'Objective tone only, timestamped notes, and encrypted HR vault storage.',
            'q-posh-3': 'None at the moment—the case studies were very practical.',
          },
        },
        {
          teammateId: 'tm-10',
          submittedAt: `${twoDaysAgo}T18:40:00`,
          answers: {
            'q-posh-1': 'Within 3 working days.',
            'q-posh-2': 'Keep notes concise and email a copy to the candidate/employee.',
            'q-posh-3': 'I missed the second half due to a campus drive call; would like a quick recap.',
          },
        },
      ],
      feedbacks: {
        'tm-1': {
          teammateId: 'tm-1',
          comment: 'Spot-on SLA understanding and documentation discipline. Ready to guide junior coordinators.',
          outcome: 'proficient',
          updatedAt: `${twoDaysAgo}T19:00:00`,
        },
        'tm-2': {
          teammateId: 'tm-2',
          comment: 'Clear grasp of confidentiality rules and quote-level documentation.',
          outcome: 'proficient',
          updatedAt: `${twoDaysAgo}T19:05:00`,
        },
        'tm-3': {
          teammateId: 'tm-3',
          comment: 'Great understanding. I will share the orientation checklist template with you this week.',
          outcome: 'proficient',
          updatedAt: `${twoDaysAgo}T19:12:00`,
        },
        'tm-6': {
          teammateId: 'tm-6',
          comment:
            'Needs refresher on SLA (24 hrs, not 48–72 hrs) and confidentiality boundaries—never place files in a shared folder or notify a manager who may be involved.',
          outcome: 'needs_followup',
          updatedAt: `${twoDaysAgo}T19:20:00`,
        },
        'tm-10': {
          teammateId: 'tm-10',
          comment:
            'Missed the second half and misunderstood confidential storage rules. Scheduling a short 2-person follow-up refresher with Karthik.',
          outcome: 'needs_followup',
          updatedAt: `${twoDaysAgo}T19:25:00`,
        },
      },
    },
    {
      id: 'mtg-interview-today',
      title: 'Structured Behavioral Interviewing Lab',
      topic:
        'Standardizing STAR-based interview rubrics, bias-free scoring sheets, and candidate debrief etiquette across HR and hiring panels.',
      date: today,
      startTime: '10:00',
      durationMinutes: 60,
      audienceType: 'whole_team',
      attendeeIds: allTeamIds,
      meetingLink: 'https://meet.justgroup.hr/structured-interview-lab',
      status: 'completed',
      gmailNotifiedAt: `${twoDaysAgo}T10:00:00`,
      questionnaireShared: false,
      questions: [
        {
          id: 'q-int-1',
          text: 'How would you rephrase a leading interview question into an objective STAR-format prompt?',
          required: true,
        },
        {
          id: 'q-int-2',
          text: 'What are the two biggest sources of unconscious scoring bias you will watch out for in your next panel?',
          required: true,
        },
        {
          id: 'q-int-3',
          text: 'Any open questions or rubric templates you need before next week’s hiring sprint?',
          required: false,
        },
      ],
      submissions: [],
      feedbacks: {},
    },
    {
      id: 'mtg-hris-group-today',
      title: 'HRIS Automated Onboarding Workflow Deep-Dive',
      topic:
        'Hands-on walkthrough of automated offer-to-day-1 checklist triggers, IT provisioning sync, and audit logs.',
      date: today,
      startTime: '15:30',
      durationMinutes: 45,
      audienceType: 'small_group',
      attendeeIds: ['tm-1', 'tm-3', 'tm-7'],
      meetingLink: 'https://meet.justgroup.hr/hris-onboarding-sync',
      status: 'scheduled',
      gmailNotifiedAt: `${today}T09:15:00`,
      questionnaireShared: false,
      questions: [
        {
          id: 'q-hris-1',
          text: 'Which onboarding trigger step currently causes the most manual handoffs in your workflow?',
          required: true,
        },
        {
          id: 'q-hris-2',
          text: 'Are all automated day-1 email reminders clear from a new hire perspective?',
          required: true,
        },
      ],
      submissions: [],
      feedbacks: {},
    },
    {
      id: 'mtg-payroll-1on1-today',
      title: '1-on-1 Coaching: Cross-State Compliance Audits',
      topic:
        'Focused review of statutory checklist updates and monthly payroll sign-off escalation paths.',
      date: today,
      startTime: '17:00',
      durationMinutes: 30,
      audienceType: 'one_on_one',
      attendeeIds: ['tm-4'],
      meetingLink: 'https://meet.justgroup.hr/vikram-1on1-audit',
      status: 'scheduled',
      gmailNotifiedAt: `${today}T09:30:00`,
      questionnaireShared: false,
      questions: [
        {
          id: 'q-pay-1',
          text: 'Which compliance validation rule feels unclear after today’s coaching session?',
          required: true,
        },
      ],
      submissions: [],
      feedbacks: {},
    },
    {
      id: 'mtg-appraisal-tomorrow',
      title: '2027 Performance Appraisal Calibration Prep',
      topic:
        'Aligning rating definitions, manager calibration facilitation tips, and timeline milestones across business units.',
      date: tomorrow,
      startTime: '11:00',
      durationMinutes: 60,
      audienceType: 'whole_team',
      attendeeIds: allTeamIds,
      meetingLink: 'https://meet.justgroup.hr/appraisal-calibration-prep',
      status: 'scheduled',
      gmailNotifiedAt: `${today}T11:00:00`,
      questionnaireShared: false,
      questions: [
        {
          id: 'q-app-1',
          text: 'What calibration objection do managers raise most frequently in your assigned department?',
          required: true,
        },
        {
          id: 'q-app-2',
          text: 'What supporting data report would help you facilitate calibration sessions smoothly?',
          required: false,
        },
      ],
      submissions: [],
      feedbacks: {},
    },
    {
      id: 'mtg-posh-followup-upcoming',
      title: 'Follow-Up Refresher: Grievance SLAs & Vault Security',
      topic:
        'Targeted 2-person follow-up covering 24-hour SLA rules, confidential case storage, and escalation boundaries.',
      date: inThreeDays,
      startTime: '14:00',
      durationMinutes: 30,
      audienceType: 'small_group',
      attendeeIds: ['tm-6', 'tm-10'],
      meetingLink: 'https://meet.justgroup.hr/posh-followup-group',
      status: 'scheduled',
      gmailNotifiedAt: `${twoDaysAgo}T19:35:00`,
      parentMeetingId: 'mtg-posh-q4',
      questionnaireShared: false,
      questions: [
        {
          id: 'q-fu-1',
          text: 'State the exact acknowledgment SLA and where confidential grievance transcripts must be stored.',
          required: true,
        },
      ],
      submissions: [],
      feedbacks: {},
    },
  ];
}
