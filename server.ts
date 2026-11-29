import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import {
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  TIMELINE_EVENTS,
  type RoomId,
  type SuspectId,
} from './src/data/mysteryCanonical.ts';
import {
  detectContradictionForPresentation,
  runScriptedEcho,
  runScriptedInterrogation,
  type InterrogationTurn,
} from './src/data/scriptedAI.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isValidSuspectId(id: unknown): id is SuspectId {
  return typeof id === 'string' && id in SUSPECTS;
}

function sanitizeEvidenceIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const validIds = new Set(EVIDENCE_ITEMS.map((e) => e.id));
  return ids.filter((id): id is string => typeof id === 'string' && validIds.has(id));
}

function sanitizeRooms(rooms: unknown): RoomId[] {
  if (!Array.isArray(rooms)) return [];
  return rooms.filter((r): r is RoomId => typeof r === 'string' && r in ROOMS);
}

app.post('/api/interrogate', async (req, res) => {
  try {
    const body = req.body ?? {};
    const suspectId = body.suspectId;
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 600) : '';
    const presentedEvidenceId =
      typeof body.presentedEvidenceId === 'string' ? body.presentedEvidenceId : undefined;
    const discoveredEvidenceIds = sanitizeEvidenceIds(body.discoveredEvidenceIds);
    const history: InterrogationTurn[] = Array.isArray(body.history)
      ? body.history
          .slice(-10)
          .filter(
            (h: unknown): h is InterrogationTurn =>
              typeof h === 'object' &&
              h !== null &&
              ((h as InterrogationTurn).role === 'player' ||
                (h as InterrogationTurn).role === 'suspect') &&
              typeof (h as InterrogationTurn).text === 'string',
          )
      : [];

    if (!isValidSuspectId(suspectId)) {
      res.status(400).json({ error: 'Invalid suspectId' });
      return;
    }

    if (!message && !presentedEvidenceId) {
      res.status(400).json({ error: 'Question or evidence is required' });
      return;
    }

    const validPresentedId =
      presentedEvidenceId && EVIDENCE_ITEMS.some((e) => e.id === presentedEvidenceId)
        ? presentedEvidenceId
        : undefined;

    const deterministicContradictionId = detectContradictionForPresentation(
      suspectId,
      validPresentedId,
      discoveredEvidenceIds,
    );

    const ai = getGeminiClient();
    if (!ai) {
      const fallback = runScriptedInterrogation({
        suspectId,
        message: message || 'Examine this evidence.',
        presentedEvidenceId: validPresentedId,
        discoveredEvidenceIds,
        history,
      });
      res.json(fallback);
      return;
    }

    const suspect = SUSPECTS[suspectId];
    const discoveredEvidenceObjects = EVIDENCE_ITEMS.filter(
      (e) => discoveredEvidenceIds.includes(e.id) || e.id === validPresentedId,
    );
    const presentedEvidenceObj = validPresentedId
      ? EVIDENCE_ITEMS.find((e) => e.id === validPresentedId)
      : null;

    const systemInstruction = `You are roleplaying as ${suspect.name} (${suspect.role}) in a noir 2D detective game called THE LAST ALIBI.
Canonical rules (NEVER break or alter these facts):
- The stolen AI prototype NEXUS disappeared from the Science Laboratory between 5:00 PM and 5:47 PM on Friday.
- The TRUE culprit who stole the physical NEXUS hardware is ALWAYS Ryan Cooper (Lab Technician), who used Alex Morgan's broken spare badge #4092 at 5:32 PM, snapped the lab lock inward, manually killed Camera #3 at 5:40 PM via CMD_CAM_FLUSH, and hid NEXUS in the rooftop HVAC vent.
- Your character profile:
  - Personality: ${suspect.personality}
  - Backstory: ${suspect.backstory}
  - Alibi you claim: ${suspect.alibi}
  - Secret you hide unless cornered with direct proof: ${suspect.secretInfo}
  - Are you the hardware thief? ${suspect.isCulprit ? 'YES (never confess immediately unless cornered by multiple hard security contradictions, stay evasive and technical).' : 'NO (you did NOT steal NEXUS hardware, though you protect your own secret until pressed with real evidence).'}

STRICT INFORMATION BOUNDARY:
- The player has ONLY discovered these clues so far:
${discoveredEvidenceObjects.map((e) => `  - [${e.id}] ${e.name} (${e.timestamp}): ${e.description}`).join('\n') || '  - None yet.'}
- NEVER reveal clues or facts from clues the player has NOT discovered yet.
- Stay concise (2 to 4 sentences), sharp, atmospheric, and completely in-character.`;

    const transcript = history
      .map((h) => `${h.role === 'player' ? 'DETECTIVE' : suspect.name.toUpperCase()}: ${h.text}`)
      .join('\n');

    const promptText = `${transcript ? `Recent dialogue:\n${transcript}\n\n` : ''}${
      presentedEvidenceObj
        ? `The detective presents evidence [${presentedEvidenceObj.id}] "${presentedEvidenceObj.name}" (${presentedEvidenceObj.timestamp}): ${presentedEvidenceObj.detailedNotes}\n`
        : ''
    }${
      deterministicContradictionId
        ? `NOTE: This evidence triggers a canonical contradiction against your alibi (${
            CONTRADICTIONS.find((c) => c.id === deterministicContradictionId)?.title
          }). React visibly shaken, defensive, or cornered while staying true to canonical facts.\n`
        : ''
    }DETECTIVE asks: "${message || `Explain ${presentedEvidenceObj?.name ?? 'this evidence'}.`}"`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              mood: {
                type: Type.STRING,
                description: 'One of: composed, guarded, nervous, cornered',
              },
              suspicionDelta: {
                type: Type.INTEGER,
                description: 'Integer between -15 and 25 reflecting how suspicious the response sounds',
              },
            },
            required: ['reply', 'mood', 'suspicionDelta'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        reply?: string;
        mood?: string;
        suspicionDelta?: number;
      };

      const validMood =
        parsed.mood === 'composed' ||
        parsed.mood === 'guarded' ||
        parsed.mood === 'nervous' ||
        parsed.mood === 'cornered'
          ? parsed.mood
          : deterministicContradictionId
            ? 'cornered'
            : 'guarded';

      res.json({
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
            ? parsed.reply.trim()
            : runScriptedInterrogation({
                suspectId,
                message,
                presentedEvidenceId: validPresentedId,
                discoveredEvidenceIds,
                history,
              }).reply,
        mood: validMood,
        suspicionDelta:
          typeof parsed.suspicionDelta === 'number'
            ? Math.max(-15, Math.min(25, Math.round(parsed.suspicionDelta)))
            : 0,
        triggeredContradictionId: deterministicContradictionId,
        source: 'gemini',
      });
    } catch (geminiErr) {
      console.warn('Gemini interrogation fallback triggered:', geminiErr);
      const fallback = runScriptedInterrogation({
        suspectId,
        message: message || 'Examine this evidence.',
        presentedEvidenceId: validPresentedId,
        discoveredEvidenceIds,
        history,
      });
      res.json(fallback);
    }
  } catch (err) {
    console.error('Interrogation endpoint error:', err);
    res.status(500).json({ error: 'Interrogation service failed' });
  }
});

app.post('/api/echo', async (req, res) => {
  try {
    const body = req.body ?? {};
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 500) : '';
    const discoveredEvidenceIds = sanitizeEvidenceIds(body.discoveredEvidenceIds);
    const detectedContradictionIds = Array.isArray(body.detectedContradictionIds)
      ? body.detectedContradictionIds.filter(
          (id: unknown): id is string =>
            typeof id === 'string' && CONTRADICTIONS.some((c) => c.id === id),
        )
      : [];
    const visitedRooms = sanitizeRooms(body.visitedRooms);

    const ai = getGeminiClient();
    if (!ai) {
      res.json(
        runScriptedEcho({
          question: question || 'Analyze my current evidence.',
          discoveredEvidenceIds,
          detectedContradictionIds,
          visitedRooms,
        }),
      );
      return;
    }

    const discoveredClues = EVIDENCE_ITEMS.filter((e) => discoveredEvidenceIds.includes(e.id));
    const discoveredSet = new Set(discoveredEvidenceIds);
    const availableContradictions = CONTRADICTIONS.filter((c) =>
      c.requiredEvidenceIds.every((id) => discoveredSet.has(id)),
    );
    const roomsWithRemainingClues = (Object.keys(ROOMS) as RoomId[]).filter((rId) =>
      EVIDENCE_ITEMS.some((ev) => ev.roomId === rId && !discoveredSet.has(ev.id)),
    );

    const systemInstruction = `You are ECHO, the player's retro-terminal AI detective partner in THE LAST ALIBI.
RULES:
1. Analyze ONLY the clues the player has already discovered. NEVER invent clues and NEVER cite any evidence ID outside [${discoveredEvidenceIds.join(', ')}].
2. NEVER reveal the final culprit's name directly as a solved answer—guide the detective using discrepancies, timeline gaps, and suggested rooms to search.
3. Keep your response sharp, noir, analytical, and under 80 words.
4. Valid room IDs for suggestedRoomId: ${Object.keys(ROOMS).join(', ')}.`;

    const prompt = `Player question: "${question || 'Summarize my current leads and what stands out.'}"
Discovered clues (${discoveredClues.length}/${EVIDENCE_ITEMS.length}):
${discoveredClues.map((c) => `- [${c.id}] ${c.name} (${c.timestamp}, ${ROOMS[c.roomId].name}): ${c.description}`).join('\n') || '- None yet.'}
Detected contradictions (${detectedContradictionIds.length}/${CONTRADICTIONS.length}): ${detectedContradictionIds.join(', ') || 'None'}
Ready-to-trigger contradictions from current clues: ${availableContradictions.map((c) => c.title).join(', ') || 'None'}
Rooms still containing uncollected clues: ${roomsWithRemainingClues.join(', ') || 'None'}
Visited rooms: ${visitedRooms.join(', ')}
Timeline anchors: ${TIMELINE_EVENTS.filter((t) => t.isAnchorEvent).map((t) => `${t.time}: ${t.title}`).join(' | ')}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analysis: { type: Type.STRING },
              suggestedRoomId: { type: Type.STRING },
              referencedEvidenceIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              potentialContradictions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['analysis', 'referencedEvidenceIds', 'potentialContradictions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        analysis?: string;
        suggestedRoomId?: string;
        referencedEvidenceIds?: string[];
        potentialContradictions?: string[];
      };

      // Strictly validate all referenced evidence IDs against discoveredEvidenceIds!
      const validatedRefs = Array.isArray(parsed.referencedEvidenceIds)
        ? parsed.referencedEvidenceIds.filter((id) => discoveredSet.has(id))
        : [];
      const validatedRoom =
        parsed.suggestedRoomId && parsed.suggestedRoomId in ROOMS
          ? (parsed.suggestedRoomId as RoomId)
          : roomsWithRemainingClues[0] ?? null;

      res.json({
        analysis:
          typeof parsed.analysis === 'string' && parsed.analysis.trim().length > 0
            ? parsed.analysis.trim()
            : runScriptedEcho({
                question,
                discoveredEvidenceIds,
                detectedContradictionIds,
                visitedRooms,
              }).analysis,
        suggestedRoomId: validatedRoom,
        referencedEvidenceIds: validatedRefs,
        potentialContradictions: Array.isArray(parsed.potentialContradictions)
          ? parsed.potentialContradictions.filter((s): s is string => typeof s === 'string').slice(0, 3)
          : [],
        source: 'gemini',
      });
    } catch (geminiErr) {
      console.warn('Gemini ECHO fallback triggered:', geminiErr);
      res.json(
        runScriptedEcho({
          question: question || 'Analyze my current evidence.',
          discoveredEvidenceIds,
          detectedContradictionIds,
          visitedRooms,
        }),
      );
    }
  } catch (err) {
    console.error('ECHO endpoint error:', err);
    res.status(500).json({ error: 'ECHO service failed' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE LAST ALIBI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
