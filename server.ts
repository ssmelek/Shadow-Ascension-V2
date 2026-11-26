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

app.use(express.json({ limit: '10mb' }));

const rawKey = process.env.GEMINI_API_KEY || '';
const apiKey = rawKey && rawKey !== 'MY_GEMINI_API_KEY' ? rawKey : '';
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Timeout helper to guarantee instantaneous response
async function callGenAIWithTimeout<T>(promise: Promise<T>, timeoutMs = 8000): Promise<T> {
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

// API: AI Coach Chat
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    if (!ai) {
      return res.json({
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
        model: 'gemini-3.8-flash',
        contents,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const reply = response.text || '[ SYSTEM NOTIFICATION ] Assessment complete.';
    return res.json({ reply });
  } catch (error: any) {
    console.error('Error in /api/gemini/chat, providing localized system reply:', error.message);
    return res.json({
      reply: `[ SYSTEM NOTIFICATION ]
Hunter System localized analysis active.

[ HUNTER ANALYSIS ]
Your inquiry has been catalogued in the Ascension records. Keep your focus on progressive overload, structural tendon resilience, and disciplined caloric management.

[ DIRECTIVE ]
Execute your scheduled protocol and ensure recovery readiness remains above 80%.`
    });
  }
});

// API: Generate Custom Progressive Workout
app.post('/api/gemini/generate-workout', async (req, res) => {
  try {
    const { mode, rank, durationMinutes, fatigueLevel, focus, equipment } = req.body;

    if (!ai) {
      return res.json({
        fallback: true,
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
        model: 'gemini-3.8-flash',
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
    console.error('Error in /api/gemini/generate-workout, using tactical protocol fallback:', error.message);
    return res.json({
      fallback: true,
      title: 'Hunter Calibration Session: Foundation & Form',
      durationMinutes: 25,
      warmup: [
        'Scapular retractions (2 sets x 15 reps)',
        'Wrist & ankle mobility circles (2 min)',
        'Cat-cow & thoracic rotations (2 min)',
        'Band pull-aparts (2 sets x 12)'
      ],
      exercises: [
        { name: 'Standard Push-Ups (Chest to floor)', sets: 3, reps: '10-12', restSec: 60, notes: 'Full scapular protraction at lock' },
        { name: 'Dead Hangs (Grip & Scapular tolerance)', sets: 3, reps: '25-30s', restSec: 60, notes: 'Active hollow body positioning' },
        { name: 'Bulgarian Split Squats', sets: 3, reps: '8-10 / leg', restSec: 75, notes: 'Controlled tempo 3-0-1' },
        { name: 'Hanging Knee Raises', sets: 3, reps: '10-12', restSec: 60, notes: 'No swinging, strict core compression' }
      ],
      cooldown: [
        'Child pose hold (60s)',
        'Pigeon stretch (45s per leg)',
        'Doorframe pec stretch (45s)'
      ],
      tacticalNotes: 'Strict form. Connective tissue adapts slower than contractile muscle fibres.'
    });
  }
});

// API: Generate Reading Comprehension Quiz / Reflection
app.post('/api/gemini/scholar-quiz', async (req, res) => {
  try {
    const { title, author, category, chapter, notes } = req.body;

    if (!ai) {
      return res.json({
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
        model: 'gemini-3.8-flash',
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
    console.error('Error in /api/gemini/scholar-quiz:', error);
    return res.status(500).json({ error: error.message || 'Quiz generation failed' });
  }
});

// API: Cognitive Reframing & Tactical Journal Analysis
app.post('/api/gemini/cognitive-reframe', async (req, res) => {
  try {
    const { thought, trigger, obstacle } = req.body;

    if (!ai) {
      return res.json({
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
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/cognitive-reframe:', error);
    return res.status(500).json({ error: error.message || 'Cognitive analysis failed' });
  }
});

// Vite middleware in dev or static files in production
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
  });
}

startServer();
