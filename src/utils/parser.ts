import { ActionItem, Coach, Decision, TimelineMoment, TranscriptLine } from '../types';
import { makeId } from './format';

export interface ParsedMeetingNotes {
  transcript: TranscriptLine[];
  moments: TimelineMoment[];
  decisions: Decision[];
  actions: ActionItem[];
}

function parseTimestamp(token: string): number | null {
  const clean = token.trim().replace(/^\[|\]$/g, '');
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function matchCoach(coaches: Coach[], rawName: string): Coach | undefined {
  const lower = rawName.toLowerCase().trim();
  if (!lower) return undefined;
  return coaches.find((c) => {
    const cname = c.name.toLowerCase();
    return cname === lower || cname.includes(lower) || lower.includes(cname.split(' ')[0]);
  });
}

export function parseNotesOrTranscript(
  rawText: string,
  coaches: Coach[],
  startTimeSec = 0
): ParsedMeetingNotes {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const transcript: TranscriptLine[] = [];
  const moments: TimelineMoment[] = [];
  const decisions: Decision[] = [];
  const actions: ActionItem[] = [];

  let cursorSec = startTimeSec;

  for (const line of lines) {
    // Strip WebVTT/SRT metadata lines
    if (/^(WEBVTT|\d+$|\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->)/.test(line)) {
      const arrowMatch = line.match(/^(\d{2}:\d{2}:\d{2})/);
      if (arrowMatch) {
        const parsed = parseTimestamp(arrowMatch[1]);
        if (parsed !== null) cursorSec = parsed;
      }
      continue;
    }

    let timeSec = cursorSec;
    let speakerName = 'Speaker';
    let text = line;

    // Pattern 1: "[12:34] Name: Text" or "12:34 Name: Text"
    const mTimeFirst = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*[-–]?\s*([^:]{1,40}):\s*(.+)$/);
    // Pattern 2: "Name (12:34): Text"
    const mNameTime = line.match(/^([^(]{1,40})\(\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*\)\s*:\s*(.+)$/);
    // Pattern 3: "Name: Text"
    const mSpeaker = line.match(/^([A-Za-z][A-Za-z0-9 .'-]{1,36}):\s*(.+)$/);

    if (mTimeFirst) {
      const parsed = parseTimestamp(mTimeFirst[1]);
      if (parsed !== null) timeSec = parsed;
      speakerName = mTimeFirst[2].trim();
      text = mTimeFirst[3].trim();
    } else if (mNameTime) {
      speakerName = mNameTime[1].trim();
      const parsed = parseTimestamp(mNameTime[2]);
      if (parsed !== null) timeSec = parsed;
      text = mNameTime[3].trim();
    } else if (mSpeaker && !/^(https?|note)$/i.test(mSpeaker[1].trim())) {
      speakerName = mSpeaker[1].trim();
      text = mSpeaker[2].trim();
    } else {
      text = line.replace(/^[-•*]\s*/, '').trim();
    }

    const lowerAll = `${speakerName}: ${text}`.toLowerCase();
    const isDecision =
      /^decision$/i.test(speakerName) ||
      /\b(decided|agreed|approved|confirmed|decision:|finalized)\b/.test(lowerAll);
    const isAction =
      /^(action|todo|task)$/i.test(speakerName) ||
      /\b(action:|todo:|will handle|needs to|please send|follow up|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow))\b/.test(
        lowerAll
      );
    const isQuestion = text.endsWith('?') || /^question$/i.test(speakerName);

    const matched = matchCoach(coaches, speakerName);
    const displaySpeaker =
      /^(decision|action|todo|task|question|highlight|note)$/i.test(speakerName)
        ? coaches[0]?.name || 'Host'
        : matched?.name || speakerName;

    const tag: TranscriptLine['tag'] = isDecision
      ? 'decision'
      : isAction
      ? 'action'
      : isQuestion
      ? 'question'
      : undefined;

    transcript.push({
      id: makeId('tr'),
      timeSec,
      speakerId: matched?.id,
      speakerName: displaySpeaker,
      text,
      tag,
    });

    if (isDecision) {
      decisions.push({
        id: makeId('dec'),
        timeSec,
        title: text.length > 96 ? `${text.slice(0, 93)}...` : text,
        context: `Extracted from ${displaySpeaker}'s note.`,
        confirmedByIds: matched ? [matched.id] : coaches[0] ? [coaches[0].id] : [],
        impact: 'normal',
      });
      moments.push({
        id: makeId('mom'),
        timeSec,
        type: 'decision',
        title: text.length > 72 ? `${text.slice(0, 69)}...` : text,
        summary: text,
        speakerId: matched?.id,
        important: true,
      });
    } else if (isAction) {
      const assigned =
        coaches.find((c) => text.toLowerCase().includes(c.name.toLowerCase().split(' ')[0])) ||
        matched ||
        coaches[0];
      actions.push({
        id: makeId('act'),
        timeSec,
        title: text.length > 110 ? `${text.slice(0, 107)}...` : text,
        assigneeId: assigned?.id || '',
        dueDate: 'To be confirmed',
        priority: /\b(urgent|asap|today|tomorrow)\b/i.test(text) ? 'high' : 'normal',
        done: false,
      });
      moments.push({
        id: makeId('mom'),
        timeSec,
        type: 'action',
        title: text.length > 72 ? `${text.slice(0, 69)}...` : text,
        summary: text,
        speakerId: assigned?.id,
      });
    } else if (isQuestion) {
      moments.push({
        id: makeId('mom'),
        timeSec,
        type: 'question',
        title: text.length > 72 ? `${text.slice(0, 69)}...` : text,
        summary: text,
        speakerId: matched?.id,
      });
    }

    cursorSec = timeSec + 45;
  }

  return { transcript, moments, decisions, actions };
}
