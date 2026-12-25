export type AttendanceStatus = 'on_time' | 'late' | 'missed';

export type MomentType =
  | 'topic'
  | 'decision'
  | 'action'
  | 'highlight'
  | 'question'
  | 'attendance';

export type MeetingStatus = 'live' | 'ended' | 'scheduled';

export type Priority = 'high' | 'normal';

export interface Coach {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  status: AttendanceStatus;
  joinedAtMin?: number;
  isHost?: boolean;
  muted?: boolean;
}

export interface TimelineMoment {
  id: string;
  timeSec: number;
  sectionNum?: number;
  type: MomentType;
  title: string;
  summary: string;
  details?: string;
  speakerId?: string;
  important?: boolean;
}

export interface Decision {
  id: string;
  timeSec: number;
  title: string;
  context: string;
  confirmedByIds: string[];
  impact: Priority;
}

export interface ActionItem {
  id: string;
  timeSec: number;
  title: string;
  assigneeId: string;
  dueDate: string;
  priority: Priority;
  done: boolean;
  notes?: string;
}

export interface TranscriptLine {
  id: string;
  timeSec: number;
  speakerId?: string;
  speakerName: string;
  text: string;
  tag?: 'decision' | 'action' | 'highlight' | 'question';
}

export interface ChatMessage {
  id: string;
  timeSec: number;
  senderId?: string;
  senderName: string;
  text: string;
}

export interface AgendaSection {
  number: number;
  title: string;
  shortTitle: string;
  startSec: number;
  endSec: number;
  tag: 'intro' | 'vision' | 'questions' | 'problems' | 'discussion' | 'ideas' | 'commitment' | 'closing';
  leadQuote?: string;
  paragraphs?: string[];
  bullets?: string[];
  tagline?: string;
}

export interface BusinessQuestionCard {
  number: number;
  question: string;
  bullets?: string[];
  milestones?: {
    period: string;
    highlight?: boolean;
    metrics: { label: string; value: string }[];
  }[];
}

export interface CoachProblem {
  number: number;
  title: string;
  quote: string;
  note?: string;
}

export interface CoachResponse {
  id: string;
  coachName: string;
  phoneOrContact?: string;
  areaOrLocation?: string;
  q1Answer: string;
  q2Answer: string;
  interested: 'yes' | 'maybe' | 'discuss';
  availability?: string;
  submittedAt: number;
}

export interface CommunitySlide {
  id: string;
  src: string;
  group:
    | 'Prestige High Fields'
    | 'Manbhum Around The Grove'
    | 'Vajra Jasmine County'
    | 'The Foundation'
    | 'Ramky Towers'
    | 'Training & Team';
  title: string;
  caption: string;
}

export interface AquaSlashDeck {
  founder: string;
  brand: string;
  tagline: string;
  sections: AgendaSection[];
  communitySlides?: CommunitySlide[];
  businessQuestions: BusinessQuestionCard[];
  problems: CoachProblem[];
  coachQuestions: { number: number; title: string; prompt: string }[];
  initialIdeas: string[];
}

export interface Meeting {
  id: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  scheduledTime: string;
  durationMin: number;
  currentElapsedSec: number;
  activeSectionNum: number;
  status: MeetingStatus;
  meetUrl: string;
  hostId: string;
  founderWhatsApp?: string;
  hostSummary: string;
  coaches: Coach[];
  moments: TimelineMoment[];
  decisions: Decision[];
  actions: ActionItem[];
  transcript: TranscriptLine[];
  chat: ChatMessage[];
  responses: CoachResponse[];
  deck?: AquaSlashDeck;
  isDemo?: boolean;
  updatedAt: number;
}

export interface SharePayload {
  v: 1;
  meeting: Meeting;
  targetCoachId?: string;
  missedUntilMin?: number;
}

export type AppView = 'catchup' | 'meet' | 'responses' | 'import' | 'roster';
