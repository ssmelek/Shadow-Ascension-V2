// Structural Fortress — Six Structural Domains.

import type { StructuralDomain } from "@/lib/types";

export const STRUCTURAL_DOMAINS: StructuralDomain[] = [
  {
    id: "shoulder_scapular",
    number: 1,
    title: "Shoulder & Scapular Fortress",
    objective: "Develop scapular control, shoulder stability, rotator-cuff strength, overhead and pulling/pushing tolerance.",
    develop: ["Scapular control.", "Shoulder stability.", "Rotator-cuff strength.", "Overhead tolerance.", "Pulling tolerance.", "Pushing tolerance.", "Controlled shoulder range."],
    protocolLibrary: [
      { name: "Scapular Push-Ups", description: "Protraction/retraction control in push-up support." },
      { name: "Scapular Pull-Ups", description: "Depression/retraction from a hang." },
      { name: "Band External Rotation", description: "Rotator-cuff strength, especially for overhead athletes." },
      { name: "Wall Slides", description: "Overhead mobility and scapular control." },
      { name: "Serratus Push-Ups", description: "Serratus anterior activation." },
    ],
    skillIntegration: ["Pull-ups.", "Muscle-ups.", "Handstands.", "Dips.", "Front lever.", "Back lever.", "Overhead presses."],
  },
  {
    id: "elbow_wrist",
    number: 2,
    title: "Elbow & Wrist Fortress",
    objective: "Develop wrist strength, wrist range, forearm capacity, grip strength, and elbow tolerance for high-load skills.",
    develop: ["Wrist strength.", "Wrist range.", "Forearm capacity.", "Grip strength.", "Elbow tolerance.", "Progressive loading.", "Controlled rotational capacity."],
    protocolLibrary: [
      { name: "Wrist Extension", description: "Strengthen wrist extensors." },
      { name: "Wrist Flexion", description: "Strengthen wrist flexors." },
      { name: "Forearm Pronation/Supination", description: "Rotational capacity." },
      { name: "Grip Holds", description: "Sustained grip capacity." },
      { name: "Progressive Support Work", description: "Wrist extension under load — for planche, handstand." },
    ],
    skillIntegration: ["Handstands.", "Push-ups.", "Planche progression.", "Muscle-ups.", "Dips.", "Rings.", "Weighted pull-ups."],
  },
  {
    id: "achilles_calf",
    number: 3,
    title: "Achilles & Calf Fortress",
    objective: "Develop calf strength, ankle strength, plantar-flexor capacity, Achilles loading tolerance, and lower-leg endurance.",
    develop: ["Calf strength.", "Ankle strength.", "Progressive plantar-flexor capacity.", "Achilles loading tolerance.", "Foot strength.", "Balance.", "Lower-leg endurance."],
    protocolLibrary: [
      { name: "Standing Calf Raises", description: "Gastrocnemius capacity." },
      { name: "Bent-Knee Calf Raises", description: "Soleus capacity." },
      { name: "Controlled Eccentric Calf", description: "Tendon tolerance." },
      { name: "Isometric Calf Holds", description: "Sustained loading." },
      { name: "Tibialis Raises", description: "Anterior lower-leg balance." },
      { name: "Foot Control Drills", description: "Foot intrinsic strength." },
    ],
    skillIntegration: ["Sprinting.", "Jumping.", "Running.", "Landing.", "Agility.", "Pistol squats.", "Athletic conditioning."],
  },
  {
    id: "knee_patellar",
    number: 4,
    title: "Knee & Patellar Fortress",
    objective: "Develop quadriceps capacity, knee control, lower-body stability, and progressive loading tolerance.",
    develop: ["Quadriceps capacity.", "Knee control.", "Lower-body stability.", "Progressive loading tolerance.", "Single-leg strength.", "Appropriate movement control."],
    protocolLibrary: [
      { name: "Split Squats", description: "Unilateral strength and knee control." },
      { name: "Controlled Step-Ups", description: "Single-leg loading." },
      { name: "Isometric Squat Holds", description: "Tendon capacity at angle." },
      { name: "Terminal Knee Extension", description: "VMO activation." },
      { name: "Single-Leg Control Drills", description: "Knee alignment training." },
    ],
    skillIntegration: ["Squats.", "Lunges.", "Pistol squats.", "Jumping.", "Sprinting.", "Deceleration.", "Direction changes."],
  },
  {
    id: "hip_core",
    number: 5,
    title: "Hip & Core Fortress",
    objective: "Develop hip stability, pelvic control, core stability, and trunk strength across anti-extension, anti-rotation and anti-lateral-flexion patterns.",
    develop: ["Hip stability.", "Pelvic control.", "Core stability.", "Anti extension.", "Anti rotation.", "Anti lateral flexion.", "Trunk strength.", "Single-leg control."],
    protocolLibrary: [
      { name: "Dead Bugs", description: "Anti-extension core control." },
      { name: "Bird Dogs", description: "Anti-rotation and trunk stability." },
      { name: "Side Planks", description: "Anti-lateral flexion." },
      { name: "Pallof Presses", description: "Anti-rotation under load." },
      { name: "Hip Stability Drills", description: "Glute medius and hip control." },
      { name: "Loaded Carries", description: "Integrated trunk and hip stability." },
    ],
    skillIntegration: ["Running.", "Sprinting.", "Jumping.", "Pistol squats.", "Front lever.", "Back lever.", "Human flag.", "Loaded carries."],
  },
  {
    id: "grip_forearm",
    number: 6,
    title: "Grip & Forearm Fortress",
    objective: "Develop grip strength, grip endurance, finger strength, forearm capacity, carrying capacity, and hanging tolerance.",
    develop: ["Grip strength.", "Grip endurance.", "Finger strength.", "Forearm capacity.", "Carrying capacity.", "Hanging tolerance.", "Wrist stability."],
    protocolLibrary: [
      { name: "Farmer Carries", description: "Loaded grip and core integration." },
      { name: "Suitcase Carries", description: "Anti-lateral flexion with grip." },
      { name: "Dead Hangs", description: "Sustained grip and shoulder tolerance." },
      { name: "Towel Hangs", description: "Advanced grip strength." },
      { name: "Grip Holds", description: "Pinch and crush variations." },
    ],
    skillIntegration: ["Pull-ups.", "Weighted pull-ups.", "Muscle-ups.", "Deadlifts.", "Carries.", "Climbing-style grip.", "Advanced calisthenics."],
  },
];

export const STRUCTURAL_DOMAINS_BY_ID: Record<string, StructuralDomain> = Object.fromEntries(
  STRUCTURAL_DOMAINS.map((d) => [d.id, d]),
);
