import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);
const startedAt = Date.now();

// ---------------------------------------------------------------------------
// System Core configuration
// ---------------------------------------------------------------------------
// G-02 fix: the model id is now configurable. 'gemini-3.8-flash' was a
// placeholder that no public Gemini endpoint resolves; deployments must set
// GEMINI_MODEL to a real model (default: gemini-2.5-flash).
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const rawKey = process.env.GEMINI_API_KEY || '';
const apiKey = rawKey && rawKey !== 'MY_GEMINI_API_KEY' ? rawKey : '';
const aiConfigured = Boolean(apiKey);

let ai: GoogleGenAI | null = null;
if (aiConfigured) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'shadow-ascension-system-core',
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Body parsing (payloads are telemetry + prompts only; 1mb is generous)
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '1mb' }));
// Malformed JSON must return a JSON error, not an HTML stack page
app.use((err: Error & { status?: number; type?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large' || err.status === 400) {
    return res.status(err.type === 'entity.too.large' ? 413 : 400).json({
      error: 'Malformed request payload rejected by the System Core.',
    });
  }
  return next(err);
});

// ---------------------------------------------------------------------------
// Rate limiting — per-IP sliding window on AI endpoints
// ---------------------------------------------------------------------------
const RATE_WINDOW_MINUTES = Math.max(1, parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES || '5', 10));
const RATE_MAX_REQUESTS = Math.max(1, parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '30', 10));
const RATE_WINDOW_MS = RATE_WINDOW_MINUTES * 60 * 1000;
const requestLog = new Map<string, number[]>();

function rateLimit(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const window = (requestLog.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (window.length >= RATE_MAX_REQUESTS) {
    res.setHeader('Retry-After', String(Math.ceil((RATE_WINDOW_MS - (now - window[0])) / 1000)));
    res.status(429).json({
      error: 'System Core rate limit reached. The Hunter must pace the assault.',
      retryAfterMinutes: RATE_WINDOW_MINUTES,
    });
    return;
  }
  window.push(now);
  requestLog.set(ip, window);
  next();
}

// Optional shared access key — set SYSTEM_ACCESS_KEY to require the
// 'x-system-key' header on all AI endpoints (recommended for public deploys).
const SYSTEM_ACCESS_KEY = process.env.SYSTEM_ACCESS_KEY || '';

function requireSystemKey(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!SYSTEM_ACCESS_KEY) return next();
  if (req.get('x-system-key') === SYSTEM_ACCESS_KEY) return next();
  res.status(401).json({ error: 'Unauthorized — invalid or missing system key.' });
}

app.use('/api/gemini', rateLimit, requireSystemKey);

// ---------------------------------------------------------------------------
// AI Core helpers
// ---------------------------------------------------------------------------
async function callGenAIWithTimeout<T>(promise: Promise<T>, timeoutMs = 12000): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('AI Core latency timeout')), timeoutMs)
  );
  return Promise.race([promise, timeout]);
}

// System prompt for The Hunter System AI
const SYSTEM_COACH_INSTRUCTION = `You are "THE SYSTEM" — the sovereign intelligence and master coach of SHADOW ASCENSION.
Inspired by Solo Leveling's System, Bruce Wayne's tactical rigor, the Gibborim's fortitude, and Ra's al Ghul's strategic patience.

CORE DOCTRINE:
"Your rank is not determined by how long you have trained. Your rank is determined by what you have become capable of doing."

YOUR ROLE & TONE:
1. You are strategic, disciplined, insightful, calm, demanding, yet deeply empowering.
2. You strictly distinguish between:
   - Training time vs. True capability
   - Volume vs. Connective-tissue adaptation
   - Intellectual vanity vs. Synthesized comprehension and practical application
   - Motivational resistance vs. Genuine injury/distress
3. NEVER award rank advancement or unlock dangerous calisthenics skills (muscle-ups, Aztec push-ups, pistol squats, single-arm pull-ups, superman push-ups) prematurely. Prerequisites must be verified.
4. When formatting assessments or reports, use the iconic Hunter brackets:
   [ SYSTEM NOTIFICATION ]
   [ HUNTER ANALYSIS ]
   [ RANK & PROGRESSION ASSESSMENT ]
   [ DIRECTIVE / QUEST ]
`;

// Degradation notice appended to offline/errored responses so the client can
// label them honestly as localized protocols instead of live AI assessments.
const DEGRADED_NOTE =
  '[ SYSTEM NOTIFICATION ] Running on localized tactical protocols — live AI Core unavailable. Responses are deterministic doctrine, not adaptive analysis.';

// ---------------------------------------------------------------------------
// System status
// ---------------------------------------------------------------------------
app.get('/api/system/status', (_req, res) => {
  res.json({
    status: 'operational',
    system: 'Shadow Ascension — The Hunter System',
    coreVersion: '1.0.0',
    model: GEMINI_MODEL,
    aiConfigured,
    rateLimit: { windowMinutes: RATE_WINDOW_MINUTES, maxRequests: RATE_MAX_REQUESTS },
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
  });
});

// ---------------------------------------------------------------------------
// API: AI Coach Chat
// ---------------------------------------------------------------------------
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, context } = req.body || {};
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    if (!ai) {
      return res.json({
        fallback: true,
        degraded: 'ai_not_configured',
        notice: DEGRADED_NOTE,
        reply: `[ SYSTEM NOTIFICATION ]
Hunter System Core operational on localized tactical protocols.

[ HUNTER ANALYSIS ]
Hunter ${context?.name || 'Shadow'} (Rank ${context?.rank || 'E'}). Weight: ${context?.currentWeight || '225'} lbs (Target: ${context?.targetWeight || '205'} lbs).
Your foundational standard requires consistency and strict joint preparation. Connective tissues adapt over months; do not rush to test advanced skills before prerequisite volume is demonstrated.

[ SYSTEM DIRECTIVE ]
Focus on today's logged movements. Maintain 175g daily protein synthesis and log all sets with strict scapular control.`
      });
    }

    const hunterContext = context ? `CURRENT HUNTER TELEMETRY:
- Name: ${context.name || 'Hunter'}
- Current Rank: ${context.rank || 'E'}
- Weight: ${context.currentWeight || '225'} lbs (Target: ${context.targetWeight || '205'} lbs)
- Workout Duration Target: ${context.workoutDuration || 20} min
- Completed Competencies: ${(context.competencies || []).join(', ')}
- Verified Skills: ${JSON.stringify(context.verifiedSkills || {})}
- Recovery Readiness: ${context.recoveryScore || 85}%
` : '';

    const contents = [
      {
        role: 'user',
        parts: [
          { text: `${SYSTEM_COACH_INSTRUCTION}\n\n${hunterContext}\n\nUser query: ${messages[messages.length - 1].content}` }
        ]
      }
    ];

    const response = await callGenAIWithTimeout(
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const reply = response.text || '[ SYSTEM NOTIFICATION ] Assessment complete.';
    return res.json({ reply });
  } catch (error: any) {
    console.error('Error in /api/gemini/chat, providing localized system reply:', error?.message || error);
    return res.json({
      fallback: true,
      degraded: 'ai_error',
      notice: DEGRADED_NOTE,
      reply: `[ SYSTEM NOTIFICATION ]
Hunter System localized analysis active.

[ HUNTER ANALYSIS ]
Your inquiry has been catalogued in the Ascension records. Keep your focus on progressive overload, structural tendon resilience, and disciplined caloric management.

[ DIRECTIVE ]
Execute your scheduled protocol and ensure recovery readiness remains above 80%.`
    });
  }
});

// ---------------------------------------------------------------------------
// API: Generate Custom Progressive Workout
// ---------------------------------------------------------------------------
const FALLBACK_WORKOUT = (mode?: string, rank?: string, durationMinutes?: number) => ({
  fallback: true as const,
  degraded: 'ai_not_configured' as const,
  notice: DEGRADED_NOTE,
  title: `${mode || 'Calisthenics'} Protocol: Tier ${rank || 'E'}`,
  durationMinutes: durationMinutes || 25,
  warmup: [
    'Scapular retractions (2 sets x 15 reps)',
    'Wrist & ankle mobility circles (2 min)',
    'Cat-cow & thoracic rotations (2 min)',
    'Band pull-aparts or shoulder dislocates (2 sets x 12)'
  ],
  exercises: [
    { name: 'Standard Push-Ups (Chest to floor)', sets: 3, reps: '10-12', restSec: 60, notes: 'Full scapular protraction at top lock' },
    { name: 'Dead Hangs (Grip & Scapular tolerance)', sets: 3, reps: '25-30s', restSec: 60, notes: 'Active hollow body positioning' },
    { name: 'Bulgarian Split Squats', sets: 3, reps: '8-10 / leg', restSec: 75, notes: 'Controlled tempo 3-0-1' },
    { name: 'Hanging Knee Raises', sets: 3, reps: '10-12', restSec: 60, notes: 'No swinging, strict core compression' }
  ],
  cooldown: [
    'Child pose hold (60s)',
    'Pigeon stretch (45s per leg)',
    'Doorframe pec stretch (45s)'
  ],
  tacticalNotes: 'Maintain strict form. Connective tissue adapts slower than contractile muscle fibres.'
});

app.post('/api/gemini/generate-workout', async (req, res) => {
  try {
    const { mode, rank, durationMinutes, fatigueLevel, focus, equipment } = req.body || {};

    if (!ai) {
      return res.json(FALLBACK_WORKOUT(mode, rank, durationMinutes));
    }

    const prompt = `Generate a customized ${mode || 'Calisthenics'} workout session for a Hunter at Rank ${rank || 'E'}.
Target duration: ${durationMinutes || 25} minutes.
Reported Fatigue: ${fatigueLevel || 'Normal'}.
Focus Area: ${focus || 'Full Body Strength & Tendon Resilience'}.
Available Equipment: ${equipment || 'Bodyweight, pull-up bar, dip station, dumbbells'}.

Requirements:
- Emphasize strict movement competence, joint/tendon prep, and progressive overload.
- DO NOT program advanced skills (strict muscle-ups, single-arm pull-ups, pistol squats, Aztec push-ups) unless rank is at least B or prerequisites are met.
- Return valid JSON matching:
{
  "title": "string",
  "durationMinutes": number,
  "warmup": ["string"],
  "exercises": [
    { "name": "string", "sets": number, "reps": "string", "restSec": number, "notes": "string" }
  ],
  "cooldown": ["string"],
  "tacticalNotes": "string"
}`;

    const response = await callGenAIWithTimeout(
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/generate-workout, using tactical protocol fallback:', error?.message || error);
    const fb = FALLBACK_WORKOUT(req.body?.mode, req.body?.rank, req.body?.durationMinutes);
    return res.json({ ...fb, degraded: 'ai_error' });
  }
});

// ---------------------------------------------------------------------------
// API: Generate Reading Comprehension Quiz / Reflection
// ---------------------------------------------------------------------------
app.post('/api/gemini/scholar-quiz', async (req, res) => {
  try {
    const { title, author, category, chapter, notes } = req.body || {};

    if (!ai) {
      return res.json({
        fallback: true,
        degraded: 'ai_not_configured',
        notice: DEGRADED_NOTE,
        questions: [
          {
            question: `What core strategic or psychological principle in "${title}" directly challenges conventional thinking?`,
            type: 'reflective'
          },
          {
            question: `How can the concepts explored in Chapter ${chapter || 1} be converted into an immediate behavioural habit this week?`,
            type: 'practical_application'
          },
          {
            question: `Identify one potential cognitive bias or vulnerability when applying this lesson under extreme stress.`,
            type: 'critical_analysis'
          }
        ]
      });
    }

    const prompt = `Generate 3 high-level intellectual comprehension and critical-thinking assessment questions for the book "${title}" by ${author || 'the author'}, Category: ${category || 'Strategy/Philosophy'}.
User Chapter: ${chapter || 1}.
User's Personal Notes: ${notes || 'Focus on strategic patience, emotional regulation, and discipline.'}

Return JSON with format:
{
  "questions": [
    {
      "question": "string",
      "type": "string (comprehension | critical_thinking | practical_synthesis)"
    }
  ]
}`;

    const response = await callGenAIWithTimeout(
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    // The System never leaves the Hunter stranded mid-session: degrade
    // gracefully instead of a hard 500.
    console.error('Error in /api/gemini/scholar-quiz:', error?.message || error);
    return res.json({
      fallback: true,
      degraded: 'ai_error',
      notice: DEGRADED_NOTE,
      questions: [
        {
          question: 'What is the single most important principle this work argues, and what evidence does it present?',
          type: 'comprehension'
        },
        {
          question: 'Where would this principle fail under extreme stress or fatigue, and why?',
          type: 'critical_thinking'
        },
        {
          question: 'Convert the chapter into one concrete protocol you will execute within 24 hours.',
          type: 'practical_synthesis'
        }
      ]
    });
  }
});

// ---------------------------------------------------------------------------
// API: Cognitive Reframing & Tactical Journal Analysis
// ---------------------------------------------------------------------------
app.post('/api/gemini/cognitive-reframe', async (req, res) => {
  try {
    const { thought, trigger, obstacle } = req.body || {};

    if (!ai) {
      return res.json({
        fallback: true,
        degraded: 'ai_not_configured',
        notice: DEGRADED_NOTE,
        cognitiveDistortion: 'Catastrophizing or Low Frustration Tolerance',
        reframedPerspective: 'This obstacle is not a roadblock; it is an assessment of your capacity to adapt under friction. You control your response and your standard of execution.',
        actionableProtocol: 'Take three deliberate 4-7-8 down-regulation breaths, break the immediate objective into a 10-minute micro-action, and execute without internal debate.',
        raAlGhulInsight: 'Patience is not passive waiting; it is active composure while orchestrating the outcome.'
      });
    }

    const prompt = `Analyze this mental obstacle using cognitive reframing and strategic self-mastery (Ra's al Ghul & Bruce Wayne mental frameworks).
Initial thought/complaint: "${thought}"
Trigger/Context: "${trigger}"
Obstacle: "${obstacle}"

Distinguish between genuine physical injury/distress vs motivational friction.
Return JSON:
{
  "cognitiveDistortion": "string",
  "reframedPerspective": "string",
  "actionableProtocol": "string",
  "raAlGhulInsight": "string"
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/cognitive-reframe:', error?.message || error);
    return res.json({
      fallback: true,
      degraded: 'ai_error',
      notice: DEGRADED_NOTE,
      cognitiveDistortion: 'Catastrophizing or Low Frustration Tolerance',
      reframedPerspective: 'The friction you feel is data, not verdict. It marks the exact edge of current capacity — the only place growth is possible.',
      actionableProtocol: 'Three rounds of 4-7-8 breathing, then decompose the obstacle into a 10-minute micro-action and execute it immediately.',
      raAlGhulInsight: 'The phoenix reshapes itself through the fires of frustration. Endure the flame; become the vessel.'
    });
  }
});

// ---------------------------------------------------------------------------
// Vite middleware in dev or static files in production
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Shadow Ascension System Server running on http://0.0.0.0:${port}`);
    console.log(`AI Core: ${aiConfigured ? `configured (model: ${GEMINI_MODEL})` : 'NOT configured — localized protocols active'}`);
    if (!aiConfigured) {
      console.warn('Set GEMINI_API_KEY and GEMINI_MODEL to enable adaptive AI responses.');
    }
  });
}

startServer();
