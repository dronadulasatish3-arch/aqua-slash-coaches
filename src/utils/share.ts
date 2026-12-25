import LZString from 'lz-string';
import { CoachResponse, Meeting, SharePayload } from '../types';
import { formatTime } from './format';

export const DEFAULT_FOUNDER_WHATSAPP = '916305252050';

export function normalizeWhatsAppNumber(raw?: string): string {
  const digits = (raw || DEFAULT_FOUNDER_WHATSAPP).replace(/\D/g, '');
  if (!digits) return DEFAULT_FOUNDER_WHATSAPP;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function formatWhatsAppDisplay(raw?: string): string {
  const norm = normalizeWhatsAppNumber(raw);
  if (norm.startsWith('91') && norm.length === 12) {
    return `+91 ${norm.slice(2)}`;
  }
  return `+${norm}`;
}

export function buildCoachReplyWhatsAppUrl(
  meeting: Meeting,
  response: CoachResponse
): string {
  const num = normalizeWhatsAppNumber(meeting.founderWhatsApp);
  const text = buildCoachReplyMessage(meeting, response);
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function buildShareUrl(
  meeting: Meeting,
  options?: { targetCoachId?: string; missedUntilMin?: number }
): string {
  const payload: SharePayload = {
    v: 1,
    meeting,
    targetCoachId: options?.targetCoachId,
    missedUntilMin: options?.missedUntilMin,
  };
  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
  const base = window.location.href.split('#')[0];
  return `${base}#share=${compressed}`;
}

export function readShareFromHash(): SharePayload | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#share=')) return null;
    const raw = hash.slice('#share='.length);
    if (!raw) return null;
    const json = LZString.decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    const parsed = JSON.parse(json) as SharePayload;
    if (!parsed || parsed.v !== 1 || !parsed.meeting) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearShareHash(): void {
  if (window.location.hash.startsWith('#share=')) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

export function buildWhatsAppSummary(
  meeting: Meeting,
  shareUrl: string,
  options?: { coachName?: string; missedUntilMin?: number }
): string {
  const greeting = options?.coachName
    ? `Hi ${options.coachName}, sorry you missed part of the meeting!`
    : `Hi Coaches — recap for anyone who joined late or missed the meeting:`;

  const windowLine =
    options?.missedUntilMin !== undefined && options.missedUntilMin > 0
      ? `\n⏱ Window you missed: 00:00 – ${formatTime(options.missedUntilMin * 60)}`
      : '';

  if (meeting.deck) {
    return [
      `${greeting}`,
      ``,
      `🌊 *${meeting.title}*`,
      `Founder: ${meeting.deck.founder}`,
      `"${meeting.deck.tagline}"${windowLine}`,
      ``,
      `*What Happened (Quick Summary):*`,
      `• Mission: Reduce drowning incidents by partnering with communities & schools that already have pools.`,
      `• 2027 Summer Goal: 18 communities | 800+ total (400–600 active) students | ₹8 lakh net income`,
      `• 2029 Goal: 100 communities | ~4,804 students | ₹20 lakh income`,
      `• 2 Open Problems: (1) Seasonal post-summer demand drop (2) Consistent coach income when enrollment is low`,
      `• 5 Initial Ideas shared (multi-location sharing, school partners, year-round programs, sustainable pay model)`,
      ``,
      `*Action Requested from You:*`,
      `1️⃣ Answer Question 1 & Question 2 (your ideas to solve low enrollment & inconsistent coach income)`,
      `2️⃣ Confirm if you're interested in joining Aqua Slash (Satish will connect 1-on-1)`,
      ``,
      `🔗 Open Step-by-Step Catch-Up (Read one by one & reply):`,
      shareUrl,
    ].join('\n');
  }

  const decisions = meeting.decisions
    .slice(0, 4)
    .map((d) => `• ${d.title} (${formatTime(d.timeSec)})`)
    .join('\n');

  const actions = meeting.actions
    .slice(0, 4)
    .map((a) => `• ${a.title} — Due: ${a.dueDate}`)
    .join('\n');

  return [
    greeting,
    ``,
    `📋 *${meeting.title}* (${meeting.dateLabel})${windowLine}`,
    ``,
    meeting.hostSummary,
    decisions ? `\n*Key Decisions:*\n${decisions}` : '',
    actions ? `\n*Action Items:*\n${actions}` : '',
    ``,
    `🔗 Open Full Catch-Up:\n${shareUrl}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildCoachReplyMessage(
  meeting: Meeting,
  response: CoachResponse
): string {
  const interestMap: Record<CoachResponse['interested'], string> = {
    yes: 'YES — Interested in joining Aqua Slash',
    maybe: 'OPEN — Would like to discuss further',
    discuss: 'NEED DETAILS — Want a 1-on-1 call first',
  };

  return [
    `🌊 *Aqua Slash — Coach Catch-Up Reply*`,
    `Meeting: ${meeting.title}`,
    `Coach: ${response.coachName}${response.areaOrLocation ? ` (${response.areaOrLocation})` : ''}`,
    response.phoneOrContact ? `Contact: ${response.phoneOrContact}` : '',
    response.availability ? `Availability: ${response.availability}` : '',
    ``,
    `*Question 1 (Solving post-summer demand & coach income):*`,
    response.q1Answer || '(Not answered yet)',
    ``,
    `*Question 2 (Ideas / business propositions for Aqua Slash):*`,
    response.q2Answer || '(Not answered yet)',
    ``,
    `*Commitment Status:*`,
    interestMap[response.interested],
  ]
    .filter(Boolean)
    .join('\n');
}
