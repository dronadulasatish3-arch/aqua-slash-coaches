import React, { useState } from 'react';
import {
  UserPlus,
  Trash2,
  Share2,
  Video,
  Plus,
  RotateCcw,
  Save,
  ExternalLink,
  Check,
} from 'lucide-react';
import { AttendanceStatus, Coach, Meeting } from '../types';
import { COACH_COLORS } from '../data/demoMeetings';
import { getInitials, makeId } from '../utils/format';
import { DEFAULT_FOUNDER_WHATSAPP, normalizeWhatsAppNumber } from '../utils/share';

interface RosterViewProps {
  meeting: Meeting;
  meetings: Meeting[];
  onSelectMeeting: (id: string) => void;
  onUpdateMeeting: (updater: (prev: Meeting) => Meeting) => void;
  onCreateMeeting: (title: string, subtitle: string, meetUrl: string) => void;
  onResetDemo: () => void;
  onOpenShareForCoach: (coachId: string, missedMin: number) => void;
}

export const RosterView: React.FC<RosterViewProps> = ({
  meeting,
  meetings,
  onSelectMeeting,
  onUpdateMeeting,
  onCreateMeeting,
  onResetDemo,
  onOpenShareForCoach,
}) => {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Swimming Coach');
  const [newStatus, setNewStatus] = useState<AttendanceStatus>('late');
  const [newJoinedMin, setNewJoinedMin] = useState<number>(15);

  const [titleDraft, setTitleDraft] = useState(meeting.title);
  const [meetUrlDraft, setMeetUrlDraft] = useState(meeting.meetUrl);
  const [waDraft, setWaDraft] = useState(meeting.founderWhatsApp || DEFAULT_FOUNDER_WHATSAPP);
  const [summaryDraft, setSummaryDraft] = useState(meeting.hostSummary);
  const [savedNotice, setSavedNotice] = useState(false);

  const [showNewMeeting, setShowNewMeeting] = useState(false);
  const [nmTitle, setNmTitle] = useState('');
  const [nmSubtitle, setNmSubtitle] = useState('');
  const [nmUrl, setNmUrl] = useState('https://meet.google.com/new');

  React.useEffect(() => {
    setTitleDraft(meeting.title);
    setMeetUrlDraft(meeting.meetUrl);
    setWaDraft(meeting.founderWhatsApp || DEFAULT_FOUNDER_WHATSAPP);
    setSummaryDraft(meeting.hostSummary);
  }, [meeting.id, meeting.title, meeting.meetUrl, meeting.founderWhatsApp, meeting.hostSummary]);

  const handleAddCoach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const color = COACH_COLORS[meeting.coaches.length % COACH_COLORS.length];
    const coach: Coach = {
      id: makeId('coach'),
      name: newName.trim(),
      role: newRole.trim() || 'Swimming Coach',
      initials: getInitials(newName.trim()),
      color,
      status: newStatus,
      joinedAtMin: newStatus === 'late' ? newJoinedMin : newStatus === 'on_time' ? 0 : undefined,
      muted: true,
    };
    onUpdateMeeting((prev) => ({
      ...prev,
      coaches: [...prev.coaches, coach],
      updatedAt: Date.now(),
    }));
    setNewName('');
    setNewRole('Swimming Coach');
  };

  const updateCoach = (coachId: string, patch: Partial<Coach>) => {
    onUpdateMeeting((prev) => ({
      ...prev,
      coaches: prev.coaches.map((c) => {
        if (c.id !== coachId) return c;
        const next = { ...c, ...patch };
        if (patch.name !== undefined) {
          next.initials = getInitials(patch.name || 'C');
        }
        return next;
      }),
      updatedAt: Date.now(),
    }));
  };

  const removeCoach = (coachId: string) => {
    onUpdateMeeting((prev) => ({
      ...prev,
      coaches: prev.coaches.filter((c) => c.id !== coachId),
      updatedAt: Date.now(),
    }));
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMeeting((prev) => ({
      ...prev,
      title: titleDraft.trim() || prev.title,
      meetUrl: meetUrlDraft.trim() || prev.meetUrl,
      founderWhatsApp: normalizeWhatsAppNumber(waDraft),
      hostSummary: summaryDraft.trim(),
      updatedAt: Date.now(),
    }));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nmTitle.trim()) return;
    onCreateMeeting(
      nmTitle.trim(),
      nmSubtitle.trim() || 'Coach sync & late-joiner catch-up recap',
      nmUrl.trim() || 'https://meet.google.com/new'
    );
    setNmTitle('');
    setNmSubtitle('');
    setNmUrl('https://meet.google.com/new');
    setShowNewMeeting(false);
  };

  return (
    <div className="page-container">
      <div className="section-banner">
        <div>
          <span className="eyebrow">Organizer Controls</span>
          <h1>Coaches Roster &amp; Meeting Setup</h1>
          <p>
            Track which coaches joined on time, joined late, or missed — rename coach spots, paste
            your real Google Meet link, or create another coaching session.
          </p>
        </div>
        <div className="banner-actions">
          <button className="btn secondary" onClick={() => setShowNewMeeting((s) => !s)}>
            <Plus size={16} /> New Meeting
          </button>
          <button className="btn ghost" onClick={onResetDemo}>
            <RotateCcw size={15} /> Reset Original Script
          </button>
        </div>
      </div>

      {showNewMeeting && (
        <form className="card form-card" onSubmit={handleCreate}>
          <h3>Create a New Coaches Meeting</h3>
          <div className="form-grid-2">
            <label className="field">
              <span>Meeting Title *</span>
              <input
                required
                placeholder="e.g., Summer Batch Planning Call"
                value={nmTitle}
                onChange={(e) => setNmTitle(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Google Meet URL</span>
              <input
                placeholder="https://meet.google.com/abc-defg-hij"
                value={nmUrl}
                onChange={(e) => setNmUrl(e.target.value)}
              />
            </label>
          </div>
          <label className="field">
            <span>Short Subtitle / Purpose</span>
            <input
              placeholder="e.g., Pool schedule, community leads, and drill plan"
              value={nmSubtitle}
              onChange={(e) => setNmSubtitle(e.target.value)}
            />
          </label>
          <div className="form-actions">
            <button type="button" className="btn secondary" onClick={() => setShowNewMeeting(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <Plus size={15} /> Create Meeting
            </button>
          </div>
        </form>
      )}

      {meetings.length > 1 && (
        <div className="card">
          <h3>Saved Meetings ({meetings.length})</h3>
          <div className="meeting-switcher-list">
            {meetings.map((m) => (
              <button
                key={m.id}
                className={`meeting-switch-item ${m.id === meeting.id ? 'active' : ''}`}
                onClick={() => onSelectMeeting(m.id)}
              >
                <div>
                  <strong>{m.title}</strong>
                  <small>
                    {m.dateLabel} · {m.coaches.length} coaches
                  </small>
                </div>
                <span className={`pill small ${m.status === 'live' ? 'emerald' : 'slate'}`}>
                  {m.status}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-head-row">
          <div>
            <h3>Coach Attendance &amp; Personalized Catch-Up Links</h3>
            <p className="muted-tiny">
              Edit coach names inline, update their arrival minute, and send a custom Catch-Up link.
            </p>
          </div>
        </div>

        <div className="roster-table">
          {meeting.coaches.map((c) => (
            <div className="roster-row" key={c.id}>
              <div className="avatar-circle" style={{ background: c.color }}>
                {c.initials}
              </div>
              <div className="roster-fields">
                <input
                  className="inline-input bold"
                  value={c.name}
                  onChange={(e) => updateCoach(c.id, { name: e.target.value })}
                  aria-label="Coach name"
                />
                <input
                  className="inline-input sub"
                  value={c.role}
                  onChange={(e) => updateCoach(c.id, { role: e.target.value })}
                  aria-label="Coach role"
                />
              </div>

              <div className="roster-status-controls">
                <select
                  value={c.status}
                  onChange={(e) => {
                    const status = e.target.value as AttendanceStatus;
                    updateCoach(c.id, {
                      status,
                      joinedAtMin:
                        status === 'late' ? c.joinedAtMin ?? 15 : status === 'on_time' ? 0 : undefined,
                    });
                  }}
                >
                  <option value="on_time">On Time</option>
                  <option value="late">Joined Late</option>
                  <option value="missed">Missed Meeting</option>
                </select>

                {c.status === 'late' && (
                  <label className="min-input-wrap">
                    <span>Min</span>
                    <input
                      type="number"
                      min={1}
                      max={meeting.durationMin}
                      value={c.joinedAtMin ?? 15}
                      onChange={(e) =>
                        updateCoach(c.id, { joinedAtMin: Math.max(1, Number(e.target.value) || 1) })
                      }
                    />
                  </label>
                )}
              </div>

              <div className="roster-actions">
                {!c.isHost && (
                  <button
                    className="btn secondary small"
                    onClick={() =>
                      onOpenShareForCoach(
                        c.id,
                        c.status === 'late' && c.joinedAtMin ? c.joinedAtMin : meeting.durationMin
                      )
                    }
                  >
                    <Share2 size={14} /> Catch-Up Link
                  </button>
                )}
                {c.isHost ? (
                  <span className="pill small aqua">Host</span>
                ) : (
                  <button
                    className="icon-btn danger"
                    onClick={() => removeCoach(c.id)}
                    aria-label={`Remove ${c.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form className="add-coach-bar" onSubmit={handleAddCoach}>
          <input
            placeholder="Add coach name (e.g., Coach Karthik)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <input
            placeholder="Role (e.g., Swimming Coach)"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
          />
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as AttendanceStatus)}
          >
            <option value="late">Joined Late</option>
            <option value="missed">Missed</option>
            <option value="on_time">On Time</option>
          </select>
          {newStatus === 'late' && (
            <input
              type="number"
              className="num-short"
              min={1}
              max={meeting.durationMin}
              value={newJoinedMin}
              onChange={(e) => setNewJoinedMin(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Minute joined"
            />
          )}
          <button type="submit" className="btn primary">
            <UserPlus size={15} /> Add Coach
          </button>
        </form>
      </div>

      <form className="card form-card" onSubmit={handleSaveDetails}>
        <div className="card-head-row">
          <h3>Meeting Details &amp; Google Meet Link</h3>
          {meeting.meetUrl && (
            <a className="btn ghost small" href={meeting.meetUrl} target="_blank" rel="noreferrer">
              <Video size={14} /> Open Meet <ExternalLink size={12} />
            </a>
          )}
        </div>
        <div className="form-grid-2">
          <label className="field">
            <span>Meeting Title</span>
            <input value={titleDraft} onChange={(e) => setTitleDraft(e.target.value)} />
          </label>
          <label className="field">
            <span>Google Meet URL (Paste one fixed Meet link so all coaches join the same call)</span>
            <input
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
              value={meetUrlDraft}
              onChange={(e) => setMeetUrlDraft(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Founder WhatsApp Number (Where coach replies are sent)</span>
            <input
              placeholder="e.g., 6305252050"
              value={waDraft}
              onChange={(e) => setWaDraft(e.target.value)}
            />
          </label>
        </div>
        <label className="field">
          <span>Quick Catch-Up Summary (Shown at top of Catch-Up Page)</span>
          <textarea
            rows={4}
            value={summaryDraft}
            onChange={(e) => setSummaryDraft(e.target.value)}
          />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn primary">
            {savedNotice ? <Check size={15} /> : <Save size={15} />}
            {savedNotice ? 'Saved!' : 'Save Meeting Details'}
          </button>
        </div>
      </form>
    </div>
  );
};
