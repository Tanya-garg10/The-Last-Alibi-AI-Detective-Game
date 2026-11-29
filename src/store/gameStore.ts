import { create } from 'zustand';
import {
  CONTRADICTIONS,
  DEDUCTIONS,
  EVIDENCE_ITEMS,
  MEMORY_FRAGMENTS,
  SUSPECTS,
  evaluateAccusation,
  type AccusationEvaluation,
  type AccusationSubmission,
  type RoomId,
  type SuspectId,
} from '../data/mysteryCanonical';
import type { InterrogationTurn } from '../data/scriptedAI';
import { soundEngine } from '../audio/soundEngine';

export type ScreenMode = 'menu' | 'intro' | 'dossier' | 'playing' | 'ending';
export type ModalMode =
  | 'none'
  | 'notebook'
  | 'suspects'
  | 'interrogation'
  | 'echo'
  | 'timeline'
  | 'memories'
  | 'accusation'
  | 'settings'
  | 'howtoplay';

export interface EchoMessage {
  id: string;
  role: 'player' | 'echo';
  text: string;
  suggestedRoomId?: RoomId | null;
  referencedEvidenceIds?: string[];
  potentialContradictions?: string[];
  source?: 'gemini' | 'scripted';
}

export interface GameSettings {
  muted: boolean;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  showTouchControls: boolean;
  crtScanlines: boolean;
}

export interface PersistedSaveData {
  version: number;
  currentRoom: RoomId;
  playerPos: { x: number; y: number };
  visitedRooms: RoomId[];
  discoveredEvidenceIds: string[];
  unlockedDeductionIds: string[];
  detectedContradictionIds: string[];
  suspectSuspicion: Record<SuspectId, number>;
  suspectMood: Record<SuspectId, 'composed' | 'guarded' | 'nervous' | 'cornered'>;
  suspectHistories: Record<SuspectId, InterrogationTurn[]>;
  unlockedMemoryIds: string[];
  reconstructedMemoryIds: string[];
  echoHistory: EchoMessage[];
  settings: GameSettings;
  savedAt: string;
}

const STORAGE_KEY = 'the_last_alibi_save_v1';

const DEFAULT_SETTINGS: GameSettings = {
  muted: false,
  masterVolume: 0.75,
  musicVolume: 0.45,
  sfxVolume: 0.8,
  showTouchControls: typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0),
  crtScanlines: true,
};

function initialSuspectSuspicion(): Record<SuspectId, number> {
  return {
    alex: SUSPECTS.alex.initialSuspicion,
    sarah: SUSPECTS.sarah.initialSuspicion,
    ryan: SUSPECTS.ryan.initialSuspicion,
    emma: SUSPECTS.emma.initialSuspicion,
  };
}

function initialSuspectMood(): Record<SuspectId, 'composed' | 'guarded' | 'nervous' | 'cornered'> {
  return {
    alex: 'guarded',
    sarah: 'composed',
    ryan: 'composed',
    emma: 'nervous',
  };
}

function initialSuspectHistories(): Record<SuspectId, InterrogationTurn[]> {
  return {
    alex: [{ role: 'suspect', text: SUSPECTS.alex.openingStatement }],
    sarah: [{ role: 'suspect', text: SUSPECTS.sarah.openingStatement }],
    ryan: [{ role: 'suspect', text: SUSPECTS.ryan.openingStatement }],
    emma: [{ role: 'suspect', text: SUSPECTS.emma.openingStatement }],
  };
}

function loadSavedData(): PersistedSaveData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSaveData;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistState(data: PersistedSaveData) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

export interface GameState {
  screen: ScreenMode;
  activeModal: ModalMode;
  activeSuspectId: SuspectId;
  hasSavedGame: boolean;

  currentRoom: RoomId;
  playerPos: { x: number; y: number };
  visitedRooms: RoomId[];

  discoveredEvidenceIds: string[];
  latestDiscoveryToast: string | null;
  unlockedDeductionIds: string[];
  detectedContradictionIds: string[];
  activeContradictionAlert: string | null;

  suspectSuspicion: Record<SuspectId, number>;
  suspectMood: Record<SuspectId, 'composed' | 'guarded' | 'nervous' | 'cornered'>;
  suspectHistories: Record<SuspectId, InterrogationTurn[]>;

  unlockedMemoryIds: string[];
  reconstructedMemoryIds: string[];
  latestMemoryToast: string | null;

  echoHistory: EchoMessage[];
  endingResult: AccusationEvaluation | null;
  settings: GameSettings;

  // Actions
  setScreen: (screen: ScreenMode) => void;
  setActiveModal: (modal: ModalMode) => void;
  openInterrogation: (suspectId: SuspectId) => void;
  startNewInvestigation: () => void;
  continueInvestigation: () => void;
  resetAllProgress: () => void;

  moveToRoom: (roomId: RoomId, spawnPos?: { x: number; y: number }) => void;
  setPlayerPos: (pos: { x: number; y: number }) => void;
  collectEvidence: (evidenceId: string) => boolean;
  clearDiscoveryToast: () => void;
  clearMemoryToast: () => void;
  clearContradictionAlert: () => void;

  attemptDeduction: (evA: string, evB: string) => { success: boolean; title?: string; message: string };
  addInterrogationExchange: (
    suspectId: SuspectId,
    playerText: string,
    suspectReply: string,
    mood: 'composed' | 'guarded' | 'nervous' | 'cornered',
    suspicionDelta: number,
    presentedEvidenceId?: string,
    triggeredContradictionId?: string | null,
  ) => void;
  triggerContradictionById: (contradictionId: string) => void;
  reconstructMemory: (memoryId: string) => boolean;
  addEchoMessages: (playerMsg: EchoMessage, echoMsg: EchoMessage) => void;
  submitAccusation: (submission: AccusationSubmission) => void;
  updateSettings: (patch: Partial<GameSettings>) => void;
  getProgressPercent: () => number;
  getCurrentObjective: () => string;
}

const savedOnBoot = loadSavedData();
if (savedOnBoot?.settings) {
  soundEngine.updateSettings(savedOnBoot.settings);
}

export const useGameStore = create<GameState>((set, get) => {
  const saveSnapshot = () => {
    const s = get();
    persistState({
      version: 1,
      currentRoom: s.currentRoom,
      playerPos: s.playerPos,
      visitedRooms: s.visitedRooms,
      discoveredEvidenceIds: s.discoveredEvidenceIds,
      unlockedDeductionIds: s.unlockedDeductionIds,
      detectedContradictionIds: s.detectedContradictionIds,
      suspectSuspicion: s.suspectSuspicion,
      suspectMood: s.suspectMood,
      suspectHistories: s.suspectHistories,
      unlockedMemoryIds: s.unlockedMemoryIds,
      reconstructedMemoryIds: s.reconstructedMemoryIds,
      echoHistory: s.echoHistory,
      settings: s.settings,
      savedAt: new Date().toISOString(),
    });
    if (!s.hasSavedGame) {
      set({ hasSavedGame: true });
    }
  };

  return {
    screen: 'menu',
    activeModal: 'none',
    activeSuspectId: 'alex',
    hasSavedGame: Boolean(savedOnBoot && savedOnBoot.discoveredEvidenceIds.length >= 0),

    currentRoom: savedOnBoot?.currentRoom ?? 'science_lab',
    playerPos: savedOnBoot?.playerPos ?? { x: 400, y: 310 },
    visitedRooms: savedOnBoot?.visitedRooms ?? ['science_lab'],

    discoveredEvidenceIds: savedOnBoot?.discoveredEvidenceIds ?? [],
    latestDiscoveryToast: null,
    unlockedDeductionIds: savedOnBoot?.unlockedDeductionIds ?? [],
    detectedContradictionIds: savedOnBoot?.detectedContradictionIds ?? [],
    activeContradictionAlert: null,

    suspectSuspicion: savedOnBoot?.suspectSuspicion ?? initialSuspectSuspicion(),
    suspectMood: savedOnBoot?.suspectMood ?? initialSuspectMood(),
    suspectHistories: savedOnBoot?.suspectHistories ?? initialSuspectHistories(),

    unlockedMemoryIds: savedOnBoot?.unlockedMemoryIds ?? [],
    reconstructedMemoryIds: savedOnBoot?.reconstructedMemoryIds ?? [],
    latestMemoryToast: null,

    echoHistory: savedOnBoot?.echoHistory ?? [
      {
        id: 'echo_init',
        role: 'echo',
        text: 'ECHO active. Search the Science Laboratory first—inspect the empty NEXUS containment case, broken door lock, badge terminal, and calibration bench.',
        suggestedRoomId: 'science_lab',
      },
    ],
    endingResult: null,
    settings: savedOnBoot?.settings ?? DEFAULT_SETTINGS,

    setScreen: (screen) => set({ screen }),
    setActiveModal: (activeModal) => set({ activeModal }),

    openInterrogation: (suspectId) => {
      soundEngine.play('sfx_terminal');
      set({ activeSuspectId: suspectId, activeModal: 'interrogation' });
    },

    startNewInvestigation: () => {
      soundEngine.startAmbience();
      const freshSettings = get().settings;
      set({
        screen: 'intro',
        activeModal: 'none',
        activeSuspectId: 'alex',
        currentRoom: 'science_lab',
        playerPos: { x: 400, y: 310 },
        visitedRooms: ['science_lab'],
        discoveredEvidenceIds: [],
        latestDiscoveryToast: null,
        unlockedDeductionIds: [],
        detectedContradictionIds: [],
        activeContradictionAlert: null,
        suspectSuspicion: initialSuspectSuspicion(),
        suspectMood: initialSuspectMood(),
        suspectHistories: initialSuspectHistories(),
        unlockedMemoryIds: [],
        reconstructedMemoryIds: [],
        latestMemoryToast: null,
        echoHistory: [
          {
            id: 'echo_init',
            role: 'echo',
            text: 'ECHO active. Search the Science Laboratory first—inspect the empty NEXUS containment case, broken door lock, badge terminal, and calibration bench.',
            suggestedRoomId: 'science_lab',
          },
        ],
        endingResult: null,
        settings: freshSettings,
      });
      saveSnapshot();
    },

    continueInvestigation: () => {
      soundEngine.startAmbience();
      set({ screen: 'playing', activeModal: 'none' });
    },

    resetAllProgress: () => {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      set({
        hasSavedGame: false,
        screen: 'menu',
        activeModal: 'none',
        currentRoom: 'science_lab',
        playerPos: { x: 400, y: 310 },
        visitedRooms: ['science_lab'],
        discoveredEvidenceIds: [],
        unlockedDeductionIds: [],
        detectedContradictionIds: [],
        suspectSuspicion: initialSuspectSuspicion(),
        suspectMood: initialSuspectMood(),
        suspectHistories: initialSuspectHistories(),
        unlockedMemoryIds: [],
        reconstructedMemoryIds: [],
        echoHistory: [
          {
            id: 'echo_init',
            role: 'echo',
            text: 'ECHO active. Search the Science Laboratory first—inspect the empty NEXUS containment case, broken door lock, badge terminal, and calibration bench.',
            suggestedRoomId: 'science_lab',
          },
        ],
        endingResult: null,
      });
    },

    moveToRoom: (roomId, spawnPos) => {
      const state = get();
      soundEngine.play('sfx_door');
      const visited = state.visitedRooms.includes(roomId)
        ? state.visitedRooms
        : [...state.visitedRooms, roomId];
      set({
        currentRoom: roomId,
        visitedRooms: visited,
        playerPos: spawnPos ?? { x: 400, y: 310 },
      });
      saveSnapshot();
    },

    setPlayerPos: (pos) => {
      set({ playerPos: pos });
    },

    collectEvidence: (evidenceId) => {
      const state = get();
      if (state.discoveredEvidenceIds.includes(evidenceId)) return false;

      soundEngine.play('sfx_clue');
      const updatedEvidence = [...state.discoveredEvidenceIds, evidenceId];

      // Check if this unlocks a Memory Fragment
      const unlockedMemories = [...state.unlockedMemoryIds];
      let memoryToast: string | null = null;
      for (const mem of MEMORY_FRAGMENTS) {
        if (mem.triggerEvidenceId === evidenceId && !unlockedMemories.includes(mem.id)) {
          unlockedMemories.push(mem.id);
          memoryToast = mem.title;
        }
      }

      set({
        discoveredEvidenceIds: updatedEvidence,
        latestDiscoveryToast: evidenceId,
        unlockedMemoryIds: unlockedMemories,
        latestMemoryToast: memoryToast ?? state.latestMemoryToast,
      });
      saveSnapshot();
      return true;
    },

    clearDiscoveryToast: () => set({ latestDiscoveryToast: null }),
    clearMemoryToast: () => set({ latestMemoryToast: null }),
    clearContradictionAlert: () => set({ activeContradictionAlert: null }),

    attemptDeduction: (evA, evB) => {
      const state = get();
      if (evA === evB) {
        return { success: false, message: 'Select two different clues to analyze a link.' };
      }
      const match = DEDUCTIONS.find(
        (d) =>
          (d.requiredEvidenceIds[0] === evA && d.requiredEvidenceIds[1] === evB) ||
          (d.requiredEvidenceIds[0] === evB && d.requiredEvidenceIds[1] === evA),
      );
      if (!match) {
        soundEngine.play('sfx_terminal');
        return {
          success: false,
          message: 'No decisive forensic link between those two items. Compare timestamps or locations.',
        };
      }
      if (state.unlockedDeductionIds.includes(match.id)) {
        return {
          success: true,
          title: match.title,
          message: `Already logged: ${match.summary}`,
        };
      }
      soundEngine.play('sfx_clue');
      set({
        unlockedDeductionIds: [...state.unlockedDeductionIds, match.id],
      });
      saveSnapshot();
      return {
        success: true,
        title: match.title,
        message: match.summary,
      };
    },

    addInterrogationExchange: (
      suspectId,
      playerText,
      suspectReply,
      mood,
      suspicionDelta,
      presentedEvidenceId,
      triggeredContradictionId,
    ) => {
      const state = get();
      const prevHist = state.suspectHistories[suspectId] ?? [];
      const nextHist: InterrogationTurn[] = [
        ...prevHist,
        { role: 'player', text: playerText, presentedEvidenceId },
        { role: 'suspect', text: suspectReply },
      ];

      const prevSusp = state.suspectSuspicion[suspectId] ?? 40;
      const nextSusp = Math.max(0, Math.min(100, prevSusp + suspicionDelta));

      let nextContradictions = state.detectedContradictionIds;
      let alertId: string | null = null;
      if (triggeredContradictionId && !state.detectedContradictionIds.includes(triggeredContradictionId)) {
        nextContradictions = [...state.detectedContradictionIds, triggeredContradictionId];
        alertId = triggeredContradictionId;
        soundEngine.play('sfx_contradiction');
      } else {
        soundEngine.play('sfx_terminal');
      }

      set({
        suspectHistories: {
          ...state.suspectHistories,
          [suspectId]: nextHist,
        },
        suspectMood: {
          ...state.suspectMood,
          [suspectId]: mood,
        },
        suspectSuspicion: {
          ...state.suspectSuspicion,
          [suspectId]: nextSusp,
        },
        detectedContradictionIds: nextContradictions,
        activeContradictionAlert: alertId ?? state.activeContradictionAlert,
      });
      saveSnapshot();
    },

    triggerContradictionById: (contradictionId) => {
      const state = get();
      const c = CONTRADICTIONS.find((item) => item.id === contradictionId);
      if (!c) return;
      const discoveredSet = new Set(state.discoveredEvidenceIds);
      if (!c.requiredEvidenceIds.every((id) => discoveredSet.has(id))) return;

      if (!state.detectedContradictionIds.includes(contradictionId)) {
        soundEngine.play('sfx_contradiction');
        const prevSusp = state.suspectSuspicion[c.suspectId] ?? 40;
        set({
          detectedContradictionIds: [...state.detectedContradictionIds, contradictionId],
          activeContradictionAlert: contradictionId,
          suspectSuspicion: {
            ...state.suspectSuspicion,
            [c.suspectId]: Math.max(0, Math.min(100, prevSusp + c.suspicionBoost)),
          },
        });
        saveSnapshot();
      } else {
        set({ activeContradictionAlert: contradictionId });
      }
    },

    reconstructMemory: (memoryId) => {
      const state = get();
      const mem = MEMORY_FRAGMENTS.find((m) => m.id === memoryId);
      if (!mem) return false;
      if (!state.discoveredEvidenceIds.includes(mem.reconstructEvidenceId)) return false;
      if (state.reconstructedMemoryIds.includes(memoryId)) return true;

      soundEngine.play('sfx_clue');
      set({
        reconstructedMemoryIds: [...state.reconstructedMemoryIds, memoryId],
      });
      saveSnapshot();
      return true;
    },

    addEchoMessages: (playerMsg, echoMsg) => {
      const state = get();
      soundEngine.play('sfx_terminal');
      set({
        echoHistory: [...state.echoHistory, playerMsg, echoMsg],
      });
      saveSnapshot();
    },

    submitAccusation: (submission) => {
      const state = get();
      const result = evaluateAccusation(
        submission,
        state.discoveredEvidenceIds,
        state.detectedContradictionIds,
        state.unlockedDeductionIds,
        state.reconstructedMemoryIds,
      );
      if (result.ending === 'FALSE_ACCUSATION') {
        soundEngine.play('sfx_ending_false');
      } else {
        soundEngine.play('sfx_ending_true');
      }
      set({
        endingResult: result,
        activeModal: 'none',
        screen: 'ending',
      });
    },

    updateSettings: (patch) => {
      const nextSettings = { ...get().settings, ...patch };
      soundEngine.updateSettings(nextSettings);
      set({ settings: nextSettings });
      saveSnapshot();
    },

    getProgressPercent: () => {
      const s = get();
      const clueWeight = (s.discoveredEvidenceIds.length / EVIDENCE_ITEMS.length) * 50;
      const roomWeight = (s.visitedRooms.length / 6) * 15;
      const contradictionWeight = (s.detectedContradictionIds.length / CONTRADICTIONS.length) * 20;
      const deductionWeight = (s.unlockedDeductionIds.length / DEDUCTIONS.length) * 15;
      return Math.min(100, Math.round(clueWeight + roomWeight + contradictionWeight + deductionWeight));
    },

    getCurrentObjective: () => {
      const s = get();
      if (s.discoveredEvidenceIds.length < 3) {
        return 'Search the Science Laboratory for initial forensic clues.';
      }
      if (s.visitedRooms.length < 6) {
        return `Explore all 6 school locations (${s.visitedRooms.length}/6 visited) and question the suspects.`;
      }
      if (s.detectedContradictionIds.length < 1) {
        return 'Present conflicting evidence during interrogation to expose a contradiction.';
      }
      if (s.discoveredEvidenceIds.length < EVIDENCE_ITEMS.length) {
        return `Gather remaining clues (${s.discoveredEvidenceIds.length}/${EVIDENCE_ITEMS.length}) or file your Final Accusation.`;
      }
      if (s.detectedContradictionIds.length < CONTRADICTIONS.length) {
        return `Expose all 4 suspect contradictions (${s.detectedContradictionIds.length}/4) to unlock The Hidden Truth.`;
      }
      return 'All evidence & contradictions secured. File your Final Accusation!';
    },
  };
});
