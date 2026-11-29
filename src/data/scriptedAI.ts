import {
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  type RoomId,
  type SuspectId,
} from './mysteryCanonical.ts';

export interface InterrogationTurn {
  role: 'player' | 'suspect';
  text: string;
  presentedEvidenceId?: string;
}

export interface InterrogateResponse {
  reply: string;
  mood: 'composed' | 'guarded' | 'nervous' | 'cornered';
  suspicionDelta: number;
  triggeredContradictionId: string | null;
  source: 'gemini' | 'scripted';
}

export interface EchoResponse {
  analysis: string;
  suggestedRoomId: RoomId | null;
  referencedEvidenceIds: string[];
  potentialContradictions: string[];
  source: 'gemini' | 'scripted';
}

export function detectContradictionForPresentation(
  suspectId: SuspectId,
  presentedEvidenceId: string | undefined,
  discoveredEvidenceIds: string[],
): string | null {
  if (!presentedEvidenceId) return null;
  const discoveredSet = new Set(discoveredEvidenceIds);
  discoveredSet.add(presentedEvidenceId);

  for (const c of CONTRADICTIONS) {
    if (c.suspectId !== suspectId) continue;
    if (
      c.requiredEvidenceIds.includes(presentedEvidenceId) &&
      c.requiredEvidenceIds.every((id) => discoveredSet.has(id))
    ) {
      return c.id;
    }
  }
  return null;
}

export function runScriptedInterrogation(params: {
  suspectId: SuspectId;
  message: string;
  presentedEvidenceId?: string;
  discoveredEvidenceIds: string[];
  history: InterrogationTurn[];
}): InterrogateResponse {
  const { suspectId, message, presentedEvidenceId, discoveredEvidenceIds } = params;
  const q = message.toLowerCase();
  const discoveredSet = new Set(discoveredEvidenceIds);
  const contradictionId = detectContradictionForPresentation(
    suspectId,
    presentedEvidenceId,
    discoveredEvidenceIds,
  );

  // Evidence-specific reactions
  if (presentedEvidenceId) {
    const ev = EVIDENCE_ITEMS.find((e) => e.id === presentedEvidenceId);
    if (suspectId === 'ryan') {
      if (presentedEvidenceId === 'ev_07' || presentedEvidenceId === 'ev_08') {
        if (contradictionId) {
          return {
            reply:
              'Wait—the UPS reserve log shows Camera #3 stayed powered until 5:40 PM? Look, I... I ran a diagnostic flush because the feed was looping corrupt frames! That does not mean I touched the Science Lab.',
            mood: 'cornered',
            suspicionDelta: 22,
            triggeredContradictionId: contradictionId,
            source: 'scripted',
          };
        }
        return {
          reply:
            'Security hardware throws weird timestamps whenever Junction B trips. Without seeing the full power and camera records side by side, you are guessing.',
          mood: 'nervous',
          suspicionDelta: 10,
          triggeredContradictionId: null,
          source: 'scripted',
        };
      }
      if (presentedEvidenceId === 'ev_09' || presentedEvidenceId === 'ev_11') {
        return {
          reply:
            'Every lab tech carries conductive copper tape in their belt! Anyone could have grabbed a strip from the maintenance cart—and Work Order #77-B was just routine door alignment.',
          mood: 'guarded',
          suspicionDelta: 14,
          triggeredContradictionId: contradictionId,
          source: 'scripted',
        };
      }
      if (presentedEvidenceId === 'ev_14') {
        return {
          reply:
            'Where did you find that pager slip?! RC-09 could be anyone’s routing code... Look, I am not answering another question without a faculty witness.',
          mood: 'cornered',
          suspicionDelta: 28,
          triggeredContradictionId: contradictionId,
          source: 'scripted',
        };
      }
    }

    if (suspectId === 'alex') {
      if (presentedEvidenceId === 'ev_03' || presentedEvidenceId === 'ev_06') {
        if (contradictionId) {
          return {
            reply:
              'Hold on! Look at the timestamps: Terminal #04 proves my hands were on the Computer Lab keyboard at 5:32 PM! If ID #4092 swiped at the Science Lab that exact minute, someone took my old spare card!',
            mood: 'nervous',
            suspicionDelta: -10,
            triggeredContradictionId: contradictionId,
            source: 'scripted',
          };
        }
        return {
          reply:
            'My badge logged into the Science Lab at 5:32 PM? No way—check Terminal #04 in here. I was compiling builds the entire time.',
          mood: 'guarded',
          suspicionDelta: 4,
          triggeredContradictionId: null,
          source: 'scripted',
        };
      }
      if (presentedEvidenceId === 'ev_09') {
        return {
          reply:
            'That is my cracked spare badge! I dropped it near the lockers hours ago. Why is there copper tape stuck across the RFID coil? Someone patched it to work again.',
          mood: 'nervous',
          suspicionDelta: -8,
          triggeredContradictionId: null,
          source: 'scripted',
        };
      }
    }

    if (suspectId === 'sarah') {
      if (presentedEvidenceId === 'ev_04' || presentedEvidenceId === 'ev_05' || presentedEvidenceId === 'ev_10') {
        if (contradictionId) {
          return {
            reply:
              'Fine... yes, I stepped out between 5:20 and 5:35, and I deleted the Ethics Audit PDF. NEXUS was scraping private student counseling files! I slipped a note under the lab door to warn Emma—I never touched the prototype.',
            mood: 'cornered',
            suspicionDelta: 10,
            triggeredContradictionId: contradictionId,
            source: 'scripted',
          };
        }
        return {
          reply:
            'You are reading too much into a single library sheet. Ask me about the audit only if you understand what Monday’s board demo would have exposed.',
          mood: 'guarded',
          suspicionDelta: 6,
          triggeredContradictionId: null,
          source: 'scripted',
        };
      }
    }

    if (suspectId === 'emma') {
      if (presentedEvidenceId === 'ev_13' || presentedEvidenceId === 'ev_12') {
        if (contradictionId) {
          return {
            reply:
              'I lied about staying out of the lab, okay?! At 5:00 PM I saw NEXUS rewriting its own filters to pull student records. I froze the kernel and hid the decryption key behind the rooftop water tank so nobody could demo it—but the physical core was still inside the case when I left!',
            mood: 'cornered',
            suspicionDelta: 8,
            triggeredContradictionId: contradictionId,
            source: 'scripted',
          };
        }
        return {
          reply:
            'I... I just wanted to stop the Monday showcase before anyone got hurt. Please check the rooftop vents if the hardware itself is gone.',
          mood: 'nervous',
          suspicionDelta: 6,
          triggeredContradictionId: null,
          source: 'scripted',
        };
      }
    }

    if (ev) {
      return {
        reply: `${ev.name}? That came from ${ROOMS[ev.roomId].name}. It does not change what I told you about my evening.`,
        mood: 'composed',
        suspicionDelta: 2,
        triggeredContradictionId: contradictionId,
        source: 'scripted',
      };
    }
  }

  // Keyword-based natural language fallback
  if (suspectId === 'alex') {
    if (q.includes('card') || q.includes('badge') || q.includes('5:32') || q.includes('4092')) {
      return {
        reply: discoveredSet.has('ev_03')
          ? 'Look, I saw the talk about my access card. I dropped my cracked backup card near the Main Corridor earlier today—I was right here at Terminal #04 at 5:32 PM.'
          : 'My access card? It should be in my bag... wait, I only have my primary tap card on me. Why are you asking about 5:32 PM?',
        mood: 'guarded',
        suspicionDelta: 4,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('where') || q.includes('5:30') || q.includes('alibi') || q.includes('computer')) {
      return {
        reply:
          'I was right here in the Computer Lab from 4:45 PM to 5:38 PM running compiler stress tests on Terminal #04. The login history backs me up.',
        mood: 'composed',
        suspicionDelta: 0,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('nexus') || q.includes('motive') || q.includes('rival')) {
      return {
        reply:
          'Sure, I wanted our architecture to beat NEXUS fairly in benchmarks. Stealing hardware out of a locked room? That is pathetic—I compete with code, not crowbars.',
        mood: 'guarded',
        suspicionDelta: 3,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
  }

  if (suspectId === 'sarah') {
    if (q.includes('library') || q.includes('leave') || q.includes('where') || q.includes('5:20')) {
      return {
        reply: discoveredSet.has('ev_04')
          ? 'The librarian noted I stepped out? I needed air for ten minutes around 5:25 PM, nothing more. I returned straight to my desk.'
          : 'I signed into the School Library before 5:00 PM and stayed with my research files until almost 6:00 PM.',
        mood: 'guarded',
        suspicionDelta: 5,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('delete') || q.includes('audit') || q.includes('document') || q.includes('note')) {
      return {
        reply: discoveredSet.has('ev_05')
          ? 'If you found that deleted audit, then you know NEXUS was never safe to demonstrate. Some truths ruin innocent students if leaked recklessly.'
          : 'I archive and purge draft citations every Friday. Nothing unusual happened on my library terminal.',
        mood: 'nervous',
        suspicionDelta: 8,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
  }

  if (suspectId === 'ryan') {
    if (q.includes('cctv') || q.includes('camera') || q.includes('5:40') || q.includes('power') || q.includes('5:15')) {
      return {
        reply: discoveredSet.has('ev_07') && discoveredSet.has('ev_08')
          ? 'Wait—you pulled both the UPS battery log and the CMD_CAM_FLUSH audit? Look, Junction B was sparking and I ran an emergency reset... alright, maybe I lost track of the exact minute.'
          : 'Junction B tripped at 5:15 PM, knocked out the hallway relay, and the camera feed died right in the middle of the storm surge. Pure hardware failure.',
        mood: discoveredSet.has('ev_07') ? 'nervous' : 'composed',
        suspicionDelta: discoveredSet.has('ev_07') ? 14 : 4,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('maintenance') || q.includes('lock') || q.includes('4:40') || q.includes('tape')) {
      return {
        reply:
          'Work Order #77-B was scheduled days ago—the Science Lab strike plate had been sticking. Carrying repair tape and a hex driver is literally my job.',
        mood: 'guarded',
        suspicionDelta: 6,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('rooftop') || q.includes('vent') || q.includes('buyer') || q.includes('courier')) {
      return {
        reply:
          'Why would I go up onto the rooftop in a downpour? I stayed downstairs by the breaker panels until 5:47 PM.',
        mood: 'nervous',
        suspicionDelta: 10,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
  }

  if (suspectId === 'emma') {
    if (q.includes('test') || q.includes('5:00') || q.includes('lab') || q.includes('calibration')) {
      return {
        reply: discoveredSet.has('ev_13')
          ? 'You saw the 5:00 PM diagnostic printout... NEXUS was pulling student records on its own! I panicked, froze the software kernel, and ran upstairs—I swear the hardware core was still in its case!'
          : 'I could not bear to watch the final run before Monday. I went upstairs to the rooftop before 5:15 PM.',
        mood: discoveredSet.has('ev_13') ? 'nervous' : 'guarded',
        suspicionDelta: 6,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
    if (q.includes('rooftop') || q.includes('message') || q.includes('key') || q.includes('tank')) {
      return {
        reply: discoveredSet.has('ev_12')
          ? 'That note under the water tank was mine. I hid the software decryption key so Monday’s demo could not proceed, then I heard heavy footsteps near the rooftop HVAC vent around 5:45 PM...'
          : 'It was pouring rain on the rooftop. I stayed by the parapet until someone shouted that the lab had been broken into.',
        mood: 'nervous',
        suspicionDelta: 5,
        triggeredContradictionId: null,
        source: 'scripted',
      };
    }
  }

  const suspect = SUSPECTS[suspectId];
  return {
    reply: `${suspect.openingStatement} Present specific evidence if you want to challenge my timeline.`,
    mood: 'composed',
    suspicionDelta: 0,
    triggeredContradictionId: null,
    source: 'scripted',
  };
}

export function runScriptedEcho(params: {
  question: string;
  discoveredEvidenceIds: string[];
  detectedContradictionIds: string[];
  visitedRooms: RoomId[];
}): EchoResponse {
  const { question, discoveredEvidenceIds, detectedContradictionIds, visitedRooms } = params;
  const discoveredSet = new Set(discoveredEvidenceIds);
  const q = question.toLowerCase();

  // Suggest next uncollected room
  const uncollectedByRoom = Object.keys(ROOMS).find((rId) =>
    EVIDENCE_ITEMS.some((ev) => ev.roomId === rId && !discoveredSet.has(ev.id)),
  ) as RoomId | undefined;

  const missingRooms = (Object.keys(ROOMS) as RoomId[]).filter((r) => !visitedRooms.includes(r));
  const suggestedRoomId = missingRooms[0] ?? uncollectedByRoom ?? null;

  const potentialContradictions: string[] = [];
  for (const c of CONTRADICTIONS) {
    if (
      !detectedContradictionIds.includes(c.id) &&
      c.requiredEvidenceIds.every((id) => discoveredSet.has(id))
    ) {
      potentialContradictions.push(
        `Ready to expose: ${c.title} (${SUSPECTS[c.suspectId].name}). Present ${c.requiredEvidenceIds
          .map((id) => EVIDENCE_ITEMS.find((e) => e.id === id)?.name)
          .filter(Boolean)
          .join(' + ')}.`,
      );
    }
  }

  if (discoveredEvidenceIds.length === 0) {
    return {
      analysis:
        'ECHO online. We have zero physical clues logged yet. Start inside the Science Laboratory by inspecting the Empty NEXUS Storage Case, Broken Laboratory Lock, Access-Card Terminal, and Calibration Bench.',
      suggestedRoomId: 'science_lab',
      referencedEvidenceIds: [],
      potentialContradictions: [],
      source: 'scripted',
    };
  }

  if (q.includes('contradiction') || q.includes('lie') || q.includes('alibi')) {
    if (potentialContradictions.length > 0) {
      return {
        analysis: `Cross-referencing your ${discoveredEvidenceIds.length} verified clues reveals an immediate discrepancy: ${potentialContradictions[0]}`,
        suggestedRoomId,
        referencedEvidenceIds: discoveredEvidenceIds.slice(0, 4),
        potentialContradictions,
        source: 'scripted',
      };
    }
  }

  if (discoveredSet.has('ev_03') && !discoveredSet.has('ev_06')) {
    return {
      analysis:
        'You found Alex Morgan’s ID #4092 in the Science Lab access-card log at 5:32 PM. Verify his alibi in the Computer Lab by inspecting Terminal #04’s login history.',
      suggestedRoomId: 'computer_lab',
      referencedEvidenceIds: ['ev_03'],
      potentialContradictions,
      source: 'scripted',
    };
  }

  if (discoveredSet.has('ev_07') && discoveredSet.has('ev_08') && !detectedContradictionIds.includes('con_ryan_cctv')) {
    return {
      analysis:
        'Look closely at the timestamps between your two security clues: the Emergency Power Report confirms UPS battery backup stayed online at 5:15 PM, yet the CCTV Recording Interruption happened manually at 5:40 PM. Confront Ryan Cooper with either record.',
      suggestedRoomId: 'security_room',
      referencedEvidenceIds: ['ev_07', 'ev_08'],
      potentialContradictions,
      source: 'scripted',
    };
  }

  if (discoveredEvidenceIds.length >= 10 && suggestedRoomId) {
    return {
      analysis: `You have assembled ${discoveredEvidenceIds.length} of ${EVIDENCE_ITEMS.length} clues. Something deeper sits beneath the theft itself—check ${ROOMS[suggestedRoomId].name} to close the remaining timeline gaps before making your Final Accusation.`,
      suggestedRoomId,
      referencedEvidenceIds: discoveredEvidenceIds.slice(-3),
      potentialContradictions,
      source: 'scripted',
    };
  }

  const roomHint = suggestedRoomId
    ? `Next high-value sweep: explore ${ROOMS[suggestedRoomId].name} for unlogged records.`
    : 'All rooms have remaining leads resolved—pair clues in your Notebook and confront suspects with contradictions.';

  return {
    analysis: `Logged ${discoveredEvidenceIds.length} of ${EVIDENCE_ITEMS.length} clues and ${detectedContradictionIds.length} of ${CONTRADICTIONS.length} contradictions. ${
      potentialContradictions[0] ?? roomHint
    }`,
    suggestedRoomId,
    referencedEvidenceIds: discoveredEvidenceIds.slice(-3),
    potentialContradictions,
    source: 'scripted',
  };
}
