import { Coach, Meeting, MomentType } from '../types';

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getInitials(name: string): string {
  const clean = name.replace(/^coach\s+/i, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getCoachById(coaches: Coach[], id?: string): Coach | undefined {
  if (!id) return undefined;
  return coaches.find((c) => c.id === id);
}

export function getMomentLabel(type: MomentType): string {
  switch (type) {
    case 'decision':
      return 'Decision';
    case 'action':
      return 'Action Item';
    case 'highlight':
      return 'Highlight';
    case 'question':
      return 'Question';
    case 'attendance':
      return 'Attendance';
    default:
      return 'Topic';
  }
}

export function buildAutoSummaryBullets(
  meeting: Meeting,
  missedUntilSec?: number
): string[] {
  const filterByTime = <T extends { timeSec: number }>(items: T[]) =>
    missedUntilSec === undefined
      ? items
      : items.filter((item) => item.timeSec <= missedUntilSec);

  const moments = filterByTime(meeting.moments);
  const decisions = filterByTime(meeting.decisions);
  const actions = filterByTime(meeting.actions);

  const bullets: string[] = [];

  if (meeting.deck && (missedUntilSec === undefined || missedUntilSec >= 180)) {
    bullets.push(`Aqua Slash tagline: "${meeting.deck.tagline}"`);
  }
  if (meeting.deck && (missedUntilSec === undefined || missedUntilSec >= 420)) {
    bullets.push(
      '2027 Summer target: 18 communities · 800+ total / 400–600 active students · ₹8 lakh net income | 2029: 100 communities · ~4,804 students · ₹20 lakh.'
    );
  }
  if (meeting.deck && (missedUntilSec === undefined || missedUntilSec >= 960)) {
    bullets.push(
      'Two key challenges: post-summer seasonal demand drop & keeping coach income consistent when enrollment is low.'
    );
  }
  if (meeting.deck && (missedUntilSec === undefined || missedUntilSec >= 1260)) {
    bullets.push(
      'Action requested: Share your suggestions on Question 1 & Question 2, and confirm interest in joining Aqua Slash.'
    );
  }

  if (bullets.length === 0) {
    decisions.slice(0, 2).forEach((d) => {
      bullets.push(`Decision (${formatTime(d.timeSec)}): ${d.title}`);
    });
    moments
      .filter((m) => m.type === 'highlight' || m.type === 'question')
      .slice(0, 2)
      .forEach((m) => {
        bullets.push(`${getMomentLabel(m.type)} (${formatTime(m.timeSec)}): ${m.summary}`);
      });
    if (actions.length > 0) {
      bullets.push(`${actions.length} action item(s) logged in this window.`);
    }
  }

  if (bullets.length === 0) {
    bullets.push(
      missedUntilSec !== undefined && missedUntilSec < 60
        ? 'You joined right from the beginning — nothing major was missed!'
        : 'No moments logged in this window yet.'
    );
  }

  return bullets;
}
