import React, { useMemo, useState } from 'react';
import { FileUp, Sparkles, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import { Meeting } from '../types';
import { parseNotesOrTranscript } from '../utils/parser';
import { formatTime } from '../utils/format';

interface ImportViewProps {
  meeting: Meeting;
  onApplyImport: (
    mode: 'append' | 'replace',
    parsed: ReturnType<typeof parseNotesOrTranscript>
  ) => void;
  onGoToCatchUp: () => void;
}

const SAMPLE_SNIPPET = `[14:10] Satish: Decision: Let's run Saturday morning demo classes across 3 partner communities first.
[18:45] Coach Arjun: Action: Arjun will survey nearby schools for indoor pool access by Wednesday.
[22:05] Coach Meera: Agreed we can share evening batches between two adjacent apartment pools after summer.
[26:30] Satish: Question: Who wants to lead the weekend parent safety workshop?`;

export const ImportView: React.FC<ImportViewProps> = ({
  meeting,
  onApplyImport,
  onGoToCatchUp,
}) => {
  const [rawText, setRawText] = useState('');
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [importedCount, setImportedCount] = useState<number | null>(null);

  const preview = useMemo(() => {
    if (!rawText.trim()) return null;
    return parseNotesOrTranscript(rawText, meeting.coaches, meeting.currentElapsedSec);
  }, [rawText, meeting.coaches, meeting.currentElapsedSec]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(typeof reader.result === 'string' ? reader.result : '');
      setImportedCount(null);
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!preview) return;
    onApplyImport(mode, preview);
    setImportedCount(preview.transcript.length);
  };

  return (
    <div className="page-container">
      <div className="section-banner">
        <div>
          <span className="eyebrow">Smart Local Parser · Offline</span>
          <h1>Import Google Meet Transcript or Notes</h1>
          <p>
            Paste raw notes, captions (`.vtt`/`.srt`), or Google Meet chat logs after your call. We
            automatically sort timestamps, speakers, decisions, action items, and questions into the
            Catch-Up timeline.
          </p>
        </div>
        <div className="banner-actions">
          <label className="btn secondary file-btn">
            <FileUp size={16} /> Upload File
            <input
              type="file"
              accept=".txt,.md,.vtt,.srt"
              onChange={handleFileUpload}
              hidden
            />
          </label>
          <button
            className="btn ghost"
            onClick={() => {
              setRawText(SAMPLE_SNIPPET);
              setImportedCount(null);
            }}
          >
            <Sparkles size={15} /> Load Example Notes
          </button>
        </div>
      </div>

      <div className="import-grid">
        <div className="card">
          <h3>Paste Transcript or Meeting Bullets</h3>
          <p className="muted-tiny">
            Supported formats: <code>[12:34] Speaker: Text</code>,{' '}
            <code>Speaker (12:34): Text</code>, <code>Decision: ...</code>,{' '}
            <code>Action: ...</code>, or <code>.vtt</code>/<code>.srt</code> captions.
          </p>
          <textarea
            className="import-textarea"
            rows={12}
            placeholder="Paste your Google Meet notes, transcript, or discussion summary here..."
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setImportedCount(null);
            }}
          />

          <div className="import-controls">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  checked={mode === 'append'}
                  onChange={() => setMode('append')}
                />
                Append to current Catch-Up
              </label>
              <label>
                <input
                  type="radio"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                />
                Replace transcript &amp; extracted items
              </label>
            </div>
            <button
              className="btn primary"
              disabled={!preview || preview.transcript.length === 0}
              onClick={handleImport}
            >
              <CheckCircle2 size={16} /> Import Into Catch-Up
            </button>
          </div>

          {importedCount !== null && (
            <div className="notice-banner success">
              <span>
                Imported <strong>{importedCount}</strong> transcript lines into{' '}
                <strong>{meeting.title}</strong>.
              </span>
              <button className="btn primary small" onClick={onGoToCatchUp}>
                View Catch-Up <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Live Parse Preview</h3>
          {!preview ? (
            <div className="empty-mini">
              <FileText size={24} />
              <p>Paste notes on the left to preview extracted decisions, actions, and timeline updates.</p>
            </div>
          ) : (
            <>
              <div className="mini-kpis">
                <div>
                  <strong>{preview.transcript.length}</strong>
                  <span>Lines</span>
                </div>
                <div>
                  <strong>{preview.decisions.length}</strong>
                  <span>Decisions</span>
                </div>
                <div>
                  <strong>{preview.actions.length}</strong>
                  <span>Actions</span>
                </div>
                <div>
                  <strong>{preview.moments.length}</strong>
                  <span>Timeline</span>
                </div>
              </div>

              <div className="preview-list">
                {preview.transcript.slice(0, 12).map((line) => (
                  <div className="preview-row" key={line.id}>
                    <span className="ts-chip">{formatTime(line.timeSec)}</span>
                    <div>
                      <div className="preview-speaker">
                        <strong>{line.speakerName}</strong>
                        {line.tag && <span className={`pill small ${line.tag}`}>{line.tag}</span>}
                      </div>
                      <p>{line.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
