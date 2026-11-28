// Gibborim Protocol — Scripture Codex.

export interface ScriptureStudy {
  id: string;
  collection: string;
  reference: string;
  passage: string;
  context: string;
  wordStudy?: { term: string; original: string; meaning: string }[];
  principle: string;
  application: string;
  reflection: string[];
  commitment: string;
  relatedDimensions: string[];
}

export const SCRIPTURE_STUDIES: ScriptureStudy[] = [
  {
    id: "study_trained_hands",
    collection: "The Trained Hands",
    reference: "Psalm 144:1",
    passage: "Blessed be the LORD my strength, which teacheth my hands to war, and my fingers to fight.",
    context: "A psalm of David. The warrior-king attributes both the strength and the skill of his hands to the LORD. Strength and trained ability are held together: raw power is not enough; God Himself is the instructor. The verse frames physical capability as something developed under divine tuition, not merely possessed.",
    wordStudy: [
      { term: "strength", original: "Hebrew: צוּר (tsur) — rock, fortress", meaning: "God as the unshakeable source of strength, not merely a supplier of it." },
      { term: "teacheth", original: "Hebrew: לָמַד (lamad) — to instruct, to goad", meaning: "Active, disciplined instruction. The same root used for training disciples and animals. Skill developed through repeated, guided practice." },
    ],
    principle: "Strength and trained ability are distinct. Strength is the raw material; trained hands are strength directed by instruction toward a purpose. God teaches the hands — capability is developed, not merely given.",
    application: "Treat training as instruction, not expression. Practise skills deliberately under a method, not merely exerting effort. Receive that capability is stewardship — your hands are taught for a purpose beyond themselves.",
    reflection: [
      "What is the relationship between possessing strength and having trained ability?",
      "Where am I exerting effort without receiving instruction?",
      "How can capability be developed responsibly, as one accountable for it?",
      "What purpose are my hands being trained for?",
    ],
    commitment: "Identify one skill you are currently developing. Adopt a specific instruction method for the next 30 days — coach, program, or curriculum — rather than mere repetition.",
    relatedDimensions: ["dim_strength", "dim_skill"],
  },
  {
    id: "study_wall_leaper",
    collection: "The Wall-Leaper",
    reference: "Psalm 18:29",
    passage: "For by thee I have run through a troop; and by my God have I leaped over a wall.",
    context: "Psalm 18 is David's song of deliverance after the LORD rescued him from his enemies and from the hand of Saul. The verse uses military imagery — breaking through a troop, leaping a wall — to describe extraordinary capacity that comes by God's enablement. The imagery is metaphor for overcoming obstacles that exceed normal human capacity.",
    wordStudy: [
      { term: "leaped", original: "Hebrew: דָּלַג (dalag) — to spring over, leap", meaning: "Used elsewhere of a gazelle or warrior clearing an obstacle. Implies agility and capacity that surpasses ordinary limits." },
    ],
    principle: "Extraordinary capacity — the ability to overcome what should stop you — comes by God. Preparation and reliance on God coexist: David was a trained warrior, yet attributed the leaping to God. Capacity beyond the ordinary is received, not self-generated.",
    application: "Train and prepare fully, then recognise that overcoming the wall is not merely technique. Identify obstacles you are facing that exceed your current capacity. Combine deliberate preparation with dependent confidence.",
    reflection: [
      "What does the imagery of running through a troop and leaping a wall communicate about capacity?",
      "How do preparation and reliance on God coexist in this verse?",
      "What obstacles are you currently developing the capacity to overcome?",
      "Where have you confused self-sufficiency with strength?",
    ],
    commitment: "Identify one 'wall' in your life right now. Develop a 30-day preparation plan that addresses it, while explicitly acknowledging your dependence on God for the overcoming.",
    relatedDimensions: ["dim_strength", "dim_courage", "dim_resilience"],
  },
  {
    id: "study_david_warrior",
    collection: "David the Warrior",
    reference: "1 Samuel 17",
    passage: "Then said David to the Philistine, Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts, the God of the armies of Israel, whom thou hast defied. ... And David put his hand in his bag, and took thence a stone, and slang it, and smote the Philistine in his forehead, that the stone sunk into his forehead; and he fell upon his face to the ground.",
    context: "The account of David and Goliath. David is not yet king; he is a young shepherd delivering provisions to his brothers. Goliath, the Philistine champion, has taunted Israel's army for forty days. David's response combines: (1) faith in God's honour, (2) preparation developed in obscurity (he had killed lion and bear while shepherding), (3) skill with the sling, (4) refusal of Saul's armour in favour of tested tools, and (5) decisive action under immense pressure.",
    principle: "Courage is built in private before it is required in public. Faith does not bypass preparation — David's hand had been trained (Psalm 144:1) before Goliath appeared. Skill, conviction, and dependence on God together produce the capacity to face what others will not.",
    application: "Do not despise private preparation — it is the training ground for public courage. Develop specific skills to a level of proficiency before the moment requires them. When facing a formidable challenge, name the conviction that grounds you and act with what your hands already know.",
    reflection: [
      "What private 'shepherding' is currently preparing you for a public confrontation?",
      "What skill are you developing that may one day be the sling?",
      "What conviction would you name if a 'Goliath' appeared tomorrow?",
      "Where have you waited for courage instead of building it?",
    ],
    commitment: "Identify one 'lion or bear' — a private challenge you are currently facing faithfully. Record what skill and conviction it is building in you for a future public moment.",
    relatedDimensions: ["dim_courage", "dim_skill", "dim_leadership"],
  },
  {
    id: "study_davids_mighty_men",
    collection: "David's Mighty Men",
    reference: "2 Samuel 23:8–39; 1 Chronicles 11",
    passage: "These be the names of the mighty men whom David had: ... Josheb-Basshebeth... Eleazar... Shammah... Benaiah... Abishai... Asahel... Each distinguished by exceptional acts of courage, initiative, loyalty and collective responsibility.",
    context: "A roster of David's most renowned warriors. The list preserves specific acts: Eleazar standing alone in a barley field when the rest of Israel fled; Shammah defending a plot of lentils; Benaiah pursuing a lion into a pit on a snowy day and killing it. The passage is not a glorification of violence — it is a record of men whose character produced extraordinary deeds under pressure, in loyalty to their king and responsibility for their people.",
    principle: "Exceptional capability is not isolated; it forms in community under loyalty. Mighty men are made through repeated acts of courage, initiative, and responsibility in service of something larger than themselves. Individual excellence serves collective strength.",
    application: "Pursue capability not for its own sake but in service of those you are responsible to. Recognise the small, unglamorous stands (a field of lentils, a pit on a snowy day) as the forge of mighty character. Build loyalty to those you serve under.",
    reflection: [
      "What 'field of barley' or 'plot of lentils' am I currently being asked to stand in?",
      "Where have I waited for heroic moments rather than being faithful in ordinary ones?",
      "Whose am I — who am I loyal to, and who is counting on me?",
      "What initiative have I been avoiding because it is unglamorous?",
    ],
    commitment: "Identify one ordinary, unglamorous responsibility you have been neglecting. Take one decisive action on it this week. Record what you learn about character formation through it.",
    relatedDimensions: ["dim_courage", "dim_leadership", "dim_resilience"],
  },
  {
    id: "study_strong_courageous",
    collection: "The Strong and Courageous",
    reference: "Joshua 1:6–9",
    passage: "Be strong and of a good courage: for unto this people shalt thou divide for an inheritance the land, which I sware unto their fathers to give them. Only be thou strong and very courageous, that thou mayest observe to do according to all the law... This book of the law shall not depart out of thy mouth... Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
    context: "Moses has died. Joshua is commissioned to lead Israel across the Jordan into the promised land. Three times in four verses the LORD commands him to be strong and courageous. The command is grounded in: (1) the promise (the land will be given), (2) the instruction (observe the law), and (3) the presence (the LORD is with you). Strength and courage are not generated; they are commanded and grounded.",
    wordStudy: [
      { term: "strong", original: "Hebrew: חָזַק (chazaq) — to be strong, to seize, to hold firm", meaning: "Active grip, not passive strength. To hold fast." },
      { term: "courageous", original: "Hebrew: אָמַץ (amats) — to be alert, courageous, established", meaning: "Resolved, firm, confirmed. The courage of settled conviction, not momentary bravery." },
    ],
    principle: "Strength and courage are commanded, not merely inspired. They rest on three foundations: promise (what God has committed), instruction (what God has commanded), and presence (God Himself with you). Courage without these foundations is bravado.",
    application: "Receive strength and courage as commands, not feelings. Ground them in what has been promised, what has been instructed, and who is with you. Act on the command rather than waiting for the emotion.",
    reflection: [
      "What is the command I am currently evading because I do not feel courageous?",
      "What promise, instruction, and presence ground my courage right now?",
      "Where am I waiting for the feeling when the command is already given?",
      "What would acting on the command — rather than the emotion — change this week?",
    ],
    commitment: "Identify one situation where you have been waiting to feel ready. Write the command (be strong and courageous), the promise that grounds it, the instruction to obey, and one action you will take this week.",
    relatedDimensions: ["dim_courage", "dim_leadership", "dim_self_control"],
  },
  {
    id: "study_trained_athlete",
    collection: "The Trained Athlete",
    reference: "2 Timothy 2:1–7",
    passage: "Thou therefore, my son, be strong in the grace that is in Christ Jesus. ... Thou therefore endure hardness, as a good soldier of Jesus Christ. No man that warreth entangleth himself with the affairs of this life; that he may please him who hath chosen him to be a soldier. And if a man also strive for masteries, yet is he not crowned, except he strive lawfully. ... Consider what I say; and the Lord give thee understanding in all things.",
    context: "Paul writing to Timothy, his protégé. Paul uses three images — the soldier, the athlete, the farmer — to describe disciplined Christian life. The athlete image is explicit: striving for mastery requires striving lawfully (within the rules of the sport). The crown is reserved for the lawful competitor. Discipline, endurance, and rule-bound training are not optional.",
    principle: "Mastery requires lawful striving — disciplined training within the constraints of the craft. The athlete who ignores the rules forfeits the crown even if he wins. Endurance is not optional; it is constitutive of the calling. Discipline is the form of grace, not its substitute.",
    application: "Train within the rules of your craft — proper form, recovery, progression, ethics. Do not look for shortcuts that bypass lawful striving. Treat hardness as the curriculum, not as obstacle.",
    reflection: [
      "Where am I striving unlawfully — shortcuts, corner-cutting, ego?",
      "What 'rules of the sport' am I currently ignoring?",
      "What hardness am I treating as interruption rather than curriculum?",
      "How does discipline relate to grace in my life right now?",
    ],
    commitment: "Identify one 'rule of the sport' you have been violating in your training, work, or character. Commit to lawful striving in that area for 30 days. Record what changes.",
    relatedDimensions: ["dim_endurance", "dim_skill", "dim_self_control"],
  },
  {
    id: "study_strength_directed",
    collection: "Strength Directed Toward Others",
    reference: "Romans 15:1–2",
    passage: "We then that are strong ought to bear the infirmities of the weak, and not to please ourselves. Let every one of us please his neighbour for his good to edification.",
    context: "Paul addressing a conflict in the Roman church between 'strong' and 'weak' believers (likely over food laws and observance of days). His instruction to the strong is striking: they are to bear the weaknesses of the weak, not please themselves. Strength is not liberty to do as one pleases; it is capacity to bear another's burden. The direction of strength is outward, toward the edification of others.",
    principle: "Strength is not for self-pleasing; it is for bearing the weaknesses of others. The strong have a responsibility that the weak do not — to use their capacity to build up rather than to demand their rights. Power directed toward service is the biblical form of strength.",
    application: "Do not use capability as a claim on liberty; use it as a commission to serve. Where you are stronger — physically, in skill, in maturity — bear the weakness of those who are not yet. Build them up rather than demanding they meet your standard.",
    reflection: [
      "Where am I using strength to please myself rather than bear another's weakness?",
      "Whose weakness am I currently positioned to bear?",
      "What would it look like to use my capability for edification rather than liberty?",
      "Where have I confused rights with responsibility?",
    ],
    commitment: "Identify one person whose weakness you are positioned to bear. Take one specific action this week that uses your strength for their edification, not your preference.",
    relatedDimensions: ["dim_leadership", "dim_self_control", "dim_strength"],
  },
];

export const SCRIPTURE_BY_ID: Record<string, ScriptureStudy> = Object.fromEntries(
  SCRIPTURE_STUDIES.map((s) => [s.id, s]),
);
