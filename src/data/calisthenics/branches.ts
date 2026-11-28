// Calisthenics Tree — Six Major Branches

export interface Branch {
  id: string;
  title: string;
  short: string;
  description: string;
  masteryLabel: string;
  icon: string;
}

export const BRANCHES: Branch[] = [
  {
    id: "pushing",
    title: "Pushing",
    short: "PUSH",
    description: "Horizontal pushing, vertical pushing, unilateral strength and explosive push skills.",
    masteryLabel: "Push Mastery",
    icon: "ArrowBigUp",
  },
  {
    id: "pulling",
    title: "Pulling",
    short: "PULL",
    description: "Pull-ups, explosive pulling, weighted pulling, unilateral pulling.",
    masteryLabel: "Pull Mastery",
    icon: "ArrowBigDown",
  },
  {
    id: "core",
    title: "Core & Compression",
    short: "CORE",
    description: "Hollow body, hanging leg raises, L-sit, compression, V-sit.",
    masteryLabel: "Core Mastery",
    icon: "CircleDot",
  },
  {
    id: "static",
    title: "Static Strength",
    short: "ISO",
    description: "Front lever, back lever, human flag, advanced holds.",
    masteryLabel: "Isometric Mastery",
    icon: "Lock",
  },
  {
    id: "dynamic",
    title: "Dynamic Skills",
    short: "DYN",
    description: "Explosive pull-ups, muscle-ups, transition mechanics.",
    masteryLabel: "Dynamic Mastery",
    icon: "Zap",
  },
  {
    id: "unilateral_lower",
    title: "Unilateral Lower Body",
    short: "LEG",
    description: "Pistol squats, shrimp squats, unilateral strength and balance.",
    masteryLabel: "Leg Mastery",
    icon: "Footprints",
  },
];
