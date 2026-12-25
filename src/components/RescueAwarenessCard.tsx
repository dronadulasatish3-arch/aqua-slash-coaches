import React, { useState } from 'react';
import { ShieldAlert, Maximize2, X, ChevronDown, ChevronUp } from 'lucide-react';
import {
  RESCUE_AWARENESS_POSTER,
  RESCUE_CASES,
  RescueCase,
} from '../data/extraDecks';

interface RescueAwarenessCardProps {
  posterSrc?: string;
  title?: string;
  subtitle?: string;
  cases?: RescueCase[];
}

export const RescueAwarenessCard: React.FC<RescueAwarenessCardProps> = ({
  posterSrc = RESCUE_AWARENESS_POSTER.src,
  title = RESCUE_AWARENESS_POSTER.title,
  subtitle = RESCUE_AWARENESS_POSTER.subtitle,
  cases = RESCUE_CASES,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showCases, setShowCases] = useState(true);

  return (
    <div className="rescue-card">
      <div className="rescue-head">
        <div className="rescue-icon">
          <ShieldAlert size={20} />
        </div>
        <div>
          <span className="rescue-eyebrow">Rescue Awareness · Why Safety Matters</span>
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="rescue-body-grid">
        <div className="rescue-poster-col">
          <button
            type="button"
            className="rescue-poster-btn"
            onClick={() => setZoomOpen(true)}
            aria-label="Open Rescue Awareness poster fullscreen"
          >
            <img src={posterSrc} alt={title} loading="lazy" />
            <span className="rescue-zoom-tag">
              <Maximize2 size={13} /> Tap to Zoom Poster &amp; QR
            </span>
          </button>
        </div>

        <div className="rescue-cases-col">
          <div className="rescue-cases-head">
            <strong>{cases.length} Documented Cases (2022–2026)</strong>
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowCases((v) => !v)}
            >
              {showCases ? (
                <>
                  Hide <ChevronUp size={13} />
                </>
              ) : (
                <>
                  Show <ChevronDown size={13} />
                </>
              )}
            </button>
          </div>
          {showCases && (
            <div className="rescue-cases-list">
              {cases.map((c, idx) => (
                <div className="rescue-case-item" key={`${c.number}-${idx}`}>
                  <span className="rc-num">{idx + 1}</span>
                  <div>
                    <strong>
                      {c.place} <small>· {c.date}</small>
                    </strong>
                    <p>{c.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {zoomOpen && (
        <div
          className="modal-backdrop zoom-backdrop"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="zoom-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="zoom-close"
              onClick={() => setZoomOpen(false)}
              aria-label="Close poster zoom"
            >
              <X size={20} />
            </button>
            <img src={posterSrc} alt={title} className="zoom-img rescue-zoom-img" />
          </div>
        </div>
      )}
    </div>
  );
};
