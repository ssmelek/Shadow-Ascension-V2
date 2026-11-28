// Structural Fortress — Protocol library.

import type { StructuralProtocol } from "@/lib/types";

export const STRUCTURAL_PROTOCOLS: StructuralProtocol[] = [
  {
    id: "prep_upper_body",
    type: "preparation",
    title: "Upper Body Structural Preparation",
    domainId: "shoulder_scapular",
    objective: "Prepare wrists, scapulae, shoulders and elbows for an upper-body training session.",
    duration: "8 to 12 min",
    blocks: [
      { title: "Wrist Preparation", items: [{ name: "Wrist circles", prescription: "10 each direction" }, { name: "Wrist extension stretch", prescription: "30s each side" }, { name: "Wrist flexion stretch", prescription: "30s each side" }] },
      { title: "Scapular Activation", items: [{ name: "Scapular push-ups", prescription: "2 x 10" }, { name: "Scapular pull-ups (hang)", prescription: "2 x 8" }, { name: "Band pull-aparts", prescription: "2 x 15" }] },
      { title: "Shoulder Movement", items: [{ name: "Wall slides", prescription: "2 x 10" }, { name: "Band external rotation", prescription: "2 x 12 each side" }, { name: "Light overhead work", prescription: "1 x empty bar" }] },
    ],
    progressionCriteria: ["Comfortable execution without discomfort.", "Full range achieved without compensation.", "Ready for session demands."],
    safetyNotes: ["Reduce range if any sharp pain.", "Preparation is not a substitute for treatment.", "If pain persists, seek professional evaluation."],
  },
  {
    id: "prep_lower_body",
    type: "preparation",
    title: "Lower Body Structural Preparation",
    domainId: "achilles_calf",
    objective: "Prepare calves, Achilles, ankles, knees and hips for lower-body training.",
    duration: "8 to 12 min",
    blocks: [
      { title: "Ankle & Foot", items: [{ name: "Ankle circles", prescription: "10 each direction" }, { name: "Calf raises (slow)", prescription: "2 x 10" }, { name: "Foot intrinsic activation", prescription: "2 x 10 short foot" }] },
      { title: "Knee & Hip", items: [{ name: "Controlled split squat", prescription: "2 x 6 each side" }, { name: "Hip mobility flow", prescription: "2 min" }, { name: "Glute activation", prescription: "2 x 10 bridges" }] },
    ],
    progressionCriteria: ["No discomfort during execution.", "Full controlled range achieved.", "Ready for session demands."],
    safetyNotes: ["Reduce range if knee or Achilles discomfort.", "Stop if sharp pain emerges.", "Persistent pain -> seek professional evaluation."],
  },
  {
    id: "cap_elbow_wrist",
    type: "capacity",
    title: "Elbow & Wrist Capacity",
    domainId: "elbow_wrist",
    objective: "Develop wrist strength, forearm capacity, and elbow tolerance for high-load skills.",
    duration: "20 to 30 min",
    blocks: [
      { title: "Warm-up", items: [{ name: "Wrist circles", prescription: "10 each direction" }, { name: "Light stretching", prescription: "1 min each side" }] },
      { title: "Wrist Strengthening", items: [{ name: "Wrist extension (dumbbell)", prescription: "3 x 12" }, { name: "Wrist flexion (dumbbell)", prescription: "3 x 12" }, { name: "Forearm pronation/supination", prescription: "3 x 12" }] },
      { title: "Grip & Support", items: [{ name: "Dead hang", prescription: "3 x 20s" }, { name: "Grip hold (heavy dumbbell)", prescription: "3 x 30s" }, { name: "Controlled support (parallettes)", prescription: "3 x 15s" }] },
    ],
    progressionCriteria: ["Consistent execution without discomfort for 4+ weeks.", "Comfort during and after sessions remains stable (1 to 3/10).", "No next-day response beyond mild fatigue.", "Load can be progressed conservatively."],
    safetyNotes: ["Start very light. Wrist structures adapt slowly.", "Stop immediately on sharp medial or lateral elbow pain.", "Tennis elbow / golfer's elbow symptoms -> reduce volume and seek professional evaluation."],
  },
  {
    id: "cap_calf_achilles",
    type: "capacity",
    title: "Calf & Achilles Capacity",
    domainId: "achilles_calf",
    objective: "Develop calf strength, Achilles tendon capacity, and lower-leg endurance.",
    duration: "20 to 30 min",
    blocks: [
      { title: "Warm-up", items: [{ name: "Ankle circles", prescription: "10 each direction" }, { name: "Light calf raises", prescription: "2 x 15 bodyweight" }] },
      { title: "Strength", items: [{ name: "Standing calf raises", prescription: "4 x 10 controlled" }, { name: "Bent-knee calf raises", prescription: "3 x 12 (soleus)" }, { name: "Tibialis raises", prescription: "3 x 12" }] },
      { title: "Isometric & Eccentric", items: [{ name: "Isometric calf hold (raised)", prescription: "3 x 20s" }, { name: "Slow eccentric calf raise", prescription: "3 x 8 (4s descent)" }] },
    ],
    progressionCriteria: ["Stable comfort for 4+ weeks before any progression.", "No morning Achilles stiffness beyond mild.", "Single-leg capacity established before progressing to jumping.", "Achilles tendon responds well, not painful."],
    safetyNotes: ["Achilles tendinopathy symptoms -> reduce volume and seek professional evaluation.", "Do NOT progress to jumping until capacity is well-established.", "Morning stiffness is a key indicator — track it."],
  },
  {
    id: "cap_shoulder",
    type: "capacity",
    title: "Shoulder & Scapular Capacity",
    domainId: "shoulder_scapular",
    objective: "Develop scapular control, rotator-cuff strength, and overhead/pulling tolerance.",
    duration: "25 to 35 min",
    blocks: [
      { title: "Warm-up", items: [{ name: "Wall slides", prescription: "2 x 10" }, { name: "Band pull-aparts", prescription: "2 x 15" }] },
      { title: "Rotator Cuff", items: [{ name: "Band external rotation", prescription: "3 x 12 each side" }, { name: "Band internal rotation", prescription: "3 x 12 each side" }, { name: "Prone Y-T-W", prescription: "3 x 8 each pattern" }] },
      { title: "Scapular Strength", items: [{ name: "Scapular pull-ups", prescription: "3 x 8" }, { name: "Scapular push-ups", prescription: "3 x 10" }, { name: "Serratus push-ups (wall)", prescription: "3 x 12" }] },
      { title: "Overhead Tolerance", items: [{ name: "Overhead hold (empty bar)", prescription: "3 x 20s" }, { name: "Controlled wall walk", prescription: "3 x 2" }] },
    ],
    progressionCriteria: ["Pain-free overhead position for 30s.", "Stable scapular control through full range.", "Pulling tolerance matches training demands.", "Comfort remains stable across weeks."],
    safetyNotes: ["Shoulder impingement symptoms -> reduce overhead volume and seek professional evaluation.", "Never force painful ranges.", "Train cuff before training prime movers at high load."],
  },
  {
    id: "rec_general",
    type: "recovery",
    title: "General Recovery Protocol",
    domainId: "hip_core",
    objective: "Appropriate low-intensity movement, gentle range of motion, recovery-oriented activity. Not a substitute for treatment.",
    duration: "15 to 25 min",
    blocks: [
      { title: "Gentle Movement", items: [{ name: "Easy walking", prescription: "5 min" }, { name: "Cat-camel flow", prescription: "2 min gentle" }, { name: "Hip openers (gentle)", prescription: "2 min each side" }] },
      { title: "Light Mobility", items: [{ name: "Shoulder circles", prescription: "10 each direction" }, { name: "Spinal mobility flow", prescription: "3 min" }, { name: "Ankle and wrist circles", prescription: "1 min each" }] },
      { title: "Breathing", items: [{ name: "Box breathing", prescription: "4 min" }, { name: "Relaxed exhale focus", prescription: "2 min" }] },
    ],
    progressionCriteria: ["Useful as active recovery between training days.", "Not intended to treat injury.", "Persistent pain -> professional evaluation."],
    safetyNotes: ["Recovery protocol is not medical treatment.", "If pain persists or worsens, seek professional evaluation.", "Do not push through pain."],
  },
  {
    id: "skill_prep_muscle_up",
    type: "skill_preparation",
    title: "Muscle-Up Structural Preparation",
    domainId: "shoulder_scapular",
    targetSkill: "Bar Muscle-Up",
    objective: "Prepare shoulder, elbow, wrist and grip structures for muscle-up training demands.",
    duration: "10 to 15 min",
    blocks: [
      { title: "Wrist Preparation", items: [{ name: "Wrist circles", prescription: "10 each direction" }, { name: "False grip stretch (gentle)", prescription: "30s each side" }, { name: "Wrist extension on floor", prescription: "30s" }] },
      { title: "Shoulder & Scapular", items: [{ name: "Scapular pull-ups", prescription: "3 x 8" }, { name: "Band pull-aparts", prescription: "2 x 15" }, { name: "Wall slides", prescription: "2 x 10" }] },
      { title: "Elbow & Transition Prep", items: [{ name: "Light banded transition drill", prescription: "2 x 5" }, { name: "Support hold on bar", prescription: "2 x 15s" }] },
      { title: "Grip", items: [{ name: "Dead hang", prescription: "2 x 20s" }, { name: "False grip hang (if tolerable)", prescription: "2 x 10s" }] },
    ],
    progressionCriteria: ["All preparation executed without discomfort.", "Ready for transition drills.", "Shoulder and wrist structures tolerant of false grip."],
    safetyNotes: ["Stop if elbow discomfort emerges during transition prep.", "False grip is demanding on wrists — build tolerance gradually.", "Persistent elbow pain -> seek professional evaluation."],
  },
  {
    id: "skill_prep_handstand",
    type: "skill_preparation",
    title: "Handstand Structural Preparation",
    domainId: "elbow_wrist",
    targetSkill: "Freestanding Handstand",
    objective: "Prepare wrists, shoulders and core for handstand training demands.",
    duration: "10 to 15 min",
    blocks: [
      { title: "Wrist Preparation", items: [{ name: "Wrist circles", prescription: "10 each direction" }, { name: "Wrist extension stretch on floor", prescription: "30s" }, { name: "Wrist strengthening (bodyweight)", prescription: "2 x 10 each direction" }] },
      { title: "Shoulder", items: [{ name: "Wall slides", prescription: "2 x 10" }, { name: "Pike push-up hold", prescription: "2 x 15s" }, { name: "Chest-to-wall hold (short)", prescription: "2 x 20s" }] },
      { title: "Core", items: [{ name: "Hollow body hold", prescription: "2 x 20s" }, { name: "Hollow body rock", prescription: "2 x 10" }] },
    ],
    progressionCriteria: ["Wrists tolerate 30s+ of wrist-extension load.", "Shoulders achieve full flexion without compensation.", "Core can sustain hollow body for 30s."],
    safetyNotes: ["Stop if wrist pain emerges — wrist tolerance is the long pole.", "Build wrist extension capacity gradually over weeks.", "Shoulder impingement -> reduce overhead volume and seek evaluation."],
  },
  {
    id: "skill_prep_pistol",
    type: "skill_preparation",
    title: "Pistol Squat Structural Preparation",
    domainId: "knee_patellar",
    targetSkill: "Pistol Squat",
    objective: "Prepare knee, ankle, hip and core for pistol squat demands.",
    duration: "10 to 15 min",
    blocks: [
      { title: "Ankle Mobility", items: [{ name: "Ankle dorsiflexion stretch", prescription: "30s each side" }, { name: "Ankle circles", prescription: "10 each direction" }] },
      { title: "Knee Preparation", items: [{ name: "Controlled split squat", prescription: "2 x 6 each side" }, { name: "Step-down (controlled negative)", prescription: "2 x 5 each side" }] },
      { title: "Hip & Core", items: [{ name: "Hip mobility flow", prescription: "2 min" }, { name: "Single-leg balance", prescription: "2 x 20s each side" }, { name: "Dead bug", prescription: "2 x 8" }] },
    ],
    progressionCriteria: ["Adequate ankle dorsiflexion for full depth.", "Knee tracks over ankle without valgus.", "Single-leg balance 20s+ each side."],
    safetyNotes: ["Reduce depth if knee pain emerges.", "Ankle mobility is often the limiting factor.", "Patellar discomfort -> seek professional evaluation."],
  },
];

export const STRUCTURAL_PROTOCOLS_BY_ID: Record<string, StructuralProtocol> = Object.fromEntries(
  STRUCTURAL_PROTOCOLS.map((p) => [p.id, p]),
);

export const STRUCTURAL_PROTOCOLS_BY_TYPE: Record<string, StructuralProtocol[]> =
  STRUCTURAL_PROTOCOLS.reduce(
    (acc, p) => {
      if (!acc[p.type]) acc[p.type] = [];
      acc[p.type].push(p);
      return acc;
    },
    {} as Record<string, StructuralProtocol[]>,
  );

export const PROTOCOL_TYPE_LABELS: Record<string, string> = {
  preparation: "Preparation Protocol",
  capacity: "Capacity Protocol",
  recovery: "Recovery Protocol",
  skill_preparation: "Skill Preparation Protocol",
};
