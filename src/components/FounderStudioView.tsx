import React, { useState } from 'react';
import {
  Wand2,
  Type,
  Image as ImageIcon,
  HelpCircle,
  Handshake,
  Layers,
  AlertTriangle,
  Sparkles,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Eye,
  ShieldAlert,
} from 'lucide-react';
import {
  DEFAULT_SITE_CONTENT,
  PartnerStatusKey,
  SiteContent,
  VisualKey,
  mergeSiteContent,
} from '../data/siteContent';
import { CommunitySlide } from '../types';
import { compressImageToDataUrl } from '../utils/imageCompress';
import { triggerFileDownload } from '../utils/exportHtml';
import { makeId } from '../utils/format';

export type StudioTab =
  | 'brand'
  | 'photos'
  | 'story'
  | 'questions'
  | 'problems'
  | 'partners'
  | 'slides';

interface FounderStudioViewProps {
  content: SiteContent;
  initialTab?: StudioTab;
  saveError?: string | null;
  onChange: (next: SiteContent) => void;
  onResetAll: () => void;
  onPreviewSite: () => void;
}

const VISUAL_LABELS: { key: VisualKey; label: string }[] = [
  { key: 'founder', label: 'Step 1 · Founder Intro' },
  { key: 'about', label: 'Step 2 · About Aqua Slash' },
  { key: 'q1', label: 'Step 4 · Q1 Why We Started' },
  { key: 'q2', label: 'Step 4 · Q2 How It Works' },
  { key: 'q3', label: 'Step 4 · Q3 Short-Term Goals' },
  { key: 'q4', label: 'Step 4 · Q4 Long-Term Goals' },
  { key: 'q5', label: 'Step 4 · Q5 Roadmap' },
  { key: 'q6', label: 'Step 4 · Q6 Revenue Flow' },
  { key: 'q7', label: 'Step 4 · Q7 Marketing' },
  { key: 'problems', label: 'Step 5 · Two Problems' },
  { key: 'ideas', label: 'Step 6 · Coach Ideas' },
  { key: 'plan', label: 'Step 7 · Our Plan Banner' },
  { key: 'gameTheoryMeeting', label: 'Step 7 · Game Theory Meeting Photo' },
  { key: 'risk', label: 'Step 8 · Startup Risk' },
  { key: 'closing', label: 'Step 9 · Closing Banner' },
];

export const FounderStudioView: React.FC<FounderStudioViewProps> = ({
  content,
  initialTab = 'brand',
  saveError,
  onChange,
  onResetAll,
  onPreviewSite,
}) => {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [slideGroup, setSlideGroup] = useState<'community' | 'why' | 'navya'>('community');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2600);
  };

  const handleImageUpload = async (
    file: File | undefined,
    maxWidth: number,
    apply: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, maxWidth, 0.78);
      apply(url);
      flash('Image updated!');
    } catch {
      flash('Could not load that image file.');
    }
  };

  const handleExportJson = () => {
    triggerFileDownload(
      'site-content.json',
      JSON.stringify(content, null, 2),
      'application/json;charset=utf-8'
    );
    flash('Downloaded site-content.json!');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<SiteContent>;
        onChange(mergeSiteContent(parsed));
        flash('Imported config successfully!');
      } catch {
        flash('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const activeSlideKey: 'communitySlides' | 'whySlides' | 'navyaSlides' =
    slideGroup === 'community'
      ? 'communitySlides'
      : slideGroup === 'why'
      ? 'whySlides'
      : 'navyaSlides';

  const activeSlides = content[activeSlideKey];

  const updateSlide = (idx: number, patch: Partial<CommunitySlide>) => {
    const next = activeSlides.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onChange({ ...content, [activeSlideKey]: next });
  };

  const addSlide = () => {
    const defaultGroup =
      slideGroup === 'why'
        ? 'Why Aqua Slash'
        : slideGroup === 'navya'
        ? 'ICFAI University'
        : 'Prestige High Fields';
    onChange({
      ...content,
      [activeSlideKey]: [
        ...activeSlides,
        {
          id: makeId('sl'),
          src: './visuals/step-about.jpg',
          group: defaultGroup,
          title: 'New Slide Title',
          caption: 'Describe this slide...',
        },
      ],
    });
    flash('Added new slide at the end!');
  };

  const deleteSlide = (idx: number) => {
    onChange({
      ...content,
      [activeSlideKey]: activeSlides.filter((_, i) => i !== idx),
    });
  };

  const updateParagraphList = (
    key: 'founderIntro' | 'aboutAquaSlash' | 'closing' | 'initialIdeas',
    idx: number,
    val: string
  ) => {
    const next = [...content[key]];
    next[idx] = val;
    onChange({ ...content, [key]: next });
  };

  const addParagraphItem = (key: 'founderIntro' | 'aboutAquaSlash' | 'closing' | 'initialIdeas') => {
    onChange({ ...content, [key]: [...content[key], 'New point...'] });
  };

  const removeParagraphItem = (
    key: 'founderIntro' | 'aboutAquaSlash' | 'closing' | 'initialIdeas',
    idx: number
  ) => {
    onChange({ ...content, [key]: content[key].filter((_, i) => i !== idx) });
  };

  return (
    <div className="page-container">
      <div className="section-banner studio-banner">
        <div>
          <span className="eyebrow">
            <Wand2 size={12} /> Founder Studio · Edit Anything
          </span>
          <h1>Full Website Editor (Satish Mode)</h1>
          <p>
            Edit any text, photo, logo, link, Q1–Q7 answer, partner badge, slide, or Rescue
            Awareness case. Changes update your preview immediately.
          </p>
        </div>
        <div className="banner-actions">
          <button className="btn secondary small" onClick={onPreviewSite}>
            <Eye size={15} /> Preview Site
          </button>
          <button className="btn primary small" onClick={handleExportJson}>
            <Download size={15} /> Export Config JSON
          </button>
          <label className="btn secondary small file-btn">
            <Upload size={15} /> Import JSON
            <input type="file" accept=".json" onChange={handleImportJson} hidden />
          </label>
          {confirmReset ? (
            <button
              className="btn danger-solid small"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                flash('Reset all edits to defaults.');
              }}
            >
              Confirm Reset
            </button>
          ) : (
            <button className="btn ghost small" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reset Defaults
            </button>
          )}
        </div>
      </div>

      <div className="notice-banner info">
        <span>
          <strong>How publishing works:</strong> Edits save automatically in this browser for
          instant preview. To make your edits visible to <strong>all coaches</strong> on GitHub
          Pages, click <strong>Export Config JSON</strong> (<code>site-content.json</code>) and send
          it here (or replace <code>public/site-content.json</code> in GitHub).
        </span>
        {notice && (
          <span className="pill small emerald">
            <Check size={12} /> {notice}
          </span>
        )}
      </div>

      {saveError && <div className="notice-banner error">{saveError}</div>}

      <div className="studio-tabs" role="tablist">
        {(
          [
            { id: 'brand', label: 'Brand & Links', icon: <Sparkles size={14} /> },
            { id: 'photos', label: 'All Photos (15)', icon: <ImageIcon size={14} /> },
            { id: 'story', label: 'Intro, Risk & Closing', icon: <Type size={14} /> },
            { id: 'questions', label: '7 Questions & Q6', icon: <HelpCircle size={14} /> },
            { id: 'problems', label: 'Problems, Qs & Plan', icon: <AlertTriangle size={14} /> },
            { id: 'partners', label: 'Partners', icon: <Handshake size={14} /> },
            { id: 'slides', label: 'Slides & Rescue', icon: <Layers size={14} /> },
          ] as { id: StudioTab; label: string; icon: React.ReactNode }[]
        ).map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`studio-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BRAND & LINKS */}
      {tab === 'brand' && (
        <div className="card studio-section">
          <h3>Brand, Logo, Hero &amp; Key Links</h3>
          <div className="studio-logo-row">
            <div className="studio-logo-preview">
              <img src={content.brand.logoSrc} alt="Current logo" />
            </div>
            <div className="studio-logo-actions">
              <label className="btn primary small file-btn">
                <Upload size={14} /> Upload New Logo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) =>
                    handleImageUpload(e.target.files?.[0], 256, (url) =>
                      onChange({ ...content, brand: { ...content.brand, logoSrc: url } })
                    )
                  }
                />
              </label>
              <input
                className="studio-input"
                value={content.brand.logoSrc}
                placeholder="Logo path or image URL"
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, logoSrc: e.target.value } })
                }
              />
            </div>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>Brand Name</span>
              <input
                value={content.brand.name}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, name: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Header Subtitle</span>
              <input
                value={content.brand.subtitle}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, subtitle: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Founder Name</span>
              <input
                value={content.brand.founder}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, founder: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Tagline</span>
              <input
                value={content.brand.tagline}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, tagline: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Official Website URL</span>
              <input
                value={content.brand.websiteUrl}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, websiteUrl: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Founder WhatsApp Number (Coach replies go here)</span>
              <input
                value={content.brand.founderWhatsApp}
                onChange={(e) =>
                  onChange({
                    ...content,
                    brand: { ...content.brand, founderWhatsApp: e.target.value },
                  })
                }
              />
            </label>
            <label className="field">
              <span>Google Meet URL (Paste one fixed link for all coaches)</span>
              <input
                value={content.brand.meetUrl}
                onChange={(e) =>
                  onChange({ ...content, brand: { ...content.brand, meetUrl: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Embedded Live Video Room Name (Jitsi)</span>
              <input
                value={content.brand.liveCallRoom}
                onChange={(e) =>
                  onChange({
                    ...content,
                    brand: { ...content.brand, liveCallRoom: e.target.value },
                  })
                }
              />
            </label>
          </div>

          <label className="field">
            <span>Hero Banner Title</span>
            <input
              value={content.hero.title}
              onChange={(e) =>
                onChange({ ...content, hero: { ...content.hero, title: e.target.value } })
              }
            />
          </label>
          <label className="field">
            <span>Hero Banner Subtitle</span>
            <input
              value={content.hero.subtitle}
              onChange={(e) =>
                onChange({ ...content, hero: { ...content.hero, subtitle: e.target.value } })
              }
            />
          </label>
          <label className="field">
            <span>30-Second Quick Summary (Shown in Full Overview)</span>
            <textarea
              rows={3}
              value={content.hero.hostSummary}
              onChange={(e) =>
                onChange({ ...content, hero: { ...content.hero, hostSummary: e.target.value } })
              }
            />
          </label>
        </div>
      )}

      {/* TAB 2: ALL PHOTOS */}
      {tab === 'photos' && (
        <div className="card studio-section">
          <h3>Replace Any Section Photo (Upload from PC/Phone or Paste URL)</h3>
          <div className="studio-photos-grid">
            {VISUAL_LABELS.map(({ key, label }) => {
              const v = content.visuals[key];
              return (
                <div className="studio-photo-card" key={key}>
                  <img src={v.src} alt={v.alt} className="studio-photo-thumb" />
                  <strong>{label}</strong>
                  <input
                    className="studio-input"
                    value={v.badge}
                    placeholder="Caption pill on photo"
                    onChange={(e) =>
                      onChange({
                        ...content,
                        visuals: { ...content.visuals, [key]: { ...v, badge: e.target.value } },
                      })
                    }
                  />
                  <input
                    className="studio-input"
                    value={v.src}
                    placeholder="Image URL or path"
                    onChange={(e) =>
                      onChange({
                        ...content,
                        visuals: { ...content.visuals, [key]: { ...v, src: e.target.value } },
                      })
                    }
                  />
                  <div className="studio-photo-btns">
                    <label className="btn primary small file-btn">
                      <Upload size={13} /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], 960, (url) =>
                            onChange({
                              ...content,
                              visuals: { ...content.visuals, [key]: { ...v, src: url } },
                            })
                          )
                        }
                      />
                    </label>
                    <button
                      className="btn ghost small"
                      onClick={() =>
                        onChange({
                          ...content,
                          visuals: {
                            ...content.visuals,
                            [key]: DEFAULT_SITE_CONTENT.visuals[key],
                          },
                        })
                      }
                    >
                      Reset
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: INTRO, RISK & CLOSING */}
      {tab === 'story' && (
        <div className="stack-md">
          <div className="card studio-section">
            <div className="card-head-row">
              <h3>Step 1 · Founder Introduction Paragraphs</h3>
              <button
                className="btn secondary small"
                onClick={() => addParagraphItem('founderIntro')}
              >
                <Plus size={14} /> Add Paragraph
              </button>
            </div>
            {content.founderIntro.map((p, i) => (
              <div className="studio-item-row" key={i}>
                <textarea
                  rows={2}
                  value={p}
                  onChange={(e) => updateParagraphList('founderIntro', i, e.target.value)}
                />
                <button
                  className="icon-btn danger"
                  onClick={() => removeParagraphItem('founderIntro', i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="card studio-section">
            <div className="card-head-row">
              <h3>Step 2 · About Aqua Slash Paragraphs</h3>
              <button
                className="btn secondary small"
                onClick={() => addParagraphItem('aboutAquaSlash')}
              >
                <Plus size={14} /> Add Paragraph
              </button>
            </div>
            {content.aboutAquaSlash.map((p, i) => (
              <div className="studio-item-row" key={i}>
                <textarea
                  rows={2}
                  value={p}
                  onChange={(e) => updateParagraphList('aboutAquaSlash', i, e.target.value)}
                />
                <button
                  className="icon-btn danger"
                  onClick={() => removeParagraphItem('aboutAquaSlash', i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="card studio-section">
            <h3>Step 3 · Top 4 Proof Stats</h3>
            <div className="form-grid-2">
              {content.proofKpis.map((k, i) => (
                <div className="studio-sub-card" key={i}>
                  <label className="field">
                    <span>Big Number</span>
                    <input
                      value={k.value}
                      onChange={(e) => {
                        const next = content.proofKpis.map((item, idx) =>
                          idx === i ? { ...item, value: e.target.value } : item
                        );
                        onChange({ ...content, proofKpis: next });
                      }}
                    />
                  </label>
                  <label className="field">
                    <span>Label</span>
                    <input
                      value={k.label}
                      onChange={(e) => {
                        const next = content.proofKpis.map((item, idx) =>
                          idx === i ? { ...item, label: e.target.value } : item
                        );
                        onChange({ ...content, proofKpis: next });
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="card studio-section">
            <h3>Step 8 · Startup Risk / Commitment Section</h3>
            <label className="field">
              <span>Heading</span>
              <input
                value={content.riskSection.heading}
                onChange={(e) =>
                  onChange({
                    ...content,
                    riskSection: { ...content.riskSection, heading: e.target.value },
                  })
                }
              />
            </label>
            <label className="field">
              <span>Lead Text</span>
              <input
                value={content.riskSection.leadParagraph}
                onChange={(e) =>
                  onChange({
                    ...content,
                    riskSection: { ...content.riskSection, leadParagraph: e.target.value },
                  })
                }
              />
            </label>
            <label className="field">
              <span>Bold Question</span>
              <textarea
                rows={2}
                value={content.riskSection.boldQuestion}
                onChange={(e) =>
                  onChange({
                    ...content,
                    riskSection: { ...content.riskSection, boldQuestion: e.target.value },
                  })
                }
              />
            </label>
            <label className="field">
              <span>Subtext</span>
              <textarea
                rows={2}
                value={content.riskSection.subText}
                onChange={(e) =>
                  onChange({
                    ...content,
                    riskSection: { ...content.riskSection, subText: e.target.value },
                  })
                }
              />
            </label>
          </div>

          <div className="card studio-section">
            <div className="card-head-row">
              <h3>Step 9 · Closing Paragraphs</h3>
              <button className="btn secondary small" onClick={() => addParagraphItem('closing')}>
                <Plus size={14} /> Add Paragraph
              </button>
            </div>
            {content.closing.map((p, i) => (
              <div className="studio-item-row" key={i}>
                <textarea
                  rows={2}
                  value={p}
                  onChange={(e) => updateParagraphList('closing', i, e.target.value)}
                />
                <button
                  className="icon-btn danger"
                  onClick={() => removeParagraphItem('closing', i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 7 QUESTIONS & Q6 MONEY FLOW */}
      {tab === 'questions' && (
        <div className="stack-md">
          {content.businessQuestions.map((q, qi) => (
            <div className="card studio-section" key={q.number}>
              <div className="card-head-row">
                <h3>Q{q.number}</h3>
                {q.bullets && (
                  <button
                    className="btn secondary small"
                    onClick={() => {
                      const next = content.businessQuestions.map((bq, idx) =>
                        idx === qi ? { ...bq, bullets: [...(bq.bullets || []), 'New point...'] } : bq
                      );
                      onChange({ ...content, businessQuestions: next });
                    }}
                  >
                    <Plus size={14} /> Add Bullet
                  </button>
                )}
              </div>

              <label className="field">
                <span>Question Title</span>
                <input
                  value={q.question}
                  onChange={(e) => {
                    const next = content.businessQuestions.map((bq, idx) =>
                      idx === qi ? { ...bq, question: e.target.value } : bq
                    );
                    onChange({ ...content, businessQuestions: next });
                  }}
                />
              </label>

              {q.milestones && (
                <div className="form-grid-2">
                  {q.milestones.map((m, mi) => (
                    <div className="studio-sub-card" key={mi}>
                      <label className="field">
                        <span>Target Period</span>
                        <input
                          value={m.period}
                          onChange={(e) => {
                            const next = content.businessQuestions.map((bq, idx) => {
                              if (idx !== qi || !bq.milestones) return bq;
                              return {
                                ...bq,
                                milestones: bq.milestones.map((ms, mIdx) =>
                                  mIdx === mi ? { ...ms, period: e.target.value } : ms
                                ),
                              };
                            });
                            onChange({ ...content, businessQuestions: next });
                          }}
                        />
                      </label>
                      {m.metrics.map((mt, ti) => (
                        <div className="form-grid-2" key={ti}>
                          <input
                            className="studio-input"
                            value={mt.value}
                            placeholder="Value"
                            onChange={(e) => {
                              const next = content.businessQuestions.map((bq, idx) => {
                                if (idx !== qi || !bq.milestones) return bq;
                                return {
                                  ...bq,
                                  milestones: bq.milestones.map((ms, mIdx) =>
                                    mIdx !== mi
                                      ? ms
                                      : {
                                          ...ms,
                                          metrics: ms.metrics.map((x, xIdx) =>
                                            xIdx === ti ? { ...x, value: e.target.value } : x
                                          ),
                                        }
                                  ),
                                };
                              });
                              onChange({ ...content, businessQuestions: next });
                            }}
                          />
                          <input
                            className="studio-input"
                            value={mt.label}
                            placeholder="Label"
                            onChange={(e) => {
                              const next = content.businessQuestions.map((bq, idx) => {
                                if (idx !== qi || !bq.milestones) return bq;
                                return {
                                  ...bq,
                                  milestones: bq.milestones.map((ms, mIdx) =>
                                    mIdx !== mi
                                      ? ms
                                      : {
                                          ...ms,
                                          metrics: ms.metrics.map((x, xIdx) =>
                                            xIdx === ti ? { ...x, label: e.target.value } : x
                                          ),
                                        }
                                  ),
                                };
                              });
                              onChange({ ...content, businessQuestions: next });
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {q.number === 6 && (
                <div className="studio-sub-card">
                  <strong>Q6 Money Flow Diagram Boxes</strong>
                  <div className="form-grid-2">
                    <input
                      className="studio-input"
                      value={content.moneyFlow.incomingTitle}
                      placeholder="Incoming title"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, incomingTitle: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.incomingSub}
                      placeholder="Incoming subtitle"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, incomingSub: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.payout1Title}
                      placeholder="Payout 1 title"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, payout1Title: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.payout1Sub}
                      placeholder="Payout 1 subtitle"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, payout1Sub: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.payout2Title}
                      placeholder="Payout 2 title"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, payout2Title: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.payout2Sub}
                      placeholder="Payout 2 subtitle"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, payout2Sub: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.remainingTitle}
                      placeholder="Remaining title"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, remainingTitle: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={content.moneyFlow.remainingSub}
                      placeholder="Remaining subtitle"
                      onChange={(e) =>
                        onChange({
                          ...content,
                          moneyFlow: { ...content.moneyFlow, remainingSub: e.target.value },
                        })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    className="studio-input"
                    value={content.moneyFlow.note}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        moneyFlow: { ...content.moneyFlow, note: e.target.value },
                      })
                    }
                  />
                </div>
              )}

              {q.bullets && (
                <div className="stack-sm">
                  {q.bullets.map((b, bi) => (
                    <div className="studio-item-row" key={bi}>
                      <input
                        className="studio-input"
                        value={b}
                        onChange={(e) => {
                          const next = content.businessQuestions.map((bq, idx) =>
                            idx !== qi
                              ? bq
                              : {
                                  ...bq,
                                  bullets: (bq.bullets || []).map((x, xIdx) =>
                                    xIdx === bi ? e.target.value : x
                                  ),
                                }
                          );
                          onChange({ ...content, businessQuestions: next });
                        }}
                      />
                      <button
                        className="icon-btn danger"
                        onClick={() => {
                          const next = content.businessQuestions.map((bq, idx) =>
                            idx !== qi
                              ? bq
                              : {
                                  ...bq,
                                  bullets: (bq.bullets || []).filter((_, xIdx) => xIdx !== bi),
                                }
                          );
                          onChange({ ...content, businessQuestions: next });
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: PROBLEMS, COACH QS & PLAN */}
      {tab === 'problems' && (
        <div className="stack-md">
          <div className="card studio-section">
            <h3>Step 5 · The Two Problems</h3>
            {content.problems.map((p, i) => (
              <div className="studio-sub-card" key={p.number}>
                <label className="field">
                  <span>Problem {p.number} Title</span>
                  <input
                    value={p.title}
                    onChange={(e) => {
                      const next = content.problems.map((item, idx) =>
                        idx === i ? { ...item, title: e.target.value } : item
                      );
                      onChange({ ...content, problems: next });
                    }}
                  />
                </label>
                <label className="field">
                  <span>Problem {p.number} Quote</span>
                  <textarea
                    rows={3}
                    value={p.quote}
                    onChange={(e) => {
                      const next = content.problems.map((item, idx) =>
                        idx === i ? { ...item, quote: e.target.value } : item
                      );
                      onChange({ ...content, problems: next });
                    }}
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="card studio-section">
            <h3>Step 6 · Questions Asked to Coaches</h3>
            {content.coachQuestions.map((cq, i) => (
              <div className="studio-sub-card" key={cq.number}>
                <label className="field">
                  <span>{cq.title} Prompt</span>
                  <textarea
                    rows={2}
                    value={cq.prompt}
                    onChange={(e) => {
                      const next = content.coachQuestions.map((item, idx) =>
                        idx === i ? { ...item, prompt: e.target.value } : item
                      );
                      onChange({ ...content, coachQuestions: next });
                    }}
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="card studio-section">
            <div className="card-head-row">
              <h3>Step 7 · Our Plan Bullets</h3>
              <button
                className="btn secondary small"
                onClick={() => addParagraphItem('initialIdeas')}
              >
                <Plus size={14} /> Add Plan Point
              </button>
            </div>
            {content.initialIdeas.map((idea, i) => (
              <div className="studio-item-row" key={i}>
                <textarea
                  rows={2}
                  value={idea}
                  onChange={(e) => updateParagraphList('initialIdeas', i, e.target.value)}
                />
                <button
                  className="icon-btn danger"
                  onClick={() => removeParagraphItem('initialIdeas', i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: PARTNERS */}
      {tab === 'partners' && (
        <div className="stack-md">
          <div className="card studio-section">
            <h3>Partner 1 · {content.partners.navyaAqua.name}</h3>
            <div className="form-grid-2">
              <label className="field">
                <span>Partner Name</span>
                <input
                  value={content.partners.navyaAqua.name}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        navyaAqua: { ...content.partners.navyaAqua, name: e.target.value },
                      },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Status</span>
                <select
                  value={content.partners.navyaAqua.statusKey}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        navyaAqua: {
                          ...content.partners.navyaAqua,
                          statusKey: e.target.value as PartnerStatusKey,
                        },
                      },
                    })
                  }
                >
                  <option value="done">DONE (Green)</option>
                  <option value="ongoing">ONGOING (Amber)</option>
                  <option value="upcoming">UPCOMING (Blue)</option>
                </select>
              </label>
              <label className="field">
                <span>Short Status Pill (Top Bar)</span>
                <input
                  value={content.partners.navyaAqua.statusShort}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        navyaAqua: { ...content.partners.navyaAqua, statusShort: e.target.value },
                      },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Card Status Badge</span>
                <input
                  value={content.partners.navyaAqua.statusBadge}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        navyaAqua: { ...content.partners.navyaAqua, statusBadge: e.target.value },
                      },
                    })
                  }
                />
              </label>
            </div>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={2}
                value={content.partners.navyaAqua.description}
                onChange={(e) =>
                  onChange({
                    ...content,
                    partners: {
                      ...content.partners,
                      navyaAqua: { ...content.partners.navyaAqua, description: e.target.value },
                    },
                  })
                }
              />
            </label>
          </div>

          <div className="card studio-section">
            <h3>Partner 2 · {content.partners.gameTheory.name}</h3>
            <div className="form-grid-2">
              <label className="field">
                <span>Partner Name</span>
                <input
                  value={content.partners.gameTheory.name}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: { ...content.partners.gameTheory, name: e.target.value },
                      },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Status</span>
                <select
                  value={content.partners.gameTheory.statusKey}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: {
                          ...content.partners.gameTheory,
                          statusKey: e.target.value as PartnerStatusKey,
                        },
                      },
                    })
                  }
                >
                  <option value="done">DONE (Green)</option>
                  <option value="ongoing">ONGOING (Amber)</option>
                  <option value="upcoming">UPCOMING (Blue)</option>
                </select>
              </label>
              <label className="field">
                <span>Short Status Pill (Top Bar)</span>
                <input
                  value={content.partners.gameTheory.statusShort}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: {
                          ...content.partners.gameTheory,
                          statusShort: e.target.value,
                        },
                      },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Card Status Badge</span>
                <input
                  value={content.partners.gameTheory.statusBadge}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: {
                          ...content.partners.gameTheory,
                          statusBadge: e.target.value,
                        },
                      },
                    })
                  }
                />
              </label>
            </div>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={2}
                value={content.partners.gameTheory.description}
                onChange={(e) =>
                  onChange({
                    ...content,
                    partners: {
                      ...content.partners,
                      gameTheory: {
                        ...content.partners.gameTheory,
                        description: e.target.value,
                      },
                    },
                  })
                }
              />
            </label>
            <div className="form-grid-2">
              <label className="field">
                <span>Stage 1 Title</span>
                <input
                  value={content.partners.gameTheory.stage1Title}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: {
                          ...content.partners.gameTheory,
                          stage1Title: e.target.value,
                        },
                      },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Stage 2 Title</span>
                <input
                  value={content.partners.gameTheory.stage2Title}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      partners: {
                        ...content.partners,
                        gameTheory: {
                          ...content.partners.gameTheory,
                          stage2Title: e.target.value,
                        },
                      },
                    })
                  }
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: SLIDES & RESCUE AWARENESS */}
      {tab === 'slides' && (
        <div className="stack-md">
          <div className="card studio-section">
            <div className="card-head-row">
              <h3>Manage Presentation Slides</h3>
              <button className="btn primary small" onClick={addSlide}>
                <Plus size={14} /> Add Slide
              </button>
            </div>
            <div className="filter-bar">
              <button
                className={`chip ${slideGroup === 'community' ? 'active' : ''}`}
                onClick={() => setSlideGroup('community')}
              >
                Communities ({content.communitySlides.length})
              </button>
              <button
                className={`chip ${slideGroup === 'why' ? 'active' : ''}`}
                onClick={() => setSlideGroup('why')}
              >
                Why Aqua Slash ({content.whySlides.length})
              </button>
              <button
                className={`chip ${slideGroup === 'navya' ? 'active' : ''}`}
                onClick={() => setSlideGroup('navya')}
              >
                Navya Aqua ({content.navyaSlides.length})
              </button>
            </div>

            <div className="studio-slides-list">
              {activeSlides.map((s, idx) => (
                <div className="studio-slide-row" key={s.id}>
                  <img src={s.src} alt={s.title} className="studio-slide-thumb" />
                  <div className="studio-slide-fields">
                    <div className="form-grid-2">
                      <input
                        className="studio-input"
                        value={s.title}
                        placeholder="Slide title"
                        onChange={(e) => updateSlide(idx, { title: e.target.value })}
                      />
                      <input
                        className="studio-input"
                        value={s.group}
                        placeholder="Group / tab name"
                        onChange={(e) => updateSlide(idx, { group: e.target.value })}
                      />
                    </div>
                    <input
                      className="studio-input"
                      value={s.caption}
                      placeholder="Slide caption"
                      onChange={(e) => updateSlide(idx, { caption: e.target.value })}
                    />
                    <div className="studio-photo-btns">
                      <input
                        className="studio-input"
                        style={{ flex: 1 }}
                        value={s.src}
                        placeholder="Image URL or path"
                        onChange={(e) => updateSlide(idx, { src: e.target.value })}
                      />
                      <label className="btn secondary small file-btn">
                        <Upload size={13} /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], 1024, (url) =>
                              updateSlide(idx, { src: url })
                            )
                          }
                        />
                      </label>
                      <button
                        className="icon-btn danger"
                        onClick={() => deleteSlide(idx)}
                        aria-label="Delete slide"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card studio-section">
            <div className="card-head-row">
              <h3>
                <ShieldAlert size={16} /> Rescue Awareness Poster &amp; Cases (After Q1)
              </h3>
              <button
                className="btn secondary small"
                onClick={() =>
                  onChange({
                    ...content,
                    rescueCases: [
                      ...content.rescueCases,
                      {
                        number: content.rescueCases.length + 1,
                        place: 'New Location',
                        date: 'Year',
                        summary: 'Brief factual safety summary...',
                      },
                    ],
                  })
                }
              >
                <Plus size={14} /> Add Case
              </button>
            </div>
            <div className="studio-logo-row">
              <div className="studio-logo-preview poster">
                <img src={content.rescuePosterSrc} alt="Rescue poster" />
              </div>
              <div className="studio-logo-actions">
                <label className="btn primary small file-btn">
                  <Upload size={14} /> Replace Poster
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], 1024, (url) =>
                        onChange({ ...content, rescuePosterSrc: url })
                      )
                    }
                  />
                </label>
                <input
                  className="studio-input"
                  value={content.rescueTitle}
                  onChange={(e) => onChange({ ...content, rescueTitle: e.target.value })}
                />
                <input
                  className="studio-input"
                  value={content.rescueSubtitle}
                  onChange={(e) => onChange({ ...content, rescueSubtitle: e.target.value })}
                />
              </div>
            </div>
            <div className="stack-sm">
              {content.rescueCases.map((rc, i) => (
                <div className="studio-sub-card" key={i}>
                  <div className="studio-item-row">
                    <input
                      className="studio-input"
                      value={rc.place}
                      placeholder="Location"
                      onChange={(e) => {
                        const next = content.rescueCases.map((x, idx) =>
                          idx === i ? { ...x, place: e.target.value } : x
                        );
                        onChange({ ...content, rescueCases: next });
                      }}
                    />
                    <input
                      className="studio-input"
                      style={{ maxWidth: 150 }}
                      value={rc.date}
                      placeholder="Date"
                      onChange={(e) => {
                        const next = content.rescueCases.map((x, idx) =>
                          idx === i ? { ...x, date: e.target.value } : x
                        );
                        onChange({ ...content, rescueCases: next });
                      }}
                    />
                    <button
                      className="icon-btn danger"
                      onClick={() =>
                        onChange({
                          ...content,
                          rescueCases: content.rescueCases.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    className="studio-input"
                    value={rc.summary}
                    onChange={(e) => {
                      const next = content.rescueCases.map((x, idx) =>
                        idx === i ? { ...x, summary: e.target.value } : x
                      );
                      onChange({ ...content, rescueCases: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
