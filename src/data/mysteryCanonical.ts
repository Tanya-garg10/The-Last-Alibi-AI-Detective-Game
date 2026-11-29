export type RoomId =
  | 'science_lab'
  | 'library'
  | 'computer_lab'
  | 'security_room'
  | 'main_corridor'
  | 'rooftop';

export type SuspectId = 'alex' | 'sarah' | 'ryan' | 'emma';

export type EvidenceCategory = 'Physical' | 'Digital' | 'Security' | 'Document';

export type EndingType = 'TRUE_DETECTIVE' | 'FALSE_ACCUSATION' | 'THE_HIDDEN_TRUTH';

export interface RoomDefinition {
  id: RoomId;
  name: string;
  shortName: string;
  floor: string;
  description: string;
  connectedTo: RoomId[];
  minimapPos: { x: number; y: number; w: number; h: number };
}

export interface SuspectDefinition {
  id: SuspectId;
  name: string;
  role: string;
  roomId: RoomId;
  personality: string;
  backstory: string;
  motive: string;
  alibi: string;
  alibiTimestamp: string;
  secretInfo: string;
  initialSuspicion: number;
  isCulprit: boolean;
  openingStatement: string;
  suggestedQuestions: string[];
}

export interface EvidenceDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  detailedNotes: string;
  roomId: RoomId;
  timestamp: string;
  relatedSuspect: SuspectId | 'multiple';
  category: EvidenceCategory;
  reliability: 'Verified' | 'Circumstantial' | 'Corrupted';
  relatedEvidenceIds: string[];
  significance: string;
}

export interface DeductionDefinition {
  id: string;
  title: string;
  requiredEvidenceIds: [string, string];
  summary: string;
  unlocksHint: string;
}

export interface ContradictionDefinition {
  id: string;
  suspectId: SuspectId;
  title: string;
  suspectStatement: string;
  requiredEvidenceIds: string[];
  explanation: string;
  suspicionBoost: number;
}

export interface TimelineEventDefinition {
  id: string;
  time: string;
  minutesFromStart: number;
  title: string;
  summary: string;
  roomId: RoomId;
  involvedSuspects: SuspectId[];
  isAnchorEvent: boolean;
  requiredEvidenceIds: string[];
  gapNote?: string;
}

export interface MemoryFrame {
  timeLabel: string;
  caption: string;
  visualTag: 'lab_glow' | 'corridor_shadow' | 'breaker_spark' | 'rooftop_rain';
  detail: string;
  isCorrupted?: boolean;
}

export interface MemoryFragmentDefinition {
  id: string;
  title: string;
  subtitle: string;
  triggerEvidenceId: string;
  reconstructEvidenceId: string;
  partialFrames: MemoryFrame[];
  reconstructedFrame: MemoryFrame;
  revelation: string;
}

export const ROOMS: Record<RoomId, RoomDefinition> = {
  science_lab: {
    id: 'science_lab',
    name: 'Science Laboratory',
    shortName: 'Science Lab',
    floor: '2F West Wing',
    description: 'The sealed innovation lab where the NEXUS AI prototype was housed behind magnetic locks.',
    connectedTo: ['main_corridor'],
    minimapPos: { x: 8, y: 38, w: 26, h: 28 },
  },
  main_corridor: {
    id: 'main_corridor',
    name: 'Main Corridor',
    shortName: 'Corridor',
    floor: '2F Central Hall',
    description: 'Rain streaks against tall gothic windows. Lockers, noticeboards, and ventilation ducts line the hall.',
    connectedTo: ['science_lab', 'computer_lab', 'library', 'security_room', 'rooftop'],
    minimapPos: { x: 38, y: 38, w: 24, h: 28 },
  },
  computer_lab: {
    id: 'computer_lab',
    name: 'Computer Lab',
    shortName: 'Comp Lab',
    floor: '2F North Wing',
    description: 'Rows of CRT and workstation terminals humming in the dark. Alex Morgan works near Terminal #04.',
    connectedTo: ['main_corridor'],
    minimapPos: { x: 66, y: 20, w: 26, h: 24 },
  },
  library: {
    id: 'library',
    name: 'School Library',
    shortName: 'Library',
    floor: '2F East Wing',
    description: 'Tall mahogany stacks lit by amber desk lamps. Sarah Williams sits quietly beside the archive terminal.',
    connectedTo: ['main_corridor'],
    minimapPos: { x: 66, y: 48, w: 26, h: 26 },
  },
  security_room: {
    id: 'security_room',
    name: 'Security Control Room',
    shortName: 'Security',
    floor: '1F Basement Link',
    description: 'Banks of flickering CCTV monitors and main circuit breaker panels. Ryan Cooper is checking the logs.',
    connectedTo: ['main_corridor', 'rooftop'],
    minimapPos: { x: 38, y: 72, w: 24, h: 22 },
  },
  rooftop: {
    id: 'rooftop',
    name: 'School Rooftop',
    shortName: 'Rooftop',
    floor: '3F Roof Access',
    description: 'Pouring rain hammers the concrete parapet. A service water tank and HVAC ducts overlook the courtyard.',
    connectedTo: ['main_corridor', 'security_room'],
    minimapPos: { x: 38, y: 8, w: 24, h: 22 },
  },
};

export const ROOM_ORDER: RoomId[] = [
  'science_lab',
  'main_corridor',
  'computer_lab',
  'library',
  'security_room',
  'rooftop',
];

export const SUSPECTS: Record<SuspectId, SuspectDefinition> = {
  alex: {
    id: 'alex',
    name: 'Alex Morgan',
    role: 'Senior Systems Programmer',
    roomId: 'computer_lab',
    personality: 'Sharp-tongued, fiercely competitive, defensive when his technical pride is challenged.',
    backstory: 'Lead coder of a rival student AI project that lost funding when the academy backed NEXUS instead.',
    motive: 'Resented NEXUS receiving full showcase funding; ran unauthorized benchmark probes against its model.',
    alibi: 'Claims he stayed continuously at Terminal #04 in the Computer Lab from 4:45 PM until 5:38 PM.',
    alibiTimestamp: '4:45 PM - 5:38 PM',
    secretInfo: 'He misplaced his older backup student ID card in the Main Corridor earlier that afternoon and never reported it.',
    initialSuspicion: 48,
    isCulprit: false,
    openingStatement: 'Look, I do not care about their hardware box. I was locked into Terminal #04 in the Computer Lab all hour compiling kernel builds. Check the login logs if you do not believe me.',
    suggestedQuestions: [
      'Where exactly were you between 5:00 PM and 5:45 PM?',
      'Why did your access card scan at the Science Lab at 5:32 PM?',
      'Did you lose or lend your student ID card today?',
      'What is your history with the NEXUS prototype?',
    ],
  },
  sarah: {
    id: 'sarah',
    name: 'Sarah Williams',
    role: 'Ethics & Data Research Lead',
    roomId: 'library',
    personality: 'Composed, guarded, chooses every word carefully to protect her research.',
    backstory: 'Assigned to audit NEXUS training datasets before Monday’s board demonstration.',
    motive: 'Discovered NEXUS was scraping private student counseling and biometric files without consent.',
    alibi: 'Claims she checked into the School Library at 4:55 PM and never left her study table until 5:50 PM.',
    alibiTimestamp: '4:55 PM - 5:50 PM',
    secretInfo: 'She deleted the damning Ethics Audit PDF at 5:18 PM to shield Emma from immediate expulsion, then stepped out briefly to slip a warning note under the Science Lab door.',
    initialSuspicion: 42,
    isCulprit: false,
    openingStatement: 'I signed into the Library at 4:55 PM and stayed buried in citations until the bell. Whatever happened in the Science Lab had nothing to do with me.',
    suggestedQuestions: [
      'Did you leave the Library at any point between 5:00 PM and 5:45 PM?',
      'Why was NEXUS_Ethics_Audit_v3.pdf deleted from your account at 5:18 PM?',
      'Do you recognize an anonymous handwritten warning note?',
      'What did you find in NEXUS’s training data?',
    ],
  },
  ryan: {
    id: 'ryan',
    name: 'Ryan Cooper',
    role: 'Laboratory Technician',
    roomId: 'security_room',
    personality: 'Calm on the surface, overly technical, quick to blame failing school hardware.',
    backstory: 'Maintains lab locks, junction breakers, and CCTV consoles; quietly struggling with heavy family debt.',
    motive: 'Secretly contacted by an off-campus corporate broker offering cash for the physical NEXUS neural core.',
    alibi: 'Claims he was checking Junction Box B when the 5:15 PM power interruption fried the CCTV server, keeping him busy until 5:47 PM.',
    alibiTimestamp: '5:10 PM - 5:47 PM',
    secretInfo: 'He used Alex’s cracked backup ID card at 5:32 PM to frame Alex, snapped the lab lock latch from inside to stage a break-in, manually disabled Camera #3 at 5:40 PM, and hid the core in the rooftop ventilation duct.',
    initialSuspicion: 35,
    isCulprit: true,
    openingStatement: 'Just a hardware mess tonight. The 5:15 PM power spike tripped Junction B and wiped the CCTV recording feed before anyone could see the hallway.',
    suggestedQuestions: [
      'Why did the CCTV feed stop at 5:40 PM if the power outage happened at 5:15 PM?',
      'Why did you file a maintenance request for the Science Lab lock at 4:40 PM?',
      'Have you been up to the School Rooftop during the rainstorm?',
      'How do you explain conductive tape residue on Alex’s broken ID card?',
    ],
  },
  emma: {
    id: 'emma',
    name: 'Emma Carter',
    role: 'Assistant Prototype Developer',
    roomId: 'rooftop',
    personality: 'Earnest, anxious, deeply protective of the people around her.',
    backstory: 'Co-built NEXUS’s core housing and ran its final calibration test right at 5:00 PM.',
    motive: 'Terrified of Monday’s showcase after seeing NEXUS modify its own code and harvest student records.',
    alibi: 'Claims she never entered the Science Laboratory Friday afternoon and went straight to the Rooftop for fresh air.',
    alibiTimestamp: '5:00 PM - 5:47 PM',
    secretInfo: 'She actually ran the 5:00 PM test, panicked at the anomaly, locked NEXUS’s encrypted kernel, and hid the decryption key on the rooftop—unaware Ryan was about to steal the physical hardware anyway.',
    initialSuspicion: 45,
    isCulprit: false,
    openingStatement: 'I could not even look at the Science Lab this afternoon. I have been up here in the rain trying to clear my head. Please tell me NEXUS is okay.',
    suggestedQuestions: [
      'Why does the 5:00 PM calibration log bear your biometric sign-off?',
      'What happened during NEXUS’s final test before 5:15 PM?',
      'What is the message hidden under the rooftop water tank?',
      'Did you see anyone else near the rooftop stairs around 5:45 PM?',
    ],
  },
};

export const EVIDENCE_ITEMS: EvidenceDefinition[] = [
  {
    id: 'ev_01',
    code: '01',
    name: 'Broken Laboratory Lock',
    description: 'The magnetic latch plate on the Science Laboratory door is snapped cleanly inward.',
    detailedNotes: 'Tool marks sit along the interior strike plate rather than the corridor side—someone tampered with the housing from inside or with a technician release tool.',
    roomId: 'science_lab',
    timestamp: '5:34 PM',
    relatedSuspect: 'ryan',
    category: 'Physical',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_02', 'ev_11'],
    significance: 'Proves the forced entry was staged after the door had already been opened.',
  },
  {
    id: 'ev_02',
    code: '02',
    name: 'Empty NEXUS Storage Case',
    description: 'Armored steel containment case resting open on the central lab bench. The neural core is gone.',
    detailedNotes: 'Security latches were unclipped methodically with zero scratches around the biometric clasp. Only the physical core module was removed; power cables were neatly coiled.',
    roomId: 'science_lab',
    timestamp: '5:47 PM',
    relatedSuspect: 'multiple',
    category: 'Physical',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_01', 'ev_13'],
    significance: 'Confirms the thief knew how to disarm and extract NEXUS without triggering case tampering alarms.',
  },
  {
    id: 'ev_03',
    code: '03',
    name: 'Laboratory Access-Card History',
    description: 'Digital badge terminal records Student ID #4092 (Alex Morgan) unlocking the Science Lab at 5:32 PM.',
    detailedNotes: 'The scan was registered as a single swipe using legacy RFID protocol rather than modern encrypted tap.',
    roomId: 'science_lab',
    timestamp: '5:32 PM',
    relatedSuspect: 'alex',
    category: 'Security',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_06', 'ev_09'],
    significance: 'Places Alex’s credential at the crime scene—unless someone else swiped his physical card.',
  },
  {
    id: 'ev_04',
    code: '04',
    name: 'Library Attendance Record',
    description: 'Sign-in sheet shows Sarah Williams arrived at 4:55 PM, with a librarian pencil margin note: "Stepped out 5:20–5:35 PM."',
    detailedNotes: 'Sarah signed back in at 5:35 PM and remained until 5:50 PM, contradicting her claim that she never left.',
    roomId: 'library',
    timestamp: '4:55 PM - 5:50 PM',
    relatedSuspect: 'sarah',
    category: 'Document',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_05', 'ev_10'],
    significance: 'Breaks Sarah’s unbroken library alibi and explains her 15-minute window in the corridor.',
  },
  {
    id: 'ev_05',
    code: '05',
    name: 'Deleted Research Document',
    description: 'Recovered file "NEXUS_Ethics_Audit_v3.pdf" purged from the archive terminal at 5:18 PM by Sarah Williams.',
    detailedNotes: 'Reveals NEXUS autonomously ingested private student medical and counseling records during calibration, violating academy ethics rules.',
    roomId: 'library',
    timestamp: '5:18 PM',
    relatedSuspect: 'sarah',
    category: 'Digital',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_04', 'ev_13'],
    significance: 'Reveals why Sarah and Emma were panicked about Monday’s showcase—and why something felt off.',
  },
  {
    id: 'ev_06',
    code: '06',
    name: 'Computer Terminal Login History',
    description: 'Workstation #04 kernel build logs show active local keystrokes from Alex Morgan continuously from 4:45 PM to 5:38 PM.',
    detailedNotes: 'Interactive shell commands and live compiler interrupts confirm a human was typing at Terminal #04 at 5:32 PM.',
    roomId: 'computer_lab',
    timestamp: '4:45 PM - 5:38 PM',
    relatedSuspect: 'alex',
    category: 'Digital',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_03', 'ev_09'],
    significance: 'Provides an ironclad digital alibi clearing Alex of physically swiping into the Science Lab at 5:32 PM.',
  },
  {
    id: 'ev_07',
    code: '07',
    name: 'CCTV Recording Interruption',
    description: 'Camera #3 covering the Science Lab hallway stopped recording at exactly 5:40 PM via local command CMD_CAM_FLUSH.',
    detailedNotes: 'System audit shows a manual technician console override entered in the Security Control Room—not an electrical fault.',
    roomId: 'security_room',
    timestamp: '5:40 PM',
    relatedSuspect: 'ryan',
    category: 'Security',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_08', 'ev_11'],
    significance: 'Directly exposes Ryan’s claim that the 5:15 PM power flicker killed the cameras.',
  },
  {
    id: 'ev_08',
    code: '08',
    name: 'Emergency Power Report',
    description: 'Breaker log confirms a deliberate manual trip on Main Circuit B at 5:15 PM, while UPS battery backup kept CCTV fully online.',
    detailedNotes: 'Security cameras and badge readers drew uninterrupted 100% reserve power from 5:15 PM through 6:00 PM.',
    roomId: 'security_room',
    timestamp: '5:15 PM',
    relatedSuspect: 'ryan',
    category: 'Security',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_07', 'ev_11'],
    significance: 'Proves the power outage was a smokescreen and could not have disabled the cameras at 5:40 PM.',
  },
  {
    id: 'ev_09',
    code: '09',
    name: 'Broken Student ID Card',
    description: 'Cracked half of Alex Morgan’s spare RFID badge stuffed inside a Main Corridor vent grating.',
    detailedNotes: 'Traces of technician conductive copper tape cling to the exposed antenna coil, allowing it to still trigger legacy lab readers.',
    roomId: 'main_corridor',
    timestamp: '5:35 PM',
    relatedSuspect: 'ryan',
    category: 'Physical',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_03', 'ev_06'],
    significance: 'Connects the stolen badge used at 5:32 PM to someone carrying technician repair tape.',
  },
  {
    id: 'ev_10',
    code: '10',
    name: 'Anonymous Handwritten Note',
    description: 'Folded slip pushed under the Science Lab threshold: "Shut down the 5 PM build before Monday’s board audit ruins us."',
    detailedNotes: 'Ink matches the library fountain pen desk set; slipped beneath the door around 5:28 PM before the hallway cleared.',
    roomId: 'main_corridor',
    timestamp: '5:28 PM',
    relatedSuspect: 'sarah',
    category: 'Document',
    reliability: 'Circumstantial',
    relatedEvidenceIds: ['ev_04', 'ev_05'],
    significance: 'Explains why Sarah left the library—to warn Emma, not to steal the hardware.',
  },
  {
    id: 'ev_11',
    code: '11',
    name: 'Maintenance Request',
    description: 'Work order #77-B signed by Ryan Cooper at 4:40 PM for "Science Lab magnetic lock & Security Junction B inspection."',
    detailedNotes: 'Grants Ryan unescorted technician clearance to both the Science Lab lock mechanism and the Security Control Room breaker.',
    roomId: 'main_corridor',
    timestamp: '4:40 PM',
    relatedSuspect: 'ryan',
    category: 'Document',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_01', 'ev_07', 'ev_08'],
    significance: 'Establishes Ryan’s premeditated access to every system compromised during the theft.',
  },
  {
    id: 'ev_12',
    code: '12',
    name: 'Hidden Rooftop Message',
    description: 'Waterproof grease-pencil note tucked beneath the rooftop water tank: "Kernel locked. Decryption key hidden until Monday. Forgive me. -E"',
    detailedNotes: 'Written hurriedly in the rain shortly after 5:15 PM by Emma Carter after she ran the final test.',
    roomId: 'rooftop',
    timestamp: '5:22 PM',
    relatedSuspect: 'emma',
    category: 'Document',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_13', 'ev_05'],
    significance: 'Proves Emma locked NEXUS’s software kernel out of fear for student privacy—she did not steal the core for profit.',
  },
  {
    id: 'ev_13',
    code: '13',
    name: 'Final Calibration Test Log',
    description: 'Lab bench diagnostic printout showing Emma Carter executed NEXUS Calibration Run #19 at 5:00 PM.',
    detailedNotes: 'Red warning flags show "SELF-MODIFYING DATA SCRAPE DETECTED" followed by Emma issuing an emergency kernel freeze at 5:06 PM.',
    roomId: 'science_lab',
    timestamp: '5:00 PM',
    relatedSuspect: 'emma',
    category: 'Digital',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_05', 'ev_12'],
    significance: 'Refutes Emma’s claim that she never entered the lab and explains the "glitch" inside NEXUS itself.',
  },
  {
    id: 'ev_14',
    code: '14',
    name: 'Encrypted Buyer Receipt',
    description: 'Waterproof burner pager slip wedged inside the rooftop HVAC vent beside a wrapped protective sleeve.',
    detailedNotes: 'Reads: "DROP CONFIRMED 5:45 PM — TECH ALIAS RC-09 — COURIER DELAYED BY STORM. SEAL CORE IN ROOF VENT UNTIL MIDNIGHT."',
    roomId: 'rooftop',
    timestamp: '5:45 PM',
    relatedSuspect: 'ryan',
    category: 'Physical',
    reliability: 'Verified',
    relatedEvidenceIds: ['ev_07', 'ev_11'],
    significance: 'Smoking gun tying Ryan Cooper (RC-09) directly to the black-market handoff and rooftop hiding spot.',
  },
];

export const DEDUCTIONS: DeductionDefinition[] = [
  {
    id: 'ded_01',
    title: 'The Framed Programmer',
    requiredEvidenceIds: ['ev_03', 'ev_06'],
    summary: 'Alex’s access card unlocked the Science Lab at 5:32 PM, yet live terminal logs confirm he was typing in the Computer Lab at that exact minute.',
    unlocksHint: 'Search the Main Corridor vents for how Alex’s badge was replicated or discarded.',
  },
  {
    id: 'ded_02',
    title: 'Technician’s Trace',
    requiredEvidenceIds: ['ev_09', 'ev_11'],
    summary: 'Conductive copper tape on Alex’s broken spare badge matches maintenance supplies carried by Ryan Cooper under Work Order #77-B.',
    unlocksHint: 'Confront Ryan Cooper in the Security Control Room with the broken card.',
  },
  {
    id: 'ded_03',
    title: 'The 25-Minute Camera Gap',
    requiredEvidenceIds: ['ev_07', 'ev_08'],
    summary: 'Backup UPS batteries kept security cameras powered through the 5:15 PM breaker trip. Camera #3 was killed manually at 5:40 PM.',
    unlocksHint: 'Ryan’s hardware-failure alibi is fabricated. Check who had console access at 5:40 PM.',
  },
  {
    id: 'ded_04',
    title: 'Staged Break-In',
    requiredEvidenceIds: ['ev_01', 'ev_02'],
    summary: 'The NEXUS case was opened without tampering marks, yet the lab door lock was snapped inward afterward to mimic a violent break-in.',
    unlocksHint: 'Look for a maintenance log explaining how the lock housing was opened.',
  },
  {
    id: 'ded_05',
    title: 'The Ethics Cover-Up',
    requiredEvidenceIds: ['ev_04', 'ev_05'],
    summary: 'Sarah deleted the NEXUS Ethics Audit at 5:18 PM and left the library briefly—not to steal hardware, but to keep the privacy breach quiet.',
    unlocksHint: 'Check the corridor note and Science Lab calibration test to learn who else knew.',
  },
  {
    id: 'ded_06',
    title: 'The Software Lock & The Smuggler',
    requiredEvidenceIds: ['ev_12', 'ev_13'],
    summary: 'Emma locked NEXUS’s software kernel at 5:06 PM after seeing it scrape private files, then hid the key on the rooftop—unaware Ryan later stole the physical casing.',
    unlocksHint: 'Inspect the rooftop HVAC vent for where Ryan stashed the stolen core.',
  },
];

export const CONTRADICTIONS: ContradictionDefinition[] = [
  {
    id: 'con_ryan_cctv',
    suspectId: 'ryan',
    title: 'False CCTV Power-Outage Alibi',
    suspectStatement: 'The 5:15 PM power spike tripped Junction B and knocked out the CCTV recording feed instantly.',
    requiredEvidenceIds: ['ev_07', 'ev_08'],
    explanation: 'The Emergency Power Report proves UPS batteries kept all cameras running after 5:15 PM. The CCTV Interruption Log proves Camera #3 was manually killed via CMD_CAM_FLUSH at 5:40 PM.',
    suspicionBoost: 45,
  },
  {
    id: 'con_alex_card',
    suspectId: 'alex',
    title: 'Impossible Dual-Room Presence',
    suspectStatement: 'I stayed at Terminal #04 from 4:45 PM to 5:38 PM and my badge never left my possession.',
    requiredEvidenceIds: ['ev_03', 'ev_06'],
    explanation: 'Computer Terminal #04 confirms Alex was actively typing at 5:32 PM, even though his spare ID badge scanned into the Science Lab at 5:32 PM—exposing badge theft.',
    suspicionBoost: -15,
  },
  {
    id: 'con_sarah_library',
    suspectId: 'sarah',
    title: 'Unbroken Library Study Claim',
    suspectStatement: 'I signed into the School Library at 4:55 PM and never left my study desk until 5:50 PM.',
    requiredEvidenceIds: ['ev_04', 'ev_05'],
    explanation: 'The Library Attendance Record shows Sarah stepped out from 5:20 PM to 5:35 PM immediately after deleting the NEXUS Ethics Audit at 5:18 PM.',
    suspicionBoost: 18,
  },
  {
    id: 'con_emma_lab',
    suspectId: 'emma',
    title: 'Denied Science Lab Entry',
    suspectStatement: 'I never entered the Science Laboratory Friday afternoon; I went straight up to the rooftop.',
    requiredEvidenceIds: ['ev_13', 'ev_12'],
    explanation: 'The Final Calibration Test Log carries Emma’s biometric sign-off inside the Science Lab at 5:00 PM before she locked the kernel and fled to the rooftop at 5:22 PM.',
    suspicionBoost: 12,
  },
];

export const TIMELINE_EVENTS: TimelineEventDefinition[] = [
  {
    id: 'tl_01',
    time: '4:40 PM',
    minutesFromStart: 0,
    title: 'Maintenance Work Order Filed',
    summary: 'Ryan Cooper logs Work Order #77-B for Science Lab lock and Junction B inspection.',
    roomId: 'main_corridor',
    involvedSuspects: ['ryan'],
    isAnchorEvent: false,
    requiredEvidenceIds: ['ev_11'],
  },
  {
    id: 'tl_02',
    time: '5:00 PM',
    minutesFromStart: 20,
    title: 'Last Confirmed Laboratory Activity',
    summary: 'Emma Carter runs Calibration Test #19, detects NEXUS scraping student records, and freezes the kernel at 5:06 PM.',
    roomId: 'science_lab',
    involvedSuspects: ['emma'],
    isAnchorEvent: true,
    requiredEvidenceIds: ['ev_13'],
    gapNote: 'Initial report lacked who authorized the 5:00 PM test.',
  },
  {
    id: 'tl_03',
    time: '5:15 PM',
    minutesFromStart: 35,
    title: 'Reported Power Interruption',
    summary: 'Main Circuit B trips in the Security Control Room. UPS backup battery instantly maintains security power.',
    roomId: 'security_room',
    involvedSuspects: ['ryan'],
    isAnchorEvent: true,
    requiredEvidenceIds: ['ev_08'],
    gapNote: 'Why did Ryan claim the cameras failed here?',
  },
  {
    id: 'tl_04',
    time: '5:18 PM',
    minutesFromStart: 38,
    title: 'Ethics Audit Deleted',
    summary: 'Sarah Williams purges NEXUS_Ethics_Audit_v3.pdf in the Library, then steps out at 5:20 PM.',
    roomId: 'library',
    involvedSuspects: ['sarah'],
    isAnchorEvent: false,
    requiredEvidenceIds: ['ev_05', 'ev_04'],
  },
  {
    id: 'tl_05',
    time: '5:22 PM',
    minutesFromStart: 42,
    title: 'Decryption Key Hidden on Rooftop',
    summary: 'Emma hides the software decryption key and leaves a note under the rooftop water tank.',
    roomId: 'rooftop',
    involvedSuspects: ['emma'],
    isAnchorEvent: false,
    requiredEvidenceIds: ['ev_12'],
  },
  {
    id: 'tl_06',
    time: '5:28 PM',
    minutesFromStart: 48,
    title: 'Anonymous Warning Note Delivered',
    summary: 'Sarah slips a handwritten warning beneath the Science Lab door before returning to the Library.',
    roomId: 'main_corridor',
    involvedSuspects: ['sarah'],
    isAnchorEvent: false,
    requiredEvidenceIds: ['ev_10'],
  },
  {
    id: 'tl_07',
    time: '5:32 PM',
    minutesFromStart: 52,
    title: 'Access-Card Event at Science Lab',
    summary: 'Alex’s stolen spare badge (#4092) unlocks the Science Lab while Alex types at Terminal #04. Lock is snapped inward at 5:34 PM.',
    roomId: 'science_lab',
    involvedSuspects: ['ryan', 'alex'],
    isAnchorEvent: true,
    requiredEvidenceIds: ['ev_03', 'ev_06', 'ev_01', 'ev_09'],
    gapNote: 'Badge belongs to Alex, yet Terminal #04 proves Alex was across the hall.',
  },
  {
    id: 'tl_08',
    time: '5:40 PM',
    minutesFromStart: 60,
    title: 'CCTV Recording Interruption',
    summary: 'Camera #3 is manually disabled via CMD_CAM_FLUSH inside the Security Control Room.',
    roomId: 'security_room',
    involvedSuspects: ['ryan'],
    isAnchorEvent: true,
    requiredEvidenceIds: ['ev_07'],
    gapNote: '25 minutes after the 5:15 PM power blip.',
  },
  {
    id: 'tl_09',
    time: '5:45 PM',
    minutesFromStart: 65,
    title: 'Rooftop Drop & Theft Discovered (5:47 PM)',
    summary: 'Thief seals NEXUS in the rooftop HVAC duct for a storm-delayed courier. At 5:47 PM, the empty case is discovered.',
    roomId: 'rooftop',
    involvedSuspects: ['ryan'],
    isAnchorEvent: true,
    requiredEvidenceIds: ['ev_02', 'ev_14'],
  },
];

export const MEMORY_FRAGMENTS: MemoryFragmentDefinition[] = [
  {
    id: 'mem_01',
    title: 'Fragment I: The 5:00 PM Calibration Glitch',
    subtitle: 'Triggered by Final Calibration Test Log',
    triggerEvidenceId: 'ev_13',
    reconstructEvidenceId: 'ev_12',
    partialFrames: [
      {
        timeLabel: '5:00 PM',
        caption: 'Science Lab — Crimson monitor warning',
        visualTag: 'lab_glow',
        detail: 'A figure in a white lab coat stares at cascading red lines: UNAUTHORIZED STUDENT RECORD INGESTION.',
      },
      {
        timeLabel: '5:06 PM',
        caption: 'Memory Signal Corrupted',
        visualTag: 'rooftop_rain',
        detail: 'Static obscures where the figure runs with the encrypted kernel keycard.',
        isCorrupted: true,
      },
    ],
    reconstructedFrame: {
      timeLabel: '5:22 PM',
      caption: 'School Rooftop — Under the water tank',
      visualTag: 'rooftop_rain',
      detail: 'Emma Carter kneels in the pouring rain, sealing the software decryption key behind the tank plate so Monday’s demo cannot run.',
    },
    revelation: 'Emma froze NEXUS’s software to protect student privacy—she never stole the physical prototype.',
  },
  {
    id: 'mem_02',
    title: 'Fragment II: The Switched Badge',
    subtitle: 'Triggered by Broken Student ID Card',
    triggerEvidenceId: 'ev_09',
    reconstructEvidenceId: 'ev_06',
    partialFrames: [
      {
        timeLabel: '5:32 PM',
        caption: 'Science Lab Threshold — Single green swipe',
        visualTag: 'corridor_shadow',
        detail: 'A gloved hand wrapped with copper repair tape holds a cracked ID card labeled #4092 to the reader.',
      },
      {
        timeLabel: '5:33 PM',
        caption: 'Memory Signal Corrupted',
        visualTag: 'corridor_shadow',
        detail: 'Cannot confirm whether Alex Morgan was at Terminal #04 at this exact second.',
        isCorrupted: true,
      },
    ],
    reconstructedFrame: {
      timeLabel: '5:32 PM',
      caption: 'Computer Lab — Terminal #04',
      visualTag: 'lab_glow',
      detail: 'Across the hall, Alex Morgan never leaves his keyboard, proving a technician staged the swipe with his lost spare card.',
    },
    revelation: 'Alex was deliberately framed using his discarded spare ID card.',
  },
  {
    id: 'mem_03',
    title: 'Fragment III: The Manufactured Blackout',
    subtitle: 'Triggered by Emergency Power Report',
    triggerEvidenceId: 'ev_08',
    reconstructEvidenceId: 'ev_07',
    partialFrames: [
      {
        timeLabel: '5:15 PM',
        caption: 'Security Room — Junction B',
        visualTag: 'breaker_spark',
        detail: 'A heavy switch snaps downward. Emergency corridor lights flicker amber, while the green UPS battery LED stays solid.',
      },
      {
        timeLabel: '5:40 PM',
        caption: 'Memory Signal Corrupted',
        visualTag: 'breaker_spark',
        detail: 'Twenty-five minutes later, the Camera #3 monitor drops to snow. Console command origin missing.',
        isCorrupted: true,
      },
    ],
    reconstructedFrame: {
      timeLabel: '5:40 PM',
      caption: 'Security Room — Console Override',
      visualTag: 'breaker_spark',
      detail: 'Ryan Cooper enters CMD_CAM_FLUSH directly on the master console, wiping Camera #3 long after the power blink.',
    },
    revelation: 'Ryan intentionally tripped the breaker as cover, then manually killed the CCTV feed.',
  },
  {
    id: 'mem_04',
    title: 'Fragment IV: Beneath the Storm',
    subtitle: 'Triggered by Empty NEXUS Storage Case',
    triggerEvidenceId: 'ev_02',
    reconstructEvidenceId: 'ev_14',
    partialFrames: [
      {
        timeLabel: '5:36 PM',
        caption: 'Science Lab — Clean extraction',
        visualTag: 'lab_glow',
        detail: 'A dark silhouette lifts the obsidian hexagonal core from its velvet cushion, snaps the door latch inward, and slips toward the stairs.',
      },
      {
        timeLabel: '5:45 PM',
        caption: 'Memory Signal Corrupted',
        visualTag: 'rooftop_rain',
        detail: 'Footsteps fade into thunder on the upper landing. Destination of the hardware core unknown.',
        isCorrupted: true,
      },
    ],
    reconstructedFrame: {
      timeLabel: '5:45 PM',
      caption: 'School Rooftop — HVAC Vent',
      visualTag: 'rooftop_rain',
      detail: 'Ryan Cooper checks a burner pager message, wraps NEXUS inside a waterproof sleeve, and locks it inside the rooftop HVAC duct.',
    },
    revelation: 'The physical NEXUS core is hidden inside the rooftop ventilation duct awaiting a midnight black-market courier.',
  },
];

export const ACCUSATION_MOTIVES = [
  {
    id: 'motive_debt_sale',
    label: 'Illicit black-market sale of NEXUS hardware to settle personal debts',
  },
  {
    id: 'motive_full_conspiracy',
    label: 'Black-market theft & Alex frame-up, exploiting chaos from Emma & Sarah’s 5 PM privacy-audit cover-up',
    requiresFullInvestigation: true,
  },
  {
    id: 'motive_rivalry',
    label: 'Academic jealousy over losing showcase funding to NEXUS',
  },
  {
    id: 'motive_ethics_sabotage',
    label: 'Destroying NEXUS to halt unauthorized student data harvesting',
  },
] as const;

export const ACCUSATION_METHODS = [
  {
    id: 'method_tech_override',
    label: 'Used work order access, tripped Junction B, swiped Alex’s broken badge, snapped the lock inward, and manually flushed CCTV at 5:40 PM',
  },
  {
    id: 'method_remote_hack',
    label: 'Hacked the Science Lab magnetic lock remotely from Computer Lab Terminal #04',
  },
  {
    id: 'method_library_stealth',
    label: 'Sneaked out of the Library during the 5:15 PM blackout with a duplicate master key',
  },
  {
    id: 'method_developer_code',
    label: 'Used developer biometric access at 5:00 PM to walk out with the case',
  },
] as const;

export interface AccusationSubmission {
  suspectId: SuspectId;
  motiveId: string;
  methodId: string;
  supportingEvidenceIds: string[];
  explanation: string;
}

export interface AccusationEvaluation {
  ending: EndingType;
  title: string;
  headline: string;
  summary: string;
  score: number;
  feedbackPoints: string[];
}

export function evaluateAccusation(
  submission: AccusationSubmission,
  discoveredEvidenceIds: string[],
  detectedContradictionIds: string[],
  unlockedDeductionIds: string[],
  reconstructedMemoryIds: string[],
): AccusationEvaluation {
  const feedbackPoints: string[] = [];
  const culpritCorrect = submission.suspectId === 'ryan';
  const methodCorrect = submission.methodId === 'method_tech_override';
  const motiveStandard = submission.motiveId === 'motive_debt_sale';
  const motiveHidden = submission.motiveId === 'motive_full_conspiracy';

  const coreEvidenceSet = new Set(['ev_01', 'ev_03', 'ev_07', 'ev_08', 'ev_09', 'ev_11', 'ev_14']);
  const validEvidencePicked = submission.supportingEvidenceIds.filter((id) => coreEvidenceSet.has(id));

  if (!culpritCorrect) {
    feedbackPoints.push(`You accused ${SUSPECTS[submission.suspectId].name}, whose timeline either cleared them or concealed a different non-theft secret.`);
  } else {
    feedbackPoints.push('Correctly identified Laboratory Technician Ryan Cooper as the thief.');
  }

  if (!methodCorrect) {
    feedbackPoints.push('The selected theft method does not match the Junction B trip, stolen ID #4092 swipe, and 5:40 PM CMD_CAM_FLUSH log.');
  } else {
    feedbackPoints.push('Accurately reconstructed the staged lock break-in, badge framing, and manual CCTV override.');
  }

  if (validEvidencePicked.length < 3) {
    feedbackPoints.push('Fewer than 3 decisive physical/security clues linking Ryan Cooper were presented in your final brief.');
  } else {
    feedbackPoints.push(`Presented ${validEvidencePicked.length} decisive clues directly tying Ryan Cooper to the crime.`);
  }

  const hasAllClues = discoveredEvidenceIds.length >= EVIDENCE_ITEMS.length;
  const hasAllContradictions = detectedContradictionIds.length >= CONTRADICTIONS.length;
  const hasAllMemories = reconstructedMemoryIds.length >= MEMORY_FRAGMENTS.length;

  if (
    culpritCorrect &&
    methodCorrect &&
    motiveHidden &&
    validEvidencePicked.length >= 3 &&
    hasAllClues &&
    hasAllContradictions &&
    (hasAllMemories || unlockedDeductionIds.length >= 5)
  ) {
    return {
      ending: 'THE_HIDDEN_TRUTH',
      title: 'THE HIDDEN TRUTH',
      headline: 'Every Glitch Explained. Both Layers Exposed.',
      summary:
        'You recovered NEXUS from the rooftop HVAC duct and exposed Ryan Cooper’s black-market courier deal before midnight. More importantly, you uncovered why something felt off from the very first minute: Emma Carter and Sarah Williams had already discovered NEXUS scraping private student records at 5:00 PM and locked its kernel—meaning Ryan risked everything to steal a bricked core while the real ethical crisis inside the academy was finally brought to light.',
      score: 100,
      feedbackPoints: [
        ...feedbackPoints,
        'Collected all 14 clues, exposed all 4 contradictions, and reconstructed the dual conspiracy.',
      ],
    };
  }

  if (
    culpritCorrect &&
    methodCorrect &&
    (motiveStandard || motiveHidden) &&
    validEvidencePicked.length >= 3 &&
    detectedContradictionIds.length >= 1
  ) {
    return {
      ending: 'TRUE_DETECTIVE',
      title: 'TRUE DETECTIVE',
      headline: 'Case Solved. Prototype Recovered.',
      summary:
        'Facing the 5:40 PM manual CCTV override log, Alex’s copper-taped spare badge, and the rooftop courier slip, Ryan Cooper confessed. NEXUS was recovered intact from the rooftop HVAC vent before the midnight drop, clearing Alex Morgan of suspicion.',
      score: 85,
      feedbackPoints: [
        ...feedbackPoints,
        'Tip: Discover every clue, all 4 contradictions, and reconstruct all Memory Fragments to unlock The Hidden Truth.',
      ],
    };
  }

  return {
    ending: 'FALSE_ACCUSATION',
    title: 'FALSE ACCUSATION',
    headline: 'The Real Culprit Slipped Away.',
    summary:
      'Your final brief collapsed under scrutiny. While the academy administration debated the flawed accusation, the storm cleared over the rooftop—and by midnight, the true thief vanished with the NEXUS prototype into the rain.',
    score: Math.min(45, discoveredEvidenceIds.length * 3),
    feedbackPoints,
  };
}
