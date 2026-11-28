// Gibborim Protocol — Mighty Men Archive.

export interface MightyMan {
  id: string;
  name: string;
  references: string;
  role: string;
  context: string;
  accomplishments: string[];
  qualities: string[];
  capability: string;
  lessons: string[];
  reflection: string[];
  relatedStudies: string[];
  unlockStudyId?: string;
}

export const MIGHTY_MEN: MightyMan[] = [
  {
    id: "mm_david",
    name: "David",
    references: "1 Samuel 16–31; 2 Samuel; 1 Chronicles 11–29; Psalms",
    role: "Shepherd, warrior, king, psalmist.",
    context: "Anointed as king while still a shepherd boy. Served Saul's court as musician and armor-bearer. Defeated Goliath. Fled Saul's jealousy for years. Eventually crowned king over Judah, then all Israel. Captured Jerusalem and made it his capital. Established the kingdom, planned the temple, composed many psalms.",
    accomplishments: [
      "Defeated Goliath as a youth (1 Samuel 17).",
      "Served Saul faithfully despite Saul's pursuit of his life.",
      "Unified Judah and Israel under one crown.",
      "Captured Jerusalem and established it as the capital.",
      "Trained and led the mighty men.",
      "Composed psalms that have shaped worship for three millennia.",
      "Refused to kill Saul when given the chance, twice.",
    ],
    qualities: ["Courage grounded in conviction.", "Loyalty even to a hostile king.", "Skill developed in obscurity.", "Repentance after failure.", "Worship under pressure."],
    capability: "Trained hands (sling, lyre, sword), strategic leadership, military command, poetic and musical craft. A multi-capable man whose strength was governed by (and corrected by) his worship.",
    lessons: [
      "Private preparation enables public courage.",
      "Conviction can override opportunity (refusing to kill Saul).",
      "Capability without character produces catastrophe (the Bathsheba incident).",
      "Repentance is the recovery path of the capable.",
      "Worship is not separate from warfare — it governs it.",
    ],
    reflection: [
      "What private preparation is currently forming me for a public moment?",
      "Where have I confused opportunity with permission?",
      "What capability of mine is ungoverned by character?",
      "What does repentant recovery look like for me right now?",
    ],
    relatedStudies: ["study_trained_hands", "study_david_warrior", "study_davids_mighty_men"],
    unlockStudyId: "study_david_warrior",
  },
  {
    id: "mm_benaiah",
    name: "Benaiah son of Jehoiada",
    references: "2 Samuel 23:20–23; 1 Chronicles 11:22–25; 1 Kings 1–2",
    role: "Commander of David's bodyguard; later commander of Israel's army under Solomon.",
    context: "One of David's chief mighty men. From Kabzeel. Led the third division of David's army. Famous for two extraordinary acts: pursuing a lion into a pit on a snowy day and killing it, and killing an Egyptian with the Egyptian's own spear. Appointed by Solomon over the army in place of Joab.",
    accomplishments: [
      "Killed two of Moab's best warriors.",
      "Pursued and killed a lion in a pit on a snowy day.",
      "Killed a towering Egyptian armed with a spear, using only a staff — then took the spear and killed him with it.",
      "Commanded David's personal guard (the Cherethites and Pelethites).",
      "Appointed commander of Israel's army under Solomon.",
    ],
    qualities: ["Initiative — pursued rather than waited.", "Disproportionate courage relative to odds.", "Loyalty — served both David and Solomon faithfully.", "Adaptability under abnormal conditions.", "Trained skill sufficient to disarm a superior-armed opponent."],
    capability: "Physical prowess, tactical skill, weapon mastery, initiative under threat. Capability expressed not as aggression but as the pursuit of necessary confrontation.",
    lessons: [
      "Courage sometimes requires pursuing rather than defending.",
      "Skill can overcome superior weaponry.",
      "Loyalty through regime transitions is rare and valuable.",
      "The lion on a snowy day: courage is most tested in cold, uncomfortable, abnormal conditions.",
      "Disproportionate acts of capability build disproportionate trust.",
    ],
    reflection: [
      "What 'lion in a pit on a snowy day' am I currently avoiding?",
      "Where have I waited for the threat to come to me rather than pursuing it?",
      "What skill of mine is sufficient to overcome a superior-armed opponent if I develop it?",
      "Where has my loyalty been tested through transitions?",
    ],
    relatedStudies: ["study_davids_mighty_men", "study_strong_courageous"],
    unlockStudyId: "study_davids_mighty_men",
  },
  {
    id: "mm_eleazar",
    name: "Eleazar son of Dodo",
    references: "2 Samuel 23:9–10; 1 Chronicles 11:12–14",
    role: "One of the Three — the foremost of David's mighty men.",
    context: "Eleazar was one of the Three, the highest rank among David's mighty men. In a battle with the Philistines at Pas-Dammim, Israel's army retreated. Eleazar stood alone in a field of barley and fought until his hand clamped to his sword from exhaustion. The LORD brought about a great victory that day through him.",
    accomplishments: [
      "Stood alone against the Philistines when all Israel had retreated.",
      "Fought until his hand froze to his sword.",
      "The LORD brought a great victory through his stand.",
      "Named among the Three — the foremost rank of mighty men.",
    ],
    qualities: ["Perseverance past exhaustion.", "Willingness to stand when others withdrew.", "Trained skill sufficient to outlast a force.", "Dependence on the LORD for the victory."],
    capability: "Endurance and weapon mastery past the failure point of the body. A man whose trained capacity was greater than his ability to release his own grip.",
    lessons: [
      "Sometimes the formative act is to stand when others have left.",
      "Capability can outlast the body's natural limits.",
      "Victory may be attributed to the LORD even when the labour is yours.",
      "A field of barley — ordinary ground — can be the site of extraordinary stand.",
    ],
    reflection: [
      "Where have I withdrawn when I should have stood?",
      "What ordinary field is currently my battlefield?",
      "What skill do I need to develop until my hand 'freezes' to it?",
      "Where am I crediting circumstances for what God would do through my stand?",
    ],
    relatedStudies: ["study_davids_mighty_men", "study_trained_athlete"],
  },
  {
    id: "mm_shammah",
    name: "Shammah son of Agee the Hararite",
    references: "2 Samuel 23:11–12",
    role: "One of the Three.",
    context: "When the Philistines gathered at a field of lentils, the people fled before them. Shammah stood in the middle of the field and defended it. The LORD brought about a great victory through him.",
    accomplishments: ["Stood alone to defend a field of lentils.", "Held the field against the Philistines.", "Named among the Three."],
    qualities: ["Defence of the seemingly insignificant.", "Willingness to stand alone.", "Loyalty to a small plot as though it were a kingdom.", "Dependence on the LORD for victory."],
    capability: "The capability to recognise that what is small is still worth defending. Strength not for grand theatres but for the unglamorous stand.",
    lessons: [
      "Lentils matter. The small ordinary ground is the forge of mighty character.",
      "Standing for what is undervalued is itself a mighty act.",
      "The LORD brings victory through the stand for the small thing.",
      "Capability is most tested when the stakes seem low.",
    ],
    reflection: [
      "What 'field of lentils' in my life am I currently abandoning because it seems small?",
      "Where do I wait for grand battles and miss the stands already offered?",
      "What would defending this small field look like this week?",
      "Where have I confused size of stage with significance of stand?",
    ],
    relatedStudies: ["study_davids_mighty_men"],
  },
  {
    id: "mm_josheb",
    name: "Josheb-Basshebeth (the Tachmonite)",
    references: "2 Samuel 23:8; 1 Chronicles 11:11",
    role: "Chief of the Three; head of David's mighty men.",
    context: "Named as the chief of the three foremost mighty men. In 2 Samuel he is credited with killing eight hundred men at one time. In 1 Chronicles he is called Jashobeam and credited with three hundred. The lists preserve the supremacy of his reputation. He was the first among equals in David's order.",
    accomplishments: ["Chief of the Three.", "Killed a remarkable number of enemies in a single encounter (eight hundred in 2 Samuel; three hundred in 1 Chronicles).", "Set the standard for the mighty men."],
    qualities: ["Pre-eminence in capability.", "Representative excellence — set the bar.", "Loyalty as the first among the order."],
    capability: "Extraordinary combat capability deployed in single encounters. The first among the mighty not by political position but by demonstrated capacity.",
    lessons: [
      "Excellence sets the standard for others.",
      "Pre-eminence is recognised, not claimed.",
      "Capability forms orders — others gather around demonstrated strength.",
      "The first among equals still serves the king.",
    ],
    reflection: [
      "Where am I setting the standard for those around me — and where am I avoiding it?",
      "Am I claiming pre-eminence or demonstrating it?",
      "Whose excellence has gathered me into an order?",
      "What capability would I have to develop to truly lead from the front?",
    ],
    relatedStudies: ["study_davids_mighty_men"],
  },
  {
    id: "mm_abishai",
    name: "Abishai brother of Joab son of Zeruiah",
    references: "1 Samuel 26; 2 Samuel 3, 10, 16, 18, 21, 23:18–19; 1 Chronicles 2:16, 11:20",
    role: "Commander of the Thirty; brother of Joab; nephew of David.",
    context: "Brother of Joab and Asahel, nephew of David. Famous for volunteering to kill Saul when David had the chance (David refused). Killed three hundred men in single combat. Commander of the Thirty. Rescued David from the giant Ishbi-Benob when David grew weary in battle.",
    accomplishments: [
      "Volunteered to kill Saul in his sleep — David restrained him.",
      "Killed three hundred men in single combat.",
      "Commander of the Thirty.",
      "Rescued David from the giant Ishbi-Benob.",
      "Helped defeat the Edomites in the Valley of Salt.",
    ],
    qualities: ["Courage that volunteers first.", "Loyalty to David — even against his own brother's interests at times.", "Capability sufficient to rescue the king himself.", "Restraint when commanded (he did not kill Saul)."],
    capability: "Combat prowess and personal initiative that made him the natural rescuer. Capability paired with willingness to submit his initiative to command.",
    lessons: [
      "Courage that volunteers must be governed by command.",
      "Capability can rescue those above you in rank.",
      "Restraint of a capable hand is itself a mighty act.",
      "Loyalty is tested most when your initiative would 'solve' the problem faster.",
    ],
    reflection: [
      "Where have I acted on initiative that should have been restrained?",
      "Whose leadership am I positioned to rescue — and what does godly rescue look like?",
      "Where must I wait for command when I could act?",
      "What capability of mine is most in need of restraint?",
    ],
    relatedStudies: ["study_davids_mighty_men", "study_strong_courageous"],
  },
  {
    id: "mm_asahel",
    name: "Asahel brother of Joab",
    references: "2 Samuel 2:18–24; 2 Samuel 3; 1 Chronicles 2:16, 11:26",
    role: "One of the Thirty; brother of Joab and Abishai; nephew of David.",
    context: "Asahel was 'as swift of foot as a wild gazelle.' He pursued Abner, the commander of Israel's rival faction under Ish-Bosheth, after a battle at Gibeon. Despite Abner's repeated warnings to turn aside, Asahel refused to break off the pursuit. Abner killed him with the butt of his spear. Asahel's death seeded a long enmity between Joab and Abner.",
    accomplishments: ["One of the Thirty.", "Renowned for speed — 'as a wild gazelle.'", "Selected as one of David's mighty men."],
    qualities: ["Physical capability — speed.", "Courage and persistence in pursuit.", "Youthful boldness."],
    capability: "Athletic capacity — speed — recognised and honoured by inclusion among the mighty. Yet his capability outpaced his judgment.",
    lessons: [
      "Capability without judgment can be fatal.",
      "Refusing counsel in pursuit is not courage — it is stubbornness.",
      "Even the swift must know when to break off.",
      "The mighty men included men who fell — the roster is honest about capability and its limits.",
    ],
    reflection: [
      "Where am I pursuing with capability but without counsel?",
      "Whose warning am I currently refusing to heed?",
      "What capability of mine has outpaced my judgment?",
      "Where must I break off the pursuit, even at cost to my pride?",
    ],
    relatedStudies: ["study_davids_mighty_men", "study_strong_courageous"],
  },
  {
    id: "mm_joab",
    name: "Joab son of Zeruiah",
    references: "2 Samuel 2, 3, 8, 10–11, 14, 18, 20, 24; 1 Kings 1–2; 1 Chronicles 2:16, 11:6",
    role: "Commander of David's army; nephew of David.",
    context: "Joab was David's commander throughout his reign. Brilliant, ruthless, loyal and disloyal in turn. Captured Jerusalem for David. Killed Abner in revenge for Asahel. Killed Absalom against David's explicit command. Killed Amasa. Conspired with Adonijah against Solomon, and was executed by Benaiah at Solomon's command. Joab is the Bible's clearest portrait of capability ungoverned by character.",
    accomplishments: [
      "Commander of David's army throughout his reign.",
      "Captured Jerusalem for David.",
      "Won numerous military victories.",
      "Skilled strategist and political operator.",
    ],
    qualities: ["Capability: military, strategic, political.", "Loyalty (in his own fashion) to David.", "Ruthlessness that ultimately consumed him.", "Disobedience when his judgment differed from command."],
    capability: "One of the most capable men in the Old Testament — and one of the most condemned. His hands were trained; his character was not.",
    lessons: [
      "Capability without character destroys the capable.",
      "Brilliance is not the same as faithfulness.",
      "Even great service does not license great disobedience.",
      "The Bible records mighty men honestly — including their fall.",
      "Trained hands (Psalm 144:1) require governed hearts.",
    ],
    reflection: [
      "Where am I excelling in capability while my character is eroding?",
      "What disobedience am I justifying by my service?",
      "Whose command am I overriding because I 'know better'?",
      "What would repentance look like for me before the end Joab reached?",
    ],
    relatedStudies: ["study_davids_mighty_men", "study_strength_directed", "study_trained_athlete"],
  },
];

export const MIGHTY_MEN_BY_ID: Record<string, MightyMan> = Object.fromEntries(
  MIGHTY_MEN.map((m) => [m.id, m]),
);
