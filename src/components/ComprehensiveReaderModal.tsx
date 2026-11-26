import React, { useState, useEffect, useRef } from 'react';
import { BookEntry } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Type,
  Clock,
  Bookmark,
  Sparkles,
  Check,
  Brain,
  Sliders,
  X,
  Volume2,
  Save,
  FileText,
  HelpCircle,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';

interface ComprehensiveReaderModalProps {
  book: BookEntry;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBook: (updated: BookEntry) => void;
  onLaunchQuiz?: () => void;
}

interface ChapterPage {
  chapterTitle: string;
  pageNumber: number;
  content: string[];
  tacticalDoctrines: string[];
  keyVocabulary: { word: string; definition: string; context: string }[];
}

// Canonical texts database for our foundational library works
const CANONICAL_TEXTS: Record<string, ChapterPage[]> = {
  'The 33 Strategies of War': [
    {
      chapterTitle: 'STRATEGY I: THE POLARITY STRATEGY',
      pageNumber: 1,
      content: [
        'Life is endless battle and conflict, and you cannot fight effectively unless you can identify your enemies. People are subtle and slippery, cloaking their intentions and claiming to be on your side.',
        'You need clarity. Learn to smoke out your enemies, to spot them by the signs and patterns that reveal hostility. Once you have them in your sights, inwardly declare war.',
        'As the opposite poles of a magnet create motion, so your enemies (your opposites) can fill you with purpose and direction. Do not be naive: with some enemies there can be no compromise, no middle way.',
        'To have an enemy is not a defect; it is the ultimate clarifying agent. The greatest warriors throughout antiquity did not seek universal approval; they recognized that internal discipline is forged against the friction of external resistance.'
      ],
      tacticalDoctrines: [
        'Inwardly declare war: Clarity begins by distinguishing ally from adversary.',
        'Polarity generates internal energy: Opposition creates directional momentum.'
      ],
      keyVocabulary: [
        { word: 'Polarity', definition: 'The state of having opposing attributes, tendencies, or principles that generate kinetic tension.', context: 'Use polarity to define your standard against complacency.' },
        { word: 'Dissimulation', definition: 'The concealment of one\'s thoughts, feelings, or character.', context: 'Detect subtle dissimulation in everyday environments.' }
      ]
    },
    {
      chapterTitle: 'STRATEGY I: THE POLARITY STRATEGY',
      pageNumber: 2,
      content: [
        'Do not worry about having enemies or being feared. A man without enemies is a man without convictions. The fear of confrontation is the root cause of mediocrity.',
        'In ancient Athens, Xenophon led ten thousand Greek mercenaries stranded in the heart of Persia. They were surrounded by treacherous satraps, facing imminent starvation.',
        'Xenophon did not preach conciliation or compromise. He gathered the men and declared: "Our enemies have broken the truce; by doing so they have made the gods their enemies and our allies."',
        'By clearly framing their absolute danger and defining the enemy in stark terms, Xenophon awakened the survival instinct of his soldiers. They marched two thousand miles through hostile mountains back to the Black Sea.'
      ],
      tacticalDoctrines: [
        'Confrontation clarifies hierarchy and reveals unexamined assumptions.',
        'Survival instinct awakens only when danger is acknowledged without illusion.'
      ],
      keyVocabulary: [
        { word: 'Satrap', definition: 'A provincial governor in the ancient Persian empire; metaphorically, a petty despot.', context: 'Do not yield territory to bureaucratic satraps.' },
        { word: 'Conciliation', definition: 'The action of mediating between two parties to stop disagreements.', context: 'Conciliation without leverage is merely slow surrender.' }
      ]
    },
    {
      chapterTitle: 'STRATEGY II: THE GUERILLA WAR OF THE MIND',
      pageNumber: 3,
      content: [
        'As you grow older, you inevitably fall into routines. You repeat maneuvers that worked in the past. You become rigid, predictable, and defenseless against younger, more agile opponents.',
        'You must wage a merciless guerilla war against your own mind. Eliminate nostalgic attachments to past successes. What worked for you yesterday may be the exact tactical trap that kills your momentum today.',
        'Be fluid. Fluidity is not chaos; it is responsiveness to reality as it presents itself, without the filter of dogma.',
        'In martial combat as in physical transformation: when your body adapts to a routine, adaptation ceases. The Hunter must introduce deliberate volatility, varied stimulus, and relentless novelty to force perpetual evolution.'
      ],
      tacticalDoctrines: [
        'Never fight the last war: Past victories are the primary seeds of future defeats.',
        'Introduce tactical volatility to avoid systemic stagnation.'
      ],
      keyVocabulary: [
        { word: 'Dogma', definition: 'A principle or set of principles laid down by an authority as incontrovertibly true.', context: 'Break dogmatic attachment to rigid training templates.' },
        { word: 'Volatility', definition: 'Liability to change rapidly and unpredictably.', context: 'Controlled physical volatility stimulates neuroplasticity.' }
      ]
    },
    {
      chapterTitle: 'STRATEGY IV: THE DEATH-GROUND STRATEGY',
      pageNumber: 4,
      content: [
        'You are your own worst enemy. You waste precious time dreaming of the future instead of engaging in the present. Because you feel you always have choices, you never commit yourself completely to anything.',
        'The only way to rescue yourself from this internal laziness is to place yourself on "Death Ground", where your back is against the wall and you have no choice but to fight for your survival with total ferocity.',
        'Sun Tzu wrote: "Place your soldiers in positions whence there is no escape, and they will prefer death to flight. If they will face death, there is nothing they may not achieve."',
        'Hernán Cortés burned his own ships upon landing on the shores of Veracruz. His men realized: there was no retreat, no sailing home, no third option. They conquered an empire of millions because death was the only alternative to absolute victory.'
      ],
      tacticalDoctrines: [
        'Burn the ships: Eliminate exit options to access latent, superhuman reserves of will.',
        'Comfort breeds hesitation; absolute necessity breeds unhesitating execution.'
      ],
      keyVocabulary: [
        { word: 'Death-Ground', definition: 'A terrain where survival depends entirely on unrelenting struggle with zero route of retreat.', context: 'Enter every high-intensity set as if standing on death-ground.' },
        { word: 'Indolence', definition: 'Avoidance of activity or exertion; habitual laziness.', context: 'Eliminate indolence by creating immediate accountability stakes.' }
      ]
    }
  ],
  'Meditations': [
    {
      chapterTitle: 'BOOK II: ON THE RIVER GRAN, AMONG THE QUADI',
      pageNumber: 1,
      content: [
        'When you wake up in the morning, tell yourself: The people I deal with today will be meddling, ungrateful, arrogant, dishonest, jealous, and surly.',
        'They are like this because they cannot distinguish good from evil. But I have seen the beauty of good, and the ugliness of evil, and have recognized that the wrongdoer has a nature related to my own.',
        'None of them can hurt me. No one can implicate me in ugliness. Nor can I feel angry at my kinsman, or hate him.',
        'We were born to work together like feet, hands, and eyes, like the two rows of the upper and lower teeth. To obstruct each other is contrary to nature\'s law.'
      ],
      tacticalDoctrines: [
        'Premeditatio Malorum: Anticipate daily friction before encountering the world.',
        'External pettiness cannot breach the fortress of an examined consciousness.'
      ],
      keyVocabulary: [
        { word: 'Hegemonikon', definition: 'The ruling center of the soul; the rational faculty capable of sovereign judgment.', context: 'Guard the hegemonikon from irrational reactivity.' },
        { word: 'Equanimity', definition: 'Mental calmness, composure, and evenness of temper, especially in a difficult situation.', context: 'Maintain equanimity during severe muscular fatigue.' }
      ]
    },
    {
      chapterTitle: 'BOOK IV: THE INNER CITADEL',
      pageNumber: 2,
      content: [
        'People look for retreats for themselves, in the country, by the coast, or in the hills. There is nowhere that a person can find a more peaceful and trouble-free retreat than in his own mind.',
        'Constantly grant yourself this retreat, and renew yourself. Let your basic principles be brief and fundamental, the kind that at once will put an end to all grief and send you back without irritation to the life to which you must return.',
        'Remember this rule whenever anything tempts you to feel bitter: "Not this is a misfortune, but to bear this with dignity is good fortune."',
        'The universe is change; life is opinion. Your assessment of events constitutes the sole boundary of your pain.'
      ],
      tacticalDoctrines: [
        'The Inner Citadel is accessible in any room, battlefield, or crucible.',
        'Events are morally neutral; the meaning assigned to them creates strength or weakness.'
      ],
      keyVocabulary: [
        { word: 'Ataraxia', definition: 'Untroubled and tranquil mind, free from fear and perturbation.', context: 'Attain ataraxia through rigorous self-command.' },
        { word: 'Prohairesis', definition: 'The faculty of moral choice and intentional judgment.', context: 'Your prohairesis remains untouched by physical load.' }
      ]
    },
    {
      chapterTitle: 'BOOK VII: THE FORGE OF CHARACTER',
      pageNumber: 3,
      content: [
        'Look beneath the surface: do not let the specific quality or the worth of anything elude you. The impediment to action advances action. What stands in the way becomes the way.',
        'A blazing fire makes flame and brightness out of everything that is thrown into it. Feed your internal fire with every obstacle, every trial, every physical failure.',
        'Wipe out the impression. Check the impulse. Quench the desire. Keep the ruling faculty in its own power.',
        'Pain is either an evil to the body (in which case let the body say what it feels) or to the soul; but the soul can maintain its own calm and stillness, and refuse to judge pain as an evil.'
      ],
      tacticalDoctrines: [
        'The obstacle is the path: Friction is the necessary raw material for elevation.',
        'Transmute suffering into structural character.'
      ],
      keyVocabulary: [
        { word: 'Amor Fati', definition: 'Love of fate; accepting one\'s destiny as necessary and good.', context: 'Embrace amor fati during rigorous conditioning.' },
        { word: 'Transmutation', definition: 'The act of changing into a different form or higher substance.', context: 'Transmute acute fatigue into neurological resilience.' }
      ]
    }
  ],
  'Thinking, Fast and Slow': [
    {
      chapterTitle: 'PART I: TWO SYSTEMS OF THE MIND',
      pageNumber: 1,
      content: [
        'Psychologists Keith Stanovich and Richard West originally proposed the labels System 1 and System 2 to describe two modes of cognitive functioning.',
        'System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control. It detects that one object is more distant than another, or orients to the source of a sudden sound.',
        'System 2 allocates attention to the effortful mental operations that demand it, including complex computations, critical judgment, and sustained self-control.',
        'When you first attempt a strict muscle-up or handstand, System 2 is intensely engaged. Every fiber, joint angle, and scapular position requires deliberate, exhausting attention. As mastery is reached, movement patterns are downloaded into the autonomic velocity of System 1.'
      ],
      tacticalDoctrines: [
        'System 1 is fast and associative; System 2 is deliberate, analytical, but easily depleted.',
        'Elite physical performance is the conscious translation of System 2 rigor into System 1 instinct.'
      ],
      keyVocabulary: [
        { word: 'System 1', definition: 'Fast, automatic, subconscious mode of cognitive processing.', context: 'Pattern recognition in combat relies on trained System 1 heuristics.' },
        { word: 'System 2', definition: 'Slow, deliberate, effortful, and logical cognitive faculty.', context: 'Use System 2 to audit your weekly biometric trends.' }
      ]
    },
    {
      chapterTitle: 'PART I: ATTENTION AND EFFORT',
      pageNumber: 2,
      content: [
        'System 2 has limited bandwidth. Effortful mental activities disrupt one another. You cannot perform difficult mental arithmetic while sprinting at maximum capacity.',
        'Self-control and cognitive exertion draw from the same shared pool of energetic reserves. When you force yourself to maintain strict nutritional discipline all day, your capacity for evening focus is vulnerable to depletion.',
        'This phenomenon is known as ego depletion. It is not a moral failure; it is a neurochemical constraint.',
        'The Hunter designs their environment so that willpower is not squandered on trivial choices. Automate morning nutrition, eliminate junk food from proximity, and execute primary crucibles when glucose and dopamine reserves are peak.'
      ],
      tacticalDoctrines: [
        'Willpower is a finite metabolic asset, not an infinite character virtue.',
        'Architect default environments to protect System 2 bandwidth.'
      ],
      keyVocabulary: [
        { word: 'Ego Depletion', definition: 'The state where the capacity for self-regulation or willpower is impaired after exertion.', context: 'Plan high-stakes cognitive tasks before ego depletion sets in.' },
        { word: 'Cognitive Load', definition: 'The total amount of mental effort being used in the working memory.', context: 'Reduce extraneous cognitive load during heavy training.' }
      ]
    },
    {
      chapterTitle: 'PART II: HEURISTICS AND BIASES',
      pageNumber: 3,
      content: [
        'A heuristic is a simple procedure that helps find adequate, though often imperfect, answers to difficult questions. The word comes from the same root as Eureka.',
        'When faced with a complex evaluation, such as "Is my current training program optimal?", the human mind instinctively substitutes an easier question: "How does my body feel right now?"',
        'If you feel sore or fatigued, the availability heuristic tricks you into believing your training is failing. Objective telemetry (bar speed, volume load, resting heart rate) guards against this psychological deception.',
        'Never trust emotional intuition when calculating long-term progress. Let verified milestones dictate your standing.'
      ],
      tacticalDoctrines: [
        'Attribute substitution causes hunters to mistake current mood for true capability.',
        'Quantified telemetry overrides the deceptive heuristics of fatigue.'
      ],
      keyVocabulary: [
        { word: 'Heuristic', definition: 'A mental shortcut that eases the cognitive load of decision-making.', context: 'Do not rely on the availability heuristic when assessing recovery.' },
        { word: 'Substitution', definition: 'Answering an easier question in place of a difficult, analytical one.', context: 'Avoid substituting "Am I tired?" for "Did I achieve the required volume?"' }
      ]
    }
  ],
  'The Art of War': [
    {
      chapterTitle: 'CHAPTER I: LAYING PLANS',
      pageNumber: 1,
      content: [
        'The art of war is of vital importance to the State. It is a matter of life and death, a road either to safety or to ruin. Hence it is a subject of inquiry which can on no account be neglected.',
        'The moral law causes the people to be in complete accord with their ruler, so that they will follow him regardless of their lives, undismayed by any danger.',
        'Heaven signifies night and day, cold and heat, times and seasons. Earth comprises distances, great and small; danger and security; open ground and narrow passes; the chances of life and death.',
        'The Commander stands for the virtues of wisdom, sincerely, benevolence, courage and strictness.'
      ],
      tacticalDoctrines: [
        'Calculated preparation determines outcome before the first movement is initiated.',
        'Sovereignty over the internal domain precedes dominion over external forces.'
      ],
      keyVocabulary: [
        { word: 'Stratagem', definition: 'A plan or scheme, especially one used to outwit an opponent or achieve an objective.', context: 'Structure your weekly training split with tactical stratagem.' },
        { word: 'Circumspection', definition: 'The quality of being wary and unwilling to take uncalculated risks.', context: 'Apply circumspection when testing max joint loads.' }
      ]
    },
    {
      chapterTitle: 'CHAPTER III: ATTACK BY STRATAGEM',
      pageNumber: 2,
      content: [
        'In the practical art of war, the best thing of all is to take the enemy\'s country whole and intact; to shatter and destroy it is not so good.',
        'Hence to fight and conquer in all your battles is not supreme excellence; supreme excellence consists in breaking the enemy\'s resistance without fighting.',
        'The supreme art of war is to subdue the enemy without fighting. If you know the enemy and know yourself, you need not fear the result of a hundred battles.',
        'If you know yourself but not the enemy, for every victory gained you will also suffer a defeat. If you know neither the enemy nor yourself, you will succumb in every battle.'
      ],
      tacticalDoctrines: [
        'Supreme mastery accomplishes maximum systemic transformation with minimal collateral injury.',
        'Self-knowledge is the unassailable bedrock of tactical confidence.'
      ],
      keyVocabulary: [
        { word: 'Subjugation', definition: 'Bringing under complete control or governance.', context: 'Aim for complete subjugation of impulsive biological cravings.' },
        { word: 'Disparity', definition: 'A great difference or unbalance.', context: 'Exploit the disparity between your preparation and the adversary\'s neglect.' }
      ]
    }
  ]
};

export const ComprehensiveReaderModal: React.FC<ComprehensiveReaderModalProps> = ({
  book,
  isOpen,
  onClose,
  onUpdateBook,
  onLaunchQuiz
}) => {
  // Reading session state
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [readingTimerActive, setReadingTimerActive] = useState<boolean>(true);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [sessionNotes, setSessionNotes] = useState<string>('');
  const [selectedHighlight, setSelectedHighlight] = useState<string>('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Customization settings
  const [theme, setTheme] = useState<'obsidian' | 'midnight' | 'sepia' | 'carbon'>('obsidian');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [fontFamily, setFontFamily] = useState<'mono' | 'serif' | 'sans'>('serif');
  const [lineSpacing, setLineSpacing] = useState<'snug' | 'relaxed' | 'loose'>('relaxed');
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [activeSideDrawer, setActiveSideDrawer] = useState<'vocabulary' | 'notes' | 'doctrines' | null>(null);

  // Get matching canonical texts or fallback
  const pages: ChapterPage[] = CANONICAL_TEXTS[book.title] || CANONICAL_TEXTS['The 33 Strategies of War'];
  const totalPages = pages.length;
  const currentPageData = pages[currentPageIndex] || pages[0];

  // Active reading stopwatch
  useEffect(() => {
    let interval: any = null;
    if (isOpen && readingTimerActive) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, readingTimerActive]);

  // Sync session & commit reading stats
  const handleSaveAndSync = () => {
    playSound('quest_complete');
    const minutesToAdd = Math.max(1, Math.round(secondsElapsed / 60));
    const xpEarned = minutesToAdd * 2;

    const updatedKeyInsights = sessionNotes.trim()
      ? [sessionNotes.trim(), ...book.keyInsights]
      : book.keyInsights;

    const updatedBook: BookEntry = {
      ...book,
      currentPage: Math.min(book.currentPage + 1, book.totalPages),
      readingMinutesTotal: book.readingMinutesTotal + minutesToAdd,
      keyInsights: updatedKeyInsights,
      lastReadDate: new Date().toISOString().split('T')[0]
    };

    HunterStorage.addXp(xpEarned);
    onUpdateBook(updatedBook);
    setSaveSuccessMsg(`Session Saved: +${minutesToAdd}m read · +${xpEarned} XP Awarded`);
    setTimeout(() => setSaveSuccessMsg(null), 3500);
    setSessionNotes('');
  };

  const handleNextPage = () => {
    if (currentPageIndex < totalPages - 1) {
      playSound('click');
      setCurrentPageIndex((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      playSound('click');
      setCurrentPageIndex((prev) => prev - 1);
    }
  };

  if (!isOpen) return null;

  // Theme style configurations
  const themeStyles = {
    obsidian: {
      bg: 'bg-[#0B0813]',
      paper: 'bg-[#120D22] border-[#2D1D4E] text-[#F1F5F9]',
      heading: 'text-[#E0D7F5]',
      accent: '#8B5CF6',
      subtext: 'text-[#94A3B8]',
      border: 'border-[#2D1D4E]'
    },
    midnight: {
      bg: 'bg-[#0E0B19]',
      paper: 'bg-[#17102B] border-[#3C2566] text-[#F3EEFF]',
      heading: 'text-[#C084FC]',
      accent: '#A855F7',
      subtext: 'text-[#A78BFA]',
      border: 'border-[#3C2566]'
    },
    sepia: {
      bg: 'bg-[#151210]',
      paper: 'bg-[#221C17] border-[#4A3B2C] text-[#EDE0D4]',
      heading: 'text-[#D4AF37]',
      accent: '#D4AF37',
      subtext: 'text-[#C5B5A2]',
      border: 'border-[#4A3B2C]'
    },
    carbon: {
      bg: 'bg-[#0D0F14]',
      paper: 'bg-[#141822] border-[#252E3E] text-[#E2E8F0]',
      heading: 'text-[#38BDF8]',
      accent: '#38BDF8',
      subtext: 'text-[#94A3B8]',
      border: 'border-[#252E3E]'
    }
  }[theme];

  const fontSizeClass = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose'
  }[fontSize];

  const fontFamClass = {
    mono: 'font-mono',
    serif: 'font-serif',
    sans: 'font-sans'
  }[fontFamily];

  const minutesRead = Math.floor(secondsElapsed / 60);
  const secondsRemainder = secondsElapsed % 60;
  const formattedTime = `${String(minutesRead).padStart(2, '0')}:${String(secondsRemainder).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
      {/* Immersive backdrop */}
      <div className="fixed inset-0 bg-[#0B0813]/95 backdrop-blur-lg" onClick={onClose} />

      {/* Reader Master Container */}
      <div className={`relative w-full max-w-5xl h-[92vh] flex flex-col rounded-3xl border ${themeStyles.border} shadow-[0_0_60px_rgba(139,92,246,0.25)] z-10 overflow-hidden ${themeStyles.bg}`}>
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-800/80 bg-[#0B0813]/90 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E1438] transition-colors"
              title="Close Reader"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-[#D4AF37] tracking-wider">
                  [ SCHOLAR DUNGEON CODEX ]
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-xs font-mono text-slate-400">
                  Page {currentPageIndex + 1} of {totalPages}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white font-['Orbitron'] truncate max-w-[260px] sm:max-w-md">
                {book.title}
              </h2>
            </div>
          </div>

          {/* Active Timer & XP Readout */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#140D26] border border-[#2D1D4E] font-mono text-xs">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="text-white font-semibold">{formattedTime}</span>
              <button
                onClick={() => setReadingTimerActive(!readingTimerActive)}
                className="text-slate-400 hover:text-white ml-1"
                title={readingTimerActive ? 'Pause Timer' : 'Resume Timer'}
              >
                {readingTimerActive ? <Pause className="w-3.5 h-3.5 text-[#34D399]" /> : <Play className="w-3.5 h-3.5 text-[#D4AF37]" />}
              </button>
              <span className="text-[10px] text-[#A855F7] hidden sm:inline">+{Math.max(1, minutesRead * 2)} XP</span>
            </div>

            {/* Quick Action: Save Session */}
            <button
              onClick={handleSaveAndSync}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#FDE047] text-slate-950 font-mono text-xs font-bold transition-all shadow-md shadow-[#D4AF37]/20"
              title="Commit Reading Telemetry"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SYNC TELEMETRY</span>
            </button>

            {/* Focus Mode Toggle */}
            <button
              onClick={() => setIsFocusMode(!isFocusMode)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E1438] transition-colors"
              title={isFocusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
            >
              {isFocusMode ? <Minimize2 className="w-4 h-4 text-[#38BDF8]" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Customization Toolbar (hidden in Focus Mode) */}
        {!isFocusMode && (
          <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-slate-800/60 bg-[#0F0A1E]/80 text-xs shrink-0 flex-wrap gap-2">
            {/* Theme switcher */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase mr-1">Codex Theme:</span>
              {[
                { id: 'obsidian', label: 'Obsidian Void', color: '#0B0813' },
                { id: 'midnight', label: 'Midnight', color: '#17102B' },
                { id: 'sepia', label: 'Sepia Codex', color: '#221C17' },
                { id: 'carbon', label: 'Tactical', color: '#141822' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as any)}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono transition-all flex items-center gap-1.5 ${
                    theme === t.id
                      ? 'bg-[#2A1B4E] text-white border border-[#8B5CF6]/60 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full border border-slate-600" style={{ backgroundColor: t.color }} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Typography controls */}
            <div className="flex items-center gap-3">
              {/* Font Family */}
              <div className="flex items-center gap-1 bg-[#150F28] p-0.5 rounded-lg border border-[#2D1D4E]">
                <button
                  onClick={() => setFontFamily('serif')}
                  className={`px-2 py-0.5 rounded text-[11px] font-serif ${fontFamily === 'serif' ? 'bg-[#2D1D4E] text-white' : 'text-slate-400'}`}
                >
                  Serif
                </button>
                <button
                  onClick={() => setFontFamily('mono')}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono ${fontFamily === 'mono' ? 'bg-[#2D1D4E] text-white' : 'text-slate-400'}`}
                >
                  Mono
                </button>
                <button
                  onClick={() => setFontFamily('sans')}
                  className={`px-2 py-0.5 rounded text-[11px] font-sans ${fontFamily === 'sans' ? 'bg-[#2D1D4E] text-white' : 'text-slate-400'}`}
                >
                  Sans
                </button>
              </div>

              {/* Font Size */}
              <div className="flex items-center gap-1 bg-[#150F28] p-0.5 rounded-lg border border-[#2D1D4E]">
                {(['sm', 'base', 'lg', 'xl'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase ${fontSize === sz ? 'bg-[#8B5CF6] text-white font-bold' : 'text-slate-400'}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {/* Side Drawer Toggles */}
              <button
                onClick={() => setActiveSideDrawer(activeSideDrawer === 'vocabulary' ? null : 'vocabulary')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-colors ${
                  activeSideDrawer === 'vocabulary'
                    ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-white'
                    : 'bg-[#150F28] border-[#2D1D4E] text-slate-400 hover:text-white'
                }`}
              >
                <Brain className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Lexicon</span>
              </button>

              <button
                onClick={() => setActiveSideDrawer(activeSideDrawer === 'doctrines' ? null : 'doctrines')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-colors ${
                  activeSideDrawer === 'doctrines'
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-white'
                    : 'bg-[#150F28] border-[#2D1D4E] text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Doctrines</span>
              </button>
            </div>
          </div>
        )}

        {/* Notification Toast */}
        {saveSuccessMsg && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-[#34D399]/20 border border-[#34D399] text-[#34D399] font-mono text-xs flex items-center gap-2 shadow-xl animate-fade-in">
            <Check className="w-4 h-4" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Reader Center Body (Text Display + Optional Side Drawer) */}
        <div className="flex-1 overflow-hidden flex relative">
          {/* Main Reading Paper */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 md:p-12 flex justify-center">
            <div className={`max-w-2xl w-full p-6 sm:p-10 rounded-2xl border shadow-xl ${themeStyles.paper} space-y-6 self-start`}>
              {/* Chapter Header */}
              <div className="border-b border-slate-700/50 pb-4 space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                  {book.category} Pillar · Chapter {currentPageIndex + 1}
                </span>
                <h3 className={`text-xl sm:text-2xl font-bold ${themeStyles.heading} font-['Orbitron'] tracking-wide`}>
                  {currentPageData.chapterTitle}
                </h3>
              </div>

              {/* Canonical Reading Paragraphs */}
              <div className={`space-y-4 ${fontSizeClass} ${fontFamClass}`}>
                {currentPageData.content.map((paragraph, pIdx) => (
                  <p key={pIdx} className="leading-relaxed text-justify">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Highlighted Quote / Core Maxim */}
              {currentPageData.tacticalDoctrines.length > 0 && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-[#20153D]/80 to-[#150E28]/80 border-l-4 border-[#D4AF37] space-y-1 text-xs">
                  <div className="font-mono font-bold text-[#D4AF37] uppercase text-[10px] tracking-wider">
                    OPERATIONAL DOCTRINE
                  </div>
                  <div className="italic text-slate-200">
                    &quot;{currentPageData.tacticalDoctrines[0]}&quot;
                  </div>
                </div>
              )}

              {/* Direct Insight Synthesizer Box */}
              <div className="pt-4 border-t border-slate-700/50 space-y-2">
                <label className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Extract Tactical Insight from This Page</span>
                  </span>
                  <span className="text-[#34D399] text-[10px]">+10 Intellectual XP</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Formulate how this principle applies to your training, mindset, or strategy..."
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0B0813] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                  />
                  <button
                    onClick={handleSaveAndSync}
                    className="px-4 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-mono text-xs font-bold transition-all"
                  >
                    SAVE
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Side Drawer: Tactical Vocabulary & Lexicon */}
          {activeSideDrawer === 'vocabulary' && (
            <div className="w-80 border-l border-[#2D1D4E] bg-[#120D22] p-5 overflow-y-auto space-y-4 shrink-0 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#2D1D4E] pb-3">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[#38BDF8]" />
                  <span className="font-['Orbitron'] font-bold text-xs text-white">TACTICAL LEXICON</span>
                </div>
                <button
                  onClick={() => setActiveSideDrawer(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {currentPageData.keyVocabulary.map((v, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#0B0813] border border-[#2D1D4E] space-y-1.5 text-xs">
                    <div className="font-mono font-bold text-[#D4AF37] text-sm">
                      {v.word}
                    </div>
                    <div className="text-slate-300 text-[11px] leading-relaxed">
                      {v.definition}
                    </div>
                    <div className="text-[10px] text-slate-500 italic border-t border-slate-800 pt-1">
                      Hunter Context: {v.context}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Side Drawer: Strategic Doctrines */}
          {activeSideDrawer === 'doctrines' && (
            <div className="w-80 border-l border-[#2D1D4E] bg-[#120D22] p-5 overflow-y-auto space-y-4 shrink-0 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#2D1D4E] pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span className="font-['Orbitron'] font-bold text-xs text-white">TACTICAL DOCTRINES</span>
                </div>
                <button
                  onClick={() => setActiveSideDrawer(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {currentPageData.tacticalDoctrines.map((doctrine, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#0B0813] border border-[#D4AF37]/30 text-xs space-y-1 text-slate-200 leading-relaxed">
                    <span className="text-[10px] font-mono text-[#D4AF37] uppercase font-bold block">
                      Doctrine 0{idx + 1}
                    </span>
                    <span>{doctrine}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Pagination & Navigation Controls */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t border-slate-800/80 bg-[#0B0813]/90 shrink-0">
          <button
            onClick={handlePrevPage}
            disabled={currentPageIndex === 0}
            className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
              currentPageIndex === 0
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : 'bg-[#150F28] hover:bg-[#20153D] text-slate-200 border border-[#2D1D4E]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>PREV PAGE</span>
          </button>

          {/* Page Indicators */}
          <div className="flex items-center gap-2">
            {pages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => { playSound('click'); setCurrentPageIndex(idx); }}
                className={`w-6 h-6 rounded-lg text-[10px] font-mono font-bold transition-all ${
                  currentPageIndex === idx
                    ? 'bg-[#8B5CF6] text-white shadow-md shadow-[#8B5CF6]/30'
                    : 'bg-[#140D26] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* Direct Quiz launcher */}
            {onLaunchQuiz && (
              <button
                onClick={() => {
                  playSound('system_alert');
                  onLaunchQuiz();
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6] text-[#A855F7] hover:bg-[#8B5CF6] hover:text-white text-xs font-mono transition-all"
              >
                <Brain className="w-3.5 h-3.5" />
                <span>EXAMINE CHAPTER</span>
              </button>
            )}

            <button
              onClick={handleNextPage}
              disabled={currentPageIndex === totalPages - 1}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
                currentPageIndex === totalPages - 1
                  ? 'opacity-40 cursor-not-allowed text-slate-500'
                  : 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white shadow-md shadow-[#8B5CF6]/20'
              }`}
            >
              <span>NEXT PAGE</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
