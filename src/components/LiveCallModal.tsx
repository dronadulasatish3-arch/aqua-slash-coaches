import React from 'react';
import { X, Video, ExternalLink, Info } from 'lucide-react';

interface LiveCallModalProps {
  meetingTitle: string;
  meetUrl: string;
  roomSlug?: string;
  onClose: () => void;
}

export const LiveCallModal: React.FC<LiveCallModalProps> = ({
  meetingTitle,
  meetUrl,
  roomSlug = 'AquaSlashCoachesMeetHyderabad',
  onClose,
}) => {
  const jitsiUrl = `https://meet.jit.si/${encodeURIComponent(roomSlug)}#config.prejoinPageEnabled=true&config.startWithAudioMuted=false&interfaceConfig.SHOW_JITSI_WATERMARK=false`;
  const hasRealGoogleMeet = Boolean(meetUrl && !/meet\.google\.com\/new\/?$/i.test(meetUrl));

  return (
    <div className="modal-backdrop zoom-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="live-call-modal" onClick={(e) => e.stopPropagation()}>
        <div className="live-call-head">
          <div className="live-call-title">
            <span className="live-call-dot" aria-hidden="true" />
            <div>
              <h2>Live Video Room — {meetingTitle}</h2>
              <small>All coaches opening this room can see and talk together on video.</small>
            </div>
          </div>
          <div className="live-call-actions">
            {hasRealGoogleMeet && (
              <a className="btn aqua-solid small" href={meetUrl} target="_blank" rel="noreferrer">
                <Video size={14} /> Open Google Meet
              </a>
            )}
            <a
              className="btn dark-outline small"
              href={`https://meet.jit.si/${encodeURIComponent(roomSlug)}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} /> Full Tab
            </a>
            <button className="icon-btn light" onClick={onClose} aria-label="Close video call">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="live-call-tip">
          <Info size={14} />
          <span>
            Allow <strong>camera &amp; microphone</strong> when your browser asks.
            {hasRealGoogleMeet
              ? ' Prefer Google Meet on your phone? Tap Open Google Meet above.'
              : ' Tip: Satish can also paste a fixed Google Meet link in Founder Login → Roster.'}
          </span>
        </div>

        <div className="live-call-frame-wrap">
          <iframe
            title="Aqua Slash Live Video Call"
            src={jitsiUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};
