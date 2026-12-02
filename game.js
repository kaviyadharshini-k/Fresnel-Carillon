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
    skyTop: '#040913',
    skyMid: '#091930',
    skyBottom: '#112a4a',
    seaTop: '#071526',
    seaBottom: '#030811',
    stoneDark: '#0d1b2c',
    stoneBody: '#162940',
    stoneTrim: '#4f6d8c',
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
      name: 'I · Dawn Deck',
      subtitle: 'Strike the three bronze bells in ascending order.',
      spawn: { x: 155, y: 540 },
      lens: { x: 640, y: 155 },
      platforms: [
        { x: 90, y: 590, width: 1100, height: 130, kind: 'deck' },
        { x: 320, y: 470, width: 190, height: 22, kind: 'ledge' },
        { x: 590, y: 410, width: 200, height: 22, kind: 'ledge' },
        { x: 860, y: 470, width: 190, height: 22, kind: 'ledge' }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 415, y: 410, radius: 26, targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'E4', x: 690, y: 350, radius: 26, targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'G4', x: 955, y: 410, radius: 26, targetOrder: 3 }
      ],
      puzzle: {
        targetSequence: ['bell-1', 'bell-2', 'bell-3']
      },
      gate: {
        x: 1090,
        y: 454,
        width: 68,
        height: 136
      },
      timeLimit: 0 // 0 indicates untimed exploration in Phase 1
    },
    {
      id: 2,
      name: 'II · Prism Gallery',
      subtitle: 'Follow the numbered sequence across the tiered gallery.',
      spawn: { x: 130, y: 560 },
      lens: { x: 640, y: 135 },
      platforms: [
        { x: 70, y: 610, width: 1140, height: 110, kind: 'deck' },
        { x: 150, y: 495, width: 175, height: 22, kind: 'ledge' },
        { x: 390, y: 395, width: 175, height: 22, kind: 'ledge' },
        { x: 645, y: 315, width: 185, height: 22, kind: 'ledge' },
        { x: 890, y: 495, width: 185, height: 22, kind: 'ledge' }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'D4', x: 982, y: 435, radius: 26, targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'F#4', x: 237, y: 435, radius: 26, targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'A4', x: 477, y: 335, radius: 26, targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'D5', x: 737, y: 255, radius: 26, targetOrder: 4 }
      ],
      puzzle: {
        targetSequence: ['bell-1', 'bell-2', 'bell-3', 'bell-4']
      },
      gate: {
        x: 1105,
        y: 474,
        width: 68,
        height: 136
      },
      timeLimit: 90
    },
    {
      id: 3,
      name: 'III · Zenith Lens',
      subtitle: 'Sound all five bells in order before the tide-clock runs out.',
      spawn: { x: 120, y: 565 },
      lens: { x: 640, y: 125 },
      platforms: [
        { x: 70, y: 615, width: 1140, height: 105, kind: 'deck' },
        { x: 140, y: 505, width: 155, height: 22, kind: 'ledge' },
        { x: 355, y: 410, width: 165, height: 22, kind: 'ledge' },
        { x: 575, y: 315, width: 170, height: 22, kind: 'ledge' },
        { x: 795, y: 410, width: 165, height: 22, kind: 'ledge' },
        { x: 990, y: 500, width: 155, height: 22, kind: 'ledge' }
      ],
      bells: [
        { id: 'bell-1', label: 'I', note: 'C4', x: 217, y: 445, radius: 25, targetOrder: 1 },
        { id: 'bell-2', label: 'II', note: 'G4', x: 877, y: 350, radius: 25, targetOrder: 2 },
        { id: 'bell-3', label: 'III', note: 'E4', x: 437, y: 350, radius: 25, targetOrder: 3 },
        { id: 'bell-4', label: 'IV', note: 'B4', x: 1067, y: 440, radius: 25, targetOrder: 4 },
        { id: 'bell-5', label: 'V', note: 'C5', x: 660, y: 255, radius: 27, targetOrder: 5 }
      ],
      puzzle: {
        targetSequence: ['bell-1', 'bell-2', 'bell-3', 'bell-4', 'bell-5']
      },
      gate: {
        x: 626,
        y: 479,
        width: 68,
        height: 136
      },
      timeLimit: 110
    }
  ];

  // =========================================================================
  // 2. RUNTIME & MUTABLE GAME STATE
  // =========================================================================

  const runtime = {
    stageEl: null,
    canvas: null,
    ctx: null,
    viewportScale: 1,
    offsetX: 0,
    offsetY: 0,
    rafId: 0,
    lastFrameTime: 0,
    ambientTime: 0,
    stars: [],
    particles: [],
    waves: [],
    toasts: [],
    initialized: false
  };

  let currentLevelIndex = 0;
  let currentLevel = LEVELS[0];

  const gameStatus = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'complete' | 'timeout' | 'victory'
    levelCompleted: false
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
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    walkCycle: 0,
    nearbyBellId: null,
    atGate: false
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
    x: 1090,
    y: 454,
    width: 68,
    height: 136,
    isOpen: false,
    openProgress: 0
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

  const uiElements = {
    hud: null,
    hudLevel: null,
    hudStatus: null,
    hudPuzzle: null,
    hudGate: null,
    hudTimer: null,
    hudScore: null,
    titleScreen: null,
    pauseScreen: null,
    completeScreen: null,
    completeEyebrow: null,
    completeHeading: null,
    completeSummary: null,
    startBtn: null,
    muteBtn: null,
    pauseBtn: null,
    resetBtn: null,
    titleBtn: null,
    resumeBtn: null,
    pauseResetBtn: null,
    pauseTitleBtn: null,
    nextLevelBtn: null,
    completeReplayBtn: null,
    completeTitleBtn: null
  };

  // =========================================================================
  // 3. WEB AUDIO SYNTHESIS (CARILLON BELLS)
  // =========================================================================

  const audioEngine = {
    ctx: null,
    muted: false,

    ensureContext: function () {
      if (this.muted) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    playBellNote: function (noteName, durationScale) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const freq = NOTE_FREQUENCIES[noteName] || 329.63;
      const now = ctx.currentTime;
      const dur = 1.9 * (durationScale || 1);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.24, now + 0.014);
      master.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      master.connect(ctx.destination);

      // Carillon partials: fundamental, octave, and warm bronze third/fifth shimmer
      const partials = [
        { ratio: 1.0, amp: 0.65, type: 'sine' },
        { ratio: 2.0, amp: 0.25, type: 'sine' },
        { ratio: 2.756, amp: 0.12, type: 'triangle' },
        { ratio: 4.0, amp: 0.07, type: 'sine' }
      ];

      for (let i = 0; i < partials.length; i++) {
        const p = partials[i];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(freq * p.ratio, now);
        gain.gain.setValueAtTime(p.amp, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur / (1 + i * 0.45));
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }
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
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    },

    playGateChord: function () {
      const self = this;
      const chord = ['C4', 'E4', 'G4', 'C5'];
      for (let i = 0; i < chord.length; i++) {
        (function (idx) {
          setTimeout(function () {
            self.playBellNote(chord[idx], 1.25);
          }, idx * 95);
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
        y: 26 + ((i * 89) % 270),
        size: i % 3 === 0 ? 2 : 1.2,
        phase: i * 0.7
      });
    }
    return stars;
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

  function loadLevel(levelIndex, preserveScore) {
    currentLevelIndex = Math.max(0, Math.min(levelIndex, LEVELS.length - 1));
    currentLevel = LEVELS[currentLevelIndex];

    // Reset player
    playerStatus.x = currentLevel.spawn.x;
    playerStatus.y = currentLevel.spawn.y;
    playerStatus.vx = 0;
    playerStatus.vy = 0;
    playerStatus.facing = 1;
    playerStatus.onGround = false;
    playerStatus.coyoteTimer = 0;
    playerStatus.jumpBufferTimer = 0;
    playerStatus.walkCycle = 0;
    playerStatus.nearbyBellId = null;
    playerStatus.atGate = false;

    // Reset bells
    bellStates = currentLevel.bells.map(function (b) {
      return {
        id: b.id,
        label: b.label,
        note: b.note,
        x: b.x,
        y: b.y,
        radius: b.radius,
        targetOrder: b.targetOrder,
        activated: false,
        swingAngle: 0,
        swingVel: 0,
        pulse: 0
      };
    });

    // Reset puzzle
    puzzleProgress.targetSequence = currentLevel.puzzle.targetSequence.slice();
    puzzleProgress.sequenceEntered = [];
    puzzleProgress.currentStep = 0;
    puzzleProgress.totalSteps = puzzleProgress.targetSequence.length;
    puzzleProgress.isSolved = false;
    puzzleProgress.errorFlashTimer = 0;

    // Reset gate
    gateStatus.x = currentLevel.gate.x;
    gateStatus.y = currentLevel.gate.y;
    gateStatus.width = currentLevel.gate.width;
    gateStatus.height = currentLevel.gate.height;
    gateStatus.isOpen = false;
    gateStatus.openProgress = 0;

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
    gameStatus.levelCompleted = false;

    updateHud();
  }

  function startGame() {
    audioEngine.ensureContext();
    gameStatus.mode = 'playing';
    loadLevel(0, false);
    timer.isRunning = true;
    syncOverlays();
    updateHud();
  }

  function resetCurrentChamber() {
    audioEngine.ensureContext();
    gameStatus.mode = 'playing';
    loadLevel(currentLevelIndex, currentLevelIndex > 0);
    timer.isRunning = true;
    syncOverlays();
    updateHud();
  }

  function resetGame() {
    loadLevel(0, false);
    if (gameStatus.mode === 'playing') {
      timer.isRunning = true;
    }
    syncOverlays();
    updateHud();
  }

  function togglePause() {
    if (gameStatus.mode === 'playing') {
      gameStatus.mode = 'paused';
      timer.isRunning = false;
    } else if (gameStatus.mode === 'paused') {
      gameStatus.mode = 'playing';
      timer.isRunning = true;
    }
    syncOverlays();
    updateHud();
  }

  function returnToTitle() {
    gameStatus.mode = 'title';
    timer.isRunning = false;
    loadLevel(0, false);
    syncOverlays();
    updateHud();
  }

  function completeCurrentLevel() {
    if (gameStatus.levelCompleted) return;
    gameStatus.levelCompleted = true;
    timer.isRunning = false;

    // Time bonus for timed chambers
    if (timer.limit > 0 && timer.remaining > 0) {
      score.total += Math.round(timer.remaining * 5);
    }

    if (currentLevelIndex >= LEVELS.length - 1) {
      gameStatus.mode = 'victory';
    } else {
      gameStatus.mode = 'complete';
    }

    audioEngine.playGateChord();
    syncOverlays();
    updateHud();
  }

  function advanceToNextLevel() {
    if (currentLevelIndex < LEVELS.length - 1) {
      gameStatus.mode = 'playing';
      loadLevel(currentLevelIndex + 1, true);
      timer.isRunning = true;
      syncOverlays();
      updateHud();
    } else {
      startGame();
    }
  }

  // =========================================================================
  // 6. PUZZLE, BELL ACTIVATION & VISUAL EFFECTS
  // =========================================================================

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

  function activateBell(bell) {
    if (!bell || bell.activated || puzzleProgress.isSolved) return;

    const expectedBellId = puzzleProgress.targetSequence[puzzleProgress.currentStep];
    bell.swingVel = (playerStatus.x < bell.x ? 1 : -1) * 7.5;
    bell.pulse = 1;

    if (bell.id === expectedBellId) {
      bell.activated = true;
      score.bellsActivated += 1;
      score.combo += 1;
      const points = 100 * score.combo;
      score.total += points;

      puzzleProgress.sequenceEntered.push(bell.id);
      puzzleProgress.currentStep = puzzleProgress.sequenceEntered.length;

      audioEngine.playBellNote(bell.note, 1);
      spawnWave(bell.x, bell.y, PALETTE.goldWarm);
      spawnSparkles(bell.x, bell.y, PALETTE.goldBright, 16);
      addToast('+' + points + ' · ' + bell.note, bell.x, bell.y - 42, PALETTE.goldBright);

      if (puzzleProgress.currentStep >= puzzleProgress.totalSteps) {
        puzzleProgress.isSolved = true;
        gateStatus.isOpen = true;
        score.total += 250;
        audioEngine.playGateChord();
        spawnSparkles(gateStatus.x + gateStatus.width * 0.5, gateStatus.y + gateStatus.height * 0.5, PALETTE.goldBright, 26);
        addToast('Lantern Gate Unsealed! +250', gateStatus.x + gateStatus.width * 0.5, gateStatus.y - 24, PALETTE.goldWarm);
      }
    } else {
      // Out-of-order strike: reset sequence and combo cleanly
      audioEngine.playErrorTone();
      spawnWave(bell.x, bell.y, PALETTE.dangerRed);
      puzzleProgress.errorFlashTimer = 0.55;
      score.combo = 0;

      const expectedBell = bellStates.find(function (b) {
        return b.id === expectedBellId;
      });
      const hintLabel = expectedBell ? expectedBell.label : '?';
      addToast('Out of order — strike ' + hintLabel + ' next', bell.x, bell.y - 44, PALETTE.dangerRed);

      for (let i = 0; i < bellStates.length; i++) {
        bellStates[i].activated = false;
      }
      puzzleProgress.sequenceEntered = [];
      puzzleProgress.currentStep = 0;
    }

    updateHud();
  }

  function tryInteract() {
    if (gameStatus.mode !== 'playing') return;

    if (gateStatus.isOpen && playerStatus.atGate && gateStatus.openProgress > 0.35) {
      completeCurrentLevel();
      return;
    }

    if (playerStatus.nearbyBellId) {
      const bell = bellStates.find(function (b) {
        return b.id === playerStatus.nearbyBellId;
      });
      if (bell) {
        activateBell(bell);
      }
    }
  }

  function handleCanvasClick(worldX, worldY) {
    if (gameStatus.mode !== 'playing') return;

    // Check if user clicked on the open gate while standing at it
    if (gateStatus.isOpen && pointInRect(worldX, worldY, gateStatus)) {
      if (playerStatus.atGate) {
        completeCurrentLevel();
      } else {
        addToast('Move to the Lantern Gate to enter', gateStatus.x + gateStatus.width * 0.5, gateStatus.y - 22, PALETTE.goldBright);
      }
      return;
    }

    // Check if user clicked on a bell
    for (let i = 0; i < bellStates.length; i++) {
      const bell = bellStates[i];
      if (distance(worldX, worldY, bell.x, bell.y) <= bell.radius + 16) {
        if (bell.activated) return;
        const playerCenterX = playerStatus.x + playerStatus.width * 0.5;
        const playerCenterY = playerStatus.y + playerStatus.height * 0.5;
        if (distance(playerCenterX, playerCenterY, bell.x, bell.y) <= bell.radius + 64) {
          activateBell(bell);
        } else {
          addToast('Move closer to strike Bell ' + bell.label, bell.x, bell.y - 40, PALETTE.silverBright);
        }
        return;
      }
    }
  }

  // =========================================================================
  // 7. PHYSICS & UPDATE LOOP
  // =========================================================================

  function updateSimulation(dt) {
    runtime.ambientTime += dt;

    // Update particles, waves, toasts even outside active play for smoothness
    updateEffects(dt);

    if (gameStatus.mode !== 'playing') return;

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

    // Gate animation
    if (gateStatus.isOpen && gateStatus.openProgress < 1) {
      gateStatus.openProgress = Math.min(1, gateStatus.openProgress + dt * 1.45);
    }

    // Bell swing & pulse decay
    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      const springForce = -28 * b.swingAngle - 4.2 * b.swingVel;
      b.swingVel += springForce * dt;
      b.swingAngle += b.swingVel * dt;
      if (b.pulse > 0) {
        b.pulse = Math.max(0, b.pulse - dt * 1.4);
      }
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
    }

    // Apply gravity
    playerStatus.vy = Math.min(PHYSICS.maxFallSpeed, playerStatus.vy + PHYSICS.gravity * dt);

    // Move horizontally & clamp to deck bounds
    playerStatus.x += playerStatus.vx * dt;
    const deck = currentLevel.platforms[0];
    const minX = deck.x + 8;
    const maxX = deck.x + deck.width - playerStatus.width - 8;
    if (playerStatus.x < minX) {
      playerStatus.x = minX;
      playerStatus.vx = 0;
    } else if (playerStatus.x > maxX) {
      playerStatus.x = maxX;
      playerStatus.vx = 0;
    }

    // Move vertically & resolve platform landings
    const prevBottom = playerStatus.y + playerStatus.height;
    playerStatus.y += playerStatus.vy * dt;
    const nextBottom = playerStatus.y + playerStatus.height;
    playerStatus.onGround = false;

    for (let i = 0; i < currentLevel.platforms.length; i++) {
      const plat = currentLevel.platforms[i];
      const overlapsX =
        playerStatus.x + playerStatus.width > plat.x + 4 &&
        playerStatus.x < plat.x + plat.width - 4;

      if (!overlapsX) continue;

      if (plat.kind === 'deck') {
        if (nextBottom >= plat.y && playerStatus.vy >= 0) {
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

    if (playerStatus.onGround && Math.abs(playerStatus.vx) > 15) {
      playerStatus.walkCycle += dt * 11;
    } else {
      playerStatus.walkCycle = 0;
    }

    // Proximity checks for bells & gate
    const playerCenterX = playerStatus.x + playerStatus.width * 0.5;
    const playerCenterY = playerStatus.y + playerStatus.height * 0.5;
    let closestDistance = Infinity;
    let closestBellId = null;

    for (let i = 0; i < bellStates.length; i++) {
      const bell = bellStates[i];
      if (bell.activated) continue;
      const d = distance(playerCenterX, playerCenterY, bell.x, bell.y);
      if (d <= bell.radius + 54 && d < closestDistance) {
        closestDistance = d;
        closestBellId = bell.id;
      }
    }
    playerStatus.nearbyBellId = closestBellId;

    // Gate overlap check
    playerStatus.atGate = rectIntersectsRect(playerStatus, gateStatus);

    if (inputState.interactPressed) {
      inputState.interactPressed = false;
      tryInteract();
    }

    if (inputState.pointer.clicked) {
      inputState.pointer.clicked = false;
      handleCanvasClick(inputState.pointer.x, inputState.pointer.y);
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
    renderFresnelTower(ctx);
    renderResonanceBeams(ctx);
    renderPlatforms(ctx);
    renderGate(ctx);
    renderBells(ctx);
    renderPlayer(ctx);
    renderEffects(ctx);
    renderPromptBadge(ctx);
    renderAtmosphericVignette(ctx);

    ctx.restore();
  }

  function renderBackdrop(ctx) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    skyGrad.addColorStop(0, PALETTE.skyTop);
    skyGrad.addColorStop(0.58, PALETTE.skyMid);
    skyGrad.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Stars
    for (let i = 0; i < runtime.stars.length; i++) {
      const s = runtime.stars[i];
      const twinkle = 0.42 + 0.58 * Math.sin(runtime.ambientTime * 1.7 + s.phase);
      ctx.fillStyle = 'rgba(233, 241, 250, ' + (twinkle * 0.85).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent / Moon halo
    ctx.fillStyle = 'rgba(233, 241, 250, 0.08)';
    ctx.beginPath();
    ctx.arc(1035, 118, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(233, 241, 250, 0.88)';
    ctx.beginPath();
    ctx.arc(1035, 118, 22, 0, Math.PI * 2);
    ctx.fill();

    // Distant horizon ocean
    const seaY = 535;
    const seaGrad = ctx.createLinearGradient(0, seaY, 0, WORLD_HEIGHT);
    seaGrad.addColorStop(0, PALETTE.seaTop);
    seaGrad.addColorStop(1, PALETTE.seaBottom);
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaY, WORLD_WIDTH, WORLD_HEIGHT - seaY);

    ctx.strokeStyle = 'rgba(159, 178, 199, 0.16)';
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 3; row++) {
      const y = seaY + 14 + row * 22;
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 40) {
        const waveY = y + Math.sin(x * 0.018 + runtime.ambientTime * 1.4 + row) * 3;
        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }
  }

  function renderFresnelTower(ctx) {
    const lens = currentLevel.lens;
    const solvedRatio = puzzleProgress.totalSteps > 0
      ? puzzleProgress.currentStep / puzzleProgress.totalSteps
      : 0;

    // Background lighthouse silhouette
    ctx.fillStyle = 'rgba(10, 22, 40, 0.72)';
    ctx.beginPath();
    ctx.moveTo(lens.x - 74, 595);
    ctx.lineTo(lens.x - 42, lens.y + 28);
    ctx.lineTo(lens.x + 42, lens.y + 28);
    ctx.lineTo(lens.x + 74, 595);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(159, 178, 199, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lens.x - 50, lens.y + 20, 100, 10);

    // Sweeping lighthouse beam once solved
    if (puzzleProgress.isSolved) {
      const sweepAngle = Math.sin(runtime.ambientTime * 0.65) * 0.28;
      ctx.save();
      ctx.translate(lens.x, lens.y);
      ctx.rotate(sweepAngle);
      const beamGrad = ctx.createLinearGradient(0, 0, 520, 0);
      beamGrad.addColorStop(0, 'rgba(255, 232, 165, 0.34)');
      beamGrad.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(540, -110);
      ctx.lineTo(540, 110);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-540, -110);
      ctx.lineTo(-540, 110);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Fresnel lens core & rings
    const glowRadius = 38 + solvedRatio * 54;
    const lensGlow = ctx.createRadialGradient(lens.x, lens.y, 4, lens.x, lens.y, glowRadius);
    lensGlow.addColorStop(0, 'rgba(255, 232, 165, ' + (0.25 + solvedRatio * 0.7).toFixed(2) + ')');
    lensGlow.addColorStop(0.5, 'rgba(244, 195, 92, ' + (0.08 + solvedRatio * 0.28).toFixed(2) + ')');
    lensGlow.addColorStop(1, 'rgba(244, 195, 92, 0)');
    ctx.fillStyle = lensGlow;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Concentric Fresnel glass prism rings
    ctx.strokeStyle = solvedRatio > 0 ? PALETTE.goldWarm : 'rgba(159, 178, 199, 0.35)';
    ctx.lineWidth = 2;
    for (let r = 14; r <= 34; r += 10) {
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function renderResonanceBeams(ctx) {
    const lens = currentLevel.lens;

    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      if (!b.activated) continue;

      ctx.save();
      ctx.strokeStyle = 'rgba(244, 195, 92, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -runtime.ambientTime * 28;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - b.radius * 0.5);
      ctx.lineTo(lens.x, lens.y);
      ctx.stroke();
      ctx.restore();
    }

    if (gateStatus.isOpen) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 165, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lens.x, lens.y);
      ctx.lineTo(gateStatus.x + gateStatus.width * 0.5, gateStatus.y + 18);
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderPlatforms(ctx) {
    for (let i = 0; i < currentLevel.platforms.length; i++) {
      const plat = currentLevel.platforms[i];
      if (plat.kind === 'deck') {
        ctx.fillStyle = PALETTE.stoneBody;
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

        // Masonry block lines
        ctx.strokeStyle = 'rgba(79, 109, 140, 0.24)';
        ctx.lineWidth = 1;
        for (let bx = plat.x + 80; bx < plat.x + plat.width; bx += 80) {
          ctx.beginPath();
          ctx.moveTo(bx, plat.y + 4);
          ctx.lineTo(bx, plat.y + plat.height);
          ctx.stroke();
        }
      } else {
        drawRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 6);
        ctx.fillStyle = PALETTE.ledgeBody;
        ctx.fill();
        ctx.strokeStyle = 'rgba(159, 178, 199, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.fillStyle = PALETTE.stoneTrim;
      ctx.fillRect(plat.x, plat.y, plat.width, 3);
    }
  }

  function renderGate(ctx) {
    const g = gateStatus;

    // Arch frame
    ctx.fillStyle = '#0e1a29';
    ctx.strokeStyle = g.isOpen ? PALETTE.goldWarm : PALETTE.silverMuted;
    ctx.lineWidth = 2.5;
    ctx.fillRect(g.x, g.y, g.width, g.height);
    ctx.strokeRect(g.x, g.y, g.width, g.height);

    // Ornate keystone crest
    ctx.fillStyle = g.isOpen ? PALETTE.goldWarm : PALETTE.stoneTrim;
    ctx.fillRect(g.x - 6, g.y - 8, g.width + 12, 8);

    // Portal glow when open
    if (g.openProgress > 0.02) {
      const portalGrad = ctx.createRadialGradient(
        g.x + g.width * 0.5,
        g.y + g.height * 0.5,
        4,
        g.x + g.width * 0.5,
        g.y + g.height * 0.5,
        g.height * 0.7
      );
      portalGrad.addColorStop(0, 'rgba(255, 232, 165, ' + (0.75 * g.openProgress).toFixed(2) + ')');
      portalGrad.addColorStop(0.55, 'rgba(244, 195, 92, ' + (0.3 * g.openProgress).toFixed(2) + ')');
      portalGrad.addColorStop(1, 'rgba(244, 195, 92, 0)');
      ctx.fillStyle = portalGrad;
      ctx.fillRect(g.x + 3, g.y + 3, g.width - 6, g.height - 6);
    } else {
      // Sealed gate bars
      ctx.strokeStyle = 'rgba(137, 160, 184, 0.4)';
      ctx.lineWidth = 2;
      for (let bx = g.x + 17; bx < g.x + g.width - 8; bx += 17) {
        ctx.beginPath();
        ctx.moveTo(bx, g.y + 4);
        ctx.lineTo(bx, g.y + g.height - 4);
        ctx.stroke();
      }
    }
  }

  function renderBells(ctx) {
    const nextExpectedId = puzzleProgress.targetSequence[puzzleProgress.currentStep];

    for (let i = 0; i < bellStates.length; i++) {
      const b = bellStates[i];
      const isNearby = playerStatus.nearbyBellId === b.id;
      const isNext = b.id === nextExpectedId && !puzzleProgress.isSolved;

      // Halo glow for active or next-in-sequence bell
      if (b.activated || isNearby || isNext) {
        const haloRadius = b.radius + 18 + (b.pulse * 12);
        const halo = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, haloRadius);
        const alpha = b.activated ? 0.42 : (isNearby ? 0.34 : 0.16);
        halo.addColorStop(0, 'rgba(244, 195, 92, ' + alpha.toFixed(2) + ')');
        halo.addColorStop(1, 'rgba(244, 195, 92, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(b.x, b.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Support frame / yoke down to the ledge below
      ctx.strokeStyle = 'rgba(159, 178, 199, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - 18, b.y + 34);
      ctx.lineTo(b.x - 14, b.y - b.radius - 10);
      ctx.lineTo(b.x + 14, b.y - b.radius - 10);
      ctx.lineTo(b.x + 18, b.y + 34);
      ctx.stroke();

      // Bell silhouette swinging from top pivot
      ctx.save();
      ctx.translate(b.x, b.y - b.radius * 0.75);
      ctx.rotate(b.swingAngle);

      const bellFill = b.activated
        ? PALETTE.goldWarm
        : (puzzleProgress.errorFlashTimer > 0 ? PALETTE.dangerRed : '#506b88');
      const bellStroke = b.activated || isNearby ? PALETTE.goldBright : PALETTE.silverBright;

      ctx.fillStyle = bellFill;
      ctx.strokeStyle = bellStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.quadraticCurveTo(-15, 22, -21, 34);
      ctx.lineTo(21, 34);
      ctx.quadraticCurveTo(15, 22, 12, 4);
      ctx.quadraticCurveTo(0, -4, -12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clapper
      ctx.fillStyle = b.activated ? PALETTE.goldBright : PALETTE.silverBright;
      ctx.beginPath();
      ctx.arc(0, 36, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Roman numeral + note label above bell
      ctx.textAlign = 'center';
      ctx.font = '700 13px Georgia, serif';
      ctx.fillStyle = b.activated ? PALETTE.goldBright : PALETTE.silverBright;
      ctx.fillText(b.label + ' · ' + b.note, b.x, b.y - b.radius - 18);
    }
  }

  function renderPlayer(ctx) {
    const p = playerStatus;
    const bob = p.onGround ? Math.abs(Math.sin(p.walkCycle)) * 2.5 : 0;

    ctx.save();
    ctx.translate(p.x + p.width * 0.5, p.y + p.height * 0.5 - bob);

    // Ground shadow
    if (p.onGround) {
      ctx.fillStyle = 'rgba(2, 6, 14, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, p.height * 0.5 + bob, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cloak body
    ctx.fillStyle = PALETTE.playerCloak;
    ctx.strokeStyle = PALETTE.playerTrim;
    ctx.lineWidth = 1.8;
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
    const lanternY = 4;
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

    let label = null;
    let bx = playerStatus.x + playerStatus.width * 0.5;
    let by = playerStatus.y - 18;

    if (gateStatus.isOpen && playerStatus.atGate) {
      label = 'Press E / Enter Gate';
      bx = gateStatus.x + gateStatus.width * 0.5;
      by = gateStatus.y - 18;
    } else if (playerStatus.nearbyBellId) {
      const bell = bellStates.find(function (b) {
        return b.id === playerStatus.nearbyBellId;
      });
      if (bell) {
        label = 'Press E or Click · Strike ' + bell.label + ' (' + bell.note + ')';
        bx = bell.x;
        by = bell.y - bell.radius - 38;
      }
    }

    if (!label) return;

    ctx.font = '600 12px Segoe UI, sans-serif';
    const textW = ctx.measureText(label).width;
    const padX = 12;
    const boxW = textW + padX * 2;
    const boxH = 26;
    const rx = Math.max(12, Math.min(WORLD_WIDTH - boxW - 12, bx - boxW * 0.5));
    const ry = Math.max(12, by - boxH);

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

  function renderAtmosphericVignette(ctx) {
    const vignette = ctx.createRadialGradient(
      WORLD_WIDTH * 0.5,
      WORLD_HEIGHT * 0.45,
      WORLD_HEIGHT * 0.35,
      WORLD_WIDTH * 0.5,
      WORLD_HEIGHT * 0.5,
      WORLD_WIDTH * 0.72
    );
    vignette.addColorStop(0, 'rgba(5, 12, 24, 0)');
    vignette.addColorStop(1, 'rgba(4, 9, 19, 0.55)');
    ctx.fillStyle = vignette;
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

  function updateHud() {
    if (!uiElements.hud) return;

    uiElements.hudLevel.textContent = currentLevel.name;

    const statusLabels = {
      title: 'Standby',
      playing: 'Resonating',
      paused: 'Paused',
      complete: 'Cleared',
      timeout: 'Expired',
      victory: 'Illuminated'
    };
    uiElements.hudStatus.textContent = statusLabels[gameStatus.mode] || 'Active';

    const nextExpectedId = puzzleProgress.targetSequence[puzzleProgress.currentStep];
    const nextBell = bellStates.find(function (b) {
      return b.id === nextExpectedId;
    });
    uiElements.hudPuzzle.textContent = puzzleProgress.isSolved
      ? puzzleProgress.currentStep + ' / ' + puzzleProgress.totalSteps + ' · Aligned'
      : puzzleProgress.currentStep + ' / ' + puzzleProgress.totalSteps + (nextBell ? ' · Next ' + nextBell.label : '');

    uiElements.hudGate.textContent = gateStatus.isOpen ? 'Unsealed' : 'Sealed';
    uiElements.hudGate.classList.toggle('is-gold', gateStatus.isOpen);

    if (timer.limit > 0) {
      uiElements.hudTimer.textContent = formatTime(timer.remaining);
    } else {
      uiElements.hudTimer.textContent = timer.elapsed > 0 ? formatTime(timer.elapsed) + ' · Untimed' : 'Untimed';
    }

    uiElements.hudScore.textContent = String(score.total);
  }

  function syncOverlays() {
    if (!uiElements.titleScreen) return;

    uiElements.titleScreen.classList.toggle('is-hidden', gameStatus.mode !== 'title');
    uiElements.pauseScreen.classList.toggle('is-hidden', gameStatus.mode !== 'paused');

    const showComplete = gameStatus.mode === 'complete' || gameStatus.mode === 'victory' || gameStatus.mode === 'timeout';
    uiElements.completeScreen.classList.toggle('is-hidden', !showComplete);

    if (gameStatus.mode === 'complete') {
      uiElements.completeEyebrow.textContent = 'Harmonic Alignment Complete';
      uiElements.completeHeading.textContent = 'Chamber Unsealed';
      uiElements.completeSummary.textContent =
        'You aligned ' + currentLevel.name + ' with a resonance score of ' + score.total + '.';
      uiElements.nextLevelBtn.classList.remove('is-hidden');
      uiElements.nextLevelBtn.style.display = '';
      uiElements.nextLevelBtn.textContent = 'Ascend to Next Chamber';
    } else if (gameStatus.mode === 'victory') {
      uiElements.completeEyebrow.textContent = 'Grand Carillon Restored';
      uiElements.completeHeading.textContent = 'The Beacon Burns Bright';
      uiElements.completeSummary.textContent =
        'All three Fresnel chambers resonate in harmony. Final resonance score: ' + score.total + '.';
      uiElements.nextLevelBtn.style.display = '';
      uiElements.nextLevelBtn.textContent = 'Play Again';
    } else if (gameStatus.mode === 'timeout') {
      uiElements.completeEyebrow.textContent = 'Tide Clock Expired';
      uiElements.completeHeading.textContent = 'The Chimes Faded';
      uiElements.completeSummary.textContent =
        'The timer ran out before entering the Lantern Gate. Strike the bells quickly in order!';
      uiElements.nextLevelBtn.style.display = 'none';
    }
  }

  function bindInputs() {
    window.addEventListener('keydown', function (e) {
      const code = e.code;

      if (code === 'ArrowLeft' || code === 'KeyA') {
        inputState.left = true;
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        inputState.right = true;
      } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
        if (!inputState.up) {
          inputState.jumpPressed = true;
        }
        inputState.up = true;
        if (gameStatus.mode === 'playing') {
          e.preventDefault();
        }
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        inputState.down = true;
      } else if (code === 'KeyE' || code === 'Enter' || code === 'KeyF') {
        if (gameStatus.mode === 'playing') {
          inputState.interactPressed = true;
          e.preventDefault();
        }
      } else if (code === 'KeyP' || code === 'Escape') {
        if (gameStatus.mode === 'playing' || gameStatus.mode === 'paused') {
          togglePause();
        }
      } else if (code === 'KeyR') {
        if (gameStatus.mode === 'playing' || gameStatus.mode === 'paused') {
          resetCurrentChamber();
        }
      } else if (code === 'KeyM') {
        toggleMute();
      }
    });

    window.addEventListener('keyup', function (e) {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') inputState.left = false;
      else if (code === 'ArrowRight' || code === 'KeyD') inputState.right = false;
      else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') inputState.up = false;
      else if (code === 'ArrowDown' || code === 'KeyS') inputState.down = false;
    });

    window.addEventListener('blur', function () {
      inputState.left = false;
      inputState.right = false;
      inputState.up = false;
      inputState.down = false;
    });

    runtime.canvas.addEventListener('pointerdown', function (e) {
      const pos = screenToWorld(e.clientX, e.clientY);
      inputState.pointer.x = pos.x;
      inputState.pointer.y = pos.y;
      inputState.pointer.isDown = true;
      inputState.pointer.clicked = true;
    });

    window.addEventListener('pointerup', function () {
      inputState.pointer.isDown = false;
    });

    window.addEventListener('resize', resizeCanvas);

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
        inputState.interactPressed = true;
      });
    }
  }

  function bindHoldButton(id, handler) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      handler(true);
    });
    el.addEventListener('pointerup', function () { handler(false); });
    el.addEventListener('pointercancel', function () { handler(false); });
    el.addEventListener('pointerleave', function () { handler(false); });
  }

  function toggleMute() {
    audioEngine.muted = !audioEngine.muted;
    if (uiElements.muteBtn) {
      uiElements.muteBtn.textContent = audioEngine.muted ? 'Sound: Off' : 'Sound: On';
      uiElements.muteBtn.setAttribute('aria-pressed', String(audioEngine.muted));
    }
  }

  function bindUiElements() {
    uiElements.hud = document.getElementById('hud');
    uiElements.hudLevel = document.getElementById('hud-level');
    uiElements.hudStatus = document.getElementById('hud-status');
    uiElements.hudPuzzle = document.getElementById('hud-puzzle');
    uiElements.hudGate = document.getElementById('hud-gate');
    uiElements.hudTimer = document.getElementById('hud-timer');
    uiElements.hudScore = document.getElementById('hud-score');

    uiElements.titleScreen = document.getElementById('title-screen');
    uiElements.pauseScreen = document.getElementById('pause-screen');
    uiElements.completeScreen = document.getElementById('complete-screen');
    uiElements.completeEyebrow = document.getElementById('complete-eyebrow');
    uiElements.completeHeading = document.getElementById('complete-heading');
    uiElements.completeSummary = document.getElementById('complete-summary');

    uiElements.startBtn = document.getElementById('start-btn');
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

    uiElements.startBtn.addEventListener('click', startGame);
    uiElements.muteBtn.addEventListener('click', toggleMute);
    uiElements.pauseBtn.addEventListener('click', togglePause);
    uiElements.resetBtn.addEventListener('click', resetCurrentChamber);
    uiElements.titleBtn.addEventListener('click', returnToTitle);
    uiElements.resumeBtn.addEventListener('click', togglePause);
    uiElements.pauseResetBtn.addEventListener('click', resetCurrentChamber);
    uiElements.pauseTitleBtn.addEventListener('click', returnToTitle);
    uiElements.nextLevelBtn.addEventListener('click', advanceToNextLevel);
    uiElements.completeReplayBtn.addEventListener('click', resetCurrentChamber);
    uiElements.completeTitleBtn.addEventListener('click', returnToTitle);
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
    runtime.stars = createStars(58);

    bindUiElements();
    bindInputs();
    resizeCanvas();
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
    getState: function () {
      return {
        currentLevel: currentLevel,
        gameStatus: gameStatus,
        playerStatus: playerStatus,
        bellStates: bellStates,
        puzzleProgress: puzzleProgress,
        gateStatus: gateStatus,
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
