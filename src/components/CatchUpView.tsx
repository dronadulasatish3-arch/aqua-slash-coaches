import React, { useMemo, useState } from 'react';
import {
  Share2,
  ExternalLink,
  Clock,
  CheckCircle2,
  Circle,
  AlertTriangle,
  MessageSquareHeart,
  Waves,
  Target,
  TrendingUp,
  IndianRupee,
  Megaphone,
  Compass,
  Users,
  Check,
  Copy,
  Search,
  Sparkles,
  Volume2,
  Download,
  HeartHandshake,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
  Globe,
  Video,
} from 'lucide-react';
import { CoachResponse, Meeting, MomentType } from '../types';
import {
  buildAutoSummaryBullets,
  formatTime,
  getCoachById,
  getMomentLabel,
  makeId,
} from '../utils/format';
import {
  buildCoachReplyMessage,
  buildCoachReplyWhatsAppUrl,
  formatWhatsAppDisplay,
} from '../utils/share';
import { buildStandaloneHtmlExport, triggerFileDownload } from '../utils/exportHtml';
import { GuidedWalkthrough } from './GuidedWalkthrough';
import { CommunitySlidesViewer } from './CommunitySlidesViewer';
import { RescueAwarenessCard } from './RescueAwarenessCard';
import { PartnersSection } from './PartnersSection';
import { AquaSlashLogo } from './AquaSlashLogo';
import { LiveCallModal } from './LiveCallModal';
import { StudioTab } from './FounderStudioView';
import { DEFAULT_SITE_CONTENT, SiteContent } from '../data/siteContent';

interface CatchUpViewProps {
  meeting: Meeting;
  content?: SiteContent;
  audioRecapUrl: string | null;
  sharedCoachId?: string;
  initialMissedMin?: number;
  isSharedReadOnly?: boolean;
  isFounder?: boolean;
  onUpdateMeeting: (updater: (prev: Meeting) => Meeting) => void;
  onAddResponse: (resp: CoachResponse) => void;
  onOpenShare: (coachId?: string, missedMin?: number) => void;
  onGoToMeet: () => void;
  onOpenStudio?: (tab?: StudioTab) => void;
  onExitSharedMode?: () => void;
}

type RecapTab = 'deck' | 'timeline' | 'tasks' | 'transcript' | 'attendance';

export const CatchUpView: React.FC<CatchUpViewProps> = ({
  meeting,
  content = DEFAULT_SITE_CONTENT,
  audioRecapUrl,
  sharedCoachId,
  initialMissedMin,
  isSharedReadOnly,
  isFounder = false,
  onUpdateMeeting,
  onAddResponse,
  onOpenShare,
  onGoToMeet,
  onOpenStudio,
  onExitSharedMode,
}) => {
  const [viewMode, setViewMode] = useState<'guided' | 'overview'>(
    meeting.deck ? 'guided' : 'overview'
  );
  const [missedUntilMin, setMissedUntilMin] = useState<number>(
    initialMissedMin !== undefined ? initialMissedMin : meeting.durationMin
  );
  const [recapTab, setRecapTab] = useState<RecapTab>(meeting.deck ? 'deck' : 'timeline');
  const [momentFilter, setMomentFilter] = useState<'all' | MomentType>('all');
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActionCoach, setSelectedActionCoach] = useState<string>('all');
  const [liveCallOpen, setLiveCallOpen] = useState(false);

  // Coach interactive response form (Section 5 + Section 7)
  const targetCoach = getCoachById(meeting.coaches, sharedCoachId);
  const [coachName, setCoachName] = useState(
    targetCoach && !targetCoach.name.includes('Rename') ? targetCoach.name : ''
  );
  const [phoneOrContact, setPhoneOrContact] = useState('');
  const [areaOrLocation, setAreaOrLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [interested, setInterested] = useState<CoachResponse['interested']>('yes');
  const [submittedResp, setSubmittedResp] = useState<CoachResponse | null>(null);
  const [copiedReply, setCopiedReply] = useState(false);

  const missedUntilSec = missedUntilMin * 60;
  const isFullRecap = missedUntilMin >= meeting.durationMin;

  const autoBullets = useMemo(
    () => buildAutoSummaryBullets(meeting, isFullRecap ? undefined : missedUntilSec),
    [meeting, isFullRecap, missedUntilSec]
  );

  const missedCounts = useMemo(() => {
    const secsCovered = (meeting.deck?.sections || []).filter((s) => s.startSec <= missedUntilSec);
    const moments = meeting.moments.filter((m) => m.timeSec <= missedUntilSec);
    const decisions = meeting.decisions.filter((d) => d.timeSec <= missedUntilSec);
    const actions = meeting.actions.filter((a) => a.timeSec <= missedUntilSec);
    return {
      sections: secsCovered.length,
      moments: moments.length,
      decisions: decisions.length,
      actions: actions.length,
    };
  }, [meeting, missedUntilSec]);

  const filteredMoments = useMemo(() => {
    return [...meeting.moments]
      .sort((a, b) => a.timeSec - b.timeSec)
      .filter((m) => (momentFilter === 'all' ? true : m.type === momentFilter))
      .filter((m) => (onlyMissed ? m.timeSec <= missedUntilSec : true));
  }, [meeting.moments, momentFilter, onlyMissed, missedUntilSec]);

  const filteredActions = useMemo(() => {
    if (selectedActionCoach === 'all') return meeting.actions;
    return meeting.actions.filter((a) => a.assigneeId === selectedActionCoach);
  }, [meeting.actions, selectedActionCoach]);

  const filteredTranscript = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return meeting.transcript.filter((line) => {
      if (onlyMissed && line.timeSec > missedUntilSec) return false;
      if (!q) return true;
      return (
        line.text.toLowerCase().includes(q) || line.speakerName.toLowerCase().includes(q)
      );
    });
  }, [meeting.transcript, searchQuery, onlyMissed, missedUntilSec]);

  const lateOrMissedCoaches = useMemo(
    () => meeting.coaches.filter((c) => c.status === 'late' || c.status === 'missed'),
    [meeting.coaches]
  );

  const handleToggleAction = (actionId: string) => {
    onUpdateMeeting((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => (a.id === actionId ? { ...a, done: !a.done } : a)),
      updatedAt: Date.now(),
    }));
  };

  const handleSubmitCoachForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachName.trim()) return;
    const resp: CoachResponse = {
      id: makeId('resp'),
      coachName: coachName.trim(),
      phoneOrContact: phoneOrContact.trim() || undefined,
      areaOrLocation: areaOrLocation.trim() || undefined,
      availability: availability.trim() || undefined,
      q1Answer: q1Answer.trim(),
      q2Answer: q2Answer.trim(),
      interested,
      submittedAt: Date.now(),
    };
    onAddResponse(resp);
    setSubmittedResp(resp);
  };

  const handleCopyReply = async () => {
    if (!submittedResp) return;
    const text = buildCoachReplyMessage(meeting, submittedResp);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedReply(true);
    setTimeout(() => setCopiedReply(false), 2000);
  };

  const scrollToSection = (num: number) => {
    setRecapTab('deck');
    setTimeout(() => {
      document.getElementById(`as-sec-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleDownloadOffline = () => {
    const slug = meeting.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    triggerFileDownload(
      `${slug || 'aqua-slash'}-catchup.html`,
      buildStandaloneHtmlExport(meeting),
      'text/html;charset=utf-8'
    );
  };

  const getQuestionIcon = (num: number) => {
    switch (num) {
      case 1:
        return <Waves size={18} />;
      case 2:
        return <ShieldCheck size={18} />;
      case 3:
        return <Target size={18} />;
      case 4:
        return <TrendingUp size={18} />;
      case 5:
        return <Compass size={18} />;
      case 6:
        return <IndianRupee size={18} />;
      default:
        return <Megaphone size={18} />;
    }
  };

  const deck = meeting.deck;

  return (
    <div className="page-container">
      {isSharedReadOnly && (
        <div className="notice-banner info">
          <span>
            <strong>Catch-Up Snapshot</strong>
            {targetCoach ? ` prepared for ${targetCoach.name}` : ' — shared meeting recap'}.
          </span>
          {onExitSharedMode && (
            <button className="btn secondary small" onClick={onExitSharedMode}>
              Open Organizer Mode
            </button>
          )}
        </div>
      )}

      {/* Hero Catch-Up Banner */}
      <section className="hero-banner">
        <div className="hero-top-meta">
          <span className={`hero-status ${meeting.status}`}>
            {meeting.status === 'live'
              ? 'LIVE · CATCH-UP READY'
              : meeting.status === 'ended'
              ? 'COMPLETED RECAP'
              : 'SCHEDULED'}
          </span>
          <span className="hero-date">
            <Clock size={14} /> {meeting.dateLabel} · {meeting.scheduledTime}
          </span>
          {deck && <span className="hero-founder">Founder: {content.brand.founder}</span>}
        </div>

        <div className="hero-brand-row">
          <AquaSlashLogo size={54} src={content.brand.logoSrc} />
          <div>
            <h1 className="hero-title">{content.hero.title}</h1>
            <p className="hero-subtitle">{content.hero.subtitle}</p>
          </div>
        </div>

        {deck && (
          <div className="hero-tagline">
            <Waves size={17} />
            <span>{content.brand.tagline}</span>
          </div>
        )}

        <div className="hero-actions">
          {isFounder && (
            <button className="btn hero-primary" onClick={() => onOpenShare()}>
              <Share2 size={16} /> Share Catch-Up to Late Coaches
            </button>
          )}
          <button
            className={`btn ${isFounder ? 'hero-glass' : 'hero-primary'}`}
            onClick={() => setLiveCallOpen(true)}
          >
            <Video size={16} /> Join Live Video Call
          </button>
          <a
            className="btn hero-glass"
            href={meeting.meetUrl || 'https://meet.google.com/new'}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={16} /> Join Google Meet
          </a>
          {deck?.websiteUrl && (
            <a
              className="btn hero-glass"
              href={deck.websiteUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Globe size={16} /> Aqua Slash Website
            </a>
          )}
          {isFounder && (
            <button className="btn hero-glass" onClick={handleDownloadOffline}>
              <Download size={16} /> Offline HTML Card
            </button>
          )}
          {isFounder && !isSharedReadOnly && (
            <button className="btn hero-glass" onClick={onGoToMeet}>
              Open Meet Room <ArrowRight size={15} />
            </button>
          )}
        </div>
      </section>

      {/* Mode Switcher: Guided Step-by-Step vs Full Overview */}
      {deck && (
        <div className="mode-switch-bar">
          <div className="mode-switch-pills" role="tablist" aria-label="Reading mode">
            <button
              role="tab"
              aria-selected={viewMode === 'guided'}
              className={`mode-pill ${viewMode === 'guided' ? 'active' : ''}`}
              onClick={() => setViewMode('guided')}
            >
              Step-by-Step (One by One)
            </button>
            <button
              role="tab"
              aria-selected={viewMode === 'overview'}
              className={`mode-pill ${viewMode === 'overview' ? 'active' : ''}`}
              onClick={() => setViewMode('overview')}
            >
              Full Overview &amp; Timeline
            </button>
          </div>
          <span className="muted-tiny">
            {viewMode === 'guided'
              ? 'Read each step, answer Q1 & Q2, then confirm startup commitment'
              : 'Browse timeline, decisions, transcript & coach attendance'}
          </span>
        </div>
      )}

      {/* GUIDED ONE-BY-ONE READER (DEFAULT!) */}
      {deck && viewMode === 'guided' ? (
        <GuidedWalkthrough
          meeting={meeting}
          content={content}
          isFounder={isFounder}
          prefillCoachName={
            targetCoach && !targetCoach.name.includes('Rename') ? targetCoach.name : undefined
          }
          onSaveResponse={onAddResponse}
          onSwitchToOverview={() => setViewMode('overview')}
          onOpenStudio={onOpenStudio}
        />
      ) : (
        <>
          {/* Interactive Late-Coach Time Scrubber */}
      <section className="card scrubber-card">
        <div className="scrubber-head">
          <div>
            <h2>
              {targetCoach
                ? `Welcome, ${targetCoach.name} — See What You Missed`
                : 'Joined Late or Missed the Meeting?'}
            </h2>
            <p>
              Pick when you arrived — we highlight everything that happened{' '}
              <strong>before</strong> you joined.
            </p>
          </div>
          <div className="missed-window-pill">
            {isFullRecap
              ? `Full Recap (00:00 – ${formatTime(meeting.durationMin * 60)})`
              : `Missed 00:00 – ${formatTime(missedUntilSec)}`}
          </div>
        </div>

        <div className="scrubber-presets">
          <button
            className={`chip ${isFullRecap ? 'active' : ''}`}
            onClick={() => setMissedUntilMin(meeting.durationMin)}
          >
            Missed Everything (Full Recap)
          </button>
          {deck && (
            <>
              <button
                className={`chip ${missedUntilMin === 7 ? 'active' : ''}`}
                onClick={() => setMissedUntilMin(7)}
              >
                Joined at 7m (After Intro)
              </button>
              <button
                className={`chip ${missedUntilMin === 16 ? 'active' : ''}`}
                onClick={() => setMissedUntilMin(16)}
              >
                Joined at 16m (After 7 Qs)
              </button>
              <button
                className={`chip ${missedUntilMin === 26 ? 'active' : ''}`}
                onClick={() => setMissedUntilMin(26)}
              >
                Joined at 26m (At Ideas)
              </button>
            </>
          )}
        </div>

        <div className="scrubber-slider-row">
          <span className="ts-chip">00:00</span>
          <input
            type="range"
            min={0}
            max={meeting.durationMin}
            value={missedUntilMin}
            onChange={(e) => setMissedUntilMin(Number(e.target.value))}
            aria-label="When did you join the meeting"
          />
          <span className="ts-chip">{formatTime(meeting.durationMin * 60)}</span>
        </div>

        <div className="scrubber-stats">
          {deck && (
            <span>
              <strong>{missedCounts.sections}</strong> / {deck.sections.length} Sections
            </span>
          )}
          <span>
            <strong>{missedCounts.moments}</strong> Key Moments
          </span>
          <span>
            <strong>{missedCounts.decisions}</strong> Decisions
          </span>
          <span>
            <strong>{missedCounts.actions}</strong> Action Items
          </span>
        </div>

        {deck && (
          <div className="quick-jump-strip">
            {deck.sections.map((s) => {
              const missed = s.startSec <= missedUntilSec;
              return (
                <button
                  key={s.number}
                  className={`jump-pill ${missed ? 'missed' : 'seen'}`}
                  onClick={() => scrollToSection(s.number)}
                  title={missed ? 'Covered before you joined' : 'After your arrival time'}
                >
                  <span className="jnum">{s.number}</span>
                  <span>{s.shortTitle}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Audio Recap Player (when recorded in Meet Room) */}
      {audioRecapUrl && (
        <section className="card audio-card">
          <div className="audio-card-row">
            <div className="icon-pill aqua">
              <Volume2 size={18} />
            </div>
            <div>
              <h3>Listen to Host Audio Recap</h3>
              <p className="muted-tiny">Recorded live in the Aqua Slash Meet Room</p>
            </div>
            <audio controls src={audioRecapUrl} className="audio-player-full" />
          </div>
        </section>
      )}

      {/* 30-Second Quick Summary Card */}
      <section className="card tldr-card">
        <div className="tldr-head">
          <div className="label-with-icon">
            <Sparkles size={17} className="aqua-icon" />
            <h3>30-Second Catch-Up Summary</h3>
          </div>
          <span className="pill small aqua">
            {isFullRecap ? 'Full Meeting' : `00:00 → ${formatTime(missedUntilSec)}`}
          </span>
        </div>
        <p className="tldr-host-note">{meeting.hostSummary}</p>
        <ul className="tldr-bullets">
          {autoBullets.map((b, i) => (
            <li key={i}>
              <CheckCircle2 size={15} />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* View Switch Tabs */}
      <div className="subtabs-bar" role="tablist">
        {deck && (
          <button
            className={`subtab ${recapTab === 'deck' ? 'active' : ''}`}
            onClick={() => setRecapTab('deck')}
          >
            Full Meeting Brief (1–8)
          </button>
        )}
        <button
          className={`subtab ${recapTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setRecapTab('timeline')}
        >
          Timeline ({meeting.moments.length})
        </button>
        <button
          className={`subtab ${recapTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setRecapTab('tasks')}
        >
          Decisions &amp; Actions ({meeting.decisions.length + meeting.actions.length})
        </button>
        <button
          className={`subtab ${recapTab === 'transcript' ? 'active' : ''}`}
          onClick={() => setRecapTab('transcript')}
        >
          Transcript &amp; Chat ({meeting.transcript.length})
        </button>
        {isFounder && (
          <button
            className={`subtab ${recapTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setRecapTab('attendance')}
          >
            Attendance ({lateOrMissedCoaches.length} Late/Missed)
          </button>
        )}
      </div>

      {/* TAB 1: FULL AQUA SLASH 8-SECTION BRIEF */}
      {recapTab === 'deck' && deck && (
        <div className="deck-stack">
          {/* Section 1: Founder Intro */}
          <article
            id="as-sec-1"
            className={`card deck-section ${deck.sections[0].startSec <= missedUntilSec ? 'in-missed' : 'after-arrival'}`}
          >
            <div className="deck-sec-head">
              <div className="sec-num-badge">1</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[0].startSec)} – {formatTime(deck.sections[0].endSec)}
                  </span>
                  {deck.sections[0].startSec <= missedUntilSec && !isFullRecap && (
                    <span className="pill small amber">You Missed This</span>
                  )}
                </div>
                <h2>Founder Introduction</h2>
              </div>
            </div>
            <blockquote className="founder-quote">
              <div className="visual-banner portrait">
                <img src="./visuals/step-founder.jpg" alt="Aqua Slash coaches and swimmers smiling in the pool" />
                <span className="visual-pill">Aqua Slash Team · Hyderabad</span>
              </div>
              {deck.sections[0].paragraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <footer>— {deck.founder}, Founder of {deck.brand}</footer>
            </blockquote>
          </article>

          {/* Section 2: Introduction to Aqua Slash */}
          <article
            id="as-sec-2"
            className={`card deck-section ${deck.sections[1].startSec <= missedUntilSec ? 'in-missed' : 'after-arrival'}`}
          >
            <div className="deck-sec-head">
              <div className="sec-num-badge">2</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[1].startSec)} – {formatTime(deck.sections[1].endSec)}
                  </span>
                  {deck.sections[1].startSec <= missedUntilSec && !isFullRecap && (
                    <span className="pill small amber">You Missed This</span>
                  )}
                </div>
                <h2>Introduction to Aqua Slash</h2>
              </div>
            </div>
            <div className="visual-banner" style={{ marginBottom: 14 }}>
              <img src="./visuals/step-about.jpg" alt="Partner community swimming pool surrounded by residential towers" />
              <span className="visual-pill">Partner Community Pool · Financial District</span>
            </div>
            <div className="prose-block">
              {deck.sections[1].paragraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="tagline-callout">
              <Waves size={22} />
              <div>
                <small>Our Tagline</small>
                <strong>{deck.tagline}</strong>
              </div>
            </div>
          </article>

          {/* Community & Training Slides Showcase */}
          {deck.communitySlides && deck.communitySlides.length > 0 && (
            <article className="card deck-section">
              <div className="deck-sec-head">
                <div className="sec-num-badge aqua">Slides</div>
                <div>
                  <div className="sec-meta-line">
                    <span className="ts-chip">{deck.communitySlides.length} Slides</span>
                    <span className="pill small emerald">Real Communities &amp; Proof</span>
                  </div>
                  <h2>Aqua Slash Communities &amp; Training Highlights</h2>
                </div>
              </div>
              <CommunitySlidesViewer slides={content.communitySlides} />
            </article>
          )}

          {/* Section 3: Seven Business Questions */}
          <article
            id="as-sec-3"
            className={`card deck-section ${deck.sections[2].startSec <= missedUntilSec ? 'in-missed' : 'after-arrival'}`}
          >
            <div className="deck-sec-head">
              <div className="sec-num-badge">3</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[2].startSec)} – {formatTime(deck.sections[2].endSec)}
                  </span>
                  {deck.sections[2].startSec <= missedUntilSec && !isFullRecap && (
                    <span className="pill small amber">You Missed This</span>
                  )}
                </div>
                <h2>Our Seven Business Questions</h2>
              </div>
            </div>

            {/* Highlight Q3 Targets prominently */}
            <div className="targets-spotlight">
              <div className="targets-title-row">
                <Target size={18} />
                <h3>3. What are Aqua Slash&apos;s short-term goals?</h3>
              </div>
              <div className="targets-grid">
                <div className="target-card primary">
                  <div className="target-period">By the end of 2027 Summer</div>
                  <div className="target-metrics-grid">
                    <div className="metric-box">
                      <strong>18</strong>
                      <span>Active Communities</span>
                    </div>
                    <div className="metric-box">
                      <strong>800+</strong>
                      <span>Total Students</span>
                    </div>
                    <div className="metric-box">
                      <strong>400–600</strong>
                      <span>Active Students</span>
                    </div>
                    <div className="metric-box">
                      <strong>₹8 lakh</strong>
                      <span>Net Income Target</span>
                    </div>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: '18%' }} />
                  </div>
                  <small className="bar-caption">18% of 2029 community milestone (18 / 100)</small>
                </div>

                <div className="target-card dark">
                  <div className="target-period">By the end of 2029</div>
                  <div className="target-metrics-grid">
                    <div className="metric-box">
                      <strong>100</strong>
                      <span>Communities</span>
                    </div>
                    <div className="metric-box">
                      <strong>~4,804</strong>
                      <span>Approx. Students</span>
                    </div>
                    <div className="metric-box span-2">
                      <strong>₹20 lakh</strong>
                      <span>Income Target</span>
                    </div>
                  </div>
                  <div className="bar-track dark">
                    <div className="bar-fill cyan" style={{ width: '100%' }} />
                  </div>
                  <small className="bar-caption">Full 2029 expansion goal (100 communities)</small>
                </div>
              </div>
            </div>

            <div className="bq-grid">
              {deck.businessQuestions
                .filter((q) => q.number !== 3)
                .map((q) => (
                  <div className={`bq-card q-${q.number}`} key={q.number}>
                    <div className="bq-head">
                      <span className="bq-icon">{getQuestionIcon(q.number)}</span>
                      <h4>
                        {q.number}. {q.question}
                      </h4>
                    </div>
                    {q.number === 5 ? (
                      <ol className="roadmap-steps">
                        {q.bullets?.map((b, i) => (
                          <li key={i}>
                            <span className="step-dot">{i + 1}</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ol>
                    ) : q.number === 6 ? (
                      <div className="money-flow-wrap compact">
                        <div className="money-flow-row compact">
                          <div className="mf-box total">
                            <span className="mf-badge">Incoming</span>
                            <strong>Student Fee</strong>
                          </div>
                          <span className="mf-op">−</span>
                          <div className="mf-box pay">
                            <span className="mf-badge warn">We Pay</span>
                            <strong>Community Fee</strong>
                          </div>
                          <span className="mf-op">−</span>
                          <div className="mf-box pay">
                            <span className="mf-badge warn">We Pay</span>
                            <strong>Coach Pay</strong>
                          </div>
                          <span className="mf-op">=</span>
                          <div className="mf-box income">
                            <span className="mf-badge ok">Remaining</span>
                            <strong>Aqua Slash</strong>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <ul className="bq-list">
                          {q.bullets?.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                        {q.number === 1 && (
                          <div style={{ marginTop: 12 }}>
                            <RescueAwarenessCard />
                          </div>
                        )}
                        {q.number === 7 && deck.websiteUrl && (
                          <a
                            className="btn secondary small"
                            style={{ marginTop: 10 }}
                            href={deck.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Globe size={14} /> Open Aqua Slash Website <ExternalLink size={12} />
                          </a>
                        )}
                      </>
                    )}
                  </div>
                ))}
            </div>
          </article>

          {/* Section 4: The Two Problems */}
          <article
            id="as-sec-4"
            className={`card deck-section ${deck.sections[3].startSec <= missedUntilSec ? 'in-missed' : 'after-arrival'}`}
          >
            <div className="deck-sec-head">
              <div className="sec-num-badge warn">4</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[3].startSec)} – {formatTime(deck.sections[3].endSec)}
                  </span>
                  {deck.sections[3].startSec <= missedUntilSec && !isFullRecap && (
                    <span className="pill small amber">You Missed This</span>
                  )}
                </div>
                <h2>The Two Problems We Are Facing</h2>
              </div>
            </div>

            <div className="visual-banner" style={{ marginBottom: 14 }}>
              <img src="./visuals/step-problems.jpg" alt="Quiet empty outdoor swimming pool at overcast twilight after summer" />
              <span className="visual-pill warn">Off-Season Challenge</span>
            </div>
            <div className="two-col-cards">
              {deck.problems.map((p) => (
                <div className="problem-card" key={p.number}>
                  <div className="prob-label">
                    <AlertTriangle size={15} /> Problem {p.number}
                  </div>
                  <h3>{p.title}</h3>
                  <p>&ldquo;{p.quote}&rdquo;</p>
                </div>
              ))}
            </div>
          </article>

          {/* Section 5 & 6 & 7: Coaches Perspective + Initial Ideas + Commitment */}
          <article
            id="as-sec-6"
            className={`card deck-section ${deck.sections[5].startSec <= missedUntilSec ? 'in-missed' : 'after-arrival'}`}
          >
            <div className="deck-sec-head">
              <div className="sec-num-badge">6</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[5].startSec)} – {formatTime(deck.sections[5].endSec)}
                  </span>
                </div>
                <h2>What We Have Come Up With</h2>
              </div>
            </div>
            <div className="visual-banner" style={{ marginBottom: 14 }}>
              <img src="./visuals/step-plan.jpg" alt="Partner residential township towers in Hyderabad" />
              <span className="visual-pill">Multi-Location Community Network</span>
            </div>
            <p className="lead-text">Our initial thoughts are:</p>
            <div className="ideas-grid">
              {deck.initialIdeas.map((idea, i) => (
                <div className="idea-tile" key={i}>
                  <Lightbulb size={17} />
                  <span>{idea}</span>
                </div>
              ))}
            </div>
            <div className="notice-banner info">
              These are our initial ideas. We want to hear your suggestions before finalizing the
              system.
            </div>
            <div className="why-deck-wrap">
              <div className="why-deck-head">
                <span className="g-step-eyebrow">Academy &amp; Community Plan Deck</span>
                <h3>Why {content.brand.name}? — Connecting Academies &amp; Communities</h3>
              </div>
              <CommunitySlidesViewer slides={content.whySlides} showGroups={false} />
            </div>
            <div className="why-deck-wrap">
              <div className="why-deck-head">
                <span className="g-step-eyebrow emerald">Our Partners</span>
                <h3>
                  {content.partners.navyaAqua.name} &amp; {content.partners.gameTheory.name} —
                  Maintenance &amp; Academy Partners
                </h3>
              </div>
              <PartnersSection content={content} />
            </div>
          </article>

          {/* Section 5 + Section 7 INTERACTIVE COACH RESPONSE & COMMITMENT */}
          <article id="as-sec-5" className="card deck-section interactive-card">
            <div className="deck-sec-head">
              <div className="sec-num-badge aqua">5 &amp; 7</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">Action for Late / Absent Coaches</span>
                  <span className="pill small emerald">Interactive</span>
                </div>
                <h2>Coaches&apos; Perspective &amp; Commitment</h2>
              </div>
            </div>

            <div className="visual-banner portrait" style={{ marginBottom: 14 }}>
              <img src="./visuals/step-ideas.jpg" alt="Four Indian swimming coaches collaborating poolside over a strategy board" />
              <span className="visual-pill">Coaches Brainstorming Together</span>
            </div>
            <p className="lead-text">Now we want to hear your suggestions.</p>

            <div className="two-col-cards coach-q-display">
              {deck.coachQuestions.map((cq) => (
                <div className="coach-q-card" key={cq.number}>
                  <div className="cq-badge">
                    <HelpCircle size={15} /> {cq.title}
                  </div>
                  <p>&ldquo;{cq.prompt}&rdquo;</p>
                </div>
              ))}
            </div>

            <div id="as-sec-7" className="commitment-callout">
              <div className="commit-icon">
                <HeartHandshake size={24} />
              </div>
              <div>
                <h3>7. Coach Commitment</h3>
                <p>
                  Now we want to understand who is genuinely interested in joining Aqua Slash. Are
                  you ready to work with a startup, take calculated risks, accept professional
                  responsibilities and grow together?
                </p>
                <p className="muted-sub">
                  We are looking for committed coaches who believe in our mission and want to
                  contribute to building Aqua Slash. <strong>Who is interested in joining us?</strong>
                </p>
              </div>
            </div>

            {submittedResp ? (
              <div className="submitted-box">
                <div className="submitted-head">
                  <CheckCircle2 size={24} className="emerald-icon" />
                  <div>
                    <h3>Thank you, {submittedResp.coachName}!</h3>
                    <p>
                      Your response is saved locally. Tap below to copy your formatted reply and
                      send it directly to <strong>Satish</strong> on WhatsApp so he sees it right
                      away!
                    </p>
                  </div>
                </div>
                <div className="submitted-actions">
                  <button className="btn primary" onClick={handleCopyReply}>
                    {copiedReply ? <Check size={16} /> : <Copy size={16} />}
                    {copiedReply ? 'Copied Reply!' : 'Copy Reply for Satish'}
                  </button>
                  <a
                    className="btn whatsapp"
                    href={buildCoachReplyWhatsAppUrl(meeting, submittedResp)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageSquareHeart size={16} /> Send to Satish ({formatWhatsAppDisplay(meeting.founderWhatsApp)})
                  </a>
                  <button
                    className="btn secondary"
                    onClick={() => setSubmittedResp(null)}
                  >
                    Submit Another / Edit
                  </button>
                </div>
              </div>
            ) : (
              <form className="coach-response-form" onSubmit={handleSubmitCoachForm}>
                <div className="form-grid-2">
                  <label className="field">
                    <span>Your Name *</span>
                    <input
                      required
                      placeholder="e.g., Coach Kiran"
                      value={coachName}
                      onChange={(e) => setCoachName(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Phone / WhatsApp (Optional)</span>
                    <input
                      placeholder="For Satish's 1-on-1 follow-up"
                      value={phoneOrContact}
                      onChange={(e) => setPhoneOrContact(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Preferred Area / Communities (Optional)</span>
                    <input
                      placeholder="e.g., Whitefield / Indiranagar"
                      value={areaOrLocation}
                      onChange={(e) => setAreaOrLocation(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Availability (Optional)</span>
                    <input
                      placeholder="e.g., Weekday mornings 6–9 AM, weekends"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                    />
                  </label>
                </div>

                <label className="field">
                  <span>Your Answer to Question 1 (Low enrollment &amp; coach income after summer)</span>
                  <textarea
                    rows={3}
                    placeholder="How would you solve low post-summer enrollment and inconsistent coach income?"
                    value={q1Answer}
                    onChange={(e) => setQ1Answer(e.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Your Answer to Question 2 (Ideas / business propositions for Aqua Slash)</span>
                  <textarea
                    rows={3}
                    placeholder="Share your ideas, partnerships, or programs to create regular coaching opportunities..."
                    value={q2Answer}
                    onChange={(e) => setQ2Answer(e.target.value)}
                  />
                </label>

                <div className="commitment-choice">
                  <span className="choice-label">Are you interested in joining Aqua Slash?</span>
                  <div className="choice-grid">
                    <button
                      type="button"
                      className={`choice-card ${interested === 'yes' ? 'selected emerald' : ''}`}
                      onClick={() => setInterested('yes')}
                    >
                      <strong>Yes, I&apos;m Interested</strong>
                      <small>Ready to grow with Aqua Slash</small>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${interested === 'maybe' ? 'selected amber' : ''}`}
                      onClick={() => setInterested('maybe')}
                    >
                      <strong>Open to Discuss</strong>
                      <small>Let&apos;s explore the model together</small>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${interested === 'discuss' ? 'selected aqua' : ''}`}
                      onClick={() => setInterested('discuss')}
                    >
                      <strong>Need 1-on-1 Details</strong>
                      <small>Talk roles, schedule &amp; pay first</small>
                    </button>
                  </div>
                </div>

                <div className="form-actions left">
                  <button type="submit" className="btn primary lg">
                    <CheckCircle2 size={17} /> Submit Input &amp; Prepare Reply
                  </button>
                </div>
              </form>
            )}
          </article>

          {/* Section 8: Closing */}
          <article id="as-sec-8" className="card deck-section closing-card">
            <div className="deck-sec-head">
              <div className="sec-num-badge">8</div>
              <div>
                <div className="sec-meta-line">
                  <span className="ts-chip">
                    {formatTime(deck.sections[7].startSec)} – {formatTime(deck.sections[7].endSec)}
                  </span>
                </div>
                <h2>Closing</h2>
              </div>
            </div>
            <div className="visual-banner portrait" style={{ marginBottom: 14 }}>
              <img src="./visuals/step-risk.jpg" alt="Four swimming coaches standing shoulder-to-shoulder at sunrise overlooking an infinity pool" />
              <span className="visual-pill emerald">Build Something Meaningful Together</span>
            </div>
            <div className="closing-quote">
              {deck.sections[7].paragraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <footer>— {deck.founder}, Founder of {deck.brand} · &ldquo;{deck.tagline}&rdquo;</footer>
            </div>
          </article>
        </div>
      )}

      {/* TAB 2: TIMELINE */}
      {recapTab === 'timeline' && (
        <section className="card">
          <div className="card-head-row">
            <h3>Meeting Timeline</h3>
            <label className="toggle-check">
              <input
                type="checkbox"
                checked={onlyMissed}
                onChange={(e) => setOnlyMissed(e.target.checked)}
              />
              Show only before {formatTime(missedUntilSec)}
            </label>
          </div>
          <div className="filter-bar">
            {(['all', 'topic', 'highlight', 'decision', 'action', 'question', 'attendance'] as const).map(
              (type) => (
                <button
                  key={type}
                  className={`chip ${momentFilter === type ? 'active' : ''}`}
                  onClick={() => setMomentFilter(type)}
                >
                  {type === 'all' ? 'All' : getMomentLabel(type)}
                </button>
              )
            )}
          </div>
          <div className="timeline-list">
            {filteredMoments.map((m) => {
              const speaker = getCoachById(meeting.coaches, m.speakerId);
              const missed = m.timeSec <= missedUntilSec;
              return (
                <div className={`timeline-item ${missed && !isFullRecap ? 'missed' : ''}`} key={m.id}>
                  <div className="timeline-time-col">
                    <span className="ts-chip">{formatTime(m.timeSec)}</span>
                    <span className={`pill small ${m.type}`}>{getMomentLabel(m.type)}</span>
                  </div>
                  <div className="timeline-body">
                    <div className="timeline-title-row">
                      <strong>{m.title}</strong>
                      {m.sectionNum && deck && (
                        <button className="link-btn" onClick={() => scrollToSection(m.sectionNum!)}>
                          Open Section {m.sectionNum}
                        </button>
                      )}
                    </div>
                    <p>{m.summary}</p>
                    {m.details && <p className="muted-sub">{m.details}</p>}
                    {speaker && <span className="speaker-tag">Speaker: {speaker.name}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: DECISIONS & ACTIONS */}
      {recapTab === 'tasks' && (
        <div className="two-col-layout">
          <section className="card">
            <h3>Key Decisions ({meeting.decisions.length})</h3>
            <div className="stack-sm">
              {meeting.decisions.map((d) => (
                <div className="decision-card" key={d.id}>
                  <div className="decision-meta">
                    <span className="ts-chip">{formatTime(d.timeSec)}</span>
                    <span className={`pill small ${d.impact === 'high' ? 'aqua' : 'slate'}`}>
                      {d.impact === 'high' ? 'Key Decision' : 'Confirmed'}
                    </span>
                  </div>
                  <strong>{d.title}</strong>
                  <p>{d.context}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head-row">
              <h3>Action Items ({meeting.actions.length})</h3>
              <select
                className="compact-select"
                value={selectedActionCoach}
                onChange={(e) => setSelectedActionCoach(e.target.value)}
              >
                <option value="all">All Coaches</option>
                {meeting.coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="stack-sm">
              {filteredActions.map((a) => {
                const who = getCoachById(meeting.coaches, a.assigneeId);
                return (
                  <div className={`action-row ${a.done ? 'done' : ''}`} key={a.id}>
                    <button
                      className="check-btn"
                      onClick={() => handleToggleAction(a.id)}
                      aria-label={a.done ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {a.done ? <CheckCircle2 size={20} className="emerald-icon" /> : <Circle size={20} />}
                    </button>
                    <div className="action-body">
                      <strong>{a.title}</strong>
                      <div className="action-meta">
                        <span>{who?.name || 'Coach'}</span>
                        <span>· Due: {a.dueDate}</span>
                        <span>· {formatTime(a.timeSec)}</span>
                      </div>
                      {a.notes && <small className="muted-sub">{a.notes}</small>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: TRANSCRIPT & CHAT */}
      {recapTab === 'transcript' && (
        <div className="two-col-layout wide-left">
          <section className="card">
            <div className="card-head-row">
              <h3>Key Meeting Script &amp; Transcript</h3>
              <div className="search-box">
                <Search size={15} />
                <input
                  placeholder="Search transcript..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="transcript-list">
              {filteredTranscript.map((line) => (
                <div className="transcript-row" key={line.id}>
                  <span className="ts-chip">{formatTime(line.timeSec)}</span>
                  <div>
                    <div className="transcript-speaker">
                      <strong>{line.speakerName}</strong>
                      {line.tag && <span className={`pill small ${line.tag}`}>{line.tag}</span>}
                    </div>
                    <p>{line.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h3>Live Chat Notes ({meeting.chat.length})</h3>
            {meeting.chat.length === 0 ? (
              <p className="muted-tiny">No chat messages logged yet.</p>
            ) : (
              <div className="stack-sm">
                {meeting.chat.map((ch) => (
                  <div className="chat-light-bubble" key={ch.id}>
                    <div className="chat-light-meta">
                      <strong>{ch.senderName}</strong>
                      <span>{formatTime(ch.timeSec)}</span>
                    </div>
                    <p>{ch.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: ATTENDANCE */}
      {isFounder && recapTab === 'attendance' && (
        <section className="card">
          <div className="card-head-row">
            <div>
              <h3>Coach Attendance &amp; Quick Catch-Up Dispatch</h3>
              <p className="muted-tiny">
                One tap sends a personalized Catch-Up link to any late or absent coach.
              </p>
            </div>
            <Users size={18} className="aqua-icon" />
          </div>
          <div className="attendance-grid">
            {meeting.coaches.map((c) => (
              <div className="attendance-card" key={c.id}>
                <div className="avatar-circle" style={{ background: c.color }}>
                  {c.initials}
                </div>
                <div className="attendance-info">
                  <strong>{c.name}</strong>
                  <small>{c.role}</small>
                  <span className={`pill small ${c.status === 'on_time' ? 'emerald' : c.status === 'late' ? 'amber' : 'danger'}`}>
                    {c.status === 'on_time'
                      ? 'On Time'
                      : c.status === 'late'
                      ? `Joined Late · ${c.joinedAtMin ?? '?'}m`
                      : 'Missed Meeting'}
                  </span>
                </div>
                {!c.isHost && (
                  <button
                    className="btn secondary small"
                    onClick={() =>
                      onOpenShare(
                        c.id,
                        c.status === 'late' && c.joinedAtMin ? c.joinedAtMin : meeting.durationMin
                      )
                    }
                  >
                    <Share2 size={14} /> Send Link
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
        </>
      )}
      {liveCallOpen && (
        <LiveCallModal
          meetingTitle={content.hero.title}
          meetUrl={content.brand.meetUrl || meeting.meetUrl}
          roomSlug={content.brand.liveCallRoom}
          onClose={() => setLiveCallOpen(false)}
        />
      )}
    </div>
  );
};
