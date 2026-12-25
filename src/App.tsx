import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Video,
  MessageSquareHeart,
  FileUp,
  Users,
  Share2,
  Lock,
  LockOpen,
} from 'lucide-react';
import { AppView, CoachResponse, Meeting } from './types';
import { INITIAL_DEMO_MEETINGS } from './data/demoMeetings';
import { AQUA_SLASH_COMMUNITY_SLIDES } from './data/communitySlides';
import { clearShareHash, DEFAULT_FOUNDER_WHATSAPP, readShareFromHash } from './utils/share';
import {
  isFounderUnlockedSession,
  setFounderUnlockedSession,
} from './utils/founderAuth';
import { makeId } from './utils/format';
import { parseNotesOrTranscript } from './utils/parser';
import { AquaSlashLogo } from './components/AquaSlashLogo';
import { CatchUpView } from './components/CatchUpView';
import { MeetRoomView } from './components/MeetRoomView';
import { ResponsesView } from './components/ResponsesView';
import { ImportView } from './components/ImportView';
import { RosterView } from './components/RosterView';
import { ShareModal } from './components/ShareModal';
import { FounderLoginModal } from './components/FounderLoginModal';

const STORAGE_KEY = 'aqua_slash_coaches_meet_v1';

function loadMeetings(): Meeting[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_MEETINGS;
    const parsed = JSON.parse(raw) as Meeting[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((m) => {
        if (m.id === 'aqua-slash-coaches-meeting' && m.deck) {
          return {
            ...m,
            founderWhatsApp: m.founderWhatsApp || DEFAULT_FOUNDER_WHATSAPP,
            deck: {
              ...m.deck,
              communitySlides: m.deck.communitySlides?.length
                ? m.deck.communitySlides
                : AQUA_SLASH_COMMUNITY_SLIDES,
            },
          };
        }
        return m;
      });
    }
    return INITIAL_DEMO_MEETINGS;
  } catch {
    return INITIAL_DEMO_MEETINGS;
  }
}

export const App: React.FC = () => {
  const sharedPayload = useMemo(() => readShareFromHash(), []);
  const [sharedMode, setSharedMode] = useState<boolean>(Boolean(sharedPayload));
  const [meetings, setMeetings] = useState<Meeting[]>(() => loadMeetings());
  const [activeMeetingId, setActiveMeetingId] = useState<string>(() => {
    const loaded = loadMeetings();
    return loaded[0]?.id || INITIAL_DEMO_MEETINGS[0].id;
  });
  const [view, setView] = useState<AppView>('catchup');
  const [audioRecapUrl, setAudioRecapUrl] = useState<string | null>(null);
  const [sharedMeetingState, setSharedMeetingState] = useState<Meeting | null>(
    sharedPayload ? sharedPayload.meeting : null
  );

  const [shareModal, setShareModal] = useState<{
    open: boolean;
    coachId?: string;
    missedMin?: number;
  }>({ open: false });

  const [founderUnlocked, setFounderUnlocked] = useState<boolean>(() =>
    isFounderUnlockedSession()
  );
  const [loginModal, setLoginModal] = useState<{
    open: boolean;
    redirectView?: AppView;
  }>({ open: false });

  const requestFounderView = (targetView: AppView) => {
    if (founderUnlocked) {
      setView(targetView);
      return;
    }
    setLoginModal({ open: true, redirectView: targetView });
  };

  const handleFounderUnlock = () => {
    setFounderUnlockedSession(true);
    setFounderUnlocked(true);
    const next = loginModal.redirectView;
    setLoginModal({ open: false });
    if (next) setView(next);
  };

  const handleFounderLock = () => {
    setFounderUnlockedSession(false);
    setFounderUnlocked(false);
    setShareModal({ open: false });
    setView('catchup');
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings));
    } catch {
      // Ignore quota issues cleanly
    }
  }, [meetings]);

  useEffect(() => {
    return () => {
      if (audioRecapUrl) URL.revokeObjectURL(audioRecapUrl);
    };
  }, [audioRecapUrl]);

  const activeMeeting = useMemo(() => {
    if (sharedMode && sharedMeetingState) return sharedMeetingState;
    return meetings.find((m) => m.id === activeMeetingId) || meetings[0];
  }, [sharedMode, sharedMeetingState, meetings, activeMeetingId]);

  const handleUpdateMeeting = (updater: (prev: Meeting) => Meeting) => {
    if (sharedMode && sharedMeetingState) {
      setSharedMeetingState((prev) => (prev ? updater(prev) : prev));
      return;
    }
    setMeetings((prevList) =>
      prevList.map((m) => (m.id === activeMeetingId ? updater(m) : m))
    );
  };

  const handleAddResponse = (resp: CoachResponse) => {
    handleUpdateMeeting((prev) => ({
      ...prev,
      responses: [resp, ...(prev.responses || [])],
      updatedAt: Date.now(),
    }));
  };

  const handleDeleteResponse = (respId: string) => {
    handleUpdateMeeting((prev) => ({
      ...prev,
      responses: (prev.responses || []).filter((r) => r.id !== respId),
      updatedAt: Date.now(),
    }));
  };

  const handleApplyImport = (
    mode: 'append' | 'replace',
    parsed: ReturnType<typeof parseNotesOrTranscript>
  ) => {
    handleUpdateMeeting((prev) => {
      if (mode === 'replace') {
        return {
          ...prev,
          transcript: parsed.transcript,
          moments: parsed.moments,
          decisions: parsed.decisions,
          actions: parsed.actions,
          updatedAt: Date.now(),
        };
      }
      return {
        ...prev,
        transcript: [...prev.transcript, ...parsed.transcript],
        moments: [...prev.moments, ...parsed.moments],
        decisions: [...prev.decisions, ...parsed.decisions],
        actions: [...prev.actions, ...parsed.actions],
        updatedAt: Date.now(),
      };
    });
  };

  const handleCreateMeeting = (title: string, subtitle: string, meetUrl: string) => {
    const newMeeting: Meeting = {
      id: makeId('meet'),
      title,
      subtitle,
      dateLabel: new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      scheduledTime: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      durationMin: 30,
      currentElapsedSec: 0,
      activeSectionNum: 1,
      status: 'live',
      meetUrl,
      hostId: 'satish',
      founderWhatsApp: DEFAULT_FOUNDER_WHATSAPP,
      hostSummary: subtitle,
      coaches: [
        {
          id: 'satish',
          name: 'Satish',
          role: 'Founder & Host',
          initials: 'SA',
          color: '#0284C7',
          status: 'on_time',
          joinedAtMin: 0,
          isHost: true,
        },
      ],
      moments: [
        {
          id: makeId('m'),
          timeSec: 0,
          type: 'topic',
          title: 'Meeting Started',
          summary: 'Open the Meet Room to log key decisions, tasks, and updates for late coaches.',
          speakerId: 'satish',
        },
      ],
      decisions: [],
      actions: [],
      transcript: [],
      chat: [],
      responses: [],
      updatedAt: Date.now(),
    };
    setMeetings((prev) => [newMeeting, ...prev]);
    setActiveMeetingId(newMeeting.id);
    setView('catchup');
  };

  const handleResetDemo = () => {
    setMeetings(INITIAL_DEMO_MEETINGS);
    setActiveMeetingId(INITIAL_DEMO_MEETINGS[0].id);
    setSharedMode(false);
    setSharedMeetingState(null);
    clearShareHash();
    setView('catchup');
  };

  const responseCount = activeMeeting?.responses?.length || 0;

  return (
    <div className={`app-shell ${view === 'meet' ? 'dark-mode-stage' : ''}`}>
      <header className="topbar">
        <div className="topbar-left" onClick={() => setView('catchup')} role="button" tabIndex={0}>
          <AquaSlashLogo size={34} />
          <div className="brand-text">
            <strong>Aqua Slash</strong>
            <span>Coaches Meet &amp; Catch-Up</span>
          </div>
        </div>

        {!sharedMode && founderUnlocked && (
          <nav className="topnav" aria-label="Main navigation">
            <button
              className={`nav-tab ${view === 'catchup' ? 'active' : ''}`}
              onClick={() => setView('catchup')}
            >
              <BookOpenCheck size={16} />
              <span>Catch-Up</span>
            </button>
            <button
              className={`nav-tab ${view === 'meet' ? 'active' : ''}`}
              onClick={() => setView('meet')}
            >
              <Video size={16} />
              <span>Meet Room</span>
            </button>
            <button
              className={`nav-tab ${view === 'responses' ? 'active' : ''}`}
              onClick={() => setView('responses')}
            >
              <MessageSquareHeart size={16} />
              <span>Coach Inputs</span>
              {responseCount > 0 && <span className="nav-badge">{responseCount}</span>}
            </button>
            <button
              className={`nav-tab ${view === 'import' ? 'active' : ''}`}
              onClick={() => setView('import')}
            >
              <FileUp size={16} />
              <span>Import Notes</span>
            </button>
            <button
              className={`nav-tab ${view === 'roster' ? 'active' : ''}`}
              onClick={() => setView('roster')}
            >
              <Users size={16} />
              <span>Roster</span>
            </button>
          </nav>
        )}

        <div className="topbar-right">
          {!sharedMode && founderUnlocked ? (
            <>
              <button
                className="btn primary small"
                onClick={() => setShareModal({ open: true })}
              >
                <Share2 size={15} />
                <span>Share Recap</span>
              </button>
              <button
                className="btn secondary small"
                onClick={handleFounderLock}
                title="Lock Founder controls & return to Coach view"
              >
                <LockOpen size={14} />
                <span>Lock</span>
              </button>
            </>
          ) : (
            !sharedMode && (
              <button
                className="btn secondary small"
                onClick={() => requestFounderView('responses')}
              >
                <Lock size={14} />
                <span>Founder Login</span>
              </button>
            )
          )}
        </div>
      </header>

      <main className="app-main">
        {view === 'catchup' && (
          <CatchUpView
            meeting={activeMeeting}
            audioRecapUrl={audioRecapUrl}
            sharedCoachId={sharedMode ? sharedPayload?.targetCoachId : undefined}
            initialMissedMin={sharedMode ? sharedPayload?.missedUntilMin : undefined}
            isSharedReadOnly={sharedMode}
            isFounder={founderUnlocked && !sharedMode}
            onUpdateMeeting={handleUpdateMeeting}
            onAddResponse={handleAddResponse}
            onOpenShare={(coachId, missedMin) =>
              founderUnlocked
                ? setShareModal({ open: true, coachId, missedMin })
                : requestFounderView('responses')
            }
            onGoToMeet={() => requestFounderView('meet')}
            onExitSharedMode={
              sharedMode
                ? () => {
                    setSharedMode(false);
                    clearShareHash();
                  }
                : undefined
            }
          />
        )}

        {view === 'meet' && !sharedMode && founderUnlocked && (
          <MeetRoomView
            meeting={activeMeeting}
            audioRecapUrl={audioRecapUrl}
            onAudioRecapChange={setAudioRecapUrl}
            onUpdateMeeting={handleUpdateMeeting}
            onOpenShare={(coachId, missedMin) =>
              setShareModal({ open: true, coachId, missedMin })
            }
            onGoToCatchUp={() => setView('catchup')}
          />
        )}

        {view === 'responses' && !sharedMode && founderUnlocked && (
          <ResponsesView
            meeting={activeMeeting}
            onAddResponse={handleAddResponse}
            onDeleteResponse={handleDeleteResponse}
          />
        )}

        {view === 'import' && !sharedMode && founderUnlocked && (
          <ImportView
            meeting={activeMeeting}
            onApplyImport={handleApplyImport}
            onGoToCatchUp={() => setView('catchup')}
          />
        )}

        {view === 'roster' && !sharedMode && founderUnlocked && (
          <RosterView
            meeting={activeMeeting}
            meetings={meetings}
            onSelectMeeting={(id) => {
              setActiveMeetingId(id);
              setView('catchup');
            }}
            onUpdateMeeting={handleUpdateMeeting}
            onCreateMeeting={handleCreateMeeting}
            onResetDemo={handleResetDemo}
            onOpenShareForCoach={(coachId, missedMin) =>
              setShareModal({ open: true, coachId, missedMin })
            }
          />
        )}
      </main>

      {shareModal.open && founderUnlocked && (
        <ShareModal
          meeting={activeMeeting}
          initialCoachId={shareModal.coachId}
          initialMissedMin={shareModal.missedMin}
          onClose={() => setShareModal({ open: false })}
        />
      )}

      {loginModal.open && (
        <FounderLoginModal
          onSuccess={handleFounderUnlock}
          onClose={() => setLoginModal({ open: false })}
        />
      )}
    </div>
  );
};
