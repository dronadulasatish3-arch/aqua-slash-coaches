import { BusinessQuestionCard, CoachProblem, CommunitySlide } from '../types';
import { AQUA_SLASH_COMMUNITY_SLIDES } from './communitySlides';
import {
  NAVY_AQUA_SLIDES,
  RESCUE_AWARENESS_POSTER,
  RESCUE_CASES,
  RescueCase,
  WHY_AQUA_SLASH_SLIDES,
} from './extraDecks';

export type VisualKey =
  | 'founder'
  | 'about'
  | 'q1'
  | 'q2'
  | 'q3'
  | 'q4'
  | 'q5'
  | 'q6'
  | 'q7'
  | 'problems'
  | 'ideas'
  | 'plan'
  | 'risk'
  | 'closing'
  | 'gameTheoryMeeting';

export type PartnerStatusKey = 'done' | 'ongoing' | 'upcoming';

export interface SiteContent {
  brand: {
    name: string;
    subtitle: string;
    founder: string;
    tagline: string;
    logoSrc: string;
    websiteUrl: string;
    meetUrl: string;
    liveCallRoom: string;
    founderWhatsApp: string;
  };
  hero: {
    title: string;
    subtitle: string;
    hostSummary: string;
  };
  visuals: Record<VisualKey, { src: string; badge: string; alt: string; portrait?: boolean }>;
  founderIntro: string[];
  aboutAquaSlash: string[];
  proofKpis: { value: string; label: string; tone: 'default' | 'emerald' | 'aqua' }[];
  businessQuestions: BusinessQuestionCard[];
  moneyFlow: {
    incomingBadge: string;
    incomingTitle: string;
    incomingSub: string;
    payout1Badge: string;
    payout1Title: string;
    payout1Sub: string;
    payout2Badge: string;
    payout2Title: string;
    payout2Sub: string;
    remainingBadge: string;
    remainingTitle: string;
    remainingSub: string;
    note: string;
  };
  problems: CoachProblem[];
  coachQuestions: { number: number; title: string; prompt: string }[];
  initialIdeas: string[];
  partners: {
    gameTheory: {
      name: string;
      shortRole: string;
      roleBadge: string;
      statusKey: PartnerStatusKey;
      statusShort: string;
      statusBadge: string;
      description: string;
      meetingCaption: string;
      stage1Label: string;
      stage1Title: string;
      stage1Sub: string;
      stage2Label: string;
      stage2Title: string;
      stage2Sub: string;
      bullets: string[];
    };
    navyaAqua: {
      name: string;
      shortRole: string;
      roleBadge: string;
      statusKey: PartnerStatusKey;
      statusShort: string;
      statusBadge: string;
      description: string;
    };
  };
  riskSection: {
    heading: string;
    leadParagraph: string;
    boldQuestion: string;
    subText: string;
    choiceYesTitle: string;
    choiceYesSub: string;
    choiceMaybeTitle: string;
    choiceMaybeSub: string;
    choiceDiscussTitle: string;
    choiceDiscussSub: string;
  };
  closing: string[];
  rescuePosterSrc: string;
  rescueTitle: string;
  rescueSubtitle: string;
  rescueCases: RescueCase[];
  communitySlides: CommunitySlide[];
  whySlides: CommunitySlide[];
  navyaSlides: CommunitySlide[];
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: 'Aqua Slash',
    subtitle: 'Coaches Meet & Catch-Up',
    founder: 'Satish',
    tagline: 'Cut Through Fear of Water. Own the Water.',
    logoSrc: './aqua-slash-logo.png',
    websiteUrl: 'https://dronadulasatish3-arch.github.io/-aqua-slash-swim-book-/#home',
    meetUrl: 'https://meet.google.com/new',
    liveCallRoom: 'AquaSlashCoachesMeetHyderabad',
    founderWhatsApp: '916305252050',
  },
  hero: {
    title: 'Aqua Slash – Coaches Meeting',
    subtitle: 'Mission, 2027/2029 targets, seasonal challenges & coach commitment — Founder: Satish',
    hostSummary:
      'Satish introduced Aqua Slash ("Cut Through Fear of Water. Own the Water."), walked through all 7 business questions including 2027 Summer (18 communities, 800+ students, ₹8 lakh net income) and 2029 (100 communities, ~4,804 students, ₹20 lakh income) targets, shared 2 open challenges (off-season demand & consistent coach pay), and invited every coach — including late joiners — to share answers to Questions 1 & 2 and confirm interest in joining.',
  },
  visuals: {
    founder: {
      src: './visuals/step-founder.jpg',
      badge: 'Aqua Slash Team · Hyderabad',
      alt: 'Aqua Slash coaches and swimmers smiling in the pool',
      portrait: true,
    },
    about: {
      src: './visuals/step-about.jpg',
      badge: 'Partner Community Pool · Financial District',
      alt: 'Partner community swimming pool surrounded by residential towers',
    },
    q1: {
      src: './visuals/q1-why.jpg',
      badge: 'Safety & Confidence First',
      alt: 'Indian swimming coach supporting a smiling child floating in clear pool water',
      portrait: true,
    },
    q2: {
      src: './visuals/q2-how.jpg',
      badge: 'Communities, Schools & Private Pools',
      alt: 'Structured swimming batch at a gated community pool with coaches and lane ropes',
    },
    q3: {
      src: './visuals/q3-goals.jpg',
      badge: 'Scaling Across Tech-Corridor Communities',
      alt: 'Aerial view of modern Hyderabad residential communities with swimming pools',
    },
    q4: {
      src: './visuals/q4-longterm.jpg',
      badge: 'National & Olympic-Level Vision',
      alt: 'Olympic-standard indoor competition swimming pool bathed in golden morning light',
    },
    q5: {
      src: './visuals/q5-roadmap.jpg',
      badge: 'Clear Lane-by-Lane Roadmap',
      alt: 'Aerial top-down view of parallel blue swimming lanes',
    },
    q6: {
      src: './visuals/q6-revenue.jpg',
      badge: 'Multi-Stream Operations Model',
      alt: 'Organized poolside coaching equipment including whistle, stopwatch, kickboard, and towels',
    },
    q7: {
      src: './visuals/q7-marketing.jpg',
      badge: 'Direct Outreach & Free Demo Classes',
      alt: 'Friendly swimming coach welcoming parents and a child for a free demo class poolside',
      portrait: true,
    },
    problems: {
      src: './visuals/step-problems.jpg',
      badge: 'Off-Season Challenge',
      alt: 'Quiet empty outdoor swimming pool at overcast twilight after summer',
    },
    ideas: {
      src: './visuals/step-ideas.jpg',
      badge: 'Coaches Brainstorming Together',
      alt: 'Four Indian swimming coaches collaborating poolside over a strategy board',
      portrait: true,
    },
    plan: {
      src: './visuals/step-plan.jpg',
      badge: 'Multi-Location Community Network',
      alt: 'Partner residential township towers in Hyderabad',
    },
    risk: {
      src: './visuals/step-risk.jpg',
      badge: 'Build Something Meaningful Together',
      alt: 'Four swimming coaches standing shoulder-to-shoulder at sunrise overlooking an infinity pool',
      portrait: true,
    },
    closing: {
      src: './visuals/step-closing.jpg',
      badge: 'Cut Through Fear of Water. Own the Water.',
      alt: 'Residential infinity swimming pool in Hyderabad',
    },
    gameTheoryMeeting: {
      src: './visuals/game-theory-meeting.jpg',
      badge: 'Real Meeting · Presenting Aqua Slash at Game Theory',
      alt: 'Real meeting presenting Aqua Slash live at Game Theory',
      portrait: true,
    },
  },
  founderIntro: [
    'Good morning, everyone. Thank you for joining this meeting.',
    "I'm Satish, founder of Aqua Slash. Today, I want to introduce our startup, explain our mission and business model, discuss the challenges we are facing, and understand how we can build something together with swimming coaches.",
  ],
  aboutAquaSlash: [
    'Aqua Slash is a swimming education and aquatic safety startup.',
    'Our primary mission is to work towards reducing drowning incidents by making swimming education accessible to everyone.',
    'We partner with residential communities and schools that already have swimming pools but may not have professional swimming coaching.',
    'We bring trained coaches, structured swimming programs and pool management solutions to these locations.',
  ],
  proofKpis: [
    { value: '5', label: 'Featured Sites', tone: 'default' },
    { value: '60+', label: 'Students Finished (PHF + Manbhum)', tone: 'emerald' },
    { value: '100%', label: 'Safety Track Record', tone: 'aqua' },
    { value: '100%', label: 'Strict Hand-to-Hand Rule', tone: 'default' },
  ],
  businessQuestions: [
    {
      number: 1,
      question: 'Why did Aqua Slash start?',
      bullets: [
        'To reduce drowning incidents.',
        'To overcome the fear of water.',
        'To provide swimming education to everyone.',
        'To make swimming an essential life skill.',
      ],
    },
    {
      number: 2,
      question: 'How does Aqua Slash work?',
      bullets: [
        'Partner with communities, schools and private pools.',
        'Identify existing swimming pools.',
        'Deploy trained swimming coaches.',
        'Conduct structured swimming programs.',
        'Track student progress and maintain safety standards.',
      ],
    },
    {
      number: 3,
      question: "What are Aqua Slash's short-term goals?",
      milestones: [
        {
          period: 'By the end of 2027 Summer',
          highlight: true,
          metrics: [
            { label: 'Active Communities', value: '18' },
            { label: 'Total Students', value: '800+' },
            { label: 'Active Students', value: '400–600' },
            { label: 'Net Income Target', value: '₹8 lakh' },
          ],
        },
        {
          period: 'By the end of 2029',
          metrics: [
            { label: 'Communities', value: '100' },
            { label: 'Approx. Students', value: '4,804' },
            { label: 'Income Target', value: '₹20 lakh' },
          ],
        },
      ],
    },
    {
      number: 4,
      question: "What are Aqua Slash's long-term goals?",
      bullets: [
        'Reduce drowning incidents across India.',
        'Establish and operate our own swimming pools.',
        'Build independent swimming academies.',
        'Combine community pool management, coaching and maintenance.',
        'Expand into multiple sports.',
        'Develop national and international athletes.',
        'Work towards Olympic-level athlete development.',
      ],
    },
    {
      number: 5,
      question: "What is Aqua Slash's roadmap?",
      bullets: [
        'Build the foundation.',
        'Expand into more communities.',
        'Own and manage swimming facilities.',
        'Develop a multi-sport ecosystem.',
        'Create a nationwide impact.',
      ],
    },
    {
      number: 6,
      question: 'How does Aqua Slash generate revenue?',
      bullets: [
        'Total collected from student coaching fees.',
        'Community fee — paid by Aqua Slash to the community / pool.',
        'Coach payment — paid to the swimming coach.',
        "Remaining amount — Aqua Slash's income.",
      ],
    },
    {
      number: 7,
      question: 'How does Aqua Slash marketing work?',
      bullets: [
        'Direct community outreach.',
        'Ads in communities.',
        'Website leads and inquiries.',
        'Free demo classes.',
        'WhatsApp and social media marketing.',
        'School partnerships.',
        'Referrals and brand building.',
      ],
    },
  ],
  moneyFlow: {
    incomingBadge: 'Incoming',
    incomingTitle: 'Student Fee',
    incomingSub: 'Collected from students',
    payout1Badge: 'We Pay',
    payout1Title: 'Community Fee',
    payout1Sub: 'Paid to partner pool',
    payout2Badge: 'We Pay',
    payout2Title: 'Coach Payment',
    payout2Sub: 'Paid to swimming coach',
    remainingBadge: 'Remaining',
    remainingTitle: 'Aqua Slash Income',
    remainingSub: 'Operations & growth',
    note: "Simple & transparent: from every student fee, we pay both the community fee and the coach — whatever remains is Aqua Slash's income.",
  },
  problems: [
    {
      number: 1,
      title: 'Seasonal Coaching Opportunities',
      quote:
        'During summer, swimming classes have high demand. But after summer, student enrollment can decrease and coaching opportunities become limited.',
    },
    {
      number: 2,
      title: 'Student Enrollment and Coach Income',
      quote:
        "If a community has very few students or no students, the coach's income becomes low or zero. As a startup, how can Aqua Slash pay coaches consistently when student enrollment is low? We need a sustainable system that works for both coaches and Aqua Slash.",
    },
  ],
  coachQuestions: [
    {
      number: 1,
      title: 'Question 1',
      prompt:
        "If you were in Aqua Slash's position, how would you solve the problems of low student enrollment and inconsistent coach income after summer?",
    },
    {
      number: 2,
      title: 'Question 2',
      prompt:
        'What ideas, solutions or business propositions would you bring to Aqua Slash to create regular opportunities for coaches and sustainable growth for the startup?',
    },
  ],
  initialIdeas: [
    'Partner with more communities, schools and private pools.',
    'Work with swimming academies (including Game Theory — ongoing, discussion almost done for coaching + maintenance) so Aqua Slash beginners move on to advanced training.',
    'Partner with Navya Aqua (Done) for reliable pool maintenance across partner facilities.',
    'Create coaching opportunities across multiple locations.',
    'Share coaches across available batches and locations.',
    'Build regular coaching programs beyond summer.',
    'Develop a sustainable payment model based on enrollment and agreed commitments.',
  ],
  partners: {
    gameTheory: {
      name: 'Game Theory',
      shortRole: 'Academy Partner (Coaching + Maintenance)',
      roleBadge: 'Academy Partner',
      statusKey: 'ongoing',
      statusShort: 'ONGOING · DISCUSSION',
      statusBadge: 'Ongoing · Discussion Almost Done',
      description:
        'Coaching + pool maintenance partnership — currently ongoing with discussions almost done. Together we build a clear pathway from beginner water safety to advanced academy swimming.',
      meetingCaption: 'Real Meeting · Presenting Aqua Slash at Game Theory',
      stage1Label: 'Stage 1 · Basics & Safety',
      stage1Title: 'Aqua Slash',
      stage1Sub: 'Overcome fear of water, survival & core skills in community pools',
      stage2Label: 'Stage 2 · Advanced Training',
      stage2Title: 'Game Theory Academy',
      stage2Sub: 'Endurance, stamina, lap lanes & advanced stroke progression',
      bullets: [
        'Coaching + maintenance partnership — ongoing (discussion almost done)',
        'After students complete foundational training with Aqua Slash, they move to Game Theory to learn advanced swimming',
        'Shared coaching opportunities during peak hours, weekends & summer camps',
      ],
    },
    navyaAqua: {
      name: 'Navya Aqua',
      shortRole: 'Pool Maintenance Partner',
      roleBadge: 'Maintenance Partner',
      statusKey: 'done',
      statusShort: 'DONE',
      statusBadge: 'Partnership Done',
      description:
        'Our confirmed maintenance partner supporting clean, safe, operational swimming pools across universities, residential townships, farm villas, indoor/outdoor pools & district stadiums.',
    },
  },
  riskSection: {
    heading: 'Are You Ready to Take the Risk for a Startup?',
    leadParagraph: 'Now we want to understand who is genuinely interested in joining Aqua Slash.',
    boldQuestion:
      'Are you ready to work with a startup, take calculated risks, accept professional responsibilities and grow together?',
    subText:
      'We are looking for committed coaches who believe in our mission and want to contribute to building Aqua Slash. Who is interested in joining us?',
    choiceYesTitle: 'YES — Ready to take the risk & build together',
    choiceYesSub: "I believe in Aqua Slash's mission and want to join.",
    choiceMaybeTitle: 'Open to discuss further',
    choiceMaybeSub: "I'm interested and would like to talk through details first.",
    choiceDiscussTitle: 'Need a 1-on-1 call first',
    choiceDiscussSub: "Let's discuss roles, schedule, and expectations.",
  },
  closing: [
    'Thank you, everyone, for joining and sharing your ideas.',
    'Our purpose is bigger than conducting swimming classes. We want to build a professional swimming education network, create opportunities for coaches and make swimming education accessible to more students.',
    'We will personally connect with interested coaches after this meeting to discuss their roles, availability, expectations and collaboration opportunities.',
    "Let's build something meaningful together.",
    'Thank you!',
  ],
  rescuePosterSrc: RESCUE_AWARENESS_POSTER.src,
  rescueTitle: RESCUE_AWARENESS_POSTER.title,
  rescueSubtitle: RESCUE_AWARENESS_POSTER.subtitle,
  rescueCases: RESCUE_CASES,
  communitySlides: AQUA_SLASH_COMMUNITY_SLIDES,
  whySlides: WHY_AQUA_SLASH_SLIDES,
  navyaSlides: NAVY_AQUA_SLIDES,
};

export const SITE_CONTENT_STORAGE_KEY = 'aqua_slash_site_content_v1';

export function loadSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const saved = JSON.parse(raw) as Partial<SiteContent>;
    return mergeSiteContent(saved);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function mergeSiteContent(partial: Partial<SiteContent>): SiteContent {
  return {
    ...DEFAULT_SITE_CONTENT,
    ...partial,
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(partial.brand || {}) },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(partial.hero || {}) },
    visuals: { ...DEFAULT_SITE_CONTENT.visuals, ...(partial.visuals || {}) },
    moneyFlow: { ...DEFAULT_SITE_CONTENT.moneyFlow, ...(partial.moneyFlow || {}) },
    partners: {
      gameTheory: {
        ...DEFAULT_SITE_CONTENT.partners.gameTheory,
        ...(partial.partners?.gameTheory || {}),
      },
      navyaAqua: {
        ...DEFAULT_SITE_CONTENT.partners.navyaAqua,
        ...(partial.partners?.navyaAqua || {}),
      },
    },
    riskSection: { ...DEFAULT_SITE_CONTENT.riskSection, ...(partial.riskSection || {}) },
  };
}

export function saveSiteContent(content: SiteContent): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage is full (too many large uploaded photos). Use smaller images or paste image URLs, or download Config JSON.',
    };
  }
}
