import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Copy,
  Check,
  Download,
  Printer,
  Share2,
  MessageCircle,
  Link2,
  FileCode2,
  FileText,
  QrCode,
} from 'lucide-react';
import { Meeting } from '../types';
import { buildShareUrl, buildWhatsAppSummary } from '../utils/share';
import {
  buildMarkdownExport,
  buildStandaloneHtmlExport,
  triggerFileDownload,
} from '../utils/exportHtml';

interface ShareModalProps {
  meeting: Meeting;
  initialCoachId?: string;
  initialMissedMin?: number;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  meeting,
  initialCoachId,
  initialMissedMin,
  onClose,
}) => {
  const [selectedCoachId, setSelectedCoachId] = useState<string>(initialCoachId || '');
  const [missedMin, setMissedMin] = useState<number>(
    initialMissedMin !== undefined ? initialMissedMin : meeting.durationMin
  );
  const [copiedKey, setCopiedKey] = useState<'url' | 'wa' | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQr, setShowQr] = useState<boolean>(true);

  const selectedCoach = useMemo(
    () => meeting.coaches.find((c) => c.id === selectedCoachId),
    [meeting.coaches, selectedCoachId]
  );

  const shareUrl = useMemo(
    () =>
      buildShareUrl(meeting, {
        targetCoachId: selectedCoachId || undefined,
        missedUntilMin: missedMin > 0 && missedMin < meeting.durationMin ? missedMin : undefined,
      }),
    [meeting, selectedCoachId, missedMin]
  );

  const whatsappText = useMemo(
    () =>
      buildWhatsAppSummary(meeting, shareUrl, {
        coachName: selectedCoach ? selectedCoach.name : undefined,
        missedUntilMin: missedMin > 0 && missedMin < meeting.durationMin ? missedMin : undefined,
      }),
    [meeting, shareUrl, selectedCoach, missedMin]
  );

  const isLocalhost =
    typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(window.location.hostname);

  useEffect(() => {
    let active = true;
    // Keep QR reliably scannable: if full hash URL is huge, fall back to base URL note
    const targetForQr = shareUrl.length <= 2200 ? shareUrl : window.location.href.split('#')[0];
    QRCode.toDataURL(targetForQr, {
      width: 210,
      margin: 2,
      color: { dark: '#0B1F3A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleCopy = async (text: string, key: 'url' | 'wa') => {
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
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadHtml = () => {
    const slug = meeting.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    triggerFileDownload(
      `${slug || 'aqua-slash'}-catchup.html`,
      buildStandaloneHtmlExport(meeting),
      'text/html;charset=utf-8'
    );
  };

  const handleDownloadMd = () => {
    const slug = meeting.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    triggerFileDownload(
      `${slug || 'aqua-slash'}-catchup.md`,
      buildMarkdownExport(meeting),
      'text/markdown;charset=utf-8'
    );
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card share-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title-row">
            <div className="icon-pill aqua">
              <Share2 size={18} />
            </div>
            <div>
              <h2>Send Catch-Up to Late Coaches</h2>
              <p>Share the full meeting recap, personalized time window, or an offline HTML file.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close share dialog">
            <X size={18} />
          </button>
        </div>

        {isLocalhost && (
          <div className="notice-banner info">
            <span>
              <strong>Tip for WhatsApp sharing:</strong> This app is currently running on{' '}
              <code>localhost</code>. To send a live link coaches can open on their phones, either
              download the <strong>Standalone HTML Catch-Up Card</strong> below (works offline
              anywhere!) or deploy this folder online (e.g., Netlify).
            </span>
          </div>
        )}

        <div className="share-controls-grid">
          <label className="field">
            <span>Personalize for Coach (Optional)</span>
            <select
              value={selectedCoachId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedCoachId(id);
                const found = meeting.coaches.find((c) => c.id === id);
                if (found?.status === 'late' && found.joinedAtMin) {
                  setMissedMin(found.joinedAtMin);
                } else {
                  setMissedMin(meeting.durationMin);
                }
              }}
            >
              <option value="">All Late / Absent Coaches</option>
              {meeting.coaches
                .filter((c) => !c.isHost)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (
                    {c.status === 'late'
                      ? `Joined at ${c.joinedAtMin ?? '?'}m`
                      : c.status === 'missed'
                      ? 'Missed'
                      : 'On Time'}
                    )
                  </option>
                ))}
            </select>
          </label>

          <label className="field">
            <span>Missed Until Minute ({missedMin === meeting.durationMin ? 'Full Recap' : `${missedMin}m`})</span>
            <input
              type="range"
              min={0}
              max={meeting.durationMin}
              value={missedMin}
              onChange={(e) => setMissedMin(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="share-section">
          <div className="share-section-head">
            <span className="label-with-icon">
              <Link2 size={15} /> Self-Contained Catch-Up Link
            </span>
            <span className="muted-tiny">No server needed — recap travels inside URL</span>
          </div>
          <div className="copy-row">
            <input type="text" readOnly value={shareUrl} aria-label="Shareable URL" />
            <button
              className="btn primary"
              onClick={() => handleCopy(shareUrl, 'url')}
            >
              {copiedKey === 'url' ? <Check size={15} /> : <Copy size={15} />}
              {copiedKey === 'url' ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>

        <div className="share-section">
          <div className="share-section-head">
            <span className="label-with-icon">
              <MessageCircle size={15} /> Ready-to-Send WhatsApp Message
            </span>
            <div className="btn-inline-group">
              <button
                className="btn ghost small"
                onClick={() => handleCopy(whatsappText, 'wa')}
              >
                {copiedKey === 'wa' ? <Check size={14} /> : <Copy size={14} />}
                {copiedKey === 'wa' ? 'Copied!' : 'Copy Text'}
              </button>
              <a
                className="btn whatsapp small"
                href={waHref}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={14} /> Open WhatsApp
              </a>
            </div>
          </div>
          <textarea readOnly value={whatsappText} rows={7} className="mono-preview" />
        </div>

        <div className="share-bottom-grid">
          <div className="share-export-box">
            <h4>Send as File (Works Offline on Any Phone)</h4>
            <p className="muted-tiny">
              Best for WhatsApp groups when hosting locally — coaches tap to open the complete recap.
            </p>
            <div className="export-btn-stack">
              <button className="btn primary" onClick={handleDownloadHtml}>
                <FileCode2 size={16} /> Download Offline HTML Card
              </button>
              <button className="btn secondary" onClick={handleDownloadMd}>
                <FileText size={16} /> Download Markdown Notes
              </button>
              <button className="btn secondary" onClick={() => window.print()}>
                <Printer size={16} /> Print / Save as PDF
              </button>
            </div>
          </div>

          <div className="share-qr-box">
            <div className="qr-head">
              <span className="label-with-icon">
                <QrCode size={15} /> Scan to Open
              </span>
              <button className="link-btn" onClick={() => setShowQr((s) => !s)}>
                {showQr ? 'Hide' : 'Show'}
              </button>
            </div>
            {showQr && qrDataUrl && (
              <>
                <img src={qrDataUrl} alt="QR Code for Catch-Up Link" className="qr-img" />
                {shareUrl.length > 2200 && (
                  <small className="muted-tiny">
                    QR encodes base URL (full recap link exceeds QR density — use Copy Link or HTML file).
                  </small>
                )}
              </>
            )}
          </div>
        </div>

        <div className="modal-foot">
          <button className="btn secondary" onClick={handleDownloadHtml}>
            <Download size={15} /> Quick Export HTML
          </button>
          <button className="btn primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
