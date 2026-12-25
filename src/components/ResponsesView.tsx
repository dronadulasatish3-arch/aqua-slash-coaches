import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  MessageSquarePlus,
  Trash2,
  Users,
  Sparkles,
  Phone,
  MapPin,
} from 'lucide-react';
import { CoachResponse, Meeting } from '../types';
import { makeId } from '../utils/format';

interface ResponsesViewProps {
  meeting: Meeting;
  onAddResponse: (resp: CoachResponse) => void;
  onDeleteResponse: (id: string) => void;
}

export const ResponsesView: React.FC<ResponsesViewProps> = ({
  meeting,
  onAddResponse,
  onDeleteResponse,
}) => {
  const [filter, setFilter] = useState<'all' | CoachResponse['interested']>('all');
  const [copiedAll, setCopiedAll] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const [coachName, setCoachName] = useState('');
  const [phoneOrContact, setPhoneOrContact] = useState('');
  const [areaOrLocation, setAreaOrLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [interested, setInterested] = useState<CoachResponse['interested']>('yes');

  const stats = useMemo(() => {
    const responses = meeting.responses || [];
    return {
      total: responses.length,
      yes: responses.filter((r) => r.interested === 'yes').length,
      maybe: responses.filter((r) => r.interested === 'maybe').length,
      discuss: responses.filter((r) => r.interested === 'discuss').length,
    };
  }, [meeting.responses]);

  const filtered = useMemo(() => {
    const responses = meeting.responses || [];
    if (filter === 'all') return responses;
    return responses.filter((r) => r.interested === filter);
  }, [meeting.responses, filter]);

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachName.trim()) return;
    onAddResponse({
      id: makeId('resp'),
      coachName: coachName.trim(),
      phoneOrContact: phoneOrContact.trim() || undefined,
      areaOrLocation: areaOrLocation.trim() || undefined,
      availability: availability.trim() || undefined,
      q1Answer: q1Answer.trim(),
      q2Answer: q2Answer.trim(),
      interested,
      submittedAt: Date.now(),
    });
    setCoachName('');
    setPhoneOrContact('');
    setAreaOrLocation('');
    setAvailability('');
    setQ1Answer('');
    setQ2Answer('');
    setInterested('yes');
    setShowAddForm(false);
  };

  const handleCopyAll = async () => {
    const lines = (meeting.responses || []).map((r, i) =>
      [
        `${i + 1}. ${r.coachName} — ${r.interested === 'yes' ? 'INTERESTED (YES)' : r.interested === 'maybe' ? 'OPEN TO DISCUSS' : 'NEED DETAILS'}`,
        r.phoneOrContact ? `   Contact: ${r.phoneOrContact}` : '',
        r.areaOrLocation ? `   Location: ${r.areaOrLocation}` : '',
        r.availability ? `   Availability: ${r.availability}` : '',
        r.q1Answer ? `   Q1: ${r.q1Answer}` : '',
        r.q2Answer ? `   Q2: ${r.q2Answer}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    const out = `Aqua Slash — Coach Responses (${meeting.responses.length})\n\n${lines.join('\n\n')}`;
    try {
      await navigator.clipboard.writeText(out);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = out;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const badgeInfo = (val: CoachResponse['interested']) => {
    if (val === 'yes') return { label: 'Interested in Joining', cls: 'emerald' };
    if (val === 'maybe') return { label: 'Open to Discuss', cls: 'amber' };
    return { label: 'Needs 1-on-1 Details', cls: 'aqua' };
  };

  return (
    <div className="page-container">
      <div className="section-banner">
        <div>
          <span className="eyebrow">Founder Review · Satish</span>
          <h1>Coach Inputs & Commitment Tracker</h1>
          <p>
            Responses to Question 1, Question 2, and Section 7 commitment — both submitted from the
            Catch-Up page and logged manually from WhatsApp replies.
          </p>
        </div>
        <div className="banner-actions">
          <button className="btn secondary" onClick={() => setShowAddForm((s) => !s)}>
            <MessageSquarePlus size={16} /> Log Coach Reply
          </button>
          {stats.total > 0 && (
            <button className="btn primary" onClick={handleCopyAll}>
              {copiedAll ? <Check size={16} /> : <Copy size={16} />}
              {copiedAll ? 'Copied Summary' : 'Copy All'}
            </button>
          )}
        </div>
      </div>

      <div className="kpi-row">
        <div className="kpi-tile">
          <span className="kpi-val">{stats.total}</span>
          <span className="kpi-lbl">Total Responses</span>
        </div>
        <div className="kpi-tile emerald">
          <span className="kpi-val">{stats.yes}</span>
          <span className="kpi-lbl">Interested (Yes)</span>
        </div>
        <div className="kpi-tile amber">
          <span className="kpi-val">{stats.maybe}</span>
          <span className="kpi-lbl">Open to Discuss</span>
        </div>
        <div className="kpi-tile aqua">
          <span className="kpi-val">{stats.discuss}</span>
          <span className="kpi-lbl">Need 1-on-1 Call</span>
        </div>
      </div>

      {showAddForm && (
        <form className="card form-card" onSubmit={handleSubmitManual}>
          <h3>Log a Coach&apos;s Reply (From WhatsApp / Phone / Live Call)</h3>
          <div className="form-grid-2">
            <label className="field">
              <span>Coach Name *</span>
              <input
                required
                placeholder="e.g., Coach Arjun"
                value={coachName}
                onChange={(e) => setCoachName(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Commitment Status</span>
              <select
                value={interested}
                onChange={(e) => setInterested(e.target.value as CoachResponse['interested'])}
              >
                <option value="yes">Yes — Interested in joining Aqua Slash</option>
                <option value="maybe">Open — Would like to discuss further</option>
                <option value="discuss">Need details — Schedule 1-on-1 call</option>
              </select>
            </label>
            <label className="field">
              <span>Phone / Contact (Optional)</span>
              <input
                placeholder="WhatsApp number or email"
                value={phoneOrContact}
                onChange={(e) => setPhoneOrContact(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Area / Availability (Optional)</span>
              <input
                placeholder="e.g., South City · Weekday mornings"
                value={areaOrLocation}
                onChange={(e) => setAreaOrLocation(e.target.value)}
              />
            </label>
          </div>
          <label className="field">
            <span>Question 1 Answer (Low enrollment & inconsistent coach income)</span>
            <textarea
              rows={2}
              value={q1Answer}
              onChange={(e) => setQ1Answer(e.target.value)}
              placeholder="Paste their suggestion for Question 1..."
            />
          </label>
          <label className="field">
            <span>Question 2 Answer (Ideas / business propositions for Aqua Slash)</span>
            <textarea
              rows={2}
              value={q2Answer}
              onChange={(e) => setQ2Answer(e.target.value)}
              placeholder="Paste their suggestion for Question 2..."
            />
          </label>
          <label className="field">
            <span>Preferred Follow-Up Slot (Optional)</span>
            <input
              placeholder="e.g., Available after 6 PM for 1-on-1 call"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            />
          </label>
          <div className="form-actions">
            <button type="button" className="btn secondary" onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <CheckCircle2 size={16} /> Save Coach Reply
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar">
        {(['all', 'yes', 'maybe', 'discuss'] as const).map((key) => (
          <button
            key={key}
            className={`chip ${filter === key ? 'active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {key === 'all'
              ? `All (${stats.total})`
              : key === 'yes'
              ? `Interested (${stats.yes})`
              : key === 'maybe'
              ? `Open (${stats.maybe})`
              : `1-on-1 Call (${stats.discuss})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-card">
          <div className="empty-icon">
            <Users size={26} />
          </div>
          <h3>No coach responses recorded yet</h3>
          <p>
            Coaches can submit directly inside the <strong>Catch-Up</strong> view (Sections 5 &amp;
            7), or click <strong>Log Coach Reply</strong> above when they reply on WhatsApp or
            phone.
          </p>
          <div className="empty-hint">
            <Sparkles size={14} />
            <span>
              Note: Responses saved inside a single browser are stored locally on that device —
              coaches on shared links also get a one-click <strong>Copy WhatsApp Reply</strong>{' '}
              button to send directly to Satish.
            </span>
          </div>
        </div>
      ) : (
        <div className="response-list">
          {filtered.map((r) => {
            const info = badgeInfo(r.interested);
            return (
              <div className="card response-card" key={r.id}>
                <div className="response-head">
                  <div>
                    <div className="response-name-row">
                      <h3>{r.coachName}</h3>
                      <span className={`pill ${info.cls}`}>{info.label}</span>
                    </div>
                    <div className="response-meta">
                      <span>
                        <Clock size={13} /> {new Date(r.submittedAt).toLocaleString()}
                      </span>
                      {r.phoneOrContact && (
                        <span>
                          <Phone size={13} /> {r.phoneOrContact}
                        </span>
                      )}
                      {r.areaOrLocation && (
                        <span>
                          <MapPin size={13} /> {r.areaOrLocation}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    className="icon-btn danger"
                    onClick={() => onDeleteResponse(r.id)}
                    aria-label={`Remove ${r.coachName}'s response`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {(r.q1Answer || r.q2Answer) && (
                  <div className="response-qa-grid">
                    <div className="qa-block">
                      <span className="qa-label">Question 1 Answer</span>
                      <p>{r.q1Answer || 'No response entered.'}</p>
                    </div>
                    <div className="qa-block">
                      <span className="qa-label">Question 2 Answer</span>
                      <p>{r.q2Answer || 'No response entered.'}</p>
                    </div>
                  </div>
                )}

                {r.availability && (
                  <div className="response-note">
                    <strong>Availability / Follow-up:</strong> {r.availability}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
