export const TIMING_PRESETS = [
  { id: 'quick', label: 'Quick', firstDelayMin: 5, allDelayMin: 10, desc: 'Short city trip' },
  { id: 'standard', label: 'Standard', firstDelayMin: 10, allDelayMin: 20, desc: 'Daily commute' },
  { id: 'relaxed', label: 'Relaxed', firstDelayMin: 20, allDelayMin: 40, desc: 'Peak traffic' },
  { id: 'custom', label: 'Custom', firstDelayMin: 12, allDelayMin: 25, desc: '2–60 min flexible' },
];

export const VOICE_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
];

// Pune, India Geographic Anchors & Bounding Box
export const PUNE_CENTER = [18.5222, 73.8409];
export const PUNE_BOUNDS = [
  [18.455, 73.765],
  [18.585, 73.945],
];

export const PUNE_LANDMARKS = [
  { id: 'fc-road', name: 'Fergusson College Road, Pune', lat: 18.5222, lng: 73.8409 },
  { id: 'kp-lane5', name: 'Koregaon Park Lane 5, Pune', lat: 18.5362, lng: 73.8939 },
  { id: 'shivajinagar', name: 'Shivajinagar Bus Stand, Pune', lat: 18.5314, lng: 73.8446 },
  { id: 'kothrud', name: 'Kothrud Depot, Pune', lat: 18.5074, lng: 73.8077 },
  { id: 'pune-station', name: 'Pune Railway Station', lat: 18.5289, lng: 73.8744 },
  { id: 'mg-road', name: 'MG Road, Camp, Pune', lat: 18.5167, lng: 73.8794 },
  { id: 'jm-road', name: 'JM Road, Pune', lat: 18.5204, lng: 73.8467 },
  { id: 'deccan', name: 'Deccan Gymkhana, Pune', lat: 18.5158, lng: 73.8415 },
];

export const PUNE_PRESET_ROUTES = [
  {
    id: 'fc-kp',
    label: 'FC Road → Koregaon Park',
    originName: 'Fergusson College Road, Pune',
    originLat: 18.5222,
    originLng: 73.8409,
    destName: 'Koregaon Park Lane 5, Pune',
    destLat: 18.5362,
    destLng: 73.8939,
    durationMin: 22,
  },
  {
    id: 'shivaji-kothrud',
    label: 'Shivajinagar → Kothrud Stand',
    originName: 'Shivajinagar Bus Stand, Pune',
    originLat: 18.5314,
    originLng: 73.8446,
    destName: 'Kothrud Depot, Pune',
    destLat: 18.5074,
    destLng: 73.8077,
    durationMin: 25,
  },
  {
    id: 'station-camp',
    label: 'Pune Junction → MG Road Camp',
    originName: 'Pune Railway Station',
    originLat: 18.5289,
    originLng: 73.8744,
    destName: 'MG Road, Camp, Pune',
    destLat: 18.5167,
    destLng: 73.8794,
    durationMin: 15,
  },
];

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function pointToSegmentKm(pLat, pLng, aLat, aLng, bLat, bLng) {
  const dx = bLng - aLng;
  const dy = bLat - aLat;
  if (dx === 0 && dy === 0) return haversineKm(pLat, pLng, aLat, aLng);
  const t = Math.max(0, Math.min(1, ((pLng - aLng) * dx + (pLat - aLat) * dy) / (dx * dx + dy * dy)));
  const projLat = aLat + t * dy;
  const projLng = aLng + t * dx;
  return haversineKm(pLat, pLng, projLat, projLng);
}

export function evaluateCorridor(origin, destination, reports) {
  if (!origin || !destination) {
    return {
      status: 'Not enough data',
      tone: 'slate',
      distanceLabel: '-- km',
      summary: 'Pick an origin and destination to score community reports along the corridor.',
    };
  }
  const dist = haversineKm(origin.lat, origin.lng, destination.lat, destination.lng);
  if (dist < 0.2) {
    return {
      status: 'Not enough data',
      tone: 'slate',
      distanceLabel: `${dist.toFixed(2)} km`,
      summary: 'Origin and destination are too close to evaluate a travel corridor.',
    };
  }

  const activeNeg = reports.filter(
    (r) => r.status !== 'Cleared' && r.category !== 'Verified Safe Corridor'
  );

  // Reports within 0.85 km of the selected Origin -> Destination route segment
  const corridorHits = activeNeg.filter(
    (r) => pointToSegmentKm(r.lat, r.lng, origin.lat, origin.lng, destination.lat, destination.lng) <= 0.85
  );
  const highHits = corridorHits.filter((r) => r.severity === 'High');

  if (highHits.length >= 1 || corridorHits.length >= 2) {
    return {
      status: 'Proceed with caution',
      tone: 'amber',
      distanceLabel: `${dist.toFixed(2)} km`,
      summary: `${corridorHits.length} active incident report(s) near this corridor (${corridorHits[0].title}). Stick to lit main roads and keep live check-in active.`,
    };
  }

  // Check whether the route is within Pune's covered reporting area (<= 2.5 km from any report)
  const minDistToAnyReport = reports.reduce(
    (best, r) =>
      Math.min(
        best,
        pointToSegmentKm(r.lat, r.lng, origin.lat, origin.lng, destination.lat, destination.lng)
      ),
    Infinity
  );

  if (minDistToAnyReport > 2.5) {
    return {
      status: 'Not enough data',
      tone: 'slate',
      distanceLabel: `${dist.toFixed(2)} km`,
      summary: 'Insufficient recent community reports on this outer stretch. Share live check-in with contacts.',
    };
  }

  return {
    status: 'Fewer reports',
    tone: 'emerald',
    distanceLabel: `${dist.toFixed(2)} km`,
    summary: 'Verified safe corridor signals nearby with minimal negative incident reports.',
  };
}

// Random / Innocuous SOS Phrases in English, Hindi & Marathi (auto-typed on click)
export const VOICE_PHRASES_BY_LANG = {
  en: [
    {
      id: 'en-yoghurt',
      text: "Yes, I'll bring in yoghurt",
      hint: 'Sounds like a normal grocery confirmation',
    },
    {
      id: 'en-stove',
      text: 'Did I leave the stove on',
      hint: 'Sounds like a normal household reminder',
    },
    {
      id: 'en-umbrella',
      text: 'Blue umbrella weather',
      hint: 'Short, casual phrase for quick trigger',
    },
    {
      id: 'en-parcel',
      text: 'Keep the green parcel outside',
      hint: 'Natural delivery instruction phrase',
    },
  ],
  hi: [
    {
      id: 'hi-dahi',
      text: 'हाँ, मैं दही ले आऊँगा',
      hint: 'Sounds like confirming groceries at home',
    },
    {
      id: 'hi-gas',
      text: 'क्या मैंने गैस बंद की',
      hint: 'Sounds like asking about the kitchen stove',
    },
    {
      id: 'hi-chhatri',
      text: 'नीला छाता मौसम',
      hint: 'Distinct phrase unlikely in normal chat',
    },
    {
      id: 'hi-dawai',
      text: 'दवाई का समय हो गया',
      hint: 'Blends into a casual family call',
    },
  ],
  mr: [
    {
      id: 'mr-dahi',
      text: 'हो, मी दही घेऊन येईन',
      hint: 'Everyday grocery confirmation in Marathi',
    },
    {
      id: 'mr-gas',
      text: 'मी गॅस बंद केला का',
      hint: 'Sounds like an everyday home reminder',
    },
    {
      id: 'mr-chhatri',
      text: 'निळी छत्री हवामान',
      hint: 'Distinct phrase easy to catch on mic',
    },
    {
      id: 'mr-kirana',
      text: 'किराणा यादी तपासा',
      hint: 'Natural-sounding errand phrase',
    },
  ],
};

export const INITIAL_SAFE_SPOTS = [
  {
    id: 'sp-1',
    name: 'Apollo 24h Medical & Pharmacy (Canal Road)',
    type: '24h Medical',
    open: 'Open 24 Hours',
    note: 'Brightly lit chemist counter right beside the dark canal stretch; staff & CCTV inside.',
    lat: 18.5150,
    lng: 73.8350,
    phone: '108',
  },
  {
    id: 'sp-2',
    name: 'Deccan Gymkhana 24×7 Safe Booth',
    type: 'Safe Spot',
    open: 'Open 24 Hours',
    note: 'Well-lit public kiosk with security guard and seating.',
    lat: 18.5158,
    lng: 73.8415,
    phone: '112',
  },
  {
    id: 'sp-3',
    name: 'Pune Station Lit Help Desk & MedCare',
    type: '24h Medical',
    open: 'Open 24 Hours',
    note: '24-hour pharmacy and staffed transit help counter.',
    lat: 18.5289,
    lng: 73.8744,
    phone: '112',
  },
  {
    id: 'sp-4',
    name: 'Ruby Hall 24h Emergency Medical Wing',
    type: '24h Hospital',
    open: 'Open 24 Hours',
    note: 'Main emergency reception open all night with security at gate.',
    lat: 18.5335,
    lng: 73.8768,
    phone: '108',
  },
];

export const INITIAL_REPORTS = [
  {
    id: 'rep-1',
    title: 'Aggressive loitering outside closed plaza',
    category: 'Unsafe Area',
    severity: 'High',
    description: 'Group blocking pedestrian walkway near shuttered complex after 21:30.',
    ageLabel: '2h ago',
    sameHereCount: 3,
    looksClearCount: 0,
    verification: 'unverified',
    status: 'Active',
    lat: 18.5228,
    lng: 73.8768,
  },
  {
    id: 'rep-2',
    title: 'Refusal to use meter & detour attempt near junction',
    category: 'Cab / Auto Concern',
    severity: 'High',
    description: 'Auto took unscheduled lane; license plate stored privately for contacts only.',
    ageLabel: '2h ago',
    sameHereCount: 11,
    looksClearCount: 1,
    verification: 'verified',
    status: 'Active',
    lat: 18.5210,
    lng: 73.8280,
  },
  {
    id: 'rep-3',
    title: 'Streetlights out along canal footpath',
    category: 'Dark Street',
    severity: 'High',
    description: 'Four consecutive street lamps out; use Apollo 24h Medical side road instead.',
    ageLabel: '3h ago',
    sameHereCount: 7,
    looksClearCount: 0,
    verification: 'verified',
    status: 'Active',
    lat: 18.5142,
    lng: 73.8235,
  },
  {
    id: 'rep-4',
    title: 'Well-lit evening corridor on JM Road',
    category: 'Verified Safe Corridor',
    severity: 'Low',
    description: 'High pedestrian activity, open cafes, and visible police beat patrol.',
    ageLabel: '5h ago',
    sameHereCount: 14,
    looksClearCount: 4,
    verification: 'verified',
    status: 'Active',
    lat: 18.5204,
    lng: 73.8467,
  },
  {
    id: 'rep-5',
    title: 'Broken sidewalk & flooded underpass',
    category: 'Infrastructure',
    severity: 'Medium',
    description: 'Uneven pavement forces pedestrians onto main carriageway.',
    ageLabel: '6h ago',
    sameHereCount: 2,
    looksClearCount: 1,
    verification: 'unverified',
    status: 'Active',
    lat: 18.5235,
    lng: 73.8772,
  },
  {
    id: 'rep-6',
    title: 'Dim lighting behind college back gate',
    category: 'Dark Street',
    severity: 'Low',
    description: 'Guard post light repaired and corridor reported clear tonight.',
    ageLabel: '14h ago',
    sameHereCount: 4,
    looksClearCount: 6,
    verification: 'cleared',
    status: 'Cleared',
    lat: 18.5210,
    lng: 73.8375,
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
    desc: 'Open-source geographic mapping data & Pune street network.',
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
      'Hybrid Server-Side Watchdog + 14% Battery SMS Breadcrumb: Escalation lives on the server watchdog—so contacts still get your last location, age, and 150m search circle if your phone shuts off.',
  },
  {
    challenge: 'False Alarms vs. Urgent Intervention',
    legacyConcern: 'Missed check-ins may happen due to traffic rather than danger.',
    mitigation:
      '2-Tier Escalation & 2-Signal Smart Journey Rule: Contact 1 verifies via call before alerting everyone; route drift + unscheduled stop prompt a private self-check first.',
  },
  {
    challenge: 'Preventing Crowdsourced Misuse & Vigilantism',
    legacyConcern: 'Open reporting could be abused for spam, false claims, or doxxing.',
    mitigation:
      'Zero Public Plates + Moderator Verification: License plates remain encrypted for contacts; burst rate-limiting, ageing decay, and "Looks clear now" prevent misinformation.',
  },
  {
    challenge: 'Responsible Official Dispatch Integration',
    legacyConcern: 'Automated calls to police risk false-dispatch penalties.',
    mitigation:
      'Consent-First ERSS 112 Handoff: Never auto-dials 112 silently on a missed timer; provides instant one-tap ERSS 112 & NCW 181 dialing alongside verified contact escalation.',
  },
];

export const FUTURE_SCOPE_ITEMS = [
  {
    title: 'AI-Guided Fake Call Escape',
    badge: 'Moved to Roadmap',
    desc: 'Context-aware simulated incoming call screen with realistic conversational voice synthesis to exit uncomfortable situations discreetly without confrontation.',
  },
  {
    title: 'Bluetooth Low Energy (BLE) Mesh Relay',
    badge: 'Zero-Network Resilience',
    desc: 'Peer-to-peer encrypted SOS packet hopping across nearby SafeSignal devices inside basements or zero-signal stretches.',
  },
  {
    title: 'Wearable & Smartwatch Micro-Gestures',
    badge: 'Hands-Free Hardware',
    desc: 'Discreet wrist-tap triggers paired with anomalous heart-rate spike correlation for silent SOS.',
  },
  {
    title: 'Direct ERSS 112 & State CAD Webhook API',
    badge: 'GovTech Integration',
    desc: 'Standardized telemetry handoff directly to state ERSS 112 control rooms upon verified SOS.',
  },
];
