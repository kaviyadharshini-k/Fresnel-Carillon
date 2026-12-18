(function () {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS, PALETTE & LEVEL DEFINITIONS
  // =========================================================================

  const WORLD_WIDTH = 1280;
  const WORLD_HEIGHT = 720;

  const PHYSICS = {
    gravity: 1750,
    moveSpeed: 330,
    groundAccel: 2600,
    airAccel: 1850,
    groundFriction: 2400,
    jumpVelocity: -690,
    maxFallSpeed: 980,
    coyoteTime: 0.11,
    jumpBufferTime: 0.11
  };

  const NOTE_FREQUENCIES = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    'F#4': 369.99,
    G4: 392.00,
    A4: 440.00,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33
  };

  const PALETTE = {
    skyTop: '#030812',
    skyMid: '#091b31',
    skyBottom: '#13354f',
    skyHorizon: '#1a4963',
    seaTop: '#061829',
    seaMid: '#04111f',
    seaBottom: '#020710',
    mountainFar: '#0b1e33',
    mountainNear: '#102942',
    rockDark: '#09131f',
    rockMid: '#122234',
    rockHighlight: '#2f4e6b',
    stoneDark: '#0d1b2c',
    stoneBody: '#162940',
    stoneTrim: '#577899',
    ledgeBody: '#1b3552',
    goldWarm: '#f4c35c',
    goldBright: '#ffe8a5',
    silverBright: '#e9f1fa',
    silverMuted: '#89a0b8',
    playerCloak: '#1d3b5c',
    playerTrim: '#9fb2c7',
    dangerRed: '#e87474'
  };

  const LEVELS = [
    {
      id: 1,
      name: 'I Ã‚Â· The Silent Beacon',
      subtitle: 'Strike the C Major triad (C4, E4, G4) in any order within 4 seconds.',
      spawn: { x: 135, y: 540 },
      lens: { x: 640, y: 158 },
      platforms: [
        { x: 90, y: 590, width: 1100, height: 130, kind: 'deck' },
        { x: 195, y: 495, width: 145, height: 22, kind: 'ledge' },
        { x: 375, y: 410, width: 150, height: 22, kind: 'ledge' },
        { x: 565, y: 340, width: 150, height: 22, kind: 'ledge' },
        { x: 755, y: 410, width: 150, height: 22, kind: 'ledge' },
        { x: 940, y: 495, width: 145, height: 22, kind: 'ledge' }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 267, y: 435, radius: 28, scale: 1.14, color: '#f4c35c', targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'D4', x: 450, y: 350, radius: 26, scale: 1.05, color: '#63d8cb', targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'E4', x: 640, y: 280, radius: 25, scale: 0.98, color: '#78baf8', targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'G4', x: 830, y: 350, radius: 24, scale: 0.91, color: '#b798f8', targetOrder: 4 },
        { id: 'bell-5', label: 'V', note: 'B4', x: 1012, y: 435, radius: 23, scale: 0.85, color: '#f29cc0', targetOrder: 5 }
      ],
      puzzle: {
        type: 'chord',
        chordName: 'C Major',
        requiredNotes: ['C4', 'E4', 'G4'],
        timeWindow: 4.0,
        targetSequence: ['bell-1', 'bell-3', 'bell-4']
      },
      gate: {
        x: 1100,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0 // 0 indicates untimed exploration in Phase 1
    },
    {
      id: 2,
      name: 'II Ã‚Â· The Refracted Storm',
      subtitle: 'Align the three Reflective Crystals to channel the lighthouse beam to the Storm Receiver.',
      storm: true,
      spawn: { x: 115, y: 545 },
      lens: { x: 245, y: 155 },
      platforms: [
        { x: 75, y: 595, width: 1130, height: 125, kind: 'deck' },
        { x: 165, y: 485, width: 175, height: 22, kind: 'ledge' },
        { x: 405, y: 390, width: 175, height: 22, kind: 'ledge' },
        { x: 645, y: 325, width: 185, height: 22, kind: 'ledge' },
        { x: 890, y: 480, width: 180, height: 22, kind: 'ledge' }
      ],
      bells: [],
      puzzle: {
        type: 'refraction',
        emitter: { x: 245, y: 155 },
        crystals: [
          { id: 'crystal-1', label: 'Prism I', x: 252, y: 438, radius: 26, angles: [-0.85, -0.38, 0.22], targetAngleIndex: 1, initialIndex: 0 },
          { id: 'crystal-2', label: 'Prism II', x: 492, y: 342, radius: 26, angles: [-0.72, -0.26, 0.34], targetAngleIndex: 1, initialIndex: 2 },
          { id: 'crystal-3', label: 'Prism III', x: 737, y: 278, radius: 26, angles: [-0.15, 0.56, 1.05], targetAngleIndex: 1, initialIndex: 0 }
        ],
        receiver: { id: 'storm-receiver', label: 'Storm Receiver', x: 980, y: 432, radius: 28 },
        targetSequence: ['crystal-1', 'crystal-2', 'crystal-3']
      },
      gate: {
        x: 1110,
        y: 459,
        width: 68,
        height: 136
      },
      timeLimit: 0
    },
    {
      id: 3,
      name: 'III Ã‚Â· The Forgotten Harbor',
      subtitle: 'Restore the Harbor Drawbridge (D4 + G4) and awaken the Forgotten Beacon (C4 + E4 + B4).',
      harbor: true,
      spawn: { x: 112, y: 540 },
      lens: { x: 1045, y: 165 },
      platforms: [
        { x: 65, y: 590, width: 455, height: 130, kind: 'deck' },
        { x: 520, y: 634, width: 170, height: 86, kind: 'deck' },
        { x: 690, y: 590, width: 525, height: 130, kind: 'deck' },
        { x: 185, y: 485, width: 165, height: 22, kind: 'ledge' },
        { x: 80, y: 315, width: 150, height: 22, kind: 'ledge' },
        { x: 360, y: 410, width: 165, height: 22, kind: 'ledge' },
        { x: 545, y: 335, width: 150, height: 22, kind: 'ledge' },
        { x: 710, y: 500, width: 120, height: 22, kind: 'ledge' },
        { x: 750, y: 420, width: 175, height: 22, kind: 'ledge' },
        { x: 965, y: 345, width: 160, height: 22, kind: 'ledge' }
      ],
      movingPlatforms: [
        { id: 'west-hoist', label: 'Cargo Hoist', baseX: 255, baseY: 395, width: 92, height: 18, axis: 'y', amp: 65, speed: 1.05, phase: 0 },
        { id: 'harbor-ferry', label: 'Crane Ferry', baseX: 595, baseY: 465, width: 108, height: 18, axis: 'x', amp: 65, speed: 0.9, phase: 0.5 }
      ],
      collectibles: [
        { id: 'relic-3-1', label: 'Smuggler Relic', x: 148, y: 278, radius: 14, secretLoft: true },
        { id: 'relic-3-2', label: 'Breakwater Relic', x: 605, y: 602, radius: 14, requiresBridge: true },
        { id: 'relic-3-3', label: 'Crows-Nest Relic', x: 620, y: 204, radius: 14 }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 267, y: 425, radius: 26, scale: 1.1, color: '#f4c35c', targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'D4', x: 442, y: 350, radius: 25, scale: 1.04, color: '#63d8cb', targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'E4', x: 620, y: 275, radius: 24, scale: 0.98, color: '#78baf8', targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'G4', x: 837, y: 360, radius: 24, scale: 0.92, color: '#b798f8', targetOrder: 4 },
        { id: 'bell-5', label: 'V', note: 'B4', x: 1045, y: 285, radius: 23, scale: 0.86, color: '#f29cc0', targetOrder: 5 }
      ],
      puzzle: {
        type: 'harbor',
        bridgeNotes: ['D4', 'G4'],
        beaconNotes: ['C4', 'E4', 'B4'],
        timeWindow: 4.5,
        bridgeRect: { x: 520, y: 590, width: 170, height: 22 },
        targetSequence: ['bell-1', 'bell-3', 'bell-5']
      },
      gate: {
        x: 1140,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0
    },
    {
      id: 4,
      name: 'IV Ã‚Â· The Echoing Caverns',
      subtitle: 'Answer the Echo Totem (C4 Ã¢â€ â€™ G4 Ã¢â€ â€™ E4), harmonize D4 Ã‚Â· E4 Ã‚Â· B4 to open the Resonance Door, and activate the Central Crystal.',
      cavern: true,
      spawn: { x: 96, y: 540 },
      lens: { x: 640, y: 120 },
      platforms: [
        { x: 65, y: 590, width: 1150, height: 130, kind: 'deck' },
        { x: 90, y: 490, width: 185, height: 22, kind: 'ledge' },
        { x: 80, y: 365, width: 175, height: 22, kind: 'ledge' },
        { x: 345, y: 410, width: 165, height: 22, kind: 'ledge' },
        { x: 560, y: 335, width: 165, height: 22, kind: 'ledge' },
        { x: 755, y: 420, width: 155, height: 22, kind: 'ledge' },
        { x: 970, y: 495, width: 165, height: 22, kind: 'ledge' }
      ],
      movingPlatforms: [
        { id: 'cavern-lift-west', label: 'Runestone Lift', baseX: 295, baseY: 425, width: 86, height: 18, axis: 'y', amp: 55, speed: 1.1, phase: 0 },
        { id: 'cavern-drift-east', label: 'Sanctuary Stone', baseX: 980, baseY: 352, width: 90, height: 18, axis: 'x', amp: 45, speed: 0.95, phase: 1.0 }
      ],
      collectibles: [
        { id: 'relic-4-1', label: 'Echo Vault Relic', x: 140, y: 325, radius: 14, secretVault: true },
        { id: 'relic-4-2', label: 'Waterfall Relic', x: 495, y: 545, radius: 14 },
        { id: 'relic-4-3', label: 'Sanctuary Relic', x: 1015, y: 296, radius: 14 }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 182, y: 430, radius: 26, scale: 1.1, color: '#f4c35c', targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'D4', x: 427, y: 350, radius: 25, scale: 1.04, color: '#63d8cb', targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'E4', x: 642, y: 275, radius: 24, scale: 0.98, color: '#78baf8', targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'G4', x: 832, y: 360, radius: 24, scale: 0.92, color: '#b798f8', targetOrder: 4 },
        { id: 'bell-5', label: 'V', note: 'B4', x: 595, y: 530, radius: 24, scale: 0.88, color: '#f29cc0', targetOrder: 5 }
      ],
      puzzle: {
        type: 'cavern',
        echoSequence: ['C4', 'G4', 'E4'],
        doorNotes: ['D4', 'E4', 'B4'],
        timeWindow: 4.5,
        echoTotem: { id: 'echo-totem', label: 'Echo Totem', x: 155, y: 540, radius: 26 },
        centralCrystal: { id: 'central-crystal', label: 'Central Crystal', x: 1052, y: 445, radius: 28 },
        hiddenBarrier: { x: 246, y: 240, width: 22, height: 125 },
        resonanceDoor: { x: 925, y: 260, width: 26, height: 330 },
        crystalClusters: [
          { id: 'cc-1', note: 'D4', label: 'Aquamarine Cluster', x: 355, y: 535, color: '#63d8cb' },
          { id: 'cc-2', note: 'E4', label: 'Cerulean Spire', x: 642, y: 215, color: '#78baf8' },
          { id: 'cc-3', note: 'B4', label: 'Amethyst Geode', x: 765, y: 535, color: '#f29cc0' }
        ],
        targetSequence: ['bell-1', 'bell-4', 'bell-3']
      },
      gate: {
        x: 1145,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0
    },
    {
      id: 5,
      name: 'V Ã‚Â· The Final Resonance',
      subtitle: 'Awaken the Three Ancient Bells (C4 Ã‚Â· E4 Ã‚Â· B4), harmonize the Chamber (C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4), unseal the Resonance Gates (D4 Ã‚Â· G4 Ã‚Â· E4), and ignite the Central Tower.',
      sanctuary: true,
      spawn: { x: 100, y: 540 },
      lens: { x: 1015, y: 120 },
      platforms: [
        { x: 65, y: 590, width: 350, height: 130, kind: 'deck' },
        { x: 415, y: 632, width: 70, height: 88, kind: 'deck' },
        { x: 485, y: 590, width: 330, height: 130, kind: 'deck' },
        { x: 815, y: 632, width: 70, height: 88, kind: 'deck' },
        { x: 885, y: 590, width: 330, height: 130, kind: 'deck' },
        { x: 110, y: 495, width: 155, height: 22, kind: 'ledge' },
        { x: 265, y: 390, width: 150, height: 22, kind: 'ledge' },
        { x: 80, y: 345, width: 145, height: 22, kind: 'ledge' },
        { x: 495, y: 485, width: 175, height: 22, kind: 'ledge' },
        { x: 635, y: 355, width: 165, height: 22, kind: 'ledge' },
        { x: 895, y: 485, width: 165, height: 22, kind: 'ledge' }
      ],
      movingPlatforms: [
        { id: 'sanctuary-lift-west', label: 'Astral Lift', baseX: 342, baseY: 420, width: 88, height: 18, axis: 'y', amp: 56, speed: 1.0, phase: 0 },
        { id: 'sanctuary-ferry-east', label: 'Starlight Bridge', baseX: 775, baseY: 385, width: 92, height: 18, axis: 'x', amp: 52, speed: 0.9, phase: 0.6 }
      ],
      collectibles: [
        { id: 'relic-5-1', label: 'Astral Tuning Fork', x: 145, y: 305, radius: 14 },
        { id: 'relic-5-2', label: 'Choir Prism Shard', x: 718, y: 200, radius: 14 },
        { id: 'relic-5-3', label: 'Crown Harmonic Sigil', x: 850, y: 552, radius: 14 }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 188, y: 435, radius: 26, scale: 1.1, color: '#f4c35c', targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'D4', x: 340, y: 330, radius: 25, scale: 1.04, color: '#63d8cb', targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'E4', x: 582, y: 425, radius: 25, scale: 1.0, color: '#78baf8', targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'G4', x: 718, y: 295, radius: 24, scale: 0.94, color: '#b798f8', targetOrder: 4 },
        { id: 'bell-5', label: 'V', note: 'B4', x: 978, y: 425, radius: 24, scale: 0.9, color: '#f29cc0', targetOrder: 5 }
      ],
      puzzle: {
        type: 'sanctuary',
        ancientNotes: ['C4', 'E4', 'B4'],
        chamberNotes: ['C4', 'E4', 'G4', 'B4'],
        gateNotes: ['D4', 'G4', 'E4'],
        chamberTimeWindow: 6.5,
        gateTimeWindow: 6.0,
        ancientBells: [
          { id: 'ab-1', note: 'C4', label: 'Ancient I Ã‚Â· C4', x: 255, y: 182 },
          { id: 'ab-2', note: 'E4', label: 'Ancient II Ã‚Â· E4', x: 565, y: 156 },
          { id: 'ab-3', note: 'B4', label: 'Ancient III Ã‚Â· B4', x: 805, y: 182 }
        ],
        bridge1Rect: { x: 415, y: 590, width: 70, height: 18 },
        bridge2Rect: { x: 815, y: 590, width: 70, height: 18 },
        gate1Rect: { x: 438, y: 260, width: 24, height: 330 },
        gate2Rect: { x: 838, y: 260, width: 24, height: 330 },
        centralAltar: { id: 'central-altar', label: 'Central Resonance Altar', x: 1055, y: 540, radius: 28 },
        targetSequence: ['bell-1', 'bell-3', 'bell-4', 'bell-5']
      },
      gate: {
        x: 1138,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0
    },
    {
      id: 6,
      name: 'VI Ã‚Â· The Shadow Realm',
      subtitle: 'Rotate the Three Light Mirrors to dissolve shadow barriers, reveal hidden runes, and restore all Three Light Seals.',
      shadow: true,
      spawn: { x: 100, y: 540 },
      lens: { x: 122, y: 185 },
      platforms: [
        { x: 65, y: 590, width: 1150, height: 130, kind: 'deck' },
        { x: 175, y: 492, width: 165, height: 22, kind: 'ledge' },
        { x: 475, y: 495, width: 150, height: 22, kind: 'ledge' },
        { x: 475, y: 388, width: 165, height: 22, kind: 'ledge' },
        { x: 830, y: 492, width: 155, height: 22, kind: 'ledge' },
        { x: 815, y: 382, width: 165, height: 22, kind: 'ledge' }
      ],
      movingPlatforms: [
        { id: 'shadow-lift-west', label: 'Umbral Lift', baseX: 345, baseY: 432, width: 84, height: 18, axis: 'y', amp: 52, speed: 1.0, phase: 0 },
        { id: 'shadow-ferry-east', label: 'Astral Ruin Stone', baseX: 718, baseY: 418, width: 86, height: 18, axis: 'x', amp: 36, speed: 0.9, phase: 0.7 }
      ],
      bells: [],
      puzzle: {
        type: 'shadow',
        emitter: { x: 122, y: 185 },
        mirrors: [
          { id: 'mirror-1', label: 'Mirror I', x: 258, y: 444, radius: 26, angles: [-0.92, -0.35, 0.28], targetAngleIndex: 1, initialIndex: 0 },
          { id: 'mirror-2', label: 'Mirror II', x: 558, y: 340, radius: 26, angles: [-0.75, -0.02, 0.62], targetAngleIndex: 1, initialIndex: 2 },
          { id: 'mirror-3', label: 'Mirror III', x: 895, y: 334, radius: 26, angles: [-0.25, 0.98, 1.48], targetAngleIndex: 1, initialIndex: 0 }
        ],
        runes: [
          { id: 'rune-1', glyph: 'Ã¢Å“Â§', label: 'LUX', x: 376, y: 472 },
          { id: 'rune-2', glyph: 'Ã¢Å“Â¶', label: 'AETHER', x: 685, y: 468 },
          { id: 'rune-3', glyph: 'Ã¢â€”Ë†', label: 'LUMEN', x: 1015, y: 468 }
        ],
        seals: [
          { id: 'seal-1', label: 'Light Seal I Ã‚Â· Sunburst', shortLabel: 'Seal I', variant: 'sunburst', x: 345, y: 542, radius: 24, mirrorIndex: 0 },
          { id: 'seal-2', label: 'Light Seal II Ã‚Â· Crescent', shortLabel: 'Seal II', variant: 'crescent', x: 685, y: 542, radius: 24, mirrorIndex: 1 },
          { id: 'seal-3', label: 'Light Seal III Ã‚Â· Astral', shortLabel: 'Seal III', variant: 'astral', x: 1015, y: 542, radius: 24, mirrorIndex: 2 }
        ],
        barrier1: { x: 416, y: 280, width: 24, height: 310, mirrorIndex: 0 },
        barrier2: { x: 786, y: 280, width: 24, height: 310, mirrorIndex: 1 },
        wraiths: [
          { id: 'wraith-1', x: 545, minX: 480, maxX: 635, y: 564, radius: 18, speed: 62, dir: 1, sealIndex: 1 },
          { id: 'wraith-2', x: 910, minX: 845, maxX: 970, y: 564, radius: 18, speed: 68, dir: -1, sealIndex: 2 }
        ],
        targetSequence: ['seal-1', 'seal-2', 'seal-3']
      },
      gate: {
        x: 1138,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0
    },
    {
      id: 7,
      name: 'VII Â· The Celestial Temple',
      subtitle: 'Awaken the Celestial Crystal to unlock the Lantern Gate.',
      spawn: { x: 115, y: 540 },
      lens: { x: 640, y: 145 },
      platforms: [
        { x: 65, y: 590, width: 1150, height: 130, kind: 'deck' },
        { x: 190, y: 492, width: 155, height: 22, kind: 'ledge' },
        { x: 425, y: 420, width: 165, height: 22, kind: 'ledge' },
        { x: 690, y: 420, width: 165, height: 22, kind: 'ledge' },
        { x: 930, y: 492, width: 155, height: 22, kind: 'ledge' }
      ],
      bells: [],
      puzzle: {
        type: 'celestial',
        crystal: { id: 'celestial-crystal', label: 'Celestial Crystal', x: 640, y: 535, radius: 24 }
      },
      gate: { x: 1138, y: 454, width: 68, height: 136 },
      timeLimit: 0
    }
  ];

  // =========================================================================
  // 2. RUNTIME, GAME STATE & MUTABLE CAMPAIGN DATA
  // =========================================================================

  const TOTAL_PLANNED_LEVELS = 8;
  const PLAYABLE_LEVELS = 7;
  const PROGRESS_STORAGE_KEY = 'fresnel_carillon_progress_v1';

  const CAMPAIGN_CHAPTERS = [
    { id: 1, title: 'The Silent Beacon', playable: true },
    { id: 2, title: 'The Refracted Storm', playable: true },
    { id: 3, title: 'The Forgotten Harbor', playable: true },
    { id: 4, title: 'The Echoing Caverns', playable: true },
    { id: 5, title: 'The Final Resonance', playable: true },
    { id: 6, title: 'The Shadow Realm', playable: true },
    { id: 7, title: 'The Celestial Temple', playable: true },
    { id: 8, title: 'The Final Resonance', playable: false }
  ];

  const VALID_TRANSITIONS = {
    title: ['playing', 'level2_intro', 'level3_intro', 'level4_intro', 'level5_intro', 'level6_intro', 'level7_intro'],
    level2_intro: ['playing', 'title'],
    level3_intro: ['playing', 'title'],
    level4_intro: ['playing', 'title'],
    level5_intro: ['playing', 'title'],
    level6_intro: ['playing', 'title'],
    level7_intro: ['playing', 'title'],
    playing: ['paused', 'completing', 'gameover', 'timeout', 'title'],
    paused: ['playing', 'title'],
    completing: ['complete', 'victory', 'title'],
    complete: ['level2_intro', 'level3_intro', 'level4_intro', 'level5_intro', 'level6_intro', 'level7_intro', 'playing', 'title'],
    gameover: ['playing', 'title'],
    timeout: ['playing', 'title'],
    victory: ['playing', 'title']
  };

  const runtime = {
    stageEl: null,
    canvas: null,
    ctx: null,
    viewportScale: 1,
    offsetX: 0,
    offsetY: 0,
    rafId: 0,
    resizeObserver: null,
    listenersBound: false,
    lastFrameTime: 0,
    ambientTime: 0,
    stars: [],
    clouds: [],
    ambientMotes: [],
    particles: [],
    waves: [],
    toasts: [],
    movingPlatforms: [],
    collectibles: [],
    gradientCache: {},
    textWidthCache: {},
    initialized: false
  };

  let currentLevelIndex = 0;
  let currentLevel = LEVELS[0];

  const gameStatus = {
    mode: 'title', // 'title' | 'level2_intro' | 'level3_intro' | 'level4_intro' | 'playing' | 'paused' | 'completing' | 'complete' | 'gameover' | 'timeout' | 'victory'
    phase: 'title', // 'title' | 'intro' | 'playing' | 'paused' | 'puzzle_solved' | 'gate_unlocked' | 'completing' | 'completed' | 'gameover'
    previousMode: 'playing',
    prePauseTimerRunning: false,
    puzzleState: 'active', // 'active' | 'solved'
    gateState: 'sealed',   // 'sealed' | 'resonating' | 'unlocked'
    levelCompleted: false,
    transitionCount: 0
  };

  const campaignProgress = {
    totalLevels: TOTAL_PLANNED_LEVELS,
    playableLevels: PLAYABLE_LEVELS,
    currentLevel: 1,
    completedLevels: [],
    bestScore: 0,
    storageAvailable: true
  };

  const playerStatus = {
    x: 155,
    y: 540,
    width: 32,
    height: 48,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    wasOnGround: false,
    scaleX: 1,
    scaleY: 1,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    walkCycle: 0,
    nearbyBellId: null,
    nearbyCrystalId: null,
    nearbyMechanismId: null,
    atGate: false,
    health: 100,
    maxHealth: 100,
    damageFlashTimer: 0,
    healFlashTimer: 0,
    invulnerableTimer: 0
  };

  let bellStates = [];

  const puzzleProgress = {
    targetSequence: [],
    sequenceEntered: [],
    currentStep: 0,
    totalSteps: 0,
    isSolved: false,
    errorFlashTimer: 0
  };

  const gateStatus = {
    x: 1100,
    y: 454,
    width: 68,
    height: 136,
    lockState: 'sealed', // 'sealed' | 'resonating' | 'unlocked'
    isOpen: false,
    openProgress: 0,
    resonatingTimer: 0,
    beamProgress: 0,
    particleTimer: 0,
    sealedToastCooldown: 0
  };

  const timer = {
    elapsed: 0,
    remaining: 0,
    limit: 0,
    isRunning: false
  };

  const score = {
    total: 0,
    bellsActivated: 0,
    combo: 0
  };

  const inputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    interactPressed: false,
    pointer: {
      x: 0,
      y: 0,
      isDown: false,
      clicked: false
    }
  };

  const carillonState = {
    selectedBellId: null,
    hoveredBellId: null,
    hoveredCrystalId: null,
    activeNote: {
      label: '',
      note: '',
      frequency: 0,
      color: PALETTE.goldWarm,
      timer: 0
    },
    prismPulse: 0,
    prismTint: PALETTE.goldWarm
  };

  const stormState = {
    enabled: false,
    fogBands: [],
    rain: [],
    stormClouds: [],
    spotlight: {
      angle: 0.15,
      range: 1180,
      halfSpread: 0.19
    },
    lightning: {
      timer: 6.5,
      flash: 0,
      boltX: 820,
      seed: 1
    }
  };

  const refractionState = {
    enabled: false,
    emitter: { x: 245, y: 155 },
    crystals: [],
    receiver: { id: 'storm-receiver', label: 'Storm Receiver', x: 980, y: 432, radius: 28, lit: false, pulse: 0 },
    alignedCount: 0,
    isSolved: false
  };

  const chordState = {
    enabled: false,
    chordName: 'C Major',
    requiredNotes: ['C4', 'E4', 'G4'],
    registeredNotes: [],
    registeredBellIds: [],
    timeWindow: 4.0,
    windowRemaining: 0,
    isActive: false,
    isSolved: false,
    status: 'idle', // 'idle' | 'listening' | 'success' | 'failed'
    statusMessage: '',
    feedbackTimer: 0,
    resonanceBurst: 0
  };

  const harborState = {
    enabled: false,
    bridgeNotes: ['D4', 'G4'],
    bridgeRegistered: [],
    bridgeWindowRemaining: 0,
    bridgeActive: false,
    bridgeUnlocked: false,
    bridgeAnimProgress: 0,
    beaconNotes: ['C4', 'E4', 'B4'],
    beaconRegistered: [],
    beaconWindowRemaining: 0,
    beaconActive: false,
    beaconLit: false,
    secretLoftUnlocked: false,
    relicsCollected: 0,
    totalRelics: 3,
    isSolved: false
  };

  const cavernState = {
    enabled: false,
    echoSequence: ['C4', 'G4', 'E4'],
    echoEntered: [],
    echoSolved: false,
    echoPlaying: false,
    echoPlayTimer: 0,
    echoPlayStep: -1,
    echoPulseTimer: 0,
    echoTotem: { id: 'echo-totem', label: 'Echo Totem', x: 155, y: 540, radius: 26 },
    hiddenPassageOpen: false,
    hiddenBarrier: { x: 246, y: 240, width: 22, height: 125 },
    doorNotes: ['D4', 'E4', 'B4'],
    doorRegistered: [],
    doorWindowRemaining: 0,
    doorActive: false,
    resonanceDoorOpen: false,
    doorAnimProgress: 0,
    resonanceDoor: { x: 925, y: 260, width: 26, height: 330 },
    crystalClusters: [],
    centralCrystal: { id: 'central-crystal', label: 'Central Crystal', x: 1052, y: 445, radius: 28, activated: false, pulse: 0 },
    relicsCollected: 0,
    totalRelics: 3,
    isSolved: false
  };

  const sanctuaryState = {
    enabled: false,
    ancientNotes: ['C4', 'E4', 'B4'],
    ancientAwakened: [],
    ancientSolved: false,
    ancientBells: [],
    gate1Open: false,
    gate1Anim: 0,
    gate1Rect: { x: 438, y: 260, width: 24, height: 330 },
    bridge1Rect: { x: 415, y: 590, width: 70, height: 18 },
    chamberNotes: ['C4', 'E4', 'G4', 'B4'],
    chamberRegistered: [],
    chamberActive: false,
    chamberWindowRemaining: 0,
    chamberTimeWindow: 6.5,
    chamberSolved: false,
    gateNotes: ['D4', 'G4', 'E4'],
    gateRegistered: [],
    gateActive: false,
    gateWindowRemaining: 0,
    gateTimeWindow: 6.0,
    gate2Open: false,
    gate2Anim: 0,
    gate2Rect: { x: 838, y: 260, width: 24, height: 330 },
    bridge2Rect: { x: 815, y: 590, width: 70, height: 18 },
    centralAltar: { id: 'central-altar', label: 'Central Resonance Altar', x: 1055, y: 540, radius: 28, activated: false, pulse: 0 },
    finaleBurst: 0,
    relicsCollected: 0,
    totalRelics: 3,
    isSolved: false
  };

  const shadowState = {
    enabled: false,
    emitter: { x: 122, y: 185 },
    mirrors: [],
    alignedCount: 0,
    runes: [],
    seals: [],
    sealsRestored: 0,
    totalSeals: 3,
    barrier1Open: false,
    barrier1Anim: 0,
    barrier1: { x: 416, y: 280, width: 24, height: 310, mirrorIndex: 0 },
    barrier2Open: false,
    barrier2Anim: 0,
    barrier2: { x: 786, y: 280, width: 24, height: 310, mirrorIndex: 1 },
    wraiths: [],
    mistBands: [],
    hoveredMirrorId: null,
    hoveredSealId: null,
    nearbySealId: null,
    isSolved: false
  };

  const celestialState = {
    enabled: false,
    crystal: null,
    isSolved: false
  };
  const guidanceState = {
    bellsDiscovered: [],
    hasStruckAnyBell: false
  };

  const completionSequence = {
    active: false,
    timer: 0,
    duration: 0.95,
    playerAlpha: 1
  };

  const uiElements = {
    hud: null,
    hudLevel: null,
    hudStatus: null,
    hudHealthChip: null,
    hudHealth: null,
    hudHealthFill: null,
    hudObjective: null,
    hudPuzzleLabel: null,
    hudPuzzle: null,
    hudNoteLabel: null,
    hudNote: null,
    hudGateLabel: null,
    hudGate: null,
    hudProgress: null,
    hudTimer: null,
    hudScore: null,
    titleScreen: null,
    titleProgress: null,
    titleChapters: null,
    continueLevel2Btn: null,
    pauseScreen: null,
    pauseLevelInfo: null,
    pauseMuteBtn: null,
    completeScreen: null,
    level2IntroScreen: null,
    level3IntroScreen: null,
    level4IntroScreen: null,
    level5IntroScreen: null,
    level6IntroScreen: null,
    level7IntroScreen: null,
    gameoverScreen: null,
    gameoverReplayBtn: null,
    gameoverTitleBtn: null,
    completeEyebrow: null,
    completeHeading: null,
    completeSummary: null,
    completeTeaser: null,
    startBtn: null,
    beginLevel2Btn: null,
    introTitleBtn: null,
    beginLevel3Btn: null,
    level3IntroTitleBtn: null,
    beginLevel4Btn: null,
    level4IntroTitleBtn: null,
    beginLevel5Btn: null,
    level5IntroTitleBtn: null,
    beginLevel6Btn: null,
    level6IntroTitleBtn: null,
    beginLevel7Btn: null,
    level7IntroTitleBtn: null,
    muteBtn: null,
    pauseBtn: null,
    resetBtn: null,
    titleBtn: null,
    resumeBtn: null,
    pauseResetBtn: null,
    pauseTitleBtn: null,
    nextLevelBtn: null,
    completeReplayBtn: null,
    completeTitleBtn: null,
    touchInteract: null
  };

  // =========================================================================
  // 3. WEB AUDIO SYNTHESIS (CARILLON BELLS)
  // =========================================================================

  const BELL_TIMBRES = {
    // Bell I: Warm cathedral bronze carillon (deep body + classic minor-third tierce)
    C4: {
      duration: 2.15,
      gainScale: 1.08,
      filterFreq: 3200,
      strikeRatio: 2.0,
      strikeAmp: 0.22,
      partials: [
        { ratio: 1.0, amp: 0.68, type: 'sine', decay: 1.0 },
        { ratio: 1.5, amp: 0.16, type: 'triangle', decay: 0.65 },
        { ratio: 2.0, amp: 0.24, type: 'sine', decay: 0.72 },
        { ratio: 2.4, amp: 0.11, type: 'sine', decay: 0.52 },
        { ratio: 3.0, amp: 0.06, type: 'sine', decay: 0.35 }
      ]
    },
    // Bell II: Sea-glass coastal chime (shimmering detuned octave pair)
    D4: {
      duration: 1.9,
      gainScale: 1.0,
      filterFreq: 4000,
      strikeRatio: 3.0,
      strikeAmp: 0.2,
      partials: [
        { ratio: 1.0, amp: 0.62, type: 'sine', decay: 1.0 },
        { ratio: 2.0, amp: 0.26, type: 'triangle', decay: 0.78 },
        { ratio: 2.006, amp: 0.14, type: 'sine', decay: 0.75 },
        { ratio: 3.0, amp: 0.12, type: 'sine', decay: 0.48 },
        { ratio: 4.02, amp: 0.05, type: 'sine', decay: 0.32 }
      ]
    },
    // Bell III: Luminous crystal prism bell (pure harmonic clarity + crystalline crown)
    E4: {
      duration: 1.8,
      gainScale: 0.96,
      filterFreq: 4600,
      strikeRatio: 4.0,
      strikeAmp: 0.18,
      partials: [
        { ratio: 1.0, amp: 0.64, type: 'sine', decay: 1.0 },
        { ratio: 2.0, amp: 0.22, type: 'sine', decay: 0.8 },
        { ratio: 3.0, amp: 0.15, type: 'triangle', decay: 0.55 },
        { ratio: 4.0, amp: 0.09, type: 'sine', decay: 0.38 },
        { ratio: 5.02, amp: 0.05, type: 'sine', decay: 0.25 }
      ]
    },
    // Bell IV: Amethyst brass chime (focused triangle body + resonant fifth/ring)
    G4: {
      duration: 1.65,
      gainScale: 0.9,
      filterFreq: 4400,
      strikeRatio: 2.5,
      strikeAmp: 0.22,
      partials: [
        { ratio: 1.0, amp: 0.58, type: 'sine', decay: 1.0 },
        { ratio: 1.0, amp: 0.16, type: 'triangle', decay: 0.55 },
        { ratio: 1.5, amp: 0.14, type: 'sine', decay: 0.62 },
        { ratio: 2.0, amp: 0.24, type: 'sine', decay: 0.7 },
        { ratio: 2.985, amp: 0.11, type: 'sine', decay: 0.45 }
      ]
    },
    // Bell V: Rose-gold celestial spire bell (silvery upper sparkle, gentle level)
    B4: {
      duration: 1.5,
      gainScale: 0.82,
      filterFreq: 5200,
      strikeRatio: 3.5,
      strikeAmp: 0.16,
      partials: [
        { ratio: 1.0, amp: 0.64, type: 'sine', decay: 1.0 },
        { ratio: 2.0, amp: 0.22, type: 'sine', decay: 0.74 },
        { ratio: 2.5, amp: 0.1, type: 'triangle', decay: 0.5 },
        { ratio: 3.99, amp: 0.09, type: 'sine', decay: 0.36 }
      ]
    }
  };

  const audioEngine = {
    ctx: null,
    compressor: null,
    activeVoices: [],
    pendingTimers: [],
    maxVoices: 3,
    muted: false,

    ensureContext: function () {
      if (this.muted) return null;
      if (typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.hasBeenActive && !navigator.userActivation.isActive) {
        return null;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        if (this.ctx.createDynamicsCompressor) {
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
          this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
          this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
          this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
          this.compressor.release.setValueAtTime(0.2, this.ctx.currentTime);
          this.compressor.connect(this.ctx.destination);
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    clearPendingTimers: function () {
      for (let i = 0; i < this.pendingTimers.length; i++) {
        clearTimeout(this.pendingTimers[i]);
      }
      this.pendingTimers = [];
    },

    stopAllVoices: function () {
      this.clearPendingTimers();
      for (let i = 0; i < this.activeVoices.length; i++) {
        this.fadeOutVoice(this.activeVoices[i], 0.04);
      }
      this.activeVoices = [];
    },

    suspend: function () {
      this.clearPendingTimers();
      if (this.ctx && this.ctx.state === 'running' && typeof this.ctx.suspend === 'function') {
        this.ctx.suspend().catch(function () {});
      }
    },

    resume: function () {
      if (!this.muted && this.ctx && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
        this.ctx.resume().catch(function () {});
      }
    },

    fadeOutVoice: function (voice, fadeSeconds) {
      if (!voice || !this.ctx) return;
      const now = this.ctx.currentTime;
      const fade = fadeSeconds || 0.055;
      try {
        voice.master.gain.cancelScheduledValues(now);
        voice.master.gain.setValueAtTime(Math.max(0.0001, voice.master.gain.value), now);
        voice.master.gain.exponentialRampToValueAtTime(0.0001, now + fade);
        for (let i = 0; i < voice.oscs.length; i++) {
          voice.oscs[i].stop(now + fade + 0.02);
        }
      } catch (err) {
        // Ignore already-stopped oscillator nodes
      }
    },

    playBellNote: function (noteName, durationScale, voiceKey) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Prune finished voices
      this.activeVoices = this.activeVoices.filter(function (v) {
        return v.endTime > now;
      });

      // Fade out existing voice on the same bell to prevent muddy buildup
      if (voiceKey) {
        for (let i = this.activeVoices.length - 1; i >= 0; i--) {
          if (this.activeVoices[i].key === voiceKey) {
            this.fadeOutVoice(this.activeVoices[i], 0.045);
            this.activeVoices.splice(i, 1);
          }
        }
      }

      // Limit concurrent bell voices for clean separation
      while (this.activeVoices.length >= this.maxVoices) {
        const oldest = this.activeVoices.shift();
        this.fadeOutVoice(oldest, 0.06);
      }

      const freq = NOTE_FREQUENCIES[noteName] || 329.63;
      const profile = BELL_TIMBRES[noteName] || BELL_TIMBRES.E4;
      const dur = profile.duration * (durationScale || 1);
      const peakGain = 0.17 * profile.gainScale;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(profile.filterFreq, now);
      filter.Q.setValueAtTime(0.7, now);
      filter.connect(this.compressor || ctx.destination);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0005, now + dur);
      master.connect(filter);

      const oscs = [];

      // Crisp clapper strike transient for immediate pitch & metallic attack
      const strikeOsc = ctx.createOscillator();
      const strikeGain = ctx.createGain();
      strikeOsc.type = 'triangle';
      strikeOsc.frequency.setValueAtTime(freq * profile.strikeRatio, now);
      strikeGain.gain.setValueAtTime(0.0001, now);
      strikeGain.gain.exponentialRampToValueAtTime(profile.strikeAmp, now + 0.004);
      strikeGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.095);
      strikeOsc.connect(strikeGain);
      strikeGain.connect(master);
      strikeOsc.start(now);
      strikeOsc.stop(now + 0.12);
      oscs.push(strikeOsc);

      // Sustained harmonic signature partials
      for (let i = 0; i < profile.partials.length; i++) {
        const p = profile.partials[i];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(freq * p.ratio, now);
        gain.gain.setValueAtTime(p.amp, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + dur * p.decay);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + dur + 0.05);
        oscs.push(osc);
      }

      this.activeVoices.push({
        key: voiceKey || noteName,
        master: master,
        oscs: oscs,
        endTime: now + dur
      });
    },

    playHarmonicResonance: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25];
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.11, now + 0.18);
      master.gain.exponentialRampToValueAtTime(0.0005, now + 2.2);
      master.connect(this.compressor || ctx.destination);

      for (let i = 0; i < notes.length; i++) {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.045);
        voiceGain.gain.setValueAtTime(0.28 - i * 0.03, now);
        osc.connect(voiceGain);
        voiceGain.connect(master);
        osc.start(now + i * 0.045);
        osc.stop(now + 2.28);
      }
    },

    playSoftMismatch: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.28);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.34);

      osc.connect(gain);
      gain.connect(this.compressor || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    },

    playErrorTone: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.exponentialRampToValueAtTime(112, now + 0.28);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);

      osc.connect(gain);
      gain.connect(this.compressor || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    },

    playGateUnlock: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + 0.55);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 2.1);
      filter.connect(this.compressor || ctx.destination);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.14, now + 0.08);
      master.gain.exponentialRampToValueAtTime(0.0005, now + 2.35);
      master.connect(filter);

      // Warm stone-unsealing harmonic undertone
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(130.81, now); // C3
      bassGain.gain.setValueAtTime(0.32, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      bass.connect(bassGain);
      bassGain.connect(master);
      bass.start(now);
      bass.stop(now + 1.45);

      // Ascending crystalline portal chime shimmer (G4 -> B4 -> D5 -> G5)
      const shimmerNotes = [392.00, 493.88, 587.33, 783.99];
      for (let i = 0; i < shimmerNotes.length; i++) {
        const start = now + i * 0.085;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(shimmerNotes[i], start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.24 - i * 0.03, start + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0006, start + 1.85);
        osc.connect(g);
        g.connect(master);
        osc.start(start);
        osc.stop(start + 1.9);
      }
    },

    playCrystalChime: function (isAligned) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = isAligned ? 659.25 : 523.25; // E5 when aligned, C5 when rotating
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(baseFreq * 1.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(isAligned ? 0.11 : 0.075, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + (isAligned ? 0.75 : 0.42));

      osc.connect(gain);
      harmonic.connect(gain);
      gain.connect(this.compressor || ctx.destination);
      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.8);
      harmonic.stop(now + 0.8);
    },

    playDistantThunder: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const dur = 1.6;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.exponentialRampToValueAtTime(55, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.compressor || ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    },

    playCollectible: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [659.25, 987.77];
      for (let i = 0; i < notes.length; i++) {
        const t = now + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.095, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.42);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(t);
        osc.stop(t + 0.46);
      }
    },

    playMechanismUnlock: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const tones = [196.00, 293.66, 392.00];
      for (let i = 0; i < tones.length; i++) {
        const t = now + i * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(tones[i], t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.11 - i * 0.02, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.72);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(t);
        osc.stop(t + 0.78);
      }
    },

    playCavernEcho: function (noteName, stepOffsetSeconds) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = NOTE_FREQUENCIES[noteName] || 261.63;
      const delay = stepOffsetSeconds || 0;
      const echoes = [0, 0.24, 0.48];
      const amps = [0.11, 0.055, 0.028];
      const base = ctx.currentTime + delay;
      for (let i = 0; i < echoes.length; i++) {
        const t = base + echoes[i];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(amps[i], t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.52);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(t);
        osc.stop(t + 0.56);
      }
    },

    playCentralCrystal: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const chord = [261.63, 329.63, 392.00, 493.88, 523.25];
      for (let i = 0; i < chord.length; i++) {
        const t = now + i * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(chord[i], t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.085, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.85);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(t);
        osc.stop(t + 1.9);
      }
    },

    playFinaleChord: function () {
      const self = this;
      const arpeggio = ['C4', 'D4', 'E4', 'G4', 'B4', 'C5'];
      for (let i = 0; i < arpeggio.length; i++) {
        (function (idx) {
          const timerId = setTimeout(function () {
            const pos = self.pendingTimers.indexOf(timerId);
            if (pos !== -1) self.pendingTimers.splice(pos, 1);
            if (!self.muted && gameStatus.mode !== 'paused') {
              self.playBellNote(arpeggio[idx], 1.15);
            }
          }, idx * 85);
          self.pendingTimers.push(timerId);
        })(i);
      }
    },

    playSealRestore: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [329.63, 493.88, 659.25, 987.77];
      for (let i = 0; i < notes.length; i++) {
        const t = now + i * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.095, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.85);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(t);
        osc.stop(t + 0.9);
      }
    },

    playShadowBanish: function () {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.38);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.42);
      osc.connect(gain);
      gain.connect(this.compressor || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.44);
    },

    playGateChord: function () {
      const self = this;
      const chord = ['C4', 'E4', 'G4', 'C5'];
      for (let i = 0; i < chord.length; i++) {
        (function (idx) {
          const timerId = setTimeout(function () {
            const pos = self.pendingTimers.indexOf(timerId);
            if (pos !== -1) self.pendingTimers.splice(pos, 1);
            if (!self.muted && gameStatus.mode !== 'paused') {
              self.playBellNote(chord[idx], 1.25);
            }
          }, idx * 95);
          self.pendingTimers.push(timerId);
        })(i);
      }
    }
  };

  // =========================================================================
  // 4. STARFIELD, RESIZE & COORDINATE MAPPING
  // =========================================================================

  function createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: ((i * 193) % (WORLD_WIDTH - 40)) + 20,
        y: 22 + ((i * 89) % 260),
        size: i % 4 === 0 ? 1.9 : 1.15,
        phase: i * 0.7
      });
    }
    return stars;
  }

  function createClouds(count) {
    const clouds = [];
    for (let i = 0; i < count; i++) {
      clouds.push({
        x: (i * 230) % (WORLD_WIDTH + 280) - 140,
        y: 68 + ((i * 57) % 185),
        width: 170 + (i % 3) * 65,
        height: 30 + (i % 2) * 14,
        speed: 6.5 + (i % 4) * 2.4,
        alpha: 0.18 + (i % 3) * 0.07
      });
    }
    return clouds;
  }

  function createAmbientMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: ((i * 137) % (WORLD_WIDTH - 40)) + 20,
        y: 120 + ((i * 97) % 480),
        radius: 1.2 + (i % 3) * 0.7,
        speedY: -7 - (i % 4) * 3.5,
        swayAmp: 10 + (i % 3) * 6,
        phase: i * 0.9,
        warm: i % 3 === 0
      });
    }
    return motes;
  }

  function createStormFogBands() {
    return [
      { x: 40, y: 446, width: 520, height: 48, speed: 18, baseAlpha: 0.12, parallax: 0.6 },
      { x: 580, y: 486, width: 640, height: 54, speed: -24, baseAlpha: 0.14, parallax: 0.75 },
      { x: 210, y: 312, width: 470, height: 44, speed: 29, baseAlpha: 0.09, parallax: 0.5 },
      { x: 700, y: 382, width: 580, height: 52, speed: -19, baseAlpha: 0.11, parallax: 0.8 },
      { x: 130, y: 524, width: 560, height: 50, speed: 34, baseAlpha: 0.13, parallax: 0.9 },
      { x: 640, y: 566, width: 500, height: 42, speed: -27, baseAlpha: 0.1, parallax: 1.0 }
    ];
  }

  function createStormRain(count) {
    const drops = [];
    for (let i = 0; i < count; i++) {
      drops.push({
        x: (i * 173) % WORLD_WIDTH,
        y: (i * 109) % WORLD_HEIGHT,
        length: 10 + (i % 4) * 4,
        speedX: -85 - (i % 3) * 20,
        speedY: 430 + (i % 4) * 45,
        alpha: 0.14 + (i % 3) * 0.06
      });
    }
    return drops;
  }

  function createStormClouds(count) {
    const clouds = [];
    for (let i = 0; i < count; i++) {
      clouds.push({
        x: (i * 210) % (WORLD_WIDTH + 320) - 160,
        y: 48 + ((i * 49) % 150),
        width: 220 + (i % 3) * 75,
        height: 44 + (i % 2) * 16,
        speed: 14 + (i % 4) * 4.5,
        alpha: 0.34 + (i % 3) * 0.1
      });
    }
    return clouds;
  }

  function resizeCanvas() {
    if (!runtime.stageEl || !runtime.canvas) return;

    const rect = runtime.stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pixelWidth = Math.max(1, Math.floor(rect.width * dpr));
    const pixelHeight = Math.max(1, Math.floor(rect.height * dpr));

    if (runtime.canvas.width !== pixelWidth || runtime.canvas.height !== pixelHeight) {
      runtime.canvas.width = pixelWidth;
      runtime.canvas.height = pixelHeight;
    }

    const scaleX = pixelWidth / WORLD_WIDTH;
    const scaleY = pixelHeight / WORLD_HEIGHT;
    runtime.viewportScale = Math.min(scaleX, scaleY);
    runtime.offsetX = (pixelWidth - WORLD_WIDTH * runtime.viewportScale) * 0.5;
    runtime.offsetY = (pixelHeight - WORLD_HEIGHT * runtime.viewportScale) * 0.5;
  }

  function screenToWorld(clientX, clientY) {
    const rect = runtime.canvas.getBoundingClientRect();
    const dpr = runtime.canvas.width / Math.max(1, rect.width);
    const canvasX = (clientX - rect.left) * dpr;
    const canvasY = (clientY - rect.top) * dpr;

    return {
      x: (canvasX - runtime.offsetX) / runtime.viewportScale,
      y: (canvasY - runtime.offsetY) / runtime.viewportScale
    };
  }

  // =========================================================================
  // 5. LEVEL LOADING, STATE RESET & GAME FLOW
  // =========================================================================

  function clearInputs() {
    inputState.left = false;
    inputState.right = false;
    inputState.up = false;
    inputState.down = false;
    inputState.jumpPressed = false;
    inputState.interactPressed = false;
    inputState.pointer.isDown = false;
    inputState.pointer.clicked = false;
  }

  function sanitizeCompletedLevels(list) {
    if (!Array.isArray(list)) return [];
    const seen = {};
    const valid = [];
    for (let i = 0; i < list.length; i++) {
      const n = Number(list[i]);
      if (Number.isInteger(n) && n >= 1 && n <= PLAYABLE_LEVELS && !seen[n]) {
        seen[n] = true;
        valid.push(n);
      }
    }
    valid.sort(function (a, b) { return a - b; });
    return valid;
  }

  function loadCampaignProgress() {
    campaignProgress.completedLevels = [];
    campaignProgress.currentLevel = 1;
    campaignProgress.bestScore = 0;
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        campaignProgress.storageAvailable = false;
        return;
      }
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;

      campaignProgress.completedLevels = sanitizeCompletedLevels(parsed.completedLevels);
      const savedLevel = Number(parsed.currentLevel);
      if (Number.isInteger(savedLevel) && savedLevel >= 1 && savedLevel <= PLAYABLE_LEVELS) {
        campaignProgress.currentLevel = savedLevel;
      }
      const savedBest = Number(parsed.bestScore);
      if (Number.isFinite(savedBest) && savedBest >= 0) {
        campaignProgress.bestScore = Math.round(savedBest);
      }
    } catch (err) {
      campaignProgress.storageAvailable = false;
    }
  }

  function saveCampaignProgress() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        campaignProgress.storageAvailable = false;
        return;
      }
      const payload = {
        totalLevels: TOTAL_PLANNED_LEVELS,
        playableLevels: PLAYABLE_LEVELS,
        currentLevel: campaignProgress.currentLevel,
        completedLevels: sanitizeCompletedLevels(campaignProgress.completedLevels),
        bestScore: Math.max(0, Math.round(campaignProgress.bestScore || 0)),
        updatedAt: new Date().toISOString()
      };
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      campaignProgress.storageAvailable = false;
    }
  }

  function recordLevelCompleted(levelNumber, finalScore) {
    if (Number.isInteger(levelNumber) && levelNumber >= 1 && levelNumber <= PLAYABLE_LEVELS) {
      if (campaignProgress.completedLevels.indexOf(levelNumber) === -1) {
        campaignProgress.completedLevels.push(levelNumber);
        campaignProgress.completedLevels = sanitizeCompletedLevels(campaignProgress.completedLevels);
      }
      campaignProgress.currentLevel = Math.min(PLAYABLE_LEVELS, levelNumber + 1);
    }
    if (Number.isFinite(finalScore) && finalScore > campaignProgress.bestScore) {
      campaignProgress.bestScore = Math.round(finalScore);
    }
    saveCampaignProgress();
  }

  function syncGamePhase() {
    if (gameStatus.mode === 'playing') {
      if (gateStatus.lockState === 'unlocked') {
        gameStatus.gateState = 'unlocked';
        gameStatus.phase = 'gate_unlocked';
      } else if (gameStatus.puzzleState === 'solved') {
        gameStatus.phase = 'puzzle_solved';
      } else {
        gameStatus.phase = 'playing';
      }
    } else if (
      gameStatus.mode === 'level2_intro' ||
      gameStatus.mode === 'level3_intro' ||
      gameStatus.mode === 'level4_intro' ||
      gameStatus.mode === 'level5_intro' ||
      gameStatus.mode === 'level6_intro' ||
      gameStatus.mode === 'level7_intro'
    ) {
      gameStatus.phase = 'intro';
    } else if (gameStatus.mode === 'complete' || gameStatus.mode === 'victory') {
      gameStatus.phase = 'completed';
    } else {
      gameStatus.phase = gameStatus.mode;
    }
  }

  function transitionGameMode(nextMode, force) {
    if (!force && gameStatus.mode === nextMode) return false;
    if (!force) {
      const allowed = VALID_TRANSITIONS[gameStatus.mode] || [];
      if (allowed.indexOf(nextMode) === -1) {
        return false;
      }
    }
    gameStatus.mode = nextMode;
    gameStatus.transitionCount += 1;
    timer.isRunning = nextMode === 'playing';
    syncGamePhase();
    return true;
  }

  function damagePlayer(amount, reason) {
    if (gameStatus.mode !== 'playing') return false;
    const dmg = Math.max(0, Number(amount) || 0);
    if (dmg <= 0 || playerStatus.invulnerableTimer > 0) return false;

    playerStatus.health = Math.max(0, playerStatus.health - dmg);
    playerStatus.damageFlashTimer = 0.5;
    playerStatus.healFlashTimer = 0;
    playerStatus.invulnerableTimer = 0.6;
    audioEngine.playSoftMismatch();
    addToast(reason || ('-' + Math.round(dmg) + ' Health'), playerStatus.x + playerStatus.width * 0.5, playerStatus.y - 24, PALETTE.dangerRed);

    if (playerStatus.health <= 0) {
      clearInputs();
      transitionGameMode('gameover', true);
      syncOverlays();
    }
    updateHud();
    return true;
  }

  function healPlayer(amount, reason) {
    if (gameStatus.mode !== 'playing') return false;
    const heal = Math.max(0, Number(amount) || 0);
    if (heal <= 0 || playerStatus.health >= playerStatus.maxHealth) return false;

    playerStatus.health = Math.min(playerStatus.maxHealth, playerStatus.health + heal);
    playerStatus.healFlashTimer = 0.5;
    addToast(reason || ('+' + Math.round(heal) + ' Health'), playerStatus.x + playerStatus.width * 0.5, playerStatus.y - 24, '#63d8cb');
    updateHud();
    return true;
  }

  function loadLevel(levelIndex, preserveScore) {
    currentLevelIndex = Math.max(0, Math.min(levelIndex, PLAYABLE_LEVELS - 1));
    currentLevel = LEVELS[currentLevelIndex];

    // Reset player
    playerStatus.x = currentLevel.spawn.x;
    playerStatus.y = currentLevel.spawn.y;
    playerStatus.vx = 0;
    playerStatus.vy = 0;
    playerStatus.facing = 1;
    playerStatus.onGround = false;
    playerStatus.wasOnGround = false;
    playerStatus.scaleX = 1;
    playerStatus.scaleY = 1;
    playerStatus.coyoteTimer = 0;
    playerStatus.jumpBufferTimer = 0;
    playerStatus.walkCycle = 0;
    playerStatus.nearbyBellId = null;
    playerStatus.nearbyCrystalId = null;
    playerStatus.nearbyMechanismId = null;
    playerStatus.atGate = false;
    playerStatus.health = playerStatus.maxHealth;
    playerStatus.damageFlashTimer = 0;
    playerStatus.healFlashTimer = 0;
    playerStatus.invulnerableTimer = 0;

    // Reset bells
    const defaultColors = ['#f4c35c', '#63d8cb', '#78baf8', '#b798f8', '#f29cc0'];
    bellStates = currentLevel.bells.map(function (b, idx) {
      return {
        id: b.id,
        label: b.label,
        note: b.note,
        frequency: NOTE_FREQUENCIES[b.note] || 329.63,
        x: b.x,
        y: b.y,
        radius: b.radius,
        scale: b.scale || Math.max(0.84, 1.12 - idx * 0.06),
        color: b.color || defaultColors[idx % defaultColors.length],
        hotkey: String(idx + 1),
        targetOrder: b.targetOrder,
        activated: false,
        swingAngle: 0,
        swingVel: 0,
        vibration: 0,
        pulse: 0,
        beamFlash: 0,
        noteFlash: 0,
        registered: false,
        lastStrikeTime: 0
      };
    });

    carillonState.selectedBellId = bellStates.length > 0 ? bellStates[0].id : null;
    carillonState.hoveredBellId = null;
    carillonState.hoveredCrystalId = null;
    carillonState.activeNote = {
      label: '',
      note: '',
      frequency: 0,
      color: PALETTE.goldWarm,
      timer: 0
    };
    carillonState.prismPulse = 0;
    carillonState.prismTint = PALETTE.goldWarm;

    // Reset puzzle & harmonic chord state
    const puzzleCfg = currentLevel.puzzle || {};
    puzzleProgress.targetSequence = (puzzleCfg.targetSequence || []).slice();
    puzzleProgress.sequenceEntered = [];
    puzzleProgress.currentStep = 0;
    puzzleProgress.totalSteps = puzzleProgress.targetSequence.length;
    puzzleProgress.isSolved = false;
    puzzleProgress.errorFlashTimer = 0;

    chordState.enabled = puzzleCfg.type === 'chord';
    chordState.chordName = puzzleCfg.chordName || 'C Major';
    chordState.requiredNotes = (puzzleCfg.requiredNotes || ['C4', 'E4', 'G4']).slice();
    chordState.registeredNotes = [];
    chordState.registeredBellIds = [];
    chordState.timeWindow = puzzleCfg.timeWindow || 4.0;
    chordState.windowRemaining = 0;
    chordState.isActive = false;
    chordState.isSolved = false;
    chordState.status = 'idle';
    chordState.statusMessage = '';
    chordState.feedbackTimer = 0;
    chordState.resonanceBurst = 0;

    // Reset storm & Light Refraction state (Level 2)
    stormState.enabled = Boolean(currentLevel.storm);
    stormState.spotlight.angle = 0.15;
    stormState.lightning.timer = 6.5;
    stormState.lightning.flash = 0;
    if (stormState.enabled) {
      if (stormState.fogBands.length === 0) stormState.fogBands = createStormFogBands();
      if (stormState.rain.length === 0) stormState.rain = createStormRain(56);
      if (stormState.stormClouds.length === 0) stormState.stormClouds = createStormClouds(8);
    }

    refractionState.enabled = puzzleCfg.type === 'refraction';
    refractionState.isSolved = false;
    refractionState.alignedCount = 0;

    if (refractionState.enabled) {
      const em = puzzleCfg.emitter || currentLevel.lens;
      refractionState.emitter = { x: em.x, y: em.y };
      refractionState.crystals = (puzzleCfg.crystals || []).map(function (c) {
        const initIdx = typeof c.initialIndex === 'number' ? c.initialIndex : 0;
        const angle = c.angles[initIdx];
        return {
          id: c.id,
          label: c.label,
          x: c.x,
          y: c.y,
          radius: c.radius || 26,
          angles: c.angles.slice(),
          angleIndex: initIdx,
          targetAngleIndex: c.targetAngleIndex,
          currentAngle: angle,
          targetAngle: angle,
          lit: false,
          pulse: 0
        };
      });
      const rec = puzzleCfg.receiver || { id: 'storm-receiver', label: 'Storm Receiver', x: 980, y: 432, radius: 28 };
      refractionState.receiver = {
        id: rec.id,
        label: rec.label,
        x: rec.x,
        y: rec.y,
        radius: rec.radius || 28,
        lit: false,
        pulse: 0
      };
      evaluateRefractionChain(false);
    } else {
      refractionState.crystals = [];
      refractionState.receiver.lit = false;
    }

    // Reset moving platforms & collectibles (Levels 3 & 4)
    runtime.movingPlatforms = (currentLevel.movingPlatforms || []).map(function (mp) {
      const phase = mp.phase || 0;
      const offset = Math.sin(phase) * (mp.amp || 0);
      const ix = mp.axis === 'x' ? mp.baseX + offset : mp.baseX;
      const iy = mp.axis === 'y' ? mp.baseY + offset : mp.baseY;
      return {
        id: mp.id,
        label: mp.label || '',
        baseX: mp.baseX,
        baseY: mp.baseY,
        x: ix,
        y: iy,
        dx: 0,
        dy: 0,
        width: mp.width,
        height: mp.height || 18,
        axis: mp.axis || 'x',
        amp: mp.amp || 40,
        speed: mp.speed || 1,
        phase: phase,
        kind: 'ledge'
      };
    });

    runtime.collectibles = (currentLevel.collectibles || []).map(function (col) {
      return {
        id: col.id,
        label: col.label,
        x: col.x,
        y: col.y,
        radius: col.radius || 14,
        secretLoft: Boolean(col.secretLoft),
        requiresBridge: Boolean(col.requiresBridge),
        secretVault: Boolean(col.secretVault),
        collected: false
      };
    });

    // Reset Level 3: The Forgotten Harbor
    harborState.enabled = puzzleCfg.type === 'harbor';
    harborState.bridgeNotes = (puzzleCfg.bridgeNotes || ['D4', 'G4']).slice();
    harborState.bridgeRegistered = [];
    harborState.bridgeWindowRemaining = 0;
    harborState.bridgeActive = false;
    harborState.bridgeUnlocked = false;
    harborState.bridgeAnimProgress = 0;
    harborState.beaconNotes = (puzzleCfg.beaconNotes || ['C4', 'E4', 'B4']).slice();
    harborState.beaconRegistered = [];
    harborState.beaconWindowRemaining = 0;
    harborState.beaconActive = false;
    harborState.beaconLit = false;
    harborState.secretLoftUnlocked = false;
    harborState.relicsCollected = 0;
    harborState.totalRelics = runtime.collectibles.length;
    harborState.isSolved = false;
    if (harborState.enabled && stormState.fogBands.length === 0) {
      stormState.fogBands = createStormFogBands();
    }

    // Reset Level 4: The Echoing Caverns
    cavernState.enabled = puzzleCfg.type === 'cavern';
    cavernState.echoSequence = (puzzleCfg.echoSequence || ['C4', 'G4', 'E4']).slice();
    cavernState.echoEntered = [];
    cavernState.echoSolved = false;
    cavernState.echoPlaying = false;
    cavernState.echoPlayTimer = 0;
    cavernState.echoPlayStep = -1;
    cavernState.echoPulseTimer = 0;
    cavernState.hiddenPassageOpen = false;
    cavernState.hiddenBarrier = puzzleCfg.hiddenBarrier ? Object.assign({}, puzzleCfg.hiddenBarrier) : { x: 246, y: 240, width: 22, height: 125 };
    cavernState.doorNotes = (puzzleCfg.doorNotes || ['D4', 'E4', 'B4']).slice();
    cavernState.doorRegistered = [];
    cavernState.doorWindowRemaining = 0;
    cavernState.doorActive = false;
    cavernState.resonanceDoorOpen = false;
    cavernState.doorAnimProgress = 0;
    cavernState.resonanceDoor = puzzleCfg.resonanceDoor ? Object.assign({}, puzzleCfg.resonanceDoor) : { x: 925, y: 260, width: 26, height: 330 };
    cavernState.echoTotem = puzzleCfg.echoTotem ? Object.assign({}, puzzleCfg.echoTotem) : { id: 'echo-totem', label: 'Echo Totem', x: 155, y: 540, radius: 26 };
    const cc = puzzleCfg.centralCrystal || { id: 'central-crystal', label: 'Central Crystal', x: 1052, y: 445, radius: 28 };
    cavernState.centralCrystal = {
      id: cc.id,
      label: cc.label,
      x: cc.x,
      y: cc.y,
      radius: cc.radius || 28,
      activated: false,
      pulse: 0
    };
    cavernState.crystalClusters = (puzzleCfg.crystalClusters || []).map(function (cl) {
      return {
        id: cl.id,
        note: cl.note,
        label: cl.label,
        x: cl.x,
        y: cl.y,
        color: cl.color,
        pulse: 0,
        attuned: false
      };
    });
    cavernState.relicsCollected = 0;
    cavernState.totalRelics = runtime.collectibles.length;
    cavernState.isSolved = false;

    // Reset Level 5: The Final Resonance Sanctuary
    sanctuaryState.enabled = puzzleCfg.type === 'sanctuary';
    sanctuaryState.ancientNotes = (puzzleCfg.ancientNotes || ['C4', 'E4', 'B4']).slice();
    sanctuaryState.ancientAwakened = [];
    sanctuaryState.ancientSolved = false;
    sanctuaryState.ancientBells = (puzzleCfg.ancientBells || []).map(function (ab) {
      return {
        id: ab.id,
        note: ab.note,
        label: ab.label,
        x: ab.x,
        y: ab.y,
        awakened: false,
        pulse: 0
      };
    });
    sanctuaryState.gate1Open = false;
    sanctuaryState.gate1Anim = 0;
    sanctuaryState.gate1Rect = puzzleCfg.gate1Rect ? Object.assign({}, puzzleCfg.gate1Rect) : { x: 438, y: 260, width: 24, height: 330 };
    sanctuaryState.bridge1Rect = puzzleCfg.bridge1Rect ? Object.assign({}, puzzleCfg.bridge1Rect) : { x: 415, y: 590, width: 70, height: 18 };
    sanctuaryState.chamberNotes = (puzzleCfg.chamberNotes || ['C4', 'E4', 'G4', 'B4']).slice();
    sanctuaryState.chamberRegistered = [];
    sanctuaryState.chamberActive = false;
    sanctuaryState.chamberWindowRemaining = 0;
    sanctuaryState.chamberTimeWindow = puzzleCfg.chamberTimeWindow || 6.5;
    sanctuaryState.chamberSolved = false;
    sanctuaryState.gateNotes = (puzzleCfg.gateNotes || ['D4', 'G4', 'E4']).slice();
    sanctuaryState.gateRegistered = [];
    sanctuaryState.gateActive = false;
    sanctuaryState.gateWindowRemaining = 0;
    sanctuaryState.gateTimeWindow = puzzleCfg.gateTimeWindow || 6.0;
    sanctuaryState.gate2Open = false;
    sanctuaryState.gate2Anim = 0;
    sanctuaryState.gate2Rect = puzzleCfg.gate2Rect ? Object.assign({}, puzzleCfg.gate2Rect) : { x: 838, y: 260, width: 24, height: 330 };
    sanctuaryState.bridge2Rect = puzzleCfg.bridge2Rect ? Object.assign({}, puzzleCfg.bridge2Rect) : { x: 815, y: 590, width: 70, height: 18 };
    const ca = puzzleCfg.centralAltar || { id: 'central-altar', label: 'Central Resonance Altar', x: 1055, y: 540, radius: 28 };
    sanctuaryState.centralAltar = {
      id: ca.id,
      label: ca.label,
      x: ca.x,
      y: ca.y,
      radius: ca.radius || 28,
      activated: false,
      pulse: 0
    };
    sanctuaryState.finaleBurst = 0;
    sanctuaryState.relicsCollected = 0;
    sanctuaryState.totalRelics = runtime.collectibles.length;
    sanctuaryState.isSolved = false;

    // Reset Level 7: The Celestial Temple
    celestialState.enabled = puzzleCfg.type === 'celestial';
    celestialState.isSolved = false;
    celestialState.crystal = celestialState.enabled && puzzleCfg.crystal
      ? createCelestialCrystal(puzzleCfg.crystal.x, puzzleCfg.crystal.y)
      : null;
    // Reset Level 6: The Shadow Realm
    shadowState.enabled = puzzleCfg.type === 'shadow';
    shadowState.hoveredMirrorId = null;
    shadowState.hoveredSealId = null;
    shadowState.nearbySealId = null;
    shadowState.sealsRestored = 0;
    shadowState.alignedCount = 0;
    shadowState.barrier1Open = false;
    shadowState.barrier1Anim = 0;
    shadowState.barrier2Open = false;
    shadowState.barrier2Anim = 0;
    shadowState.isSolved = false;
    if (shadowState.enabled) {
      const em = puzzleCfg.emitter || currentLevel.lens;
      shadowState.emitter = { x: em.x, y: em.y };
      shadowState.mirrors = (puzzleCfg.mirrors || []).map(function (m) {
        const initIdx = typeof m.initialIndex === 'number' ? m.initialIndex : 0;
        const angle = m.angles[initIdx];
        return {
          id: m.id,
          label: m.label,
          x: m.x,
          y: m.y,
          radius: m.radius || 26,
          angles: m.angles.slice(),
          angleIndex: initIdx,
          targetAngleIndex: m.targetAngleIndex,
          currentAngle: angle,
          targetAngle: angle,
          lit: false,
          pulse: 0
        };
      });
      shadowState.runes = (puzzleCfg.runes || []).map(function (r) {
        return {
          id: r.id,
          glyph: r.glyph,
          label: r.label,
          x: r.x,
          y: r.y,
          revealed: false,
          pulse: 0
        };
      });
      shadowState.seals = (puzzleCfg.seals || []).map(function (s) {
        return {
          id: s.id,
          label: s.label,
          shortLabel: s.shortLabel || s.label,
          variant: s.variant || 'sunburst',
          x: s.x,
          y: s.y,
          radius: s.radius || 24,
          mirrorIndex: s.mirrorIndex || 0,
          illuminated: false,
          restored: false,
          pulse: 0
        };
      });
      shadowState.totalSeals = shadowState.seals.length;
      shadowState.barrier1 = puzzleCfg.barrier1
        ? Object.assign({}, puzzleCfg.barrier1)
        : { x: 416, y: 280, width: 24, height: 310, mirrorIndex: 0 };
      shadowState.barrier2 = puzzleCfg.barrier2
        ? Object.assign({}, puzzleCfg.barrier2)
        : { x: 786, y: 280, width: 24, height: 310, mirrorIndex: 1 };
      shadowState.wraiths = (puzzleCfg.wraiths || []).map(function (w) {
        return {
          id: w.id,
          x: w.x,
          minX: w.minX,
          maxX: w.maxX,
          y: w.y,
          radius: w.radius || 18,
          speed: w.speed || 62,
          dir: w.dir || 1,
          sealIndex: typeof w.sealIndex === 'number' ? w.sealIndex : 1,
          banished: false,
          fade: 1
        };
      });
      shadowState.mistBands = [
        { x: 240, y: 572, width: 420, height: 68, speed: 14, alpha: 0.24 },
        { x: 640, y: 545, width: 460, height: 76, speed: -18, alpha: 0.28 },
        { x: 1020, y: 568, width: 380, height: 66, speed: 12, alpha: 0.22 },
        { x: 420, y: 465, width: 360, height: 54, speed: 10, alpha: 0.14 },
        { x: 880, y: 455, width: 340, height: 52, speed: -11, alpha: 0.14 }
      ];
      evaluateShadowChain(false);
    } else {
      shadowState.mirrors = [];
      shadowState.runes = [];
      shadowState.seals = [];
      shadowState.wraiths = [];
      shadowState.mistBands = [];
    }

    // Reset gate
    gateStatus.x = currentLevel.gate.x;
    gateStatus.y = currentLevel.gate.y;
    gateStatus.width = currentLevel.gate.width;
    gateStatus.height = currentLevel.gate.height;
    gateStatus.lockState = 'sealed';
    gateStatus.isOpen = false;
    gateStatus.openProgress = 0;
    gateStatus.resonatingTimer = 0;
    gateStatus.beamProgress = 0;
    gateStatus.particleTimer = 0;
    gateStatus.sealedToastCooldown = 0;

    // Reset timer
    timer.elapsed = 0;
    timer.limit = currentLevel.timeLimit || 0;
    timer.remaining = timer.limit;
    timer.isRunning = gameStatus.mode === 'playing';

    if (!preserveScore) {
      score.total = 0;
      score.bellsActivated = 0;
      score.combo = 0;
    } else {
      score.combo = 0;
    }

    runtime.particles = [];
    runtime.waves = [];
    runtime.toasts = [];
    audioEngine.stopAllVoices();
    gameStatus.levelCompleted = false;
    gameStatus.puzzleState = 'active';
    gameStatus.gateState = 'sealed';
    campaignProgress.currentLevel = currentLevel.id;
    guidanceState.bellsDiscovered = [];
    guidanceState.hasStruckAnyBell = false;
    completionSequence.active = false;
    completionSequence.timer = 0;
    completionSequence.playerAlpha = 1;

    syncGamePhase();
    updateHud();
  }

  function isLevelUnlocked(levelNumber) {
    if (levelNumber < 1 || levelNumber > PLAYABLE_LEVELS) return false;
    if (levelNumber === 1) return true;
    return campaignProgress.completedLevels.indexOf(levelNumber - 1) !== -1;
  }

  function getHighestUnlockedLevel() {
    let highest = 1;
    for (let lvl = 2; lvl <= PLAYABLE_LEVELS; lvl++) {
      if (isLevelUnlocked(lvl)) highest = lvl;
    }
    return highest;
  }

  function startGame() {
    audioEngine.ensureContext();
    clearInputs();
    transitionGameMode('playing', true);
    loadLevel(0, false);
    timer.isRunning = true;
    syncOverlays();
    updateHud();
  }

  function openLevelIntro(levelIndex) {
    const idx = Math.max(0, Math.min(levelIndex, PLAYABLE_LEVELS - 1));
    if (idx === 0) {
      startGame();
      return;
    }
    const introMode = 'level' + (idx + 1) + '_intro';
    audioEngine.ensureContext();
    clearInputs();
    if (!transitionGameMode(introMode, gameStatus.mode === 'title')) return;
    loadLevel(idx, idx > 0);
    timer.isRunning = false;
    syncOverlays();
    updateHud();
  }

  function beginLevel(levelIndex) {
    const idx = Math.max(0, Math.min(levelIndex, PLAYABLE_LEVELS - 1));
    audioEngine.ensureContext();
    clearInputs();
    if (!transitionGameMode('playing', gameStatus.mode === 'title')) return;
    loadLevel(idx, idx > 0);
    timer.isRunning = true;
    syncOverlays();
    updateHud();
  }

  function launchChapterFromTitle(levelNumber) {
    if (gameStatus.mode !== 'title') return;
    if (!isLevelUnlocked(levelNumber)) return;
    openLevelIntro(levelNumber - 1);
  }

  function continueFromTitle() {
    if (gameStatus.mode !== 'title') return;
    const highest = getHighestUnlockedLevel();
    if (highest > 1) {
      openLevelIntro(highest - 1);
    } else {
      startGame();
    }
  }

  function resetCurrentChamber() {
    audioEngine.ensureContext();
    clearInputs();
    transitionGameMode('playing', true);
    loadLevel(currentLevelIndex, currentLevelIndex > 0);
    timer.isRunning = true;
    syncOverlays();
    updateHud();
  }

  function resetGame() {
    clearInputs();
    loadLevel(0, false);
    if (gameStatus.mode === 'playing') {
      timer.isRunning = true;
    }
    syncOverlays();
    updateHud();
  }

  function togglePause() {
    if (gameStatus.mode !== 'playing' && gameStatus.mode !== 'paused') return;
    clearInputs();
    if (gameStatus.mode === 'playing') {
      gameStatus.previousMode = 'playing';
      gameStatus.prePauseTimerRunning = timer.isRunning;
      transitionGameMode('paused');
      timer.isRunning = false;
      audioEngine.suspend();
    } else if (gameStatus.mode === 'paused') {
      const targetMode = gameStatus.previousMode || 'playing';
      transitionGameMode(targetMode);
      timer.isRunning = gameStatus.prePauseTimerRunning !== false;
      audioEngine.resume();
    }
    syncOverlays();
    updateHud();
  }

  function returnToTitle() {
    clearInputs();
    audioEngine.stopAllVoices();
    transitionGameMode('title', true);
    timer.isRunning = false;
    loadLevel(0, false);
    syncOverlays();
    updateHud();
  }

  function finalizeLevelCompletion() {
    if (gameStatus.mode !== 'completing') return;
    completionSequence.active = false;
    completionSequence.playerAlpha = 0;

    recordLevelCompleted(currentLevel.id, score.total);
    if (currentLevel.id >= TOTAL_PLANNED_LEVELS) {
      transitionGameMode('victory');
    } else {
      transitionGameMode('complete');
    }

    syncOverlays();
    updateHud();
  }

  function completeCurrentLevel() {
    if (gameStatus.mode !== 'playing' || gameStatus.levelCompleted) return;
    clearInputs();
    gameStatus.levelCompleted = true;
    timer.isRunning = false;

    // Time bonus for timed chambers
    if (timer.limit > 0 && timer.remaining > 0) {
      score.total += Math.round(timer.remaining * 5);
    }

    if (sanctuaryState.enabled) {
      audioEngine.playFinaleChord();
      sanctuaryState.finaleBurst = 1;
      for (let i = 0; i < bellStates.length; i++) {
        bellStates[i].activated = true;
        bellStates[i].swingVel = (i % 2 === 0 ? 1 : -1) * 9.2;
        bellStates[i].pulse = 1;
        bellStates[i].beamFlash = 1;
      }
      completionSequence.duration = 1.65;
    } else {
      audioEngine.playGateChord();
      completionSequence.duration = 0.95;
    }

    const gx = gateStatus.x + gateStatus.width * 0.5;
    const gy = gateStatus.y + gateStatus.height * 0.5;
    spawnWave(gx, gy, PALETTE.goldBright);
    spawnWave(gx, gy, '#63d8cb');
    spawnSparkles(gx, gy, PALETTE.goldBright, 26);
    spawnSparkles(gx, gy, '#63d8cb', 22);

    const lens = currentLevel.lens;
    spawnWave(lens.x, lens.y, PALETTE.goldBright);
    spawnSparkles(lens.x, lens.y, '#63d8cb', 20);
    addToast(
      sanctuaryState.enabled
        ? 'Ã¢Å“Â¨ Ascending into The Final Resonance...'
        : (shadowState.enabled ? 'Ã¢Å“Â¨ Stepping through the Shadow Gate...' : 'Ã¢Å“Â¨ Entering the Lantern Gate...'),
      gx - 20,
      gateStatus.y - 28,
      PALETTE.goldBright
    );

    transitionGameMode('completing');
    completionSequence.active = true;
    completionSequence.timer = completionSequence.duration;
    completionSequence.playerAlpha = 1;
    syncOverlays();
    updateHud();
  }

  function openLevel2Intro() { openLevelIntro(1); }
  function openLevel3Intro() { openLevelIntro(2); }
  function openLevel4Intro() { openLevelIntro(3); }
  function openLevel5Intro() { openLevelIntro(4); }
  function openLevel6Intro() { openLevelIntro(5); }
  function openLevel7Intro() { openLevelIntro(6); }

  function beginLevel2() { beginLevel(1); }
  function beginLevel3() { beginLevel(2); }
  function beginLevel4() { beginLevel(3); }
  function beginLevel5() { beginLevel(4); }
  function beginLevel6() { beginLevel(5); }
  function beginLevel7() { beginLevel(6); }

  function advanceToNextLevel() {
    if (gameStatus.mode === 'victory') {
      startGame();
      return;
    }
    if (gameStatus.mode !== 'complete') return;
    if (currentLevelIndex < PLAYABLE_LEVELS - 1) {
      openLevelIntro(currentLevelIndex + 1);
    }
  }

  // =========================================================================
  // 6. PUZZLE, BELL ACTIVATION & VISUAL EFFECTS
  // =========================================================================

  const MAX_PARTICLES = 160;

  function spawnSparkles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 45 + Math.random() * 140;
      runtime.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        size: 2 + Math.random() * 2.5,
        color: color
      });
    }
    if (runtime.particles.length > MAX_PARTICLES) {
      runtime.particles.splice(0, runtime.particles.length - MAX_PARTICLES);
    }
  }

  function spawnWave(x, y, color) {
    runtime.waves.push({
      x: x,
      y: y,
      radius: 16,
      maxRadius: 120,
      life: 0,
      maxLife: 0.75,
      color: color
    });
  }

  function addToast(text, x, y, color) {
    runtime.toasts.push({
      text: text,
      x: x,
      y: y,
      life: 0,
      maxLife: 1.5,
      color: color || PALETTE.goldBright
    });
  }

  function cycleSelectedBell(direction) {
    if (bellStates.length === 0) return;
    let idx = bellStates.findIndex(function (b) {
      return b.id === carillonState.selectedBellId;
    });
    if (idx === -1) idx = 0;
    idx = (idx + direction + bellStates.length) % bellStates.length;
    carillonState.selectedBellId = bellStates[idx].id;
    updateHud();
  }

  function spawnJumpDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      runtime.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y - 2,
        vx: dir * (25 + Math.random() * 55),
        vy: -18 - Math.random() * 40,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.2,
        size: 1.8 + Math.random() * 1.8,
        color: 'rgba(198, 218, 236, 0.85)'
      });
    }
  }

  function resetChordAttempt(reasonMessage, sourceBell) {
    chordState.registeredNotes = [];
    chordState.registeredBellIds = [];
    chordState.isActive = false;
    chordState.windowRemaining = 0;
    chordState.status = 'failed';
    chordState.statusMessage = reasonMessage || 'Attempt reset Ã¢â‚¬â€ try again';
    chordState.feedbackTimer = 2.2;

    for (let i = 0; i < bellStates.length; i++) {
      bellStates[i].registered = false;
      bellStates[i].activated = false;
      bellStates[i].lastStrikeTime = 0;
    }

    puzzleProgress.sequenceEntered = [];
    puzzleProgress.currentStep = 0;
    puzzleProgress.errorFlashTimer = 0.45;
    score.combo = 0;

    audioEngine.playSoftMismatch();
    if (sourceBell) {
      spawnWave(sourceBell.x, sourceBell.y, PALETTE.dangerRed);
      addToast(chordState.statusMessage, sourceBell.x, sourceBell.y - 44, PALETTE.dangerRed);
    } else {
      const lens = currentLevel.lens;
      spawnWave(lens.x, lens.y, PALETTE.dangerRed);
      addToast(chordState.statusMessage, lens.x, lens.y + 62, PALETTE.dangerRed);
    }
    updateHud();
  }

  function beginAcousticGateUnlock() {
    if (gateStatus.lockState !== 'sealed') return;

    gateStatus.lockState = 'resonating';
    gateStatus.resonatingTimer = 0.75;
    gateStatus.beamProgress = 0;
    gateStatus.particleTimer = 0;
    gameStatus.gateState = 'resonating';
    syncGamePhase();

    const gx = gateStatus.x + gateStatus.width * 0.5;
    const gy = gateStatus.y + 22;
    spawnSparkles(gx, gy, '#63d8cb', 12);
    spawnSparkles(gx, gy, PALETTE.goldBright, 12);
  }

  function completeGateUnlock() {
    if (gateStatus.lockState === 'unlocked') return;

    gateStatus.lockState = 'unlocked';
    gateStatus.isOpen = true;
    gateStatus.beamProgress = 1;
    gameStatus.gateState = 'unlocked';
    syncGamePhase();

    audioEngine.playGateUnlock();

    const gx = gateStatus.x + gateStatus.width * 0.5;
    const gy = gateStatus.y + gateStatus.height * 0.5;
    spawnWave(gx, gy, '#63d8cb');
    spawnWave(gx, gy, PALETTE.goldBright);
    spawnSparkles(gx, gy, PALETTE.goldBright, 20);
    spawnSparkles(gx, gy, '#63d8cb', 18);
    addToast('Ã¢Å“Â¨ Lantern Gate Unlocked!', gx, gateStatus.y - 24, PALETTE.goldBright);
    updateHud();
  }

  function handleChordStrike(bell) {
    const freqText = Math.round(bell.frequency) + ' Hz';
    if (chordState.isSolved) {
      return 'Ã¢â„¢Âª ' + bell.label + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';
    }

    const isRequired = chordState.requiredNotes.indexOf(bell.note) !== -1;
    if (!isRequired) {
      resetChordAttempt('Off-chord (' + bell.note + ') Ã¢â‚¬â€ Need C4, E4, G4', bell);
      return null;
    }

    // Prevent duplicate strikes of the same note from counting twice
    if (chordState.registeredNotes.indexOf(bell.note) !== -1) {
      return 'Ã¢Å“â€œ ' + bell.note + ' already registered';
    }

    // Start 4-second chord window on the first registered note
    if (!chordState.isActive) {
      chordState.isActive = true;
      chordState.windowRemaining = chordState.timeWindow;
    }
    chordState.status = 'listening';
    chordState.statusMessage = 'Registered ' + bell.note;
    chordState.feedbackTimer = 0;
    chordState.registeredNotes.push(bell.note);
    chordState.registeredBellIds.push(bell.id);

    bell.registered = true;
    bell.activated = true;
    score.bellsActivated += 1;
    score.combo += 1;
    const points = 100 * score.combo;
    score.total += points;

    puzzleProgress.sequenceEntered = chordState.registeredBellIds.slice();
    puzzleProgress.currentStep = chordState.registeredNotes.length;

    if (chordState.registeredNotes.length >= chordState.requiredNotes.length) {
      // C Major Chord Complete -> ignite Beacon-Prism acoustic beam to unlock the Lantern Gate
      chordState.isSolved = true;
      chordState.isActive = false;
      chordState.windowRemaining = 0;
      chordState.status = 'success';
      chordState.statusMessage = chordState.chordName + ' Chord Resonates!';
      chordState.feedbackTimer = 4.0;
      chordState.resonanceBurst = 1.0;

      puzzleProgress.isSolved = true;
      gameStatus.puzzleState = 'solved';
      syncGamePhase();
      score.total += 250;

      audioEngine.playHarmonicResonance();
      const lens = currentLevel.lens;
      spawnWave(lens.x, lens.y, PALETTE.goldBright);
      spawnWave(lens.x, lens.y, '#63d8cb');
      spawnSparkles(lens.x, lens.y, PALETTE.goldBright, 28);
      addToast('Ã¢Å“Â¨ ' + chordState.chordName + ' Chord Resonates! +250', lens.x + 145, lens.y + 12, PALETTE.goldBright);

      beginAcousticGateUnlock();
      return 'Ã¢Å“â€œ ' + bell.note + ' Ã‚Â· Chord Aligned!';
    }

    return '+' + points + ' Ã‚Â· ' + bell.note + ' (' + chordState.registeredNotes.length + '/' + chordState.requiredNotes.length + ')';
  }

  function collectRelic(col) {
    if (!col || col.collected) return false;
    if (col.secretLoft && harborState.enabled && !harborState.secretLoftUnlocked) return false;
    if (col.requiresBridge && harborState.enabled && !harborState.bridgeUnlocked) return false;
    if (col.secretVault && cavernState.enabled && !cavernState.hiddenPassageOpen) return false;

    col.collected = true;
    score.total += 150;
    if (harborState.enabled) harborState.relicsCollected += 1;
    if (cavernState.enabled) cavernState.relicsCollected += 1;
    if (sanctuaryState.enabled) sanctuaryState.relicsCollected += 1;
    if (playerStatus.health < playerStatus.maxHealth) {
      healPlayer(15, '+15 Vitality');
    }
    audioEngine.playCollectible();
    spawnWave(col.x, col.y, PALETTE.goldBright);
    spawnSparkles(col.x, col.y, '#63d8cb', 14);
    addToast('Ã¢Å“Â¦ ' + col.label + ' (+150)', col.x, col.y - 24, PALETTE.goldBright);
    updateHud();
    return true;
  }

  function handleHarborBellStrike(bell) {
    const freqText = Math.round(bell.frequency) + ' Hz';
    if (bell.note === 'C4' && !harborState.secretLoftUnlocked) {
      harborState.secretLoftUnlocked = true;
      audioEngine.playMechanismUnlock();
      spawnSparkles(148, 278, PALETTE.goldBright, 16);
      addToast('Ã¢Å“Â¦ Secret Warehouse Loft Unlocked!', 205, 315, '#63d8cb');
    }

    if (harborState.isSolved) {
      return 'Ã¢â„¢Âª ' + bell.label + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';
    }

    // Stage 1: Lower the Harbor Drawbridge with D4 + G4
    if (!harborState.bridgeUnlocked) {
      if (harborState.bridgeNotes.indexOf(bell.note) === -1) {
        if (harborState.bridgeActive) {
          harborState.bridgeRegistered = [];
          harborState.bridgeActive = false;
          harborState.bridgeWindowRemaining = 0;
          audioEngine.playSoftMismatch();
        }
        return 'Drawbridge needs D4 + G4';
      }
      if (harborState.bridgeRegistered.indexOf(bell.note) !== -1) {
        return 'Ã¢Å“â€œ ' + bell.note + ' ready for Drawbridge';
      }
      if (!harborState.bridgeActive) {
        harborState.bridgeActive = true;
        harborState.bridgeWindowRemaining = currentLevel.puzzle.timeWindow || 4.5;
      }
      harborState.bridgeRegistered.push(bell.note);
      bell.activated = true;
      bell.registered = true;
      score.total += 100;

      if (harborState.bridgeRegistered.length >= harborState.bridgeNotes.length) {
        harborState.bridgeUnlocked = true;
        harborState.bridgeActive = false;
        harborState.bridgeWindowRemaining = 0;
        score.total += 200;
        for (let i = 0; i < bellStates.length; i++) bellStates[i].registered = false;
        audioEngine.playMechanismUnlock();
        spawnWave(605, 588, '#63d8cb');
        spawnSparkles(605, 588, PALETTE.goldBright, 22);
        addToast('Ã¢Å¡â€œ Harbor Drawbridge Lowered! +200', 605, 540, PALETTE.goldBright);
        return 'Ã¢Å¡â€œ Drawbridge Lowered!';
      }
      return 'Drawbridge: ' + bell.note + ' (need D4 + G4)';
    }

    // Stage 2: Awaken the Forgotten Beacon with C4 + E4 + B4
    if (harborState.beaconNotes.indexOf(bell.note) === -1) {
      harborState.beaconRegistered = [];
      harborState.beaconActive = false;
      harborState.beaconWindowRemaining = 0;
      for (let i = 0; i < bellStates.length; i++) bellStates[i].registered = false;
      audioEngine.playSoftMismatch();
      return 'Beacon reset Ã¢â‚¬â€ Need C4, E4, B4';
    }

    if (harborState.beaconRegistered.indexOf(bell.note) !== -1) {
      return 'Ã¢Å“â€œ ' + bell.note + ' already resonating';
    }

    if (!harborState.beaconActive) {
      harborState.beaconActive = true;
      harborState.beaconWindowRemaining = currentLevel.puzzle.timeWindow || 4.5;
    }
    harborState.beaconRegistered.push(bell.note);
    bell.activated = true;
    bell.registered = true;
    score.total += 120;
    puzzleProgress.currentStep = harborState.beaconRegistered.length;

    if (harborState.beaconRegistered.length >= harborState.beaconNotes.length) {
      harborState.beaconLit = true;
      harborState.beaconActive = false;
      harborState.beaconWindowRemaining = 0;
      harborState.isSolved = true;
      puzzleProgress.isSolved = true;
      gameStatus.puzzleState = 'solved';
      syncGamePhase();
      score.total += 400;

      audioEngine.playHarmonicResonance();
      const lens = currentLevel.lens;
      spawnWave(lens.x, lens.y, PALETTE.goldBright);
      spawnSparkles(lens.x, lens.y, PALETTE.goldBright, 28);
      addToast('Ã¢Å“Â¨ Forgotten Beacon Awakened! +400', lens.x - 30, lens.y + 42, PALETTE.goldBright);
      beginAcousticGateUnlock();
      return 'Ã¢Å“Â¨ Beacon Awakened!';
    }

    return 'Beacon: ' + harborState.beaconRegistered.length + '/3 (' + bell.note + ')';
  }

  function triggerEchoTotem() {
    if (!cavernState.enabled || gameStatus.mode !== 'playing') return;
    cavernState.echoPlaying = true;
    cavernState.echoPlayStep = 0;
    cavernState.echoPlayTimer = 0.01;
    cavernState.echoPulseTimer = 1.8;
    const totem = cavernState.echoTotem;
    spawnWave(totem.x, totem.y, '#63d8cb');
    addToast('Echo Call: ' + cavernState.echoSequence.join(' Ã¢â€ â€™ '), totem.x + 25, totem.y - 46, '#63d8cb');
    updateHud();
  }

  function activateCentralCrystal() {
    if (!cavernState.enabled || gameStatus.mode !== 'playing') return;
    if (!cavernState.resonanceDoorOpen) {
      addToast('Unseal the Resonance Door first (D4 Ã‚Â· E4 Ã‚Â· B4)', cavernState.centralCrystal.x - 40, cavernState.centralCrystal.y - 48, PALETTE.silverBright);
      return;
    }
    if (cavernState.centralCrystal.activated) {
      addToast('Central Crystal already glowing', cavernState.centralCrystal.x, cavernState.centralCrystal.y - 48, PALETTE.goldBright);
      return;
    }
    cavernState.centralCrystal.activated = true;
    cavernState.centralCrystal.pulse = 1;
    cavernState.isSolved = true;
    puzzleProgress.isSolved = true;
    gameStatus.puzzleState = 'solved';
    syncGamePhase();
    score.total += 500;

    audioEngine.playCentralCrystal();
    const cc = cavernState.centralCrystal;
    spawnWave(cc.x, cc.y, '#63d8cb');
    spawnWave(cc.x, cc.y, PALETTE.goldBright);
    spawnSparkles(cc.x, cc.y, PALETTE.goldBright, 28);
    spawnSparkles(cc.x, cc.y, '#63d8cb', 20);
    addToast('Ã¢Å“Â¨ Central Crystal Ignited! Gate Unsealing +500', cc.x - 50, cc.y - 54, PALETTE.goldBright);
    beginAcousticGateUnlock();
    updateHud();
  }

  function handleCavernBellStrike(bell) {
    const freqText = Math.round(bell.frequency) + ' Hz';
    audioEngine.playCavernEcho(bell.note, 0.1);

    // Pulse matching resonant crystal clusters visually
    for (let i = 0; i < cavernState.crystalClusters.length; i++) {
      const cl = cavernState.crystalClusters[i];
      if (cl.note === bell.note) {
        cl.pulse = 1;
        spawnSparkles(cl.x, cl.y, cl.color, 10);
      }
    }

    if (cavernState.isSolved) {
      return 'Ã¢â„¢Âª ' + bell.label + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';
    }

    // Stage 1: Ordered Echo-Response (C4 -> G4 -> E4)
    if (!cavernState.echoSolved) {
      const expected = cavernState.echoSequence[cavernState.echoEntered.length];
      if (bell.note === expected) {
        cavernState.echoEntered.push(bell.note);
        bell.activated = true;
        score.total += 120;
        const totem = cavernState.echoTotem;
        spawnWave(totem.x, totem.y, bell.color);

        if (cavernState.echoEntered.length >= cavernState.echoSequence.length) {
          cavernState.echoSolved = true;
          cavernState.hiddenPassageOpen = true;
          score.total += 300;
          audioEngine.playMechanismUnlock();
          const hb = cavernState.hiddenBarrier;
          spawnWave(hb.x + hb.width * 0.5, hb.y + hb.height * 0.5, '#63d8cb');
          spawnSparkles(hb.x + hb.width * 0.5, hb.y + hb.height * 0.5, PALETTE.goldBright, 24);
          addToast('Ã¢Å“Â¨ Hidden Crystal Passage Unveiled! +300', hb.x + 40, hb.y - 18, '#63d8cb');
          return 'Ã¢Å“Â¨ Echo Answered!';
        }
        return 'Echo ' + cavernState.echoEntered.length + '/3 Ã‚Â· ' + bell.note;
      }

      cavernState.echoEntered = [];
      for (let j = 0; j < bellStates.length; j++) bellStates[j].activated = false;
      audioEngine.playSoftMismatch();
      return 'Echo reset Ã¢â‚¬â€ Need ' + cavernState.echoSequence.join(' Ã¢â€ â€™ ');
    }

    // Stage 2: Harmonic Triad for Resonance Door (D4 + E4 + B4)
    if (!cavernState.resonanceDoorOpen) {
      if (cavernState.doorNotes.indexOf(bell.note) === -1) {
        cavernState.doorRegistered = [];
        cavernState.doorActive = false;
        cavernState.doorWindowRemaining = 0;
        for (let k = 0; k < bellStates.length; k++) bellStates[k].registered = false;
        for (let c = 0; c < cavernState.crystalClusters.length; c++) cavernState.crystalClusters[c].attuned = false;
        audioEngine.playSoftMismatch();
        return 'Door reset Ã¢â‚¬â€ Need D4, E4, B4';
      }

      if (cavernState.doorRegistered.indexOf(bell.note) !== -1) {
        return 'Ã¢Å“â€œ ' + bell.note + ' cluster attuned';
      }

      if (!cavernState.doorActive) {
        cavernState.doorActive = true;
        cavernState.doorWindowRemaining = currentLevel.puzzle.timeWindow || 4.5;
      }
      cavernState.doorRegistered.push(bell.note);
      bell.registered = true;
      bell.activated = true;
      score.total += 130;

      for (let c = 0; c < cavernState.crystalClusters.length; c++) {
        if (cavernState.crystalClusters[c].note === bell.note) {
          cavernState.crystalClusters[c].attuned = true;
        }
      }

      if (cavernState.doorRegistered.length >= cavernState.doorNotes.length) {
        cavernState.resonanceDoorOpen = true;
        cavernState.doorActive = false;
        cavernState.doorWindowRemaining = 0;
        score.total += 350;
        audioEngine.playMechanismUnlock();
        const rd = cavernState.resonanceDoor;
        spawnWave(rd.x, rd.y + rd.height * 0.5, PALETTE.goldBright);
        spawnSparkles(rd.x, rd.y + rd.height * 0.5, '#63d8cb', 26);
        addToast('Ã°Å¸â€™Â  Resonance Door Unsealed! +350', rd.x - 45, rd.y + 80, PALETTE.goldBright);
        return 'Ã°Å¸â€™Â  Resonance Door Open!';
      }

      return 'Door: ' + cavernState.doorRegistered.length + '/3 (' + bell.note + ')';
    }

    return 'Interact with Central Crystal in East Sanctuary!';
  }

  function activateCentralAltar() {
    if (!sanctuaryState.enabled || gameStatus.mode !== 'playing') return;
    if (!sanctuaryState.gate2Open) {
      addToast('Unseal the Resonance Gates first (Stages 1Ã¢â‚¬â€œ3)', sanctuaryState.centralAltar.x - 45, sanctuaryState.centralAltar.y - 48, PALETTE.silverBright);
      return;
    }
    if (sanctuaryState.centralAltar.activated) {
      addToast('Central Resonance Altar glowing!', sanctuaryState.centralAltar.x, sanctuaryState.centralAltar.y - 48, PALETTE.goldBright);
      return;
    }

    sanctuaryState.centralAltar.activated = true;
    sanctuaryState.centralAltar.pulse = 1;
    sanctuaryState.finaleBurst = 1;
    sanctuaryState.isSolved = true;
    puzzleProgress.isSolved = true;
    gameStatus.puzzleState = 'solved';
    syncGamePhase();
    score.total += 600;

    // Resonate all 5 tuned sanctuary bells together
    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      b.activated = true;
      b.swingVel = (i % 2 === 0 ? 1 : -1) * 8.4;
      b.pulse = 1;
      b.beamFlash = 1;
    }
    audioEngine.playFinaleChord();

    const ca = sanctuaryState.centralAltar;
    spawnWave(ca.x, ca.y, PALETTE.goldBright);
    spawnWave(ca.x, ca.y, '#63d8cb');
    spawnSparkles(ca.x, ca.y, PALETTE.goldBright, 30);
    spawnSparkles(ca.x, ca.y, '#e9f1fa', 20);
    addToast('Ã¢Å“Â¨ Core Resonance Restored! Portal Unsealing +600', ca.x - 50, ca.y - 54, PALETTE.goldBright);
    beginAcousticGateUnlock();
    updateHud();
  }

  function activateCelestialCrystal() {
    if (!celestialState.enabled || gameStatus.mode !== 'playing' || !celestialState.crystal) {
      return;
    }

    if (celestialState.crystal.activated) {
      addToast('The Celestial Crystal is already awakened.', celestialState.crystal.x, celestialState.crystal.y - 48, PALETTE.goldBright);
      return;
    }

    celestialState.crystal.activate();
    celestialState.crystal.pulse = 1;
    celestialState.isSolved = true;
    puzzleProgress.isSolved = true;
    gameStatus.puzzleState = 'solved';
    syncGamePhase();

    score.total += 650;
    audioEngine.playMechanismUnlock();
    spawnWave(celestialState.crystal.x, celestialState.crystal.y, PALETTE.goldBright);
    spawnSparkles(celestialState.crystal.x, celestialState.crystal.y, '#8bdcff', 18);
    spawnSparkles(celestialState.crystal.x, celestialState.crystal.y, PALETTE.goldBright, 16);

    addToast('Celestial Crystal Awakened! +650', celestialState.crystal.x, celestialState.crystal.y - 54, PALETTE.goldBright);

    beginAcousticGateUnlock();
    updateHud();
  }
  function handleSanctuaryBellStrike(bell) {
    const freqText = Math.round(bell.frequency) + ' Hz';
    if (sanctuaryState.isSolved) {
      return 'Ã¢â„¢Âª ' + bell.label + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';
    }

    // Stage 1: Awaken the Three Ancient Bells (C4 Ã‚Â· E4 Ã‚Â· B4)
    if (!sanctuaryState.ancientSolved) {
      if (sanctuaryState.ancientNotes.indexOf(bell.note) === -1) {
        return 'Awaken Ancient Bells: C4 Ã‚Â· E4 Ã‚Â· B4';
      }
      if (sanctuaryState.ancientAwakened.indexOf(bell.note) !== -1) {
        return 'Ã¢Å“â€œ Ancient Bell ' + bell.note + ' already awakened';
      }
      sanctuaryState.ancientAwakened.push(bell.note);
      bell.activated = true;
      bell.registered = true;
      score.total += 125;

      for (let i = 0; i < sanctuaryState.ancientBells.length; i++) {
        const ab = sanctuaryState.ancientBells[i];
        if (ab.note === bell.note) {
          ab.awakened = true;
          ab.pulse = 1;
          spawnWave(ab.x, ab.y, PALETTE.goldBright);
          spawnSparkles(ab.x, ab.y, '#63d8cb', 18);
        }
      }

      if (sanctuaryState.ancientAwakened.length >= sanctuaryState.ancientNotes.length) {
        sanctuaryState.ancientSolved = true;
        sanctuaryState.gate1Open = true;
        score.total += 250;
        for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
        audioEngine.playMechanismUnlock();
        const g1 = sanctuaryState.gate1Rect;
        spawnWave(g1.x, g1.y + g1.height * 0.5, PALETTE.goldBright);
        spawnSparkles(g1.x, g1.y + g1.height * 0.5, '#63d8cb', 24);
        addToast('Ã¢Å“Â¨ Resonance Gate I & Magic Bridge Unsealed! +250', g1.x + 20, g1.y + 80, PALETTE.goldBright);
        return 'Ã¢Å“Â¨ Ancient Bells Awakened!';
      }

      return 'Ancient Bells: ' + sanctuaryState.ancientAwakened.length + '/3 (' + bell.note + ')';
    }

    // Stage 2: Harmonic Chamber (C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4 within 6.5s)
    if (!sanctuaryState.chamberSolved) {
      if (sanctuaryState.chamberNotes.indexOf(bell.note) === -1) {
        sanctuaryState.chamberRegistered = [];
        sanctuaryState.chamberActive = false;
        sanctuaryState.chamberWindowRemaining = 0;
        for (let k = 0; k < bellStates.length; k++) bellStates[k].registered = false;
        audioEngine.playSoftMismatch();
        return 'Chamber reset Ã¢â‚¬â€ Need C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4';
      }
      if (sanctuaryState.chamberRegistered.indexOf(bell.note) !== -1) {
        return 'Ã¢Å“â€œ ' + bell.note + ' echoing in Chamber';
      }
      if (!sanctuaryState.chamberActive) {
        sanctuaryState.chamberActive = true;
        sanctuaryState.chamberWindowRemaining = sanctuaryState.chamberTimeWindow || 6.5;
      }
      sanctuaryState.chamberRegistered.push(bell.note);
      bell.activated = true;
      bell.registered = true;
      score.total += 120;

      if (sanctuaryState.chamberRegistered.length >= sanctuaryState.chamberNotes.length) {
        sanctuaryState.chamberSolved = true;
        sanctuaryState.chamberActive = false;
        sanctuaryState.chamberWindowRemaining = 0;
        score.total += 320;
        for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
        audioEngine.playHarmonicResonance();
        spawnWave(640, 260, PALETTE.goldBright);
        spawnSparkles(640, 260, '#63d8cb', 26);
        addToast('Ã¢Å“Â¨ Harmonic Chamber Resonates! +320', 640, 225, PALETTE.goldBright);
        return 'Ã¢Å“Â¨ Harmonic Chamber Solved!';
      }

      return 'Chamber: ' + sanctuaryState.chamberRegistered.length + '/4 (' + bell.note + ')';
    }

    // Stage 3: Resonance Gate II & Sky Bridge (D4 Ã‚Â· G4 Ã‚Â· E4 within 6.0s)
    if (!sanctuaryState.gate2Open) {
      if (sanctuaryState.gateNotes.indexOf(bell.note) === -1) {
        sanctuaryState.gateRegistered = [];
        sanctuaryState.gateActive = false;
        sanctuaryState.gateWindowRemaining = 0;
        for (let k = 0; k < bellStates.length; k++) bellStates[k].registered = false;
        audioEngine.playSoftMismatch();
        return 'Gate Chord reset Ã¢â‚¬â€ Need D4 Ã‚Â· G4 Ã‚Â· E4';
      }
      if (sanctuaryState.gateRegistered.indexOf(bell.note) !== -1) {
        return 'Ã¢Å“â€œ ' + bell.note + ' ready for Gate II';
      }
      if (!sanctuaryState.gateActive) {
        sanctuaryState.gateActive = true;
        sanctuaryState.gateWindowRemaining = sanctuaryState.gateTimeWindow || 6.0;
      }
      sanctuaryState.gateRegistered.push(bell.note);
      bell.activated = true;
      bell.registered = true;
      score.total += 130;

      if (sanctuaryState.gateRegistered.length >= sanctuaryState.gateNotes.length) {
        sanctuaryState.gate2Open = true;
        sanctuaryState.gateActive = false;
        sanctuaryState.gateWindowRemaining = 0;
        score.total += 360;
        for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
        audioEngine.playMechanismUnlock();
        const g2 = sanctuaryState.gate2Rect;
        spawnWave(g2.x, g2.y + g2.height * 0.5, PALETTE.goldBright);
        spawnSparkles(g2.x, g2.y + g2.height * 0.5, '#63d8cb', 26);
        addToast('Ã°Å¸â€™Â  Resonance Gate II & Tower Bridge Unsealed! +360', g2.x - 45, g2.y + 80, PALETTE.goldBright);
        return 'Ã°Å¸â€™Â  Resonance Gate II Open!';
      }

      return 'Gate II: ' + sanctuaryState.gateRegistered.length + '/3 (' + bell.note + ')';
    }

    return 'Reach Central Tower & Activate Core Altar (E / Click)!';
  }

  function strikeBell(bell) {
    if (!bell) return;

    const nowSec = runtime.ambientTime;
    if (bell.lastStrikeSimTime !== undefined && nowSec >= bell.lastStrikeSimTime && nowSec - bell.lastStrikeSimTime < 0.015) {
      return;
    }
    bell.lastStrikeSimTime = nowSec;

    carillonState.selectedBellId = bell.id;
    guidanceState.hasStruckAnyBell = true;
    if (guidanceState.bellsDiscovered.indexOf(bell.id) === -1) {
      guidanceState.bellsDiscovered.push(bell.id);
    }

    // Physical swing + rapid vibration shimmer
    const pushDir = playerStatus.x + playerStatus.width * 0.5 < bell.x ? 1 : -1;
    bell.swingVel = pushDir * 7.8;
    bell.vibration = 1;
    bell.pulse = 1;
    bell.beamFlash = 1;
    bell.noteFlash = 1;

    // Beacon-Prism internal glow response
    carillonState.prismPulse = 1;
    carillonState.prismTint = bell.color;
    carillonState.activeNote = {
      label: bell.label,
      note: bell.note,
      frequency: bell.frequency,
      color: bell.color,
      timer: 2.2
    };

    // Play pleasant tuned bell tone with per-bell timbre & voice limiting
    audioEngine.playBellNote(bell.note, 1, bell.id);
    spawnWave(bell.x, bell.y, bell.color);
    spawnSparkles(bell.x, bell.y, bell.color, 16);

    const freqText = Math.round(bell.frequency) + ' Hz';
    let toastText = 'Ã¢â„¢Âª ' + bell.label + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';

    if (chordState.enabled) {
      toastText = handleChordStrike(bell);
    } else if (harborState.enabled) {
      toastText = handleHarborBellStrike(bell);
    } else if (cavernState.enabled) {
      toastText = handleCavernBellStrike(bell);
    } else if (sanctuaryState.enabled) {
      toastText = handleSanctuaryBellStrike(bell);
    } else if (!bell.activated && !puzzleProgress.isSolved) {
      // Preserve sequential progression for later chambers
      const expectedBellId = puzzleProgress.targetSequence[puzzleProgress.currentStep];
      if (bell.id === expectedBellId) {
        bell.activated = true;
        score.bellsActivated += 1;
        score.combo += 1;
        const points = 100 * score.combo;
        score.total += points;

        puzzleProgress.sequenceEntered.push(bell.id);
        puzzleProgress.currentStep = puzzleProgress.sequenceEntered.length;
        toastText = '+' + points + ' Ã‚Â· ' + bell.note + ' (' + freqText + ')';

        if (puzzleProgress.currentStep >= puzzleProgress.totalSteps) {
          puzzleProgress.isSolved = true;
          gateStatus.lockState = 'unlocked';
          gateStatus.isOpen = true;
          gateStatus.beamProgress = 1;
          score.total += 250;
          audioEngine.playGateUnlock();
          spawnSparkles(gateStatus.x + gateStatus.width * 0.5, gateStatus.y + gateStatus.height * 0.5, PALETTE.goldBright, 26);
          addToast('Lantern Gate Unlocked! +250', gateStatus.x + gateStatus.width * 0.5, gateStatus.y - 24, PALETTE.goldWarm);
        }
      }
    }

    if (toastText) {
      addToast(toastText, bell.x, bell.y - 44, bell.color);
    }
    updateHud();
  }

  function evaluateRefractionChain(triggerUnlock) {
    if (!refractionState.enabled || refractionState.crystals.length === 0) {
      refractionState.alignedCount = 0;
      refractionState.receiver.lit = false;
      return;
    }

    let alignedCount = 0;
    let beamActive = true;
    for (let i = 0; i < refractionState.crystals.length; i++) {
      const crystal = refractionState.crystals[i];
      crystal.lit = beamActive;
      const isRightAngle = crystal.angleIndex === crystal.targetAngleIndex;
      if (isRightAngle) {
        alignedCount += 1;
      }
      if (!beamActive || !isRightAngle) {
        beamActive = false;
      }
    }

    refractionState.alignedCount = alignedCount;
    refractionState.receiver.lit = beamActive && alignedCount === refractionState.crystals.length;
    puzzleProgress.currentStep = alignedCount;

    if (refractionState.receiver.lit && !refractionState.isSolved) {
      refractionState.isSolved = true;
      refractionState.receiver.pulse = 1;
      puzzleProgress.isSolved = true;
      gameStatus.puzzleState = 'solved';
      syncGamePhase();
      carillonState.prismPulse = 1;
      carillonState.prismTint = '#63d8cb';

      if (triggerUnlock) {
        score.total += 500;
        const rec = refractionState.receiver;
        spawnWave(rec.x, rec.y, '#63d8cb');
        spawnWave(rec.x, rec.y, PALETTE.goldBright);
        spawnSparkles(rec.x, rec.y, PALETTE.goldBright, 18);
        spawnSparkles(rec.x, rec.y, '#63d8cb', 14);
        addToast('Ã¢Å“Â¨ Storm Beam Channeled Ã¢â‚¬â€ Gate Unsealing!', rec.x - 45, rec.y - 58, PALETTE.goldBright);
        beginAcousticGateUnlock();
      }
    }
  }

  function evaluateShadowChain(triggerEffects) {
    if (!shadowState.enabled || shadowState.mirrors.length === 0) {
      shadowState.alignedCount = 0;
      shadowState.barrier1Open = false;
      shadowState.barrier2Open = false;
      return;
    }

    const prevB1 = shadowState.barrier1Open;
    const prevB2 = shadowState.barrier2Open;

    let alignedCount = 0;
    let beamActive = true;
    for (let i = 0; i < shadowState.mirrors.length; i++) {
      const m = shadowState.mirrors[i];
      m.lit = beamActive;
      const isRightAngle = m.angleIndex === m.targetAngleIndex;
      if (isRightAngle) alignedCount += 1;

      const beamReachesTarget = beamActive && isRightAngle;
      if (i < shadowState.runes.length) {
        const wasRevealed = shadowState.runes[i].revealed;
        shadowState.runes[i].revealed = beamReachesTarget;
        if (beamReachesTarget && !wasRevealed) {
          shadowState.runes[i].pulse = 1;
          if (triggerEffects) {
            spawnWave(shadowState.runes[i].x, shadowState.runes[i].y, '#63d8cb');
            spawnSparkles(shadowState.runes[i].x, shadowState.runes[i].y, '#b798f8', 16);
          }
        }
      }
      if (i < shadowState.seals.length) {
        shadowState.seals[i].illuminated = beamReachesTarget || shadowState.seals[i].restored;
      }
      if (!beamReachesTarget) {
        beamActive = false;
      }
    }

    shadowState.alignedCount = alignedCount;
    shadowState.barrier1Open = Boolean(shadowState.mirrors[0] && shadowState.mirrors[0].lit && shadowState.mirrors[0].angleIndex === shadowState.mirrors[0].targetAngleIndex);
    shadowState.barrier2Open = Boolean(shadowState.barrier1Open && shadowState.mirrors[1] && shadowState.mirrors[1].lit && shadowState.mirrors[1].angleIndex === shadowState.mirrors[1].targetAngleIndex);

    if (triggerEffects) {
      if (!prevB1 && shadowState.barrier1Open) {
        const b1 = shadowState.barrier1;
        audioEngine.playMechanismUnlock();
        spawnWave(b1.x + b1.width * 0.5, b1.y + b1.height * 0.5, '#63d8cb');
        spawnSparkles(b1.x + b1.width * 0.5, b1.y + b1.height * 0.5, '#b798f8', 22);
        addToast('Ã¢Å“Â§ Shadow Barrier I Dissolved! Light Seal I Illuminated', b1.x - 45, b1.y + 80, '#63d8cb');
      }
      if (!prevB2 && shadowState.barrier2Open) {
        const b2 = shadowState.barrier2;
        audioEngine.playMechanismUnlock();
        spawnWave(b2.x + b2.width * 0.5, b2.y + b2.height * 0.5, '#63d8cb');
        spawnSparkles(b2.x + b2.width * 0.5, b2.y + b2.height * 0.5, '#b798f8', 22);
        addToast('Ã¢Å“Â¶ Shadow Barrier II Dissolved! Light Seal II Illuminated', b2.x - 55, b2.y + 80, '#63d8cb');
      }
    }
  }

  function rotateShadowMirror(mirror) {
    if (!mirror || gameStatus.mode !== 'playing' || !shadowState.enabled) return;
    if (shadowState.isSolved) {
      addToast(mirror.label + ' locked in harmonic light', mirror.x, mirror.y - 54, PALETTE.goldBright);
      return;
    }

    mirror.angleIndex = (mirror.angleIndex + 1) % mirror.angles.length;
    mirror.targetAngle = mirror.angles[mirror.angleIndex];
    mirror.pulse = 1;

    const isAlignedNow = mirror.angleIndex === mirror.targetAngleIndex;
    audioEngine.playCrystalChime(isAlignedNow);
    spawnWave(mirror.x, mirror.y, isAlignedNow ? PALETTE.goldBright : '#63d8cb');
    spawnSparkles(mirror.x, mirror.y, isAlignedNow ? '#e9f1fa' : '#b798f8', isAlignedNow ? 12 : 7);

    evaluateShadowChain(true);

    addToast(
      isAlignedNow ? mirror.label + ' Aligned Ã¢Å“â€œ Beam Active' : mirror.label + ' Rotated',
      mirror.x,
      mirror.y - 54,
      isAlignedNow ? PALETTE.goldBright : '#8eeae0'
    );
    updateHud();
  }

  function activateShadowSeal(seal) {
    if (!seal || gameStatus.mode !== 'playing' || !shadowState.enabled) return;
    if (seal.restored) {
      addToast(seal.shortLabel + ' already restored Ã¢Å“â€œ', seal.x, seal.y - 46, PALETTE.goldBright);
      return;
    }
    if (!seal.illuminated) {
      const mIdx = (seal.mirrorIndex || 0) + 1;
      addToast('Align Mirror ' + mIdx + ' first to reveal ' + seal.shortLabel, seal.x - 20, seal.y - 48, '#b798f8');
      audioEngine.playSoftMismatch();
      return;
    }

    seal.restored = true;
    seal.pulse = 1;
    let restoredCount = 0;
    for (let i = 0; i < shadowState.seals.length; i++) {
      if (shadowState.seals[i].restored) restoredCount += 1;
    }
    shadowState.sealsRestored = restoredCount;
    puzzleProgress.currentStep = restoredCount;
    score.total += 250;

    if (playerStatus.health < playerStatus.maxHealth) {
      healPlayer(15, '+15 Light Vitality');
    }

    // Banish any shadow wraith guarded by this seal
    const sealIdx = shadowState.seals.indexOf(seal);
    for (let wi = 0; wi < shadowState.wraiths.length; wi++) {
      const w = shadowState.wraiths[wi];
      if (!w.banished && w.sealIndex === sealIdx) {
        w.banished = true;
        audioEngine.playShadowBanish();
        spawnWave(w.x, w.y, '#63d8cb');
        spawnSparkles(w.x, w.y, '#e9f1fa', 20);
      }
    }

    audioEngine.playSealRestore();
    spawnWave(seal.x, seal.y, PALETTE.goldBright);
    spawnWave(seal.x, seal.y, '#63d8cb');
    spawnSparkles(seal.x, seal.y, PALETTE.goldBright, 22);
    spawnSparkles(seal.x, seal.y, '#b798f8', 14);

    if (restoredCount >= shadowState.totalSeals) {
      shadowState.isSolved = true;
      puzzleProgress.isSolved = true;
      gameStatus.puzzleState = 'solved';
      syncGamePhase();
      score.total += 450;
      addToast('Ã¢Å“Â¨ All 3 Light Seals Restored! Shadow Gate Unsealing! +450', seal.x - 60, seal.y - 58, PALETTE.goldBright);
      beginAcousticGateUnlock();
    } else {
      addToast('Ã¢Å“Â¨ ' + seal.label + ' Restored (' + restoredCount + '/3) +250', seal.x, seal.y - 52, PALETTE.goldBright);
    }

    updateHud();
  }

  function findShadowMirrorAtWorldPoint(worldX, worldY) {
    if (!shadowState.enabled) return null;
    for (let i = 0; i < shadowState.mirrors.length; i++) {
      const m = shadowState.mirrors[i];
      if (distance(worldX, worldY, m.x, m.y) <= m.radius + 18) return m;
    }
    return null;
  }

  function findShadowSealAtWorldPoint(worldX, worldY) {
    if (!shadowState.enabled) return null;
    for (let i = 0; i < shadowState.seals.length; i++) {
      const s = shadowState.seals[i];
      if (distance(worldX, worldY, s.x, s.y) <= s.radius + 20) return s;
    }
    return null;
  }

  function rotateCrystal(crystal) {
    if (!crystal || gameStatus.mode !== 'playing' || !refractionState.enabled) return;

    if (refractionState.isSolved) {
      addToast(crystal.label + ' locked in harmonic alignment', crystal.x, crystal.y - 58, PALETTE.goldBright);
      return;
    }

    crystal.angleIndex = (crystal.angleIndex + 1) % crystal.angles.length;
    crystal.targetAngle = crystal.angles[crystal.angleIndex];
    crystal.pulse = 1;

    const isAlignedNow = crystal.angleIndex === crystal.targetAngleIndex;
    audioEngine.playCrystalChime(isAlignedNow);
    spawnWave(crystal.x, crystal.y, isAlignedNow ? PALETTE.goldBright : '#63d8cb');
    spawnSparkles(crystal.x, crystal.y, isAlignedNow ? PALETTE.goldBright : PALETTE.silverBright, isAlignedNow ? 10 : 6);

    evaluateRefractionChain(true);

    if (!refractionState.isSolved) {
      addToast(
        isAlignedNow ? crystal.label + ' Aligned Ã¢Å“â€œ' : crystal.label + ' Rotated',
        crystal.x,
        crystal.y - 58,
        isAlignedNow ? PALETTE.goldBright : '#63d8cb'
      );
    }
    updateHud();
  }

  function findCrystalAtWorldPoint(worldX, worldY) {
    if (!refractionState.enabled) return null;
    for (let i = 0; i < refractionState.crystals.length; i++) {
      const crystal = refractionState.crystals[i];
      if (distance(worldX, worldY, crystal.x, crystal.y) <= crystal.radius + 18) {
        return crystal;
      }
    }
    return null;
  }

  function tryInteract() {
    if (gameStatus.mode !== 'playing') return;

    if (gateStatus.isOpen && playerStatus.atGate && gateStatus.openProgress > 0.35) {
      completeCurrentLevel();
      return;
    }

    if (cavernState.enabled && playerStatus.nearbyMechanismId === 'echo-totem') {
      triggerEchoTotem();
      return;
    }

    if (cavernState.enabled && playerStatus.nearbyMechanismId === 'central-crystal') {
      activateCentralCrystal();
      return;
    }

    if (sanctuaryState.enabled && playerStatus.nearbyMechanismId === 'central-altar') {
      activateCentralAltar();
      return;
    }

    if (celestialState.enabled && playerStatus.nearbyMechanismId === 'celestial-crystal') {
      activateCelestialCrystal();
      return;
    }
    if (shadowState.enabled && shadowState.nearbySealId) {
      const seal = shadowState.seals.find(function (s) {
        return s.id === shadowState.nearbySealId;
      });
      if (seal) {
        activateShadowSeal(seal);
      }
      return;
    }

    if (shadowState.enabled && playerStatus.nearbyCrystalId) {
      const mirror = shadowState.mirrors.find(function (m) {
        return m.id === playerStatus.nearbyCrystalId;
      });
      if (mirror) {
        rotateShadowMirror(mirror);
      }
      return;
    }

    if (refractionState.enabled && playerStatus.nearbyCrystalId) {
      const crystal = refractionState.crystals.find(function (c) {
        return c.id === playerStatus.nearbyCrystalId;
      });
      if (crystal) {
        rotateCrystal(crystal);
      }
      return;
    }

    // Proximity interaction strictly requires the player to be within range of a bell
    if (playerStatus.nearbyBellId) {
      const bell = bellStates.find(function (b) {
        return b.id === playerStatus.nearbyBellId;
      });
      if (bell) {
        strikeBell(bell);
      }
      return;
    }

    addToast(
      refractionState.enabled
        ? 'Move near a Prism Crystal to rotate with E'
        : (shadowState.enabled
          ? 'Move near a Light Mirror or Light Seal to interact with E'
          : (cavernState.enabled
            ? 'Move near a Bell, Echo Totem, or Central Crystal (E)'
            : (sanctuaryState.enabled
              ? 'Move near a Bell or Central Resonance Altar (E)'
              : (celestialState.enabled ? 'Move near the Celestial Crystal to awaken with E' : 'Move closer to a bell to strike with E')))),
      playerStatus.x + playerStatus.width * 0.5,
      playerStatus.y - 16,
      PALETTE.silverBright
    );
  }

  function findBellAtWorldPoint(worldX, worldY) {
    for (let i = 0; i < bellStates.length; i++) {
      const bell = bellStates[i];
      if (distance(worldX, worldY, bell.x, bell.y) <= bell.radius + 18) {
        return bell;
      }
    }
    return null;
  }

  function handleCanvasClick(worldX, worldY) {
    if (gameStatus.mode !== 'playing') return;

    if (cavernState.enabled) {
      const totem = cavernState.echoTotem;
      if (distance(worldX, worldY, totem.x, totem.y) <= totem.radius + 18) {
        triggerEchoTotem();
        return;
      }
      const cc = cavernState.centralCrystal;
      if (distance(worldX, worldY, cc.x, cc.y) <= cc.radius + 20) {
        activateCentralCrystal();
        return;
      }
    }

    if (sanctuaryState.enabled) {
      const ca = sanctuaryState.centralAltar;
      if (distance(worldX, worldY, ca.x, ca.y) <= ca.radius + 22) {
        activateCentralAltar();
        return;
      }
      for (let ai = 0; ai < sanctuaryState.ancientBells.length; ai++) {
        const ab = sanctuaryState.ancientBells[ai];
        if (distance(worldX, worldY, ab.x, ab.y) <= 34) {
          const matchingBell = bellStates.find(function (b) { return b.note === ab.note; });
          if (matchingBell) {
            strikeBell(matchingBell);
            return;
          }
        }
      }
    }

    if (shadowState.enabled) {
      const clickedMirror = findShadowMirrorAtWorldPoint(worldX, worldY);
      if (clickedMirror) {
        rotateShadowMirror(clickedMirror);
        return;
      }
      const clickedSeal = findShadowSealAtWorldPoint(worldX, worldY);
      if (clickedSeal) {
        activateShadowSeal(clickedSeal);
        return;
      }
    }

    if (refractionState.enabled) {
      const clickedCrystal = findCrystalAtWorldPoint(worldX, worldY);
      if (clickedCrystal) {
        rotateCrystal(clickedCrystal);
        return;
      }
    }

    if (celestialState.enabled && celestialState.crystal) {
      const cCrystal = celestialState.crystal;
      if (distance(worldX, worldY, cCrystal.x, cCrystal.y) <= cCrystal.radius + 20) {
        activateCelestialCrystal();
        return;
      }
    }

    // Check clickable revealed collectibles within reach
    for (let i = 0; i < runtime.collectibles.length; i++) {
      const col = runtime.collectibles[i];
      if (!col.collected && distance(worldX, worldY, col.x, col.y) <= col.radius + 18) {
        const pCx = playerStatus.x + playerStatus.width * 0.5;
        const pCy = playerStatus.y + playerStatus.height * 0.5;
        if (distance(pCx, pCy, col.x, col.y) <= 95) {
          collectRelic(col);
        } else {
          addToast('Move closer to gather ' + col.label, col.x, col.y - 22, '#63d8cb');
        }
        return;
      }
    }

    // Direct click on any tuned bell selects and strikes it
    const clickedBell = findBellAtWorldPoint(worldX, worldY);
    if (clickedBell) {
      strikeBell(clickedBell);
      return;
    }

    // Check if user clicked on the open gate
    if (gateStatus.isOpen && pointInRect(worldX, worldY, gateStatus)) {
      if (playerStatus.atGate) {
        completeCurrentLevel();
      } else {
        addToast('Move to the Lantern Gate to enter', gateStatus.x + gateStatus.width * 0.5, gateStatus.y - 22, PALETTE.goldBright);
      }
    }
  }

  // =========================================================================
  // 7. PHYSICS & UPDATE LOOP
  // =========================================================================

  function updateSimulation(dt) {
    // Completely suspend world animations, timers, physics, and puzzle updates while paused
    if (gameStatus.mode === 'paused') {
      return;
    }

    runtime.ambientTime += dt;

    // Update particles, waves, toasts smoothly outside pause
    updateEffects(dt);

    // Portal entry celebratory completion animation
    if (gameStatus.mode === 'completing' && completionSequence.active) {
      completionSequence.timer = Math.max(0, completionSequence.timer - dt);
      const progress = 1 - completionSequence.timer / completionSequence.duration;
      const targetX = gateStatus.x + gateStatus.width * 0.5 - playerStatus.width * 0.5;
      playerStatus.x += (targetX - playerStatus.x) * Math.min(1, dt * 8);
      playerStatus.y -= 24 * dt;
      completionSequence.playerAlpha = Math.max(0, 1 - progress * 1.1);

      if (Math.random() < (sanctuaryState.enabled ? 0.72 : 0.45)) {
        runtime.particles.push({
          x: playerStatus.x + playerStatus.width * 0.5 + (Math.random() - 0.5) * (sanctuaryState.enabled ? 180 : 24),
          y: playerStatus.y + playerStatus.height * 0.5 + (sanctuaryState.enabled ? (Math.random() - 0.5) * 140 : 0),
          vx: (Math.random() - 0.5) * (sanctuaryState.enabled ? 110 : 45),
          vy: -40 - Math.random() * 55,
          life: 0,
          maxLife: 0.75,
          size: sanctuaryState.enabled ? 2.8 : 2.3,
          color: Math.random() < 0.35 ? '#e9f1fa' : (Math.random() < 0.5 ? '#63d8cb' : PALETTE.goldBright)
        });
      }
      if (sanctuaryState.enabled && sanctuaryState.finaleBurst > 0) {
        sanctuaryState.finaleBurst = Math.max(0.25, sanctuaryState.finaleBurst - dt * 0.35);
      }

      if (completionSequence.timer <= 0) {
        finalizeLevelCompletion();
      }
      return;
    }

    if (gameStatus.mode !== 'playing') return;

    if (playerStatus.damageFlashTimer > 0) {
      playerStatus.damageFlashTimer = Math.max(0, playerStatus.damageFlashTimer - dt);
    }
    if (playerStatus.healFlashTimer > 0) {
      playerStatus.healFlashTimer = Math.max(0, playerStatus.healFlashTimer - dt);
    }
    if (playerStatus.invulnerableTimer > 0) {
      playerStatus.invulnerableTimer = Math.max(0, playerStatus.invulnerableTimer - dt);
    }

    // Timer
    if (timer.isRunning) {
      timer.elapsed += dt;
      if (timer.limit > 0) {
        timer.remaining = Math.max(0, timer.limit - timer.elapsed);
        if (timer.remaining <= 0) {
          timer.isRunning = false;
          gameStatus.mode = 'timeout';
          audioEngine.playErrorTone();
          syncOverlays();
          updateHud();
          return;
        }
      }
    }

    if (puzzleProgress.errorFlashTimer > 0) {
      puzzleProgress.errorFlashTimer = Math.max(0, puzzleProgress.errorFlashTimer - dt);
    }

    // Harmonic chord window countdown & feedback decay
    if (chordState.feedbackTimer > 0) {
      chordState.feedbackTimer = Math.max(0, chordState.feedbackTimer - dt);
      if (chordState.feedbackTimer === 0 && chordState.status === 'failed') {
        chordState.status = 'idle';
        chordState.statusMessage = '';
      }
    }
    if (chordState.resonanceBurst > 0) {
      chordState.resonanceBurst = Math.max(0, chordState.resonanceBurst - dt * 0.5);
    }
    if (chordState.enabled && chordState.isActive && !chordState.isSolved) {
      chordState.windowRemaining = Math.max(0, chordState.windowRemaining - dt);
      if (chordState.windowRemaining <= 0) {
        resetChordAttempt('Chord window expired Ã¢â‚¬â€ try again', null);
      }
    }

    // Level 3 Harbor stage timers & bridge animation
    if (harborState.enabled) {
      if (harborState.bridgeActive && !harborState.bridgeUnlocked) {
        harborState.bridgeWindowRemaining = Math.max(0, harborState.bridgeWindowRemaining - dt);
        if (harborState.bridgeWindowRemaining <= 0) {
          harborState.bridgeActive = false;
          harborState.bridgeRegistered = [];
          for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
          audioEngine.playSoftMismatch();
          addToast('Drawbridge window expired Ã¢â‚¬â€ Play D4 + G4', 520, 500, PALETTE.dangerRed);
        }
      }
      if (harborState.beaconActive && !harborState.beaconLit) {
        harborState.beaconWindowRemaining = Math.max(0, harborState.beaconWindowRemaining - dt);
        if (harborState.beaconWindowRemaining <= 0) {
          harborState.beaconActive = false;
          harborState.beaconRegistered = [];
          for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
          audioEngine.playSoftMismatch();
          addToast('Beacon chord window expired Ã¢â‚¬â€ Play C4 + E4 + B4', currentLevel.lens.x - 40, 260, PALETTE.dangerRed);
        }
      }
      if (harborState.bridgeUnlocked && harborState.bridgeAnimProgress < 1) {
        harborState.bridgeAnimProgress = Math.min(1, harborState.bridgeAnimProgress + dt * 1.6);
      }
    }

    // Level 4 Cavern echo sequencer, door chord window & crystal pulses
    if (cavernState.enabled) {
      if (cavernState.echoPulseTimer > 0) {
        cavernState.echoPulseTimer = Math.max(0, cavernState.echoPulseTimer - dt);
      }
      if (cavernState.echoPlaying) {
        cavernState.echoPlayTimer -= dt;
        if (cavernState.echoPlayTimer <= 0) {
          if (cavernState.echoPlayStep < cavernState.echoSequence.length) {
            const noteName = cavernState.echoSequence[cavernState.echoPlayStep];
            audioEngine.playBellNote(noteName, 0.85, 'echo-' + noteName);
            audioEngine.playCavernEcho(noteName, 0.14);
            spawnWave(cavernState.echoTotem.x, cavernState.echoTotem.y, '#63d8cb');
            cavernState.echoPlayStep += 1;
            cavernState.echoPlayTimer = 0.62;
          } else {
            cavernState.echoPlaying = false;
            cavernState.echoPlayStep = -1;
          }
        }
      }
      if (cavernState.doorActive && !cavernState.resonanceDoorOpen) {
        cavernState.doorWindowRemaining = Math.max(0, cavernState.doorWindowRemaining - dt);
        if (cavernState.doorWindowRemaining <= 0) {
          cavernState.doorActive = false;
          cavernState.doorRegistered = [];
          for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
          for (let ci = 0; ci < cavernState.crystalClusters.length; ci++) cavernState.crystalClusters[ci].attuned = false;
          audioEngine.playSoftMismatch();
          addToast('Resonance Door window expired Ã¢â‚¬â€ Play D4 + E4 + B4', cavernState.resonanceDoor.x - 90, 400, PALETTE.dangerRed);
        }
      }
      if (cavernState.resonanceDoorOpen && cavernState.doorAnimProgress < 1) {
        cavernState.doorAnimProgress = Math.min(1, cavernState.doorAnimProgress + dt * 1.4);
      }
      for (let ci = 0; ci < cavernState.crystalClusters.length; ci++) {
        if (cavernState.crystalClusters[ci].pulse > 0) {
          cavernState.crystalClusters[ci].pulse = Math.max(0, cavernState.crystalClusters[ci].pulse - dt * 1.4);
        }
      }
      if (cavernState.centralCrystal.pulse > 0) {
        cavernState.centralCrystal.pulse = Math.max(0, cavernState.centralCrystal.pulse - dt * 1.2);
      }
    }

    // Level 5 Sanctuary stage timers, Resonance Gate animations & finale energy
    if (sanctuaryState.enabled) {
      if (sanctuaryState.chamberActive && !sanctuaryState.chamberSolved) {
        sanctuaryState.chamberWindowRemaining = Math.max(0, sanctuaryState.chamberWindowRemaining - dt);
        if (sanctuaryState.chamberWindowRemaining <= 0) {
          sanctuaryState.chamberActive = false;
          sanctuaryState.chamberRegistered = [];
          for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
          audioEngine.playSoftMismatch();
          addToast('Harmonic Chamber window expired Ã¢â‚¬â€ Play C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4', 640, 260, PALETTE.dangerRed);
        }
      }
      if (sanctuaryState.gateActive && !sanctuaryState.gate2Open) {
        sanctuaryState.gateWindowRemaining = Math.max(0, sanctuaryState.gateWindowRemaining - dt);
        if (sanctuaryState.gateWindowRemaining <= 0) {
          sanctuaryState.gateActive = false;
          sanctuaryState.gateRegistered = [];
          for (let bi = 0; bi < bellStates.length; bi++) bellStates[bi].registered = false;
          audioEngine.playSoftMismatch();
          addToast('Resonance Gate II window expired Ã¢â‚¬â€ Play D4 Ã‚Â· G4 Ã‚Â· E4', 838, 340, PALETTE.dangerRed);
        }
      }
      if (sanctuaryState.gate1Open && sanctuaryState.gate1Anim < 1) {
        sanctuaryState.gate1Anim = Math.min(1, sanctuaryState.gate1Anim + dt * 1.45);
      }
      if (sanctuaryState.gate2Open && sanctuaryState.gate2Anim < 1) {
        sanctuaryState.gate2Anim = Math.min(1, sanctuaryState.gate2Anim + dt * 1.45);
      }
      for (let ai = 0; ai < sanctuaryState.ancientBells.length; ai++) {
        if (sanctuaryState.ancientBells[ai].pulse > 0) {
          sanctuaryState.ancientBells[ai].pulse = Math.max(0, sanctuaryState.ancientBells[ai].pulse - dt * 1.2);
        }
      }
      if (sanctuaryState.centralAltar.pulse > 0) {
        sanctuaryState.centralAltar.pulse = Math.max(0, sanctuaryState.centralAltar.pulse - dt * 1.1);
      }
      if (sanctuaryState.finaleBurst > 0) {
        sanctuaryState.finaleBurst = Math.max(0.25, sanctuaryState.finaleBurst - dt * 0.28);
      }
    }

    // Level 6 Shadow Realm barrier dissolution, Light Seal & Rune pulse, Wraith patrol & hazard check
    if (shadowState.enabled) {
      if (shadowState.barrier1Open && shadowState.barrier1Anim < 1) {
        shadowState.barrier1Anim = Math.min(1, shadowState.barrier1Anim + dt * 1.65);
      }
      if (shadowState.barrier2Open && shadowState.barrier2Anim < 1) {
        shadowState.barrier2Anim = Math.min(1, shadowState.barrier2Anim + dt * 1.65);
      }
      for (let ri = 0; ri < shadowState.runes.length; ri++) {
        if (shadowState.runes[ri].pulse > 0) {
          shadowState.runes[ri].pulse = Math.max(0, shadowState.runes[ri].pulse - dt * 1.3);
        }
      }
      for (let si = 0; si < shadowState.seals.length; si++) {
        if (shadowState.seals[si].pulse > 0) {
          shadowState.seals[si].pulse = Math.max(0, shadowState.seals[si].pulse - dt * 1.1);
        }
      }
      const pCxW = playerStatus.x + playerStatus.width * 0.5;
      const pCyW = playerStatus.y + playerStatus.height * 0.5;
      for (let wi = 0; wi < shadowState.wraiths.length; wi++) {
        const w = shadowState.wraiths[wi];
        if (w.banished) {
          if (w.fade > 0) w.fade = Math.max(0, w.fade - dt * 1.8);
          continue;
        }
        w.x += w.speed * w.dir * dt;
        if (w.x <= w.minX) {
          w.x = w.minX;
          w.dir = 1;
        } else if (w.x >= w.maxX) {
          w.x = w.maxX;
          w.dir = -1;
        }
        if (distance(pCxW, pCyW, w.x, w.y) <= w.radius + 14) {
          if (damagePlayer(15, 'Shadow Wraith! (-15 Health)')) {
            playerStatus.vx = (pCxW < w.x ? -1 : 1) * 210;
            playerStatus.vy = -220;
          }
        }
      }
    }

    if (celestialState.enabled && celestialState.crystal && celestialState.crystal.pulse > 0) {
      celestialState.crystal.pulse = Math.max(0, celestialState.crystal.pulse - dt * 1.2);
    }

    // Update moving platforms (cargo hoists / ferries / cavern runestones)
    let standingPlat = null;
    for (let mi = 0; mi < runtime.movingPlatforms.length; mi++) {
      const mp = runtime.movingPlatforms[mi];
      const prevX = mp.x;
      const prevY = mp.y;
      const offset = Math.sin(runtime.ambientTime * mp.speed + mp.phase) * mp.amp;
      mp.x = mp.axis === 'x' ? mp.baseX + offset : mp.baseX;
      mp.y = mp.axis === 'y' ? mp.baseY + offset : mp.baseY;
      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;

      if (
        playerStatus.onGround &&
        Math.abs((playerStatus.y + playerStatus.height) - prevY) <= 5 &&
        playerStatus.x + playerStatus.width > prevX + 4 &&
        playerStatus.x < prevX + mp.width - 4
      ) {
        standingPlat = mp;
      }
    }
    if (standingPlat) {
      playerStatus.x += standingPlat.dx;
      playerStatus.y += standingPlat.dy;
    }

    // Gate acoustic resonating -> unlock animation & portal particles
    if (gateStatus.sealedToastCooldown > 0) {
      gateStatus.sealedToastCooldown = Math.max(0, gateStatus.sealedToastCooldown - dt);
    }

    if (gateStatus.lockState === 'resonating') {
      gateStatus.beamProgress = Math.min(1, gateStatus.beamProgress + dt * 2.4);
      gateStatus.resonatingTimer = Math.max(0, gateStatus.resonatingTimer - dt);
      gateStatus.particleTimer += dt;
      if (gateStatus.particleTimer >= 0.08) {
        gateStatus.particleTimer = 0;
        const gx = gateStatus.x + gateStatus.width * 0.5 + (Math.random() - 0.5) * 34;
        const gy = gateStatus.y + 18 + Math.random() * 90;
        runtime.particles.push({
          x: gx,
          y: gy,
          vx: (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 45,
          life: 0,
          maxLife: 0.55,
          size: 2.2,
          color: Math.random() < 0.5 ? '#63d8cb' : PALETTE.goldBright
        });
      }
      if (gateStatus.resonatingTimer <= 0) {
        completeGateUnlock();
      }
    } else if (gateStatus.lockState === 'unlocked') {
      if (gateStatus.openProgress < 1) {
        gateStatus.openProgress = Math.min(1, gateStatus.openProgress + dt * 1.15);
      }
      gateStatus.particleTimer += dt;
      if (gateStatus.particleTimer >= 0.14) {
        gateStatus.particleTimer = 0;
        const gx = gateStatus.x + 12 + Math.random() * (gateStatus.width - 24);
        const gy = gateStatus.y + gateStatus.height - 10;
        runtime.particles.push({
          x: gx,
          y: gy,
          vx: (Math.random() - 0.5) * 18,
          vy: -45 - Math.random() * 40,
          life: 0,
          maxLife: 0.85,
          size: 2.0,
          color: Math.random() < 0.45 ? '#63d8cb' : PALETTE.goldBright
        });
      }
    }

    // Bell swing, vibration, pulse, and prism resonance decay
    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      const springForce = -28 * b.swingAngle - 4.2 * b.swingVel;
      b.swingVel += springForce * dt;
      b.swingAngle += b.swingVel * dt;
      if (b.vibration > 0) {
        b.vibration = Math.max(0, b.vibration - dt * 2.1);
      }
      if (b.pulse > 0) {
        b.pulse = Math.max(0, b.pulse - dt * 1.4);
      }
      if (b.beamFlash > 0) {
        b.beamFlash = Math.max(0, b.beamFlash - dt * 1.15);
      }
      if (b.noteFlash > 0) {
        b.noteFlash = Math.max(0, b.noteFlash - dt * 1.3);
      }
    }

    if (carillonState.prismPulse > 0) {
      carillonState.prismPulse = Math.max(0, carillonState.prismPulse - dt * 1.25);
    }
    if (carillonState.activeNote.timer > 0) {
      carillonState.activeNote.timer = Math.max(0, carillonState.activeNote.timer - dt);
    }

    // Horizontal movement
    const moveDir = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
    if (moveDir !== 0) {
      playerStatus.facing = moveDir;
      const accel = playerStatus.onGround ? PHYSICS.groundAccel : PHYSICS.airAccel;
      playerStatus.vx += moveDir * accel * dt;
      if (Math.abs(playerStatus.vx) > PHYSICS.moveSpeed) {
        playerStatus.vx = moveDir * PHYSICS.moveSpeed;
      }
    } else {
      const decel = (playerStatus.onGround ? PHYSICS.groundFriction : PHYSICS.airAccel * 0.5) * dt;
      if (Math.abs(playerStatus.vx) <= decel) {
        playerStatus.vx = 0;
      } else {
        playerStatus.vx -= Math.sign(playerStatus.vx) * decel;
      }
    }

    // Coyote & jump buffer
    if (playerStatus.onGround) {
      playerStatus.coyoteTimer = PHYSICS.coyoteTime;
    } else {
      playerStatus.coyoteTimer = Math.max(0, playerStatus.coyoteTimer - dt);
    }

    if (inputState.jumpPressed) {
      playerStatus.jumpBufferTimer = PHYSICS.jumpBufferTime;
      inputState.jumpPressed = false;
    } else {
      playerStatus.jumpBufferTimer = Math.max(0, playerStatus.jumpBufferTimer - dt);
    }

    if (playerStatus.jumpBufferTimer > 0 && playerStatus.coyoteTimer > 0) {
      playerStatus.vy = PHYSICS.jumpVelocity;
      playerStatus.onGround = false;
      playerStatus.coyoteTimer = 0;
      playerStatus.jumpBufferTimer = 0;
      playerStatus.scaleX = 0.84;
      playerStatus.scaleY = 1.18;
      spawnJumpDust(playerStatus.x + playerStatus.width * 0.5, playerStatus.y + playerStatus.height, 6);
    }

    // Variable jump height & gravity
    const gravityMultiplier = (!inputState.up && playerStatus.vy < -180) ? 2.15 : 1.0;
    playerStatus.vy = Math.min(PHYSICS.maxFallSpeed, playerStatus.vy + PHYSICS.gravity * gravityMultiplier * dt);

    // Move horizontally & clamp to full stage deck bounds
    const prevPlayerCenterX = playerStatus.x + playerStatus.width * 0.5;
    playerStatus.x += playerStatus.vx * dt;
    let minX = currentLevel.platforms[0].x + 8;
    let maxRight = currentLevel.platforms[0].x + currentLevel.platforms[0].width;
    for (let i = 1; i < currentLevel.platforms.length; i++) {
      const plat = currentLevel.platforms[i];
      if (plat.kind === 'deck') {
        minX = Math.min(minX, plat.x + 8);
        maxRight = Math.max(maxRight, plat.x + plat.width);
      }
    }
    const maxX = maxRight - playerStatus.width - 8;
    if (playerStatus.x < minX) {
      playerStatus.x = minX;
      playerStatus.vx = 0;
    } else if (playerStatus.x > maxX) {
      playerStatus.x = maxX;
      playerStatus.vx = 0;
    }

    // Cavern locked barrier collisions (Hidden Passage veil & Resonance Door)
    if (cavernState.enabled) {
      if (!cavernState.hiddenPassageOpen) {
        const hb = cavernState.hiddenBarrier;
        if (rectIntersectsRect(playerStatus, hb)) {
          const hbCx = hb.x + hb.width * 0.5;
          playerStatus.x = prevPlayerCenterX >= hbCx ? hb.x + hb.width : hb.x - playerStatus.width;
          playerStatus.vx = 0;
        }
      }
      if (!cavernState.resonanceDoorOpen) {
        const rd = cavernState.resonanceDoor;
        if (rectIntersectsRect(playerStatus, rd)) {
          const rdCx = rd.x + rd.width * 0.5;
          playerStatus.x = prevPlayerCenterX <= rdCx ? rd.x - playerStatus.width : rd.x + rd.width;
          playerStatus.vx = 0;
          if (gateStatus.sealedToastCooldown <= 0) {
            gateStatus.sealedToastCooldown = 1.8;
            addToast('Resonance Door Sealed Ã¢â‚¬â€ Play D4 Ã‚Â· E4 Ã‚Â· B4', rd.x - 95, 380, '#63d8cb');
          }
        }
      }
    }

    // Sanctuary locked Resonance Gates I & II barriers
    if (sanctuaryState.enabled) {
      if (!sanctuaryState.gate1Open) {
        const g1 = sanctuaryState.gate1Rect;
        if (rectIntersectsRect(playerStatus, g1)) {
          const g1Cx = g1.x + g1.width * 0.5;
          playerStatus.x = prevPlayerCenterX <= g1Cx ? g1.x - playerStatus.width : g1.x + g1.width;
          playerStatus.vx = 0;
          if (gateStatus.sealedToastCooldown <= 0) {
            gateStatus.sealedToastCooldown = 1.8;
            addToast('Resonance Gate I Sealed Ã¢â‚¬â€ Awaken C4 Ã‚Â· E4 Ã‚Â· B4', g1.x - 95, 380, '#63d8cb');
          }
        }
      }
      if (!sanctuaryState.gate2Open) {
        const g2 = sanctuaryState.gate2Rect;
        if (rectIntersectsRect(playerStatus, g2)) {
          const g2Cx = g2.x + g2.width * 0.5;
          playerStatus.x = prevPlayerCenterX <= g2Cx ? g2.x - playerStatus.width : g2.x + g2.width;
          playerStatus.vx = 0;
          if (gateStatus.sealedToastCooldown <= 0) {
            gateStatus.sealedToastCooldown = 1.8;
            addToast('Resonance Gate II Sealed Ã¢â‚¬â€ Play D4 Ã‚Â· G4 Ã‚Â· E4', g2.x - 95, 380, '#63d8cb');
          }
        }
      }
    }

    // Shadow Realm locked Shadow Barriers I & II
    if (shadowState.enabled) {
      if (!shadowState.barrier1Open) {
        const b1 = shadowState.barrier1;
        if (rectIntersectsRect(playerStatus, b1)) {
          const b1Cx = b1.x + b1.width * 0.5;
          playerStatus.x = prevPlayerCenterX <= b1Cx ? b1.x - playerStatus.width : b1.x + b1.width;
          playerStatus.vx = 0;
          if (gateStatus.sealedToastCooldown <= 0) {
            gateStatus.sealedToastCooldown = 1.8;
            addToast('Shadow Barrier I Sealed Ã¢â‚¬â€ Align Mirror I', b1.x - 95, 380, '#b798f8');
          }
        }
      }
      if (!shadowState.barrier2Open) {
        const b2 = shadowState.barrier2;
        if (rectIntersectsRect(playerStatus, b2)) {
          const b2Cx = b2.x + b2.width * 0.5;
          playerStatus.x = prevPlayerCenterX <= b2Cx ? b2.x - playerStatus.width : b2.x + b2.width;
          playerStatus.vx = 0;
          if (gateStatus.sealedToastCooldown <= 0) {
            gateStatus.sealedToastCooldown = 1.8;
            addToast('Shadow Barrier II Sealed Ã¢â‚¬â€ Align Mirror II', b2.x - 95, 380, '#b798f8');
          }
        }
      }
    }

    // Solid gate barrier collision until Lantern Gate is unlocked and sufficiently open
    const gatePassable = gateStatus.isOpen && gateStatus.openProgress >= 0.65;
    if (!gatePassable) {
      const overlapsGateY =
        playerStatus.y + playerStatus.height > gateStatus.y + 6 &&
        playerStatus.y < gateStatus.y + gateStatus.height;
      const overlapsGateX =
        playerStatus.x + playerStatus.width > gateStatus.x &&
        playerStatus.x < gateStatus.x + gateStatus.width;

      if (overlapsGateY && overlapsGateX) {
        const gateCenterX = gateStatus.x + gateStatus.width * 0.5;
        if (prevPlayerCenterX <= gateCenterX) {
          playerStatus.x = gateStatus.x - playerStatus.width;
        } else {
          playerStatus.x = gateStatus.x + gateStatus.width;
        }
        playerStatus.vx = 0;

        if (gateStatus.lockState === 'sealed' && gateStatus.sealedToastCooldown <= 0) {
          gateStatus.sealedToastCooldown = 2.0;
          let sealedMsg = 'Gate Sealed Ã¢â‚¬â€ Play C Major (C4 Ã‚Â· E4 Ã‚Â· G4)';
          if (refractionState.enabled) sealedMsg = 'Gate Sealed Ã¢â‚¬â€ Align Prism Crystals IÃ¢â‚¬â€œIII';
          else if (harborState.enabled) sealedMsg = 'Gate Sealed Ã¢â‚¬â€ Awaken the Forgotten Beacon';
          else if (cavernState.enabled) sealedMsg = 'Gate Sealed Ã¢â‚¬â€ Ignite the Central Crystal';
          else if (sanctuaryState.enabled) sealedMsg = 'Sanctuary Portal Sealed Ã¢â‚¬â€ Awaken Central Altar';
          else if (shadowState.enabled) sealedMsg = 'Shadow Gate Sealed Ã¢â‚¬â€ Restore 3 Light Seals';
          addToast(sealedMsg, gateCenterX - 30, gateStatus.y - 20, PALETTE.silverBright);
        }
      }
    }

    // Move vertically & resolve platform + drawbridge + moving platform landings
    const prevBottom = playerStatus.y + playerStatus.height;
    playerStatus.y += playerStatus.vy * dt;
    const nextBottom = playerStatus.y + playerStatus.height;
    const wasOnGround = playerStatus.onGround;
    playerStatus.onGround = false;

    for (let i = 0; i < currentLevel.platforms.length; i++) {
      const plat = currentLevel.platforms[i];
      const overlapsX =
        playerStatus.x + playerStatus.width > plat.x + 4 &&
        playerStatus.x < plat.x + plat.width - 4;

      if (!overlapsX) continue;

      if (plat.kind === 'deck') {
        if (nextBottom >= plat.y && prevBottom <= plat.y + 20 && playerStatus.vy >= 0) {
          playerStatus.y = plat.y - playerStatus.height;
          playerStatus.vy = 0;
          playerStatus.onGround = true;
        }
      } else {
        // One-way ledge landing (hold Down to drop through ledges)
        if (!inputState.down && playerStatus.vy >= 0 && prevBottom <= plat.y + 8 && nextBottom >= plat.y) {
          playerStatus.y = plat.y - playerStatus.height;
          playerStatus.vy = 0;
          playerStatus.onGround = true;
        }
      }
    }

    // Harbor Drawbridge solid deck when lowered
    if (harborState.enabled && harborState.bridgeUnlocked && harborState.bridgeAnimProgress > 0.55) {
      const br = currentLevel.puzzle.bridgeRect || { x: 520, y: 590, width: 170, height: 22 };
      if (
        playerStatus.x + playerStatus.width > br.x + 2 &&
        playerStatus.x < br.x + br.width - 2 &&
        nextBottom >= br.y &&
        prevBottom <= br.y + 18 &&
        playerStatus.vy >= 0
      ) {
        playerStatus.y = br.y - playerStatus.height;
        playerStatus.vy = 0;
        playerStatus.onGround = true;
      }
    }

    // Sanctuary magical sky bridges solid deck when unsealed
    if (sanctuaryState.enabled) {
      if (sanctuaryState.gate1Open && sanctuaryState.gate1Anim > 0.4) {
        const b1 = sanctuaryState.bridge1Rect;
        if (
          playerStatus.x + playerStatus.width > b1.x + 2 &&
          playerStatus.x < b1.x + b1.width - 2 &&
          nextBottom >= b1.y &&
          prevBottom <= b1.y + 18 &&
          playerStatus.vy >= 0
        ) {
          playerStatus.y = b1.y - playerStatus.height;
          playerStatus.vy = 0;
          playerStatus.onGround = true;
        }
      }
      if (sanctuaryState.gate2Open && sanctuaryState.gate2Anim > 0.4) {
        const b2 = sanctuaryState.bridge2Rect;
        if (
          playerStatus.x + playerStatus.width > b2.x + 2 &&
          playerStatus.x < b2.x + b2.width - 2 &&
          nextBottom >= b2.y &&
          prevBottom <= b2.y + 18 &&
          playerStatus.vy >= 0
        ) {
          playerStatus.y = b2.y - playerStatus.height;
          playerStatus.vy = 0;
          playerStatus.onGround = true;
        }
      }
    }

    // Moving platforms (one-way landing with carry offset)
    for (let mi = 0; mi < runtime.movingPlatforms.length; mi++) {
      const mp = runtime.movingPlatforms[mi];
      if (
        !inputState.down &&
        playerStatus.vy >= 0 &&
        playerStatus.x + playerStatus.width > mp.x + 4 &&
        playerStatus.x < mp.x + mp.width - 4 &&
        prevBottom <= mp.y + 12 &&
        nextBottom >= mp.y
      ) {
        playerStatus.y = mp.y - playerStatus.height;
        playerStatus.vy = 0;
        playerStatus.onGround = true;
      }
    }

    if (playerStatus.y + playerStatus.height > WORLD_HEIGHT) {
      playerStatus.y = 590 - playerStatus.height;
      playerStatus.vy = 0;
      playerStatus.onGround = true;
    }

    if (playerStatus.onGround && !wasOnGround) {
      playerStatus.scaleX = 1.2;
      playerStatus.scaleY = 0.82;
      spawnJumpDust(playerStatus.x + playerStatus.width * 0.5, playerStatus.y + playerStatus.height, 7);
    }
    playerStatus.wasOnGround = playerStatus.onGround;

    // Smooth squash & stretch recovery
    const scaleLerp = Math.min(1, dt * 14);
    playerStatus.scaleX += (1 - playerStatus.scaleX) * scaleLerp;
    playerStatus.scaleY += (1 - playerStatus.scaleY) * scaleLerp;

    if (playerStatus.onGround && Math.abs(playerStatus.vx) > 15) {
      playerStatus.walkCycle += dt * 11;
    } else {
      playerStatus.walkCycle = 0;
    }

    // Proximity checks for bells, crystals, mechanisms, collectibles & gate
    const playerCenterX = playerStatus.x + playerStatus.width * 0.5;
    const playerCenterY = playerStatus.y + playerStatus.height * 0.5;
    let closestDistance = Infinity;
    let closestBellId = null;

    for (let i = 0; i < bellStates.length; i++) {
      const bell = bellStates[i];
      const d = distance(playerCenterX, playerCenterY, bell.x, bell.y);
      if (d <= bell.radius + 54 && d < closestDistance) {
        closestDistance = d;
        closestBellId = bell.id;
      }
    }
    playerStatus.nearbyBellId = closestBellId;
    if (closestBellId) {
      carillonState.selectedBellId = closestBellId;
    }

    let closestCrystalDist = Infinity;
    let closestCrystalId = null;
    if (refractionState.enabled) {
      const rotLerp = Math.min(1, dt * 11);
      for (let i = 0; i < refractionState.crystals.length; i++) {
        const crystal = refractionState.crystals[i];
        crystal.currentAngle += (crystal.targetAngle - crystal.currentAngle) * rotLerp;
        if (crystal.pulse > 0) {
          crystal.pulse = Math.max(0, crystal.pulse - dt * 1.8);
        }
        const d = distance(playerCenterX, playerCenterY, crystal.x, crystal.y);
        if (d <= crystal.radius + 58 && d < closestCrystalDist) {
          closestCrystalDist = d;
          closestCrystalId = crystal.id;
        }
      }
      if (refractionState.receiver.pulse > 0) {
        refractionState.receiver.pulse = Math.max(0, refractionState.receiver.pulse - dt * 1.4);
      }
    } else if (shadowState.enabled) {
      const rotLerp = Math.min(1, dt * 11);
      for (let i = 0; i < shadowState.mirrors.length; i++) {
        const mirror = shadowState.mirrors[i];
        mirror.currentAngle += (mirror.targetAngle - mirror.currentAngle) * rotLerp;
        if (mirror.pulse > 0) {
          mirror.pulse = Math.max(0, mirror.pulse - dt * 1.8);
        }
        const d = distance(playerCenterX, playerCenterY, mirror.x, mirror.y);
        if (d <= mirror.radius + 58 && d < closestCrystalDist) {
          closestCrystalDist = d;
          closestCrystalId = mirror.id;
        }
      }
      let closestSealDist = Infinity;
      let closestSealId = null;
      for (let si = 0; si < shadowState.seals.length; si++) {
        const seal = shadowState.seals[si];
        const ds = distance(playerCenterX, playerCenterY, seal.x, seal.y);
        if (ds <= seal.radius + 56 && ds < closestSealDist) {
          closestSealDist = ds;
          closestSealId = seal.id;
        }
      }
      shadowState.nearbySealId = closestSealId;
    }
    playerStatus.nearbyCrystalId = closestCrystalId;

    let closestMechId = null;
    if (cavernState.enabled) {
      const totem = cavernState.echoTotem;
      const cc = cavernState.centralCrystal;
      if (distance(playerCenterX, playerCenterY, totem.x, totem.y) <= totem.radius + 56) {
        closestMechId = 'echo-totem';
      } else if (distance(playerCenterX, playerCenterY, cc.x, cc.y) <= cc.radius + 58) {
        closestMechId = 'central-crystal';
      }
    } else if (sanctuaryState.enabled) {
      const ca = sanctuaryState.centralAltar;
      if (distance(playerCenterX, playerCenterY, ca.x, ca.y) <= ca.radius + 60) {
        closestMechId = 'central-altar';
      }
    } else if (celestialState.enabled && celestialState.crystal) {
      const crystal = celestialState.crystal;
      if (distance(playerCenterX, playerCenterY, crystal.x, crystal.y) <= crystal.radius + 60) {
        closestMechId = 'celestial-crystal';
      }
    }
    playerStatus.nearbyMechanismId = closestMechId;

    // Collectible pickup check
    for (let ci = 0; ci < runtime.collectibles.length; ci++) {
      const col = runtime.collectibles[ci];
      if (!col.collected && distance(playerCenterX, playerCenterY, col.x, col.y) <= col.radius + 26) {
        collectRelic(col);
      }
    }

    // Gate overlap check
    playerStatus.atGate = rectIntersectsRect(playerStatus, gateStatus);

    if (inputState.interactPressed) {
      inputState.interactPressed = false;
      tryInteract();
    }

    // Auto-enter once gate is sufficiently open and player stands inside portal
    if (gateStatus.isOpen && gateStatus.openProgress > 0.72 && playerStatus.atGate) {
      const gateCenterX = gateStatus.x + gateStatus.width * 0.5;
      if (Math.abs(playerCenterX - gateCenterX) < 18) {
        completeCurrentLevel();
      }
    }

    updateHud();
  }

  function updateEffects(dt) {
    for (let i = 0; i < runtime.clouds.length; i++) {
      const c = runtime.clouds[i];
      c.x += c.speed * dt;
      if (c.x - c.width * 0.6 > WORLD_WIDTH + 80) {
        c.x = -c.width * 0.6 - 80;
      }
    }

    if (harborState.enabled && !stormState.enabled) {
      for (let i = 0; i < stormState.fogBands.length; i++) {
        const band = stormState.fogBands[i];
        band.x += band.speed * 0.6 * dt;
        if (band.speed > 0 && band.x - band.width * 0.5 > WORLD_WIDTH + 60) {
          band.x = -band.width * 0.5 - 60;
        } else if (band.speed < 0 && band.x + band.width * 0.5 < -60) {
          band.x = WORLD_WIDTH + band.width * 0.5 + 60;
        }
      }
    }

    if (shadowState.enabled) {
      for (let i = 0; i < shadowState.mistBands.length; i++) {
        const mist = shadowState.mistBands[i];
        mist.x += mist.speed * dt;
        if (mist.speed > 0 && mist.x - mist.width * 0.5 > WORLD_WIDTH + 60) {
          mist.x = -mist.width * 0.5 - 60;
        } else if (mist.speed < 0 && mist.x + mist.width * 0.5 < -60) {
          mist.x = WORLD_WIDTH + mist.width * 0.5 + 60;
        }
      }
    }

    if (stormState.enabled) {
      stormState.spotlight.angle = 0.08 + Math.sin(runtime.ambientTime * 0.42) * 0.56;

      for (let i = 0; i < stormState.stormClouds.length; i++) {
        const sc = stormState.stormClouds[i];
        sc.x += sc.speed * dt;
        if (sc.x - sc.width * 0.6 > WORLD_WIDTH + 90) {
          sc.x = -sc.width * 0.6 - 90;
        }
      }

      for (let i = 0; i < stormState.fogBands.length; i++) {
        const band = stormState.fogBands[i];
        band.x += band.speed * dt;
        if (band.speed > 0 && band.x - band.width * 0.5 > WORLD_WIDTH + 60) {
          band.x = -band.width * 0.5 - 60;
        } else if (band.speed < 0 && band.x + band.width * 0.5 < -60) {
          band.x = WORLD_WIDTH + band.width * 0.5 + 60;
        }
      }

      for (let i = 0; i < stormState.rain.length; i++) {
        const drop = stormState.rain[i];
        drop.x += drop.speedX * dt;
        drop.y += drop.speedY * dt;
        if (drop.y > 625) {
          drop.y = -25 - Math.random() * 40;
          drop.x = Math.random() * (WORLD_WIDTH + 220) - 60;
        }
        if (drop.x < -60) {
          drop.x += WORLD_WIDTH + 140;
        }
      }

      if (stormState.lightning.flash > 0) {
        stormState.lightning.flash = Math.max(0, stormState.lightning.flash - dt * 2.8);
      }
      if (gameStatus.mode === 'playing') {
        stormState.lightning.timer -= dt;
        if (stormState.lightning.timer <= 0) {
          stormState.lightning.flash = 0.85;
          stormState.lightning.boltX = 360 + Math.random() * 680;
          stormState.lightning.seed = Math.random() * 100;
          stormState.lightning.timer = 7.5 + Math.random() * 5.0;
          audioEngine.playDistantThunder();
        }
      }
    }

    for (let i = 0; i < runtime.ambientMotes.length; i++) {
      const m = runtime.ambientMotes[i];
      m.y += m.speedY * dt;
      if (m.y < 70) {
        m.y = 585;
      }
    }

    for (let i = runtime.particles.length - 1; i >= 0; i--) {
      const p = runtime.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        runtime.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
      }
    }

    for (let i = runtime.waves.length - 1; i >= 0; i--) {
      const w = runtime.waves[i];
      w.life += dt;
      if (w.life >= w.maxLife) {
        runtime.waves.splice(i, 1);
      } else {
        const t = w.life / w.maxLife;
        w.radius = 16 + (w.maxRadius - 16) * t;
      }
    }

    for (let i = runtime.toasts.length - 1; i >= 0; i--) {
      const toast = runtime.toasts[i];
      toast.life += dt;
      toast.y -= 18 * dt;
      if (toast.life >= toast.maxLife) {
        runtime.toasts.splice(i, 1);
      }
    }
  }

  // =========================================================================
  // 8. GEOMETRY HELPERS
  // =========================================================================

  function rectIntersectsRect(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.width &&
      py >= rect.y &&
      py <= rect.y + rect.height
    );
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function hexToRgba(hex, alpha) {
    if (!hex || hex.charAt(0) !== '#' || hex.length !== 7) {
      return 'rgba(244, 195, 92, ' + alpha.toFixed(2) + ')';
    }
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha.toFixed(2) + ')';
  }

  function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width * 0.5, height * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // =========================================================================
  // 9. CANVAS RENDERING
  // =========================================================================

  function renderFrame() {
    const ctx = runtime.ctx;
    if (!ctx) return;

    const canvasW = runtime.canvas.width;
    const canvasH = runtime.canvas.height;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.skyTop;
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.translate(runtime.offsetX, runtime.offsetY);
    ctx.scale(runtime.viewportScale, runtime.viewportScale);

    ctx.beginPath();
    ctx.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.clip();

    renderBackdrop(ctx);
    if (cavernState.enabled) {
      renderCavernScenery(ctx);
    } else if (sanctuaryState.enabled) {
      renderSanctuaryScenery(ctx);
    } else if (shadowState.enabled) {
      renderShadowScenery(ctx);
    } else if (!celestialState.enabled) {
      renderFresnelTower(ctx);
      renderCoastalRocks(ctx);
    }
    if (harborState.enabled) {
      renderHarborScenery(ctx);
    }
    renderAmbientMotes(ctx);
    renderResonanceBeams(ctx);
    if (stormState.enabled) {
      renderRotatingSpotlight(ctx);
      renderMovingFog(ctx);
    } else if (harborState.enabled) {
      renderMovingFog(ctx);
    } else if (shadowState.enabled) {
      renderShadowMist(ctx);
    }
    renderPlatforms(ctx);
    renderMovingPlatforms(ctx);
    if (harborState.enabled) {
      renderHarborMechanisms(ctx);
    }
    if (cavernState.enabled) {
      renderCavernMechanisms(ctx);
    }
    if (sanctuaryState.enabled) {
      renderSanctuaryMechanisms(ctx);
    }
    if (shadowState.enabled) {
      renderShadowMechanisms(ctx);
    }
    renderGate(ctx);
    if (shadowState.enabled) {
      renderShadowPuzzle(ctx);
    }
    if (refractionState.enabled) {
      renderRefractionPuzzle(ctx);
    }
    if (celestialState.enabled && celestialState.crystal) {
      celestialState.crystal.render(ctx);
    }
    renderCollectibles(ctx);
    renderBells(ctx);
    renderPlayer(ctx);
    if (stormState.enabled) {
      renderRain(ctx);
    }
    renderEffects(ctx);
    renderPromptBadge(ctx);
    renderGuidanceBanner(ctx);
    renderAtmosphericVignette(ctx);

    ctx.restore();
  }

  function getCachedGradient(ctx, key, factory) {
    if (runtime.gradientCache.ctx !== ctx) {
      runtime.gradientCache = { ctx: ctx };
    }
    if (!runtime.gradientCache[key]) {
      runtime.gradientCache[key] = factory(ctx);
    }
    return runtime.gradientCache[key];
  }

  function measureTextCached(ctx, font, text) {
    ctx.font = font;
    const key = font + '|' + text;
    if (runtime.textWidthCache[key] === undefined) {
      if (Object.keys(runtime.textWidthCache).length > 64) {
        runtime.textWidthCache = {};
      }
      runtime.textWidthCache[key] = ctx.measureText(text).width;
    }
    return runtime.textWidthCache[key];
  }

  // Isolated Celestial Temple background renderer prepared for future Level 7.
  function renderCelestialTempleBackground(ctx, timeOverride) {
    if (!ctx) return;
    const t = typeof timeOverride === 'number' ? timeOverride : runtime.ambientTime;

    ctx.save();

    // 1. Deep midnight-blue and royal-blue celestial sky
    ctx.fillStyle = getCachedGradient(ctx, 'skyCelestialTemple', function (c) {
      const grad = c.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
      grad.addColorStop(0, '#040a24');
      grad.addColorStop(0.36, '#0b1c48');
      grad.addColorStop(0.72, '#153675');
      grad.addColorStop(1, '#1d498c');
      return grad;
    });
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Soft white & golden upper celestial aurora veil
    ctx.fillStyle = getCachedGradient(ctx, 'celestialAurora', function (c) {
      const veil = c.createLinearGradient(0, 70, 0, 410);
      veil.addColorStop(0, 'rgba(255, 250, 232, 0.03)');
      veil.addColorStop(0.55, 'rgba(244, 195, 92, 0.10)');
      veil.addColorStop(1, 'rgba(21, 54, 117, 0)');
      return veil;
    });
    ctx.beginPath();
    ctx.moveTo(0, 235);
    for (let x = 0; x <= WORLD_WIDTH; x += 64) {
      const y = 185 + Math.sin(x * 0.0048 + t * 0.38) * 28 + Math.cos(x * 0.0085 - t * 0.25) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(WORLD_WIDTH, 410);
    ctx.lineTo(0, 410);
    ctx.closePath();
    ctx.fill();

    // 2. Glowing stars
    const stars = runtime.stars && runtime.stars.length > 0 ? runtime.stars : createStars(56);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = 0.48 + 0.52 * Math.sin(t * 1.45 + s.phase);
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(255, 232, 165, ' + (twinkle * 0.85).toFixed(2) + ')'
        : 'rgba(248, 252, 255, ' + (twinkle * 0.88).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (i % 5 === 0 ? 1.35 : 1.0), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant celestial moon with soft white & golden light halo
    const moonX = 965;
    const moonY = 122;
    ctx.fillStyle = getCachedGradient(ctx, 'celestialMoonHalo', function (c) {
      const halo = c.createRadialGradient(moonX, moonY, 16, moonX, moonY, 165);
      halo.addColorStop(0, 'rgba(255, 252, 240, 0.36)');
      halo.addColorStop(0.38, 'rgba(244, 195, 92, 0.14)');
      halo.addColorStop(1, 'rgba(21, 54, 117, 0)');
      return halo;
    });
    ctx.beginPath();
    ctx.arc(moonX, moonY, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 251, 238, 0.96)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(14, 32, 78, 0.16)';
    ctx.beginPath();
    ctx.arc(moonX - 7, moonY - 5, 22, 0, Math.PI * 2);
    ctx.fill();

    // 4. Subtle drifting clouds
    const clouds = runtime.clouds && runtime.clouds.length > 0 ? runtime.clouds : createClouds(7);
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      const cx = (c.x + t * c.speed * 0.45) % (WORLD_WIDTH + c.width + 140) - c.width * 0.5;
      ctx.save();
      ctx.translate(cx, c.y + 34);
      const cloudGrad = ctx.createLinearGradient(0, -c.height, 0, c.height * 0.65);
      cloudGrad.addColorStop(0, 'rgba(235, 244, 255, ' + (c.alpha * 0.55).toFixed(2) + ')');
      cloudGrad.addColorStop(0.6, 'rgba(54, 96, 168, ' + (c.alpha * 0.65).toFixed(2) + ')');
      cloudGrad.addColorStop(1, 'rgba(16, 40, 92, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.width * 0.5, c.height * 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(-c.width * 0.27, 5, c.width * 0.32, c.height * 0.4, 0, 0, Math.PI * 2);
      ctx.ellipse(c.width * 0.27, 6, c.width * 0.3, c.height * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Distant floating celestial temples & golden temple towers
    const temples = [
      { x: 225, y: 318, scale: 0.78, phase: 0.2 },
      { x: 635, y: 268, scale: 1.04, phase: 1.4 },
      { x: 1055, y: 332, scale: 0.84, phase: 2.6 }
    ];
    for (let i = 0; i < temples.length; i++) {
      const tp = temples[i];
      const bob = Math.sin(t * 0.65 + tp.phase) * 5;
      const sc = tp.scale;
      ctx.save();
      ctx.translate(tp.x, tp.y + bob);
      ctx.scale(sc, sc);

      // Soft white & golden temple aura
      const tGlow = ctx.createRadialGradient(0, -34, 8, 0, -34, 118);
      tGlow.addColorStop(0, 'rgba(255, 248, 224, 0.30)');
      tGlow.addColorStop(0.45, 'rgba(244, 195, 92, 0.14)');
      tGlow.addColorStop(1, 'rgba(21, 54, 117, 0)');
      ctx.fillStyle = tGlow;
      ctx.beginPath();
      ctx.arc(0, -34, 118, 0, Math.PI * 2);
      ctx.fill();

      // Floating island base beneath celestial temple
      ctx.fillStyle = '#11295c';
      ctx.beginPath();
      ctx.moveTo(-78, 24);
      ctx.lineTo(78, 24);
      ctx.lineTo(42, 62);
      ctx.lineTo(0, 74);
      ctx.lineTo(-44, 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(244, 195, 92, 0.42)';
      ctx.fillRect(-76, 22, 152, 3);

      // Golden temple wings & colonnade arches
      ctx.fillStyle = '#183775';
      ctx.fillRect(-58, -12, 116, 34);
      ctx.strokeStyle = 'rgba(244, 195, 92, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-58, -12, 116, 34);

      for (let col = -42; col <= 42; col += 21) {
        ctx.fillStyle = 'rgba(255, 244, 210, 0.35)';
        ctx.fillRect(col - 3, -4, 6, 26);
      }

      // Central golden temple tower & dome
      const towerGrad = ctx.createLinearGradient(-22, -78, 22, 22);
      towerGrad.addColorStop(0, '#f9dc8a');
      towerGrad.addColorStop(0.5, '#c7973c');
      towerGrad.addColorStop(1, '#584836');
      ctx.fillStyle = towerGrad;
      ctx.fillRect(-20, -68, 40, 90);
      ctx.strokeStyle = 'rgba(255, 248, 226, 0.72)';
      ctx.strokeRect(-20, -68, 40, 90);

      // Golden dome & celestial spire
      ctx.fillStyle = '#f4c35c';
      ctx.beginPath();
      ctx.arc(0, -68, 21, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 248, 224, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -89);
      ctx.lineTo(0, -110);
      ctx.stroke();

      // Tower light beacon orb
      ctx.fillStyle = 'rgba(255, 250, 232, 0.92)';
      ctx.beginPath();
      ctx.arc(0, -112, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Glowing temple sanctuary doorway
      ctx.fillStyle = 'rgba(255, 248, 220, 0.85)';
      drawRoundedRect(ctx, -8, -4, 16, 26, 8);
      ctx.fill();

      ctx.restore();
    }

    // 6. Soft mist sea along lower horizon
    ctx.fillStyle = getCachedGradient(ctx, 'celestialMist', function (c) {
      const m = c.createLinearGradient(0, 500, 0, WORLD_HEIGHT);
      m.addColorStop(0, 'rgba(30, 72, 138, 0)');
      m.addColorStop(0.55, 'rgba(195, 218, 248, 0.14)');
      m.addColorStop(1, 'rgba(12, 28, 72, 0.55)');
      return m;
    });
    ctx.fillRect(0, 500, WORLD_WIDTH, WORLD_HEIGHT - 500);

    // 7. Gentle floating white & golden light particles
    const motes = runtime.ambientMotes && runtime.ambientMotes.length > 0 ? runtime.ambientMotes : createAmbientMotes(26);
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mx = m.x + Math.sin(t * 0.75 + m.phase) * (m.swayAmp * 1.15);
      const my = ((m.y - t * 14) % 580 + 580) % 580 + 60;
      const pulse = 0.35 + 0.42 * Math.sin(t * 1.4 + m.phase);
      ctx.fillStyle = m.warm
        ? 'rgba(255, 226, 148, ' + pulse.toFixed(2) + ')'
        : 'rgba(250, 253, 255, ' + pulse.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, m.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Isolated Celestial Crystal interaction prototype for future Level 7.
  // It is intentionally not connected to active campaign gameplay yet.
  function createCelestialCrystal(x, y) {
    return {
      x: typeof x === 'number' ? x : 640,
      y: typeof y === 'number' ? y : 360,
      radius: 24,
      activated: false,
      pulse: 0,
      activate: function () {
        if (this.activated) return false;
        this.activated = true;
        return true;
      },
      render: function (ctx, timeOverride) {
        if (!ctx) return;
        const t = typeof timeOverride === 'number' ? timeOverride : runtime.ambientTime;
        const glow = 0.5 + 0.5 * Math.sin(t * 2.4);
        const color = this.activated ? '255, 220, 135' : '115, 205, 255';
        ctx.save();
        ctx.translate(this.x, this.y + Math.sin(t * 1.6) * 4);
        if (this.activated || this.pulse > 0) {
          const haloRadius = this.radius + 14 + (1 - this.pulse) * 18;
          ctx.strokeStyle = 'rgba(255, 226, 148, ' + (0.28 + this.pulse * 0.55).toFixed(2) + ')';
          ctx.lineWidth = 2 + this.pulse * 2;
          ctx.beginPath();
          ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.shadowColor = 'rgba(' + color + ', 0.8)';
        ctx.shadowBlur = 14 + glow * 10;
        ctx.fillStyle = this.activated ? '#ffe8a5' : '#8bdcff';
        ctx.strokeStyle = this.activated ? '#fff0bd' : '#d4f5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(this.radius * 0.68, -this.radius * 0.18);
        ctx.lineTo(this.radius * 0.48, this.radius * 0.72);
        ctx.lineTo(0, this.radius);
        ctx.lineTo(-this.radius * 0.48, this.radius * 0.72);
        ctx.lineTo(-this.radius * 0.68, -this.radius * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.beginPath();
        ctx.moveTo(0, -this.radius * 0.72);
        ctx.lineTo(this.radius * 0.22, 0);
        ctx.lineTo(0, this.radius * 0.58);
        ctx.lineTo(-this.radius * 0.12, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };
  }
  function renderBackdrop(ctx) {
    if (celestialState.enabled) {
      renderCelestialTempleBackground(ctx);
      return;
    }

    if (shadowState.enabled) {
      ctx.fillStyle = getCachedGradient(ctx, 'skyShadow', function (c) {
        const grad = c.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
        grad.addColorStop(0, '#070312');
        grad.addColorStop(0.36, '#14092a');
        grad.addColorStop(0.72, '#1a1140');
        grad.addColorStop(1, '#09091e');
        return grad;
      });
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      for (let i = 0; i < runtime.stars.length; i++) {
        const s = runtime.stars[i];
        const twinkle = 0.4 + 0.6 * Math.sin(runtime.ambientTime * 1.9 + s.phase);
        ctx.fillStyle = i % 3 === 0
          ? 'rgba(183, 152, 248, ' + (twinkle * 0.72).toFixed(2) + ')'
          : (i % 2 === 0 ? 'rgba(99, 216, 203, ' + (twinkle * 0.65).toFixed(2) + ')' : 'rgba(233, 241, 250, ' + (twinkle * 0.75).toFixed(2) + ')');
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (sanctuaryState.enabled) {
      ctx.fillStyle = getCachedGradient(ctx, 'skySanctuary', function (c) {
        const grad = c.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
        grad.addColorStop(0, '#030716');
        grad.addColorStop(0.42, '#0a1838');
        grad.addColorStop(0.78, '#132c52');
        grad.addColorStop(1, '#081428');
        return grad;
      });
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      for (let i = 0; i < runtime.stars.length; i++) {
        const s = runtime.stars[i];
        const twinkle = 0.45 + 0.55 * Math.sin(runtime.ambientTime * 1.8 + s.phase);
        ctx.fillStyle = i % 3 === 0
          ? 'rgba(255, 232, 165, ' + (twinkle * 0.72).toFixed(2) + ')'
          : 'rgba(182, 238, 245, ' + (twinkle * 0.78).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (cavernState.enabled) {
      ctx.fillStyle = getCachedGradient(ctx, 'skyCavern', function (c) {
        const grad = c.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
        grad.addColorStop(0, '#04060f');
        grad.addColorStop(0.38, '#091124');
        grad.addColorStop(0.76, '#0d1d33');
        grad.addColorStop(1, '#061221');
        return grad;
      });
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      return;
    }

    const isStorm = stormState.enabled;
    const isHarbor = harborState.enabled;
    const skyKey = isStorm ? 'skyStorm' : (isHarbor ? 'skyHarbor' : 'skyCalm');

    // Evening coastal sky gradient (cached per calm/harbor/storm theme)
    ctx.fillStyle = getCachedGradient(ctx, skyKey, function (c) {
      const grad = c.createLinearGradient(0, 0, 0, 525);
      grad.addColorStop(0, isStorm ? '#030812' : (isHarbor ? '#05101f' : PALETTE.skyTop));
      grad.addColorStop(0.5, isStorm ? '#081526' : (isHarbor ? '#0d2238' : PALETTE.skyMid));
      grad.addColorStop(0.84, isStorm ? '#0f253c' : (isHarbor ? '#183750' : PALETTE.skyBottom));
      grad.addColorStop(1, isStorm ? '#17344d' : (isHarbor ? '#27465c' : PALETTE.skyHorizon));
      return grad;
    });
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    if (isStorm && stormState.lightning.flash > 0.02) {
      renderDistantLightning(ctx);
    }

    // Subtle stars (veiled by storm clouds in Level 2)
    const starVis = isStorm ? 0.25 : (isHarbor ? 0.55 : 0.8);
    for (let i = 0; i < runtime.stars.length; i++) {
      const s = runtime.stars[i];
      const horizonFade = Math.max(0.15, 1 - s.y / 320);
      const twinkle = 0.38 + 0.62 * Math.sin(runtime.ambientTime * 1.5 + s.phase);
      ctx.fillStyle = 'rgba(233, 241, 250, ' + (twinkle * horizonFade * starVis).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moon & cached atmospheric halo
    const moonX = isHarbor ? 915 : 1045;
    const moonY = isHarbor ? 104 : 112;
    const moonAlpha = isStorm ? 0.36 : (isHarbor ? 0.78 : 0.92);
    ctx.fillStyle = getCachedGradient(ctx, isStorm ? 'moonStorm' : (isHarbor ? 'moonHarbor' : 'moonCalm'), function (c) {
      const halo = c.createRadialGradient(moonX, moonY, 16, moonX, moonY, 150);
      halo.addColorStop(0, 'rgba(233, 241, 250, ' + (isStorm ? '0.11' : '0.22') + ')');
      halo.addColorStop(0.45, 'rgba(130, 178, 204, ' + (isStorm ? '0.04' : '0.08') + ')');
      halo.addColorStop(1, 'rgba(19, 53, 79, 0)');
      return halo;
    });
    ctx.beginPath();
    ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(236, 244, 252, ' + moonAlpha + ')';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 23, 0, Math.PI * 2);
    ctx.fill();

    // Subtle moonlit crescent shadow
    ctx.fillStyle = 'rgba(13, 34, 58, 0.24)';
    ctx.beginPath();
    ctx.arc(moonX - 7, moonY - 4, 20, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds (or heavy storm banks in Level 2)
    if (isStorm) {
      renderStormClouds(ctx);
    } else {
      renderClouds(ctx);
    }

    // Distant coastal mountains & island silhouettes
    renderDistantCoast(ctx);

    // Dark animated ocean with moonlight shimmer
    renderOcean(ctx, moonX);
  }

  function renderDistantLightning(ctx) {
    const flash = stormState.lightning.flash;
    const bx = stormState.lightning.boltX;

    ctx.fillStyle = 'rgba(166, 212, 255, ' + (flash * 0.16).toFixed(2) + ')';
    ctx.fillRect(0, 0, WORLD_WIDTH, 520);

    // Forked distant silhouette bolt above the horizon
    ctx.save();
    ctx.strokeStyle = 'rgba(225, 244, 255, ' + Math.min(0.85, flash * 0.95).toFixed(2) + ')';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(bx, 38);
    ctx.lineTo(bx - 16, 98);
    ctx.lineTo(bx + 8, 146);
    ctx.lineTo(bx - 22, 218);
    ctx.lineTo(bx + 6, 272);
    ctx.moveTo(bx + 8, 146);
    ctx.lineTo(bx + 34, 198);
    ctx.stroke();
    ctx.restore();
  }

  function renderStormClouds(ctx) {
    const flash = stormState.lightning.flash;
    for (let i = 0; i < stormState.stormClouds.length; i++) {
      const c = stormState.stormClouds[i];
      ctx.save();
      ctx.translate(c.x, c.y);

      const grad = ctx.createLinearGradient(0, -c.height, 0, c.height * 0.7);
      const topR = Math.round(32 + flash * 48);
      const topG = Math.round(52 + flash * 64);
      const topB = Math.round(78 + flash * 82);
      grad.addColorStop(0, 'rgba(' + topR + ', ' + topG + ', ' + topB + ', ' + c.alpha.toFixed(2) + ')');
      grad.addColorStop(0.55, 'rgba(14, 28, 46, ' + Math.min(0.82, c.alpha + 0.14).toFixed(2) + ')');
      grad.addColorStop(1, 'rgba(6, 15, 28, ' + (c.alpha * 0.7).toFixed(2) + ')');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.ellipse(0, 0, c.width * 0.5, c.height * 0.56, 0, 0, Math.PI * 2);
      ctx.ellipse(-c.width * 0.28, 6, c.width * 0.34, c.height * 0.45, 0, 0, Math.PI * 2);
      ctx.ellipse(c.width * 0.27, 5, c.width * 0.32, c.height * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderRotatingSpotlight(ctx) {
    const lens = currentLevel.lens;
    const spot = stormState.spotlight;
    const range = spot.range || 1180;
    const halfSpread = spot.halfSpread || 0.19;

    ctx.save();
    ctx.translate(lens.x, lens.y);
    ctx.rotate(spot.angle);

    // 1. Soft atmospheric outer glow cone
    const outerHalfH = Math.tan(halfSpread * 1.48) * range;
    const outerGrad = ctx.createLinearGradient(0, 0, range, 0);
    outerGrad.addColorStop(0, 'rgba(135, 224, 248, 0.16)');
    outerGrad.addColorStop(0.45, 'rgba(244, 195, 92, 0.08)');
    outerGrad.addColorStop(1, 'rgba(244, 195, 92, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(range, -outerHalfH);
    ctx.lineTo(range, outerHalfH);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();

    // 2. Warm mid beam
    const midHalfH = Math.tan(halfSpread) * range;
    const midGrad = ctx.createLinearGradient(0, 0, range * 0.92, 0);
    midGrad.addColorStop(0, 'rgba(255, 232, 165, 0.24)');
    midGrad.addColorStop(0.5, 'rgba(244, 195, 92, 0.1)');
    midGrad.addColorStop(1, 'rgba(244, 195, 92, 0)');
    ctx.fillStyle = midGrad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(range * 0.92, -midHalfH);
    ctx.lineTo(range * 0.92, midHalfH);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();

    // 3. Bright central core
    const coreHalfH = Math.tan(halfSpread * 0.36) * range * 0.85;
    const coreGrad = ctx.createLinearGradient(0, 0, range * 0.85, 0);
    coreGrad.addColorStop(0, 'rgba(255, 245, 210, 0.34)');
    coreGrad.addColorStop(0.45, 'rgba(255, 224, 145, 0.12)');
    coreGrad.addColorStop(1, 'rgba(255, 224, 145, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(range * 0.85, -coreHalfH);
    ctx.lineTo(range * 0.85, coreHalfH);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function renderMovingFog(ctx) {
    const lens = currentLevel.lens;
    const spotAngle = stormState.spotlight.angle;
    const halfSpread = (stormState.spotlight.halfSpread || 0.19) * 1.25;

    for (let i = 0; i < stormState.fogBands.length; i++) {
      const band = stormState.fogBands[i];
      const sway = Math.sin(runtime.ambientTime * 0.35 + i * 1.3) * 10 * (band.parallax || 0.7);
      const cx = band.x + sway;
      const cy = band.y;

      // Measure illumination where rotating spotlight intersects this fog band
      let spotHit = 0;
      const sampleXs = [cx - band.width * 0.25, cx, cx + band.width * 0.25];
      for (let s = 0; s < sampleXs.length; s++) {
        const dx = sampleXs[s] - lens.x;
        const dy = cy - lens.y;
        if (dx > 0) {
          const rayAngle = Math.atan2(dy, dx);
          const angDiff = Math.abs(rayAngle - spotAngle);
          if (angDiff < halfSpread) {
            spotHit = Math.max(spotHit, 1 - angDiff / halfSpread);
          }
        }
      }

      const alpha = Math.min(0.32, band.baseAlpha + spotHit * 0.19);
      const r = Math.round(138 + spotHit * 110);
      const g = Math.round(176 + spotHit * 58);
      const b = Math.round(204 - spotHit * 28);

      ctx.save();
      const fogGrad = ctx.createRadialGradient(cx, cy, band.height * 0.15, cx, cy, band.width * 0.55);
      fogGrad.addColorStop(0, 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha.toFixed(2) + ')');
      fogGrad.addColorStop(0.55, 'rgba(130, 172, 198, ' + (alpha * 0.65).toFixed(2) + ')');
      fogGrad.addColorStop(1, 'rgba(110, 152, 182, 0)');
      ctx.fillStyle = fogGrad;

      ctx.beginPath();
      ctx.ellipse(cx, cy, band.width * 0.52, band.height * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderRain(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < stormState.rain.length; i++) {
      const drop = stormState.rain[i];
      ctx.strokeStyle = 'rgba(176, 212, 236, ' + drop.alpha.toFixed(2) + ')';
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3.2, drop.y + drop.length);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderClouds(ctx) {
    for (let i = 0; i < runtime.clouds.length; i++) {
      const c = runtime.clouds[i];
      ctx.save();
      ctx.translate(c.x, c.y);

      const cloudGrad = ctx.createLinearGradient(0, -c.height, 0, c.height * 0.6);
      cloudGrad.addColorStop(0, 'rgba(159, 190, 214, ' + (c.alpha * 0.95).toFixed(2) + ')');
      cloudGrad.addColorStop(0.55, 'rgba(28, 63, 92, ' + (c.alpha * 1.15).toFixed(2) + ')');
      cloudGrad.addColorStop(1, 'rgba(10, 26, 46, ' + (c.alpha * 0.6).toFixed(2) + ')');
      ctx.fillStyle = cloudGrad;

      ctx.beginPath();
      ctx.ellipse(0, 0, c.width * 0.48, c.height * 0.52, 0, 0, Math.PI * 2);
      ctx.ellipse(-c.width * 0.26, 4, c.width * 0.3, c.height * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(c.width * 0.27, 5, c.width * 0.28, c.height * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderDistantCoast(ctx) {
    const seaY = 516;

    // Far archipelago ridge
    ctx.fillStyle = PALETTE.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, seaY);
    ctx.lineTo(0, 448);
    ctx.lineTo(135, 422);
    ctx.lineTo(255, 452);
    ctx.lineTo(395, 412);
    ctx.lineTo(525, 468);
    ctx.lineTo(745, 475);
    ctx.lineTo(890, 426);
    ctx.lineTo(1015, 456);
    ctx.lineTo(1165, 410);
    ctx.lineTo(1280, 442);
    ctx.lineTo(1280, seaY);
    ctx.closePath();
    ctx.fill();

    // Closer misty islands
    ctx.fillStyle = PALETTE.mountainNear;
    ctx.beginPath();
    ctx.moveTo(0, seaY);
    ctx.lineTo(0, 474);
    ctx.lineTo(110, 454);
    ctx.lineTo(240, 488);
    ctx.lineTo(355, 516);
    ctx.lineTo(845, 516);
    ctx.lineTo(955, 476);
    ctx.lineTo(1110, 444);
    ctx.lineTo(1280, 482);
    ctx.lineTo(1280, seaY);
    ctx.closePath();
    ctx.fill();

    // Soft sea-mist band along the distant horizon
    const mistGrad = ctx.createLinearGradient(0, seaY - 38, 0, seaY + 18);
    mistGrad.addColorStop(0, 'rgba(26, 73, 99, 0)');
    mistGrad.addColorStop(0.65, 'rgba(42, 98, 122, 0.22)');
    mistGrad.addColorStop(1, 'rgba(6, 24, 41, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, seaY - 38, WORLD_WIDTH, 56);
  }

  function renderOcean(ctx, moonX) {
    const seaY = 516;
    ctx.fillStyle = getCachedGradient(ctx, 'seaBase', function (c) {
      const seaGrad = c.createLinearGradient(0, seaY, 0, WORLD_HEIGHT);
      seaGrad.addColorStop(0, PALETTE.seaTop);
      seaGrad.addColorStop(0.45, PALETTE.seaMid);
      seaGrad.addColorStop(1, PALETTE.seaBottom);
      return seaGrad;
    });
    ctx.fillRect(0, seaY, WORLD_WIDTH, WORLD_HEIGHT - seaY);

    // Moonlight reflection shimmer column on dark water
    for (let row = 0; row < 10; row++) {
      const y = seaY + 8 + row * 12;
      const spread = 18 + row * 5.5;
      const sway = Math.sin(runtime.ambientTime * 1.9 + row * 0.85) * 8;
      const alpha = (0.28 - row * 0.022).toFixed(2);
      ctx.strokeStyle = 'rgba(233, 241, 250, ' + alpha + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(moonX - spread + sway, y);
      ctx.lineTo(moonX + spread + sway, y);
      ctx.stroke();
    }

    // Smooth layered animated ocean swells
    const waveConfigs = [
      { baseY: 528, amp: 2.2, freq: 0.022, speed: 1.1, fill: 'rgba(13, 44, 68, 0.55)', crest: 'rgba(159, 198, 218, 0.16)' },
      { baseY: 552, amp: 3.1, freq: 0.017, speed: 1.5, fill: 'rgba(9, 32, 52, 0.65)', crest: 'rgba(159, 198, 218, 0.18)' },
      { baseY: 582, amp: 4.0, freq: 0.014, speed: 1.9, fill: 'rgba(6, 22, 38, 0.72)', crest: 'rgba(140, 186, 208, 0.2)' },
      { baseY: 618, amp: 4.8, freq: 0.011, speed: 2.3, fill: 'rgba(4, 14, 26, 0.8)', crest: 'rgba(130, 175, 198, 0.22)' }
    ];

    for (let r = 0; r < waveConfigs.length; r++) {
      const w = waveConfigs[r];
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 32) {
        const wy =
          w.baseY +
          Math.sin(x * w.freq + runtime.ambientTime * w.speed + r * 1.4) * w.amp +
          Math.cos(x * w.freq * 0.5 - runtime.ambientTime * (w.speed * 0.6)) * (w.amp * 0.45);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = w.crest;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
      ctx.lineTo(0, WORLD_HEIGHT);
      ctx.closePath();
      ctx.fillStyle = w.fill;
      ctx.fill();
    }

    // Subtle shoreline foam glints near the stone deck piers & coastal crags
    const foamAlpha = (0.14 + 0.06 * Math.sin(runtime.ambientTime * 1.8)).toFixed(2);
    ctx.strokeStyle = 'rgba(210, 238, 245, ' + foamAlpha + ')';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(72, 594);
    ctx.quadraticCurveTo(105, 588 + Math.sin(runtime.ambientTime * 2) * 2, 138, 595);
    ctx.moveTo(1145, 595);
    ctx.quadraticCurveTo(1178, 588 + Math.cos(runtime.ambientTime * 2) * 2, 1212, 594);
    ctx.stroke();

    // Soft golden-cyan water reflection beneath the unlocked Lantern Gate
    if (gateStatus.isOpen) {
      const gx = gateStatus.x + gateStatus.width * 0.5;
      for (let gRow = 0; gRow < 4; gRow++) {
        const ry = 598 + gRow * 14;
        const rw = (22 - gRow * 3) * gateStatus.openProgress;
        const rxShift = Math.sin(runtime.ambientTime * 2.4 + gRow) * 4;
        ctx.strokeStyle = gRow % 2 === 0
          ? 'rgba(255, 232, 165, ' + (0.28 * gateStatus.openProgress).toFixed(2) + ')'
          : 'rgba(99, 216, 203, ' + (0.24 * gateStatus.openProgress).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - rw + rxShift, ry);
        ctx.lineTo(gx + rw + rxShift, ry);
        ctx.stroke();
      }
    }
  }

  function renderCoastalRocks(ctx) {
    // Left rocky headland flanking the stone deck (kept strictly clear of playable deck)
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 500);
    ctx.lineTo(36, 488);
    ctx.lineTo(74, 528);
    ctx.lineTo(116, 560);
    ctx.lineTo(132, 608);
    ctx.lineTo(148, 720);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.rockMid;
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 542);
    ctx.lineTo(44, 522);
    ctx.lineTo(94, 574);
    ctx.lineTo(118, 720);
    ctx.closePath();
    ctx.fill();

    // Right rocky headland & sea stack
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.moveTo(1140, 720);
    ctx.lineTo(1158, 598);
    ctx.lineTo(1188, 554);
    ctx.lineTo(1224, 510);
    ctx.lineTo(1258, 484);
    ctx.lineTo(1280, 496);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.rockMid;
    ctx.beginPath();
    ctx.moveTo(1168, 720);
    ctx.lineTo(1188, 586);
    ctx.lineTo(1235, 536);
    ctx.lineTo(1280, 552);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();

    // Moonlit rim highlights on rocky outcrops
    ctx.strokeStyle = 'rgba(130, 175, 202, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(36, 488);
    ctx.lineTo(74, 528);
    ctx.lineTo(116, 560);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1188, 554);
    ctx.lineTo(1224, 510);
    ctx.lineTo(1258, 484);
    ctx.stroke();

    // Foreground low tide boulders at bottom corners
    ctx.fillStyle = '#060d17';
    ctx.beginPath();
    ctx.moveTo(45, 720);
    ctx.lineTo(68, 672);
    ctx.lineTo(128, 666);
    ctx.lineTo(175, 694);
    ctx.lineTo(205, 720);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1075, 720);
    ctx.lineTo(1110, 686);
    ctx.lineTo(1176, 664);
    ctx.lineTo(1236, 680);
    ctx.lineTo(1265, 720);
    ctx.closePath();
    ctx.fill();
  }

  function renderAmbientMotes(ctx) {
    for (let i = 0; i < runtime.ambientMotes.length; i++) {
      const m = runtime.ambientMotes[i];
      const x = m.x + Math.sin(runtime.ambientTime * 0.9 + m.phase) * m.swayAmp;
      const pulse = 0.28 + 0.36 * Math.sin(runtime.ambientTime * 1.6 + m.phase);
      ctx.fillStyle = m.warm
        ? 'rgba(244, 195, 92, ' + pulse.toFixed(2) + ')'
        : 'rgba(182, 218, 232, ' + (pulse * 0.8).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderFresnelTower(ctx) {
    const lens = currentLevel.lens;
    const solvedRatio = chordState.enabled
      ? (chordState.requiredNotes.length > 0 ? chordState.registeredNotes.length / chordState.requiredNotes.length : 0)
      : (puzzleProgress.totalSteps > 0 ? puzzleProgress.currentStep / puzzleProgress.totalSteps : 0);

    const topY = lens.y + 30;
    const baseY = 595;
    const topHalfW = 40;
    const baseHalfW = 76;

    // Rocky foundation beneath the ancient lighthouse
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.moveTo(lens.x - 108, 610);
    ctx.lineTo(lens.x - 86, 566);
    ctx.lineTo(lens.x - 58, 558);
    ctx.lineTo(lens.x + 58, 558);
    ctx.lineTo(lens.x + 86, 566);
    ctx.lineTo(lens.x + 112, 610);
    ctx.closePath();
    ctx.fill();

    // Tapered ancient stone lighthouse shaft with cylindrical lighting gradient
    const towerGrad = ctx.createLinearGradient(lens.x - baseHalfW, 0, lens.x + baseHalfW, 0);
    towerGrad.addColorStop(0, '#091525');
    towerGrad.addColorStop(0.38, '#132842');
    towerGrad.addColorStop(0.76, '#1c3959');
    towerGrad.addColorStop(1, '#264b6f');

    ctx.fillStyle = towerGrad;
    ctx.beginPath();
    ctx.moveTo(lens.x - baseHalfW, baseY);
    ctx.lineTo(lens.x - topHalfW, topY);
    ctx.lineTo(lens.x + topHalfW, topY);
    ctx.lineTo(lens.x + baseHalfW, baseY);
    ctx.closePath();
    ctx.fill();

    // Stone courses & masonry lines
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(lens.x - baseHalfW, baseY);
    ctx.lineTo(lens.x - topHalfW, topY);
    ctx.lineTo(lens.x + topHalfW, topY);
    ctx.lineTo(lens.x + baseHalfW, baseY);
    ctx.closePath();
    ctx.clip();

    ctx.strokeStyle = 'rgba(130, 170, 204, 0.14)';
    ctx.lineWidth = 1;
    const courseStep = 28;
    for (let cy = topY + 24; cy < baseY; cy += courseStep) {
      ctx.beginPath();
      ctx.moveTo(lens.x - baseHalfW, cy);
      ctx.lineTo(lens.x + baseHalfW, cy);
      ctx.stroke();

      const offset = ((cy / courseStep) % 2) * 18;
      for (let cx = lens.x - 64 + offset; cx < lens.x + 64; cx += 36) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + courseStep);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Tower outer edge & moonlit right rim
    ctx.strokeStyle = 'rgba(159, 192, 218, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lens.x + topHalfW, topY);
    ctx.lineTo(lens.x + baseHalfW, baseY);
    ctx.stroke();

    // Stone base buttresses & arched lighthouse entrance doorway
    ctx.fillStyle = '#0e1f34';
    ctx.strokeStyle = 'rgba(159, 192, 218, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lens.x - 88, 590);
    ctx.lineTo(lens.x - 73, 520);
    ctx.lineTo(lens.x - 67, 520);
    ctx.lineTo(lens.x - 67, 590);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(lens.x + 88, 590);
    ctx.lineTo(lens.x + 73, 520);
    ctx.lineTo(lens.x + 67, 520);
    ctx.lineTo(lens.x + 67, 590);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arched oak-and-iron tower door at deck level
    ctx.fillStyle = '#0a1626';
    ctx.strokeStyle = 'rgba(137, 160, 184, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lens.x, 558, 16, Math.PI, 0);
    ctx.lineTo(lens.x + 16, 590);
    ctx.lineTo(lens.x - 16, 590);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flanking deck brazier sconces casting warm ambient light on the stone pier
    const sconces = [lens.x - 98, lens.x + 98];
    for (let sIdx = 0; sIdx < sconces.length; sIdx++) {
      const sx = sconces[sIdx];
      const sy = 562;
      const sconceFlicker = 0.8 + 0.2 * Math.sin(runtime.ambientTime * 3.8 + sIdx * 2.1);

      const sconceGlow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 36);
      sconceGlow.addColorStop(0, 'rgba(255, 224, 145, ' + (0.34 * sconceFlicker).toFixed(2) + ')');
      sconceGlow.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = sconceGlow;
      ctx.beginPath();
      ctx.arc(sx, sy, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334d68';
      ctx.fillRect(sx - 3, sy + 4, 6, 24);
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing arched windows along the ancient tower
    const windows = [
      { dx: -12, y: topY + 68, w: 12, h: 20 },
      { dx: 14, y: topY + 148, w: 13, h: 22 },
      { dx: -16, y: topY + 235, w: 14, h: 24 },
      { dx: 10, y: topY + 322, w: 14, h: 24 }
    ];
    for (let i = 0; i < windows.length; i++) {
      const win = windows[i];
      const wx = lens.x + win.dx;
      const wy = win.y;
      const flicker = 0.78 + 0.22 * Math.sin(runtime.ambientTime * 2.2 + i * 1.9);

      const winGlow = ctx.createRadialGradient(wx, wy + win.h * 0.4, 2, wx, wy + win.h * 0.4, 30);
      winGlow.addColorStop(0, 'rgba(255, 220, 140, ' + (0.45 * flicker).toFixed(2) + ')');
      winGlow.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(wx, wy + win.h * 0.4, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 224, 145, ' + (0.85 * flicker).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(wx, wy, win.w * 0.5, Math.PI, 0);
      ctx.lineTo(wx + win.w * 0.5, wy + win.h * 0.7);
      ctx.lineTo(wx - win.w * 0.5, wy + win.h * 0.7);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(13, 27, 44, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Iron balcony gallery & railing
    ctx.fillStyle = '#0f2034';
    ctx.fillRect(lens.x - 52, topY - 10, 104, 12);
    ctx.strokeStyle = 'rgba(159, 190, 214, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(lens.x - 52, topY - 10, 104, 12);

    for (let rx = lens.x - 48; rx <= lens.x + 48; rx += 12) {
      ctx.beginPath();
      ctx.moveTo(rx, topY - 10);
      ctx.lineTo(rx, topY - 22);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(lens.x - 50, topY - 22);
    ctx.lineTo(lens.x + 50, topY - 22);
    ctx.stroke();

    // Smoothly rotating soft lighthouse beacon in Level 1 (Level 2 uses dedicated rotating spotlight)
    if (!stormState.enabled) {
      const beaconAngle = Math.sin(runtime.ambientTime * 0.48) * 0.34;
      const isPrismSolved = chordState.enabled ? chordState.isSolved : puzzleProgress.isSolved;
      const beamStrength = isPrismSolved ? 0.4 : (0.12 + solvedRatio * 0.22);
      ctx.save();
      ctx.translate(lens.x, lens.y);
      ctx.rotate(beaconAngle);

      const beamGradRight = ctx.createLinearGradient(0, 0, 620, 0);
      beamGradRight.addColorStop(0, 'rgba(255, 232, 165, ' + beamStrength.toFixed(2) + ')');
      beamGradRight.addColorStop(0.55, 'rgba(244, 195, 92, ' + (beamStrength * 0.35).toFixed(2) + ')');
      beamGradRight.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = beamGradRight;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(640, -125);
      ctx.lineTo(640, 125);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();

      const beamGradLeft = ctx.createLinearGradient(0, 0, -620, 0);
      beamGradLeft.addColorStop(0, 'rgba(255, 232, 165, ' + (beamStrength * 0.85).toFixed(2) + ')');
      beamGradLeft.addColorStop(0.55, 'rgba(244, 195, 92, ' + (beamStrength * 0.3).toFixed(2) + ')');
      beamGradLeft.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = beamGradLeft;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-640, -125);
      ctx.lineTo(-640, 125);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Lantern glass housing & cupola dome
    ctx.fillStyle = 'rgba(13, 31, 51, 0.58)';
    ctx.strokeStyle = 'rgba(244, 195, 92, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.fillRect(lens.x - 34, lens.y - 28, 68, 52);
    ctx.strokeRect(lens.x - 34, lens.y - 28, 68, 52);

    // Copper/stone cupola roof & finial spire
    ctx.fillStyle = '#14304a';
    ctx.beginPath();
    ctx.arc(lens.x, lens.y - 28, 36, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 195, 92, 0.45)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y - 64);
    ctx.lineTo(lens.x, lens.y - 82);
    ctx.stroke();

    // Central Beacon-Prism Carillon core integrated into the lighthouse lantern
    renderBeaconPrism(ctx, lens, solvedRatio);
  }

  function renderBeaconPrism(ctx, lens, solvedRatio) {
    const hoverY = Math.sin(runtime.ambientTime * 1.55) * 2.5;
    const cx = lens.x;
    const cy = lens.y - 2 + hoverY;
    const pulse = carillonState.prismPulse;
    const activeTint = carillonState.prismTint || PALETTE.goldWarm;
    const resonanceGlow = chordState.enabled && chordState.isSolved
      ? (0.28 + 0.1 * Math.sin(runtime.ambientTime * 2.4) + chordState.resonanceBurst * 0.35)
      : 0;

    // Breathing & reactive internal glow (progressively brighter as chord notes register)
    const glowRadius = 52 + solvedRatio * 68 + pulse * 36 + resonanceGlow * 45;
    const innerGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowRadius);
    innerGlow.addColorStop(0, hexToRgba(activeTint, Math.min(0.95, 0.36 + solvedRatio * 0.36 + pulse * 0.28 + resonanceGlow * 0.25)));
    innerGlow.addColorStop(0.42, 'rgba(135, 224, 248, ' + Math.min(0.75, 0.16 + solvedRatio * 0.22 + pulse * 0.2 + resonanceGlow * 0.2).toFixed(2) + ')');
    innerGlow.addColorStop(1, 'rgba(244, 195, 92, 0)');
    ctx.fillStyle = innerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Harmonic resonance ring when C Major chord succeeds
    if (resonanceGlow > 0.02) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 165, ' + (0.35 + Math.sin(runtime.ambientTime * 3) * 0.12).toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 38 + Math.sin(runtime.ambientTime * 2.2) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Golden astrolabe gimbal rings rotating around the prism
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(244, 195, 92, ' + (0.55 + pulse * 0.35).toFixed(2) + ')';
    ctx.lineWidth = 1.6;

    ctx.save();
    ctx.rotate(runtime.ambientTime * 0.45);
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 13, 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-runtime.ambientTime * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 11, -0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Golden top & bottom filigree cradles
    ctx.fillStyle = PALETTE.goldWarm;
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.lineTo(8, -24);
    ctx.lineTo(0, -32);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-10, 24);
    ctx.lineTo(10, 24);
    ctx.lineTo(0, 31);
    ctx.closePath();
    ctx.fill();

    // Translucent multi-faceted crystal prism body
    const facetGrad = ctx.createLinearGradient(-18, -24, 18, 24);
    facetGrad.addColorStop(0, 'rgba(220, 248, 255, ' + (0.68 + pulse * 0.2).toFixed(2) + ')');
    facetGrad.addColorStop(0.5, hexToRgba(activeTint, 0.42 + pulse * 0.32));
    facetGrad.addColorStop(1, 'rgba(95, 195, 224, 0.36)');

    ctx.fillStyle = facetGrad;
    ctx.strokeStyle = 'rgba(235, 250, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(17, -6);
    ctx.lineTo(12, 18);
    ctx.lineTo(0, 26);
    ctx.lineTo(-12, 18);
    ctx.lineTo(-17, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Internal crystal facet lines & specular highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(0, 26);
    ctx.moveTo(-17, -6);
    ctx.lineTo(17, -6);
    ctx.moveTo(-12, 18);
    ctx.lineTo(0, -6);
    ctx.lineTo(12, 18);
    ctx.stroke();

    // Radiant internal heart gem
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(0, -1, 3.8 + pulse * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderResonanceBeams(ctx) {
    const lens = currentLevel.lens;

    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      if (!b.activated && b.beamFlash <= 0.02) continue;

      const beamAlpha = Math.max(b.activated ? 0.38 : 0, b.beamFlash * 0.85);
      ctx.save();
      ctx.strokeStyle = hexToRgba(b.color, beamAlpha);
      ctx.lineWidth = 1.8 + b.beamFlash * 2.4;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -runtime.ambientTime * 34;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - b.radius * 0.5);
      ctx.lineTo(lens.x, lens.y);
      ctx.stroke();
      ctx.restore();
    }

    if (gateStatus.lockState === 'resonating' || gateStatus.lockState === 'unlocked') {
      let beamOriginX = refractionState.enabled ? refractionState.receiver.x : lens.x;
      let beamOriginY = refractionState.enabled ? refractionState.receiver.y : lens.y;
      if (shadowState.enabled && shadowState.seals.length >= 3) {
        beamOriginX = shadowState.seals[2].x;
        beamOriginY = shadowState.seals[2].y - 12;
      } else if (celestialState.enabled && celestialState.crystal) {
        beamOriginX = celestialState.crystal.x;
        beamOriginY = celestialState.crystal.y - 12;
      }
      const gx = gateStatus.x + gateStatus.width * 0.5;
      const gy = gateStatus.y + 18;
      const t = Math.max(0.05, Math.min(1, gateStatus.beamProgress));
      const endX = beamOriginX + (gx - beamOriginX) * t;
      const endY = beamOriginY + (gy - beamOriginY) * t;
      const isResonating = gateStatus.lockState === 'resonating';
      const pulse = 0.8 + 0.2 * Math.sin(runtime.ambientTime * (isResonating ? 14 : 4));

      ctx.save();
      // Outer cyan acoustic/refraction halo beam
      ctx.strokeStyle = 'rgba(99, 216, 203, ' + ((isResonating ? 0.45 : 0.32) * pulse).toFixed(2) + ')';
      ctx.lineWidth = isResonating ? 10 : 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(beamOriginX, beamOriginY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Traveling harmonic wave filament along beam axis
      const dx = endX - beamOriginX;
      const dy = endY - beamOriginY;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      ctx.strokeStyle = 'rgba(99, 216, 203, ' + (0.75 * pulse).toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const envelope = Math.sin(u * Math.PI);
        const wave = Math.sin(u * 18 - runtime.ambientTime * 11) * 7 * envelope;
        const px = beamOriginX + dx * u + nx * wave;
        const py = beamOriginY + dy * u + ny * wave;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Inner warm golden core beam
      ctx.strokeStyle = 'rgba(255, 236, 178, ' + ((isResonating ? 0.92 : 0.65) * pulse).toFixed(2) + ')';
      ctx.lineWidth = isResonating ? 3.2 : 2.4;
      ctx.beginPath();
      ctx.moveTo(beamOriginX, beamOriginY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Impact glow node at beam tip / gate crest
      const tipGlow = ctx.createRadialGradient(endX, endY, 2, endX, endY, isResonating ? 28 : 22);
      tipGlow.addColorStop(0, 'rgba(255, 236, 178, 0.9)');
      tipGlow.addColorStop(0.5, 'rgba(99, 216, 203, 0.45)');
      tipGlow.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = tipGlow;
      ctx.beginPath();
      ctx.arc(endX, endY, isResonating ? 28 : 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderRefractionBeamSegment(ctx, x1, y1, x2, y2, active) {
    const pulse = 0.84 + 0.16 * Math.sin(runtime.ambientTime * 5.2);
    ctx.save();
    ctx.lineCap = 'round';

    ctx.strokeStyle = active
      ? 'rgba(99, 216, 203, ' + (0.34 * pulse).toFixed(2) + ')'
      : 'rgba(135, 224, 248, 0.16)';
    ctx.lineWidth = active ? 9 : 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = active
      ? 'rgba(255, 234, 170, ' + (0.9 * pulse).toFixed(2) + ')'
      : 'rgba(135, 224, 248, 0.5)';
    ctx.lineWidth = active ? 2.8 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (active) {
      ctx.strokeStyle = 'rgba(255, 249, 226, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = -runtime.ambientTime * 68;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderRefractionPuzzle(ctx) {
    const crystals = refractionState.crystals;
    const rec = refractionState.receiver;
    const em = refractionState.emitter;
    if (!crystals || crystals.length === 0) return;

    // 1. Lighthouse emitter -> Prism I incoming beam
    renderRefractionBeamSegment(ctx, em.x, em.y, crystals[0].x, crystals[0].y, true);

    // 2. Refracted beams from each Prism Crystal
    for (let i = 0; i < crystals.length; i++) {
      const c = crystals[i];
      const nextTarget = i < crystals.length - 1 ? crystals[i + 1] : rec;
      const isAlignedAngle = c.angleIndex === c.targetAngleIndex && Math.abs(c.currentAngle - c.targetAngle) < 0.08;

      if (c.lit && isAlignedAngle) {
        renderRefractionBeamSegment(ctx, c.x, c.y, nextTarget.x, nextTarget.y, true);
      } else if (c.lit) {
        const rayLen = 235;
        const rx = c.x + Math.cos(c.currentAngle) * rayLen;
        const ry = c.y + Math.sin(c.currentAngle) * rayLen;
        const rayGrad = ctx.createLinearGradient(c.x, c.y, rx, ry);
        rayGrad.addColorStop(0, 'rgba(255, 232, 165, 0.82)');
        rayGrad.addColorStop(0.55, 'rgba(99, 216, 203, 0.42)');
        rayGrad.addColorStop(1, 'rgba(99, 216, 203, 0)');
        ctx.save();
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(rx, ry);
        ctx.stroke();
        ctx.restore();
      } else {
        // Subtle dashed sighting ray so player can read crystal angle before upstream beam reaches it
        const aimLen = 145;
        ctx.save();
        ctx.strokeStyle = isAlignedAngle ? 'rgba(244, 195, 92, 0.46)' : 'rgba(135, 224, 248, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(c.currentAngle) * aimLen, c.y + Math.sin(c.currentAngle) * aimLen);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Draw Reflective Crystal Prisms on pedestals
    for (let i = 0; i < crystals.length; i++) {
      const c = crystals[i];
      const isNearby = playerStatus.nearbyCrystalId === c.id;
      const isHovered = carillonState.hoveredCrystalId === c.id;
      const isAligned = c.angleIndex === c.targetAngleIndex;

      // Pedestal anchored to ledge surface (~47-48px below crystal center)
      ctx.save();
      ctx.fillStyle = '#182d44';
      ctx.strokeStyle = 'rgba(137, 160, 184, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 14, c.y + 47);
      ctx.lineTo(c.x - 8, c.y + 18);
      ctx.lineTo(c.x + 8, c.y + 18);
      ctx.lineTo(c.x + 14, c.y + 47);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isAligned ? PALETTE.goldWarm : '#4e7194';
      ctx.fillRect(c.x - 10, c.y + 16, 20, 4);

      // Halo glow around crystal head
      const haloRadius = c.radius + 16 + c.pulse * 12;
      const haloGrad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, haloRadius);
      if (c.lit && isAligned) {
        haloGrad.addColorStop(0, 'rgba(255, 232, 165, 0.52)');
        haloGrad.addColorStop(0.55, 'rgba(99, 216, 203, 0.25)');
      } else if (c.lit || isNearby || isHovered) {
        haloGrad.addColorStop(0, 'rgba(135, 224, 248, 0.38)');
        haloGrad.addColorStop(0.6, 'rgba(99, 216, 203, 0.14)');
      } else {
        haloGrad.addColorStop(0, 'rgba(135, 224, 248, 0.14)');
      }
      haloGrad.addColorStop(1, 'rgba(135, 224, 248, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      if (isNearby || isHovered) {
        ctx.strokeStyle = isAligned ? 'rgba(244, 195, 92, 0.72)' : 'rgba(135, 224, 248, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rotating mirror prism assembly
      ctx.translate(c.x, c.y);
      ctx.rotate(c.currentAngle);

      ctx.strokeStyle = isAligned ? PALETTE.goldBright : '#87e0f8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius - 2, -0.85, 0.85);
      ctx.stroke();

      // Faceted hexagonal/diamond optical prism oriented along beam axis
      const prismGrad = ctx.createLinearGradient(-14, -14, 18, 14);
      prismGrad.addColorStop(0, isAligned ? '#fff2c2' : '#d5f4ff');
      prismGrad.addColorStop(0.55, isAligned ? '#f4c35c' : '#63d8cb');
      prismGrad.addColorStop(1, '#265c7a');
      ctx.fillStyle = prismGrad;
      ctx.strokeStyle = 'rgba(244, 250, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(4, -13);
      ctx.lineTo(-14, -7);
      ctx.lineTo(-14, 7);
      ctx.lineTo(4, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bright optical core glint & aperture tip
      ctx.fillStyle = isAligned ? PALETTE.goldBright : '#ffffff';
      ctx.beginPath();
      ctx.arc(20, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Prism label above crystal
      ctx.font = '700 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isAligned ? PALETTE.goldBright : PALETTE.silverBright;
      ctx.fillText(c.label + (isAligned ? ' Ã¢Å“â€œ' : ''), c.x, c.y - 36);
    }

    // 4. Storm Receiver pedestal & collector orb
    ctx.save();
    ctx.fillStyle = '#15293e';
    ctx.strokeStyle = rec.lit ? 'rgba(244, 195, 92, 0.72)' : 'rgba(137, 160, 184, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rec.x - 18, rec.y + 48);
    ctx.lineTo(rec.x - 10, rec.y + 18);
    ctx.lineTo(rec.x + 10, rec.y + 18);
    ctx.lineTo(rec.x + 18, rec.y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const recGlowR = rec.lit ? 54 : 26;
    const recGlow = ctx.createRadialGradient(rec.x, rec.y, 4, rec.x, rec.y, recGlowR);
    recGlow.addColorStop(0, rec.lit ? 'rgba(255, 236, 178, 0.88)' : 'rgba(99, 216, 203, 0.28)');
    recGlow.addColorStop(0.55, rec.lit ? 'rgba(99, 216, 203, 0.4)' : 'rgba(99, 216, 203, 0.08)');
    recGlow.addColorStop(1, 'rgba(99, 216, 203, 0)');
    ctx.fillStyle = recGlow;
    ctx.beginPath();
    ctx.arc(rec.x, rec.y, recGlowR, 0, Math.PI * 2);
    ctx.fill();

    // Receiver containment arcs
    ctx.strokeStyle = rec.lit ? PALETTE.goldBright : '#58829e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(rec.x, rec.y, rec.radius - 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = rec.lit ? PALETTE.goldBright : '#254a66';
    ctx.beginPath();
    ctx.arc(rec.x, rec.y, 12 + rec.pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = rec.lit ? PALETTE.goldBright : PALETTE.silverMuted;
    ctx.fillText(rec.label + (rec.lit ? ' Ã‚Â· Charged' : ''), rec.x, rec.y - 38);
    ctx.restore();
  }

  function renderPlatforms(ctx) {
    const isHarbor = harborState.enabled;
    const isCavern = cavernState.enabled;
    const isSanctuary = sanctuaryState.enabled || celestialState.enabled;
    const isShadow = shadowState.enabled;
    for (let i = 0; i < currentLevel.platforms.length; i++) {
      const plat = currentLevel.platforms[i];
      if (plat.kind === 'deck') {
        if (isShadow) {
          // Dark violet-indigo Shadow Realm causeway slabs with glowing cyan rune trim
          const shGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          shGrad.addColorStop(0, '#1f163b');
          shGrad.addColorStop(0.48, '#130c29');
          shGrad.addColorStop(1, '#080515');
          ctx.fillStyle = shGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          ctx.strokeStyle = 'rgba(183, 152, 248, 0.24)';
          ctx.lineWidth = 1.2;
          for (let bx = plat.x + 70; bx < plat.x + plat.width - 20; bx += 70) {
            ctx.beginPath();
            ctx.moveTo(bx, plat.y + 6);
            ctx.lineTo(bx, plat.y + plat.height - 8);
            ctx.stroke();
          }
          ctx.fillStyle = '#7e6ce6';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
        } else if (isSanctuary) {
          // Celestial carved marble Sanctuary decks with soft cyan & gold filigree trims
          const sancGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          sancGrad.addColorStop(0, '#1e3252');
          sancGrad.addColorStop(0.45, '#122038');
          sancGrad.addColorStop(1, '#070e1c');
          ctx.fillStyle = sancGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          ctx.strokeStyle = 'rgba(244, 195, 92, 0.24)';
          ctx.lineWidth = 1.1;
          for (let bx = plat.x + 65; bx < plat.x + plat.width - 20; bx += 65) {
            ctx.beginPath();
            ctx.moveTo(bx, plat.y + 6);
            ctx.lineTo(bx, plat.y + plat.height - 6);
            ctx.stroke();
          }
          ctx.fillStyle = '#e5c678';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
        } else if (isHarbor) {
          // Timber harbor wharf planks & pilings descending into the bay
          for (let px = plat.x + 18; px < plat.x + plat.width - 10; px += 76) {
            ctx.fillStyle = '#120d0a';
            ctx.fillRect(px, plat.y + 18, 12, plat.height - 18);
            ctx.fillStyle = 'rgba(244, 195, 92, 0.22)';
            ctx.fillRect(px + 2, plat.y + 22, 3, plat.height - 26);
          }
          const dockGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + 42);
          dockGrad.addColorStop(0, '#3a2a20');
          dockGrad.addColorStop(0.45, '#251a14');
          dockGrad.addColorStop(1, '#130e0c');
          ctx.fillStyle = dockGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, 32);

          ctx.strokeStyle = 'rgba(244, 195, 92, 0.22)';
          ctx.lineWidth = 1;
          for (let bx = plat.x + 28; bx < plat.x + plat.width; bx += 28) {
            ctx.beginPath();
            ctx.moveTo(bx, plat.y + 2);
            ctx.lineTo(bx, plat.y + 30);
            ctx.stroke();
          }
          ctx.fillStyle = '#c58f4b';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
        } else if (isCavern) {
          // Carved obsidian cavern floor with crystal-teal mineral veins
          const cavGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          cavGrad.addColorStop(0, '#18263b');
          cavGrad.addColorStop(0.5, '#0e1828');
          cavGrad.addColorStop(1, '#060b14');
          ctx.fillStyle = cavGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          ctx.strokeStyle = 'rgba(99, 216, 203, 0.2)';
          ctx.lineWidth = 1.4;
          for (let vx = plat.x + 64; vx < plat.x + plat.width - 40; vx += 140) {
            ctx.beginPath();
            ctx.moveTo(vx, plat.y + 8);
            ctx.lineTo(vx + 22, plat.y + 38);
            ctx.lineTo(vx + 8, plat.y + 72);
            ctx.stroke();
          }
          ctx.fillStyle = '#4bb5b2';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
        } else {
          const deckGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          deckGrad.addColorStop(0, PALETTE.stoneBody);
          deckGrad.addColorStop(0.55, '#0f2033');
          deckGrad.addColorStop(1, '#07121f');
          ctx.fillStyle = deckGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

          // Masonry block lines & horizontal stone seam
          ctx.strokeStyle = 'rgba(87, 120, 153, 0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(plat.x, plat.y + 34);
          ctx.lineTo(plat.x + plat.width, plat.y + 34);
          ctx.stroke();

          for (let bx = plat.x + 80; bx < plat.x + plat.width; bx += 80) {
            ctx.beginPath();
            ctx.moveTo(bx, plat.y + 4);
            ctx.lineTo(bx, plat.y + plat.height);
            ctx.stroke();
          }
          ctx.fillStyle = PALETTE.stoneTrim;
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
        }
      } else {
        drawRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 6);
        ctx.fillStyle = isHarbor ? '#32231a' : (isCavern ? '#192a40' : (isSanctuary ? '#1e3557' : (isShadow ? '#251847' : PALETTE.ledgeBody)));
        ctx.fill();
        ctx.strokeStyle = isHarbor
          ? 'rgba(218, 168, 96, 0.42)'
          : (isCavern ? 'rgba(99, 216, 203, 0.42)' : (isSanctuary ? 'rgba(244, 195, 92, 0.56)' : (isShadow ? 'rgba(183, 152, 248, 0.55)' : 'rgba(159, 178, 199, 0.32)')));
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = (isCavern || isShadow) ? 'rgba(99, 216, 203, 0.72)' : 'rgba(244, 195, 92, 0.48)';
        ctx.fillRect(plat.x + 10, plat.y + 9, 4, 4);
        ctx.fillRect(plat.x + plat.width - 14, plat.y + 9, 4, 4);
        ctx.fillStyle = isHarbor ? '#c58f4b' : (isCavern ? '#5accc4' : (isSanctuary ? '#8eeae0' : (isShadow ? '#9e7ff5' : PALETTE.stoneTrim)));
        ctx.fillRect(plat.x, plat.y, plat.width, 3);
      }
    }
  }

  function renderMovingPlatforms(ctx) {
    if (!runtime.movingPlatforms || runtime.movingPlatforms.length === 0) return;
    const isHarbor = harborState.enabled;
    for (let i = 0; i < runtime.movingPlatforms.length; i++) {
      const mp = runtime.movingPlatforms[i];
      ctx.save();

      // Guide cable / track
      ctx.strokeStyle = isHarbor ? 'rgba(218, 168, 96, 0.36)' : 'rgba(99, 216, 203, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      if (mp.axis === 'y') {
        const cx = mp.x + mp.width * 0.5;
        ctx.moveTo(cx, mp.baseY - mp.amp - 16);
        ctx.lineTo(cx, mp.y);
      } else {
        const cy = mp.y + mp.height * 0.5;
        ctx.moveTo(mp.baseX - mp.amp, cy);
        ctx.lineTo(mp.baseX + mp.width + mp.amp, cy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      drawRoundedRect(ctx, mp.x, mp.y, mp.width, mp.height, 5);
      ctx.fillStyle = isHarbor ? '#463022' : '#1d364d';
      ctx.fill();
      ctx.strokeStyle = isHarbor ? '#f4c35c' : '#63d8cb';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Rune trim & directional chevrons
      ctx.fillStyle = isHarbor ? PALETTE.goldBright : '#9ff5eb';
      ctx.fillRect(mp.x + 6, mp.y + 3, mp.width - 12, 2.5);
      ctx.font = '700 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(233, 241, 250, 0.78)';
      ctx.fillText(mp.axis === 'y' ? 'Ã¢â€“Â²Ã¢â€“Â¼' : 'Ã¢â€”â€žÃ¢â€“Âº', mp.x + mp.width * 0.5, mp.y + 14);
      ctx.restore();
    }
  }

  function renderHarborScenery(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // Abandoned weathered schooner drifting gently in the outer bay (x: 345..500)
    const shipBob = Math.sin(t * 0.95) * 2.5;
    ctx.save();
    ctx.translate(425, 514 + shipBob);
    ctx.rotate(-0.045 + Math.sin(t * 0.7) * 0.015);
    ctx.fillStyle = '#0d1828';
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.lineTo(74, -4);
    ctx.lineTo(54, 24);
    ctx.lineTo(-56, 24);
    ctx.closePath();
    ctx.fill();
    // Broken mainmast & rigging silhouette
    ctx.strokeStyle = '#182b42';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-10, -86);
    ctx.moveTo(26, -2);
    ctx.lineTo(28, -58);
    ctx.stroke();
    ctx.fillStyle = 'rgba(24, 43, 66, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-10, -82);
    ctx.quadraticCurveTo(18, -54, 22, -26);
    ctx.lineTo(-10, -24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Small derelict skiff floating near breakwater pilings
    const boatBob = Math.sin(t * 1.45 + 1.2) * 3;
    ctx.save();
    ctx.translate(585, 558 + boatBob);
    ctx.rotate(0.03 * Math.cos(t * 1.1));
    ctx.fillStyle = '#141b24';
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, -2);
    ctx.lineTo(18, 12);
    ctx.lineTo(-18, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Timber Harbor Warehouses perched along West & East Quays
    const warehouses = [
      { x: 92, y: 458, w: 138, h: 132, roofH: 34 },
      { x: 785, y: 468, w: 158, h: 122, roofH: 36 }
    ];
    for (let i = 0; i < warehouses.length; i++) {
      const wh = warehouses[i];
      ctx.fillStyle = 'rgba(13, 22, 34, 0.86)';
      ctx.fillRect(wh.x, wh.y, wh.w, wh.h);
      ctx.strokeStyle = 'rgba(92, 118, 145, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wh.x, wh.y, wh.w, wh.h);
      // Gable roof
      ctx.fillStyle = '#09111c';
      ctx.beginPath();
      ctx.moveTo(wh.x - 10, wh.y);
      ctx.lineTo(wh.x + wh.w * 0.5, wh.y - wh.roofH);
      ctx.lineTo(wh.x + wh.w + 10, wh.y);
      ctx.closePath();
      ctx.fill();
      // Warm shuttered warehouse window slits
      ctx.fillStyle = 'rgba(244, 195, 92, 0.28)';
      ctx.fillRect(wh.x + 24, wh.y + 32, 18, 26);
      ctx.fillRect(wh.x + wh.w - 44, wh.y + 32, 18, 26);
    }

    // Swaying Harbor Lantern Posts along the docks
    const lanterns = [
      { x: 118, y: 506 },
      { x: 356, y: 512 },
      { x: 726, y: 510 },
      { x: 956, y: 510 }
    ];
    for (let i = 0; i < lanterns.length; i++) {
      const lt = lanterns[i];
      const sway = Math.sin(t * 1.9 + i * 1.4) * 3.5;
      ctx.strokeStyle = '#182433';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lt.x, 590);
      ctx.lineTo(lt.x, lt.y);
      ctx.lineTo(lt.x + 14, lt.y);
      ctx.stroke();

      const lx = lt.x + 14 + sway;
      const ly = lt.y + 11;
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      glow.addColorStop(0, 'rgba(255, 224, 140, 0.72)');
      glow.addColorStop(0.5, 'rgba(244, 195, 92, 0.2)');
      glow.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe59c';
      ctx.fillRect(lx - 4, ly - 5, 8, 10);
    }

    ctx.restore();
  }

  function renderHarborMechanisms(ctx) {
    const br = (currentLevel.puzzle && currentLevel.puzzle.bridgeRect) || { x: 520, y: 590, width: 170, height: 22 };
    const prog = harborState.bridgeAnimProgress;
    const halfW = br.width * 0.5;
    ctx.save();

    // Hinged double-leaf Harbor Drawbridge
    const raiseAngle = (1 - prog) * 1.18;
    // Left leaf pivot at br.x
    ctx.save();
    ctx.translate(br.x, br.y + 4);
    ctx.rotate(-raiseAngle);
    ctx.fillStyle = prog > 0.9 ? '#4f3726' : '#352419';
    ctx.fillRect(0, -4, halfW, br.height);
    ctx.strokeStyle = harborState.bridgeUnlocked ? PALETTE.goldWarm : 'rgba(159, 178, 199, 0.4)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(0, -4, halfW, br.height);
    ctx.restore();

    // Right leaf pivot at br.x + br.width
    ctx.save();
    ctx.translate(br.x + br.width, br.y + 4);
    ctx.rotate(raiseAngle);
    ctx.fillStyle = prog > 0.9 ? '#4f3726' : '#352419';
    ctx.fillRect(-halfW, -4, halfW, br.height);
    ctx.strokeStyle = harborState.bridgeUnlocked ? PALETTE.goldWarm : 'rgba(159, 178, 199, 0.4)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-halfW, -4, halfW, br.height);
    ctx.restore();

    // Drawbridge rune plaque well above the raised bridge leaves
    if (!harborState.bridgeUnlocked) {
      ctx.font = '700 11.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#63d8cb';
      ctx.fillText('Drawbridge Ã‚Â· Play D4 + G4', br.x + halfW, br.y - 76);
    }

    // Secret Loft Sound-Clue Rune beside West Loft (80, 315)
    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = harborState.secretLoftUnlocked ? PALETTE.goldBright : 'rgba(244, 195, 92, 0.72)';
    ctx.fillText(harborState.secretLoftUnlocked ? 'Loft Unsealed Ã¢Å“â€œ' : 'Sound-Clue: C4', 155, 298);

    // Harbor Beacon Alignment Tablet on East Pier
    const px = 995;
    const py = 548;
    drawRoundedRect(ctx, px - 58, py - 24, 116, 40, 7);
    ctx.fillStyle = 'rgba(8, 18, 32, 0.85)';
    ctx.fill();
    ctx.strokeStyle = harborState.beaconLit ? PALETTE.goldWarm : 'rgba(99, 216, 203, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.fillStyle = harborState.beaconLit ? PALETTE.goldBright : '#9fc2db';
    ctx.fillText(harborState.beaconLit ? 'Harbor Beacon Lit Ã¢Å“â€œ' : 'Beacon: C4 Ã‚Â· E4 Ã‚Â· B4', px, py - 5);
    for (let i = 0; i < harborState.beaconNotes.length; i++) {
      const note = harborState.beaconNotes[i];
      const lit = harborState.beaconRegistered.indexOf(note) !== -1;
      ctx.fillStyle = lit ? PALETTE.goldBright : 'rgba(159, 178, 199, 0.25)';
      ctx.beginPath();
      ctx.arc(px - 24 + i * 24, py + 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function renderCavernScenery(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // Arched subterranean vault ceiling ribs & hanging stalactites
    ctx.fillStyle = '#050914';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WORLD_WIDTH, 0);
    ctx.lineTo(WORLD_WIDTH, 130);
    const roofPts = [
      [1210, 96], [1120, 62], [1040, 108], [945, 58], [860, 102],
      [760, 52], [640, 44], [520, 56], [420, 98], [325, 58],
      [235, 112], [140, 66], [48, 106], [0, 135]
    ];
    for (let i = 0; i < roofPts.length; i++) {
      ctx.lineTo(roofPts[i][0], roofPts[i][1]);
    }
    ctx.closePath();
    ctx.fill();

    // Hanging cavern stalactites & flanking cave rock pillars
    const stalactites = [
      { x: 92, w: 34, h: 98 }, { x: 210, w: 28, h: 124 }, { x: 385, w: 32, h: 94 },
      { x: 540, w: 24, h: 82 }, { x: 745, w: 30, h: 92 }, { x: 910, w: 36, h: 122 },
      { x: 1090, w: 32, h: 96 }, { x: 1200, w: 38, h: 132 }
    ];
    ctx.fillStyle = '#091224';
    for (let i = 0; i < stalactites.length; i++) {
      const s = stalactites[i];
      ctx.beginPath();
      ctx.moveTo(s.x - s.w * 0.5, 0);
      ctx.lineTo(s.x + s.w * 0.5, 0);
      ctx.lineTo(s.x, s.h);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing overhead cavern Sanctuary Crystal Fissure above center vault (640, 120)
    const archGlow = ctx.createRadialGradient(640, 120, 10, 640, 120, 195);
    archGlow.addColorStop(0, cavernState.centralCrystal.activated ? 'rgba(255, 232, 165, 0.42)' : 'rgba(99, 216, 203, 0.25)');
    archGlow.addColorStop(0.6, 'rgba(120, 186, 248, 0.08)');
    archGlow.addColorStop(1, 'rgba(10, 22, 42, 0)');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(640, 120, 195, 0, Math.PI * 2);
    ctx.fill();

    // Cascading subterranean waterfalls (at x = 495 & x = 845)
    const waterfalls = [
      { x: 482, w: 26, topY: 90, botY: 590 },
      { x: 842, w: 20, topY: 110, botY: 590 }
    ];
    for (let i = 0; i < waterfalls.length; i++) {
      const wf = waterfalls[i];
      const wfGrad = ctx.createLinearGradient(wf.x, wf.topY, wf.x, wf.botY);
      wfGrad.addColorStop(0, 'rgba(99, 216, 203, 0.06)');
      wfGrad.addColorStop(0.5, 'rgba(120, 186, 248, 0.22)');
      wfGrad.addColorStop(1, 'rgba(159, 245, 235, 0.36)');
      ctx.fillStyle = wfGrad;
      ctx.fillRect(wf.x, wf.topY, wf.w, wf.botY - wf.topY);

      ctx.strokeStyle = 'rgba(210, 245, 255, 0.34)';
      ctx.lineWidth = 1.4;
      for (let s = 0; s < 4; s++) {
        const dropY = wf.topY + ((t * 140 + s * 115) % (wf.botY - wf.topY));
        ctx.beginPath();
        ctx.moveTo(wf.x + 5 + s * 5, dropY);
        ctx.lineTo(wf.x + 5 + s * 5, Math.min(wf.botY, dropY + 34));
        ctx.stroke();
      }
      // Misty spray at waterfall basin
      const mist = ctx.createRadialGradient(wf.x + wf.w * 0.5, wf.botY, 4, wf.x + wf.w * 0.5, wf.botY, 44);
      mist.addColorStop(0, 'rgba(159, 245, 235, 0.32)');
      mist.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(wf.x + wf.w * 0.5, wf.botY, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reflective luminous crystal pool along cavern floor
    const poolGrad = ctx.createLinearGradient(0, 594, 0, 710);
    poolGrad.addColorStop(0, 'rgba(32, 96, 128, 0.35)');
    poolGrad.addColorStop(1, 'rgba(8, 22, 40, 0.85)');
    ctx.fillStyle = poolGrad;
    ctx.fillRect(280, 610, 540, 95);
    for (let r = 0; r < 6; r++) {
      const rw = 24 + r * 14 + Math.sin(t * 2 + r) * 5;
      ctx.strokeStyle = 'rgba(99, 216, 203, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(495 - rw, 618 + r * 11);
      ctx.lineTo(495 + rw, 618 + r * 11);
      ctx.stroke();
    }

    // Bioluminescent cavern flora (glowing mushroom clusters)
    const flora = [
      { x: 112, y: 590, color: '#63d8cb' },
      { x: 256, y: 590, color: '#78baf8' },
      { x: 678, y: 590, color: '#b798f8' },
      { x: 890, y: 590, color: '#63d8cb' },
      { x: 1098, y: 590, color: '#f29cc0' }
    ];
    for (let i = 0; i < flora.length; i++) {
      const fl = flora[i];
      const pulse = 0.45 + 0.25 * Math.sin(t * 1.8 + i * 1.1);
      const flGlow = ctx.createRadialGradient(fl.x, fl.y - 12, 2, fl.x, fl.y - 12, 26);
      flGlow.addColorStop(0, hexToRgba(fl.color, pulse));
      flGlow.addColorStop(1, hexToRgba(fl.color, 0));
      ctx.fillStyle = flGlow;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y - 12, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1f3b4d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(fl.x, fl.y);
      ctx.lineTo(fl.x - 2, fl.y - 12);
      ctx.stroke();

      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.arc(fl.x - 2, fl.y - 14, 7, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function renderCavernMechanisms(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // 1. Acoustic Crystal Clusters (D4 / E4 / B4 resonance markers)
    for (let i = 0; i < cavernState.crystalClusters.length; i++) {
      const cc = cavernState.crystalClusters[i];
      const isLit = cavernState.doorRegistered.indexOf(cc.note) !== -1 || cavernState.resonanceDoorOpen;
      const glow = ctx.createRadialGradient(cc.x, cc.y, 4, cc.x, cc.y, isLit ? 46 : 28);
      glow.addColorStop(0, hexToRgba(cc.color, isLit ? 0.65 : 0.28));
      glow.addColorStop(1, hexToRgba(cc.color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cc.x, cc.y, isLit ? 46 : 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isLit ? cc.color : hexToRgba(cc.color, 0.45);
      ctx.beginPath();
      ctx.moveTo(cc.x - 12, cc.y + 18);
      ctx.lineTo(cc.x - 5, cc.y - 18);
      ctx.lineTo(cc.x + 2, cc.y + 18);
      ctx.moveTo(cc.x - 2, cc.y + 18);
      ctx.lineTo(cc.x + 7, cc.y - 24);
      ctx.lineTo(cc.x + 15, cc.y + 18);
      ctx.closePath();
      ctx.fill();

      ctx.font = '700 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isLit ? PALETTE.goldBright : '#9fc2db';
      ctx.fillText(cc.note, cc.x + 2, cc.y - 28);
    }

    // 2. Echo Totem (C4 -> G4 -> E4)
    const totem = cavernState.echoTotem;
    const isTotemHot = cavernState.echoPlaying || cavernState.echoPulseTimer > 0;
    const totGlow = ctx.createRadialGradient(totem.x, totem.y, 4, totem.x, totem.y, isTotemHot ? 58 : 34);
    totGlow.addColorStop(0, cavernState.echoSolved ? 'rgba(244, 195, 92, 0.5)' : 'rgba(99, 216, 203, 0.42)');
    totGlow.addColorStop(1, 'rgba(99, 216, 203, 0)');
    ctx.fillStyle = totGlow;
    ctx.beginPath();
    ctx.arc(totem.x, totem.y, isTotemHot ? 58 : 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#182b3f';
    ctx.fillRect(totem.x - 16, totem.y - 16, 32, 66);
    ctx.strokeStyle = cavernState.echoSolved ? PALETTE.goldWarm : '#63d8cb';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(totem.x - 16, totem.y - 16, 32, 66);

    for (let s = 0; s < cavernState.echoSequence.length; s++) {
      const note = cavernState.echoSequence[s];
      const activePlay = cavernState.echoPlaying && cavernState.echoPlayStep === s;
      const answered = s < cavernState.echoEntered.length || cavernState.echoSolved;
      ctx.fillStyle = (activePlay || answered) ? PALETTE.goldBright : 'rgba(159, 178, 199, 0.28)';
      ctx.beginPath();
      ctx.arc(totem.x, totem.y - 2 + s * 16, activePlay ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 8.5px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = (activePlay || answered) ? PALETTE.goldBright : '#9fc2db';
      ctx.fillText(note, totem.x + 21, totem.y + 1 + s * 16);
    }

    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = cavernState.echoSolved ? PALETTE.goldBright : '#8eeae0';
    ctx.fillText(cavernState.echoSolved ? 'Echo Answered Ã¢Å“â€œ' : 'Echo Totem', totem.x, totem.y - 26);

    // 3. Hidden Echo Barrier blocking upper-left Echo Vault
    const hb = cavernState.hiddenBarrier;
    if (!cavernState.hiddenPassageOpen) {
      const pulse = 0.72 + 0.22 * Math.sin(t * 2.8);
      ctx.fillStyle = 'rgba(20, 42, 68, 0.88)';
      ctx.fillRect(hb.x, hb.y, hb.width, hb.height);
      ctx.strokeStyle = 'rgba(99, 216, 203, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.strokeRect(hb.x, hb.y, hb.width, hb.height);
    }

    // 4. Resonance Door (opened by D4 + E4 + B4)
    const rd = cavernState.resonanceDoor;
    const liftOffset = cavernState.doorAnimProgress * 225;
    const drawHeight = Math.max(24, rd.height - liftOffset);
    ctx.fillStyle = '#122236';
    ctx.fillRect(rd.x, rd.y, rd.width, drawHeight);
    ctx.strokeStyle = cavernState.resonanceDoorOpen ? PALETTE.goldWarm : '#78baf8';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(rd.x, rd.y, rd.width, drawHeight);

    if (!cavernState.resonanceDoorOpen) {
      ctx.font = '700 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#9ff5eb';
      ctx.fillText('Resonance Door Ã‚Â· D4 E4 B4', rd.x + rd.width * 0.5, rd.y - 10);
    }

    // 5. Central Crystal Sanctuary Mechanism
    const cc = cavernState.centralCrystal;
    const cGlowR = cc.activated ? 84 : 38;
    const cGlow = ctx.createRadialGradient(cc.x, cc.y, 6, cc.x, cc.y, cGlowR);
    cGlow.addColorStop(0, cc.activated ? 'rgba(255, 240, 185, 0.92)' : 'rgba(120, 186, 248, 0.45)');
    cGlow.addColorStop(0.55, cc.activated ? 'rgba(99, 216, 203, 0.45)' : 'rgba(99, 216, 203, 0.14)');
    cGlow.addColorStop(1, 'rgba(99, 216, 203, 0)');
    ctx.fillStyle = cGlow;
    ctx.beginPath();
    ctx.arc(cc.x, cc.y, cGlowR, 0, Math.PI * 2);
    ctx.fill();

    // Altar base
    ctx.fillStyle = '#182b3f';
    ctx.fillRect(cc.x - 24, cc.y + 18, 48, 32);
    ctx.strokeStyle = cc.activated ? PALETTE.goldWarm : '#63d8cb';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cc.x - 24, cc.y + 18, 48, 32);

    // Floating prism crystal
    const floatY = cc.y - 4 + Math.sin(t * 2.1) * 4;
    ctx.fillStyle = cc.activated ? PALETTE.goldBright : '#78baf8';
    ctx.beginPath();
    ctx.moveTo(cc.x, floatY - 24);
    ctx.lineTo(cc.x + 15, floatY);
    ctx.lineTo(cc.x, floatY + 20);
    ctx.lineTo(cc.x - 15, floatY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = '700 11.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = cc.activated ? PALETTE.goldBright : PALETTE.silverBright;
    ctx.fillText(cc.activated ? 'Central Crystal Awakened Ã¢Å“â€œ' : 'Central Crystal', cc.x, cc.y - 36);

    ctx.restore();
  }

  function renderSanctuaryScenery(ctx) {
    const t = runtime.ambientTime;
    const lens = currentLevel.lens;
    const stageGlow = (sanctuaryState.ancientSolved ? 0.2 : 0) +
      (sanctuaryState.chamberSolved ? 0.25 : 0) +
      (sanctuaryState.gate2Open ? 0.2 : 0) +
      (sanctuaryState.centralAltar.activated ? 0.35 : 0);
    const finaleBoost = sanctuaryState.finaleBurst || 0;

    ctx.save();

    // Celestial twilight aurora ribbons arching above the sanctuary
    const aurora = ctx.createLinearGradient(0, 60, WORLD_WIDTH, 280);
    aurora.addColorStop(0, 'rgba(99, 216, 203, ' + (0.08 + stageGlow * 0.1 + finaleBoost * 0.14).toFixed(2) + ')');
    aurora.addColorStop(0.5, 'rgba(244, 195, 92, ' + (0.09 + stageGlow * 0.12 + finaleBoost * 0.16).toFixed(2) + ')');
    aurora.addColorStop(1, 'rgba(233, 241, 250, ' + (0.06 + stageGlow * 0.1 + finaleBoost * 0.15).toFixed(2) + ')');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 170);
    for (let x = 0; x <= WORLD_WIDTH; x += 64) {
      const y = 138 + Math.sin(x * 0.0055 + t * 0.55) * 32 + Math.cos(x * 0.009 - t * 0.4) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(WORLD_WIDTH, 285);
    ctx.lineTo(0, 285);
    ctx.closePath();
    ctx.fill();

    // Distant celestial temple arches & floating stone obelisks
    const arches = [
      { x: 255, w: 190, topY: 145 },
      { x: 640, w: 260, topY: 112 },
      { x: 1015, w: 220, topY: 98 }
    ];
    for (let i = 0; i < arches.length; i++) {
      const a = arches[i];
      ctx.strokeStyle = 'rgba(182, 232, 248, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(a.x, a.topY + a.w * 0.48, a.w * 0.48, Math.PI, 0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 195, 92, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(a.x, a.topY + a.w * 0.48, a.w * 0.48 + 9, Math.PI, 0);
      ctx.stroke();

      // Pillar silhouettes descending toward horizon
      ctx.fillStyle = 'rgba(10, 22, 44, 0.55)';
      ctx.fillRect(a.x - a.w * 0.48 - 6, a.topY + a.w * 0.48, 12, 590 - (a.topY + a.w * 0.48));
      ctx.fillRect(a.x + a.w * 0.48 - 6, a.topY + a.w * 0.48, 12, 590 - (a.topY + a.w * 0.48));
    }

    // Floating musical rune medallions gently orbiting the sanctuary halls
    const runes = [
      { x: 145, y: 175, glyph: 'Ã°Ââ€žÅ¾' },
      { x: 400, y: 120, glyph: 'Ã¢â„¢Â«' },
      { x: 640, y: 92, glyph: 'Ã¢â„¢Âª' },
      { x: 855, y: 128, glyph: 'Ã¢â„¢Â«' },
      { x: 1140, y: 195, glyph: 'Ã¢â„¢Âª' }
    ];
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < runes.length; i++) {
      const r = runes[i];
      const ry = r.y + Math.sin(t * 1.4 + i * 1.1) * 5;
      const alpha = 0.25 + stageGlow * 0.35 + finaleBoost * 0.35;
      ctx.fillStyle = i % 2 === 0
        ? 'rgba(244, 195, 92, ' + Math.min(0.88, alpha).toFixed(2) + ')'
        : 'rgba(99, 216, 203, ' + Math.min(0.88, alpha).toFixed(2) + ')';
      ctx.fillText(r.glyph, r.x, ry);
    }

    // Magnificent Central Resonance Tower (around lens x: 1015, y: 120)
    const tx = lens.x;
    const ty = lens.y;
    const towerAura = ctx.createRadialGradient(tx, ty, 12, tx, ty, 210 + finaleBoost * 110);
    towerAura.addColorStop(0, 'rgba(255, 248, 224, ' + Math.min(0.95, 0.35 + stageGlow * 0.3 + finaleBoost * 0.35).toFixed(2) + ')');
    towerAura.addColorStop(0.45, 'rgba(99, 216, 203, ' + Math.min(0.75, 0.14 + stageGlow * 0.18 + finaleBoost * 0.22).toFixed(2) + ')');
    towerAura.addColorStop(1, 'rgba(10, 24, 52, 0)');
    ctx.fillStyle = towerAura;
    ctx.beginPath();
    ctx.arc(tx, ty, 210 + finaleBoost * 110, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping golden-cyan victory radiance beams during Finale awakening
    if (sanctuaryState.isSolved || finaleBoost > 0.05) {
      ctx.save();
      ctx.translate(tx, ty);
      const rayStrength = Math.min(0.55, 0.2 + finaleBoost * 0.35);
      for (let r = 0; r < 6; r++) {
        ctx.save();
        ctx.rotate(t * 0.22 + (r * Math.PI) / 3);
        const rayGrad = ctx.createLinearGradient(0, 0, 760, 0);
        rayGrad.addColorStop(0, r % 2 === 0 ? 'rgba(255, 240, 190, ' + rayStrength.toFixed(2) + ')' : 'rgba(99, 216, 203, ' + rayStrength.toFixed(2) + ')');
        rayGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(760, -78);
        ctx.lineTo(760, 78);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Tower marble spire silhouette & illuminated filigree windows
    const spireGrad = ctx.createLinearGradient(tx - 65, ty, tx + 65, 590);
    spireGrad.addColorStop(0, '#274268');
    spireGrad.addColorStop(0.5, '#162947');
    spireGrad.addColorStop(1, '#0b162a');
    ctx.fillStyle = spireGrad;
    ctx.beginPath();
    ctx.moveTo(tx - 42, ty + 28);
    ctx.lineTo(tx + 42, ty + 28);
    ctx.lineTo(tx + 74, 590);
    ctx.lineTo(tx - 74, 590);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 195, 92, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Glowing tower vertical harmonic slits
    for (let wy = ty + 85; wy <= 485; wy += 95) {
      drawRoundedRect(ctx, tx - 9, wy, 18, 36, 9);
      ctx.fillStyle = (sanctuaryState.isSolved || stageGlow > 0.35)
        ? 'rgba(255, 232, 165, 0.72)'
        : 'rgba(99, 216, 203, 0.35)';
      ctx.fill();
    }

    // Concentric rotating celestial astrolabe rings around tower core
    ctx.strokeStyle = 'rgba(255, 232, 165, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(t * 0.38);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 22, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-t * 0.72);
    ctx.strokeStyle = 'rgba(99, 216, 203, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 19, -0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    renderBeaconPrism(ctx, lens, stageGlow);
    ctx.restore();
  }

  function renderSanctuaryMechanisms(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // 1. Stage 1 Ã¢â‚¬â€œ Three Giant Suspended Ancient Bells (C4 Ã‚Â· E4 Ã‚Â· B4)
    for (let i = 0; i < sanctuaryState.ancientBells.length; i++) {
      const ab = sanctuaryState.ancientBells[i];
      const glowR = ab.awakened ? 46 : 26;
      const g = ctx.createRadialGradient(ab.x, ab.y, 4, ab.x, ab.y, glowR);
      g.addColorStop(0, ab.awakened ? 'rgba(255, 240, 185, 0.85)' : 'rgba(99, 216, 203, 0.34)');
      g.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ab.x, ab.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Suspension chain from upper celestial vault
      ctx.strokeStyle = 'rgba(244, 195, 92, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ab.x, 42);
      ctx.lineTo(ab.x, ab.y - 22);
      ctx.stroke();

      // Ancient Bell silhouette
      const sway = Math.sin(t * 1.3 + i) * 0.04;
      ctx.save();
      ctx.translate(ab.x, ab.y - 16);
      ctx.rotate(sway);
      ctx.fillStyle = ab.awakened ? '#f4c35c' : '#26425f';
      ctx.strokeStyle = ab.awakened ? '#ffffff' : '#63d8cb';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-16, 26);
      ctx.quadraticCurveTo(-13, 0, 0, -4);
      ctx.quadraticCurveTo(13, 0, 16, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.font = '700 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ab.awakened ? PALETTE.goldBright : '#9fece4';
      ctx.fillText(ab.label + (ab.awakened ? ' Ã¢Å“â€œ' : ''), ab.x, ab.y + 30);
    }

    // 2. Stage 2 Ã¢â‚¬â€œ Harmonic Chamber Choir Halo (x: 490..640, y: 245)
    ctx.save();
    drawRoundedRect(ctx, 490, 245, 150, 32, 8);
    ctx.fillStyle = 'rgba(8, 18, 36, 0.78)';
    ctx.fill();
    ctx.strokeStyle = sanctuaryState.chamberSolved ? PALETTE.goldBright : 'rgba(120, 186, 248, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = '700 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = sanctuaryState.chamberSolved ? PALETTE.goldBright : '#9fc2db';
    ctx.fillText(sanctuaryState.chamberSolved ? 'Harmonic Chamber Ã¢Å“â€œ' : 'Chamber: C4 E4 G4 B4', 565, 259);
    for (let ci = 0; ci < sanctuaryState.chamberNotes.length; ci++) {
      const n = sanctuaryState.chamberNotes[ci];
      const lit = sanctuaryState.chamberSolved || sanctuaryState.chamberRegistered.indexOf(n) !== -1;
      ctx.fillStyle = lit ? PALETTE.goldBright : 'rgba(159, 178, 199, 0.25)';
      ctx.beginPath();
      ctx.arc(529 + ci * 24, 269, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Stage 1 & 3 Ã¢â‚¬â€œ Magical Sky Bridges
    const bridges = [
      { rect: sanctuaryState.bridge1Rect, open: sanctuaryState.gate1Open, anim: sanctuaryState.gate1Anim },
      { rect: sanctuaryState.bridge2Rect, open: sanctuaryState.gate2Open, anim: sanctuaryState.gate2Anim }
    ];
    for (let bi = 0; bi < bridges.length; bi++) {
      const b = bridges[bi];
      if (!b.open || b.anim <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.anim);
      const bGrad = ctx.createLinearGradient(b.rect.x, b.rect.y, b.rect.x + b.rect.width, b.rect.y);
      bGrad.addColorStop(0, '#63d8cb');
      bGrad.addColorStop(0.5, '#ffe8a5');
      bGrad.addColorStop(1, '#63d8cb');
      ctx.fillStyle = bGrad;
      ctx.fillRect(b.rect.x, b.rect.y, b.rect.width * b.anim, b.rect.height);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(b.rect.x, b.rect.y, b.rect.width * b.anim, b.rect.height);
      ctx.restore();
    }

    // 4. Resonance Gate I & II
    const resGates = [
      { rect: sanctuaryState.gate1Rect, open: sanctuaryState.gate1Open, anim: sanctuaryState.gate1Anim, label: 'Gate I Ã‚Â· C4 E4 B4' },
      { rect: sanctuaryState.gate2Rect, open: sanctuaryState.gate2Open, anim: sanctuaryState.gate2Anim, label: 'Gate II Ã‚Â· D4 G4 E4' }
    ];
    for (let gi = 0; gi < resGates.length; gi++) {
      const rg = resGates[gi];
      const lift = rg.anim * 235;
      const drawH = Math.max(22, rg.rect.height - lift);
      ctx.fillStyle = '#10223b';
      ctx.fillRect(rg.rect.x, rg.rect.y, rg.rect.width, drawH);
      ctx.strokeStyle = rg.open ? PALETTE.goldBright : '#63d8cb';
      ctx.lineWidth = 2;
      ctx.strokeRect(rg.rect.x, rg.rect.y, rg.rect.width, drawH);
      if (!rg.open) {
        ctx.font = '700 10.5px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ff5eb';
        ctx.fillText(rg.label, rg.rect.x + rg.rect.width * 0.5, rg.rect.y - 10);
      }
    }

    // 5. Stage 4 Ã¢â‚¬â€œ Central Resonance Altar at base of Central Tower (1055, 540)
    const ca = sanctuaryState.centralAltar;
    const cGlowR = ca.activated ? 95 : 42;
    const cGlow = ctx.createRadialGradient(ca.x, ca.y, 6, ca.x, ca.y, cGlowR);
    cGlow.addColorStop(0, ca.activated ? 'rgba(255, 246, 210, 0.95)' : 'rgba(99, 216, 203, 0.45)');
    cGlow.addColorStop(0.55, ca.activated ? 'rgba(99, 216, 203, 0.45)' : 'rgba(244, 195, 92, 0.15)');
    cGlow.addColorStop(1, 'rgba(99, 216, 203, 0)');
    ctx.fillStyle = cGlow;
    ctx.beginPath();
    ctx.arc(ca.x, ca.y, cGlowR, 0, Math.PI * 2);
    ctx.fill();

    // Marble pedestal
    ctx.fillStyle = '#1b304d';
    ctx.fillRect(ca.x - 24, ca.y + 20, 48, 30);
    ctx.strokeStyle = ca.activated ? PALETTE.goldBright : '#63d8cb';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(ca.x - 24, ca.y + 20, 48, 30);

    // Floating Celestial Prism Core
    const bobY = ca.y - 4 + Math.sin(t * 2.2) * 4;
    ctx.fillStyle = ca.activated ? '#fff7dc' : '#8eeae0';
    ctx.beginPath();
    ctx.moveTo(ca.x, bobY - 22);
    ctx.lineTo(ca.x + 15, bobY);
    ctx.lineTo(ca.x, bobY + 18);
    ctx.lineTo(ca.x - 15, bobY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldWarm;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ca.activated ? PALETTE.goldBright : PALETTE.silverBright;
    ctx.fillText(ca.activated ? 'Final Resonance Lit Ã¢Å“â€œ' : 'Central Resonance Altar', ca.x, ca.y - 34);

    ctx.restore();
  }

  function renderShadowScenery(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // Distant Eclipse Moon & violet corona portal in the Shadow Realm sky
    const ex = 640;
    const ey = 140;
    const corona = ctx.createRadialGradient(ex, ey, 14, ex, ey, 170);
    corona.addColorStop(0, shadowState.isSolved ? 'rgba(99, 216, 203, 0.48)' : 'rgba(183, 152, 248, 0.36)');
    corona.addColorStop(0.45, 'rgba(72, 48, 142, 0.22)');
    corona.addColorStop(1, 'rgba(14, 9, 32, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(ex, ey, 170, 0, Math.PI * 2);
    ctx.fill();

    // Eclipse ring & dark inner core
    ctx.strokeStyle = shadowState.isSolved ? 'rgba(255, 232, 165, 0.78)' : 'rgba(183, 152, 248, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ex, ey, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#090418';
    ctx.beginPath();
    ctx.arc(ex, ey, 31, 0, Math.PI * 2);
    ctx.fill();

    // Distant shattered ancient ruin silhouettes & floating monoliths
    const pillars = [
      { x: 180, y: 245, w: 32, h: 120 },
      { x: 380, y: 175, w: 26, h: 145 },
      { x: 755, y: 185, w: 28, h: 135 },
      { x: 965, y: 140, w: 34, h: 155 },
      { x: 1125, y: 225, w: 28, h: 115 }
    ];
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i];
      const bob = Math.sin(t * 0.8 + i * 1.4) * 5;
      ctx.fillStyle = 'rgba(20, 12, 44, 0.75)';
      ctx.fillRect(p.x, p.y + bob, p.w, p.h);
      ctx.strokeStyle = 'rgba(130, 110, 210, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p.x, p.y + bob, p.w, p.h);

      // Glowing silver-blue rune notch on floating ruin
      ctx.fillStyle = i % 2 === 0 ? 'rgba(99, 216, 203, 0.5)' : 'rgba(183, 152, 248, 0.5)';
      ctx.fillRect(p.x + p.w * 0.5 - 3, p.y + bob + 22, 6, 16);
    }

    // Distant floating background islands with purple & blue crystal roots
    const islands = [
      { x: 258, y: 514, w: 120 },
      { x: 558, y: 410, w: 120 },
      { x: 895, y: 404, w: 120 }
    ];
    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      ctx.fillStyle = '#150d30';
      ctx.beginPath();
      ctx.moveTo(isl.x - isl.w * 0.45, isl.y);
      ctx.lineTo(isl.x + isl.w * 0.45, isl.y);
      ctx.lineTo(isl.x + isl.w * 0.14, isl.y + 42);
      ctx.lineTo(isl.x - isl.w * 0.18, isl.y + 34);
      ctx.closePath();
      ctx.fill();

      // Hanging glowing crystal root tip
      ctx.fillStyle = i === 1 ? '#63d8cb' : '#9e7ff5';
      ctx.beginPath();
      ctx.moveTo(isl.x - 7, isl.y + 36);
      ctx.lineTo(isl.x, isl.y + 62);
      ctx.lineTo(isl.x + 7, isl.y + 36);
      ctx.closePath();
      ctx.fill();
    }

    // West Eclipse Emitter Spire at shadowState.emitter (122, 185)
    const em = shadowState.emitter;
    const emGrad = ctx.createRadialGradient(em.x, em.y, 4, em.x, em.y, 58);
    emGrad.addColorStop(0, 'rgba(226, 244, 255, 0.9)');
    emGrad.addColorStop(0.5, 'rgba(99, 216, 203, 0.35)');
    emGrad.addColorStop(1, 'rgba(99, 216, 203, 0)');
    ctx.fillStyle = emGrad;
    ctx.beginPath();
    ctx.arc(em.x, em.y, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b113a';
    ctx.fillRect(em.x - 16, em.y + 18, 32, 372);
    ctx.strokeStyle = 'rgba(183, 152, 248, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(em.x - 16, em.y + 18, 32, 372);

    ctx.fillStyle = '#9ff5eb';
    ctx.beginPath();
    ctx.arc(em.x, em.y, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9e8ff';
    ctx.fillText('Light Source', em.x, em.y - 22);

    ctx.restore();
  }

  function renderShadowMist(ctx) {
    ctx.save();
    for (let i = 0; i < shadowState.mistBands.length; i++) {
      const m = shadowState.mistBands[i];
      const grad = ctx.createRadialGradient(m.x, m.y, 12, m.x, m.y, m.width * 0.5);
      grad.addColorStop(0, 'rgba(116, 76, 186, ' + m.alpha.toFixed(2) + ')');
      grad.addColorStop(0.6, 'rgba(42, 28, 92, ' + (m.alpha * 0.55).toFixed(2) + ')');
      grad.addColorStop(1, 'rgba(14, 9, 32, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.width * 0.5, m.height * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderShadowMechanisms(ctx) {
    const t = runtime.ambientTime;
    ctx.save();

    // 1. Shadow Barriers I & II (dissolve smoothly when illuminated)
    const barriers = [
      { rect: shadowState.barrier1, open: shadowState.barrier1Open, anim: shadowState.barrier1Anim, label: 'Shadow Barrier I Ã‚Â· Align Mirror I' },
      { rect: shadowState.barrier2, open: shadowState.barrier2Open, anim: shadowState.barrier2Anim, label: 'Shadow Barrier II Ã‚Â· Align Mirror II' }
    ];
    for (let bi = 0; bi < barriers.length; bi++) {
      const b = barriers[bi];
      const alpha = Math.max(0, 1 - b.anim);
      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      const bGrad = ctx.createLinearGradient(b.rect.x, b.rect.y, b.rect.x + b.rect.width, b.rect.y);
      bGrad.addColorStop(0, '#160930');
      bGrad.addColorStop(0.5, '#3b1e6e');
      bGrad.addColorStop(1, '#160930');
      ctx.fillStyle = bGrad;
      ctx.fillRect(b.rect.x, b.rect.y, b.rect.width, b.rect.height);

      ctx.strokeStyle = b.open ? '#63d8cb' : '#b798f8';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.rect.x, b.rect.y, b.rect.width, b.rect.height);

      // Rising shadowy wisps inside barrier
      ctx.fillStyle = 'rgba(183, 152, 248, 0.45)';
      for (let k = 0; k < 4; k++) {
        const wy = b.rect.y + ((b.rect.height - (t * 65 + k * 75) % b.rect.height));
        ctx.beginPath();
        ctx.arc(b.rect.x + b.rect.width * 0.5, wy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!b.open) {
        ctx.font = '700 10.5px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d7c8ff';
        ctx.fillText(b.label, b.rect.x + b.rect.width * 0.5, b.rect.y - 10);
      }
      ctx.restore();
    }

    // 2. Hidden Runes (revealed when light beams reach their mirror)
    for (let ri = 0; ri < shadowState.runes.length; ri++) {
      const r = shadowState.runes[ri];
      const glowAlpha = r.revealed ? (0.75 + 0.25 * Math.sin(t * 3 + ri)) : 0.12;
      ctx.save();
      if (r.revealed) {
        const rg = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, 34);
        rg.addColorStop(0, 'rgba(99, 216, 203, 0.55)');
        rg.addColorStop(1, 'rgba(99, 216, 203, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '700 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = r.revealed ? 'rgba(233, 241, 250, ' + glowAlpha.toFixed(2) + ')' : 'rgba(137, 160, 184, 0.16)';
      ctx.fillText(r.glyph + ' ' + r.label, r.x, r.y);
      ctx.restore();
    }

    // 3. Three Ancient Light Seals (unique geometric forms + corruption/restored glow)
    for (let si = 0; si < shadowState.seals.length; si++) {
      const seal = shadowState.seals[si];
      const isHovered = shadowState.hoveredSealId === seal.id;
      const isNearby = shadowState.nearbySealId === seal.id;
      const glowR = seal.restored ? 54 : (seal.illuminated ? 40 : 24);
      const sg = ctx.createRadialGradient(seal.x, seal.y, 4, seal.x, seal.y, glowR);
      if (seal.restored) {
        sg.addColorStop(0, 'rgba(255, 240, 185, 0.92)');
        sg.addColorStop(0.55, 'rgba(99, 216, 203, 0.48)');
        sg.addColorStop(1, 'rgba(99, 216, 203, 0)');
      } else if (seal.illuminated) {
        sg.addColorStop(0, 'rgba(99, 216, 203, 0.72)');
        sg.addColorStop(0.6, 'rgba(183, 152, 248, 0.25)');
        sg.addColorStop(1, 'rgba(183, 152, 248, 0)');
      } else {
        sg.addColorStop(0, 'rgba(142, 82, 214, 0.45)');
        sg.addColorStop(1, 'rgba(20, 10, 42, 0)');
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(seal.x, seal.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Seal stone base pedestal
      ctx.fillStyle = '#1b1138';
      ctx.fillRect(seal.x - 18, seal.y + 18, 36, 30);
      ctx.strokeStyle = seal.restored ? PALETTE.goldWarm : (seal.illuminated ? '#63d8cb' : '#6c4fa3');
      ctx.lineWidth = (isHovered || isNearby) ? 2.2 : 1.4;
      ctx.strokeRect(seal.x - 18, seal.y + 18, 36, 30);

      // Unique emblem per Light Seal variant
      ctx.save();
      ctx.translate(seal.x, seal.y - 2);
      ctx.rotate(seal.restored ? t * 0.45 : -t * 0.35);
      ctx.strokeStyle = seal.restored ? PALETTE.goldBright : (seal.illuminated ? '#9ff5eb' : '#9c78d6');
      ctx.fillStyle = seal.restored ? PALETTE.goldBright : (seal.illuminated ? '#63d8cb' : '#4a2e7a');
      ctx.lineWidth = 1.8;

      if (seal.variant === 'sunburst') {
        // 8-ray Sunburst seal
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (Math.PI * 2 * k) / 8;
          ctx.moveTo(Math.cos(ang) * 7, Math.sin(ang) * 7);
          ctx.lineTo(Math.cos(ang) * 18, Math.sin(ang) * 18);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (seal.variant === 'crescent') {
        // Twin-crescent veil seal
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-3, 0, 11, -Math.PI * 0.7, Math.PI * 0.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(2, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 4-point Astral Star seal
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(6, -6);
        ctx.lineTo(19, 0);
        ctx.lineTo(6, 6);
        ctx.lineTo(0, 19);
        ctx.lineTo(-6, 6);
        ctx.lineTo(-19, 0);
        ctx.lineTo(-6, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      ctx.font = '700 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = seal.restored ? PALETTE.goldBright : (seal.illuminated ? '#9ff5eb' : '#bfa7f2');
      ctx.fillText(
        seal.shortLabel + (seal.restored ? ' Ã‚Â· Restored Ã¢Å“â€œ' : (seal.illuminated ? ' Ã‚Â· Click / E' : ' Ã‚Â· Corrupted')),
        seal.x,
        seal.y + 62
      );
    }

    // 4. Patrolling Shadow Wraiths
    for (let wi = 0; wi < shadowState.wraiths.length; wi++) {
      const w = shadowState.wraiths[wi];
      if (w.fade <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = w.fade;
      const hover = Math.sin(t * 4.2 + wi * 2.1) * 4;
      const wy = w.y + hover;

      const wg = ctx.createRadialGradient(w.x, wy, 2, w.x, wy, 28);
      wg.addColorStop(0, 'rgba(142, 74, 219, 0.72)');
      wg.addColorStop(1, 'rgba(16, 8, 36, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(w.x, wy, 28, 0, Math.PI * 2);
      ctx.fill();

      // Shadow cloak body
      ctx.fillStyle = '#0e071f';
      ctx.strokeStyle = '#9e7ff5';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(w.x, wy - 4, 13, Math.PI, 0);
      ctx.lineTo(w.x + 14, wy + 14);
      ctx.lineTo(w.x + 5, wy + 9);
      ctx.lineTo(w.x, wy + 15);
      ctx.lineTo(w.x - 5, wy + 9);
      ctx.lineTo(w.x - 14, wy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing violet/silver eyes
      ctx.fillStyle = '#9ff5eb';
      ctx.beginPath();
      ctx.arc(w.x - 4, wy - 4, 2.2, 0, Math.PI * 2);
      ctx.arc(w.x + 4, wy - 4, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  function renderShadowPuzzle(ctx) {
    const mirrors = shadowState.mirrors;
    const em = shadowState.emitter;
    if (!mirrors || mirrors.length === 0) return;

    // 1. Light Source -> Mirror I
    renderRefractionBeamSegment(ctx, em.x, em.y, mirrors[0].x, mirrors[0].y, true);

    // 2. Mirror light rays + Rune / Seal illumination filaments
    for (let i = 0; i < mirrors.length; i++) {
      const m = mirrors[i];
      const nextTarget = i < mirrors.length - 1 ? mirrors[i + 1] : shadowState.seals[2];
      const isAligned = m.angleIndex === m.targetAngleIndex && Math.abs(m.currentAngle - m.targetAngle) < 0.08;

      if (m.lit && isAligned) {
        renderRefractionBeamSegment(ctx, m.x, m.y, nextTarget.x, nextTarget.y, true);
        if (i < shadowState.seals.length && i < 2) {
          // Downward beam illuminating the sector's Hidden Rune & Light Seal
          renderRefractionBeamSegment(ctx, m.x, m.y, shadowState.seals[i].x, shadowState.seals[i].y, true);
        }
      } else if (m.lit) {
        const rayLen = 210;
        const rx = m.x + Math.cos(m.currentAngle) * rayLen;
        const ry = m.y + Math.sin(m.currentAngle) * rayLen;
        const rGrad = ctx.createLinearGradient(m.x, m.y, rx, ry);
        rGrad.addColorStop(0, 'rgba(183, 240, 255, 0.8)');
        rGrad.addColorStop(0.6, 'rgba(158, 127, 245, 0.42)');
        rGrad.addColorStop(1, 'rgba(158, 127, 245, 0)');
        ctx.save();
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(rx, ry);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(158, 127, 245, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + Math.cos(m.currentAngle) * 125, m.y + Math.sin(m.currentAngle) * 125);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Render rotatable Magical Light Mirrors on Shadow pedestals
    for (let i = 0; i < mirrors.length; i++) {
      const m = mirrors[i];
      const isNearby = playerStatus.nearbyCrystalId === m.id;
      const isHovered = shadowState.hoveredMirrorId === m.id;
      const isAligned = m.angleIndex === m.targetAngleIndex;

      ctx.save();
      ctx.fillStyle = '#1b1138';
      ctx.strokeStyle = 'rgba(183, 152, 248, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.x - 14, m.y + 48);
      ctx.lineTo(m.x - 8, m.y + 18);
      ctx.lineTo(m.x + 8, m.y + 18);
      ctx.lineTo(m.x + 14, m.y + 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const haloR = m.radius + 14 + m.pulse * 12;
      const hg = ctx.createRadialGradient(m.x, m.y, 3, m.x, m.y, haloR);
      if (m.lit && isAligned) {
        hg.addColorStop(0, 'rgba(255, 240, 185, 0.6)');
        hg.addColorStop(0.55, 'rgba(99, 216, 203, 0.3)');
        hg.addColorStop(1, 'rgba(99, 216, 203, 0)');
      } else {
        hg.addColorStop(0, 'rgba(158, 127, 245, 0.42)');
        hg.addColorStop(1, 'rgba(158, 127, 245, 0)');
      }
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(m.x, m.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.currentAngle);
      ctx.fillStyle = m.lit && isAligned ? '#d7f9f5' : '#b798f8';
      ctx.strokeStyle = (isNearby || isHovered) ? PALETTE.goldBright : '#e9f1fa';
      ctx.lineWidth = (isNearby || isHovered) ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.moveTo(-22, -5);
      ctx.lineTo(22, -5);
      ctx.lineTo(16, 6);
      ctx.lineTo(-16, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.font = '700 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isAligned ? PALETTE.goldBright : '#c9d9f0';
      ctx.fillText(m.label + (isAligned ? ' Ã¢Å“â€œ' : ''), m.x, m.y - 32);
      ctx.restore();
    }
  }

  function renderCollectibles(ctx) {
    if (!runtime.collectibles || runtime.collectibles.length === 0) return;
    const t = runtime.ambientTime;
    for (let i = 0; i < runtime.collectibles.length; i++) {
      const col = runtime.collectibles[i];
      if (col.collected) continue;
      const hoverY = col.y + Math.sin(t * 2.5 + i * 1.3) * 4;

      ctx.save();
      const glow = ctx.createRadialGradient(col.x, hoverY, 2, col.x, hoverY, 24);
      glow.addColorStop(0, 'rgba(255, 232, 165, 0.72)');
      glow.addColorStop(0.55, 'rgba(99, 216, 203, 0.28)');
      glow.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(col.x, hoverY, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.moveTo(col.x, hoverY - 11);
      ctx.lineTo(col.x + 9, hoverY);
      ctx.lineTo(col.x, hoverY + 11);
      ctx.lineTo(col.x - 9, hoverY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#63d8cb';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.font = '600 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 232, 165, 0.9)';
      ctx.fillText(col.label, col.x, hoverY - 16);
      ctx.restore();
    }
  }

  function renderGate(ctx) {
    const g = gateStatus;
    const cx = g.x + g.width * 0.5;
    const cy = g.y + g.height * 0.5;
    const isResonating = g.lockState === 'resonating';
    const isUnlocked = g.lockState === 'unlocked';

    // Outer ambient cyan + gold aura when resonating or unlocked
    if (isResonating || isUnlocked) {
      const auraStrength = isUnlocked ? 0.32 + g.openProgress * 0.38 : 0.35 + 0.15 * Math.sin(runtime.ambientTime * 10);
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 92);
      aura.addColorStop(0, 'rgba(255, 232, 165, ' + (auraStrength * 0.55).toFixed(2) + ')');
      aura.addColorStop(0.55, 'rgba(99, 216, 203, ' + (auraStrength * 0.4).toFixed(2) + ')');
      aura.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fill();
    }

    // Arch frame
    ctx.fillStyle = '#0e1a29';
    ctx.strokeStyle = isUnlocked ? PALETTE.goldWarm : (isResonating ? '#63d8cb' : PALETTE.silverMuted);
    ctx.lineWidth = 2.5;
    ctx.fillRect(g.x, g.y, g.width, g.height);
    ctx.strokeRect(g.x, g.y, g.width, g.height);

    // Ornate keystone crest & glowing lock sigil
    ctx.fillStyle = isUnlocked ? PALETTE.goldWarm : (isResonating ? '#63d8cb' : PALETTE.stoneTrim);
    ctx.fillRect(g.x - 6, g.y - 8, g.width + 12, 8);

    ctx.save();
    ctx.translate(cx, g.y - 4);
    ctx.fillStyle = isUnlocked ? PALETTE.goldBright : (isResonating ? '#9ff5eb' : '#6c859e');
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Portal glow when unlocking / unlocked
    if (g.openProgress > 0.02) {
      const portalGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, g.height * 0.72);
      portalGrad.addColorStop(0, 'rgba(255, 240, 190, ' + (0.88 * g.openProgress).toFixed(2) + ')');
      portalGrad.addColorStop(0.42, 'rgba(244, 195, 92, ' + (0.48 * g.openProgress).toFixed(2) + ')');
      portalGrad.addColorStop(0.78, 'rgba(99, 216, 203, ' + (0.36 * g.openProgress).toFixed(2) + ')');
      portalGrad.addColorStop(1, 'rgba(99, 216, 203, 0)');
      ctx.fillStyle = portalGrad;
      ctx.fillRect(g.x + 3, g.y + 3, g.width - 6, g.height - 6);

      // Ascending golden-cyan portal shimmer ribbons
      ctx.save();
      ctx.beginPath();
      ctx.rect(g.x + 4, g.y + 4, g.width - 8, g.height - 8);
      ctx.clip();
      for (let s = 0; s < 3; s++) {
        const sx = g.x + 16 + s * 18 + Math.sin(runtime.ambientTime * 2.5 + s) * 4;
        ctx.strokeStyle = s === 1
          ? 'rgba(255, 236, 178, ' + (0.5 * g.openProgress).toFixed(2) + ')'
          : 'rgba(99, 216, 203, ' + (0.42 * g.openProgress).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, g.y + g.height);
        ctx.lineTo(sx, g.y + 10);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Retracting gate seal bars (fade and lift upward as openProgress -> 1)
    if (g.openProgress < 0.98) {
      const barAlpha = Math.max(0, 1 - g.openProgress);
      const retractOffset = g.openProgress * (g.height - 14);
      const jitterX = isResonating ? Math.sin(runtime.ambientTime * 48) * 1.1 : 0;

      ctx.save();
      ctx.beginPath();
      ctx.rect(g.x + 2, g.y + 2, g.width - 4, g.height - 4);
      ctx.clip();
      ctx.strokeStyle = isResonating
        ? 'rgba(99, 216, 203, ' + (0.75 * barAlpha).toFixed(2) + ')'
        : 'rgba(137, 160, 184, ' + (0.46 * barAlpha).toFixed(2) + ')';
      ctx.lineWidth = 2.2;
      for (let bx = g.x + 17; bx < g.x + g.width - 8; bx += 17) {
        ctx.beginPath();
        ctx.moveTo(bx + jitterX, g.y + 4);
        ctx.lineTo(bx + jitterX, g.y + g.height - 4 - retractOffset);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderBells(ctx) {
    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      const isNearby = playerStatus.nearbyBellId === b.id;
      const isHovered = carillonState.hoveredBellId === b.id;
      const isSelected = carillonState.selectedBellId === b.id;
      const scale = b.scale || 1;

      // Halo glow for selected, hovered, active, or struck bells
      const haloStrength = b.pulse > 0.05
        ? 0.52 * b.pulse
        : (isHovered ? 0.36 : (isSelected ? 0.28 : (b.activated ? 0.28 : 0.1)));
      const haloRadius = (b.radius + 18 + b.pulse * 14) * scale;
      const halo = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, haloRadius);
      halo.addColorStop(0, hexToRgba(b.color, haloStrength));
      halo.addColorStop(1, hexToRgba(b.color, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(b.x, b.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Clear selection / hover / registered chord ring
      if (b.registered) {
        ctx.save();
        ctx.strokeStyle = hexToRgba(b.color, 0.92);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(b.x, b.y + 2, (b.radius + 16) * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (isSelected || isHovered || isNearby) {
        ctx.save();
        ctx.translate(b.x, b.y + 2);
        ctx.rotate(runtime.ambientTime * 0.6);
        ctx.strokeStyle = isHovered || isNearby ? PALETTE.goldBright : hexToRgba(b.color, 0.85);
        ctx.lineWidth = isHovered ? 2 : 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, (b.radius + 11) * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bronze/silver arched support yoke down to the ledge below
      const yokeSpan = 18 * scale;
      const yokeTop = b.y - b.radius * scale - 10;
      ctx.strokeStyle = isSelected || isHovered ? 'rgba(244, 195, 92, 0.72)' : 'rgba(159, 178, 199, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - yokeSpan, b.y + 34);
      ctx.lineTo(b.x - yokeSpan * 0.78, yokeTop);
      ctx.lineTo(b.x + yokeSpan * 0.78, yokeTop);
      ctx.lineTo(b.x + yokeSpan, b.y + 34);
      ctx.stroke();

      // Harmonic crystal crown on the yoke crossbar
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, yokeTop, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Bell silhouette with pendulum swing + high-frequency metallic vibration
      const vibOffsetX = b.vibration > 0.01 ? Math.sin(runtime.ambientTime * 78 + i) * b.vibration * 2.6 : 0;
      const vibAngle = b.vibration > 0.01 ? Math.cos(runtime.ambientTime * 68) * b.vibration * 0.05 : 0;

      ctx.save();
      ctx.translate(b.x + vibOffsetX, b.y - b.radius * 0.75 * scale);
      ctx.rotate(b.swingAngle + vibAngle);
      ctx.scale(scale, scale);

      const bellGrad = ctx.createLinearGradient(-16, 0, 16, 34);
      if (b.activated || b.pulse > 0.2) {
        bellGrad.addColorStop(0, PALETTE.goldBright);
        bellGrad.addColorStop(0.55, b.color);
        bellGrad.addColorStop(1, '#8c6423');
      } else {
        bellGrad.addColorStop(0, '#6a86a3');
        bellGrad.addColorStop(0.55, '#3b546e');
        bellGrad.addColorStop(1, '#21354a');
      }

      ctx.fillStyle = bellGrad;
      ctx.strokeStyle = isSelected || isHovered || b.activated ? PALETTE.goldBright : PALETTE.silverBright;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.quadraticCurveTo(-15, 22, -21, 34);
      ctx.lineTo(21, 34);
      ctx.quadraticCurveTo(15, 22, 12, 4);
      ctx.quadraticCurveTo(0, -4, -12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tuned resonance band around bell lip
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-17, 29);
      ctx.lineTo(17, 29);
      ctx.stroke();

      // Clapper
      ctx.fillStyle = b.activated || b.pulse > 0.2 ? PALETTE.goldBright : PALETTE.silverBright;
      ctx.beginPath();
      ctx.arc(0, 36, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Hotkey, Roman numeral & musical note badge above bell
      const labelY = yokeTop - 10;
      ctx.textAlign = 'center';
      ctx.font = '700 13px Georgia, serif';
      ctx.fillStyle = b.registered
        ? PALETTE.goldBright
        : (isSelected || isHovered || b.activated ? PALETTE.goldBright : PALETTE.silverBright);
      const regSuffix = b.registered ? ' Ã¢Å“â€œ' : '';
      ctx.fillText('[' + b.hotkey + '] ' + b.label + ' Ã‚Â· ' + b.note + regSuffix, b.x, labelY);

      if (isHovered || isSelected || b.noteFlash > 0.05) {
        ctx.font = '600 11px Segoe UI, sans-serif';
        ctx.fillStyle = hexToRgba(b.color, 0.95);
        ctx.fillText(Math.round(b.frequency) + ' Hz', b.x, b.y + 52);
      }
    }
  }

  function renderPlayer(ctx) {
    const p = playerStatus;
    const bob = p.onGround ? Math.abs(Math.sin(p.walkCycle)) * 2.5 : 0;
    const lean = Math.max(-0.08, Math.min(0.08, p.vx * 0.00024));

    ctx.save();
    ctx.globalAlpha = completionSequence.playerAlpha;
    ctx.translate(p.x + p.width * 0.5, p.y + p.height);
    ctx.scale(p.scaleX, p.scaleY);

    // Ground shadow
    if (p.onGround) {
      ctx.fillStyle = 'rgba(2, 6, 14, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 / p.scaleX, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, -p.height * 0.5 - bob);
    ctx.rotate(lean);

    // Cloak body
    // Cloak body (flashes red on damage or cyan on heal)
    const isDamaged = p.damageFlashTimer > 0;
    const isHealed = p.healFlashTimer > 0;
    ctx.fillStyle = isDamaged ? '#5c242b' : (isHealed ? '#1f4f5c' : PALETTE.playerCloak);
    ctx.strokeStyle = isDamaged ? PALETTE.dangerRed : (isHealed ? '#63d8cb' : PALETTE.playerTrim);
    ctx.lineWidth = (isDamaged || isHealed) ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(10, -8);
    ctx.lineTo(14, p.height * 0.5);
    ctx.lineTo(-14, p.height * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hood / Head
    ctx.fillStyle = '#264b73';
    ctx.beginPath();
    ctx.arc(0, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor / Eye glint
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(p.facing * 4, -14, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Hand lantern
    const lanternX = p.facing * 16;
    const lanternY = 4 + Math.sin(runtime.ambientTime * 4 + p.walkCycle) * 1.2;
    const lanternGlow = ctx.createRadialGradient(lanternX, lanternY, 2, lanternX, lanternY, 26);
    lanternGlow.addColorStop(0, 'rgba(255, 232, 165, 0.72)');
    lanternGlow.addColorStop(1, 'rgba(244, 195, 92, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillRect(lanternX - 3, lanternY - 4, 6, 8);

    ctx.restore();
  }

  function renderEffects(ctx) {
    for (let i = 0; i < runtime.waves.length; i++) {
      const w = runtime.waves[i];
      const alpha = Math.max(0, 1 - w.life / w.maxLife);
      ctx.strokeStyle = w.color;
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < runtime.particles.length; i++) {
      const p = runtime.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < runtime.toasts.length; i++) {
      const t = runtime.toasts[i];
      const alpha = Math.max(0, 1 - t.life / t.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = '600 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.globalAlpha = 1;
    }
  }

  function renderPromptBadge(ctx) {
    if (gameStatus.mode !== 'playing') return;

    // Active / selected note or crystal banner at top-center of stage
    let bannerText = '';
    let bannerBorder = 'rgba(159, 178, 199, 0.35)';
    let bannerColor = PALETTE.silverBright;

    if (shadowState.enabled) {
      const targetMirror = shadowState.mirrors.find(function (m) {
        return m.id === (shadowState.hoveredMirrorId || playerStatus.nearbyCrystalId);
      });
      const targetSeal = shadowState.seals.find(function (s) {
        return s.id === (shadowState.hoveredSealId || shadowState.nearbySealId);
      });
      if (shadowState.isSolved) {
        bannerText = 'Ã¢Å“Â¨ All 3 Light Seals Restored Ã‚Â· Enter the Shadow Gate';
        bannerBorder = 'rgba(244, 195, 92, 0.85)';
        bannerColor = PALETTE.goldBright;
      } else if (targetSeal) {
        bannerText = targetSeal.restored
          ? targetSeal.shortLabel + ' Ã‚Â· Restored Ã¢Å“â€œ'
          : (targetSeal.illuminated ? targetSeal.shortLabel + ' Ã‚Â· Click or [E] to Restore' : targetSeal.shortLabel + ' Ã‚Â· Needs Mirror Light');
        bannerBorder = targetSeal.illuminated ? 'rgba(99, 216, 203, 0.85)' : 'rgba(183, 152, 248, 0.65)';
        bannerColor = targetSeal.restored ? PALETTE.goldBright : '#d7c8ff';
      } else if (targetMirror) {
        const aligned = targetMirror.angleIndex === targetMirror.targetAngleIndex;
        bannerText = targetMirror.label + ' Ã‚Â· ' + (aligned ? 'Aligned Ã¢Å“â€œ' : 'Click or [E] to Rotate');
        bannerBorder = aligned ? 'rgba(244, 195, 92, 0.85)' : 'rgba(99, 216, 203, 0.78)';
        bannerColor = aligned ? PALETTE.goldBright : '#8eeae0';
      } else {
        bannerText = 'Shadow Realm Ã‚Â· Mirrors ' + shadowState.alignedCount + '/3 Ã‚Â· Light Seals ' + shadowState.sealsRestored + '/3';
      }
    } else if (refractionState.enabled) {
      const targetCrystal = refractionState.crystals.find(function (c) {
        return c.id === (carillonState.hoveredCrystalId || playerStatus.nearbyCrystalId);
      });
      if (refractionState.isSolved) {
        bannerText = 'Ã¢Å“Â¨ Refracted Storm Path Complete Ã‚Â· Storm Receiver Charged';
        bannerBorder = 'rgba(244, 195, 92, 0.85)';
        bannerColor = PALETTE.goldBright;
      } else if (targetCrystal) {
        const aligned = targetCrystal.angleIndex === targetCrystal.targetAngleIndex;
        bannerText = targetCrystal.label + ' Ã‚Â· ' + (aligned ? 'Aligned Ã¢Å“â€œ' : 'Click or [E] to Rotate');
        bannerBorder = aligned ? 'rgba(244, 195, 92, 0.85)' : 'rgba(99, 216, 203, 0.78)';
        bannerColor = aligned ? PALETTE.goldBright : '#8eeae0';
      } else {
        bannerText = 'Light Refraction Path: ' + refractionState.alignedCount + ' / ' + refractionState.crystals.length + ' Prisms Aligned';
      }
    } else {
      const selectedBell = bellStates.find(function (b) {
        return b.id === (carillonState.hoveredBellId || carillonState.selectedBellId);
      });
      const showActive = carillonState.activeNote.timer > 0 && carillonState.activeNote.note;
      bannerText = showActive
        ? 'Ã¢â„¢Âª Resonating: ' + carillonState.activeNote.label + ' Ã‚Â· ' + carillonState.activeNote.note + ' (' + Math.round(carillonState.activeNote.frequency) + ' Hz)'
        : (selectedBell ? 'Selected Bell: [' + selectedBell.hotkey + '] ' + selectedBell.label + ' Ã‚Â· ' + selectedBell.note + ' (' + Math.round(selectedBell.frequency) + ' Hz)' : '');
      if (showActive) {
        bannerBorder = hexToRgba(carillonState.activeNote.color, 0.85);
        bannerColor = carillonState.activeNote.color;
      }
    }

    if (bannerText) {
      ctx.font = '600 12px Segoe UI, sans-serif';
      const bw = ctx.measureText(bannerText).width + 26;
      const bh = 26;
      const bxBanner = WORLD_WIDTH * 0.5 - bw * 0.5;
      const byBanner = 16;
      drawRoundedRect(ctx, bxBanner, byBanner, bw, bh, 8);
      ctx.fillStyle = 'rgba(7, 17, 33, 0.84)';
      ctx.fill();
      ctx.strokeStyle = bannerBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = bannerColor;
      ctx.textAlign = 'center';
      ctx.fillText(bannerText, WORLD_WIDTH * 0.5, byBanner + 17);
    }

    // Clean Harmonic Chord tracker beneath the top banner (when chord puzzle is active)
    if (chordState.enabled) {
      const boxW = 304;
      const boxH = chordState.isActive ? 40 : 32;
      const rx = WORLD_WIDTH * 0.5 - boxW * 0.5;
      const ry = 48;

      drawRoundedRect(ctx, rx, ry, boxW, boxH, 8);
      ctx.fillStyle = 'rgba(7, 17, 33, 0.84)';
      ctx.fill();
      ctx.strokeStyle = chordState.isSolved
        ? 'rgba(244, 195, 92, 0.9)'
        : (chordState.status === 'failed' && chordState.feedbackTimer > 0
          ? 'rgba(232, 116, 116, 0.8)'
          : 'rgba(159, 178, 199, 0.28)');
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '600 11.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';

      if (chordState.isSolved) {
        ctx.fillStyle = PALETTE.goldBright;
        ctx.fillText('Ã¢Å“Â¨ C Major Chord Resonates (C4 Ã‚Â· E4 Ã‚Â· G4)', WORLD_WIDTH * 0.5, ry + 20);
      } else if (chordState.status === 'failed' && chordState.feedbackTimer > 0) {
        ctx.fillStyle = PALETTE.dangerRed;
        ctx.fillText(chordState.statusMessage || 'Attempt reset Ã¢â‚¬â€ try C4, E4, G4', WORLD_WIDTH * 0.5, ry + 20);
      } else {
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.silverMuted;
        ctx.fillText('C Major:', rx + 12, ry + 20);

        const slotStartX = rx + 76;
        for (let i = 0; i < chordState.requiredNotes.length; i++) {
          const reqNote = chordState.requiredNotes[i];
          const isReg = chordState.registeredNotes.indexOf(reqNote) !== -1;
          const matchingBell = bellStates.find(function (b) { return b.note === reqNote; });
          const slotColor = matchingBell ? matchingBell.color : PALETTE.goldWarm;
          const sx = slotStartX + i * 54;
          const sy = ry + 6;

          drawRoundedRect(ctx, sx, sy, 46, 20, 5);
          ctx.fillStyle = isReg ? hexToRgba(slotColor, 0.26) : 'rgba(13, 27, 44, 0.75)';
          ctx.fill();
          ctx.strokeStyle = isReg ? slotColor : 'rgba(159, 178, 199, 0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = isReg ? PALETTE.goldBright : PALETTE.silverMuted;
          ctx.fillText(reqNote + (isReg ? ' Ã¢Å“â€œ' : ''), sx + 23, sy + 14);
        }

        if (chordState.isActive) {
          const timeText = chordState.windowRemaining.toFixed(1) + 's';
          ctx.textAlign = 'right';
          ctx.fillStyle = chordState.windowRemaining < 1.3 ? PALETTE.dangerRed : PALETTE.goldBright;
          ctx.fillText(timeText, rx + boxW - 12, ry + 20);

          // Slim 4s window bar
          const ratio = Math.max(0, Math.min(1, chordState.windowRemaining / chordState.timeWindow));
          ctx.fillStyle = 'rgba(159, 178, 199, 0.16)';
          ctx.fillRect(rx + 12, ry + 31, boxW - 24, 3);
          ctx.fillStyle = chordState.windowRemaining < 1.3 ? PALETTE.dangerRed : PALETTE.goldWarm;
          ctx.fillRect(rx + 12, ry + 31, (boxW - 24) * ratio, 3);
        } else {
          ctx.textAlign = 'right';
          ctx.fillStyle = PALETTE.silverMuted;
          ctx.fillText('4.0s', rx + boxW - 12, ry + 20);
        }
      }
    }

    if (harborState.enabled) {
      const boxW = 324;
      const boxH = (!harborState.bridgeUnlocked && harborState.bridgeActive) || (!harborState.beaconLit && harborState.beaconActive) ? 40 : 32;
      const rx = WORLD_WIDTH * 0.5 - boxW * 0.5;
      const ry = 48;

      drawRoundedRect(ctx, rx, ry, boxW, boxH, 8);
      ctx.fillStyle = 'rgba(7, 17, 33, 0.84)';
      ctx.fill();
      ctx.strokeStyle = harborState.isSolved ? 'rgba(244, 195, 92, 0.9)' : 'rgba(99, 216, 203, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '600 11.5px Segoe UI, sans-serif';
      if (harborState.beaconLit) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.goldBright;
        ctx.fillText('Ã¢Å“Â¨ Harbor Beacon Lit (C4 Ã‚Â· E4 Ã‚Â· B4) Ã‚Â· Relics ' + harborState.relicsCollected + '/3', WORLD_WIDTH * 0.5, ry + 20);
      } else {
        const isStage1 = !harborState.bridgeUnlocked;
        const notes = isStage1 ? harborState.bridgeNotes : harborState.beaconNotes;
        const reg = isStage1 ? harborState.bridgeRegistered : harborState.beaconRegistered;
        const active = isStage1 ? harborState.bridgeActive : harborState.beaconActive;
        const rem = isStage1 ? harborState.bridgeWindowRemaining : harborState.beaconWindowRemaining;
        const winLen = (currentLevel.puzzle && currentLevel.puzzle.timeWindow) || 4.5;

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.silverMuted;
        ctx.fillText(isStage1 ? 'Bridge:' : 'Beacon:', rx + 12, ry + 20);

        const slotStartX = rx + 76;
        for (let i = 0; i < notes.length; i++) {
          const reqNote = notes[i];
          const isReg = reg.indexOf(reqNote) !== -1;
          const sx = slotStartX + i * 54;
          const sy = ry + 6;
          drawRoundedRect(ctx, sx, sy, 46, 20, 5);
          ctx.fillStyle = isReg ? 'rgba(99, 216, 203, 0.28)' : 'rgba(13, 27, 44, 0.75)';
          ctx.fill();
          ctx.strokeStyle = isReg ? '#63d8cb' : 'rgba(159, 178, 199, 0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = isReg ? PALETTE.goldBright : PALETTE.silverMuted;
          ctx.fillText(reqNote + (isReg ? ' Ã¢Å“â€œ' : ''), sx + 23, sy + 14);
        }

        ctx.textAlign = 'right';
        ctx.fillStyle = active ? (rem < 1.3 ? PALETTE.dangerRed : PALETTE.goldBright) : PALETTE.silverMuted;
        ctx.fillText(active ? rem.toFixed(1) + 's' : winLen.toFixed(1) + 's', rx + boxW - 12, ry + 20);

        if (active) {
          const ratio = Math.max(0, Math.min(1, rem / winLen));
          ctx.fillStyle = 'rgba(159, 178, 199, 0.16)';
          ctx.fillRect(rx + 12, ry + 31, boxW - 24, 3);
          ctx.fillStyle = rem < 1.3 ? PALETTE.dangerRed : PALETTE.goldWarm;
          ctx.fillRect(rx + 12, ry + 31, (boxW - 24) * ratio, 3);
        }
      }
    } else if (cavernState.enabled) {
      const boxW = 340;
      const activeDoor = cavernState.echoSolved && !cavernState.resonanceDoorOpen && cavernState.doorActive;
      const boxH = activeDoor ? 40 : 32;
      const rx = WORLD_WIDTH * 0.5 - boxW * 0.5;
      const ry = 48;

      drawRoundedRect(ctx, rx, ry, boxW, boxH, 8);
      ctx.fillStyle = 'rgba(7, 17, 33, 0.84)';
      ctx.fill();
      ctx.strokeStyle = cavernState.isSolved ? 'rgba(244, 195, 92, 0.9)' : 'rgba(120, 186, 248, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '600 11.5px Segoe UI, sans-serif';
      if (cavernState.centralCrystal.activated) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.goldBright;
        ctx.fillText('Ã¢Å“Â¨ Central Crystal Awakened Ã‚Â· Relics ' + cavernState.relicsCollected + '/3', WORLD_WIDTH * 0.5, ry + 20);
      } else if (cavernState.resonanceDoorOpen) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8eeae0';
        ctx.fillText('Resonance Door Open Ã‚Â· Activate Central Crystal Ã¢â€ â€™', WORLD_WIDTH * 0.5, ry + 20);
      } else if (!cavernState.echoSolved) {
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.silverMuted;
        ctx.fillText('Echo Call:', rx + 12, ry + 20);
        const slotStartX = rx + 88;
        for (let i = 0; i < cavernState.echoSequence.length; i++) {
          const reqNote = cavernState.echoSequence[i];
          const isDone = i < cavernState.echoEntered.length;
          const isCur = cavernState.echoPlaying && cavernState.echoPlayStep === i;
          const sx = slotStartX + i * 58;
          const sy = ry + 6;
          drawRoundedRect(ctx, sx, sy, 48, 20, 5);
          ctx.fillStyle = isCur ? 'rgba(244, 195, 92, 0.36)' : (isDone ? 'rgba(99, 216, 203, 0.28)' : 'rgba(13, 27, 44, 0.75)');
          ctx.fill();
          ctx.strokeStyle = isCur ? PALETTE.goldBright : (isDone ? '#63d8cb' : 'rgba(159, 178, 199, 0.28)');
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = (isDone || isCur) ? PALETTE.goldBright : PALETTE.silverMuted;
          ctx.fillText(reqNote + (isDone ? ' Ã¢Å“â€œ' : ''), sx + 24, sy + 14);
        }
        ctx.textAlign = 'right';
        ctx.fillStyle = '#8eeae0';
        ctx.fillText('In Order', rx + boxW - 12, ry + 20);
      } else {
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.silverMuted;
        ctx.fillText('Door Chord:', rx + 12, ry + 20);
        const slotStartX = rx + 94;
        for (let i = 0; i < cavernState.doorNotes.length; i++) {
          const reqNote = cavernState.doorNotes[i];
          const isReg = cavernState.doorRegistered.indexOf(reqNote) !== -1;
          const sx = slotStartX + i * 54;
          const sy = ry + 6;
          drawRoundedRect(ctx, sx, sy, 46, 20, 5);
          ctx.fillStyle = isReg ? 'rgba(120, 186, 248, 0.3)' : 'rgba(13, 27, 44, 0.75)';
          ctx.fill();
          ctx.strokeStyle = isReg ? '#78baf8' : 'rgba(159, 178, 199, 0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = isReg ? PALETTE.goldBright : PALETTE.silverMuted;
          ctx.fillText(reqNote + (isReg ? ' Ã¢Å“â€œ' : ''), sx + 23, sy + 14);
        }
        const winLen = (currentLevel.puzzle && currentLevel.puzzle.timeWindow) || 4.5;
        const rem = cavernState.doorWindowRemaining;
        ctx.textAlign = 'right';
        ctx.fillStyle = activeDoor ? (rem < 1.3 ? PALETTE.dangerRed : PALETTE.goldBright) : PALETTE.silverMuted;
        ctx.fillText(activeDoor ? rem.toFixed(1) + 's' : winLen.toFixed(1) + 's', rx + boxW - 12, ry + 20);
        if (activeDoor) {
          const ratio = Math.max(0, Math.min(1, rem / winLen));
          ctx.fillStyle = 'rgba(159, 178, 199, 0.16)';
          ctx.fillRect(rx + 12, ry + 31, boxW - 24, 3);
          ctx.fillStyle = rem < 1.3 ? PALETTE.dangerRed : PALETTE.goldWarm;
          ctx.fillRect(rx + 12, ry + 31, (boxW - 24) * ratio, 3);
        }
      }
    } else if (sanctuaryState.enabled) {
      const activeTimer = (!sanctuaryState.chamberSolved && sanctuaryState.chamberActive) ||
        (sanctuaryState.chamberSolved && !sanctuaryState.gate2Open && sanctuaryState.gateActive);
      const boxW = !sanctuaryState.chamberSolved && sanctuaryState.ancientSolved ? 378 : 346;
      const boxH = activeTimer ? 40 : 32;
      const rx = WORLD_WIDTH * 0.5 - boxW * 0.5;
      const ry = 48;

      drawRoundedRect(ctx, rx, ry, boxW, boxH, 8);
      ctx.fillStyle = 'rgba(7, 17, 33, 0.84)';
      ctx.fill();
      ctx.strokeStyle = sanctuaryState.isSolved ? 'rgba(244, 195, 92, 0.92)' : 'rgba(99, 216, 203, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '600 11.5px Segoe UI, sans-serif';
      if (sanctuaryState.centralAltar.activated) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.goldBright;
        ctx.fillText('Ã¢Å“Â¨ Final Resonance Awakened Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3', WORLD_WIDTH * 0.5, ry + 20);
      } else if (sanctuaryState.gate2Open) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8eeae0';
        ctx.fillText('Tower Unsealed Ã‚Â· Activate Central Resonance Altar Ã¢â€ â€™', WORLD_WIDTH * 0.5, ry + 20);
      } else {
        const stageNum = !sanctuaryState.ancientSolved ? 1 : (!sanctuaryState.chamberSolved ? 2 : 3);
        const labelText = stageNum === 1 ? 'Ancient Bells:' : (stageNum === 2 ? 'Chamber:' : 'Gate II:');
        const notes = stageNum === 1 ? sanctuaryState.ancientNotes : (stageNum === 2 ? sanctuaryState.chamberNotes : sanctuaryState.gateNotes);
        const reg = stageNum === 1 ? sanctuaryState.ancientAwakened : (stageNum === 2 ? sanctuaryState.chamberRegistered : sanctuaryState.gateRegistered);
        const active = stageNum === 2 ? sanctuaryState.chamberActive : (stageNum === 3 ? sanctuaryState.gateActive : false);
        const rem = stageNum === 2 ? sanctuaryState.chamberWindowRemaining : (stageNum === 3 ? sanctuaryState.gateWindowRemaining : 0);
        const winLen = stageNum === 2 ? sanctuaryState.chamberTimeWindow : sanctuaryState.gateTimeWindow;

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.silverMuted;
        ctx.fillText(labelText, rx + 12, ry + 20);

        const slotStartX = rx + (stageNum === 1 ? 104 : (stageNum === 2 ? 80 : 72));
        const slotGap = stageNum === 2 ? 50 : 54;
        for (let i = 0; i < notes.length; i++) {
          const reqNote = notes[i];
          const isReg = reg.indexOf(reqNote) !== -1;
          const sx = slotStartX + i * slotGap;
          const sy = ry + 6;
          drawRoundedRect(ctx, sx, sy, 44, 20, 5);
          ctx.fillStyle = isReg ? 'rgba(244, 195, 92, 0.28)' : 'rgba(13, 27, 44, 0.75)';
          ctx.fill();
          ctx.strokeStyle = isReg ? PALETTE.goldWarm : 'rgba(159, 178, 199, 0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = isReg ? PALETTE.goldBright : PALETTE.silverMuted;
          ctx.fillText(reqNote + (isReg ? ' Ã¢Å“â€œ' : ''), sx + 22, sy + 14);
        }

        ctx.textAlign = 'right';
        ctx.fillStyle = stageNum === 1 ? '#8eeae0' : (active ? (rem < 1.5 ? PALETTE.dangerRed : PALETTE.goldBright) : PALETTE.silverMuted);
        ctx.fillText(stageNum === 1 ? 'Any Order' : (active ? rem.toFixed(1) + 's' : winLen.toFixed(1) + 's'), rx + boxW - 12, ry + 20);

        if (active) {
          const ratio = Math.max(0, Math.min(1, rem / winLen));
          ctx.fillStyle = 'rgba(159, 178, 199, 0.16)';
          ctx.fillRect(rx + 12, ry + 31, boxW - 24, 3);
          ctx.fillStyle = rem < 1.5 ? PALETTE.dangerRed : PALETTE.goldWarm;
          ctx.fillRect(rx + 12, ry + 31, (boxW - 24) * ratio, 3);
        }
      }
    }

    let label = null;
    let bx = playerStatus.x + playerStatus.width * 0.5;
    let by = playerStatus.y - 18;

    if (gateStatus.isOpen && playerStatus.atGate) {
      label = 'Press E / Enter Ã‚Â· Enter Gate';
      bx = gateStatus.x + gateStatus.width * 0.5;
      by = gateStatus.y - 18;
    } else if (shadowState.enabled && shadowState.nearbySealId) {
      const seal = shadowState.seals.find(function (s) {
        return s.id === shadowState.nearbySealId;
      });
      if (seal) {
        label = seal.restored
          ? seal.shortLabel + ' Ã‚Â· Restored Ã¢Å“â€œ'
          : (seal.illuminated ? 'Press E / Enter Ã‚Â· Restore ' + seal.shortLabel : seal.shortLabel + ' Ã‚Â· Align Mirror First');
        bx = seal.x;
        by = seal.y - 44;
      }
    } else if (shadowState.enabled && playerStatus.nearbyCrystalId) {
      const mirror = shadowState.mirrors.find(function (m) {
        return m.id === playerStatus.nearbyCrystalId;
      });
      if (mirror) {
        label = 'Press E / Enter Ã‚Â· Rotate ' + mirror.label;
        bx = mirror.x;
        by = mirror.y - 44;
      }
    } else if (cavernState.enabled && playerStatus.nearbyMechanismId === 'echo-totem') {
      label = 'Press E / Enter Ã‚Â· Sound Echo Totem';
      bx = cavernState.echoTotem.x;
      by = cavernState.echoTotem.y - 46;
    } else if (cavernState.enabled && playerStatus.nearbyMechanismId === 'central-crystal') {
      label = 'Press E / Enter Ã‚Â· Activate Central Crystal';
      bx = cavernState.centralCrystal.x;
      by = cavernState.centralCrystal.y - 48;
    } else if (sanctuaryState.enabled && playerStatus.nearbyMechanismId === 'central-altar') {
      label = 'Press E / Enter Ã‚Â· Restore Final Resonance';
      bx = sanctuaryState.centralAltar.x;
      by = sanctuaryState.centralAltar.y - 48;
    } else if (celestialState.enabled && playerStatus.nearbyMechanismId === 'celestial-crystal') {
      label = celestialState.crystal.activated
        ? 'Celestial Crystal Awakened'
        : 'Press E / Enter · Awaken Celestial Crystal';
      bx = celestialState.crystal.x;
      by = celestialState.crystal.y - 48;
    } else if (refractionState.enabled && playerStatus.nearbyCrystalId) {
      const crystal = refractionState.crystals.find(function (c) {
        return c.id === playerStatus.nearbyCrystalId;
      });
      if (crystal) {
        label = 'Press E / Enter Ã‚Â· Rotate ' + crystal.label;
        bx = crystal.x;
        by = crystal.y - crystal.radius - 40;
      }
    } else if (playerStatus.nearbyBellId) {
      const bell = bellStates.find(function (b) {
        return b.id === playerStatus.nearbyBellId;
      });
      if (bell) {
        label = 'Press E / Enter / F Ã‚Â· Strike ' + bell.label + ' (' + bell.note + ')';
        bx = bell.x;
        by = bell.y - bell.radius - 42;
      }
    }

    if (!label) return;

    ctx.font = '600 12px Segoe UI, sans-serif';
    const textW = ctx.measureText(label).width;
    const padX = 12;
    const boxW = textW + padX * 2;
    const boxH = 26;
    const rx = Math.max(12, Math.min(WORLD_WIDTH - boxW - 12, bx - boxW * 0.5));
    const ry = Math.max((chordState.enabled || harborState.enabled || cavernState.enabled || sanctuaryState.enabled) ? 94 : 48, by - boxH);

    drawRoundedRect(ctx, rx, ry, boxW, boxH, 7);
    ctx.fillStyle = 'rgba(7, 17, 33, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 195, 92, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.goldBright;
    ctx.textAlign = 'center';
    ctx.fillText(label, rx + boxW * 0.5, ry + 17);
  }

  function renderGuidanceBanner(ctx) {
    if (gameStatus.mode !== 'playing' || currentLevelIndex > 6) return;

    let hint = '';
    let borderColor = 'rgba(159, 178, 199, 0.3)';
    let textColor = PALETTE.silverBright;

    if (currentLevelIndex === 6) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'Celestial Crystal Awakened! Step into the Lantern Gate to complete Level 7!';
        borderColor = 'rgba(244, 195, 92, 0.85)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'Celestial Light Radiates! Unsealing the Lantern Gate...';
        borderColor = 'rgba(99, 216, 203, 0.85)';
        textColor = '#8eeae0';
      } else {
        hint = 'Move near the Celestial Crystal & press E / Enter / Click to awaken it.';
        borderColor = 'rgba(139, 220, 255, 0.72)';
      }
    } else if (currentLevelIndex === 5) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'All 3 Light Seals Restored! Step into the Shadow Gate to complete Level 6!';
        borderColor = 'rgba(244, 195, 92, 0.85)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'Light Pierces the Darkness! Unsealing the Shadow GateÃ¢â‚¬Â¦';
        borderColor = 'rgba(99, 216, 203, 0.85)';
        textColor = '#8eeae0';
      } else if (!shadowState.barrier1Open) {
        hint = 'Rotate Mirror I (E / Click) to dissolve Shadow Barrier I & illuminate Light Seal I (' +
          shadowState.sealsRestored + '/3 Seals).';
      } else if (!shadowState.barrier2Open) {
        hint = 'Restore Seal I, avoid Wraiths & rotate Mirror II (E / Click) to clear Shadow Barrier II (' +
          shadowState.sealsRestored + '/3 Seals).';
      } else {
        hint = 'Rotate Mirror III & restore all 3 Light Seals (E / Click) to reveal the Shadow Gate (' +
          shadowState.sealsRestored + '/3 Seals).';
        borderColor = 'rgba(99, 216, 203, 0.78)';
      }
    } else if (currentLevelIndex === 4) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'Final Stage Complete: Step into the illuminated Portal to restore The Final Resonance!';
        borderColor = 'rgba(244, 195, 92, 0.85)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'All Sanctuary Bells Sing Together! Awakening The Final Resonance PortalÃ¢â‚¬Â¦';
        borderColor = 'rgba(99, 216, 203, 0.85)';
        textColor = '#8eeae0';
      } else if (!sanctuaryState.ancientSolved) {
        hint = 'Stage 1: Strike or click the Three Ancient Bells (C4 Ã‚Â· E4 Ã‚Â· B4) to unseal Resonance Gate I.';
      } else if (!sanctuaryState.chamberSolved) {
        hint = 'Stage 2: Play the Harmonic Chamber chord (C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4) within 6.5s (' +
          sanctuaryState.relicsCollected + '/3 Relics).';
      } else if (!sanctuaryState.gate2Open) {
        hint = 'Stage 3: Play D4 Ã‚Â· G4 Ã‚Â· E4 within 6.0s to unseal Resonance Gate II & the Tower Bridge.';
      } else {
        hint = 'Stage 4: Reach the Central Resonance Altar & press E / Click to restore the source of resonance!';
        borderColor = 'rgba(99, 216, 203, 0.78)';
      }
    } else if (currentLevelIndex === 3) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'Objective: Walk through the Crystal Gate to complete Level 4!';
        borderColor = 'rgba(244, 195, 92, 0.72)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'Central Crystal Awakened! Unsealing the Crystal GateÃ¢â‚¬Â¦';
        borderColor = 'rgba(99, 216, 203, 0.78)';
        textColor = '#8eeae0';
      } else if (!cavernState.echoSolved) {
        hint = 'Stage 1: Trigger Echo Totem (E/Click) & play C4 Ã¢â€ â€™ G4 Ã¢â€ â€™ E4 in order to unveil the Hidden Vault.';
      } else if (!cavernState.resonanceDoorOpen) {
        hint = 'Stage 2: Play D4 Ã‚Â· E4 Ã‚Â· B4 within 4.5s to open the Resonance Door (' +
          cavernState.doorRegistered.length + '/3 Ã‚Â· ' + cavernState.relicsCollected + '/3 Relics).';
      } else {
        hint = 'Stage 3: Enter the eastern Sanctuary & press E / Click the Central Crystal!';
        borderColor = 'rgba(99, 216, 203, 0.72)';
      }
    } else if (currentLevelIndex === 2) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'Objective: Cross the harbor wharf & enter the glowing Gate to complete Level 3!';
        borderColor = 'rgba(244, 195, 92, 0.72)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'Harbor Beacon Awakened! Unsealing the Harbor GateÃ¢â‚¬Â¦';
        borderColor = 'rgba(99, 216, 203, 0.78)';
        textColor = '#8eeae0';
      } else if (!harborState.bridgeUnlocked) {
        hint = 'Stage 1: Play D4 + G4 within 4.5s to lower the Drawbridge (Strike C4 to unseal Smuggler Loft!).';
      } else {
        hint = 'Stage 2: Play C4 Ã‚Â· E4 Ã‚Â· B4 within 4.5s to awaken the Forgotten Beacon (' +
          harborState.relicsCollected + '/3 Relics).';
      }
    } else if (currentLevelIndex === 1) {
      if (gateStatus.lockState === 'unlocked') {
        hint = 'Objective: Walk through the glowing Lantern Gate to complete Level 2!';
        borderColor = 'rgba(244, 195, 92, 0.72)';
        textColor = PALETTE.goldBright;
      } else if (gateStatus.lockState === 'resonating') {
        hint = 'Light Path Connected! The Storm Receiver is unsealing the Lantern GateÃ¢â‚¬Â¦';
        borderColor = 'rgba(99, 216, 203, 0.78)';
        textColor = '#8eeae0';
      } else {
        hint = 'Objective: Climb the ledges & align Prism IÃ¢â‚¬â€œIII (Click or E) to reach the Storm Receiver (' +
          refractionState.alignedCount + '/3 aligned).';
      }
    } else if (gateStatus.lockState === 'unlocked') {
      hint = 'Objective: Walk through the glowing Lantern Gate to complete Level 1!';
      borderColor = 'rgba(244, 195, 92, 0.72)';
      textColor = PALETTE.goldBright;
    } else if (gateStatus.lockState === 'resonating') {
      hint = 'Harmonic Resonance Achieved! The Beacon-Prism is unsealing the Lantern GateÃ¢â‚¬Â¦';
      borderColor = 'rgba(99, 216, 203, 0.78)';
      textColor = '#8eeae0';
    } else if (!guidanceState.hasStruckAnyBell) {
      hint = 'Objective: Explore the tower & strike any bell ([1]Ã¢â‚¬â€œ[5], Click, or E near a bell).';
    } else {
      hint = 'Objective: Play the C Major triad (C4 Ã‚Â· E4 Ã‚Â· G4) in any order within 4 seconds (' +
        guidanceState.bellsDiscovered.length + '/5 bells explored).';
    }

    const hintWidth = measureTextCached(ctx, '600 12.5px Segoe UI, sans-serif', hint);
    const boxW = Math.min(760, hintWidth + 32);
    const boxH = 28;
    const rx = WORLD_WIDTH * 0.5 - boxW * 0.5;
    const ry = 648;

    drawRoundedRect(ctx, rx, ry, boxW, boxH, 8);
    ctx.fillStyle = 'rgba(6, 15, 29, 0.86)';
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.fillText(hint, WORLD_WIDTH * 0.5, ry + 18);
  }

  function renderAtmosphericVignette(ctx) {
    ctx.fillStyle = getCachedGradient(ctx, 'vignette', function (c) {
      const v = c.createRadialGradient(
        WORLD_WIDTH * 0.5,
        WORLD_HEIGHT * 0.45,
        WORLD_HEIGHT * 0.35,
        WORLD_WIDTH * 0.5,
        WORLD_HEIGHT * 0.5,
        WORLD_WIDTH * 0.72
      );
      v.addColorStop(0, 'rgba(5, 12, 24, 0)');
      v.addColorStop(1, 'rgba(4, 9, 19, 0.55)');
      return v;
    });
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // =========================================================================
  // 10. HUD, OVERLAYS & INPUT WIRING
  // =========================================================================

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  function getCurrentObjectiveText() {
    if (gameStatus.mode === 'title') {
      return getHighestUnlockedLevel() > 1 ? 'Select Chapter or Play' : 'Begin Level 1';
    }
    if (gameStatus.mode === 'level2_intro') return 'Begin Level 2';
    if (gameStatus.mode === 'level3_intro') return 'Begin Level 3';
    if (gameStatus.mode === 'level4_intro') return 'Begin Level 4';
    if (gameStatus.mode === 'level5_intro') return 'Begin Level 5';
    if (gameStatus.mode === 'level6_intro') return 'Begin Level 6';
    if (gameStatus.mode === 'level7_intro') return 'Begin Level 7';
    if (gameStatus.mode === 'paused') return 'Resume Game';
    if (gameStatus.mode === 'gameover') return 'Restart Level';
    if (gameStatus.mode === 'victory') return 'Final Resonance Restored';
    if (gameStatus.mode === 'complete') {
      if (currentLevelIndex === 0) return 'Continue to Level 2';
      if (currentLevelIndex === 1) return 'Continue to Level 3';
      if (currentLevelIndex === 2) return 'Continue to Level 4';
      if (currentLevelIndex === 3) return 'Continue to Level 5';
      if (currentLevelIndex === 4) return 'Continue to Level 6';
      if (currentLevelIndex === 5) return 'Continue to Level 7';
      return 'Level 7 Cleared';
    }
    if (gateStatus.lockState === 'unlocked') {
      return shadowState.enabled ? 'Enter Shadow Gate' : 'Enter Lantern Gate';
    }
    if (gateStatus.lockState === 'resonating') return 'Gate UnsealingÃ¢â‚¬Â¦';
    if (harborState.enabled) {
      return harborState.bridgeUnlocked
        ? 'Light Beacon (C4 Ã‚Â· E4 Ã‚Â· B4)'
        : 'Lower Drawbridge (D4 + G4)';
    }
    if (cavernState.enabled) {
      if (!cavernState.echoSolved) return 'Answer Echo (C4 Ã¢â€ â€™ G4 Ã¢â€ â€™ E4)';
      if (!cavernState.resonanceDoorOpen) return 'Open Door (D4 Ã‚Â· E4 Ã‚Â· B4)';
      return 'Activate Central Crystal';
    }
    if (sanctuaryState.enabled) {
      if (!sanctuaryState.ancientSolved) return 'Ancient Bells (C4 Ã‚Â· E4 Ã‚Â· B4)';
      if (!sanctuaryState.chamberSolved) return 'Chamber (C4 Ã‚Â· E4 Ã‚Â· G4 Ã‚Â· B4)';
      if (!sanctuaryState.gate2Open) return 'Gate II (D4 Ã‚Â· G4 Ã‚Â· E4)';
      return 'Awaken Core Altar';
    }
    if (shadowState.enabled) {
      if (!shadowState.barrier1Open) return 'Align Mirror I & Restore Seal I';
      if (!shadowState.barrier2Open) return 'Align Mirror II & Restore Seal II';
      return 'Restore All 3 Light Seals';
    }
    if (celestialState.enabled) {
      return 'Awaken Celestial Crystal';
    }
    return refractionState.enabled
      ? 'Align 3 Prism Crystals'
      : 'Play C Major (C4 Ã‚Â· E4 Ã‚Â· G4)';
  }

  const hudCache = {};

  function setHudText(el, key, value) {
    if (!el || hudCache[key] === value) return;
    hudCache[key] = value;
    el.textContent = value;
  }

  function setHudClass(el, key, className, active) {
    const flag = Boolean(active);
    if (!el || hudCache[key] === flag) return;
    hudCache[key] = flag;
    el.classList.toggle(className, flag);
  }

  function setHudAttr(el, key, attrName, value) {
    if (!el || hudCache[key] === value) return;
    hudCache[key] = value;
    el.setAttribute(attrName, value);
  }

  function updateHud() {
    if (!uiElements.hud) return;

    syncGamePhase();

    const shortLevelName = currentLevel.name.replace(/^[IVX]+\s*Ã‚Â·\s*/, '');
    setHudText(uiElements.hudLevel, 'level', 'Level ' + currentLevel.id + ' Ã‚Â· ' + shortLevelName);

    const phaseLabels = {
      title: 'Standby',
      intro: 'Level Intro',
      playing: 'Playing',
      paused: 'Paused',
      puzzle_solved: 'Puzzle Solved',
      gate_unlocked: 'Gate Unlocked',
      completing: 'Completing',
      completed: 'Completed',
      gameover: 'Defeated',
      timeout: 'Expired',
      victory: 'Illuminated'
    };
    setHudText(uiElements.hudStatus, 'status', phaseLabels[gameStatus.phase] || 'Playing');
    setHudClass(uiElements.hudStatus, 'statusPaused', 'is-paused', gameStatus.phase === 'paused');
    setHudClass(uiElements.hudStatus, 'statusCyan', 'is-cyan', gameStatus.phase === 'puzzle_solved');
    setHudClass(uiElements.hudStatus, 'statusGold', 'is-gold', gameStatus.phase === 'gate_unlocked' || gameStatus.phase === 'completing' || gameStatus.phase === 'completed');
    setHudClass(uiElements.hudStatus, 'statusDanger', 'is-danger', gameStatus.phase === 'gameover' || gameStatus.phase === 'timeout');

    // Player health bar & damage/heal visual flash
    const hp = Math.max(0, Math.round(playerStatus.health));
    const maxHp = Math.max(1, Math.round(playerStatus.maxHealth));
    const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    setHudText(uiElements.hudHealth, 'healthText', hp + ' / ' + maxHp);
    if (uiElements.hudHealthFill) {
      const widthStr = hpPct + '%';
      if (hudCache.healthWidth !== widthStr) {
        hudCache.healthWidth = widthStr;
        uiElements.hudHealthFill.style.width = widthStr;
      }
      setHudClass(uiElements.hudHealthFill, 'healthLow', 'is-low', hpPct <= 30);
      setHudAttr(uiElements.hudHealthFill.parentElement, 'healthAria', 'aria-valuenow', String(hp));
    }
    setHudClass(uiElements.hudHealthChip, 'healthDamaged', 'is-damaged', playerStatus.damageFlashTimer > 0);
    setHudClass(uiElements.hudHealthChip, 'healthHealed', 'is-healed', playerStatus.healFlashTimer > 0);

    const objectiveText = getCurrentObjectiveText();
    setHudText(uiElements.hudObjective, 'objective', objectiveText);

    // Level-adaptive Puzzle & Interaction telemetry
    if (chordState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Carillon Chord');
      if (chordState.isSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', chordState.chordName + ' Ã‚Â· Solved Ã¢Å“â€œ');
      } else if (chordState.isActive) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal',
          chordState.registeredNotes.length + ' / ' + chordState.requiredNotes.length + ' Ã‚Â· ' + chordState.windowRemaining.toFixed(1) + 's');
      } else {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', '0 / ' + chordState.requiredNotes.length + ' Ã‚Â· C4 E4 G4');
      }
    } else if (harborState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Harbor Stage');
      if (harborState.isSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Beacon Lit Ã‚Â· Relics ' + harborState.relicsCollected + '/3 Ã¢Å“â€œ');
      } else if (!harborState.bridgeUnlocked) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Bridge ' + harborState.bridgeRegistered.length + '/2 Ã‚Â· Relics ' + harborState.relicsCollected + '/3');
      } else {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Beacon ' + harborState.beaconRegistered.length + '/3 Ã‚Â· Relics ' + harborState.relicsCollected + '/3');
      }
    } else if (cavernState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Cavern Stage');
      if (cavernState.isSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Crystal Lit Ã‚Â· Relics ' + cavernState.relicsCollected + '/3 Ã¢Å“â€œ');
      } else if (!cavernState.echoSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Echo ' + cavernState.echoEntered.length + '/3 Ã‚Â· Relics ' + cavernState.relicsCollected + '/3');
      } else if (!cavernState.resonanceDoorOpen) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Door ' + cavernState.doorRegistered.length + '/3 Ã‚Â· Relics ' + cavernState.relicsCollected + '/3');
      } else {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Sanctuary Ã‚Â· Relics ' + cavernState.relicsCollected + '/3');
      }
    } else if (sanctuaryState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Sanctuary');
      if (sanctuaryState.isSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Core Restored Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3 Ã¢Å“â€œ');
      } else if (!sanctuaryState.ancientSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Bells ' + sanctuaryState.ancientAwakened.length + '/3 Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3');
      } else if (!sanctuaryState.chamberSolved) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Chamber ' + sanctuaryState.chamberRegistered.length + '/4 Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3');
      } else if (!sanctuaryState.gate2Open) {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Gate II ' + sanctuaryState.gateRegistered.length + '/3 Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3');
      } else {
        setHudText(uiElements.hudPuzzle, 'puzzleVal', 'Core Altar Ã‚Â· Relics ' + sanctuaryState.relicsCollected + '/3');
      }
    } else if (shadowState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Light Seals');
      setHudText(
        uiElements.hudPuzzle,
        'puzzleVal',
        shadowState.isSolved
          ? shadowState.totalSeals + ' / ' + shadowState.totalSeals + ' Ã‚Â· Restored Ã¢Å“â€œ'
          : shadowState.sealsRestored + ' / ' + shadowState.totalSeals
      );
    } else if (refractionState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Prism Refraction');
      setHudText(uiElements.hudPuzzle, 'puzzleVal', refractionState.isSolved
        ? refractionState.crystals.length + ' / ' + refractionState.crystals.length + ' Ã‚Â· Aligned Ã¢Å“â€œ'
        : refractionState.alignedCount + ' / ' + refractionState.crystals.length + ' Prisms');
    } else if (celestialState.enabled) {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Celestial Crystal');
      setHudText(
        uiElements.hudPuzzle,
        'puzzleVal',
        celestialState.isSolved ? '1 / 1 · Awakened ✓' : '0 / 1 · Dormant'
      );
    } else {
      setHudText(uiElements.hudPuzzleLabel, 'puzzleLabel', 'Puzzle');
      setHudText(uiElements.hudPuzzle, 'puzzleVal', puzzleProgress.currentStep + ' / ' + puzzleProgress.totalSteps);
    }

    if (uiElements.hudNote) {
      if (shadowState.enabled) {
        setHudText(uiElements.hudNoteLabel, 'noteLabel', 'Light Mirror');
        const displayMirror = shadowState.mirrors.find(function (m) {
          return m.id === (shadowState.hoveredMirrorId || playerStatus.nearbyCrystalId);
        });
        const displaySeal = shadowState.seals.find(function (s) {
          return s.id === (shadowState.hoveredSealId || shadowState.nearbySealId);
        });
        if (displaySeal) {
          setHudText(uiElements.hudNote, 'noteVal', displaySeal.shortLabel + (displaySeal.restored ? ' Ã‚Â· Lit' : (displaySeal.illuminated ? ' Ã‚Â· Ready' : ' Ã‚Â· Dim')));
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', displaySeal.restored);
        } else if (displayMirror) {
          const isAligned = displayMirror.angleIndex === displayMirror.targetAngleIndex;
          setHudText(uiElements.hudNote, 'noteVal', displayMirror.label + (isAligned ? ' Ã‚Â· Aligned' : ' Ã‚Â· Aim'));
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', isAligned);
        } else {
          setHudText(uiElements.hudNote, 'noteVal', 'Mirrors ' + shadowState.alignedCount + ' / ' + shadowState.mirrors.length);
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', shadowState.isSolved);
        }
      } else if (refractionState.enabled) {
        setHudText(uiElements.hudNoteLabel, 'noteLabel', 'Selected Prism');
        const displayCrystal = refractionState.crystals.find(function (c) {
          return c.id === (carillonState.hoveredCrystalId || playerStatus.nearbyCrystalId);
        });
        if (displayCrystal) {
          const isAligned = displayCrystal.angleIndex === displayCrystal.targetAngleIndex;
          setHudText(uiElements.hudNote, 'noteVal', displayCrystal.label + (isAligned ? ' Ã‚Â· Aligned' : ' Ã‚Â· Aim'));
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', isAligned);
        } else {
          setHudText(uiElements.hudNote, 'noteVal', refractionState.isSolved ? 'Receiver Lit' : 'Refraction');
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', refractionState.isSolved);
        }
      } else if (celestialState.enabled && celestialState.crystal) {
        setHudText(uiElements.hudNoteLabel, 'noteLabel', 'Crystal State');
        const cReady = playerStatus.nearbyMechanismId === 'celestial-crystal';
        setHudText(
          uiElements.hudNote,
          'noteVal',
          celestialState.crystal.activated ? 'Awakened · +650' : (cReady ? 'Ready (E)' : 'Dormant')
        );
        setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', celestialState.crystal.activated || cReady);
      } else {
        setHudText(uiElements.hudNoteLabel, 'noteLabel', 'Active Note');
        const displayBell = bellStates.find(function (b) {
          return b.id === (carillonState.hoveredBellId || carillonState.selectedBellId);
        });
        if (carillonState.activeNote.timer > 0 && carillonState.activeNote.note) {
          setHudText(uiElements.hudNote, 'noteVal', carillonState.activeNote.note + ' Ã‚Â· ' + Math.round(carillonState.activeNote.frequency) + ' Hz');
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', true);
        } else if (displayBell) {
          setHudText(uiElements.hudNote, 'noteVal', displayBell.label + ' Ã‚Â· ' + displayBell.note);
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', false);
        } else {
          setHudText(uiElements.hudNote, 'noteVal', 'Ã¢â‚¬â€');
          setHudClass(uiElements.hudNote, 'noteGold', 'is-gold', false);
        }
      }
    }

    const gateLabels = {
      sealed: 'SEALED',
      resonating: 'RESONATING',
      unlocked: 'UNLOCKED'
    };
    setHudText(uiElements.hudGateLabel, 'gateLabel', shadowState.enabled ? 'Shadow Gate' : 'Lantern Gate');
    setHudText(uiElements.hudGate, 'gateVal', gateLabels[gateStatus.lockState] || 'SEALED');
    setHudClass(uiElements.hudGate, 'gateGold', 'is-gold', gateStatus.lockState === 'unlocked');
    setHudClass(uiElements.hudGate, 'gateCyan', 'is-cyan', gateStatus.lockState === 'resonating');

    setHudText(uiElements.hudProgress, 'progressVal', campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS);

    const timeText = timer.limit > 0
      ? formatTime(timer.remaining)
      : (timer.elapsed > 0 ? formatTime(timer.elapsed) + ' Ã‚Â· Untimed' : 'Untimed');
    setHudText(uiElements.hudTimer, 'timerVal', timeText);
    setHudText(uiElements.hudScore, 'scoreVal', String(score.total));

    const isPaused = gameStatus.mode === 'paused';
    setHudText(uiElements.pauseBtn, 'pauseLabel', isPaused ? 'Resume' : 'Pause');
    setHudAttr(uiElements.pauseBtn, 'pausePressed', 'aria-pressed', String(isPaused));

    setHudText(uiElements.pauseLevelInfo, 'pauseInfo', 'Level ' + currentLevel.id + ' Ã‚Â· ' + shortLevelName + ' Ã¢â‚¬â€ ' + objectiveText);
    setHudText(
      uiElements.titleProgress,
      'titleProgress',
      'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' Chambers Completed'
    );

    if (uiElements.touchInteract) {
      let touchLabel = refractionState.enabled ? 'Prism' : 'Ring';
      if (gateStatus.isOpen && playerStatus.atGate) {
        touchLabel = 'Gate';
      } else if (cavernState.enabled && playerStatus.nearbyMechanismId === 'echo-totem') {
        touchLabel = 'Echo';
      } else if (cavernState.enabled && playerStatus.nearbyMechanismId === 'central-crystal') {
        touchLabel = 'Crystal';
      } else if (sanctuaryState.enabled && playerStatus.nearbyMechanismId === 'central-altar') {
        touchLabel = 'Altar';
      } else if (shadowState.enabled && shadowState.nearbySealId) {
        touchLabel = 'Seal';
      } else if (shadowState.enabled) {
        touchLabel = 'Mirror';
      } else if (celestialState.enabled) {
        touchLabel = 'Crystal';
      }
      setHudText(uiElements.touchInteract, 'touchInteract', touchLabel);
    }
  }

  function focusActiveOverlayPrimary() {
    if (gameStatus.mode === 'paused' && uiElements.resumeBtn) {
      uiElements.resumeBtn.focus();
    } else if (gameStatus.mode === 'level2_intro' && uiElements.beginLevel2Btn) {
      uiElements.beginLevel2Btn.focus();
    } else if (gameStatus.mode === 'level3_intro' && uiElements.beginLevel3Btn) {
      uiElements.beginLevel3Btn.focus();
    } else if (gameStatus.mode === 'level4_intro' && uiElements.beginLevel4Btn) {
      uiElements.beginLevel4Btn.focus();
    } else if (gameStatus.mode === 'level5_intro' && uiElements.beginLevel5Btn) {
      uiElements.beginLevel5Btn.focus();
    } else if (gameStatus.mode === 'level6_intro' && uiElements.beginLevel6Btn) {
      uiElements.beginLevel6Btn.focus();
    } else if (gameStatus.mode === 'level7_intro' && uiElements.beginLevel7Btn) {
      uiElements.beginLevel7Btn.focus();
    } else if (gameStatus.mode === 'gameover' && uiElements.gameoverReplayBtn) {
      uiElements.gameoverReplayBtn.focus();
    } else if (gameStatus.mode === 'victory' && uiElements.nextLevelBtn) {
      uiElements.nextLevelBtn.focus();
    } else if (gameStatus.mode === 'complete') {
      if (currentLevelIndex < PLAYABLE_LEVELS - 1 && uiElements.nextLevelBtn) {
        uiElements.nextLevelBtn.focus();
      } else if (uiElements.completeReplayBtn) {
        uiElements.completeReplayBtn.focus();
      }
    }
  }

  function syncOverlays() {
    if (!uiElements.titleScreen) return;

    uiElements.titleScreen.classList.toggle('is-hidden', gameStatus.mode !== 'title');
    uiElements.pauseScreen.classList.toggle('is-hidden', gameStatus.mode !== 'paused');
    if (uiElements.level2IntroScreen) {
      uiElements.level2IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level2_intro');
    }
    if (uiElements.level3IntroScreen) {
      uiElements.level3IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level3_intro');
    }
    if (uiElements.level4IntroScreen) {
      uiElements.level4IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level4_intro');
    }
    if (uiElements.level5IntroScreen) {
      uiElements.level5IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level5_intro');
    }
    if (uiElements.level6IntroScreen) {
      uiElements.level6IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level6_intro');
    }
    if (uiElements.level7IntroScreen) {
      uiElements.level7IntroScreen.classList.toggle('is-hidden', gameStatus.mode !== 'level7_intro');
    }
    if (uiElements.gameoverScreen) {
      uiElements.gameoverScreen.classList.toggle('is-hidden', gameStatus.mode !== 'gameover');
    }

    if (uiElements.continueLevel2Btn) {
      const highestUnlocked = getHighestUnlockedLevel();
      const showContinue = highestUnlocked > 1 || campaignProgress.completedLevels.indexOf(1) !== -1;
      uiElements.continueLevel2Btn.style.display = showContinue ? '' : 'none';
      if (showContinue) {
        uiElements.continueLevel2Btn.textContent = 'Continue Level ' + highestUnlocked;
      }
    }

    if (uiElements.titleChapters) {
      const chapterButtons = uiElements.titleChapters.querySelectorAll('.chapter-btn[data-level]');
      for (let i = 0; i < chapterButtons.length; i++) {
        const btn = chapterButtons[i];
        const chNum = Number(btn.getAttribute('data-level'));
        const completed = campaignProgress.completedLevels.indexOf(chNum) !== -1;
        const unlocked = isLevelUnlocked(chNum);
        btn.classList.toggle('is-completed', completed);
        btn.classList.toggle('is-unlocked', unlocked);
        btn.classList.toggle('is-locked', !unlocked);
        btn.disabled = !unlocked;
      }
    }

    const showComplete = gameStatus.mode === 'complete' || gameStatus.mode === 'victory' || gameStatus.mode === 'timeout';
    uiElements.completeScreen.classList.toggle('is-hidden', !showComplete);

    if (gameStatus.mode === 'complete') {
      if (currentLevelIndex === 0) {
        uiElements.completeEyebrow.textContent = 'The Silent Beacon Awakens';
        uiElements.completeHeading.textContent = 'LEVEL 1 COMPLETED';
        uiElements.completeSummary.textContent =
          'The Beacon-Prism blazes over the dark sea once more, answering your C Major carillon ' +
          '(' + score.total + ' resonance Ã‚Â· ' + formatTime(timer.elapsed) + '). ' +
          'Beyond the unsealed Lantern Gate, distant lightning flickers over the outer spire.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 2 Ã¢â‚¬â€œ The Refracted Storm awakens across the fog-bound reef.';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 2';
        uiElements.completeReplayBtn.textContent = 'Replay Level 1';
      } else if (currentLevelIndex === 1) {
        uiElements.completeEyebrow.textContent = 'The Refracted Storm Calms';
        uiElements.completeHeading.textContent = 'LEVEL 2 COMPLETED';
        uiElements.completeSummary.textContent =
          'You aligned the storm prisms, channeled the lighthouse beam to the Storm Receiver, and cleared the coastal fog ' +
          '(' + score.total + ' resonance Ã‚Â· ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 3 Ã¢â‚¬â€œ The Forgotten Harbor awaits beyond the outer breakwater.';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 3';
        uiElements.completeReplayBtn.textContent = 'Replay Level 2';
      } else if (currentLevelIndex === 2) {
        uiElements.completeEyebrow.textContent = 'The Forgotten Harbor Awakens';
        uiElements.completeHeading.textContent = 'LEVEL 3 COMPLETED';
        uiElements.completeSummary.textContent =
          'You lowered the harbor drawbridge, awakened the Forgotten Beacon, and recovered ' +
          harborState.relicsCollected + ' / ' + harborState.totalRelics + ' Harbor Relics ' +
          '(' + score.total + ' resonance Ã‚Â· ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 4 Ã¢â‚¬â€œ The Echoing Caverns descend beneath the sea-cliffs.';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 4';
        uiElements.completeReplayBtn.textContent = 'Replay Level 3';
      } else if (currentLevelIndex === 3) {
        uiElements.completeEyebrow.textContent = 'The Echoing Caverns Resonate';
        uiElements.completeHeading.textContent = 'LEVEL 4 COMPLETED';
        uiElements.completeSummary.textContent =
          'You answered the Echo Totem, unsealed the Resonance Door, awakened the Central Crystal, and gathered ' +
          cavernState.relicsCollected + ' / ' + cavernState.totalRelics + ' Cavern Relics ' +
          '(' + score.total + ' resonance Ã‚Â· ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 5 Ã¢â‚¬â€œ The Final Resonance awaits inside the Celestial Sanctuary!';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 5';
        uiElements.completeReplayBtn.style.display = '';
        uiElements.completeReplayBtn.textContent = 'Replay Level 4';
        uiElements.completeTitleBtn.textContent = 'Title Screen';
      } else if (currentLevelIndex === 4) {
        uiElements.completeEyebrow.textContent = 'Celestial Sanctuary Illuminated';
        uiElements.completeHeading.textContent = 'LEVEL 5 COMPLETED';
        uiElements.completeSummary.textContent =
          'You awakened the Three Ancient Bells, harmonized the Chamber, opened the Resonance Gates, and ignited the Central Tower ' +
          '(' + score.total + ' resonance Ã‚Â· ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 6 Ã¢â‚¬â€œ The Shadow Realm lies swallowed in darkness beyond the resonance chambers!';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 6';
        uiElements.completeReplayBtn.style.display = '';
        uiElements.completeReplayBtn.textContent = 'Replay Level 5';
        uiElements.completeTitleBtn.textContent = 'Title Screen';
      } else if (currentLevelIndex === 5) {
        uiElements.completeEyebrow.textContent = 'The Shadow Realm Awakens';
        uiElements.completeHeading.textContent = 'LEVEL 6 COMPLETED';
        uiElements.completeSummary.textContent =
          'You bent starlight across the dark ruins, banished the creeping shadows, and restored all ' +
          shadowState.sealsRestored + ' / ' + shadowState.totalSeals + ' Light Seals ' +
          '(' + score.total + ' resonance · ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 7 – The Celestial Temple rises above golden clouds!';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = '';
        uiElements.nextLevelBtn.textContent = 'Continue to Level 7';
        uiElements.completeReplayBtn.style.display = '';
        uiElements.completeReplayBtn.textContent = 'Replay Level 6';
        uiElements.completeTitleBtn.textContent = 'Title Screen';
      } else {
        uiElements.completeEyebrow.textContent = 'The Celestial Temple Awakens';
        uiElements.completeHeading.textContent = 'LEVEL 7 COMPLETED';
        uiElements.completeSummary.textContent =
          'You awakened the Celestial Crystal and opened the Lantern Gate above the skyward spires ' +
          '(' + score.total + ' resonance · ' + formatTime(timer.elapsed) + '). ' +
          'Campaign Progress: ' + campaignProgress.completedLevels.length + ' / ' + TOTAL_PLANNED_LEVELS + ' chambers completed.';
        if (uiElements.completeTeaser) {
          uiElements.completeTeaser.textContent =
            'Next Chamber Preview: Level 8 – The Final Resonance (unlocked for future milestone).';
          uiElements.completeTeaser.style.display = '';
        }
        uiElements.nextLevelBtn.style.display = 'none';
        uiElements.completeReplayBtn.style.display = '';
        uiElements.completeReplayBtn.textContent = 'Replay Level 7';
        uiElements.completeTitleBtn.textContent = 'Title Screen';
      }
    } else if (gameStatus.mode === 'victory') {
      uiElements.completeEyebrow.textContent = 'FRESNEL CARILLON';
      uiElements.completeHeading.textContent = 'THE FINAL RESONANCE RESTORED';
      uiElements.completeSummary.textContent =
        'All five chambers sing as one living carillon across sea, harbor, cavern, and celestial spire ' +
        '(' + score.total + ' resonance Ã‚Â· ' + sanctuaryState.relicsCollected + '/' + sanctuaryState.totalRelics + ' Sanctuary Relics Ã‚Â· ' + formatTime(timer.elapsed) + ').';
      if (uiElements.completeTeaser) {
        uiElements.completeTeaser.textContent = 'CAMPAIGN COMPLETED Ã¢â‚¬â€œ 5/5';
        uiElements.completeTeaser.style.display = '';
      }
      uiElements.nextLevelBtn.style.display = '';
      uiElements.nextLevelBtn.textContent = 'Play Again';
      uiElements.completeReplayBtn.style.display = 'none';
      uiElements.completeTitleBtn.textContent = 'Return to Main Menu';
    } else if (gameStatus.mode === 'timeout') {
      uiElements.completeEyebrow.textContent = 'Tide Clock Expired';
      uiElements.completeHeading.textContent = 'The Chimes Faded';
      uiElements.completeSummary.textContent =
        'The timer ran out before entering the Lantern Gate. Restart the chamber and try again!';
      if (uiElements.completeTeaser) {
        uiElements.completeTeaser.style.display = 'none';
      }
      uiElements.nextLevelBtn.style.display = 'none';
      uiElements.completeReplayBtn.style.display = '';
      uiElements.completeTitleBtn.textContent = 'Title Screen';
    }

    focusActiveOverlayPrimary();
  }

  function handleMenuArrowNavigation(direction) {
    const activeOverlay = document.querySelector('.overlay-screen:not(.is-hidden)');
    if (!activeOverlay) return false;
    const buttons = Array.prototype.slice.call(activeOverlay.querySelectorAll('button')).filter(function (btn) {
      return btn.style.display !== 'none' && !btn.disabled;
    });
    if (buttons.length === 0) return false;
    const idx = buttons.indexOf(document.activeElement);
    const nextIdx = idx === -1 ? 0 : (idx + direction + buttons.length) % buttons.length;
    buttons[nextIdx].focus();
    return true;
  }

  function bindInputs() {
    if (runtime.listenersBound) return;
    window.addEventListener('keydown', function (e) {
      const code = e.code;
      const targetTag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      const isTextInput = targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT';
      if (isTextInput) return;

      // Accessible keyboard navigation inside visible menu dialogs
      if (gameStatus.mode !== 'playing' && (code === 'ArrowDown' || code === 'ArrowUp')) {
        if (handleMenuArrowNavigation(code === 'ArrowDown' ? 1 : -1)) {
          e.preventDefault();
          return;
        }
      }

      // Prevent browser scrolling and focus cycling during active gameplay
      if (gameStatus.mode === 'playing' && (
        code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' ||
        code === 'Space' || code === 'Tab'
      )) {
        e.preventDefault();
      }

      if (code === 'ArrowLeft' || code === 'KeyA') {
        inputState.left = true;
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        inputState.right = true;
      } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
        if (!e.repeat && !inputState.up) {
          inputState.jumpPressed = true;
        }
        inputState.up = true;
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        inputState.down = true;
      } else if (code === 'KeyE' || code === 'Enter' || code === 'KeyF') {
        if (!e.repeat && gameStatus.mode === 'playing') {
          inputState.interactPressed = true;
          e.preventDefault();
        }
      } else if (code === 'Tab') {
        if (!e.repeat && gameStatus.mode === 'playing') {
          cycleSelectedBell(e.shiftKey ? -1 : 1);
          e.preventDefault();
        }
      } else if (/^(Digit|Numpad)[1-9]$/.test(code)) {
        if (!e.repeat && gameStatus.mode === 'playing') {
          const bellIndex = parseInt(code.slice(-1), 10) - 1;
          if (bellIndex >= 0 && bellIndex < bellStates.length) {
            strikeBell(bellStates[bellIndex]);
          }
        }
      } else if (code === 'KeyP' || code === 'Escape') {
        if (!e.repeat && (gameStatus.mode === 'playing' || gameStatus.mode === 'paused')) {
          togglePause();
        }
      } else if (code === 'KeyR') {
        if (!e.repeat && (gameStatus.mode === 'playing' || gameStatus.mode === 'paused')) {
          resetCurrentChamber();
        }
      } else if (code === 'KeyM') {
        if (!e.repeat) {
          toggleMute();
        }
      }
    });

    window.addEventListener('keyup', function (e) {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') inputState.left = false;
      else if (code === 'ArrowRight' || code === 'KeyD') inputState.right = false;
      else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') inputState.up = false;
      else if (code === 'ArrowDown' || code === 'KeyS') inputState.down = false;
    });

    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearInputs();
      }
    });

    runtime.canvas.addEventListener('pointermove', function (e) {
      if (gameStatus.mode !== 'playing') {
        carillonState.hoveredBellId = null;
        carillonState.hoveredCrystalId = null;
        shadowState.hoveredMirrorId = null;
        shadowState.hoveredSealId = null;
        runtime.canvas.style.cursor = 'default';
        return;
      }
      const pos = screenToWorld(e.clientX, e.clientY);
      inputState.pointer.x = pos.x;
      inputState.pointer.y = pos.y;
      const hoveredBell = findBellAtWorldPoint(pos.x, pos.y);
      const hoveredCrystal = findCrystalAtWorldPoint(pos.x, pos.y);
      const hoveredMirror = findShadowMirrorAtWorldPoint(pos.x, pos.y);
      const hoveredSeal = findShadowSealAtWorldPoint(pos.x, pos.y);
      const nextHoveredId = hoveredBell ? hoveredBell.id : null;
      const nextHoveredCrystalId = hoveredCrystal ? hoveredCrystal.id : null;
      const nextHoveredMirrorId = hoveredMirror ? hoveredMirror.id : null;
      const nextHoveredSealId = hoveredSeal ? hoveredSeal.id : null;
      if (
        carillonState.hoveredBellId !== nextHoveredId ||
        carillonState.hoveredCrystalId !== nextHoveredCrystalId ||
        shadowState.hoveredMirrorId !== nextHoveredMirrorId ||
        shadowState.hoveredSealId !== nextHoveredSealId
      ) {
        carillonState.hoveredBellId = nextHoveredId;
        carillonState.hoveredCrystalId = nextHoveredCrystalId;
        shadowState.hoveredMirrorId = nextHoveredMirrorId;
        shadowState.hoveredSealId = nextHoveredSealId;
        updateHud();
      }
      const overOpenGate = gateStatus.isOpen && pointInRect(pos.x, pos.y, gateStatus);
      const overCavernMech = cavernState.enabled && (
        distance(pos.x, pos.y, cavernState.echoTotem.x, cavernState.echoTotem.y) <= cavernState.echoTotem.radius + 10 ||
        (cavernState.resonanceDoorOpen &&
          distance(pos.x, pos.y, cavernState.centralCrystal.x, cavernState.centralCrystal.y) <= cavernState.centralCrystal.radius + 10)
      );
      let overSanctuaryMech = false;
      if (sanctuaryState.enabled) {
        if (sanctuaryState.gate2Open && distance(pos.x, pos.y, sanctuaryState.centralAltar.x, sanctuaryState.centralAltar.y) <= sanctuaryState.centralAltar.radius + 12) {
          overSanctuaryMech = true;
        } else {
          for (let ai = 0; ai < sanctuaryState.ancientBells.length; ai++) {
            const ab = sanctuaryState.ancientBells[ai];
            if (distance(pos.x, pos.y, ab.x, ab.y) <= 32) {
              overSanctuaryMech = true;
              break;
            }
          }
        }
      }
      const overCelestialCrystal = Boolean(
        celestialState.enabled &&
        celestialState.crystal &&
        distance(pos.x, pos.y, celestialState.crystal.x, celestialState.crystal.y) <= celestialState.crystal.radius + 16
      );
      runtime.canvas.style.cursor = (
        hoveredBell || hoveredCrystal || hoveredMirror || hoveredSeal || overOpenGate || overCavernMech || overSanctuaryMech || overCelestialCrystal
      ) ? 'pointer' : 'default';
    });

    runtime.canvas.addEventListener('pointerleave', function () {
      carillonState.hoveredBellId = null;
      carillonState.hoveredCrystalId = null;
      shadowState.hoveredMirrorId = null;
      shadowState.hoveredSealId = null;
      runtime.canvas.style.cursor = 'default';
    });

    runtime.canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      audioEngine.ensureContext();
      const pos = screenToWorld(e.clientX, e.clientY);
      inputState.pointer.x = pos.x;
      inputState.pointer.y = pos.y;
      inputState.pointer.isDown = true;
      if (gameStatus.mode === 'playing') {
        handleCanvasClick(pos.x, pos.y);
      }
    });

    window.addEventListener('pointerup', function () {
      inputState.pointer.isDown = false;
    });

    window.addEventListener('resize', resizeCanvas);
    if (typeof ResizeObserver !== 'undefined' && runtime.stageEl && !runtime.resizeObserver) {
      runtime.resizeObserver = new ResizeObserver(resizeCanvas);
      runtime.resizeObserver.observe(runtime.stageEl);
    }
    window.addEventListener('pagehide', cleanupGame);

    // Touch controls
    bindHoldButton('touch-left', function (down) { inputState.left = down; });
    bindHoldButton('touch-right', function (down) { inputState.right = down; });
    bindHoldButton('touch-jump', function (down) {
      if (down) inputState.jumpPressed = true;
      inputState.up = down;
    });
    const touchInteract = document.getElementById('touch-interact');
    if (touchInteract) {
      touchInteract.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        audioEngine.ensureContext();
        inputState.interactPressed = true;
      });
    }
  }

  function bindHoldButton(id, handler) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      audioEngine.ensureContext();
      handler(true);
    });
    el.addEventListener('pointerup', function () { handler(false); });
    el.addEventListener('pointercancel', function () { handler(false); });
    el.addEventListener('pointerleave', function () { handler(false); });
  }

  function toggleMute() {
    audioEngine.muted = !audioEngine.muted;
    if (audioEngine.muted) {
      audioEngine.stopAllVoices();
      audioEngine.suspend();
    } else if (gameStatus.mode !== 'paused') {
      audioEngine.resume();
    }
    const label = audioEngine.muted ? 'Audio: Off' : 'Audio: On';
    const pressed = String(audioEngine.muted);
    if (uiElements.muteBtn) {
      uiElements.muteBtn.textContent = label;
      uiElements.muteBtn.setAttribute('aria-pressed', pressed);
    }
    if (uiElements.pauseMuteBtn) {
      uiElements.pauseMuteBtn.textContent = label;
      uiElements.pauseMuteBtn.setAttribute('aria-pressed', pressed);
    }
  }

  function bindUiElements() {
    uiElements.hud = document.getElementById('hud');
    uiElements.hudLevel = document.getElementById('hud-level');
    uiElements.hudStatus = document.getElementById('hud-status');
    uiElements.hudHealthChip = document.getElementById('hud-health-chip');
    uiElements.hudHealth = document.getElementById('hud-health');
    uiElements.hudHealthFill = document.getElementById('hud-health-fill');
    uiElements.hudObjective = document.getElementById('hud-objective');
    uiElements.hudPuzzleLabel = document.getElementById('hud-puzzle-label');
    uiElements.hudPuzzle = document.getElementById('hud-puzzle');
    uiElements.hudNoteLabel = document.getElementById('hud-note-label');
    uiElements.hudNote = document.getElementById('hud-note');
    uiElements.hudGateLabel = document.getElementById('hud-gate-label');
    uiElements.hudGate = document.getElementById('hud-gate');
    uiElements.hudProgress = document.getElementById('hud-progress');
    uiElements.hudTimer = document.getElementById('hud-timer');
    uiElements.hudScore = document.getElementById('hud-score');

    uiElements.titleScreen = document.getElementById('title-screen');
    uiElements.titleProgress = document.getElementById('title-progress');
    uiElements.titleChapters = document.getElementById('title-chapters');
    uiElements.continueLevel2Btn = document.getElementById('continue-level2-btn');
    uiElements.level2IntroScreen = document.getElementById('level2-intro-screen');
    uiElements.level3IntroScreen = document.getElementById('level3-intro-screen');
    uiElements.level4IntroScreen = document.getElementById('level4-intro-screen');
    uiElements.level5IntroScreen = document.getElementById('level5-intro-screen');
    uiElements.level6IntroScreen = document.getElementById('level6-intro-screen');
    uiElements.level7IntroScreen = document.getElementById('level7-intro-screen');
    uiElements.pauseScreen = document.getElementById('pause-screen');
    uiElements.pauseLevelInfo = document.getElementById('pause-level-info');
    uiElements.pauseMuteBtn = document.getElementById('pause-mute-btn');
    uiElements.completeScreen = document.getElementById('complete-screen');
    uiElements.gameoverScreen = document.getElementById('gameover-screen');
    uiElements.gameoverReplayBtn = document.getElementById('gameover-replay-btn');
    uiElements.gameoverTitleBtn = document.getElementById('gameover-title-btn');
    uiElements.completeEyebrow = document.getElementById('complete-eyebrow');
    uiElements.completeHeading = document.getElementById('complete-heading');
    uiElements.completeSummary = document.getElementById('complete-summary');
    uiElements.completeTeaser = document.getElementById('complete-teaser');

    uiElements.startBtn = document.getElementById('start-btn');
    uiElements.beginLevel2Btn = document.getElementById('begin-level2-btn');
    uiElements.introTitleBtn = document.getElementById('intro-title-btn');
    uiElements.beginLevel3Btn = document.getElementById('begin-level3-btn');
    uiElements.level3IntroTitleBtn = document.getElementById('level3-intro-title-btn');
    uiElements.beginLevel4Btn = document.getElementById('begin-level4-btn');
    uiElements.level4IntroTitleBtn = document.getElementById('level4-intro-title-btn');
    uiElements.beginLevel5Btn = document.getElementById('begin-level5-btn');
    uiElements.level5IntroTitleBtn = document.getElementById('level5-intro-title-btn');
    uiElements.beginLevel6Btn = document.getElementById('begin-level6-btn');
    uiElements.level6IntroTitleBtn = document.getElementById('level6-intro-title-btn');
    uiElements.beginLevel7Btn = document.getElementById('begin-level7-btn');
    uiElements.level7IntroTitleBtn = document.getElementById('level7-intro-title-btn');
    uiElements.muteBtn = document.getElementById('mute-btn');
    uiElements.pauseBtn = document.getElementById('pause-btn');
    uiElements.resetBtn = document.getElementById('reset-btn');
    uiElements.titleBtn = document.getElementById('title-btn');
    uiElements.resumeBtn = document.getElementById('resume-btn');
    uiElements.pauseResetBtn = document.getElementById('pause-reset-btn');
    uiElements.pauseTitleBtn = document.getElementById('pause-title-btn');
    uiElements.nextLevelBtn = document.getElementById('next-level-btn');
    uiElements.completeReplayBtn = document.getElementById('complete-replay-btn');
    uiElements.completeTitleBtn = document.getElementById('complete-title-btn');
    uiElements.touchInteract = document.getElementById('touch-interact');

    if (runtime.listenersBound) return;
    uiElements.startBtn.addEventListener('click', startGame);
    if (uiElements.titleChapters) {
      uiElements.titleChapters.addEventListener('click', function (e) {
        const btn = e.target && e.target.closest ? e.target.closest('.chapter-btn[data-level]') : null;
        if (!btn || btn.disabled) return;
        launchChapterFromTitle(Number(btn.getAttribute('data-level')));
      });
    }
    if (uiElements.continueLevel2Btn) {
      uiElements.continueLevel2Btn.addEventListener('click', continueFromTitle);
    }
    if (uiElements.beginLevel2Btn) {
      uiElements.beginLevel2Btn.addEventListener('click', beginLevel2);
    }
    if (uiElements.introTitleBtn) {
      uiElements.introTitleBtn.addEventListener('click', returnToTitle);
    }
    if (uiElements.beginLevel3Btn) {
      uiElements.beginLevel3Btn.addEventListener('click', function () {
        beginLevel(2);
      });
    }
    if (uiElements.level3IntroTitleBtn) {
      uiElements.level3IntroTitleBtn.addEventListener('click', returnToTitle);
    }
    if (uiElements.beginLevel4Btn) {
      uiElements.beginLevel4Btn.addEventListener('click', function () {
        beginLevel(3);
      });
    }
    if (uiElements.level4IntroTitleBtn) {
      uiElements.level4IntroTitleBtn.addEventListener('click', returnToTitle);
    }
    if (uiElements.beginLevel5Btn) {
      uiElements.beginLevel5Btn.addEventListener('click', function () {
        beginLevel(4);
      });
    }
    if (uiElements.level5IntroTitleBtn) {
      uiElements.level5IntroTitleBtn.addEventListener('click', returnToTitle);
    }
    if (uiElements.beginLevel6Btn) {
      uiElements.beginLevel6Btn.addEventListener('click', function () {
        beginLevel(5);
      });
    }
    if (uiElements.level6IntroTitleBtn) {
      uiElements.level6IntroTitleBtn.addEventListener('click', returnToTitle);
    }
    if (uiElements.beginLevel7Btn) {
      uiElements.beginLevel7Btn.addEventListener('click', beginLevel7);
    }
    if (uiElements.level7IntroTitleBtn) {
      uiElements.level7IntroTitleBtn.addEventListener('click', returnToTitle);
    }
    uiElements.muteBtn.addEventListener('click', toggleMute);
    if (uiElements.pauseMuteBtn) {
      uiElements.pauseMuteBtn.addEventListener('click', toggleMute);
    }
    uiElements.pauseBtn.addEventListener('click', togglePause);
    uiElements.resetBtn.addEventListener('click', resetCurrentChamber);
    uiElements.titleBtn.addEventListener('click', returnToTitle);
    uiElements.resumeBtn.addEventListener('click', togglePause);
    uiElements.pauseResetBtn.addEventListener('click', resetCurrentChamber);
    uiElements.pauseTitleBtn.addEventListener('click', returnToTitle);
    uiElements.nextLevelBtn.addEventListener('click', advanceToNextLevel);
    uiElements.completeReplayBtn.addEventListener('click', resetCurrentChamber);
    uiElements.completeTitleBtn.addEventListener('click', returnToTitle);
    if (uiElements.gameoverReplayBtn) {
      uiElements.gameoverReplayBtn.addEventListener('click', resetCurrentChamber);
    }
    if (uiElements.gameoverTitleBtn) {
      uiElements.gameoverTitleBtn.addEventListener('click', returnToTitle);
    }
  }

  function cleanupGame() {
    if (runtime.rafId) {
      window.cancelAnimationFrame(runtime.rafId);
      runtime.rafId = 0;
    }
    if (runtime.resizeObserver) {
      runtime.resizeObserver.disconnect();
      runtime.resizeObserver = null;
    }
    audioEngine.stopAllVoices();
    clearInputs();
    runtime.gradientCache = {};
    runtime.textWidthCache = {};
    runtime.lastFrameTime = 0;
    runtime.initialized = false;
  }

  function gameLoop(timestamp) {
    if (!runtime.lastFrameTime) {
      runtime.lastFrameTime = timestamp;
    }
    const dt = Math.min(0.05, Math.max(0, (timestamp - runtime.lastFrameTime) / 1000));
    runtime.lastFrameTime = timestamp;

    updateSimulation(dt);
    renderFrame();

    runtime.rafId = window.requestAnimationFrame(gameLoop);
  }

  function initGame() {
    if (runtime.initialized) return;
    runtime.initialized = true;

    runtime.stageEl = document.getElementById('stage');
    runtime.canvas = document.getElementById('game-canvas');
    runtime.ctx = runtime.canvas.getContext('2d');
    runtime.stars = createStars(62);
    runtime.clouds = createClouds(7);
    runtime.ambientMotes = createAmbientMotes(26);

    loadCampaignProgress();
    bindUiElements();
    bindInputs();
    runtime.listenersBound = true;
    resizeCanvas();
    transitionGameMode('title', true);
    timer.isRunning = false;
    loadLevel(0, false);
    syncOverlays();
    updateHud();

    runtime.rafId = window.requestAnimationFrame(gameLoop);
  }

  // =========================================================================
  // 11. BOOTSTRAP & PUBLIC DEBUG / EXPANSION HOOK
  // =========================================================================

  window.FresnelCarillon = Object.freeze({
    initGame: initGame,
    resetGame: resetGame,
    destroy: cleanupGame,
    damagePlayer: damagePlayer,
    healPlayer: healPlayer,
    stepFrame: function (dt) {
      updateSimulation(dt);
      renderFrame();
    },
    renderCelestialTempleBackground: renderCelestialTempleBackground,
    createCelestialCrystal: createCelestialCrystal,
    getState: function () {
      return {
        currentLevel: currentLevel,
        gameStatus: gameStatus,
        campaignProgress: campaignProgress,
        playerStatus: playerStatus,
        bellStates: bellStates,
        carillonState: carillonState,
        chordState: chordState,
        stormState: stormState,
        refractionState: refractionState,
        harborState: harborState,
        cavernState: cavernState,
        sanctuaryState: sanctuaryState,
        shadowState: shadowState,
        celestialState: celestialState,
        movingPlatforms: runtime.movingPlatforms,
        collectibles: runtime.collectibles,
        puzzleProgress: puzzleProgress,
        gateStatus: gateStatus,
        guidanceState: guidanceState,
        completionSequence: completionSequence,
        timer: timer,
        score: score
      };
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
})();



