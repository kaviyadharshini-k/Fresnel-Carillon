/**
 * The Fresnel Carillon — Phase 1 Foundation
 * -----------------------------------------
 * Sets up the HTML5 canvas, DPR-aware resizing, initialization,
 * main animation loop, and a dark coastal lighthouse background scene.
 *
 * No gameplay systems, controls, or puzzle mechanics are implemented yet.
 */

(function () {
  "use strict";

  const CONFIG = {
    maxDeltaSeconds: 0.05,
    starCount: 115,
    cloudCount: 9,
    moteCount: 48,
    horizonRatio: 0.64,
    lighthouseXRatio: 0.76,
    beamPeriodSeconds: 10.5,
    statusUpdateInterval: 0.5,
    palette: {
      skyTop: "#040810",
      skyUpper: "#081220",
      skyMid: "#102033",
      skyHorizon: "#1c3145",
      moonCore: "#f0e8d4",
      moonGlow: "rgba(190, 214, 238, 0.22)",
      waterDeep: "#040911",
      waterMid: "#091826",
      waterSurface: "#142a3d",
      cliffFar: "#0b141f",
      cliffMid: "#081019",
      cliffNear: "#04090f",
      stoneLit: "#2d3b49",
      stoneMid: "#1b2633",
      stoneDark: "#0e1620",
      copperDome: "#1d3a3a",
      copperEdge: "#3e6b65",
      amberCore: "#fff4cf",
      amberMid: "#f6c86b",
      amberGlow: "#d99234",
    },
    bells: [
      { note: "C4", freq: 261.63, key: "1", color: "#f6c86b" },
      { note: "D4", freq: 293.66, key: "2", color: "#f4b362" },
      { note: "E4", freq: 329.63, key: "3", color: "#79d1c3" },
      { note: "G4", freq: 392.00, key: "4", color: "#8abcf2" },
      { note: "B4", freq: 493.38, key: "5", color: "#c9a8f5" },
    ],
    chordWindowSeconds: 4.0,
    targetChord: {
      name: "C Major",
      notes: ["C4", "E4", "G4"],
      points: 100,
    },
    gateResonateDuration: 0.75,
    maxHealth: 3,
    victoryX: -84,
    level1: {
      name: "The Silent Beacon",
      fogEnabled: false,
      spotlightRestriction: false,
    },
    progressStorageKey: "fresnel_carillon_progress_v1",
    levels: [
      {
        id: 1,
        name: "The Silent Beacon",
        chordName: "C Major",
        notes: ["C4", "E4", "G4"],
        points: 100,
        windowSeconds: 4.0,
        fogEnabled: false,
        fogIntensity: 0,
        fogSpeed: 0,
        spotlightEnabled: false,
        spotlightSpeed: 0.45,
        spotlightSpread: 0.24,
      },
      {
        id: 2,
        name: "The Refracted Storm",
        chordName: "G Major",
        notes: ["D4", "G4", "B4"],
        points: 150,
        windowSeconds: 3.8,
        fogEnabled: true,
        fogIntensity: 0.42,
        fogSpeed: 0.68,
        spotlightEnabled: true,
        spotlightSpeed: 0.62,
        spotlightSpread: 0.23,
        stormEnabled: true,
        timeLimit: 45,
      },
      {
        id: 3,
        name: "The Forgotten Harbour",
        chordName: "E Minor",
        notes: ["E4", "G4", "B4"],
        chordSequence: [
          { name: "E Minor", notes: ["E4", "G4", "B4"], points: 150 },
          { name: "C Major", notes: ["C4", "E4", "G4"], points: 200 },
        ],
        points: 200,
        windowSeconds: 4.0,
        fogEnabled: true,
        fogIntensity: 0.54,
        fogSpeed: 0.78,
        spotlightEnabled: true,
        spotlightSpeed: 0.72,
        spotlightSpread: 0.21,
        harborEnabled: true,
        timeLimit: 60,
        introText: "Unlock both harbour gates with E Minor then C Major while dodging the swaying buoy.",
        victoryText: "The Forgotten Harbour beacons blaze once more across the abandoned pier.",
      },
      {
        id: 4,
        name: "The Echoing Caverns",
        chordName: "C sus2",
        notes: ["C4", "D4", "G4"],
        chordSequence: [
          { name: "C sus2", notes: ["C4", "D4", "G4"], points: 150 },
          { name: "G Major", notes: ["D4", "G4", "B4"], points: 200 },
        ],
        points: 250,
        windowSeconds: 3.6,
        fogEnabled: true,
        fogIntensity: 0.72,
        fogSpeed: 1.0,
        spotlightEnabled: true,
        spotlightSpeed: 0.88,
        spotlightSpread: 0.19,
        cavernEnabled: true,
        harborEnabled: true,
        timeLimit: 55,
        introText: "Play C sus2 then G Major inside the echoing caverns while avoiding moving hazards.",
        victoryText: "Your echoes awaken the cavern crystals and clear the subterranean passage!",
      },
      {
        id: 5,
        name: "The Final Resonance",
        chordName: "C Major",
        notes: ["C4", "E4", "G4"],
        chordSequence: [
          { name: "C Major", notes: ["C4", "E4", "G4"], points: 150 },
          { name: "E Minor", notes: ["E4", "G4", "B4"], points: 200 },
          { name: "C maj7", notes: ["C4", "E4", "G4", "B4"], points: 350 },
        ],
        points: 350,
        windowSeconds: 4.5,
        fogEnabled: true,
        fogIntensity: 0.88,
        fogSpeed: 1.25,
        dynamicFog: true,
        fogBands: 8,
        spotlightEnabled: true,
        spotlightSpeed: 1.18,
        spotlightSpread: 0.17,
        stormEnabled: true,
        harborEnabled: true,
        cavernEnabled: false,
        timeLimit: 70,
        victoryText: "All five beacons shine as one! The Final Resonance is complete.",
      },
    ],
  };

  const state = {
    canvas: null,
    ctx: null,
    statusEl: null,
    titleScreenEl: null,
    startButtonEl: null,
    hudEl: null,
    hudHealthEl: null,
    hudStageEl: null,
    hudScoreEl: null,
    hudModeEl: null,
    hudBellEl: null,
    hudGateEl: null,
    hudTimerWrapEl: null,
    hudLevelTimerEl: null,
    chordNotesEl: null,
    chordTimerEl: null,
    chordBarEl: null,
    chordFeedbackEl: null,
    envWarningEl: null,
    levelBriefEl: null,
    pauseButtonEl: null,
    muteButtonEl: null,
    isMuted: false,
    ambientGain: null,
    ambientStarted: false,
    restartButtonEl: null,
    menuButtonEl: null,
    stateModalEl: null,
    modalEyebrowEl: null,
    modalTitleEl: null,
    modalSummaryEl: null,
    modalLevelEl: null,
    modalScoreEl: null,
    modalHealthEl: null,
    resumeButtonEl: null,
    continueButtonEl: null,
    levelSelectEl: null,
    progressSummaryEl: null,
    modalRestartButtonEl: null,
    modalTitleButtonEl: null,
    carillonBarEl: null,
    bellChipEls: [],
    audioCtx: null,
    selectedBell: 0,
    bellStates: CONFIG.bells.map(() => ({ ring: 0, swingPhase: 0 })),
    ripples: [],
    chordBuffer: [],
    chordTimeLeft: 0,
    chordFeedbackTimer: 0,
    health: CONFIG.maxHealth,
    levelElapsed: 0,
    levelTimeLeft: 0,
    lightningAlpha: 0,
    rainDrops: [],
    gateIndex: 0,
    hurtCooldown: 0,
    harborCrate: {
      x: -48,
      y: 26,
      w: 16,
      h: 16,
      baseY: 26,
    },
    unlockedLevel: 1,
    completedLevels: [],
    gate: {
      // Positioned across the cliff terrace path left of the lighthouse keeper's spawn
      x: -58,
      y: 4,
      w: 14,
      h: 44,
      status: "SEALED", // "SEALED" | "RESONATING" | "UNLOCKED"
      resonateTimer: 0,
      openProgress: 0, // 0 = closed, 1 = fully open
    },
    mode: "title", // "title" | "playing" | "paused" | "victory" | "defeat"
    stage: 1,
    score: 0,
    width: 0,
    height: 0,
    dpr: 1,
    elapsed: 0,
    lastTimestamp: 0,
    rafId: 0,
    fpsAccumulator: 0,
    fpsFrames: 0,
    currentFps: 0,
    statusTimer: 0,
    stars: [],
    clouds: [],
    motes: [],
    keys: {},
    player: {
      // Normalized offsets relative to the cliff headland so resize keeps the keeper grounded
      offsetX: -18,
      offsetY: 22,
      vx: 0,
      vy: 0,
      width: 20,
      height: 36,
      facing: 1, // 1 = right, -1 = left
      walkPhase: 0,
      isMoving: false,
      colliding: false,
    },
  };

  /**
   * Deterministic-style random helper returning a float in [min, max).
   */
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  /**
   * Pre-generate stars, cloud banks, and coastal mist motes using normalized coordinates
   * so the scene adapts cleanly to any viewport resize.
   */
  function createSceneElements() {
    state.stars = [];
    for (let i = 0; i < CONFIG.starCount; i++) {
      state.stars.push({
        x: Math.random(),
        y: randRange(0.02, CONFIG.horizonRatio - 0.06),
        radius: randRange(0.55, 1.85),
        alpha: randRange(0.22, 0.88),
        twinkleSpeed: randRange(0.8, 2.8),
        phase: randRange(0, Math.PI * 2),
      });
    }

    state.clouds = [];
    for (let i = 0; i < CONFIG.cloudCount; i++) {
      const layer = i % 3;
      state.clouds.push({
        x: randRange(-0.2, 1.2),
        y: randRange(0.08 + layer * 0.08, CONFIG.horizonRatio - 0.04),
        width: randRange(0.22, 0.44),
        height: randRange(0.045, 0.095),
        speed: randRange(0.003, 0.0085) * (0.65 + layer * 0.35),
        alpha: randRange(0.055, 0.13),
        layer,
      });
    }

    state.motes = [];
    for (let i = 0; i < CONFIG.moteCount; i++) {
      state.motes.push({
        x: Math.random(),
        y: randRange(CONFIG.horizonRatio - 0.28, 0.99),
        radius: randRange(0.9, 2.6),
        speedX: randRange(0.006, 0.018),
        speedY: randRange(-0.004, 0.004),
        alpha: randRange(0.08, 0.28),
        phase: randRange(0, Math.PI * 2),
      });
    }

    state.rainDrops = [];
    for (let i = 0; i < 85; i++) {
      state.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: randRange(12, 24),
        speed: randRange(0.85, 1.45),
        alpha: randRange(0.14, 0.34),
      });
    }
  }

  /**
   * Resize the canvas backing store to match the viewport and devicePixelRatio.
   */
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    state.dpr = dpr;
    state.width = width;
    state.height = height;

    state.canvas.width = Math.max(1, Math.floor(width * dpr));
    state.canvas.height = Math.max(1, Math.floor(height * dpr));
    state.canvas.style.width = `${width}px`;
    state.canvas.style.height = `${height}px`;

    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Compute key lighthouse anchor coordinates from the current viewport dimensions.
   */
  function getLighthouseMetrics() {
    const w = state.width;
    const h = state.height;
    const horizonY = h * CONFIG.horizonRatio;
    const scale = Math.max(0.62, Math.min(1.22, Math.min(w / 1280, h / 720)));

    const cliffTopY = horizonY + 12 * scale;
    const baseX = Math.min(w - 110 * scale, w * CONFIG.lighthouseXRatio);
    const towerHeight = 265 * scale;
    const towerBaseWidth = 66 * scale;
    const towerTopWidth = 34 * scale;
    const lanternY = cliffTopY - towerHeight - 24 * scale;

    return {
      horizonY,
      scale,
      cliffTopY,
      baseX,
      towerHeight,
      towerBaseWidth,
      towerTopWidth,
      lanternX: baseX,
      lanternY,
    };
  }

  /**
   * Compute walkable bounds and solid obstacle AABBs in cliff-local coordinates
   * (relative to metrics.baseX, metrics.cliffTopY, divided by metrics.scale).
   */
  function getPlayfieldLocalBounds() {
    const obstacles = [
      // Keeper's cottage solid footprint (right of tower)
      { x: 26, y: -12, w: 54, h: 28, label: "cottage" },
      // Small weathered boulder on the far-left cliff terrace
      { x: -102, y: 12, w: 22, h: 16, label: "boulder" },
    ];

    // Acoustic gate blocks passage while SEALED or RESONATING; open when UNLOCKED
    if (state.gate.status !== "UNLOCKED") {
      obstacles.push({
        x: state.gate.x,
        y: state.gate.y,
        w: state.gate.w,
        h: state.gate.h,
        label: "gate",
      });
    }

    return {
      minX: -112,
      maxX: 118,
      minY: 6,
      maxY: 46,
      obstacles,
    };
  }

  /**
   * Axis-aligned bounding box overlap check.
   */
  function intersects(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  /**
   * Update player movement (WASD + Arrow keys), boundary clamping, and obstacle collisions.
   * Only active when state.mode === "playing".
   */
  function updatePlayer(dt) {
    const p = state.player;
    const isPlaying = state.mode === "playing";

    let inputX = 0;
    let inputY = 0;
    if (isPlaying) {
      if (state.keys["ArrowLeft"] || state.keys["KeyA"]) inputX -= 1;
      if (state.keys["ArrowRight"] || state.keys["KeyD"]) inputX += 1;
      if (state.keys["ArrowUp"] || state.keys["KeyW"]) inputY -= 1;
      if (state.keys["ArrowDown"] || state.keys["KeyS"]) inputY += 1;
    }

    // Normalize diagonal movement so speed stays consistent
    if (inputX !== 0 && inputY !== 0) {
      const inv = 1 / Math.SQRT2;
      inputX *= inv;
      inputY *= inv;
    }

    const maxSpeed = 120; // local cliff units/sec
    const accel = 950;
    const friction = 820;

    if (inputX !== 0) {
      p.vx += inputX * accel * dt;
      if (Math.abs(p.vx) > maxSpeed) p.vx = Math.sign(p.vx) * maxSpeed;
      p.facing = inputX > 0 ? 1 : -1;
    } else {
      const drop = friction * dt;
      p.vx = Math.abs(p.vx) <= drop ? 0 : p.vx - Math.sign(p.vx) * drop;
    }

    if (inputY !== 0) {
      p.vy += inputY * accel * dt;
      if (Math.abs(p.vy) > maxSpeed * 0.72) p.vy = Math.sign(p.vy) * maxSpeed * 0.72;
    } else {
      const drop = friction * dt;
      p.vy = Math.abs(p.vy) <= drop ? 0 : p.vy - Math.sign(p.vy) * drop;
    }

    const bounds = getPlayfieldLocalBounds();
    const footW = p.width * 0.8;
    const footH = 10;
    p.colliding = false;

    // Move & resolve collisions on X axis
    let nextX = p.offsetX + p.vx * dt;
    if (nextX < bounds.minX) {
      nextX = bounds.minX;
      p.vx = 0;
      p.colliding = true;
    } else if (nextX > bounds.maxX) {
      nextX = bounds.maxX;
      p.vx = 0;
      p.colliding = true;
    }

    for (let i = 0; i < bounds.obstacles.length; i++) {
      const obs = bounds.obstacles[i];
      if (
        intersects(
          nextX - footW * 0.5,
          p.offsetY - footH,
          footW,
          footH,
          obs.x,
          obs.y,
          obs.w,
          obs.h
        )
      ) {
        if (p.vx > 0) nextX = obs.x - footW * 0.5;
        else if (p.vx < 0) nextX = obs.x + obs.w + footW * 0.5;
        p.vx = 0;
        p.colliding = true;
      }
    }
    p.offsetX = nextX;

    // Move & resolve collisions on Y axis
    let nextY = p.offsetY + p.vy * dt;
    if (nextY < bounds.minY) {
      nextY = bounds.minY;
      p.vy = 0;
      p.colliding = true;
    } else if (nextY > bounds.maxY) {
      nextY = bounds.maxY;
      p.vy = 0;
      p.colliding = true;
    }

    for (let i = 0; i < bounds.obstacles.length; i++) {
      const obs = bounds.obstacles[i];
      if (
        intersects(
          p.offsetX - footW * 0.5,
          nextY - footH,
          footW,
          footH,
          obs.x,
          obs.y,
          obs.w,
          obs.h
        )
      ) {
        if (p.vy > 0) nextY = obs.y;
        else if (p.vy < 0) nextY = obs.y + obs.h + footH;
        p.vy = 0;
        p.colliding = true;
      }
    }
    p.offsetY = nextY;

    const speed = Math.hypot(p.vx, p.vy);
    p.isMoving = speed > 6;
    if (p.isMoving) {
      p.walkPhase += dt * (6 + speed * 0.055);
    } else {
      p.walkPhase *= Math.max(0, 1 - dt * 8);
    }

    // Check if the keeper walked past the unlocked gate to trigger Victory
    if (
      isPlaying &&
      state.gate.status === "UNLOCKED" &&
      p.offsetX <= CONFIG.victoryX
    ) {
      markLevelCompleted(state.stage);
      setMode("victory");
      if (state.stage === CONFIG.levels.length) {
        playFinalVictoryFanfare();
      } else {
        playChordSuccessSound();
      }
    }
  }

  /**
   * Ensure Web Audio API AudioContext is created and resumed on user interaction.
   */
  function getAudioContext() {
    if (state.isMuted) return null;
    if (!state.audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      state.audioCtx = new AudioCtor();
    }
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume().catch(function () {});
    }
    return state.audioCtx;
  }

  /**
   * Start a soft continuous coastal ocean surf bed using filtered Web Audio noise (Phase 18).
   */
  function startAmbientOcean() {
    if (state.ambientStarted || state.isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.85;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.value = 0.045;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    state.ambientGain = gain;
    state.ambientStarted = true;
  }

  function toggleMute() {
    state.isMuted = !state.isMuted;
    if (state.muteButtonEl) {
      state.muteButtonEl.textContent = state.isMuted ? "Sound Off" : "Sound On";
    }
    if (state.ambientGain && state.audioCtx) {
      state.ambientGain.gain.setTargetAtTime(
        state.isMuted ? 0 : 0.045,
        state.audioCtx.currentTime,
        0.15
      );
    } else if (!state.isMuted && state.mode === "playing") {
      startAmbientOcean();
    }
  }

  /**
   * Synthesize a warm tubular carillon bell tone using the Web Audio API.
   */
  function playBellTone(bell) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    master.connect(ctx.destination);

    // Fundamental + harmonic prism overtones for a coastal brass bell timbre
    const partials = [
      { ratio: 1.0, gain: 0.72, decay: 2.3 },
      { ratio: 2.0, gain: 0.24, decay: 1.45 },
      { ratio: 3.01, gain: 0.11, decay: 0.9 },
    ];

    for (let i = 0; i < partials.length; i++) {
      const partial = partials[i];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(bell.freq * partial.ratio, now);

      g.gain.setValueAtTime(partial.gain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + partial.decay + 0.05);
    }

    // Echo-based sound effect inside Level 4: The Echoing Caverns (Phase 15)
    const lvl = getCurrentLevelConfig();
    if (state.mode === "playing" && lvl && lvl.cavernEnabled) {
      const echoes = [
        { delay: 0.24, gain: 0.09 },
        { delay: 0.48, gain: 0.045 },
      ];
      for (let e = 0; e < echoes.length; e++) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(bell.freq, now + echoes[e].delay);
        g.gain.setValueAtTime(0.0001, now + echoes[e].delay);
        g.gain.exponentialRampToValueAtTime(echoes[e].gain, now + echoes[e].delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + echoes[e].delay + 1.1);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + echoes[e].delay);
        osc.stop(now + echoes[e].delay + 1.15);
      }
    }
  }

  /**
   * Update the HUD readout and carillon chip highlights for the selected bell.
   */
  function updateBellUI() {
    const bell = CONFIG.bells[state.selectedBell];
    if (state.hudBellEl && bell) {
      state.hudBellEl.textContent = `${bell.note} · ${bell.freq.toFixed(2)} Hz`;
    }
    for (let i = 0; i < state.bellChipEls.length; i++) {
      state.bellChipEls[i].classList.toggle("is-selected", i === state.selectedBell);
    }
  }

  /**
   * Select a bell (0..4) and optionally strike it with sound + visual animation.
   */
  function triggerBell(index, shouldRing) {
    if (index < 0 || index >= CONFIG.bells.length) return;
    state.selectedBell = index;
    updateBellUI();

    if (!shouldRing) return;

    const bell = CONFIG.bells[index];
    const bellState = state.bellStates[index];
    bellState.ring = 1;
    bellState.swingPhase = 0;

    playBellTone(bell);

    // Emit an expanding harmonic prism ring from the struck bell on canvas
    const metrics = getLighthouseMetrics();
    const pos = getBellCanvasPosition(index, metrics);
    state.ripples.push({
      x: pos.x,
      y: pos.y + 10 * metrics.scale,
      radius: 8 * metrics.scale,
      maxRadius: 96 * metrics.scale,
      alpha: 0.85,
      color: bell.color,
    });

    const chip = state.bellChipEls[index];
    if (chip) {
      chip.classList.remove("is-ringing");
      void chip.offsetWidth;
      chip.classList.add("is-ringing");
      window.setTimeout(function () {
        chip.classList.remove("is-ringing");
      }, 220);
    }

    registerChordNote(bell.note);
  }

  /**
   * Play a grand harmonic fanfare when completing Level 5: The Final Resonance.
   */
  function playFinalVictoryFanfare() {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.05;
    const notes = [261.63, 329.63, 392.00, 493.38, 523.25, 659.25];
    for (let i = 0; i < notes.length; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(notes[i], now + i * 0.09);
      g.gain.setValueAtTime(0.0001, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.12, now + i * 0.09 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 2.2);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 2.25);
    }
  }

  /**
   * Play a harmonic C Major flourish when the chord is solved.
   */
  function playChordSuccessSound() {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + 0.06;
    const freqs = [261.63, 329.63, 392.00, 523.25];
    for (let i = 0; i < freqs.length; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[i], now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.11, now + i * 0.055 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 1.35);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 1.4);
    }
  }

  /**
   * Play a subtle low muted tone when an incorrect note or expired window resets the chord.
   */
  function playChordErrorSound() {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(112, now + 0.28);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.075, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /**
   * Display transient Correct / Incorrect chord feedback banner.
   */
  function showChordFeedback(text, isCorrect) {
    if (!state.chordFeedbackEl) return;
    state.chordFeedbackEl.textContent = text;
    state.chordFeedbackEl.classList.toggle("is-correct", isCorrect);
    state.chordFeedbackEl.classList.toggle("is-incorrect", !isCorrect);
    state.chordFeedbackEl.hidden = false;
    state.chordFeedbackTimer = 2.0;
  }

  /**
   * Update the HUD gate state badge.
   */
  function updateGateUI() {
    if (!state.hudGateEl) return;
    state.hudGateEl.textContent = state.gate.status;
    state.hudGateEl.classList.remove(
      "hud-gate-sealed",
      "hud-gate-resonating",
      "hud-gate-unlocked"
    );
    if (state.gate.status === "RESONATING") {
      state.hudGateEl.classList.add("hud-gate-resonating");
    } else if (state.gate.status === "UNLOCKED") {
      state.hudGateEl.classList.add("hud-gate-unlocked");
    } else {
      state.hudGateEl.classList.add("hud-gate-sealed");
    }
  }

  /**
   * Trigger the 0.75s RESONATING state on the acoustic gate when C Major is played.
   */
  function triggerGateUnlock() {
    if (state.gate.status !== "SEALED") return;
    state.gate.status = "RESONATING";
    state.gate.resonateTimer = CONFIG.gateResonateDuration;
    updateGateUI();
  }

  /**
   * Refresh the chord progress readout and 4-second countdown bar in the HUD.
   */
  function updateChordUI() {
    if (state.chordNotesEl) {
      const target = CONFIG.targetChord.notes;
      const slots = target.map(function (note) {
        return state.chordBuffer.indexOf(note) !== -1 ? note : "—";
      });
      state.chordNotesEl.textContent = slots.join(" · ");
    }

    const ratio = state.chordBuffer.length > 0
      ? Math.max(0, Math.min(1, state.chordTimeLeft / CONFIG.chordWindowSeconds))
      : 0;

    if (state.chordBarEl) {
      state.chordBarEl.style.width = `${(ratio * 100).toFixed(1)}%`;
    }
    if (state.chordTimerEl) {
      state.chordTimerEl.textContent =
        state.chordBuffer.length > 0
          ? `${state.chordTimeLeft.toFixed(1)}s`
          : `${CONFIG.chordWindowSeconds.toFixed(1)}s`;
    }
  }

  /**
   * Update the HUD health hearts display.
   */
  function updateHealthUI() {
    if (!state.hudHealthEl) return;
    const filled = "♥ ".repeat(Math.max(0, state.health));
    const empty = "♡ ".repeat(Math.max(0, CONFIG.maxHealth - state.health));
    state.hudHealthEl.textContent = (filled + empty).trim();
    state.hudHealthEl.setAttribute(
      "aria-label",
      `${state.health} of ${CONFIG.maxHealth} health`
    );
  }

  /**
   * Damage the keeper by 1 health on an incorrect note or expired chord window.
   */
  function applyMistakeDamage() {
    state.health = Math.max(0, state.health - 1);
    updateHealthUI();
    if (state.health <= 0 && state.mode === "playing") {
      setMode("defeat");
    }
  }

  /**
   * Load / save 5-level campaign progression in localStorage.
   */
  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(CONFIG.progressStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.unlockedLevel === "number") {
        state.unlockedLevel = Math.max(1, Math.min(CONFIG.levels.length, parsed.unlockedLevel));
      }
      if (parsed && Array.isArray(parsed.completedLevels)) {
        state.completedLevels = parsed.completedLevels.filter(function (id) {
          return id >= 1 && id <= CONFIG.levels.length;
        });
      }
    } catch (_err) {
      // Ignore storage restrictions
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(
        CONFIG.progressStorageKey,
        JSON.stringify({
          unlockedLevel: state.unlockedLevel,
          completedLevels: state.completedLevels,
        })
      );
    } catch (_err) {
      // Ignore storage restrictions
    }
  }

  function getCurrentLevelConfig() {
    const idx = Math.max(0, Math.min(CONFIG.levels.length - 1, state.stage - 1));
    return CONFIG.levels[idx];
  }

  function markLevelCompleted(levelId) {
    if (state.completedLevels.indexOf(levelId) === -1) {
      state.completedLevels.push(levelId);
    }
    if (levelId < CONFIG.levels.length && state.unlockedLevel < levelId + 1) {
      state.unlockedLevel = levelId + 1;
    }
    saveProgress();
    renderLevelSelect();
  }

  function renderLevelSelect() {
    if (state.progressSummaryEl) {
      state.progressSummaryEl.textContent = `${state.completedLevels.length} / ${CONFIG.levels.length} Completed`;
    }
    if (state.startButtonEl) {
      const nextPlay = Math.min(state.unlockedLevel, CONFIG.levels.length);
      state.startButtonEl.textContent =
        state.completedLevels.length > 0 ? `Continue Level ${nextPlay}` : "Play Level 1";
    }
    if (!state.levelSelectEl) return;

    state.levelSelectEl.innerHTML = "";
    for (let i = 0; i < CONFIG.levels.length; i++) {
      const lvl = CONFIG.levels[i];
      const unlocked = lvl.id <= state.unlockedLevel;
      const completed = state.completedLevels.indexOf(lvl.id) !== -1;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-chip";
      if (completed) btn.classList.add("is-completed");
      if (!unlocked) btn.classList.add("is-locked");
      btn.disabled = !unlocked;

      const statusText = completed ? "Completed ✓" : unlocked ? "Unlocked" : "Locked";
      btn.innerHTML =
        `<span class="level-chip-num">Level ${lvl.id}</span>` +
        `<span class="level-chip-name">${lvl.name}</span>` +
        `<span class="level-chip-status">${statusText}</span>`;

      if (unlocked) {
        (function (targetId) {
          btn.addEventListener("click", function () {
            startLevel(targetId);
          });
        })(lvl.id);
      }

      state.levelSelectEl.appendChild(btn);
    }
  }

  function startLevel(levelId) {
    const safeId = Math.max(1, Math.min(CONFIG.levels.length, levelId));
    state.stage = safeId;
    resetGame(safeId);
    setMode("playing");
    startAmbientOcean();
  }

  /**
   * Reset all gameplay progress for the active (or specified) level.
   */
  function resetGame(levelId) {
    if (typeof levelId === "number") {
      state.stage = Math.max(1, Math.min(CONFIG.levels.length, levelId));
    }
    const lvl = getCurrentLevelConfig();
    CONFIG.targetChord = {
      name: lvl.chordName,
      notes: lvl.notes,
      points: lvl.points,
    };
    CONFIG.chordWindowSeconds = lvl.windowSeconds;

    state.health = CONFIG.maxHealth;
    state.score = 0;
    state.selectedBell = 0;
    state.chordBuffer = [];
    state.chordTimeLeft = 0;
    state.chordFeedbackTimer = 0;
    state.levelElapsed = 0;
    state.levelTimeLeft = lvl.timeLimit || 0;
    state.lightningAlpha = 0;
    state.gateIndex = 0;
    state.hurtCooldown = 0;
    if (lvl.chordSequence && lvl.chordSequence.length > 0) {
      CONFIG.targetChord = {
        name: lvl.chordSequence[0].name,
        notes: lvl.chordSequence[0].notes,
        points: lvl.chordSequence[0].points,
      };
    }
    if (state.hudTimerWrapEl) {
      state.hudTimerWrapEl.hidden = !(lvl.timeLimit && lvl.timeLimit > 0);
    }
    if (state.hudLevelTimerEl && lvl.timeLimit) {
      state.hudLevelTimerEl.textContent = `${Math.ceil(state.levelTimeLeft)}s`;
    }
    state.ripples = [];
    state.keys = {};
    state.gate.status = "SEALED";
    state.gate.resonateTimer = 0;
    state.gate.openProgress = 0;
    state.player.offsetX = -18;
    state.player.offsetY = 22;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facing = 1;
    state.player.walkPhase = 0;
    state.player.isMoving = false;
    if (state.chordFeedbackEl) {
      state.chordFeedbackEl.hidden = true;
    }
    if (state.envWarningEl) {
      state.envWarningEl.hidden = true;
    }
    if (state.levelBriefEl) {
      const titleEl = state.levelBriefEl.querySelector(".brief-title");
      const stepsEl = state.levelBriefEl.querySelector(".brief-steps");
      if (titleEl) titleEl.textContent = `Level ${lvl.id}: ${lvl.name}`;
      if (stepsEl) {
        stepsEl.innerHTML =
          `1. Play <strong>${lvl.chordName} (${lvl.notes.join(", ")})</strong> in ${lvl.windowSeconds.toFixed(1)}s &rarr; ` +
          `2. Gate unlocks &rarr; 3. Move left (<strong>A / &larr;</strong>) to <strong>GOAL</strong>`;
      }
    }
    updateHealthUI();
    updateBellUI();
    updateChordUI();
    updateGateUI();
    if (state.hudStageEl) {
      state.hudStageEl.textContent = String(state.stage).padStart(2, "0");
    }
    if (state.hudScoreEl) {
      state.hudScoreEl.textContent = String(state.score).padStart(4, "0");
    }
  }

  /**
   * Track struck bells within the 4-second window and recognize C Major (C4, E4, G4).
   */
  function registerChordNote(note) {
    const target = CONFIG.targetChord.notes;

    // Start the 4-second window on the first note
    if (state.chordBuffer.length === 0) {
      state.chordTimeLeft = CONFIG.chordWindowSeconds;
    }

    // Wrong note outside C Major resets the chord buffer with incorrect feedback
    if (target.indexOf(note) === -1) {
      state.chordBuffer = [];
      state.chordTimeLeft = 0;
      playChordErrorSound();
      showChordFeedback(`Incorrect (${note}) — Play C4, E4, G4`, false);
      updateChordUI();
      applyMistakeDamage();
      return;
    }

    if (state.chordBuffer.indexOf(note) === -1) {
      state.chordBuffer.push(note);
    }

    const allMatched = target.every(function (t) {
      return state.chordBuffer.indexOf(t) !== -1;
    });

    if (allMatched) {
      state.score += CONFIG.targetChord.points;
      if (state.hudScoreEl) {
        state.hudScoreEl.textContent = String(state.score).padStart(4, "0");
      }
      state.chordBuffer = [];
      state.chordTimeLeft = 0;
      playChordSuccessSound();

      const lvl = getCurrentLevelConfig();
      if (lvl.chordSequence && state.gateIndex + 1 < lvl.chordSequence.length) {
        state.gateIndex += 1;
        const nextChord = lvl.chordSequence[state.gateIndex];
        CONFIG.targetChord = {
          name: nextChord.name,
          notes: nextChord.notes,
          points: nextChord.points,
        };
        showChordFeedback(
          `Gate ${state.gateIndex} Cleared! Next: ${nextChord.name} (${nextChord.notes.join(", ")})`,
          true
        );
      } else {
        showChordFeedback(`Correct! ${CONFIG.targetChord.name} +${CONFIG.targetChord.points}`, true);
        triggerGateUnlock();
      }

      // Celebratory golden harmonic wave across the carillon
      const metrics = getLighthouseMetrics();
      const center = getBellCanvasPosition(2, metrics);
      state.ripples.push({
        x: center.x,
        y: center.y + 8 * metrics.scale,
        radius: 16 * metrics.scale,
        maxRadius: 210 * metrics.scale,
        alpha: 0.95,
        color: "#79d1c3",
      });
    }

    updateChordUI();
  }

  /**
   * Compute the canvas position for bell index (0..4) suspended beside the lighthouse lantern.
   */
  function getBellCanvasPosition(index, metrics) {
    const { lanternX, lanternY, scale } = metrics;
    const spacing = 42 * scale;
    const startX = lanternX - 245 * scale;
    const arcLift = Math.sin((index / 4) * Math.PI) * 16 * scale;
    return {
      x: startX + index * spacing,
      y: lanternY + 42 * scale - arcLift,
    };
  }

  /**
   * Advance ambient animations, player movement, bell decays, ripples, and FPS telemetry.
   */
  function update(dt) {
    state.elapsed += dt;
    updatePlayer(dt);

    for (let i = 0; i < state.bellStates.length; i++) {
      const b = state.bellStates[i];
      if (b.ring > 0.001) {
        b.ring = Math.max(0, b.ring - dt * 0.72);
        b.swingPhase += dt * 15;
      } else {
        b.ring = 0;
      }
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.2) + dt * 28;
      r.alpha -= dt * 0.85;
      if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
        state.ripples.splice(i, 1);
      }
    }

    // 4-second chord recognition window countdown
    if (state.chordBuffer.length > 0 && state.mode === "playing") {
      state.chordTimeLeft -= dt;
      if (state.chordTimeLeft <= 0) {
        state.chordBuffer = [];
        state.chordTimeLeft = 0;
        playChordErrorSound();
        showChordFeedback("Time expired — Try C4, E4, G4", false);
        applyMistakeDamage();
      }
      updateChordUI();
    }

    if (state.chordFeedbackTimer > 0) {
      state.chordFeedbackTimer -= dt;
      if (state.chordFeedbackTimer <= 0 && state.chordFeedbackEl) {
        state.chordFeedbackEl.hidden = true;
      }
    }

    // Acoustic gate 0.75s resonance animation -> UNLOCKED opening effect
    if (state.gate.status === "RESONATING") {
      state.gate.resonateTimer -= dt;
      if (state.gate.resonateTimer <= 0) {
        state.gate.resonateTimer = 0;
        state.gate.status = "UNLOCKED";
        updateGateUI();
        showChordFeedback("Acoustic Gate UNLOCKED — Path Open!", true);
      }
    } else if (state.gate.status === "UNLOCKED" && state.gate.openProgress < 1) {
      state.gate.openProgress = Math.min(1, state.gate.openProgress + dt * 2.2);
    }

    // Storm effects & level countdown timer (Level 2+)
    if (state.mode === "playing") {
      const lvl = getCurrentLevelConfig();
      state.levelElapsed += dt;

      if (lvl.timeLimit && lvl.timeLimit > 0) {
        state.levelTimeLeft = Math.max(0, state.levelTimeLeft - dt);
        if (state.hudLevelTimerEl) {
          state.hudLevelTimerEl.textContent = `${Math.ceil(state.levelTimeLeft)}s`;
        }
        if (state.levelTimeLeft <= 0) {
          setMode("defeat");
        }
      }

      if (lvl.stormEnabled) {
        for (let i = 0; i < state.rainDrops.length; i++) {
          const d = state.rainDrops[i];
          d.x -= d.speed * 0.22 * dt;
          d.y += d.speed * dt;
          if (d.y > 1.04 || d.x < -0.05) {
            d.x = Math.random() * 1.15;
            d.y = -0.04;
          }
        }
        if (state.lightningAlpha > 0) {
          state.lightningAlpha = Math.max(0, state.lightningAlpha - dt * 2.4);
        } else if (Math.random() < dt * 0.14) {
          state.lightningAlpha = 0.28 + Math.random() * 0.2;
        }
      }

      if (state.hurtCooldown > 0) {
        state.hurtCooldown = Math.max(0, state.hurtCooldown - dt);
      }

      // Moving obstacle (swaying harbour crate) on Level 3
      if (lvl.harborEnabled) {
        state.harborCrate.y =
          state.harborCrate.baseY + Math.sin(state.elapsed * 2.1) * 14;
        const c = state.harborCrate;
        const p = state.player;
        if (
          state.hurtCooldown <= 0 &&
          intersects(
            p.offsetX - 8,
            p.offsetY - 10,
            16,
            10,
            c.x - c.w * 0.5,
            c.y - c.h * 0.5,
            c.w,
            c.h
          )
        ) {
          state.hurtCooldown = 1.4;
          playChordErrorSound();
          showChordFeedback("Hit by swaying harbour crate!", false);
          applyMistakeDamage();
        }
      }
    }

    for (let i = 0; i < state.clouds.length; i++) {
      const cloud = state.clouds[i];
      cloud.x += cloud.speed * dt;
      if (cloud.x - cloud.width * 0.5 > 1.25) {
        cloud.x = -cloud.width * 0.55;
      }
    }

    for (let i = 0; i < state.motes.length; i++) {
      const mote = state.motes[i];
      mote.x += mote.speedX * dt;
      mote.y += (mote.speedY + Math.sin(state.elapsed * 0.8 + mote.phase) * 0.0025) * dt;
      if (mote.x > 1.05) {
        mote.x = -0.05;
        mote.y = randRange(CONFIG.horizonRatio - 0.25, 0.99);
      }
      if (mote.y < CONFIG.horizonRatio - 0.35) {
        mote.y = 0.98;
      } else if (mote.y > 1.02) {
        mote.y = CONFIG.horizonRatio - 0.2;
      }
    }

    state.fpsAccumulator += dt;
    state.fpsFrames += 1;
    state.statusTimer += dt;

    if (state.statusTimer >= CONFIG.statusUpdateInterval) {
      state.currentFps = Math.round(state.fpsFrames / Math.max(0.001, state.fpsAccumulator));
      state.fpsAccumulator = 0;
      state.fpsFrames = 0;
      state.statusTimer = 0;
      if (state.statusEl) {
        const modeLabel = state.mode === "playing" ? "HUD Active" : "Title Screen";
        state.statusEl.textContent = `${modeLabel} · ${state.currentFps} FPS`;
      }
    }
  }

  /**
   * Draw the night sky gradient, veiled moon, stars, and drifting cloud banks.
   */
  function drawSky(ctx, w, h, horizonY) {
    const p = CONFIG.palette;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, p.skyTop);
    skyGrad.addColorStop(0.32, p.skyUpper);
    skyGrad.addColorStop(0.72, p.skyMid);
    skyGrad.addColorStop(1, p.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 2);

    // Subtle moon behind coastal haze
    const moonX = w * 0.28;
    const moonY = h * 0.24;
    const moonRadius = Math.max(18, Math.min(34, Math.min(w, h) * 0.042));

    const halo = ctx.createRadialGradient(
      moonX,
      moonY,
      moonRadius * 0.4,
      moonX,
      moonY,
      moonRadius * 6.5
    );
    halo.addColorStop(0, "rgba(220, 232, 246, 0.22)");
    halo.addColorStop(0.28, p.moonGlow);
    halo.addColorStop(1, "rgba(12, 24, 40, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.fillStyle = p.moonCore;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    // Soft crescent shadow overlay for atmospheric depth
    ctx.fillStyle = p.skyUpper;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(moonX + moonRadius * 0.26, moonY - moonRadius * 0.14, moonRadius * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling stars
    for (let i = 0; i < state.stars.length; i++) {
      const s = state.stars[i];
      const twinkle = 0.65 + 0.35 * Math.sin(state.elapsed * s.twinkleSpeed + s.phase);
      const sx = s.x * w;
      const sy = s.y * h;
      const fadeNearHorizon = Math.max(0, Math.min(1, (horizonY - sy) / (horizonY * 0.45)));
      ctx.fillStyle = `rgba(228, 236, 248, ${(s.alpha * twinkle * fadeNearHorizon).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft drifting cloud strata
    for (let i = 0; i < state.clouds.length; i++) {
      const c = state.clouds[i];
      const cx = c.x * w;
      const cy = c.y * h;
      const rx = c.width * w * 0.5;
      const ry = c.height * h * 0.5;

      const grad = ctx.createRadialGradient(cx, cy, ry * 0.15, cx, cy, rx);
      grad.addColorStop(0, `rgba(116, 146, 176, ${c.alpha})`);
      grad.addColorStop(0.55, `rgba(42, 66, 92, ${c.alpha * 0.55})`);
      grad.addColorStop(1, "rgba(10, 20, 32, 0)");

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Draw far horizon haze and subtle distant coastal ridge on the opposite side.
   */
  function drawDistantHeadland(ctx, w, horizonY) {
    // Horizon mist band
    const mistGrad = ctx.createLinearGradient(0, horizonY - 68, 0, horizonY + 18);
    mistGrad.addColorStop(0, "rgba(28, 49, 69, 0)");
    mistGrad.addColorStop(0.6, "rgba(54, 82, 108, 0.22)");
    mistGrad.addColorStop(1, "rgba(20, 38, 56, 0.35)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - 68, w, 86);

    // Distant headland silhouette across the bay
    ctx.fillStyle = "#0a1522";
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 2);
    ctx.lineTo(0, horizonY - 24);
    ctx.quadraticCurveTo(w * 0.08, horizonY - 40, w * 0.16, horizonY - 28);
    ctx.quadraticCurveTo(w * 0.26, horizonY - 12, w * 0.36, horizonY + 2);
    ctx.closePath();
    ctx.fill();

    // Distant beacon tower on the far headland (Phase 2)
    const beaconX = w * 0.115;
    const beaconBaseY = horizonY - 30;
    const beaconTopY = beaconBaseY - 18;
    const beaconPulse = Math.pow(0.5 + 0.5 * Math.sin(state.elapsed * 1.35 - 0.8), 4);

    ctx.fillStyle = "#0e1c2b";
    ctx.beginPath();
    ctx.moveTo(beaconX - 3.5, beaconBaseY + 2);
    ctx.lineTo(beaconX - 2, beaconTopY);
    ctx.lineTo(beaconX + 2, beaconTopY);
    ctx.lineTo(beaconX + 3.5, beaconBaseY + 2);
    ctx.closePath();
    ctx.fill();

    // Distant pulsing beacon glow
    const glowRadius = 18 + beaconPulse * 24;
    const beaconGlow = ctx.createRadialGradient(
      beaconX,
      beaconTopY,
      0.5,
      beaconX,
      beaconTopY,
      glowRadius
    );
    beaconGlow.addColorStop(0, `rgba(255, 224, 150, ${(0.55 + beaconPulse * 0.4).toFixed(3)})`);
    beaconGlow.addColorStop(0.3, `rgba(244, 180, 92, ${(0.18 + beaconPulse * 0.28).toFixed(3)})`);
    beaconGlow.addColorStop(1, "rgba(244, 180, 92, 0)");
    ctx.fillStyle = beaconGlow;
    ctx.beginPath();
    ctx.arc(beaconX, beaconTopY, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 245, 212, ${(0.65 + beaconPulse * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(beaconX, beaconTopY, 1.8 + beaconPulse * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Faint reflection of the distant beacon on the horizon water
    const reflAlpha = 0.06 + beaconPulse * 0.12;
    const reflGrad = ctx.createLinearGradient(beaconX, horizonY, beaconX, horizonY + 58);
    reflGrad.addColorStop(0, `rgba(246, 200, 107, ${reflAlpha.toFixed(3)})`);
    reflGrad.addColorStop(1, "rgba(246, 200, 107, 0)");
    ctx.fillStyle = reflGrad;
    ctx.fillRect(beaconX - 5, horizonY + 2, 10, 56);
  }

  /**
   * Draw the rolling dark sea, moonlight track, and warm sweeping Fresnel reflections.
   */
  function drawOcean(ctx, w, h, horizonY, beamSweep, metrics) {
    const p = CONFIG.palette;
    const oceanHeight = h - horizonY;

    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, p.waterSurface);
    waterGrad.addColorStop(0.28, p.waterMid);
    waterGrad.addColorStop(1, p.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, oceanHeight);

    // Moonlight shimmer column on the left side of the bay
    const moonX = w * 0.28;
    const moonReflectCount = 26;
    for (let i = 0; i < moonReflectCount; i++) {
      const t = i / moonReflectCount;
      const y = horizonY + t * oceanHeight * 0.92;
      const wave = Math.sin(state.elapsed * 1.6 + i * 1.15);
      const halfWidth = (18 + t * 90) * (0.7 + 0.3 * Math.abs(wave));
      const x = moonX + wave * (10 + t * 24);
      const alpha = (1 - t * 0.72) * (0.06 + 0.06 * Math.abs(Math.cos(state.elapsed * 1.2 + i)));
      ctx.fillStyle = `rgba(195, 218, 240, ${alpha.toFixed(3)})`;
      ctx.fillRect(x - halfWidth, y, halfWidth * 2, 1.5 + t * 2.2);
    }

    // Layered animated ocean swells
    const bands = 7;
    for (let b = 0; b < bands; b++) {
      const t = b / (bands - 1);
      const baseY = horizonY + 8 + Math.pow(t, 1.45) * (oceanHeight - 14);
      const amplitude = 2.5 + t * 10;
      const speed = 0.45 + b * 0.14;
      const freq = 0.0085 - t * 0.003;

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 24; x += 24) {
        const swell =
          Math.sin(x * freq + state.elapsed * speed + b * 1.7) * amplitude +
          Math.cos(x * freq * 1.9 - state.elapsed * speed * 0.7 + b) * (amplitude * 0.38);
        ctx.lineTo(x, baseY + swell);
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      const shade = 8 + (bands - b) * 2;
      ctx.fillStyle = `rgba(${shade}, ${shade + 12}, ${shade + 24}, ${(0.24 + t * 0.28).toFixed(2)})`;
      ctx.fill();

      // Subtle crest highlight along each swell
      ctx.strokeStyle = `rgba(130, 168, 200, ${(0.05 + t * 0.06).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w + 24; x += 24) {
        const swell =
          Math.sin(x * freq + state.elapsed * speed + b * 1.7) * amplitude +
          Math.cos(x * freq * 1.9 - state.elapsed * speed * 0.7 + b) * (amplitude * 0.38);
        if (x === 0) ctx.moveTo(x, baseY + swell);
        else ctx.lineTo(x, baseY + swell);
      }
      ctx.stroke();
    }

    // Warm Fresnel beam reflection streaking across the water as the beam swings left
    const beamStrength = Math.max(0, Math.sin(beamSweep));
    if (beamStrength > 0.02) {
      const targetX = metrics.lanternX - w * (0.14 + 0.56 * beamStrength);
      const reflCount = 30;
      for (let i = 0; i < reflCount; i++) {
        const t = i / reflCount;
        const y = horizonY + 4 + t * oceanHeight * 0.92;
        const drift = Math.sin(state.elapsed * 2.1 + i * 0.9) * (6 + t * 18);
        const rx = metrics.lanternX + (targetX - metrics.lanternX) * (0.3 + t * 0.7) + drift;
        const width = (18 + t * 110) * (0.55 + 0.45 * beamStrength);
        const alpha = beamStrength * (1 - t * 0.65) * (0.09 + 0.08 * Math.abs(Math.sin(state.elapsed * 2.7 + i)));
        ctx.fillStyle = `rgba(246, 200, 107, ${alpha.toFixed(3)})`;
        ctx.fillRect(rx - width * 0.5, y, width, 1.5 + t * 2.6);
      }
    }

    // Soft sea-foam surge against the cliff base
    const foamPulse = 0.5 + 0.5 * Math.sin(state.elapsed * 1.4);
    const foamX = metrics.baseX - 108 * metrics.scale;
    const foamY = horizonY + 46 * metrics.scale;
    const foamGrad = ctx.createRadialGradient(
      foamX,
      foamY,
      8 * metrics.scale,
      foamX,
      foamY,
      95 * metrics.scale
    );
    foamGrad.addColorStop(0, `rgba(186, 212, 232, ${(0.12 + foamPulse * 0.08).toFixed(3)})`);
    foamGrad.addColorStop(1, "rgba(186, 212, 232, 0)");
    ctx.fillStyle = foamGrad;
    ctx.beginPath();
    ctx.ellipse(foamX, foamY, 105 * metrics.scale, 18 * metrics.scale, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draw the basalt cliff headland anchoring the lighthouse.
   */
  function drawCliff(ctx, w, h, metrics) {
    const { cliffTopY, baseX, scale } = metrics;
    const p = CONFIG.palette;

    // Far cliff ridge
    ctx.fillStyle = p.cliffFar;
    ctx.beginPath();
    ctx.moveTo(w + 10, h + 10);
    ctx.lineTo(baseX - 270 * scale, h + 10);
    ctx.lineTo(baseX - 220 * scale, cliffTopY + 76 * scale);
    ctx.lineTo(baseX - 140 * scale, cliffTopY + 26 * scale);
    ctx.lineTo(baseX - 64 * scale, cliffTopY + 2 * scale);
    ctx.lineTo(baseX + 78 * scale, cliffTopY - 8 * scale);
    ctx.lineTo(baseX + 190 * scale, cliffTopY + 18 * scale);
    ctx.lineTo(w + 10, cliffTopY + 42 * scale);
    ctx.closePath();
    ctx.fill();

    // Main rocky headland
    ctx.fillStyle = p.cliffMid;
    ctx.beginPath();
    ctx.moveTo(w + 10, h + 10);
    ctx.lineTo(baseX - 210 * scale, h + 10);
    ctx.lineTo(baseX - 165 * scale, cliffTopY + 88 * scale);
    ctx.lineTo(baseX - 112 * scale, cliffTopY + 34 * scale);
    ctx.lineTo(baseX - 62 * scale, cliffTopY + 6 * scale);
    ctx.lineTo(baseX - 20 * scale, cliffTopY - 2 * scale);
    ctx.lineTo(baseX + 46 * scale, cliffTopY + 1 * scale);
    ctx.lineTo(baseX + 135 * scale, cliffTopY + 22 * scale);
    ctx.lineTo(w + 10, cliffTopY + 64 * scale);
    ctx.closePath();
    ctx.fill();

    // Subtle rim highlight along upper cliff face catching lighthouse glow
    ctx.strokeStyle = "rgba(182, 166, 130, 0.14)";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(baseX - 112 * scale, cliffTopY + 34 * scale);
    ctx.lineTo(baseX - 62 * scale, cliffTopY + 6 * scale);
    ctx.lineTo(baseX - 20 * scale, cliffTopY - 2 * scale);
    ctx.lineTo(baseX + 46 * scale, cliffTopY + 1 * scale);
    ctx.stroke();

    // Foreground rock crag
    ctx.fillStyle = p.cliffNear;
    ctx.beginPath();
    ctx.moveTo(w + 10, h + 10);
    ctx.lineTo(baseX - 120 * scale, h + 10);
    ctx.lineTo(baseX - 88 * scale, cliffTopY + 95 * scale);
    ctx.lineTo(baseX - 30 * scale, cliffTopY + 48 * scale);
    ctx.lineTo(baseX + 55 * scale, cliffTopY + 36 * scale);
    ctx.lineTo(baseX + 150 * scale, cliffTopY + 66 * scale);
    ctx.lineTo(w + 10, cliffTopY + 98 * scale);
    ctx.closePath();
    ctx.fill();

    // Offshore coastal sea stacks / rocks with subtle foam rings (Phase 2)
    drawSeaStack(ctx, w * 0.18, metrics.horizonY + 88 * scale, 48 * scale, 34 * scale, scale);
    drawSeaStack(ctx, w * 0.43, metrics.horizonY + 46 * scale, 30 * scale, 22 * scale, scale * 0.85);
    drawSeaStack(ctx, baseX - 248 * scale, metrics.horizonY + 112 * scale, 56 * scale, 30 * scale, scale);
  }

  /**
   * Draw a silhouetted offshore rock formation with animated base foam.
   */
  function drawSeaStack(ctx, x, y, width, height, scale) {
    const foamPulse = 0.5 + 0.5 * Math.sin(state.elapsed * 1.5 + x * 0.02);

    ctx.fillStyle = `rgba(176, 206, 228, ${(0.08 + foamPulse * 0.07).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 3 * scale, width * 0.68, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#060d16";
    ctx.beginPath();
    ctx.moveTo(x - width * 0.5, y + 4 * scale);
    ctx.lineTo(x - width * 0.32, y - height * 0.65);
    ctx.lineTo(x - width * 0.04, y - height);
    ctx.lineTo(x + width * 0.28, y - height * 0.58);
    ctx.lineTo(x + width * 0.5, y + 4 * scale);
    ctx.closePath();
    ctx.fill();

    // Faint moonlight rim on the left rock edge
    ctx.strokeStyle = "rgba(162, 192, 218, 0.16)";
    ctx.lineWidth = Math.max(1, 1.3 * scale);
    ctx.beginPath();
    ctx.moveTo(x - width * 0.5, y + 2 * scale);
    ctx.lineTo(x - width * 0.32, y - height * 0.65);
    ctx.lineTo(x - width * 0.04, y - height);
    ctx.stroke();
  }

  /**
   * Draw the lighthouse keeper's base, tapered stone tower, gallery deck,
   * lantern glass cage, copper dome, and glowing Fresnel optic core.
   */
  function drawLighthouse(ctx, metrics, beamSweep) {
    const {
      baseX,
      cliffTopY,
      towerHeight,
      towerBaseWidth,
      towerTopWidth,
      lanternX,
      lanternY,
      scale,
    } = metrics;
    const p = CONFIG.palette;

    const topY = cliffTopY - towerHeight;
    const pulse = 0.88 + 0.12 * Math.sin(beamSweep);

    // Subtle keeper's cottage silhouette nestled right of the tower
    const houseX = baseX + 26 * scale;
    const houseY = cliffTopY - 34 * scale;
    ctx.fillStyle = "#101a26";
    ctx.fillRect(houseX, houseY, 54 * scale, 36 * scale);
    ctx.beginPath();
    ctx.moveTo(houseX - 6 * scale, houseY);
    ctx.lineTo(houseX + 27 * scale, houseY - 18 * scale);
    ctx.lineTo(houseX + 60 * scale, houseY);
    ctx.closePath();
    ctx.fillStyle = "#0b121c";
    ctx.fill();

    // Warm distant keeper's window
    const winGrad = ctx.createRadialGradient(
      houseX + 28 * scale,
      houseY + 18 * scale,
      1,
      houseX + 28 * scale,
      houseY + 18 * scale,
      16 * scale
    );
    winGrad.addColorStop(0, "rgba(246, 200, 107, 0.45)");
    winGrad.addColorStop(1, "rgba(246, 200, 107, 0)");
    ctx.fillStyle = winGrad;
    ctx.beginPath();
    ctx.arc(houseX + 28 * scale, houseY + 18 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(245, 198, 106, 0.78)";
    ctx.fillRect(houseX + 24 * scale, houseY + 13 * scale, 8 * scale, 10 * scale);

    // Tapered lighthouse tower body with cylindrical shading
    const towerGrad = ctx.createLinearGradient(
      baseX - towerBaseWidth * 0.5,
      0,
      baseX + towerBaseWidth * 0.5,
      0
    );
    towerGrad.addColorStop(0, p.stoneDark);
    towerGrad.addColorStop(0.28, p.stoneLit);
    towerGrad.addColorStop(0.55, p.stoneMid);
    towerGrad.addColorStop(1, p.stoneDark);

    ctx.beginPath();
    ctx.moveTo(baseX - towerBaseWidth * 0.5, cliffTopY + 4 * scale);
    ctx.lineTo(baseX - towerTopWidth * 0.5, topY);
    ctx.lineTo(baseX + towerTopWidth * 0.5, topY);
    ctx.lineTo(baseX + towerBaseWidth * 0.5, cliffTopY + 4 * scale);
    ctx.closePath();
    ctx.fillStyle = towerGrad;
    ctx.fill();

    // Subtle weathered horizontal masonry bands
    ctx.save();
    ctx.clip();
    const bandCount = 5;
    for (let i = 0; i < bandCount; i++) {
      if (i % 2 === 1) {
        const y0 = topY + (i / bandCount) * towerHeight;
        const bandH = (towerHeight / bandCount) * 0.92;
        ctx.fillStyle = "rgba(182, 74, 58, 0.16)";
        ctx.fillRect(baseX - towerBaseWidth * 0.6, y0, towerBaseWidth * 1.2, bandH);
      }
      const seamY = topY + (i / bandCount) * towerHeight;
      ctx.strokeStyle = "rgba(6, 12, 18, 0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(baseX - towerBaseWidth * 0.6, seamY);
      ctx.lineTo(baseX + towerBaseWidth * 0.6, seamY);
      ctx.stroke();
    }

    // Subtle recessed slit windows along the shaft
    ctx.fillStyle = "rgba(244, 198, 109, 0.22)";
    ctx.fillRect(baseX - 2.5 * scale, topY + towerHeight * 0.28, 5 * scale, 10 * scale);
    ctx.fillRect(baseX - 2.5 * scale, topY + towerHeight * 0.58, 5 * scale, 10 * scale);
    ctx.restore();

    // Corbeled gallery deck & iron railing
    const deckW = towerTopWidth + 24 * scale;
    ctx.fillStyle = "#0e1722";
    ctx.fillRect(baseX - deckW * 0.5, topY - 4 * scale, deckW, 9 * scale);
    ctx.fillStyle = "#243444";
    ctx.fillRect(baseX - (towerTopWidth + 14 * scale) * 0.5, topY + 5 * scale, towerTopWidth + 14 * scale, 5 * scale);

    // Railing posts
    ctx.strokeStyle = "#1f2e3c";
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.beginPath();
    ctx.moveTo(baseX - deckW * 0.5, topY - 12 * scale);
    ctx.lineTo(baseX + deckW * 0.5, topY - 12 * scale);
    for (let i = -3; i <= 3; i++) {
      const rx = baseX + (i / 3) * (deckW * 0.46);
      ctx.moveTo(rx, topY - 12 * scale);
      ctx.lineTo(rx, topY - 4 * scale);
    }
    ctx.stroke();

    // Lantern glass housing
    const lanternW = 30 * scale;
    const lanternH = 32 * scale;
    ctx.fillStyle = "rgba(255, 224, 148, 0.2)";
    ctx.fillRect(lanternX - lanternW * 0.5, topY - lanternH - 4 * scale, lanternW, lanternH);

    // Glowing Fresnel lens core inside the lantern room
    const coreGrad = ctx.createRadialGradient(
      lanternX,
      lanternY,
      1,
      lanternX,
      lanternY,
      58 * scale
    );
    coreGrad.addColorStop(0, `rgba(255, 248, 220, ${(0.95 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(0.2, `rgba(246, 200, 107, ${(0.62 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(0.55, `rgba(217, 146, 52, ${(0.18 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(1, "rgba(217, 146, 52, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 58 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Fresnel concentric lens silhouette
    ctx.fillStyle = p.amberCore;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 232, 168, 0.85)";
    ctx.lineWidth = Math.max(1, 1.3 * scale);
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 10.5 * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Lantern vertical mullions
    ctx.strokeStyle = "#101a24";
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    ctx.strokeRect(lanternX - lanternW * 0.5, topY - lanternH - 4 * scale, lanternW, lanternH);
    ctx.beginPath();
    ctx.moveTo(lanternX - lanternW * 0.2, topY - lanternH - 4 * scale);
    ctx.lineTo(lanternX - lanternW * 0.2, topY - 4 * scale);
    ctx.moveTo(lanternX + lanternW * 0.2, topY - lanternH - 4 * scale);
    ctx.lineTo(lanternX + lanternW * 0.2, topY - 4 * scale);
    ctx.stroke();

    // Copper domed roof & lightning finial
    const domeBaseY = topY - lanternH - 4 * scale;
    const domeGrad = ctx.createLinearGradient(lanternX - 18 * scale, 0, lanternX + 18 * scale, 0);
    domeGrad.addColorStop(0, "#102224");
    domeGrad.addColorStop(0.35, p.copperEdge);
    domeGrad.addColorStop(1, p.copperDome);

    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(lanternX, domeBaseY, 17 * scale, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Ball ventilator & spire
    ctx.fillStyle = "#1b3332";
    ctx.beginPath();
    ctx.arc(lanternX, domeBaseY - 19 * scale, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#3e6b65";
    ctx.lineWidth = Math.max(1, 1.4 * scale);
    ctx.beginPath();
    ctx.moveTo(lanternX, domeBaseY - 22 * scale);
    ctx.lineTo(lanternX, domeBaseY - 34 * scale);
    ctx.stroke();
  }

  /**
   * Draw animated sea-fog refraction bands integrated with the rotating spotlight (Phase 11).
   * Fog intensity and drift speed scale gradually per level while keeping key objects readable.
   */
  function drawSeaFogRefraction(ctx, w, h, metrics) {
    if (state.mode !== "playing") return;
    const lvl = getCurrentLevelConfig();
    if (!lvl.fogEnabled || lvl.fogIntensity <= 0) return;

    const surgeCycle = state.levelElapsed % 14;
    const isWarning = Boolean(lvl.dynamicFog && surgeCycle >= 8.5 && surgeCycle < 11.0);
    const isSurge = Boolean(lvl.dynamicFog && surgeCycle >= 11.0);
    if (state.envWarningEl) {
      if (isWarning) {
        state.envWarningEl.textContent = "Warning: Dense Fog Surge Incoming";
        state.envWarningEl.hidden = false;
      } else if (isSurge) {
        state.envWarningEl.textContent = "Fog Surge Active — Watch the Beacon";
        state.envWarningEl.hidden = false;
      } else {
        state.envWarningEl.hidden = true;
      }
    }

    const dynamicBoost = lvl.dynamicFog
      ? (isSurge ? 0.22 : Math.sin(state.elapsed * 0.65) * 0.12)
      : 0;
    const intensity = Math.min(1, Math.max(0.15, lvl.fogIntensity + state.levelElapsed * 0.012 + dynamicBoost));
    const speed = lvl.fogSpeed || 0.6;
    const { horizonY, lanternX, lanternY } = metrics;
    const spotlightAngle = Math.PI + Math.sin(state.elapsed * lvl.spotlightSpeed) * 0.42;

    const bands = lvl.fogBands || 5;
    ctx.save();
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      const bandY = horizonY - 40 + t * (h * 0.44);
      const bandH = 38 + t * 28;
      const drift = Math.sin(state.elapsed * speed * (0.45 + t * 0.3) + i * 1.6) * w * 0.08;
      const waveAmp = 8 + t * 10;

      // Measure alignment with the active spotlight cone for warm refraction shimmer
      const bandAngle = Math.atan2(bandY - lanternY, w * 0.42 - lanternX);
      const align = Math.max(0, 1 - Math.abs(bandAngle - spotlightAngle) / 0.55);

      const baseAlpha = (0.055 + t * 0.045) * intensity;
      const grad = ctx.createLinearGradient(0, bandY - bandH * 0.5, 0, bandY + bandH * 0.5);
      grad.addColorStop(0, "rgba(130, 168, 200, 0)");
      if (align > 0.15 && lvl.spotlightEnabled) {
        const refrAlpha = (baseAlpha + 0.085 * align * intensity).toFixed(3);
        grad.addColorStop(0.5, `rgba(232, 204, 146, ${refrAlpha})`);
      } else {
        grad.addColorStop(0.5, `rgba(112, 152, 186, ${baseAlpha.toFixed(3)})`);
      }
      grad.addColorStop(1, "rgba(130, 168, 200, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-120, bandY + bandH * 0.5);
      for (let x = -120; x <= w + 120; x += 60) {
        const yOff =
          Math.sin((x + drift * 3) * 0.0065 + state.elapsed * speed * 0.9 + i) * waveAmp;
        ctx.lineTo(x, bandY - bandH * 0.5 + yOff);
      }
      ctx.lineTo(w + 120, bandY + bandH * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draw a realistic rotating lighthouse spotlight visibility mask (Phase 10).
   * Darkens areas outside the illuminated cone while keeping key gameplay objects identifiable.
   */
  function drawSpotlightVisibility(ctx, w, h, metrics) {
    if (state.mode !== "playing") return;
    const lvl = getCurrentLevelConfig();
    if (!lvl.spotlightEnabled) return;

    const { lanternX, lanternY, scale } = metrics;
    const angle = Math.PI + Math.sin(state.elapsed * lvl.spotlightSpeed) * 0.42;
    const spread = lvl.spotlightSpread || 0.22;
    const coneLength = Math.max(w, h) * 1.15;

    ctx.save();
    // Build an even-odd path covering the whole screen minus the illuminated cone
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.moveTo(lanternX, lanternY);
    ctx.lineTo(
      lanternX + Math.cos(angle - spread) * coneLength,
      lanternY + Math.sin(angle - spread) * coneLength
    );
    ctx.lineTo(
      lanternX + Math.cos(angle + spread) * coneLength,
      lanternY + Math.sin(angle + spread) * coneLength
    );
    ctx.closePath();

    ctx.fillStyle = "rgba(3, 8, 16, 0.44)";
    ctx.fill("evenodd");

    // Soft additive beam tint inside the active spotlight cone
    ctx.globalCompositeOperation = "screen";
    drawBeamCone(ctx, lanternX, lanternY, angle, spread, coneLength, 0.16);
    drawBeamCone(ctx, lanternX, lanternY, angle, spread * 0.45, coneLength * 0.85, 0.14);

    // Warm edge glow around the lantern room so the source stays crisp
    const coreGlow = ctx.createRadialGradient(
      lanternX,
      lanternY,
      4 * scale,
      lanternX,
      lanternY,
      90 * scale
    );
    coreGlow.addColorStop(0, "rgba(255, 244, 200, 0.24)");
    coreGlow.addColorStop(1, "rgba(255, 244, 200, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 90 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw the iconic rotating volumetric Fresnel light beam sweeping through coastal fog.
   */
  function drawFresnelBeam(ctx, w, metrics, beamSweep) {
    const { lanternX, lanternY, scale } = metrics;

    // Sweeping horizontal direction oscillating smoothly left across the open sea
    const mainVisibility = 0.22 + 0.78 * Math.max(0, Math.sin(beamSweep));
    const backVisibility = 0.14 + 0.35 * Math.max(0, -Math.sin(beamSweep));
    const length = Math.max(w * 0.92, 760);
    const verticalTilt = Math.cos(beamSweep) * 0.045;

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Primary forward beam cone sweeping left over the dark sea
    const forwardAngle = Math.PI + verticalTilt;
    const spread = 0.16 + (1 - mainVisibility) * 0.06;
    drawBeamCone(ctx, lanternX, lanternY, forwardAngle, spread, length, 0.34 * mainVisibility);
    drawBeamCone(ctx, lanternX, lanternY, forwardAngle, spread * 0.42, length * 0.85, 0.28 * mainVisibility);

    // Fainter opposing Fresnel lobe projecting right toward the horizon
    const rearAngle = -verticalTilt;
    drawBeamCone(ctx, lanternX, lanternY, rearAngle, 0.18, length * 0.42, 0.2 * backVisibility);

    // Ambient lantern aura bloom
    const bloom = ctx.createRadialGradient(
      lanternX,
      lanternY,
      2 * scale,
      lanternX,
      lanternY,
      140 * scale
    );
    bloom.addColorStop(0, `rgba(255, 240, 188, ${(0.24 + 0.14 * mainVisibility).toFixed(3)})`);
    bloom.addColorStop(0.35, `rgba(246, 198, 107, ${(0.09 + 0.07 * mainVisibility).toFixed(3)})`);
    bloom.addColorStop(1, "rgba(246, 198, 107, 0)");
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 140 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBeamCone(ctx, originX, originY, angle, halfSpread, length, alpha) {
    if (alpha <= 0.004) return;
    const endX = originX + Math.cos(angle) * length;
    const endY = originY + Math.sin(angle) * length;

    const grad = ctx.createLinearGradient(originX, originY, endX, endY);
    grad.addColorStop(0, `rgba(255, 244, 200, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(246, 200, 107, ${(alpha * 0.56).toFixed(3)})`);
    grad.addColorStop(0.7, `rgba(218, 152, 62, ${(alpha * 0.16).toFixed(3)})`);
    grad.addColorStop(1, "rgba(218, 152, 62, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(
      originX + Math.cos(angle - halfSpread) * length,
      originY + Math.sin(angle - halfSpread) * length
    );
    ctx.lineTo(
      originX + Math.cos(angle + halfSpread) * length,
      originY + Math.sin(angle + halfSpread) * length
    );
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Draw floating sea-spray / mist motes and a gentle coastal vignette.
   */
  function drawAtmosphere(ctx, w, h, horizonY, beamSweep, metrics) {
    const beamStrength = Math.max(0, Math.sin(beamSweep));

    for (let i = 0; i < state.motes.length; i++) {
      const m = state.motes[i];
      const mx = m.x * w;
      const my = m.y * h;
      const twinkle = 0.6 + 0.4 * Math.sin(state.elapsed * 1.5 + m.phase);
      const inBeamZone =
        mx < metrics.lanternX &&
        Math.abs(my - metrics.lanternY) < 110 + (metrics.lanternX - mx) * 0.18;

      if (inBeamZone && beamStrength > 0.25) {
        ctx.fillStyle = `rgba(255, 224, 148, ${(m.alpha * twinkle * (0.8 + beamStrength)).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(186, 208, 228, ${(m.alpha * twinkle * 0.72).toFixed(3)})`;
      }
      ctx.beginPath();
      ctx.arc(mx, my, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting low-altitude horizon fog bank (kept disabled in Level 1)
    if (CONFIG.level1.fogEnabled) {
      const fogOffset = Math.sin(state.elapsed * 0.18) * w * 0.04;
      const fogGrad = ctx.createLinearGradient(0, horizonY - 34, 0, horizonY + 52);
      fogGrad.addColorStop(0, "rgba(18, 34, 52, 0)");
      fogGrad.addColorStop(0.5, "rgba(38, 62, 86, 0.16)");
      fogGrad.addColorStop(1, "rgba(8, 18, 30, 0)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(-50 + fogOffset, horizonY - 34, w + 100, 86);
    }

    // Subtle cinematic vignette framing the scene
    const vignette = ctx.createRadialGradient(
      w * 0.52,
      h * 0.48,
      Math.min(w, h) * 0.26,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.76
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(2, 6, 12, 0.58)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  /**
   * Render one full frame of the dark coastal lighthouse scene.
   */
  function render() {
    const ctx = state.ctx;
    const w = state.width;
    const h = state.height;
    if (w <= 0 || h <= 0) return;

    const metrics = getLighthouseMetrics();
    const beamSweep = (state.elapsed / CONFIG.beamPeriodSeconds) * Math.PI * 2 + 0.85;

    ctx.clearRect(0, 0, w, h);
    drawSky(ctx, w, h, metrics.horizonY);
    drawDistantHeadland(ctx, w, metrics.horizonY);
    drawOcean(ctx, w, h, metrics.horizonY, beamSweep, metrics);
    drawCliff(ctx, w, h, metrics);
    drawFresnelBeam(ctx, w, metrics, beamSweep);
    drawSeaFogRefraction(ctx, w, h, metrics);
    drawSpotlightVisibility(ctx, w, h, metrics);
    drawCarillon(ctx, metrics);
    drawLighthouse(ctx, metrics, beamSweep);
    drawLevel1Nodes(ctx, metrics);
    drawHarborEnvironment(ctx, metrics);
    drawCavernEnvironment(ctx, w, h);
    drawAcousticGate(ctx, metrics);
    drawPlayer(ctx, metrics);
    drawStormEffects(ctx, w, h);
    drawAtmosphere(ctx, w, h, metrics.horizonY, beamSweep, metrics);
  }

  /**
   * Draw slanted coastal rain streaks and subtle lightning flashes on storm levels (Phase 12).
   */
  function drawStormEffects(ctx, w, h) {
    if (state.mode !== "playing") return;
    const lvl = getCurrentLevelConfig();
    if (!lvl.stormEnabled) return;

    ctx.save();
    if (state.lightningAlpha > 0.01) {
      ctx.fillStyle = `rgba(216, 232, 255, ${state.lightningAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.strokeStyle = "rgba(186, 212, 238, 0.24)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < state.rainDrops.length; i++) {
      const d = state.rainDrops[i];
      const rx = d.x * w;
      const ry = d.y * h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - d.len * 0.26, ry + d.len);
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw Level 1's two-node carillon anchors and the glowing Silent Beacon goal marker.
   * Fog and rotating spotlight restrictions remain disabled for Level 1.
   */
  function drawLevel1Nodes(ctx, metrics) {
    if (state.mode === "title") return;
    const { baseX, cliffTopY, scale } = metrics;

    const first = getBellCanvasPosition(0, metrics);
    const last = getBellCanvasPosition(CONFIG.bells.length - 1, metrics);
    const nodeColor =
      state.gate.status === "UNLOCKED"
        ? "#79d1c3"
        : state.gate.status === "RESONATING"
        ? "#fff4cf"
        : "#f6c86b";

    // Two-node brass prism terminals anchoring the carillon arc
    const nodes = [
      { x: first.x - 16 * scale, y: first.y - 10 * scale },
      { x: last.x + 16 * scale, y: last.y - 10 * scale },
    ];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const pulse = 0.72 + 0.28 * Math.sin(state.elapsed * 3.0 + i * Math.PI);
      const glow = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, 18 * scale);
      glow.addColorStop(0, nodeColor);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.save();
      ctx.globalAlpha = 0.48 * pulse;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 18 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Silent Beacon Victory Shrine at CONFIG.victoryX on the left cliff terrace
    const goalX = baseX + CONFIG.victoryX * scale;
    const goalY = cliffTopY + 26 * scale;
    const unlocked = state.gate.status === "UNLOCKED";
    const beaconPulse = 0.65 + 0.35 * Math.sin(state.elapsed * (unlocked ? 4.2 : 1.6));

    const goalGlow = ctx.createRadialGradient(
      goalX,
      goalY - 12 * scale,
      2,
      goalX,
      goalY - 12 * scale,
      (unlocked ? 38 : 20) * scale
    );
    goalGlow.addColorStop(
      0,
      unlocked
        ? `rgba(121, 209, 195, ${(0.62 * beaconPulse).toFixed(3)})`
        : "rgba(201, 214, 228, 0.16)"
    );
    goalGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = goalGlow;
    ctx.beginPath();
    ctx.arc(goalX, goalY - 12 * scale, (unlocked ? 38 : 20) * scale, 0, Math.PI * 2);
    ctx.fill();

    // Small stone beacon post
    ctx.fillStyle = unlocked ? "#79d1c3" : "#43586e";
    ctx.fillRect(goalX - 2.5 * scale, goalY - 22 * scale, 5 * scale, 22 * scale);
    ctx.beginPath();
    ctx.arc(goalX, goalY - 24 * scale, 4.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    if (unlocked) {
      ctx.fillStyle = "#d9fff8";
      ctx.font = `600 ${Math.round(9.5 * scale)}px "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("GOAL", goalX, goalY - 33 * scale);
    }
  }

  /**
   * Draw abandoned harbour pier pilings, moored buoy, and moving crate obstacle (Level 3).
   */
  function drawHarborEnvironment(ctx, metrics) {
    if (state.mode === "title") return;
    const lvl = getCurrentLevelConfig();
    if (!lvl.harborEnabled) return;
    const { baseX, cliffTopY, horizonY, scale } = metrics;

    ctx.save();
    // Weathered wooden pier pilings along the shoreline
    ctx.fillStyle = "#1a1815";
    for (let i = 0; i < 4; i++) {
      const px = baseX - (180 + i * 52) * scale;
      ctx.fillRect(px, horizonY + 10 * scale, 8 * scale, 64 * scale);
      ctx.fillRect(px - 8 * scale, horizonY + 18 * scale, 24 * scale, 4 * scale);
    }

    // Moving swaying harbour crate obstacle on the terrace
    const c = state.harborCrate;
    const cx = baseX + c.x * scale;
    const cy = cliffTopY + c.y * scale;
    ctx.fillStyle = "#3c2f24";
    ctx.strokeStyle = "#d99234";
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.fillRect(cx - (c.w * 0.5) * scale, cy - (c.h * 0.5) * scale, c.w * scale, c.h * scale);
    ctx.strokeRect(cx - (c.w * 0.5) * scale, cy - (c.h * 0.5) * scale, c.w * scale, c.h * scale);
    ctx.restore();
  }

  /**
   * Draw mysterious underground cavern stalactites and bioluminescent prism crystals (Level 4).
   */
  function drawCavernEnvironment(ctx, w, h) {
    if (state.mode === "title") return;
    const lvl = getCurrentLevelConfig();
    if (!lvl.cavernEnabled) return;

    ctx.save();
    // Subterranean rock ceiling arch & stalactites
    ctx.fillStyle = "rgba(4, 9, 18, 0.86)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    const teeth = 14;
    for (let i = teeth; i >= 0; i--) {
      const tx = (i / teeth) * w;
      const tipY = i % 2 === 0 ? 48 + Math.sin(i * 1.9) * 26 : 18 + Math.cos(i * 1.4) * 10;
      ctx.lineTo(tx, tipY);
    }
    ctx.closePath();
    ctx.fill();

    // Subtle bioluminescent teal crystal glints hanging from stalactites
    for (let i = 0; i < 6; i++) {
      const cx = w * (0.12 + i * 0.16);
      const cy = 36 + (i % 2) * 16;
      const pulse = 0.4 + 0.6 * Math.sin(state.elapsed * 2.2 + i * 1.3);
      ctx.fillStyle = `rgba(121, 209, 195, ${(0.22 + 0.32 * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle deep indigo ambient tint
    ctx.fillStyle = "rgba(12, 18, 38, 0.18)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /**
   * Draw the Acoustic Gate on the cliff terrace (SEALED / RESONATING / UNLOCKED).
   */
  function drawAcousticGate(ctx, metrics) {
    const { baseX, cliffTopY, scale } = metrics;
    const g = state.gate;
    const gx = baseX + g.x * scale;
    const gy = cliffTopY + g.y * scale;
    const gw = g.w * scale;
    const gh = g.h * scale;

    ctx.save();

    // Stone & brass gate pillar posts
    ctx.fillStyle = "#162433";
    ctx.fillRect(gx, gy - 8 * scale, 4 * scale, gh + 8 * scale);
    ctx.fillRect(gx + gw - 4 * scale, gy - 8 * scale, 4 * scale, gh + 8 * scale);

    // Top lintel prism finial
    ctx.fillStyle =
      g.status === "UNLOCKED"
        ? "#79d1c3"
        : g.status === "RESONATING"
        ? "#fff4cf"
        : "#c98b3b";
    ctx.beginPath();
    ctx.arc(gx + gw * 0.5, gy - 10 * scale, 4.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    if (g.status === "SEALED") {
      // Solid shimmering acoustic barrier preventing passage
      const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 3.0);
      const barrierGrad = ctx.createLinearGradient(gx, gy, gx + gw, gy);
      barrierGrad.addColorStop(0, `rgba(240, 138, 120, ${(0.18 * pulse).toFixed(3)})`);
      barrierGrad.addColorStop(0.5, `rgba(240, 138, 120, ${(0.58 * pulse).toFixed(3)})`);
      barrierGrad.addColorStop(1, `rgba(240, 138, 120, ${(0.18 * pulse).toFixed(3)})`);
      ctx.fillStyle = barrierGrad;
      ctx.fillRect(gx + 3 * scale, gy, gw - 6 * scale, gh);

      ctx.strokeStyle = `rgba(255, 190, 168, ${(0.55 * pulse).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, 1.5 * scale);
      ctx.beginPath();
      ctx.moveTo(gx + gw * 0.5, gy);
      ctx.lineTo(gx + gw * 0.5, gy + gh);
      ctx.stroke();
    } else if (g.status === "RESONATING") {
      // Intense 0.75s vibration & golden harmonic glow
      const prog = 1 - g.resonateTimer / CONFIG.gateResonateDuration;
      const vib = Math.sin(state.elapsed * 55) * 2.4 * scale;

      const glowR = (26 + prog * 36) * scale;
      const glow = ctx.createRadialGradient(
        gx + gw * 0.5,
        gy + gh * 0.5,
        2,
        gx + gw * 0.5,
        gy + gh * 0.5,
        glowR
      );
      glow.addColorStop(0, "rgba(255, 248, 212, 0.85)");
      glow.addColorStop(0.45, "rgba(246, 200, 107, 0.45)");
      glow.addColorStop(1, "rgba(121, 209, 195, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx + gw * 0.5, gy + gh * 0.5, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 232, 168, 0.72)";
      ctx.fillRect(gx + 3 * scale + vib, gy, gw - 6 * scale, gh);
    } else {
      // UNLOCKED: barrier lifts upward & fades cleanly so the keeper can walk through
      const lift = g.openProgress * gh;
      const remaining = Math.max(0, gh - lift);
      if (remaining > 1) {
        ctx.fillStyle = `rgba(121, 209, 195, ${(0.52 * (1 - g.openProgress)).toFixed(3)})`;
        ctx.fillRect(gx + 3 * scale, gy, gw - 6 * scale, remaining);
      }
    }

    ctx.restore();
  }

  /**
   * Draw the Beacon Prism Carillon: a brass arc suspending 5 tuned prism bells.
   */
  function drawCarillon(ctx, metrics) {
    if (state.mode !== "playing") return;
    const { scale } = metrics;

    const first = getBellCanvasPosition(0, metrics);
    const last = getBellCanvasPosition(CONFIG.bells.length - 1, metrics);

    // Subtle arched brass suspension frame
    ctx.save();
    ctx.strokeStyle = "rgba(218, 178, 102, 0.36)";
    ctx.lineWidth = Math.max(1.2, 2 * scale);
    ctx.beginPath();
    ctx.moveTo(first.x - 16 * scale, first.y - 10 * scale);
    ctx.quadraticCurveTo(
      (first.x + last.x) * 0.5,
      first.y - 44 * scale,
      last.x + 16 * scale,
      last.y - 10 * scale
    );
    ctx.stroke();

    // Expanding harmonic sound-wave ripples
    for (let i = 0; i < state.ripples.length; i++) {
      const r = state.ripples[i];
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = Math.max(1, 2.2 * scale);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Five selectable tuned bells
    for (let i = 0; i < CONFIG.bells.length; i++) {
      const bell = CONFIG.bells[i];
      const bState = state.bellStates[i];
      const pos = getBellCanvasPosition(i, metrics);
      const isSelected = i === state.selectedBell;
      const swing =
        bState.ring > 0
          ? Math.sin(bState.swingPhase) * 0.32 * bState.ring
          : Math.sin(state.elapsed * 1.1 + i * 0.9) * 0.03;

      ctx.save();
      ctx.translate(pos.x, pos.y - 10 * scale);

      // Vertical hanger cord
      ctx.strokeStyle = isSelected ? bell.color : "rgba(182, 200, 218, 0.42)";
      ctx.lineWidth = Math.max(1, 1.3 * scale);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 8 * scale);
      ctx.stroke();

      ctx.translate(0, 8 * scale);
      ctx.rotate(swing);

      // Selection / strike halo
      if (isSelected || bState.ring > 0.01) {
        const glowR = (18 + bState.ring * 24) * scale;
        const glow = ctx.createRadialGradient(0, 8 * scale, 1, 0, 8 * scale, glowR);
        glow.addColorStop(0, bell.color);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.save();
        ctx.globalAlpha = (isSelected ? 0.24 : 0) + bState.ring * 0.58;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 8 * scale, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Prism bell silhouette
      const bw = 11 * scale;
      const bh = 16 * scale;
      ctx.fillStyle = isSelected ? "#e8c474" : "#223446";
      ctx.strokeStyle = isSelected ? bell.color : "rgba(218, 178, 102, 0.55)";
      ctx.lineWidth = Math.max(1, 1.4 * scale);
      ctx.beginPath();
      ctx.moveTo(-bw * 0.42, 0);
      ctx.quadraticCurveTo(0, -3 * scale, bw * 0.42, 0);
      ctx.lineTo(bw * 0.78, bh);
      ctx.lineTo(-bw * 0.78, bh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clapper bead
      ctx.fillStyle = bState.ring > 0.1 ? "#fff4cf" : "#b8904a";
      ctx.beginPath();
      ctx.arc(0, bh + 2.5 * scale, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Note label beneath each bell
      ctx.fillStyle = isSelected ? "#fff4cf" : "rgba(201, 214, 228, 0.72)";
      ctx.font = `600 ${Math.round(9.5 * scale)}px "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(bell.note, 0, bh + 15 * scale);

      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Draw the weathered cliff boulder obstacle and the animated lighthouse keeper character.
   */
  function drawPlayer(ctx, metrics) {
    const { baseX, cliffTopY, scale } = metrics;
    const p = state.player;

    // Draw the collidable boulder on the left cliff ledge so the collision box is visible
    const bx = baseX + -102 * scale;
    const by = cliffTopY + 12 * scale;
    ctx.fillStyle = "#141f2c";
    ctx.beginPath();
    ctx.moveTo(bx, by + 16 * scale);
    ctx.lineTo(bx + 4 * scale, by + 3 * scale);
    ctx.lineTo(bx + 14 * scale, by);
    ctx.lineTo(bx + 22 * scale, by + 7 * scale);
    ctx.lineTo(bx + 23 * scale, by + 16 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(182, 166, 130, 0.22)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(bx + 4 * scale, by + 3 * scale);
    ctx.lineTo(bx + 14 * scale, by);
    ctx.stroke();

    // Player world coordinates (feet position)
    const px = baseX + p.offsetX * scale;
    const py = cliffTopY + p.offsetY * scale;

    const bob = p.isMoving
      ? Math.abs(Math.sin(p.walkPhase)) * 3.2 * scale
      : Math.sin(state.elapsed * 2.4) * 1.1 * scale;
    const legSwing = p.isMoving ? Math.sin(p.walkPhase) * 5.2 * scale : 0;
    const coatSway = p.isMoving
      ? -p.facing * 2.5 * scale
      : Math.sin(state.elapsed * 1.8) * 1.2 * scale;

    ctx.save();
    ctx.translate(px, py);

    // Ground contact shadow
    ctx.fillStyle = "rgba(2, 6, 12, 0.55)";
    ctx.beginPath();
    ctx.ellipse(0, 1.5 * scale, 11 * scale, 3.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm hand-lantern glow pool around the keeper
    const lanternX = p.facing * 12 * scale;
    const lanternY = -16 * scale - bob;
    const glowR = (p.isMoving ? 44 : 38) * scale;
    const glow = ctx.createRadialGradient(lanternX, lanternY, 1, lanternX, lanternY, glowR);
    glow.addColorStop(0, "rgba(255, 236, 176, 0.42)");
    glow.addColorStop(0.38, "rgba(246, 198, 107, 0.16)");
    glow.addColorStop(1, "rgba(246, 198, 107, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Legs (smooth walking stride)
    ctx.strokeStyle = "#0e1722";
    ctx.lineWidth = Math.max(2, 3.4 * scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2.5 * scale, -10 * scale - bob * 0.4);
    ctx.lineTo(-2.5 * scale + legSwing, 0);
    ctx.moveTo(2.5 * scale, -10 * scale - bob * 0.4);
    ctx.lineTo(2.5 * scale - legSwing, 0);
    ctx.stroke();

    // Long coastal oilskin coat
    ctx.fillStyle = "#1c2d40";
    ctx.beginPath();
    ctx.moveTo(-6.5 * scale, -24 * scale - bob);
    ctx.lineTo(6.5 * scale, -24 * scale - bob);
    ctx.lineTo(8.5 * scale + coatSway, -8 * scale - bob * 0.5);
    ctx.lineTo(-8.5 * scale + coatSway, -8 * scale - bob * 0.5);
    ctx.closePath();
    ctx.fill();

    // Subtle amber scarf fluttering behind
    ctx.strokeStyle = "#c98b3b";
    ctx.lineWidth = Math.max(1.5, 2.4 * scale);
    ctx.beginPath();
    ctx.moveTo(0, -24 * scale - bob);
    ctx.quadraticCurveTo(
      -p.facing * 7 * scale + coatSway,
      -21 * scale - bob,
      -p.facing * 12 * scale + coatSway * 1.4,
      -18 * scale - bob
    );
    ctx.stroke();

    // Head & keeper's brimmed hat
    ctx.fillStyle = "#d9c2a6";
    ctx.beginPath();
    ctx.arc(0, -28 * scale - bob, 4.6 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0c1520";
    ctx.beginPath();
    ctx.ellipse(0, -31.5 * scale - bob, 7.6 * scale, 2.1 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4.6 * scale, -35.5 * scale - bob, 9.2 * scale, 4.2 * scale);

    // Arm extending toward the brass hand-lantern
    ctx.strokeStyle = "#263c54";
    ctx.lineWidth = Math.max(1.6, 2.6 * scale);
    ctx.beginPath();
    ctx.moveTo(p.facing * 4 * scale, -21 * scale - bob);
    ctx.lineTo(lanternX, lanternY - 2 * scale);
    ctx.stroke();

    // Brass hand-lantern
    ctx.fillStyle = "#ffe9ad";
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 2.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9c7034";
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.strokeRect(lanternX - 2.6 * scale, lanternY - 3 * scale, 5.2 * scale, 6 * scale);

    ctx.restore();
  }

  /**
   * Main requestAnimationFrame loop with clamped delta time.
   */
  function loop(timestamp) {
    if (!state.lastTimestamp) {
      state.lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - state.lastTimestamp) / 1000;
    const dt = Math.min(CONFIG.maxDeltaSeconds, Math.max(0, rawDt));
    state.lastTimestamp = timestamp;

    update(dt);
    render();

    state.rafId = window.requestAnimationFrame(loop);
  }

  /**
   * Switch between title, playing, paused, victory, and defeat states.
   */
  function setMode(nextMode) {
    state.mode = nextMode;
    const isTitle = nextMode === "title";
    const isPlaying = nextMode === "playing";
    const isModal =
      nextMode === "paused" || nextMode === "victory" || nextMode === "defeat";

    if (state.titleScreenEl) {
      state.titleScreenEl.classList.toggle("is-hidden", !isTitle);
    }
    if (state.hudEl) {
      state.hudEl.hidden = isTitle;
    }
    if (state.carillonBarEl) {
      state.carillonBarEl.hidden = !isPlaying;
    }
    if (state.levelBriefEl) {
      state.levelBriefEl.hidden = !isPlaying;
    }
    if (state.stateModalEl) {
      state.stateModalEl.hidden = !isModal;
    }
    if (state.resumeButtonEl) {
      state.resumeButtonEl.hidden = nextMode !== "paused";
    }
    if (state.continueButtonEl) {
      const canContinue = nextMode === "victory" && state.stage < CONFIG.levels.length;
      state.continueButtonEl.hidden = !canContinue;
      if (canContinue) {
        state.continueButtonEl.textContent = `Continue to Level ${state.stage + 1}`;
      }
    }

    if (isModal) {
      if (state.modalLevelEl) {
        state.modalLevelEl.textContent = String(state.stage).padStart(2, "0");
      }
      if (state.modalScoreEl) {
        state.modalScoreEl.textContent = String(state.score).padStart(4, "0");
      }
      if (state.modalHealthEl) {
        state.modalHealthEl.textContent = `${state.health}/${CONFIG.maxHealth}`;
      }

      if (nextMode === "paused") {
        if (state.modalEyebrowEl) state.modalEyebrowEl.textContent = "Game Paused";
        if (state.modalTitleEl) state.modalTitleEl.textContent = "Paused";
        if (state.modalSummaryEl) {
          state.modalSummaryEl.textContent = "Press Resume or P to continue watching the beacon.";
        }
      } else if (nextMode === "victory") {
        const lvl = getCurrentLevelConfig();
        if (state.modalEyebrowEl) {
          state.modalEyebrowEl.textContent =
            lvl.id === CONFIG.levels.length ? "Campaign Complete" : `Level ${lvl.id} Cleared`;
        }
        if (state.modalTitleEl) {
          state.modalTitleEl.textContent =
            lvl.id === CONFIG.levels.length
              ? "The Final Resonance Complete!"
              : `${lvl.name} Complete!`;
        }
        if (state.modalSummaryEl) {
          state.modalSummaryEl.textContent =
            lvl.victoryText ||
            "You resonated the harmonic chord, unlocked the acoustic gate, and reached the cliff terrace.";
        }
      } else if (nextMode === "defeat") {
        if (state.modalEyebrowEl) state.modalEyebrowEl.textContent = "Lantern Extinguished";
        if (state.modalTitleEl) state.modalTitleEl.textContent = "Defeat";
        if (state.modalSummaryEl) {
          state.modalSummaryEl.textContent =
            "Your health ran out before unlocking the gate. Try playing C4, E4, and G4 within 4 seconds.";
        }
      }
    }

    if (state.hudStageEl) {
      state.hudStageEl.textContent = String(state.stage).padStart(2, "0");
    }
    if (state.hudScoreEl) {
      state.hudScoreEl.textContent = String(state.score).padStart(4, "0");
    }
    if (state.hudModeEl) {
      state.hudModeEl.textContent = isPlaying ? "Lit" : "Standby";
    }
    updateHealthUI();
    updateBellUI();
    updateChordUI();
    updateGateUI();
    if (state.statusEl) {
      const fpsPart = state.currentFps > 0 ? ` · ${state.currentFps} FPS` : "";
      const labels = {
        title: "Title Screen",
        playing: "Playing",
        paused: "Paused",
        victory: "Victory",
        defeat: "Defeat",
      };
      state.statusEl.textContent = `${labels[nextMode] || "Active"}${fpsPart}`;
    }
  }

  /**
   * Initialize canvas, UI buttons, event listeners, atmospheric scene, and start animation loop.
   */
  function init() {
    state.canvas = document.getElementById("gameCanvas");
    state.statusEl = document.getElementById("statusText");
    state.titleScreenEl = document.getElementById("titleScreen");
    state.startButtonEl = document.getElementById("startButton");
    state.hudEl = document.getElementById("hud");
    state.hudHealthEl = document.getElementById("hudHealth");
    state.hudStageEl = document.getElementById("hudStage");
    state.hudScoreEl = document.getElementById("hudScore");
    state.hudModeEl = document.getElementById("hudMode");
    state.hudBellEl = document.getElementById("hudBell");
    state.hudGateEl = document.getElementById("hudGate");
    state.hudTimerWrapEl = document.getElementById("hudTimerWrap");
    state.hudLevelTimerEl = document.getElementById("hudLevelTimer");
    state.chordNotesEl = document.getElementById("chordNotes");
    state.chordTimerEl = document.getElementById("chordTimer");
    state.chordBarEl = document.getElementById("chordBar");
    state.chordFeedbackEl = document.getElementById("chordFeedback");
    state.envWarningEl = document.getElementById("envWarning");
    state.levelBriefEl = document.getElementById("levelBrief");
    state.pauseButtonEl = document.getElementById("pauseButton");
    state.muteButtonEl = document.getElementById("muteButton");
    state.restartButtonEl = document.getElementById("restartButton");
    state.menuButtonEl = document.getElementById("menuButton");
    state.stateModalEl = document.getElementById("stateModal");
    state.modalEyebrowEl = document.getElementById("modalEyebrow");
    state.modalTitleEl = document.getElementById("modalTitle");
    state.modalSummaryEl = document.getElementById("modalSummary");
    state.modalLevelEl = document.getElementById("modalLevel");
    state.modalScoreEl = document.getElementById("modalScore");
    state.modalHealthEl = document.getElementById("modalHealth");
    state.resumeButtonEl = document.getElementById("resumeButton");
    state.continueButtonEl = document.getElementById("continueButton");
    state.levelSelectEl = document.getElementById("levelSelect");
    state.progressSummaryEl = document.getElementById("progressSummary");
    state.modalRestartButtonEl = document.getElementById("modalRestartButton");
    state.modalTitleButtonEl = document.getElementById("modalTitleButton");
    state.carillonBarEl = document.getElementById("carillonBar");
    state.bellChipEls = Array.prototype.slice.call(document.querySelectorAll(".bell-chip"));

    if (!state.canvas || !state.canvas.getContext) {
      if (state.statusEl) {
        state.statusEl.textContent = "Canvas unavailable";
      }
      return;
    }

    state.ctx = state.canvas.getContext("2d");
    createSceneElements();
    resize();

    window.addEventListener("resize", resize);

    // Keyboard input tracking (WASD + Arrow keys + Carillon bell keys 1-5 / Space)
    window.addEventListener("keydown", function (event) {
      if (
        event.code === "ArrowUp" ||
        event.code === "ArrowDown" ||
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight" ||
        event.code === "KeyW" ||
        event.code === "KeyA" ||
        event.code === "KeyS" ||
        event.code === "KeyD"
      ) {
        if (state.mode === "playing") {
          event.preventDefault();
        }
        state.keys[event.code] = true;
      }

      if (state.mode === "playing" && !event.repeat) {
        if (event.code === "Digit1") triggerBell(0, true);
        else if (event.code === "Digit2") triggerBell(1, true);
        else if (event.code === "Digit3") triggerBell(2, true);
        else if (event.code === "Digit4") triggerBell(3, true);
        else if (event.code === "Digit5") triggerBell(4, true);
        else if (event.code === "Space") {
          event.preventDefault();
          triggerBell(state.selectedBell, true);
        }
      }

      if (!event.repeat) {
        if (event.code === "KeyP" || event.code === "Escape") {
          if (state.mode === "playing") setMode("paused");
          else if (state.mode === "paused") setMode("playing");
        } else if (event.code === "KeyR" && state.mode !== "title") {
          resetGame();
          setMode("playing");
        }
      }
    });

    for (let i = 0; i < state.bellChipEls.length; i++) {
      (function (bellIndex) {
        state.bellChipEls[bellIndex].addEventListener("click", function () {
          triggerBell(bellIndex, true);
        });
      })(i);
    }

    window.addEventListener("keyup", function (event) {
      state.keys[event.code] = false;
    });

    window.addEventListener("blur", function () {
      state.keys = {};
    });

    if (state.startButtonEl) {
      state.startButtonEl.addEventListener("click", function () {
        const target = Math.min(state.unlockedLevel, CONFIG.levels.length);
        startLevel(target);
      });
    }

    if (state.continueButtonEl) {
      state.continueButtonEl.addEventListener("click", function () {
        if (state.stage < CONFIG.levels.length) {
          startLevel(state.stage + 1);
        }
      });
    }

    if (state.pauseButtonEl) {
      state.pauseButtonEl.addEventListener("click", function () {
        if (state.mode === "playing") setMode("paused");
        else if (state.mode === "paused") setMode("playing");
      });
    }

    if (state.muteButtonEl) {
      state.muteButtonEl.addEventListener("click", function () {
        toggleMute();
      });
    }

    if (state.resumeButtonEl) {
      state.resumeButtonEl.addEventListener("click", function () {
        if (state.mode === "paused") setMode("playing");
      });
    }

    if (state.restartButtonEl) {
      state.restartButtonEl.addEventListener("click", function () {
        resetGame();
        setMode("playing");
      });
    }

    if (state.modalRestartButtonEl) {
      state.modalRestartButtonEl.addEventListener("click", function () {
        resetGame();
        setMode("playing");
      });
    }

    if (state.menuButtonEl) {
      state.menuButtonEl.addEventListener("click", function () {
        resetGame();
        setMode("title");
      });
    }

    if (state.modalTitleButtonEl) {
      state.modalTitleButtonEl.addEventListener("click", function () {
        resetGame();
        setMode("title");
      });
    }

    // Pause delta accumulation smoothly when tab visibility changes
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) {
        state.lastTimestamp = performance.now();
      }
    });

    loadProgress();
    renderLevelSelect();
    setMode("title");

    // Prevent duplicate requestAnimationFrame loops if init is ever invoked again
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    state.lastTimestamp = 0;
    state.rafId = window.requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
