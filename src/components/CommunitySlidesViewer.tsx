import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Maximize2,
  Presentation,
  X,
} from 'lucide-react';
import { CommunitySlide } from '../types';
import { COMMUNITY_GROUPS } from '../data/communitySlides';

interface CommunitySlidesViewerProps {
  slides: CommunitySlide[];
  showGroups?: boolean;
  groups?: readonly string[];
  onSlideIndexChange?: (idx: number) => void;
}

export const CommunitySlidesViewer: React.FC<CommunitySlidesViewerProps> = ({
  slides,
  showGroups = true,
  groups,
  onSlideIndexChange,
}) => {
  const [index, setIndex] = useState(0);
  const [gridMode, setGridMode] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!slides.length) return null;

  const safeIdx = Math.min(index, slides.length - 1);
  const active = slides[safeIdx];
  const resolvedGroups = groups ?? Array.from(new Set(slides.map((s) => s.group)));

  const go = (next: number) => {
    const safe = ((next % slides.length) + slides.length) % slides.length;
    setIndex(safe);
    onSlideIndexChange?.(safe);
  };

  const jumpToGroup = (group: string) => {
    const found = slides.findIndex((s) => s.group === group);
    if (found >= 0) {
      setGridMode(false);
      go(found);
    }
  };

  return (
    <div className="slides-viewer">
      <div className="slides-toolbar">
        {showGroups ? (
          <div className="slides-groups">
            {resolvedGroups.map((g) => {
              const count = slides.filter((s) => s.group === g).length;
              if (!count) return null;
              return (
                <button
                  type="button"
                  key={g}
                  className={`chip small-chip ${!gridMode && active.group === g ? 'active' : ''}`}
                  onClick={() => jumpToGroup(g)}
                >
                  {g}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="pill small aqua">
            {active.group} · {slides.length} Slides
          </span>
        )}
        <button
          type="button"
          className="btn secondary small"
          onClick={() => setGridMode((v) => !v)}
        >
          {gridMode ? <Presentation size={14} /> : <Grid2x2 size={14} />}
          {gridMode ? 'Slide View' : `All ${slides.length}`}
        </button>
      </div>

      {gridMode ? (
        <div className="slides-grid">
          {slides.map((s, idx) => (
            <button
              type="button"
              key={s.id}
              className={`slide-thumb-card ${idx === index ? 'active' : ''}`}
              onClick={() => {
                go(idx);
                setGridMode(false);
              }}
            >
              <img src={s.src} alt={s.title} loading="lazy" />
              <div className="slide-thumb-meta">
                <span>
                  #{idx + 1} · {s.group}
                </span>
                <strong>{s.title}</strong>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="slide-stage-wrap">
          <div className="slide-frame">
            <img
              src={active.src}
              alt={active.title}
              className="slide-main-img"
              onClick={() => setZoomOpen(true)}
            />
            <button
              type="button"
              className="slide-arrow left"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="slide-arrow right"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
            >
              <ChevronRight size={22} />
            </button>
            <button
              type="button"
              className="slide-zoom-btn"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom slide fullscreen"
            >
              <Maximize2 size={15} /> Zoom
            </button>
            <span className="slide-counter-pill">
              {index + 1} / {slides.length}
            </span>
          </div>

          <div className="slide-caption-bar">
            <div className="slide-cap-text">
              <span className="pill small aqua">{active.group}</span>
              <h4>{active.title}</h4>
              <p>{active.caption}</p>
            </div>
            <div className="slide-cap-nav">
              <button type="button" className="btn secondary small" onClick={() => go(index - 1)}>
                <ChevronLeft size={15} /> Prev
              </button>
              <button type="button" className="btn primary small" onClick={() => go(index + 1)}>
                Next Slide <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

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
              aria-label="Close fullscreen slide"
            >
              <X size={20} />
            </button>
            <img src={active.src} alt={active.title} className="zoom-img" />
            <div className="zoom-bar">
              <button type="button" className="btn secondary small" onClick={() => go(index - 1)}>
                <ChevronLeft size={15} /> Prev
              </button>
              <span>
                <strong>
                  {index + 1} / {slides.length}
                </strong>{' '}
                — {active.title}
              </span>
              <button type="button" className="btn primary small" onClick={() => go(index + 1)}>
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
