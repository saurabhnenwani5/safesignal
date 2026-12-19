export const TIMING_PRESETS = [
  { id: 'quick', label: 'Quick', firstDelayMin: 5, allDelayMin: 10, desc: 'Short Vashi hop' },
  { id: 'standard', label: 'Standard', firstDelayMin: 10, allDelayMin: 20, desc: 'Daily commute' },
  { id: 'relaxed', label: 'Relaxed', firstDelayMin: 20, allDelayMin: 40, desc: 'Peak traffic' },
  { id: 'custom', label: 'Custom', firstDelayMin: 12, allDelayMin: 25, desc: '2–60 min flexible' },
];

export const VOICE_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
];

// Real Vashi, Navi Mumbai Geographic Bounds & Key Anchors
export const VASHI_CENTER = [19.0705, 72.9982];
export const VASHI_BOUNDS = [
  [19.055, 72.984], // Southwest Vashi (near Vashi Creek / Palm Beach South)
  [19.089, 73.014], // Northeast Vashi (Sector 9A / Kopri / Highway edge)
];

export const AGNEL_ORIGIN = {
  name: 'Fr. Agnel Polytechnic, Sector 9A, Vashi',
  shortName: 'Agnel Polytechnic (Sec 9A)',
  lat: 19.0751,
  lng: 72.9917,
};

export const VASHI_HOME_PRESETS = [
  { id: 'sec17', label: 'Home — Sector 17, Vashi', lat: 19.0695, lng: 72.9993 },
  { id: 'sec14', label: 'Home — Sector 14, Vashi', lat: 19.0760, lng: 73.0030 },
  { id: 'sec15', label: 'Home — Sector 15, Vashi', lat: 19.0730, lng: 73.0060 },
  { id: 'sec9a', label: 'Home — Sector 9A (Juhu Nagar), Vashi', lat: 19.0758, lng: 72.9968 },
  { id: 'sec3', label: 'Home — Sector 3, Vashi', lat: 19.0642, lng: 73.0020 },
];

// Dynamically builds 3 Vashi-only routes from Fr. Agnel Polytechnic Vashi to chosen Home in Vashi
export function buildVashiRoutes(homeCoords) {
  const start = [AGNEL_ORIGIN.lat, AGNEL_ORIGIN.lng];
  const end = [homeCoords.lat, homeCoords.lng];

  return [
    {
      id: 'route-safe',
      name: 'Agnel Polytechnic → Sector 10A / 17 Main Road → Home',
      distance: '1.6 km',
      etaMin: 8,
      status: 'Fewer reports',
      tone: 'emerald',
      safetyScore: 93,
      lighting: 'Bright NMMC LED Avenue',
      verifiedPatrol: 'Vashi Traffic Chowki + CCTV',
      summary: 'Well-lit main Sector 9A → Sector 17 corridor with active shops & regular patrol.',
      latLngs: [
        start,
        [19.0752, 72.9946],
        [19.0736, 72.9972],
        [19.0710, 72.9988],
        end,
      ],
    },
    {
      id: 'route-caution',
      name: 'Agnel Polytechnic → Juhu Nagar Internal Lane → Home',
      distance: '1.3 km',
      etaMin: 6,
      status: 'Proceed with caution',
      tone: 'amber',
      safetyScore: 63,
      lighting: '2 dim stretches near Sec 9A lane',
      verifiedPatrol: 'Quiet residential cut-through',
      summary: 'Shorter internal Vashi lane; 2 active lighting/auto reports logged this evening.',
      latLngs: [
        start,
        [19.0758, 72.9968],
        [19.0742, 73.0005],
        end,
      ],
    },
    {
      id: 'route-unknown',
      name: 'Agnel Polytechnic → Mini Seashore / Holding Pond Edge → Home',
      distance: '1.9 km',
      etaMin: 11,
      status: 'Not enough data',
      tone: 'slate',
      safetyScore: null,
      lighting: 'Unverified promenade lighting',
      verifiedPatrol: 'Low late-evening check-in count',
      summary: 'Insufficient recent commuter safety telemetry along the outer lakeside edge.',
      latLngs: [
        start,
        [19.0769, 72.9901],
        [19.0708, 72.9922],
        [19.0672, 72.9964],
        end,
      ],
    },
  ];
}

// Two benign everyday cover-phrase sets in both English and Hindi for AI Multilingual Phrase Detection
export const COVERT_PHRASE_PAIRS = [
  {
    id: 'phrase-yoghurt',
    tag: 'Cover Phrase 1 • Grocery / Dairy',
    intent: 'COVERT_SOS_IMMEDIATE',
    confidence: 98.4,
    options: [
      {
        lang: 'en',
        langLabel: 'English',
        text: "Yes, I'll bring in yoghurt",
      },
      {
        lang: 'hi',
        langLabel: 'हिन्दी (Hindi)',
        text: 'हाँ, मैं दही ले आऊँगा',
      },
    ],
  },
  {
    id: 'phrase-bread',
    tag: 'Cover Phrase 2 • Errand / Home',
    intent: 'COVERT_SOS_IMMEDIATE',
    confidence: 97.9,
    options: [
      {
        lang: 'en',
        langLabel: 'English',
        text: "Yes, I'm picking up fresh bread on the way",
      },
      {
        lang: 'hi',
        langLabel: 'हिन्दी (Hindi)',
        text: 'हाँ, मैं रास्ते से ताज़ा ब्रेड ले आ रहा हूँ',
      },
    ],
  },
];

export const NEAREST_HELP_POINTS = [
  {
    id: 'hp-1',
    name: 'Vashi Police Station (Sector 3)',
    type: 'Police',
    distance: '1.7 km',
    eta: '6 min auto',
    open: '24×7 Open',
    phone: '112',
    lat: 19.0634,
    lng: 73.0031,
  },
  {
    id: 'hp-2',
    name: 'MGM New Bombay Hospital (Sector 3, Vashi)',
    type: 'Medical',
    distance: '1.8 km',
    eta: '7 min auto',
    open: '24×7 Trauma & ER',
    phone: '108',
    lat: 19.0638,
    lng: 73.0036,
  },
  {
    id: 'hp-3',
    name: 'Vashi Railway Station & RPF Women Desk',
    type: 'Safe Zone',
    distance: '1.5 km',
    eta: '5 min auto',
    open: 'Verified Transit Security Hub',
    phone: '181',
    lat: 19.0633,
    lng: 72.9988,
  },
];

export const INITIAL_REPORTS = [
  {
    id: 'rep-1',
    category: 'Dark Street / Broken Lights',
    area: 'Sector 9A Holding Pond Lane, Vashi',
    description: 'Two street lamps out behind Agnel Complex boundary wall; low visibility.',
    severity: 'High',
    ageMinutes: 16,
    sameHereCount: 6,
    looksClearCount: 0,
    verification: 'Campus Security Verified',
    distanceMeters: 240,
    status: 'Active',
    lat: 19.0772,
    lng: 72.9905,
  },
  {
    id: 'rep-2',
    category: 'Cab / Auto Behaviour',
    area: 'Vashi Plaza Auto Stand, Sector 17',
    description: 'Overcharging & route refusal reported; vehicle info kept private for contacts only.',
    severity: 'High',
    ageMinutes: 38,
    sameHereCount: 3,
    looksClearCount: 0,
    verification: 'NGO Verified',
    distanceMeters: 920,
    status: 'Active',
    lat: 19.0695,
    lng: 72.9993,
  },
  {
    id: 'rep-3',
    category: 'Suspicious Loitering',
    area: 'Sector 14 Palm Beach Service Lane, Vashi',
    description: 'Unlit bus shelter corner after 21:00; commuters advised to stick to main road.',
    severity: 'Medium',
    ageMinutes: 84,
    sameHereCount: 2,
    looksClearCount: 1,
    verification: 'Community Corroborated',
    distanceMeters: 1180,
    status: 'Active',
    lat: 19.0760,
    lng: 73.0030,
  },
  {
    id: 'rep-4',
    category: 'Infrastructure Hazard',
    area: 'Vashi Station Subway Exit, Sector 30A',
    description: 'Waterlogging cleared by NMMC team; footpath lighting restored.',
    severity: 'Low',
    ageMinutes: 175,
    sameHereCount: 1,
    looksClearCount: 4,
    verification: 'Local Authority',
    distanceMeters: 1490,
    status: 'Cleared',
    lat: 19.0633,
    lng: 72.9988,
  },
];

export const OFFICIAL_REFERENCES = [
  {
    title: 'National Crime Records Bureau (NCRB)',
    desc: 'Annual crime statistics & geographical safety distribution in India.',
    url: 'https://ncrb.gov.in/',
  },
  {
    title: 'Ministry of Home Affairs (MHA)',
    desc: 'Public safety guidelines, disaster management & citizen safety initiatives.',
    url: 'https://www.mha.gov.in/',
  },
  {
    title: 'Emergency Response Support System (ERSS 112)',
    desc: "India's unified single emergency response number & integrated dispatch.",
    url: 'https://112.gov.in/',
  },
  {
    title: 'OpenStreetMap',
    desc: 'Open-source geographic mapping data & Vashi street network.',
    url: 'https://www.openstreetmap.org/',
  },
  {
    title: 'National Commission for Women (NCW)',
    desc: 'Emergency helplines (181 / 7827170170) & women protection resources.',
    url: 'https://www.ncw.gov.in/',
  },
];

export const REFINED_CHALLENGES = [
  {
    challenge: 'Mobile Power Loss & Network Dead Zones',
    legacyConcern: 'Device-only timers fail if battery dies or cellular signal drops.',
    mitigation:
      'Hybrid Server-Side Watchdog + 15% Battery SMS Breadcrumb: Once a trip begins, the escalation deadline lives on the server watchdog—so contacts are still alerted if the phone shuts off. At 15% battery or offline, cached GPS breadcrumbs and pre-formatted SMS SOS triggers keep protection active.',
  },
  {
    challenge: 'False Alarms vs. Urgent Intervention',
    legacyConcern: 'Missed check-ins may happen due to traffic rather than danger.',
    mitigation:
      '2-Tier Escalation & 2-Signal Smart Journey Rule: First delay notifies only the Primary Contact to verify via call before alerting everyone. Movement anomalies require two independent signals (e.g., route drift + unscheduled stop) and trigger a private self-check first.',
  },
  {
    challenge: 'Preventing Crowdsourced Misuse & Vigilantism',
    legacyConcern: 'Open reporting could be abused for spam, false claims, or doxxing.',
    mitigation:
      'Zero Public Plates + Anti-Burst Anomaly Shield: License plates remain strictly encrypted for emergency contacts. Burst rate-limiting, temporal confidence decay, "Looks clear now" resolution, and Trusted Network (Campus/NGO/Authority) verification prevent unverified accusations.',
  },
  {
    challenge: 'Responsible Official Dispatch Integration',
    legacyConcern: 'Automated calls to police risk false-dispatch penalties.',
    mitigation:
      'Consent-First ERSS 112 Handoff: SafeSignal never auto-dials 112 silently on a missed timer; instead, it provides instant one-tap ERSS 112 dialing alongside structured GPS/trip summaries for rapid human dispatch.',
  },
  {
    challenge: 'Covert Triggering Under Coercion',
    legacyConcern: 'An attacker forcing a user to unlock or cancel alerts.',
    mitigation:
      'Duress PIN Calculator Disguise & Multilingual Phrase AI: Entering the Duress PIN executes a harmless decoy wipe while silently alerting all contacts; benign everyday English/Hindi phrases trigger silent covert SOS.',
  },
];

export const FUTURE_SCOPE_ITEMS = [
  {
    title: 'AI-Guided Fake Call Escape',
    badge: 'Moved to Roadmap',
    desc: 'Context-aware simulated incoming call screen with realistic conversational voice synthesis to help users exit uncomfortable social or transit situations discreetly without escalating confrontation.',
  },
  {
    title: 'Bluetooth Low Energy (BLE) Mesh Relay',
    badge: 'Zero-Network Resilience',
    desc: 'Peer-to-peer encrypted SOS packet hopping across nearby SafeSignal devices inside basements, underground metros, or remote stretches with zero cellular reception.',
  },
  {
    title: 'Wearable & Smartwatch Micro-Gestures',
    badge: 'Hands-Free Hardware',
    desc: 'Discreet wrist-tap triggers paired with anomalous heart-rate spike correlation for instant covert SOS without touching the phone.',
  },
  {
    title: 'Direct ERSS 112 & State CAD Webhook API',
    badge: 'GovTech Integration',
    desc: 'Standardized CapXML / JSON telemetry handoff directly to state ERSS 112 control rooms once verified by user SOS or Duress PIN.',
  },
];
