import React, { useEffect, useRef, useState } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Subtitles,
  Radio,
  Square,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Share2,
  Send,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Plus,
  PhoneOff,
  Trash2,
} from 'lucide-react';
import { Meeting, MomentType } from '../types';
import { formatTime, makeId } from '../utils/format';

interface MeetRoomViewProps {
  meeting: Meeting;
  audioRecapUrl: string | null;
  onAudioRecapChange: (url: string | null) => void;
  onUpdateMeeting: (updater: (prev: Meeting) => Meeting) => void;
  onOpenShare: (coachId?: string, missedMin?: number) => void;
  onGoToCatchUp: () => void;
}

interface SpeechRecInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const MeetRoomView: React.FC<MeetRoomViewProps> = ({
  meeting,
  audioRecapUrl,
  onAudioRecapChange,
  onUpdateMeeting,
  onOpenShare,
  onGoToCatchUp,
}) => {
  const [timerRunning, setTimerRunning] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [liveCaptionText, setLiveCaptionText] = useState('');
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [sideTab, setSideTab] = useState<'log' | 'chat'>('log');

  const [logType, setLogType] = useState<MomentType>('decision');
  const [logText, setLogText] = useState('');
  const [logSpeakerId, setLogSpeakerId] = useState(meeting.hostId);
  const [chatText, setChatText] = useState('');
  const [lateBanner, setLateBanner] = useState<{ name: string; min: number; id?: string } | null>(
    null
  );
  const [meetUrlInput, setMeetUrlInput] = useState(meeting.meetUrl);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRef = useRef<SpeechRecInstance | null>(null);

  useEffect(() => {
    setMeetUrlInput(meeting.meetUrl);
  }, [meeting.meetUrl]);

  // Live meeting elapsed clock
  useEffect(() => {
    if (!timerRunning || meeting.status === 'ended') return;
    const id = window.setInterval(() => {
      onUpdateMeeting((prev) => ({
        ...prev,
        currentElapsedSec: prev.currentElapsedSec + 1,
        durationMin: Math.max(prev.durationMin, Math.ceil((prev.currentElapsedSec + 1) / 60)),
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, meeting.status, onUpdateMeeting]);

  // Cleanup media streams on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      speechRef.current?.stop();
      if (recRef.current && recRef.current.state !== 'inactive') {
        recRef.current.stop();
      }
    };
  }, []);

  const toggleCamera = async () => {
    setMediaError(null);
    if (camOn) {
      streamRef.current?.getVideoTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setCamOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCamOn(true);
    } catch {
      setMediaError('Camera unavailable or permission denied — showing coach tile instead.');
      setCamOn(false);
    }
  };

  const toggleCaptions = () => {
    setMediaError(null);
    if (captionsOn) {
      speechRef.current?.stop();
      setCaptionsOn(false);
      setLiveCaptionText('');
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setMediaError('Live captions require Chrome or Edge Web Speech API support.');
      return;
    }
    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-IN';
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          if (item.isFinal && text.trim()) {
            const speaker = meeting.coaches.find((c) => c.id === logSpeakerId)?.name || 'Satish';
            onUpdateMeeting((prev) => ({
              ...prev,
              transcript: [
                ...prev.transcript,
                {
                  id: makeId('tr'),
                  timeSec: prev.currentElapsedSec,
                  speakerId: logSpeakerId,
                  speakerName: speaker,
                  text: text.trim(),
                },
              ],
              updatedAt: Date.now(),
            }));
          } else {
            interim += text;
          }
        }
        setLiveCaptionText(interim);
      };
      rec.onerror = () => {
        setMediaError('Microphone caption stream stopped or permission denied.');
        setCaptionsOn(false);
      };
      rec.onend = () => setCaptionsOn(false);
      speechRef.current = rec;
      rec.start();
      setCaptionsOn(true);
    } catch {
      setMediaError('Could not start live captions on this browser.');
    }
  };

  const toggleAudioRecord = async () => {
    setMediaError(null);
    if (recordingAudio && recRef.current) {
      recRef.current.stop();
      setRecordingAudio(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onAudioRecapChange(url);
        stream.getTracks().forEach((t) => t.stop());
      };
      recRef.current = mr;
      mr.start();
      setRecordingAudio(true);
    } catch {
      setMediaError('Microphone permission denied — cannot record audio recap.');
      setRecordingAudio(false);
    }
  };

  const handleLogUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logText.trim()) return;
    const text = logText.trim();
    const speaker = meeting.coaches.find((c) => c.id === logSpeakerId);
    onUpdateMeeting((prev) => {
      const now = prev.currentElapsedSec;
      const newMoment = {
        id: makeId('mom'),
        timeSec: now,
        sectionNum: prev.activeSectionNum,
        type: logType,
        title: text.length > 68 ? `${text.slice(0, 65)}...` : text,
        summary: text,
        speakerId: logSpeakerId,
        important: logType === 'decision' || logType === 'action' || logType === 'highlight',
      };
      const nextDecisions =
        logType === 'decision'
          ? [
              ...prev.decisions,
              {
                id: makeId('dec'),
                timeSec: now,
                title: text,
                context: `Logged live by ${speaker?.name || 'Host'} during Section ${prev.activeSectionNum}.`,
                confirmedByIds: [logSpeakerId],
                impact: 'high' as const,
              },
            ]
          : prev.decisions;
      const nextActions =
        logType === 'action'
          ? [
              ...prev.actions,
              {
                id: makeId('act'),
                timeSec: now,
                title: text,
                assigneeId: logSpeakerId,
                dueDate: 'Post-meeting',
                priority: 'high' as const,
                done: false,
              },
            ]
          : prev.actions;
      return {
        ...prev,
        moments: [...prev.moments, newMoment],
        decisions: nextDecisions,
        actions: nextActions,
        transcript: [
          ...prev.transcript,
          {
            id: makeId('tr'),
            timeSec: now,
            speakerId: logSpeakerId,
            speakerName: speaker?.name || 'Satish',
            text,
            tag:
              logType === 'decision' ||
              logType === 'action' ||
              logType === 'highlight' ||
              logType === 'question'
                ? logType
                : undefined,
          },
        ],
        updatedAt: Date.now(),
      };
    });
    setLogText('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    const host = meeting.coaches.find((c) => c.id === meeting.hostId);
    onUpdateMeeting((prev) => ({
      ...prev,
      chat: [
        ...prev.chat,
        {
          id: makeId('ch'),
          timeSec: prev.currentElapsedSec,
          senderId: host?.id,
          senderName: host?.name || 'Satish',
          text: chatText.trim(),
        },
      ],
      updatedAt: Date.now(),
    }));
    setChatText('');
  };

  const handleLateCoachPing = () => {
    const min = Math.max(1, Math.round(meeting.currentElapsedSec / 60));
    const lateCandidate = meeting.coaches.find((c) => c.status === 'missed' || c.status === 'late');
    const name = lateCandidate?.name || 'Late Coach';
    setLateBanner({ name, min, id: lateCandidate?.id });
    onUpdateMeeting((prev) => ({
      ...prev,
      moments: [
        ...prev.moments,
        {
          id: makeId('mom'),
          timeSec: prev.currentElapsedSec,
          sectionNum: prev.activeSectionNum,
          type: 'attendance',
          title: `${name} joined late (${formatTime(prev.currentElapsedSec)})`,
          summary: `Share the 00:00–${formatTime(prev.currentElapsedSec)} catch-up link so they can see what happened.`,
          speakerId: lateCandidate?.id,
        },
      ],
      updatedAt: Date.now(),
    }));
  };

  const sections = meeting.deck?.sections || [];
  const activeSection =
    sections.find((s) => s.number === meeting.activeSectionNum) || sections[0];

  const stepSection = (nextNum: number) => {
    if (!sections.length) return;
    const clamped = Math.max(1, Math.min(sections.length, nextNum));
    onUpdateMeeting((prev) => ({
      ...prev,
      activeSectionNum: clamped,
      updatedAt: Date.now(),
    }));
  };

  return (
    <div className="meet-shell">
      <div className="meet-top-bridge">
        <div className="bridge-left">
          <span className={`live-dot-pill ${meeting.status === 'live' && timerRunning ? 'on' : ''}`}>
            <span className="dot" />
            {meeting.status === 'ended' ? 'ENDED' : timerRunning ? 'LIVE' : 'PAUSED'}
          </span>
          <strong className="bridge-timer">{formatTime(meeting.currentElapsedSec)}</strong>
          <span className="bridge-title">{meeting.title}</span>
        </div>

        <div className="bridge-right">
          <input
            className="bridge-url-input"
            value={meetUrlInput}
            onChange={(e) => setMeetUrlInput(e.target.value)}
            onBlur={() =>
              onUpdateMeeting((prev) => ({ ...prev, meetUrl: meetUrlInput.trim() || prev.meetUrl }))
            }
            placeholder="https://meet.google.com/xxx-xxxx-xxx"
            aria-label="Google Meet link"
          />
          <a
            className="btn aqua-solid small"
            href={meetUrlInput || 'https://meet.google.com/new'}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> Open Google Meet
          </a>
          <button className="btn dark-outline small" onClick={handleLateCoachPing}>
            <UserPlus size={14} /> Late Joiner Alert
          </button>
        </div>
      </div>

      {lateBanner && (
        <div className="late-join-toast">
          <div className="toast-left">
            <AlertCircle size={18} />
            <span>
              <strong>{lateBanner.name}</strong> joined late at minute{' '}
              <strong>{lateBanner.min}</strong>. Send them a personalized Catch-Up link right in
              Google Meet chat!
            </span>
          </div>
          <div className="toast-actions">
            <button
              className="btn aqua-solid small"
              onClick={() => onOpenShare(lateBanner.id, lateBanner.min)}
            >
              <Share2 size={14} /> Send Catch-Up Link
            </button>
            <button className="icon-btn light" onClick={() => setLateBanner(null)}>
              ×
            </button>
          </div>
        </div>
      )}

      {mediaError && <div className="meet-media-error">{mediaError}</div>}

      <div className="meet-workspace">
        <div className="meet-stage">
          {activeSection && (
            <div className="presenter-card">
              <div className="presenter-head">
                <div>
                  <span className="presenter-badge">
                    Section {activeSection.number} of {sections.length} · Presenter View
                  </span>
                  <h2>{activeSection.title}</h2>
                </div>
                <div className="presenter-nav">
                  <button
                    className="icon-btn dark"
                    disabled={activeSection.number <= 1}
                    onClick={() => stepSection(activeSection.number - 1)}
                    aria-label="Previous section"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    className="icon-btn dark"
                    disabled={activeSection.number >= sections.length}
                    onClick={() => stepSection(activeSection.number + 1)}
                    aria-label="Next section"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="presenter-body">
                {activeSection.leadQuote && <p className="lead-dark">{activeSection.leadQuote}</p>}
                {activeSection.paragraphs?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {activeSection.tagline && (
                  <div className="presenter-tagline">{activeSection.tagline}</div>
                )}
                {activeSection.bullets && (
                  <ul>
                    {activeSection.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {activeSection.number === 3 && meeting.deck && (
                  <div className="presenter-metrics">
                    <div className="pm-box">
                      <span>End of 2027 Summer</span>
                      <strong>18 Communities · 800+ Students · ₹8L</strong>
                    </div>
                    <div className="pm-box">
                      <span>End of 2029</span>
                      <strong>100 Communities · ~4,804 Students · ₹20L</strong>
                    </div>
                  </div>
                )}
                {activeSection.number === 4 && meeting.deck && (
                  <div className="presenter-metrics">
                    {meeting.deck.problems.map((pr) => (
                      <div className="pm-box warn" key={pr.number}>
                        <span>Problem {pr.number}</span>
                        <strong>{pr.title}</strong>
                      </div>
                    ))}
                  </div>
                )}
                {activeSection.number === 5 && meeting.deck && (
                  <div className="presenter-metrics">
                    {meeting.deck.coachQuestions.map((cq) => (
                      <div className="pm-box" key={cq.number}>
                        <span>{cq.title}</span>
                        <small>{cq.prompt}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="presenter-pills">
                {sections.map((s) => (
                  <button
                    key={s.number}
                    className={`p-pill ${s.number === activeSection.number ? 'active' : ''}`}
                    onClick={() => stepSection(s.number)}
                  >
                    {s.number}. {s.shortTitle}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="video-grid">
            <div className={`video-tile host ${camOn ? 'has-video' : ''}`}>
              {camOn ? (
                <video ref={videoRef} autoPlay muted playsInline className="tile-video" />
              ) : (
                <div className="tile-avatar" style={{ background: '#0284C7' }}>
                  SA
                </div>
              )}
              <div className="tile-label">
                <span>
                  {meeting.coaches[0]?.name || 'Satish'} (Host)
                </span>
                <span className="tile-status on">On Time</span>
              </div>
            </div>

            {meeting.coaches.slice(1).map((c) => (
              <div className="video-tile" key={c.id}>
                <div className="tile-avatar" style={{ background: c.color }}>
                  {c.initials}
                </div>
                <div className="tile-label">
                  <span>{c.name}</span>
                  <span className={`tile-status ${c.status}`}>
                    {c.status === 'on_time'
                      ? 'On Time'
                      : c.status === 'late'
                      ? `Late · ${c.joinedAtMin ?? '?'}m`
                      : 'Not Joined'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {captionsOn && (
            <div className="live-caption-bar">
              <Subtitles size={15} />
              <span>
                {liveCaptionText || 'Listening... speak clearly to capture live transcript lines.'}
              </span>
            </div>
          )}

          {audioRecapUrl && (
            <div className="audio-attached-bar">
              <div className="audio-attached-left">
                <CheckCircle2 size={16} />
                <span>Audio recap attached to Catch-Up view:</span>
                <audio controls src={audioRecapUrl} />
              </div>
              <button
                className="icon-btn light"
                onClick={() => onAudioRecapChange(null)}
                aria-label="Remove audio recap"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}

          <div className="meet-controls-bar">
            <button
              className={`ctrl-btn ${!micOn ? 'off' : ''}`}
              onClick={() => setMicOn((m) => !m)}
              title="Toggle mic indicator"
            >
              {micOn ? <Mic size={19} /> : <MicOff size={19} />}
            </button>
            <button
              className={`ctrl-btn ${camOn ? 'active-blue' : ''}`}
              onClick={toggleCamera}
              title="Toggle webcam preview"
            >
              {camOn ? <Video size={19} /> : <VideoOff size={19} />}
            </button>
            <button
              className={`ctrl-btn ${captionsOn ? 'active-blue' : ''}`}
              onClick={toggleCaptions}
              title="Live captions (Chrome/Edge)"
            >
              <Subtitles size={19} />
            </button>
            <button
              className={`ctrl-btn ${recordingAudio ? 'recording' : ''}`}
              onClick={toggleAudioRecord}
              title="Record audio recap for absent coaches"
            >
              {recordingAudio ? <Square size={17} /> : <Radio size={19} />}
              <span>{recordingAudio ? 'Stop Rec' : 'Record Recap'}</span>
            </button>
            <button
              className="ctrl-btn"
              onClick={() => setTimerRunning((t) => !t)}
              title="Pause / Resume timer"
            >
              {timerRunning ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              className="ctrl-btn share-pill"
              onClick={() => onOpenShare()}
            >
              <Share2 size={17} />
              <span>Share Catch-Up</span>
            </button>
            <button
              className="ctrl-btn end-btn"
              onClick={() => {
                setTimerRunning(false);
                onUpdateMeeting((prev) => ({ ...prev, status: 'ended', updatedAt: Date.now() }));
                onGoToCatchUp();
              }}
              title="End meeting & view full Catch-Up"
            >
              <PhoneOff size={18} />
            </button>
          </div>
        </div>

        <aside className="meet-sidebar">
          <div className="sidebar-tabs">
            <button
              className={sideTab === 'log' ? 'active' : ''}
              onClick={() => setSideTab('log')}
            >
              <Plus size={15} /> Log Update
            </button>
            <button
              className={sideTab === 'chat' ? 'active' : ''}
              onClick={() => setSideTab('chat')}
            >
              <MessageSquare size={15} /> Chat ({meeting.chat.length})
            </button>
          </div>

          {sideTab === 'log' ? (
            <div className="sidebar-content">
              <form className="quick-log-form" onSubmit={handleLogUpdate}>
                <p className="muted-dark">
                  Stamped at <strong>{formatTime(meeting.currentElapsedSec)}</strong> — updates the
                  Catch-Up link instantly.
                </p>
                <div className="type-pills">
                  {(['decision', 'action', 'highlight', 'question', 'topic'] as MomentType[]).map(
                    (t) => (
                      <button
                        type="button"
                        key={t}
                        className={`type-pill ${logType === t ? 'active' : ''}`}
                        onClick={() => setLogType(t)}
                      >
                        {t}
                      </button>
                    )
                  )}
                </div>
                <select
                  className="dark-select"
                  value={logSpeakerId}
                  onChange={(e) => setLogSpeakerId(e.target.value)}
                >
                  {meeting.coaches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <textarea
                  className="dark-textarea"
                  rows={3}
                  placeholder="Write what happened (e.g., Coach agreed to handle weekend demo class)..."
                  value={logText}
                  onChange={(e) => setLogText(e.target.value)}
                />
                <button type="submit" className="btn aqua-solid full">
                  <Plus size={15} /> Add to Live Recap
                </button>
              </form>

              <div className="sidebar-feed">
                <h4>Recent Logged Moments</h4>
                {[...meeting.moments]
                  .sort((a, b) => b.timeSec - a.timeSec)
                  .slice(0, 6)
                  .map((m) => (
                    <div className="feed-item" key={m.id}>
                      <div className="feed-meta">
                        <span className="ts-dark">{formatTime(m.timeSec)}</span>
                        <span className="tag-dark">{m.type}</span>
                      </div>
                      <strong>{m.title}</strong>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="sidebar-content chat-layout">
              <div className="chat-list">
                {meeting.chat.map((ch) => (
                  <div className="chat-bubble" key={ch.id}>
                    <div className="chat-meta">
                      <strong>{ch.senderName}</strong>
                      <span>{formatTime(ch.timeSec)}</span>
                    </div>
                    <p>{ch.text}</p>
                  </div>
                ))}
              </div>
              <form className="chat-form" onSubmit={handleSendChat}>
                <input
                  className="dark-input"
                  placeholder="Send message to room..."
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                />
                <button type="submit" className="icon-btn aqua" aria-label="Send message">
                  <Send size={16} />
                </button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
