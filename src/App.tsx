import { MainMenu } from './components/MainMenu';
import { StoryIntro } from './components/StoryIntro';
import { SuspectDossierIntro } from './components/SuspectDossierIntro';
import { GameHUD } from './components/GameHUD';
import { PhaserWorld } from './game/PhaserWorld';
import { EvidenceNotebookModal } from './components/EvidenceNotebookModal';
import { SuspectsModal } from './components/SuspectsModal';
import { InterrogationModal } from './components/InterrogationModal';
import { EchoModal } from './components/EchoModal';
import { TimelineModal } from './components/TimelineModal';
import { MemoryFragmentsModal } from './components/MemoryFragmentsModal';
import { AccusationModal } from './components/AccusationModal';
import { EndingScreen } from './components/EndingScreen';
import { SettingsModal } from './components/SettingsModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { useGameStore } from './store/gameStore';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const activeModal = useGameStore((s) => s.activeModal);
  const crtScanlines = useGameStore((s) => s.settings.crtScanlines);

  return (
    <div className="relative w-full h-screen bg-[#09080b] text-[#f5ead6] overflow-hidden flex flex-col">
      {screen === 'menu' && <MainMenu />}
      {screen === 'intro' && <StoryIntro />}
      {screen === 'dossier' && <SuspectDossierIntro />}
      {screen === 'ending' && <EndingScreen />}

      {screen === 'playing' && (
        <div className="relative flex-1 flex flex-col min-h-0">
          <GameHUD />
          <main className="relative flex-1 min-h-0">
            <PhaserWorld />
          </main>
        </div>
      )}

      {/* Global & In-Game Modals */}
      {activeModal === 'notebook' && <EvidenceNotebookModal />}
      {activeModal === 'suspects' && <SuspectsModal />}
      {activeModal === 'interrogation' && <InterrogationModal />}
      {activeModal === 'echo' && <EchoModal />}
      {activeModal === 'timeline' && <TimelineModal />}
      {activeModal === 'memories' && <MemoryFragmentsModal />}
      {activeModal === 'accusation' && <AccusationModal />}
      {activeModal === 'settings' && <SettingsModal />}
      {activeModal === 'howtoplay' && <HowToPlayModal />}

      {/* Subtle Retro CRT Scanline Overlay */}
      {crtScanlines && <div className="fixed inset-0 crt-scanlines z-50" aria-hidden="true" />}
    </div>
  );
}
