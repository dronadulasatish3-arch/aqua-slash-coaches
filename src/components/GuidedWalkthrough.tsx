import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Waves,
  Target,
  TrendingUp,
  Compass,
  IndianRupee,
  Megaphone,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Lightbulb,
  HeartHandshake,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  RotateCcw,
  LayoutGrid,
  Sparkles,
  UserCheck,
  SkipForward,
  Edit3,
  ExternalLink,
  Globe,
  Wand2,
} from 'lucide-react';
import { CoachResponse, Meeting } from '../types';
import { makeId } from '../utils/format';
import {
  buildCoachReplyMessage,
  buildCoachReplyWhatsAppUrl,
  formatWhatsAppDisplay,
} from '../utils/share';
import { DEFAULT_SITE_CONTENT, SiteContent, VisualKey } from '../data/siteContent';
import { StudioTab } from './FounderStudioView';
import { CommunitySlidesViewer } from './CommunitySlidesViewer';
import { RescueAwarenessCard } from './RescueAwarenessCard';
import { PartnersSection } from './PartnersSection';

interface GuidedWalkthroughProps {
  meeting: Meeting;
  content?: SiteContent;
  isFounder?: boolean;
  prefillCoachName?: string;
  onSaveResponse: (resp: CoachResponse) => void;
  onSwitchToOverview: () => void;
  onOpenStudio?: (tab?: StudioTab) => void;
}

const STEP_META = [
  { num: 1, short: 'Founder', label: 'Founder Introduction' },
  { num: 2, short: 'Aqua Slash', label: 'About Aqua Slash' },
  { num: 3, short: 'Communities', label: 'Our Communities & Proof' },
  { num: 4, short: '7 Questions', label: 'Seven Business Questions' },
  { num: 5, short: 'Problems', label: 'The Two Problems' },
  { num: 6, short: 'Your Ideas', label: 'What Would You Do?' },
  { num: 7, short: 'Our Plan', label: 'Our Plan & Partners' },
  { num: 8, short: 'Startup Risk', label: 'Are You Ready?' },
  { num: 9, short: 'Closing', label: 'Closing & Send Reply' },
];

export const GuidedWalkthrough: React.FC<GuidedWalkthroughProps> = ({
  meeting,
  content = DEFAULT_SITE_CONTENT,
  isFounder = false,
  prefillCoachName,
  onSaveResponse,
  onSwitchToOverview,
  onOpenStudio,
}) => {
  const deck = meeting.deck;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasSlides = content.communitySlides.length > 0;
  const qVisualKey = (num: number): VisualKey => (`q${num}` as VisualKey);

  const [step, setStep] = useState<number>(1);
  const [qIndex, setQIndex] = useState<number>(0); // 0..6 inside Questions step
  const [showAllSeven, setShowAllSeven] = useState<boolean>(false);
  const [maxReached, setMaxReached] = useState<number>(1);

  // Coach inputs collected BEFORE revealing Satish's initial ideas
  const [coachName, setCoachName] = useState(prefillCoachName || '');
  const [phoneOrContact, setPhoneOrContact] = useState('');
  const [areaOrLocation, setAreaOrLocation] = useState('');
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [answersSavedDraft, setAnswersSavedDraft] = useState(false);
  const [step6Error, setStep6Error] = useState<string | null>(null);

  // Startup risk commitment
  const [interested, setInterested] = useState<CoachResponse['interested']>('yes');
  const [availability, setAvailability] = useState('');
  const [finalResponse, setFinalResponse] = useState<CoachResponse | null>(null);
  const [copiedReply, setCopiedReply] = useState(false);

  const totalSteps = STEP_META.length; // 9
  const totalMicroSteps = 15; // 1+1+1(slides)+7(Q1-Q7)+1+1+1+1+1
  const currentMicroStep = useMemo(() => {
    if (step === 1) return 1;
    if (step === 2) return 2;
    if (step === 3) return 3;
    if (step === 4) return showAllSeven ? 10 : 4 + qIndex;
    if (step === 5) return 11;
    if (step === 6) return 12;
    if (step === 7) return 13;
    if (step === 8) return 14;
    return 15;
  }, [step, qIndex, showAllSeven]);

  const progressPct = Math.round((currentMicroStep / totalMicroSteps) * 100);

  const scrollStageTop = () => {
    requestAnimationFrame(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const goToStep = (nextStep: number, targetQIndex?: number) => {
    const clamped = Math.max(1, Math.min(totalSteps, nextStep));
    setStep(clamped);
    setMaxReached((m) => Math.max(m, clamped));
    if (targetQIndex !== undefined) {
      setQIndex(targetQIndex);
    }
    setStep6Error(null);
    scrollStageTop();
  };

  const handleNext = () => {
    if (step === 4 && !showAllSeven && qIndex < 6) {
      setQIndex((i) => i + 1);
      scrollStageTop();
      return;
    }
    if (step === 6) {
      handleSaveAnswersAndNext();
      return;
    }
    if (step === 8) {
      handleSubmitCommitment();
      return;
    }
    goToStep(step + 1, step + 1 === 4 ? 0 : undefined);
  };

  const handleBack = () => {
    if (step === 4 && !showAllSeven && qIndex > 0) {
      setQIndex((i) => i - 1);
      scrollStageTop();
      return;
    }
    if (step === 5) {
      goToStep(4, 6);
      return;
    }
    goToStep(step - 1);
  };

  const handleSaveAnswersAndNext = () => {
    if (!coachName.trim() && (q1Answer.trim() || q2Answer.trim())) {
      setStep6Error('Please enter your name so Satish knows who shared these ideas.');
      return;
    }
    setStep6Error(null);
    if (coachName.trim() || q1Answer.trim() || q2Answer.trim()) {
      setAnswersSavedDraft(true);
    }
    goToStep(7);
  };

  const handleSubmitCommitment = () => {
    const safeName = coachName.trim() || 'Swimming Coach';
    const resp: CoachResponse = {
      id: finalResponse?.id || makeId('resp'),
      coachName: safeName,
      phoneOrContact: phoneOrContact.trim() || undefined,
      areaOrLocation: areaOrLocation.trim() || undefined,
      availability: availability.trim() || undefined,
      q1Answer: q1Answer.trim(),
      q2Answer: q2Answer.trim(),
      interested,
      submittedAt: Date.now(),
    };
    setFinalResponse(resp);
    onSaveResponse(resp);
    goToStep(9);
  };

  const handleCopyReply = async () => {
    const resp: CoachResponse = finalResponse || {
      id: makeId('resp'),
      coachName: coachName.trim() || 'Swimming Coach',
      phoneOrContact: phoneOrContact.trim() || undefined,
      areaOrLocation: areaOrLocation.trim() || undefined,
      availability: availability.trim() || undefined,
      q1Answer: q1Answer.trim(),
      q2Answer: q2Answer.trim(),
      interested,
      submittedAt: Date.now(),
    };
    const text = buildCoachReplyMessage(meeting, resp);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && step < totalSteps && step !== 3 && step !== 6 && step !== 7 && step !== 8) {
        handleNext();
      } else if (e.key === 'ArrowLeft' && step !== 3 && step !== 7 && (step > 1 || (step === 4 && qIndex > 0))) {
        handleBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!deck) return null;

  const activeQ = content.businessQuestions[qIndex] || content.businessQuestions[0];
  const getQuestionIcon = (num: number) => {
    switch (num) {
      case 1:
        return <Waves size={20} />;
      case 2:
        return <ShieldCheck size={20} />;
      case 3:
        return <Target size={20} />;
      case 4:
        return <TrendingUp size={20} />;
      case 5:
        return <Compass size={20} />;
      case 6:
        return <IndianRupee size={20} />;
      default:
        return <Megaphone size={20} />;
    }
  };

  const replyPreviewObj: CoachResponse = finalResponse || {
    id: 'preview',
    coachName: coachName.trim() || 'Swimming Coach',
    phoneOrContact: phoneOrContact.trim() || undefined,
    areaOrLocation: areaOrLocation.trim() || undefined,
    availability: availability.trim() || undefined,
    q1Answer: q1Answer.trim(),
    q2Answer: q2Answer.trim(),
    interested,
    submittedAt: Date.now(),
  };

  const interestLabel = (val: CoachResponse['interested']) => {
    if (val === 'yes') return "Yes — I'm ready to take the risk & join Aqua Slash";
    if (val === 'maybe') return 'Open to Discuss — Interested in talking further';
    return 'Need 1-on-1 Details First';
  };

  const nextLabel =
    step === 1
      ? 'Next: About Aqua Slash'
      : step === 2
      ? 'Next: Communities & Proof'
      : step === 3
      ? 'Next: 7 Questions'
      : step === 4 && !showAllSeven && qIndex < 6
      ? `Next: Q${qIndex + 2}`
      : step === 4
      ? 'Next: Problems'
      : step === 5
      ? 'Next: Your Answers'
      : step === 6
      ? 'Save & See Our Plan'
      : step === 7
      ? 'Next: Startup Risk'
      : 'Submit & Closing';

  return (
    <div className="guided-shell" ref={stageRef}>
      <div className="guided-progress-card">
        <div className="guided-progress-top">
          <div>
            <span className="eyebrow">Step-by-Step Catch-Up · One Section at a Time</span>
            <div className="guided-step-title-row">
              <strong>
                Step {step} of {totalSteps}: {STEP_META[step - 1].label}
              </strong>
              {step === 4 && !showAllSeven && (
                <span className="pill small aqua">Q{qIndex + 1} of 7</span>
              )}
              {step === 3 && hasSlides && (
                <span className="pill small emerald">
                  {content.communitySlides.length} Real Slides
                </span>
              )}
              {step === 7 && (
                <span className="pill small aqua">
                  {content.partners.navyaAqua.name} &amp; {content.partners.gameTheory.name}
                </span>
              )}
            </div>
          </div>
          <div className="guided-top-actions">
            <span className="progress-pct-pill">{progressPct}%</span>
            {isFounder && onOpenStudio && (
              <button
                className="btn primary small"
                onClick={() =>
                  onOpenStudio(
                    step === 3
                      ? 'slides'
                      : step === 4
                      ? 'questions'
                      : step === 5 || step === 6
                      ? 'problems'
                      : step === 7
                      ? 'partners'
                      : 'story'
                  )
                }
              >
                <Wand2 size={13} /> Edit
              </button>
            )}
            <button className="btn secondary small" onClick={onSwitchToOverview}>
              <LayoutGrid size={14} /> View All
            </button>
          </div>
        </div>

        <div className="guided-bar-track" aria-hidden="true">
          <div className="guided-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="guided-step-dots" role="tablist" aria-label="Meeting steps">
          {STEP_META.map((s) => {
            const isActive = s.num === step;
            const isDone = s.num < step || (s.num <= maxReached && s.num !== step);
            return (
              <button
                key={s.num}
                role="tab"
                aria-selected={isActive}
                className={`g-step-pill ${isActive ? 'active' : isDone ? 'done' : ''}`}
                onClick={() => goToStep(s.num, s.num === 4 ? 0 : undefined)}
              >
                <span className="g-dot-num">
                  {isDone && s.num < step ? <Check size={11} /> : s.num}
                </span>
                <span className="g-dot-label">{s.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="guided-stage-card" key={`${step}-${step === 4 && !showAllSeven ? qIndex : 'all'}`}>
        {/* STEP 1: FOUNDER INTRODUCTION */}
        {step === 1 && (
          <div className="guided-step-body">
            <div className={`visual-banner ${content.visuals.founder.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.founder.src} alt={content.visuals.founder.alt} />
              <span className="visual-pill">{content.visuals.founder.badge}</span>
            </div>
            <div className="g-hero-badge">
              <Waves size={16} /> {content.hero.title}
            </div>
            <h2 className="g-title">1. Founder Introduction</h2>
            <p className="g-lead">
              Read this quick welcome from {content.brand.founder}, then tap Next.
            </p>

            <blockquote className="g-quote-box">
              {content.founderIntro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <footer>
                <div className="avatar-circle small-av" style={{ background: '#0284C7' }}>
                  {content.brand.founder.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <strong>{content.brand.founder}</strong>
                  <small>Founder, {content.brand.name}</small>
                </div>
              </footer>
            </blockquote>

            <div className="g-hint-row">
              <Sparkles size={15} />
              <span>
                Walk through our intro, real Hyderabad community slides, 7 business questions, 2
                honest challenges, share your ideas, and tell us if you&apos;re ready to grow with
                Aqua Slash.
              </span>
            </div>
          </div>
        )}

        {/* STEP 2: INTRODUCTION TO AQUA SLASH */}
        {step === 2 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow">Part 2 · Who We Are</span>
            <h2 className="g-title">2. Introduction to {content.brand.name}</h2>

            <div className={`visual-banner ${content.visuals.about.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.about.src} alt={content.visuals.about.alt} />
              <span className="visual-pill">{content.visuals.about.badge}</span>
            </div>

            <div className="g-prose-stack">
              {content.aboutAquaSlash.map((p, i) => (
                <div className="g-info-line" key={i}>
                  <CheckCircle2 size={18} />
                  <p>{p}</p>
                </div>
              ))}
            </div>

            <div className="g-tagline-hero">
              <Waves size={26} />
              <div>
                <small>Our Tagline</small>
                <strong>{content.brand.tagline}</strong>
              </div>
            </div>

            {content.brand.websiteUrl && (
              <a
                className="website-link-card"
                href={content.brand.websiteUrl}
                target="_blank"
                rel="noreferrer"
              >
                <div className="wlc-left">
                  <span className="wlc-icon">
                    <Globe size={19} />
                  </span>
                  <div>
                    <strong>Explore {content.brand.name} Official Website</strong>
                    <small>{content.brand.websiteUrl.replace(/^https?:\/\//, '')}</small>
                  </div>
                </div>
                <span className="btn primary small">
                  Open Website <ExternalLink size={14} />
                </span>
              </a>
            )}
          </div>
        )}

        {/* STEP 3: AQUA SLASH COMMUNITIES & PROOF SLIDES */}
        {step === 3 && (
          <div className="guided-step-body">
            <div>
              <span className="g-step-eyebrow">Part 3 · Our Real Communities &amp; Proof</span>
              <h2 className="g-title">{content.brand.name} Communities &amp; Training Highlights</h2>
              <p className="g-lead">
                Browse our Hyderabad partner communities, safety blueprints, performance stats, and
                junior training sessions. Tap any slide to zoom in!
              </p>
            </div>

            <div className="proof-kpi-strip">
              {content.proofKpis.map((k, idx) => (
                <div className={`proof-kpi ${k.tone === 'default' ? '' : k.tone}`} key={idx}>
                  <strong>{k.value}</strong>
                  <span>{k.label}</span>
                </div>
              ))}
            </div>

            {hasSlides && <CommunitySlidesViewer slides={content.communitySlides} />}
          </div>
        )}

        {/* STEP 4: 7 BUSINESS QUESTIONS (ONE BY ONE) */}
        {step === 4 && (
          <div className="guided-step-body">
            <div className="g-split-head">
              <div>
                <span className="g-step-eyebrow">Part 4 · Know the Business</span>
                <h2 className="g-title">Our Seven Business Questions</h2>
              </div>
              <button
                className="btn ghost small"
                onClick={() => setShowAllSeven((v) => !v)}
              >
                {showAllSeven ? 'Step One by One' : 'Show All 7'}
              </button>
            </div>

            {!showAllSeven ? (
              <>
                <div className="sub-q-stepper">
                  {content.businessQuestions.map((q, idx) => (
                    <button
                      key={q.number}
                      className={`sub-q-pill ${idx === qIndex ? 'active' : idx < qIndex ? 'done' : ''}`}
                      onClick={() => setQIndex(idx)}
                    >
                      Q{q.number}
                    </button>
                  ))}
                </div>

                <div className="g-question-spotlight" key={activeQ.number}>
                  {content.visuals[qVisualKey(activeQ.number)] && (
                    <div
                      className={`visual-banner compact ${
                        content.visuals[qVisualKey(activeQ.number)].portrait ? 'portrait' : ''
                      }`}
                    >
                      <img
                        src={content.visuals[qVisualKey(activeQ.number)].src}
                        alt={content.visuals[qVisualKey(activeQ.number)].alt}
                      />
                      <span className="visual-pill">
                        {content.visuals[qVisualKey(activeQ.number)].badge}
                      </span>
                    </div>
                  )}
                  <div className="g-q-header">
                    <span className="g-q-icon">{getQuestionIcon(activeQ.number)}</span>
                    <div>
                      <small>Question {activeQ.number} of 7</small>
                      <h3>{activeQ.question}</h3>
                    </div>
                  </div>

                  {activeQ.number === 3 && activeQ.milestones ? (
                    <div className="targets-grid g-targets">
                      {activeQ.milestones.map((m, mi) => (
                        <div
                          className={`target-card ${m.highlight ? 'primary' : 'dark'}`}
                          key={mi}
                        >
                          <div className="target-period">{m.period}</div>
                          <div className="target-metrics-grid">
                            {m.metrics.map((mt, idx) => (
                              <div
                                className={`metric-box ${m.metrics.length === 3 && idx === 2 ? 'span-2' : ''}`}
                                key={mt.label}
                              >
                                <strong>{mt.value}</strong>
                                <span>{mt.label}</span>
                              </div>
                            ))}
                          </div>
                          <div className={`bar-track ${m.highlight ? '' : 'dark'}`}>
                            <div
                              className={`bar-fill ${m.highlight ? '' : 'cyan'}`}
                              style={{ width: m.highlight ? '18%' : '100%' }}
                            />
                          </div>
                          <small className="bar-caption">
                            {m.highlight
                              ? '18% of 2029 community target (18 / 100)'
                              : 'Full 2029 goal (100 communities)'}
                          </small>
                        </div>
                      ))}
                    </div>
                  ) : activeQ.number === 5 ? (
                    <ol className="roadmap-steps g-roadmap">
                      {activeQ.bullets?.map((b, i) => (
                        <li key={i}>
                          <span className="step-dot">{i + 1}</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ol>
                  ) : activeQ.number === 6 ? (
                    <div className="money-flow-wrap">
                      <div className="money-flow-row">
                        <div className="mf-box total">
                          <span className="mf-badge">{content.moneyFlow.incomingBadge}</span>
                          <strong>{content.moneyFlow.incomingTitle}</strong>
                          <small>{content.moneyFlow.incomingSub}</small>
                        </div>
                        <span className="mf-op" aria-hidden="true">−</span>
                        <div className="mf-box pay">
                          <span className="mf-badge warn">{content.moneyFlow.payout1Badge}</span>
                          <strong>{content.moneyFlow.payout1Title}</strong>
                          <small>{content.moneyFlow.payout1Sub}</small>
                        </div>
                        <span className="mf-op" aria-hidden="true">−</span>
                        <div className="mf-box pay">
                          <span className="mf-badge warn">{content.moneyFlow.payout2Badge}</span>
                          <strong>{content.moneyFlow.payout2Title}</strong>
                          <small>{content.moneyFlow.payout2Sub}</small>
                        </div>
                        <span className="mf-op" aria-hidden="true">=</span>
                        <div className="mf-box income">
                          <span className="mf-badge ok">{content.moneyFlow.remainingBadge}</span>
                          <strong>{content.moneyFlow.remainingTitle}</strong>
                          <small>{content.moneyFlow.remainingSub}</small>
                        </div>
                      </div>
                      <p className="mf-note">
                        <IndianRupee size={14} />
                        <span>{content.moneyFlow.note}</span>
                      </p>
                    </div>
                  ) : (
                    <>
                      <ul className="g-bullet-cards">
                        {activeQ.bullets?.map((b, i) => (
                          <li key={i}>
                            <CheckCircle2 size={17} />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                      {activeQ.number === 1 && (
                        <RescueAwarenessCard
                          posterSrc={content.rescuePosterSrc}
                          title={content.rescueTitle}
                          subtitle={content.rescueSubtitle}
                          cases={content.rescueCases}
                        />
                      )}
                      {activeQ.number === 7 && content.brand.websiteUrl && (
                        <a
                          className="website-link-card"
                          href={content.brand.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <div className="wlc-left">
                            <span className="wlc-icon">
                              <Globe size={19} />
                            </span>
                            <div>
                              <strong>Open Aqua Slash Website</strong>
                              <small>See our student &amp; parent booking portal</small>
                            </div>
                          </div>
                          <span className="btn primary small">
                            Visit Site <ExternalLink size={14} />
                          </span>
                        </a>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="bq-grid">
                {content.businessQuestions.map((q) => (
                  <div className="bq-card" key={q.number}>
                    <div className="bq-head">
                      <span className="bq-icon">{getQuestionIcon(q.number)}</span>
                      <h4>
                        {q.number}. {q.question}
                      </h4>
                    </div>
                    {q.bullets && (
                      <ul className="bq-list">
                        {q.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {q.milestones && (
                      <div className="stack-sm">
                        {q.milestones.map((m, mi) => (
                          <div className="mini-milestone-box" key={mi}>
                            <strong>{m.period}</strong>
                            <p>
                              {m.metrics.map((mt) => `${mt.label}: ${mt.value}`).join(' · ')}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: THE TWO PROBLEMS */}
        {step === 5 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow warn">Part 5 · Honest Startup Challenges</span>
            <h2 className="g-title">The Two Problems We Are Facing</h2>
            <div className={`visual-banner ${content.visuals.problems.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.problems.src} alt={content.visuals.problems.alt} />
              <span className="visual-pill warn">{content.visuals.problems.badge}</span>
            </div>
            <p className="g-lead">
              Read both problems carefully — on the next step, we&apos;ll ask what{' '}
              <strong>you</strong> would do in our situation.
            </p>

            <div className="two-col-cards">
              {content.problems.map((p) => (
                <div className="problem-card g-prob" key={p.number}>
                  <div className="prob-label">
                    <AlertTriangle size={15} /> Problem {p.number}
                  </div>
                  <h3>{p.title}</h3>
                  <p>&ldquo;{p.quote}&rdquo;</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 6: ASK COACHES (GET THEIR ANSWERS BEFORE SHOWING OUR IDEAS) */}
        {step === 6 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow aqua">Part 6 · Your Perspective First</span>
            <h2 className="g-title">What Would You Do in Our Situation?</h2>
            <div className={`visual-banner ${content.visuals.ideas.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.ideas.src} alt={content.visuals.ideas.alt} />
              <span className="visual-pill">{content.visuals.ideas.badge}</span>
            </div>
            <p className="g-lead">
              Share your honest ideas <strong>before</strong> seeing what {content.brand.name} came
              up with.
            </p>

            <div className="g-coach-form">
              <div className="form-grid-2">
                <label className="field">
                  <span>Your Name</span>
                  <input
                    placeholder="e.g., Coach Kiran"
                    value={coachName}
                    onChange={(e) => {
                      setCoachName(e.target.value);
                      setStep6Error(null);
                    }}
                  />
                </label>
                <label className="field">
                  <span>Phone / WhatsApp (Optional)</span>
                  <input
                    placeholder={`For ${content.brand.founder}'s 1-on-1 follow-up`}
                    value={phoneOrContact}
                    onChange={(e) => setPhoneOrContact(e.target.value)}
                  />
                </label>
              </div>

              <div className="g-ask-box">
                <div className="cq-badge">
                  <HelpCircle size={15} /> {content.coachQuestions[0]?.title || 'Question 1'}
                </div>
                <p className="g-ask-prompt">{content.coachQuestions[0]?.prompt}</p>
                <textarea
                  rows={3}
                  placeholder="Write what you would do to solve low enrollment & inconsistent coach income after summer..."
                  value={q1Answer}
                  onChange={(e) => setQ1Answer(e.target.value)}
                />
              </div>

              <div className="g-ask-box">
                <div className="cq-badge">
                  <HelpCircle size={15} /> {content.coachQuestions[1]?.title || 'Question 2'}
                </div>
                <p className="g-ask-prompt">{content.coachQuestions[1]?.prompt}</p>
                <textarea
                  rows={3}
                  placeholder="Share any ideas, partnerships, or business propositions for Aqua Slash..."
                  value={q2Answer}
                  onChange={(e) => setQ2Answer(e.target.value)}
                />
              </div>

              {step6Error && <div className="notice-banner error">{step6Error}</div>}

              <div className="g-step5-cta-row">
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => goToStep(7)}
                >
                  <SkipForward size={14} /> Skip &amp; see our plan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: WHAT WE HAVE COME UP WITH + PARTNERS */}
        {step === 7 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow">Part 7 · Our Plan &amp; Partners</span>
            <h2 className="g-title">What We Have Come Up With</h2>
            <div className={`visual-banner ${content.visuals.plan.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.plan.src} alt={content.visuals.plan.alt} />
              <span className="visual-pill">{content.visuals.plan.badge}</span>
            </div>
            <p className="g-lead">Our initial thoughts are:</p>

            <div className="g-ideas-stack">
              {content.initialIdeas.map((idea, i) => (
                <div className="g-idea-row" key={i}>
                  <span className="g-idea-num">{i + 1}</span>
                  <Lightbulb size={18} className="aqua-icon" />
                  <strong>{idea}</strong>
                </div>
              ))}
            </div>

            <div className="notice-banner info">
              <span>
                These are our initial ideas. We want to hear your suggestions before finalizing the
                system.
              </span>
            </div>

            <div className="why-deck-wrap">
              <div className="why-deck-head">
                <span className="g-step-eyebrow">Academy &amp; Community Plan Deck</span>
                <h3>Why {content.brand.name}? — Connecting Academies &amp; Communities</h3>
                <p className="muted-tiny">
                  Browse all {content.whySlides.length} slides showing how our plan works with
                  swimming academies, communities, coaching teams &amp; Swim Book web.
                </p>
              </div>
              <CommunitySlidesViewer slides={content.whySlides} showGroups={false} />
            </div>

            <div className="why-deck-wrap partners-inside-plan">
              <div className="why-deck-head">
                <span className="g-step-eyebrow emerald">Our Partners</span>
                <h3>
                  {content.partners.navyaAqua.name} &amp; {content.partners.gameTheory.name} —
                  Maintenance &amp; Academy Partners
                </h3>
                <p className="muted-tiny">
                  From pool maintenance ({content.partners.navyaAqua.name} —{' '}
                  {content.partners.navyaAqua.statusShort}) to advanced academy progression (
                  {content.partners.gameTheory.name} — {content.partners.gameTheory.statusShort}).
                </p>
              </div>
              <PartnersSection content={content} />
            </div>

            {answersSavedDraft && (q1Answer.trim() || q2Answer.trim()) && (
              <div className="g-your-ideas-box">
                <div className="g-yi-head">
                  <UserCheck size={16} />
                  <strong>Your Suggestions (Saved from Previous Step)</strong>
                  <button className="link-btn" onClick={() => goToStep(6)}>
                    Edit
                  </button>
                </div>
                {q1Answer.trim() && (
                  <p>
                    <strong>Q1:</strong> {q1Answer}
                  </p>
                )}
                {q2Answer.trim() && (
                  <p>
                    <strong>Q2:</strong> {q2Answer}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 8: STARTUP RISK / COACH COMMITMENT */}
        {step === 8 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow emerald">Part 8 · Final Question</span>
            <h2 className="g-title">{content.riskSection.heading}</h2>
            <div className={`visual-banner ${content.visuals.risk.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.risk.src} alt={content.visuals.risk.alt} />
              <span className="visual-pill emerald">{content.visuals.risk.badge}</span>
            </div>

            <div className="commitment-callout">
              <div className="commit-icon">
                <HeartHandshake size={24} />
              </div>
              <div>
                <p>
                  {content.riskSection.leadParagraph}
                  <br />
                  <strong>{content.riskSection.boldQuestion}</strong>
                </p>
                <p className="muted-sub">{content.riskSection.subText}</p>
              </div>
            </div>

            <div className="risk-choice-grid">
              <button
                type="button"
                className={`risk-card ${interested === 'yes' ? 'selected emerald' : ''}`}
                onClick={() => setInterested('yes')}
              >
                <div className="risk-radio">{interested === 'yes' && <Check size={13} />}</div>
                <div>
                  <strong>{content.riskSection.choiceYesTitle}</strong>
                  <small>{content.riskSection.choiceYesSub}</small>
                </div>
              </button>

              <button
                type="button"
                className={`risk-card ${interested === 'maybe' ? 'selected amber' : ''}`}
                onClick={() => setInterested('maybe')}
              >
                <div className="risk-radio">{interested === 'maybe' && <Check size={13} />}</div>
                <div>
                  <strong>{content.riskSection.choiceMaybeTitle}</strong>
                  <small>{content.riskSection.choiceMaybeSub}</small>
                </div>
              </button>

              <button
                type="button"
                className={`risk-card ${interested === 'discuss' ? 'selected aqua' : ''}`}
                onClick={() => setInterested('discuss')}
              >
                <div className="risk-radio">{interested === 'discuss' && <Check size={13} />}</div>
                <div>
                  <strong>{content.riskSection.choiceDiscussTitle}</strong>
                  <small>{content.riskSection.choiceDiscussSub}</small>
                </div>
              </button>
            </div>

            <div className="form-grid-2">
              <label className="field">
                <span>Your Name (Confirm)</span>
                <input
                  placeholder="e.g., Coach Kiran"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Preferred Area / Locations</span>
                <input
                  placeholder="e.g., Financial District / Gachibowli / Kondapur"
                  value={areaOrLocation}
                  onChange={(e) => setAreaOrLocation(e.target.value)}
                />
              </label>
            </div>

            <label className="field">
              <span>Availability for 1-on-1 Call or Batches (Optional)</span>
              <input
                placeholder="e.g., Weekday mornings 6–9 AM · call after 6 PM"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              />
            </label>
          </div>
        )}

        {/* STEP 9: CLOSING & SHARE REPLY */}
        {step === 9 && (
          <div className="guided-step-body">
            <span className="g-step-eyebrow emerald">Part 9 · Done!</span>
            <h2 className="g-title">Closing &amp; Next Steps</h2>
            <div className={`visual-banner ${content.visuals.closing.portrait ? 'portrait' : ''}`}>
              <img src={content.visuals.closing.src} alt={content.visuals.closing.alt} />
              <span className="visual-pill">{content.visuals.closing.badge}</span>
            </div>

            <blockquote className="g-quote-box closing">
              {content.closing.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <footer>
                <strong>
                  — {content.brand.founder}, Founder of {content.brand.name} · &ldquo;
                  {content.brand.tagline}&rdquo;
                </strong>
              </footer>
            </blockquote>

            <div className="g-summary-receipt">
              <div className="g-receipt-head">
                <CheckCircle2 size={22} className="emerald-icon" />
                <div>
                  <h3>Your Response Ready for Satish</h3>
                  <small>
                    {finalResponse
                      ? 'Saved — tap below to send directly to Satish on WhatsApp!'
                      : 'Tap below to copy or send your summary directly to Satish on WhatsApp.'}
                  </small>
                </div>
              </div>

              <div className="g-receipt-rows">
                <div>
                  <span>Coach:</span>
                  <strong>{replyPreviewObj.coachName}</strong>
                </div>
                {replyPreviewObj.phoneOrContact && (
                  <div>
                    <span>Contact:</span>
                    <strong>{replyPreviewObj.phoneOrContact}</strong>
                  </div>
                )}
                {replyPreviewObj.areaOrLocation && (
                  <div>
                    <span>Area:</span>
                    <strong>{replyPreviewObj.areaOrLocation}</strong>
                  </div>
                )}
                <div>
                  <span>Question 1:</span>
                  <p>{replyPreviewObj.q1Answer || '—'}</p>
                </div>
                <div>
                  <span>Question 2:</span>
                  <p>{replyPreviewObj.q2Answer || '—'}</p>
                </div>
                <div>
                  <span>Startup Risk Decision:</span>
                  <strong className="accent-ink">{interestLabel(replyPreviewObj.interested)}</strong>
                </div>
              </div>

              <div className="submitted-actions">
                <a
                  className="btn whatsapp lg"
                  href={buildCoachReplyWhatsAppUrl(meeting, replyPreviewObj)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={17} /> Send to Satish ({formatWhatsAppDisplay(meeting.founderWhatsApp)})
                </a>
                <button className="btn primary" onClick={handleCopyReply}>
                  {copiedReply ? <Check size={16} /> : <Copy size={16} />}
                  {copiedReply ? 'Copied!' : 'Copy Reply for Satish'}
                </button>
                <button className="btn secondary" onClick={() => goToStep(6)}>
                  <Edit3 size={15} /> Edit Answers
                </button>
                <button className="btn ghost" onClick={() => goToStep(1, 0)}>
                  <RotateCcw size={15} /> Read Again
                </button>
              </div>
              <p className="muted-tiny">
                Tapping <strong>Send to Satish</strong> opens WhatsApp chat with{' '}
                <strong>{formatWhatsAppDisplay(meeting.founderWhatsApp)}</strong> directly, with
                your answers already typed — just tap Send.
              </p>
            </div>
          </div>
        )}

        <div className="guided-footer-nav">
          <button
            type="button"
            className="btn secondary"
            disabled={step === 1}
            onClick={handleBack}
          >
            <ArrowLeft size={16} /> Back
          </button>

          <span className="guided-foot-status">
            {step === 4 && !showAllSeven
              ? `Question ${qIndex + 1} of 7`
              : step === 3 && hasSlides
              ? `Step 3 of ${totalSteps} · ${content.communitySlides.length} Slides`
              : step === 7
              ? `Step 7 of ${totalSteps} · Plan & Partners`
              : `Step ${step} of ${totalSteps}`}
          </span>

          {step < totalSteps ? (
            <button type="button" className="btn primary lg" onClick={handleNext}>
              {nextLabel}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={onSwitchToOverview}>
              <LayoutGrid size={15} /> Full Overview
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
