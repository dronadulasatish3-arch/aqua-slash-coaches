import React, { useMemo, useState } from 'react';
import {
  Wrench,
  Trophy,
  ArrowRight,
  Waves,
  CheckCircle2,
  Clock3,
  Building2,
  Maximize2,
  X,
} from 'lucide-react';
import { CommunitySlidesViewer } from './CommunitySlidesViewer';
import { DEFAULT_SITE_CONTENT, PartnerStatusKey, SiteContent } from '../data/siteContent';

interface PartnersSectionProps {
  content?: SiteContent;
}

function statusPillClass(key: PartnerStatusKey): string {
  if (key === 'done') return 'emerald';
  if (key === 'ongoing') return 'amber';
  return 'aqua';
}

export const PartnersSection: React.FC<PartnersSectionProps> = ({
  content = DEFAULT_SITE_CONTENT,
}) => {
  const [zoomMeeting, setZoomMeeting] = useState(false);

  const gt = content.partners.gameTheory;
  const na = content.partners.navyaAqua;
  const meetingPhoto = content.visuals.gameTheoryMeeting;

  const navyaGroups = useMemo(() => {
    return Array.from(new Set(content.navyaSlides.map((s) => s.group)));
  }, [content.navyaSlides]);

  return (
    <div className="partners-wrap">
      {/* Partnership Status Summary Bar */}
      <div className="partner-status-bar">
        <div className={`ps-item ${na.statusKey}`}>
          {na.statusKey === 'done' ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}
          <div>
            <strong>{na.name}</strong>
            <span>{na.shortRole}</span>
          </div>
          <span className={`ps-badge ${na.statusKey}`}>{na.statusShort}</span>
        </div>
        <div className={`ps-item ${gt.statusKey}`}>
          {gt.statusKey === 'done' ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}
          <div>
            <strong>{gt.name}</strong>
            <span>{gt.shortRole}</span>
          </div>
          <span className={`ps-badge ${gt.statusKey}`}>{gt.statusShort}</span>
        </div>
      </div>

      {/* Partner 1: Game Theory */}
      <div className="partner-card academy">
        <div className="partner-card-head">
          <div className="partner-icon-box emerald">
            <Trophy size={22} />
          </div>
          <div className="partner-head-text">
            <div className="partner-badges">
              <span className="pill small emerald">{gt.roleBadge}</span>
              <span className={`pill small ${statusPillClass(gt.statusKey)}`}>
                {gt.statusKey === 'done' ? <CheckCircle2 size={11} /> : <Clock3 size={11} />}{' '}
                {gt.statusBadge}
              </span>
            </div>
            <h3>
              {gt.name} × {content.brand.name}
            </h3>
            <p>{gt.description}</p>
          </div>
        </div>

        <button
          type="button"
          className="partner-meeting-photo-btn"
          onClick={() => setZoomMeeting(true)}
          aria-label="Zoom Game Theory meeting photo"
        >
          <img src={meetingPhoto.src} alt={meetingPhoto.alt} />
          <span className="visual-pill">{meetingPhoto.badge}</span>
          <span className="photo-zoom-chip">
            <Maximize2 size={13} /> Zoom
          </span>
        </button>

        <div className="pathway-strip">
          <div className="pw-node start">
            <Waves size={17} />
            <div>
              <small>{gt.stage1Label}</small>
              <strong>{gt.stage1Title}</strong>
              <span>{gt.stage1Sub}</span>
            </div>
          </div>
          <span className="pw-arrow" aria-hidden="true">
            <ArrowRight size={20} />
          </span>
          <div className="pw-node end">
            <Trophy size={17} />
            <div>
              <small>{gt.stage2Label}</small>
              <strong>{gt.stage2Title}</strong>
              <span>{gt.stage2Sub}</span>
            </div>
          </div>
        </div>

        <ul className="partner-bullets">
          {gt.bullets.map((b, i) => (
            <li key={i}>
              <CheckCircle2 size={15} />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Partner 2: Navya Aqua */}
      <div className="partner-card maintenance">
        <div className="partner-card-head">
          <div className="partner-icon-box aqua">
            <Wrench size={22} />
          </div>
          <div className="partner-head-text">
            <div className="partner-badges">
              <span className="pill small aqua">{na.roleBadge}</span>
              <span className={`pill small ${statusPillClass(na.statusKey)}`}>
                {na.statusKey === 'done' ? <CheckCircle2 size={11} /> : <Clock3 size={11} />}{' '}
                {na.statusBadge}
              </span>
              <span className="pill small slate">
                <Building2 size={11} /> {navyaGroups.length} Sites · {content.navyaSlides.length}{' '}
                Slides
              </span>
            </div>
            <h3>
              {na.name} — {na.shortRole}
            </h3>
            <p>{na.description}</p>
          </div>
        </div>

        <CommunitySlidesViewer
          slides={content.navyaSlides}
          showGroups={navyaGroups.length > 1}
          groups={navyaGroups}
        />
      </div>

      {zoomMeeting && (
        <div
          className="modal-backdrop zoom-backdrop"
          onClick={() => setZoomMeeting(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="zoom-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="zoom-close"
              onClick={() => setZoomMeeting(false)}
              aria-label="Close photo zoom"
            >
              <X size={20} />
            </button>
            <img src={meetingPhoto.src} alt={meetingPhoto.alt} className="zoom-img" />
          </div>
        </div>
      )}
    </div>
  );
};
