(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const levelTitle = document.getElementById("level-title");
  const ticketCount = document.getElementById("ticket-count");
  const message = document.getElementById("game-message");
  const levelButtons = [...document.querySelectorAll(".level-button")];
  const pauseButton = document.getElementById("pause-game");
  const restartButton = document.getElementById("restart");
  const gameStateOverlay = document.getElementById("game-state-overlay");
  const stateKicker = document.getElementById("state-kicker");
  const stateTitle = document.getElementById("state-title");
  const stateMessage = document.getElementById("state-message");
  const stateSummary = document.getElementById("state-summary");
  const statePrimary = document.getElementById("state-primary");
  const stateSecondary = document.getElementById("state-secondary");
  const stateTertiary = document.getElementById("state-tertiary");
  const touchButtons = [...document.querySelectorAll("[data-control]")];
  const throttleControl = document.getElementById("train-throttle");
  const brakeControl = document.getElementById("train-brake");
  const driveSpeed = document.getElementById("drive-speed");
  const driveStatus = document.getElementById("drive-status");
  const driveDistance = document.getElementById("drive-distance");
  const safetyIncidents = document.getElementById("safety-incidents");
  const safetyPenalty = document.getElementById("safety-penalty");
  const hudScore = document.getElementById("hud-score");
  const hudTimer = document.getElementById("hud-timer");
  const hudTrainStatus = document.getElementById("hud-train-status");
  const hudSchedules = document.getElementById("hud-schedules");
  const hudPenalties = document.getElementById("hud-penalties");
  const hudPenaltyPoints = document.getElementById("hud-penalty-points");
  const hudSwitches = document.getElementById("hud-switches");
  const levelObjective = document.getElementById("level-objective");
  const objectiveProgress = document.getElementById("objective-progress");
  const levelBestScore = document.getElementById("level-best-score");
  const tutorialPanel = document.getElementById("level-tutorial");
  const tutorialStepLabel = document.getElementById("tutorial-step");
  const tutorialTitle = document.getElementById("tutorial-title");
  const tutorialInstruction = document.getElementById("tutorial-instruction");
  const serviceBoard = document.getElementById("service-board");
  const scheduleClock = document.getElementById("schedule-clock");
  const mainMenu = document.getElementById("main-menu");
  const menuDialog = document.getElementById("menu-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogBody = document.getElementById("dialog-body");

  const WIDTH = 960;
  const HEIGHT = 540;
  const FLOOR = 454;
  const PLAYER_W = 28;
  const PLAYER_H = 42;
  const GRAVITY = 0.62;
  const JUMP_SPEED = -12.4;
  const TRAIN_WIDTH = 340;
  const TRAIN_APPROACH_DISTANCE = 470;
  const TRAIN_ACCELERATION = 185;
  const TRAIN_SERVICE_BRAKE = 460;
  const TRAIN_ROLLING_RESISTANCE = 48;
  const TRAIN_COLLISION_CLEARANCE = 28;
  const SAFETY_PENALTY_MINUTES = 1;
  const MAX_ATTEMPT_PENALTIES = 5;
  const CLOCK_START_MINUTES = 8 * 60 + 40;
  const GAME_MINUTE_MS = 5000;
  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
  const levels = [
    {
      name: "The City Platform",
      sky: "#b9e8e1",
      accent: "#48b49a",
      width: 1420,
      objective: { description: "Collect every ticket, safely stop the arrival, and let the city departure clear.", requireDepartures: true, completionReward: 300, perfectBonus: 100 },
      train: { id: "PE-104", destination: "Pinewood Central", priority: 1, direction: -1, speed: 360, maxKmh: 118, body: "#d96f58", roof: "#f0c385", stripe: "#f2c875", window: "#b9e2dd", trim: "#314e60", style: "city" },
      railway: {
        blockLength: 420,
        tracks: [{ id: "T1", name: "LOCAL", y: 484 }, { id: "T2", name: "PLATFORM", y: 508 }],
        platforms: [{ id: "P1", track: "T1", x: 180, stopX: 1100, label: "LOCAL" }, { id: "P2", track: "T2", x: 570, stopX: 720, label: "CITY PLATFORM" }],
        defaultPlatform: "P1",
        junctions: [{ id: "J1", from: "T1", to: "T2", x: 880 }],
        traffic: { id: "CITY-62", destination: "River Junction", route: ["T2"], x: 100, width: 210, direction: -1, speed: 420, departAfter: 16000, body: "#5e9d8d" }
      },
      platforms: [{ x: 230, y: 380, w: 145 }, { x: 465, y: 330, w: 155 }, { x: 720, y: 385, w: 145 }],
      tickets: [[175, 415], [287, 342], [535, 292], [790, 347]]
    },
    {
      name: "Harbor-side Halt",
      sky: "#b8dff0",
      accent: "#5c9fc0",
      width: 1540,
      objective: { description: "Collect every ticket, receive the priority train by its platform deadline, and clear both harbor departures on time.", requireDepartures: true, completionReward: 600, perfectBonus: 200 },
      train: { id: "BAY-208", destination: "Cedar Bay", priority: 2, direction: 1, speed: 300, maxKmh: 96, body: "#328ba6", roof: "#d3e6d9", stripe: "#f1c276", window: "#b8e4e6", trim: "#254f64", style: "harbor" },
      railway: {
        blockLength: 420,
        tracks: [{ id: "T1", name: "NORTH", y: 466 }, { id: "T2", name: "MAIN", y: 488 }, { id: "T3", name: "BAY", y: 510 }, { id: "T4", name: "DOCK", y: 532 }],
        platforms: [
          { id: "P1", track: "T1", x: 120, stopX: 690, label: "NORTH LOCAL", arrivalDeadlineMs: 9000 },
          { id: "P2", track: "T2", x: 460, stopX: 980, label: "HARBOR MAIN", arrivalDeadlineMs: 12000 },
          { id: "P3", track: "T3", x: 830, stopX: 1240, label: "BAY EXPRESS", arrivalDeadlineMs: 17000 },
          { id: "P4", track: "T4", x: 1150, stopX: 1510, label: "DOCK FREIGHT", arrivalDeadlineMs: 22000 }
        ],
        defaultPlatform: "P2",
        junctions: [
          { id: "J1", from: "T1", to: "T2", x: 760 },
          { id: "J2", from: "T2", to: "T3", x: 1060 },
          { id: "J3", from: "T3", to: "T4", x: 1300 }
        ],
        switchLimit: 4,
        traffic: [
          { id: "BAY-17", destination: "Old Lighthouse", priority: 2, route: ["T2", "T3"], x: 1000, width: 210, direction: 1, speed: 470, departAfter: 3500, deadlineMs: 12000, body: "#d58b62" },
          { id: "BAY-29", destination: "Saltworks Pier", priority: 1, route: ["T4"], x: 900, width: 190, direction: 1, speed: 520, departAfter: 9000, deadlineMs: 18000, body: "#718b70" }
        ]
      },
      platforms: [{ x: 175, y: 365, w: 130 }, { x: 390, y: 315, w: 125 }, { x: 610, y: 365, w: 155 }, { x: 865, y: 305, w: 145 }, { x: 1090, y: 360, w: 130 }],
      tickets: [[120, 415], [230, 327], [435, 277], [680, 327], [925, 267], [1150, 322], [1250, 415]]
    },
    {
      name: "Moonlight Terminal",
      sky: "#303e68",
      accent: "#d48fda",
      width: 1900,
      objective: { description: "Collect every ticket and dispatch both express services; meet the arrival deadline for a perfect-clear bonus.", requireDepartures: true, completionReward: 1000, perfectBonus: 400 },
      train: { id: "NLX-303", destination: "Silver Falls", priority: 3, direction: -1, speed: 500, maxKmh: 160, body: "#7564a7", roof: "#d3b8df", stripe: "#f0cf87", window: "#d7e4f0", trim: "#3d4165", style: "moonlight" },
      railway: {
        blockLength: 420,
        tracks: [{ id: "T1", name: "NORTH", y: 466 }, { id: "T2", name: "EXPRESS", y: 488 }, { id: "T3", name: "VALLEY", y: 510 }, { id: "T4", name: "RIDGE", y: 532 }],
        platforms: [
          { id: "P1", track: "T1", x: 1180, stopX: 1500, label: "NORTH LOCAL", arrivalDeadlineMs: 7000 },
          { id: "P2", track: "T2", x: 980, stopX: 1300, label: "MOON EXPRESS", arrivalDeadlineMs: 10500 },
          { id: "P3", track: "T3", x: 680, stopX: 1000, label: "VALLEY RAPID", arrivalDeadlineMs: 15000 },
          { id: "P4", track: "T4", x: 330, stopX: 650, label: "RIDGE LIMITED", arrivalDeadlineMs: 20000 }
        ],
        defaultPlatform: "P2",
        junctions: [
          { id: "J1", from: "T1", to: "T2", x: 1600 },
          { id: "J2", from: "T2", to: "T3", x: 1250 },
          { id: "J3", from: "T3", to: "T4", x: 920 }
        ],
        switchLimit: 3,
        traffic: [
          { id: "EXP-67", destination: "Moon Valley", priority: 3, route: ["T3"], x: 850, width: 190, direction: -1, speed: 650, departAfter: 4000, deadlineMs: 8000, body: "#7891b4" },
          { id: "EXP-84", destination: "Silver Terminal", priority: 2, route: ["T4"], x: 520, width: 190, direction: -1, speed: 600, departAfter: 8500, deadlineMs: 15000, body: "#d483a7" }
        ]
      },
      platforms: [{ x: 200, y: 370, w: 135 }, { x: 420, y: 310, w: 130 }, { x: 645, y: 355, w: 140 }, { x: 875, y: 295, w: 130 }, { x: 1095, y: 350, w: 145 }, { x: 1300, y: 315, w: 110 }],
      tickets: [[135, 415], [260, 332], [465, 272], [700, 317], [925, 257], [1150, 312], [1350, 277], [1390, 415]]
    }
  ];

  const PROGRESS_STORAGE_KEY = "platform-express-progress-v1";
  function createProgressionDefaults() {
    return {
      unlockedLevel: 0,
      completedLevels: levels.map(() => false),
      bestScores: levels.map(() => null),
      rewardClaimed: levels.map(() => false)
    };
  }

  function loadProgression() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY) || "null");
      if (!saved || saved.version !== 1) return createProgressionDefaults();
      const defaults = createProgressionDefaults();
      return {
        unlockedLevel: Number.isInteger(saved.unlockedLevel)
          ? Math.max(0, Math.min(levels.length - 1, saved.unlockedLevel))
          : defaults.unlockedLevel,
        completedLevels: defaults.completedLevels.map((_, index) => saved.completedLevels?.[index] === true),
        bestScores: defaults.bestScores.map((_, index) =>
          Number.isFinite(saved.bestScores?.[index]) ? saved.bestScores[index] : null),
        rewardClaimed: defaults.rewardClaimed.map((_, index) => saved.rewardClaimed?.[index] === true)
      };
    } catch (error) {
      console.warn("Unable to load saved Platform Express progress.", error);
      return createProgressionDefaults();
    }
  }

  const progression = loadProgression();
  const levelProgress = levels.map(() => ({
    assignmentRewarded: false,
    arrivalCompleted: false,
    departureCompletedIds: new Set(),
  }));
  let levelAttempt;

  function saveProgression() {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
        version: 1,
        unlockedLevel: progression.unlockedLevel,
        completedLevels: progression.completedLevels,
        bestScores: progression.bestScores,
        rewardClaimed: progression.rewardClaimed
      }));
      return true;
    } catch (error) {
      console.warn("Unable to save Platform Express progress.", error);
      return false;
    }
  }
  const totalScheduleCount = levels.reduce((total, item) =>
    total + 1 + (Array.isArray(item.railway.traffic) ? item.railway.traffic.length : 1), 0);
  const ASSIGNMENT_REWARD = 100;
  const ARRIVAL_REWARD = 250;
  const DEPARTURE_REWARD = 150;
  const MISTAKE_PENALTY_POINTS = 50;
  const levelOneTutorial = [
    { title: "Assign the arriving train", instruction: "Choose P2 · City Platform in the service board and press Assign. P1 stays as a simple local track; P2 teaches the J1 connection." },
    { title: "Learn the signal", instruction: "Click J1 once to turn it red and hold the route. Click it again to return it to green when the path is clear." },
    { title: "Bring the train in", instruction: "Hold I or the throttle to move. Ease off and brake with K or the brake slider; automatic braking helps it stop at P2." },
    { title: "Watch the departure", instruction: "CITY-62 is the only departing train. Follow its status on the board; it clears the simple platform track automatically." }
  ];

  const AUDIO_SETTINGS_KEY = "platform-express-audio-v1";
  const AUDIO_GROUPS = ["music", "train", "announcements", "interface"];
  function loadAudioVolumes() {
    const defaults = { music: 24, train: 55, announcements: 70, interface: 40 };
    try {
      const saved = JSON.parse(window.localStorage.getItem(AUDIO_SETTINGS_KEY) || "null");
      for (const group of AUDIO_GROUPS) {
        if (Number.isFinite(saved?.[group])) defaults[group] = Math.max(0, Math.min(100, saved[group]));
      }
    } catch (error) {
      console.warn("Unable to load Platform Express audio settings.", error);
    }
    return defaults;
  }
  const audioVolumes = loadAudioVolumes();
  let audioContext = null;
  let musicGain = null;
  let trainGain = null;
  let interfaceGain = null;
  let engineGain = null;
  let engineOscillator = null;
  let engineHarmonic = null;
  let musicTimer = null;
  let musicStep = 0;
  let musicPlaying = false;
  let audioWarningShown = false;
  const keys = { left: false, right: false, jump: false, accelerate: false, trainBrake: false, horn: false };
  function ensureAudioContext() {
    if (!audioContext) {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        if (!audioWarningShown) console.warn("Web Audio is unavailable; game sound effects are disabled.");
        audioWarningShown = true;
        return null;
      }
      try {
        audioContext = new AudioContextConstructor();
        musicGain = audioContext.createGain();
        trainGain = audioContext.createGain();
        interfaceGain = audioContext.createGain();
        engineGain = audioContext.createGain();
        engineOscillator = audioContext.createOscillator();
        engineHarmonic = audioContext.createOscillator();
        const engineFilter = audioContext.createBiquadFilter();
        engineOscillator.type = "sawtooth";
        engineOscillator.frequency.value = 42;
        engineHarmonic.type = "triangle";
        engineHarmonic.frequency.value = 84;
        engineFilter.type = "lowpass";
        engineFilter.frequency.value = 190;
        engineGain.gain.value = 0;
        engineOscillator.connect(engineFilter);
        engineHarmonic.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(trainGain);
        musicGain.connect(audioContext.destination);
        trainGain.connect(audioContext.destination);
        interfaceGain.connect(audioContext.destination);
        engineOscillator.start();
        engineHarmonic.start();
        applyAudioVolumes();
      } catch (error) {
        console.warn("Unable to initialize Platform Express audio.", error);
        audioContext = null;
        return null;
      }
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(error => console.warn("Unable to resume Platform Express audio.", error));
    }
    return audioContext;
  }

  function applyAudioVolumes() {
    if (!audioContext) return;
    const now = audioContext.currentTime;
    musicGain.gain.setTargetAtTime(audioVolumes.music / 100, now, .04);
    trainGain.gain.setTargetAtTime(audioVolumes.train / 100, now, .04);
    interfaceGain.gain.setTargetAtTime(audioVolumes.interface / 100, now, .04);
  }

  function saveAudioVolumes() {
    try {
      window.localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(audioVolumes));
    } catch (error) {
      console.warn("Unable to save Platform Express audio settings.", error);
    }
  }

  function setAudioVolume(group, value) {
    if (!AUDIO_GROUPS.includes(group)) return;
    audioVolumes[group] = Math.max(0, Math.min(100, Number(value)));
    applyAudioVolumes();
    saveAudioVolumes();
  }

  function playTone(frequency, duration, destination, volume, waveform = "sine", startTime) {
    const context = ensureAudioContext();
    if (!context || volume <= 0) return;
    const start = startTime ?? context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + .035);
    envelope.gain.setTargetAtTime(.0001, start + Math.max(.04, duration - .1), .035);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function playTrainHorn() {
    if (!audioVolumes.train) return;
    const context = ensureAudioContext();
    if (!context) return;
    const start = context.currentTime;
    playTone(110, 1.05, trainGain, .17, "sawtooth", start);
    playTone(146.8, 1.05, trainGain, .13, "triangle", start);
    playTone(220, .88, trainGain, .035, "sine", start + .03);
  }

  function playSignalSound(aspect) {
    if (!audioVolumes.interface) return;
    const context = ensureAudioContext();
    if (!context) return;
    const start = context.currentTime;
    const notes = aspect === "green" ? [660, 880] : [440, 330];
    playTone(notes[0], .12, interfaceGain, .08, "sine", start);
    playTone(notes[1], .14, interfaceGain, .07, "sine", start + .11);
  }

  function playButtonSound() {
    if (!audioVolumes.interface) return;
    if (!ensureAudioContext()) return;
    playTone(620, .055, interfaceGain, .055, "sine");
  }

  const musicNotes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23,
    261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];
  function scheduleMusicNote() {
    if (!musicPlaying || !audioContext) return;
    const now = audioContext.currentTime;
    const note = musicNotes[musicStep % musicNotes.length];
    playTone(note, .48, musicGain, .11, "sine", now);
    if (musicStep % 4 === 0) playTone(note / 2, 1.65, musicGain, .075, "triangle", now);
    musicStep++;
    musicTimer = window.setTimeout(scheduleMusicNote, 500);
  }

  function startBackgroundMusic() {
    if (musicPlaying || !audioVolumes.music) return;
    if (!ensureAudioContext()) return;
    musicPlaying = true;
    scheduleMusicNote();
  }

  function stopBackgroundMusic() {
    musicPlaying = false;
    if (musicTimer !== null) window.clearTimeout(musicTimer);
    musicTimer = null;
  }

  function updateEngineSound() {
    if (trainVelocity > 1 && audioVolumes.train && !audioContext) ensureAudioContext();
    if (!audioContext) return;
    const speedRatio = trainVelocity / Math.max(1, level.train.speed);
    engineGain.gain.setTargetAtTime(Math.min(.13, speedRatio * .13), audioContext.currentTime, .14);
    engineOscillator.frequency.setTargetAtTime(42 + speedRatio * 36, audioContext.currentTime, .16);
    engineHarmonic.frequency.setTargetAtTime(84 + speedRatio * 72, audioContext.currentTime, .16);
  }

  function announceStation(text) {
    if (!audioVolumes.announcements || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const announcement = new window.SpeechSynthesisUtterance(text);
    announcement.volume = audioVolumes.announcements / 100;
    announcement.rate = .92;
    announcement.pitch = .95;
    window.speechSynthesis.speak(announcement);
  }

  function announceStationWelcome() {
    announceStation(`Welcome to ${level.name}. ${level.train.id} service to ${level.train.destination} is arriving.`);
  }
  let levelIndex = 0;
  let level;
  let player;
  let playerSurfaces = [];
  let tickets;
  let trainRoute = [];
  let currentPlatformId = "";
  let trainStopX = 0;
  let trainStartPosition = 0;
  let trainPosition = 0;
  let trainVelocity = 0;
  let trainArrived = false;
  let playerAtTrain = false;
  let trainWaitingReason = "";
  let trainBrakeVisual = 0;
  let trainStoppedAt = 0;
  let safetyIncidentCount = 0;
  let safetyPenaltyMinutes = 0;
  let activeSafetyHold = "";
  let safetyHoldPosition = 0;
  let score = 0;
  let completedSchedules = 0;
  let penaltyCount = 0;
  let penaltyPointTotal = 0;
  let switchOperationsUsed = 0;
  let gameElapsedMs = 0;
  let lastHudSecond = -1;
  let tutorialDismissed = false;
  let tutorialStep = 0;
  let tutorialSignalWasRed = false;
  let cameraX = 0;
  let state = "playing";
  let jumpQueued = false;
  let resumeAfterGuide = false;
  let signalOverrides = {};
  let signalHitAreas = [];
  let selectedSignalIndex = 0;
  let smokeParticles = [];
  let smokeEmissionMs = 0;
  let lastPenaltyReason = "";
  let lastTime = 0;
  let framePending = false;
  let elapsed = 0;
  let lastScheduleMinute = -1;
  let lastScheduleRefreshMs = -Infinity;
  const canvasGradientCache = new Map();

  function getCanvasGradient(key, createGradient) {
    if (!canvasGradientCache.has(key)) canvasGradientCache.set(key, createGradient());
    return canvasGradientCache.get(key);
  }

  function setStateAction(button, label, action, hidden = false) {
    button.textContent = label;
    button.onclick = action;
    button.hidden = hidden;
  }

  function updateStateControls() {
    const locked = state !== "playing";
    pauseButton.disabled = state === "won" || state === "gameover";
    pauseButton.textContent = state === "paused" ? "▶ Resume" : "Ⅱ Pause";
    pauseButton.setAttribute("aria-label", state === "paused" ? "Resume game" : "Pause game");
    throttleControl.disabled = locked;
    brakeControl.disabled = locked;
    document.getElementById("horn-button").disabled = locked;
    const platformSelect = document.getElementById("platform-select");
    const assignButton = document.getElementById("assign-platform");
    if (platformSelect) platformSelect.disabled = locked;
    if (assignButton) assignButton.disabled = locked;
    touchButtons.forEach(button => { button.disabled = locked; });
  }

  function renderGameStateOverlay() {
    const active = state !== "playing";
    gameStateOverlay.hidden = !active;
    updateStateControls();
    if (!active) return;

    const attemptPenalties = levelAttempt
      ? penaltyCount - levelAttempt.penaltyCountAtStart
      : penaltyCount;
    stateSummary.textContent = `Score ${score} · Penalties this attempt ${attemptPenalties}/${MAX_ATTEMPT_PENALTIES}`;
    if (state === "paused") {
      stateKicker.textContent = "GAME PAUSED";
      stateTitle.textContent = "Take a breather";
      stateMessage.textContent = "The station clock, trains, and level progress are paused.";
      setStateAction(statePrimary, "Resume", resumeGame);
      setStateAction(stateSecondary, "Restart Level", () => startLevel(levelIndex));
      setStateAction(stateTertiary, "Main Menu", returnToMainMenu);
    } else if (state === "won") {
      const campaignVictory = levelIndex === levels.length - 1;
      stateKicker.textContent = campaignVictory ? "CAMPAIGN COMPLETE" : "STATION OBJECTIVE CLEARED";
      stateTitle.textContent = campaignVictory ? "Victory!" : "Level Complete!";
      stateMessage.textContent = campaignVictory
        ? "All three stations are complete. What a journey!"
        : `${levels[levelIndex + 1].name} is unlocked and ready for your next trip.`;
      setStateAction(statePrimary, campaignVictory ? "Play Campaign Again" : "Continue to Next Level", () =>
        startLevel(campaignVictory ? 0 : levelIndex + 1));
      setStateAction(stateSecondary, "Replay Level", () => startLevel(levelIndex));
      setStateAction(stateTertiary, "Main Menu", returnToMainMenu);
    } else {
      stateKicker.textContent = "RUN ENDED";
      stateTitle.textContent = "Game Over";
      stateMessage.textContent = `You reached the ${MAX_ATTEMPT_PENALTIES}-penalty limit. Last incident: ${lastPenaltyReason || "safety limit reached"}.`;
      setStateAction(statePrimary, "Retry Level", () => startLevel(levelIndex));
      setStateAction(stateSecondary, "Main Menu", returnToMainMenu);
      setStateAction(stateTertiary, "", () => {}, true);
    }
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    keys.left = keys.right = keys.jump = keys.accelerate = keys.trainBrake = keys.horn = false;
    jumpQueued = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    updateDriveDisplay();
    stopBackgroundMusic();
    if (audioContext) engineGain.gain.setTargetAtTime(0, audioContext.currentTime, .08);
    renderGameStateOverlay();
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    lastTime = 0;
    renderGameStateOverlay();
    startBackgroundMusic();
    scheduleFrame();
  }

  function togglePause() {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }

  function endGame() {
    if (state !== "playing") return;
    state = "gameover";
    keys.left = keys.right = keys.jump = keys.accelerate = keys.trainBrake = keys.horn = false;
    jumpQueued = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    trainVelocity = 0;
    trainBrakeVisual = 0;
    updateDriveDisplay();
    if (audioContext) engineGain.gain.setTargetAtTime(0, audioContext.currentTime, .08);
    stopBackgroundMusic();
    message.textContent = "Game over — restart this station to try again.";
    announceStation(`Game over at ${level.name}. Restart the station to try again.`);
    renderGameStateOverlay();
  }

  function returnToMainMenu() {
    keys.left = keys.right = keys.jump = keys.accelerate = keys.trainBrake = keys.horn = false;
    jumpQueued = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    stopBackgroundMusic();
    if (audioContext) engineGain.gain.setTargetAtTime(0, audioContext.currentTime, .08);
    document.body.classList.add("menu-open");
    mainMenu.classList.remove("is-hidden");
    requestAnimationFrame(() => mainMenu.classList.remove("is-leaving"));
  }

  function openInstructionGuide(pauseWhileOpen) {
    const steps = [
      {
        title: "Move around the station",
        detail: "Walk along the platform and jump between levels to collect every golden ticket before boarding.",
        keyboard: "← / → or A / D to walk · Space, ↑, or W to jump",
        pointer: "Use the on-screen arrow and jump buttons on small touch screens."
      },
      {
        title: "Read the service board",
        detail: "Check each train ID, destination, priority, and arrival/departure time. Assign the arriving train to a free platform that connects to its route.",
        keyboard: "Tab to the platform menu · ↑ / ↓ to choose · Tab to Assign · Enter to confirm",
        pointer: "Choose an available platform from the menu, then click Assign. Busy platforms are disabled."
      },
      {
        title: "Set signals and switches",
        detail: "Green clears a safe route; red holds trains. A signal will not clear an occupied route. Levels 2 and 3 limit successful switch operations.",
        keyboard: "Focus the game canvas with Tab · [ / ] to select a junction · Enter to toggle its signal",
        pointer: "Click a signal lamp on the station canvas. The outlined signal is selected for keyboard control."
      },
      {
        title: "Drive with care",
        detail: "Once the arrival is assigned, accelerate smoothly and brake early. The train follows its assigned route and assists with stopping at the platform.",
        keyboard: "Hold I to accelerate · Hold K to brake",
        pointer: "Drag the Throttle and Brake sliders in the driver's cab. You can also focus a slider and adjust it with arrow keys."
      },
      {
        title: "Complete each station",
        detail: "Collect every ticket, safely receive the arrival, and let scheduled departures clear before deadlines. Completing a station unlocks the next level.",
        keyboard: "P or Escape to pause/resume · H to sound the horn",
        pointer: "Use Pause, Restart, and the level buttons in the toolbar. Open this Guide at any time for a paused walkthrough."
      }
    ];
    resumeAfterGuide = Boolean(pauseWhileOpen && state === "playing");
    if (resumeAfterGuide) pauseGame();
    dialogTitle.textContent = "Interactive controls guide";
    dialogBody.innerHTML = `<section class="interactive-guide" aria-label="Interactive gameplay instructions">
      <div class="guide-progress">
        <span id="guide-counter" aria-live="polite"></span>
        <div class="guide-progress-track" role="progressbar" aria-label="Guide progress" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="1"><span id="guide-progress-fill"></span></div>
      </div>
      <article class="guide-step" aria-live="polite">
        <span class="guide-step-number" id="guide-step-number"></span>
        <div><h3 id="guide-step-title"></h3><p id="guide-step-detail"></p></div>
      </article>
      <div class="guide-inputs">
        <p><strong>Keyboard</strong><span id="guide-keyboard"></span></p>
        <p><strong>Mouse / touch</strong><span id="guide-pointer"></span></p>
      </div>
      <div class="guide-navigation">
        <button id="guide-previous" type="button">← Previous</button>
        <button id="guide-next" type="button">Next →</button>
      </div>
      <p class="guide-footnote">Five short steps · use Previous / Next to explore, then close the guide to continue.</p>
    </section>`;
    menuDialog.showModal();

    let activeStep = 0;
    const counter = document.getElementById("guide-counter");
    const progressTrack = dialogBody.querySelector(".guide-progress-track");
    const progressFill = document.getElementById("guide-progress-fill");
    const previousButton = document.getElementById("guide-previous");
    const nextButton = document.getElementById("guide-next");
    const renderStep = () => {
      const step = steps[activeStep];
      counter.textContent = `STEP ${activeStep + 1} / ${steps.length}`;
      progressTrack.setAttribute("aria-valuenow", String(activeStep + 1));
      progressFill.style.width = `${(activeStep + 1) / steps.length * 100}%`;
      document.getElementById("guide-step-number").textContent = String(activeStep + 1).padStart(2, "0");
      document.getElementById("guide-step-title").textContent = step.title;
      document.getElementById("guide-step-detail").textContent = step.detail;
      document.getElementById("guide-keyboard").textContent = step.keyboard;
      document.getElementById("guide-pointer").textContent = step.pointer;
      previousButton.disabled = activeStep === 0;
      nextButton.textContent = activeStep === steps.length - 1 ? "Done ✓" : "Next →";
    };
    previousButton.addEventListener("click", () => {
      if (activeStep > 0) activeStep--;
      renderStep();
    });
    nextButton.addEventListener("click", () => {
      if (activeStep < steps.length - 1) {
        activeStep++;
        renderStep();
      } else {
        menuDialog.close();
      }
    });
    renderStep();
  }

  function startLevel(index) {
    if (!Number.isInteger(index) || index < 0 || index >= levels.length || index > progression.unlockedLevel) return;
    levelIndex = index;
    level = levels[index];
    playerAtTrain = false;
    levelAttempt = {
      arrivalDeadlineMissed: false,
      lateDepartureIds: new Set(),
      arrivalTimeMs: null,
      departureTimesMs: new Map(),
      scoreAtStart: score,
      penaltyCountAtStart: penaltyCount
    };
    gameElapsedMs = 0;
    lastHudSecond = -1;
    signalOverrides = {};
    signalHitAreas = [];
    selectedSignalIndex = 0;
    smokeParticles = [];
    smokeEmissionMs = 0;
    lastPenaltyReason = "";
    switchOperationsUsed = 0;
    safetyIncidentCount = 0;
    safetyPenaltyMinutes = 0;
    activeSafetyHold = "";
    safetyHoldPosition = 0;
    const dispatchNote = document.getElementById("dispatch-note");
    dispatchNote.classList.remove("is-warning");
    const switchGuidance = level.railway.switchLimit
      ? ` This station allows ${level.railway.switchLimit} successful signal/switch operations; watch the HUD allowance.`
      : "";
    dispatchNote.textContent = `Click a signal to toggle it, or focus the canvas and use [ / ] then Enter. Green only clears a safe route. Assign an available platform from the service board.${switchGuidance}`;
    currentPlatformId = level.railway.defaultPlatform;
    const assignedPlatform = level.railway.platforms.find(platform => platform.id === currentPlatformId);
    trainStopX = assignedPlatform.stopX;
    trainRoute = findTrackRoute(assignedPlatform.track);
    resetTrainMovement();
    keys.left = keys.right = keys.jump = keys.accelerate = keys.trainBrake = keys.horn = false;
    jumpQueued = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    lastScheduleMinute = -1;
    lastScheduleRefreshMs = -Infinity;
    player = { x: 52, y: FLOOR - PLAYER_H, vx: 0, vy: 0, grounded: true, facing: 1 };
    playerSurfaces = [{ x: 0, y: FLOOR, w: level.width }, ...level.platforms];
    tickets = level.tickets.map(([x, y]) => ({ x, y, collected: false }));
    cameraX = 0;
    state = "playing";
    levelTitle.textContent = level.name;
    message.textContent = "Collect every ticket, then hop aboard!";
    levelButtons.forEach((button, i) => {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    updateLevelPicker();
    updateCounter();
    updateSafetyReadout();
    updateDriveDisplay();
    updateHud();
    renderScheduleBoard();
    updateScheduleTimes();
    initializeTutorial();
    renderGameStateOverlay();
    if (!document.body.classList.contains("menu-open")) startBackgroundMusic();
    scheduleFrame();
  }

  function updateLevelPicker() {
    levelButtons.forEach((button, index) => {
      const unlocked = index <= progression.unlockedLevel;
      const completed = progression.completedLevels[index];
      button.disabled = !unlocked;
      button.classList.toggle("is-locked", !unlocked);
      button.classList.toggle("is-complete", completed);
      button.setAttribute("aria-label", `Level ${index + 1}${completed ? " completed" : unlocked ? " unlocked" : " locked"}`);
      button.title = completed ? `Level ${index + 1} completed` : unlocked ? `Play level ${index + 1}` : `Complete level ${index} to unlock`;
    });
  }

  function resetTrainMovement() {
    const stopLeft = level.train.direction > 0 ? trainStopX - TRAIN_WIDTH : trainStopX;
    trainStartPosition = stopLeft - level.train.direction * TRAIN_APPROACH_DISTANCE;
    const junctions = getRouteJunctions(trainRoute);
    if (junctions.length) {
      const firstJunction = level.train.direction > 0
        ? Math.min(...junctions.map(junction => junction.x))
        : Math.max(...junctions.map(junction => junction.x));
      trainStartPosition = level.train.direction > 0
        ? Math.min(trainStartPosition, firstJunction - 10 - TRAIN_WIDTH - 1)
        : Math.max(trainStartPosition, firstJunction + 10 + 1);
    }
    trainPosition = trainStartPosition;
    trainVelocity = 0;
    trainArrived = false;
    trainWaitingReason = "";
    trainBrakeVisual = 0;
    trainStoppedAt = 0;
  }

  function updateCounter() {
    const collected = tickets.filter(ticket => ticket.collected).length;
    ticketCount.textContent = `${collected} / ${tickets.length}`;
  }

  function formatClock(minutes) {
    const time = ((Math.floor(minutes) % 1440) + 1440) % 1440;
    return `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}`;
  }

  function getPriorityLabel(priority = 1) {
    return priority >= 3 ? "EXPRESS PRIORITY" : priority === 2 ? "PRIORITY" : "STANDARD";
  }

  function formatScheduleCountdown(milliseconds) {
    const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function updateObjectiveDisplay() {
    if (!level || !levelAttempt || !tickets) return;
    const departures = getTrafficMotions();
    const clearedDepartures = departures.filter(traffic => !traffic.parked && !traffic.active).length;
    const arrivalStatus = trainArrived
      ? levelAttempt.arrivalDeadlineMissed ? "LATE" : "ON TIME"
      : levelAttempt.arrivalDeadlineMissed ? "LATE" : "PENDING";
    const lateStatus = levelAttempt.lateDepartureIds.size ? ` · ${levelAttempt.lateDepartureIds.size} late` : "";
    levelObjective.textContent = level.objective.description;
    objectiveProgress.textContent =
      `Tickets ${tickets.filter(ticket => ticket.collected).length}/${tickets.length} · Arrival ${arrivalStatus} · Departures ${clearedDepartures}/${departures.length}${lateStatus} · Switches ${switchOperationsUsed}/${level.railway.switchLimit || "∞"}`;
    levelBestScore.textContent = `BEST ${progression.bestScores[levelIndex] === null ? "—" : progression.bestScores[levelIndex]}`;
  }

  function getEffectiveScheduleMs() {
    return gameElapsedMs + safetyPenaltyMinutes * GAME_MINUTE_MS;
  }

  function getArrivalDeadlineMs() {
    const platform = level.railway.platforms.find(item => item.id === currentPlatformId);
    return platform.arrivalDeadlineMs ?? level.railway.arrivalDeadlineMs ?? null;
  }

  function isPlatformAvailable(platform) {
    return getPlatformConflictInfo(platform).length === 0;
  }

  function renderScheduleBoard() {
    const trafficServices = getTrafficServices();
    const occupiedRailBlocks = getOccupiedRailBlocks();
    const platforms = level.railway.platforms.map(platform => {
      const conflicts = getPlatformConflictInfo(platform, occupiedRailBlocks);
      const available = conflicts.length === 0;
      const selected = platform.id === currentPlatformId;
      const conflictIds = conflicts.map(conflict => conflict.id).join("+");
      const stateLabel = selected ? available ? "ASSIGNED" : `HELD · ${conflictIds}` :
        available ? "AVAILABLE" : `OCCUPIED · ${conflictIds}`;
      return `<option value="${platform.id}" data-platform="${platform.id}" ${selected ? "selected" : ""} ${!available && !selected ? "disabled" : ""}>${platform.id} · ${platform.track} — ${stateLabel}</option>`;
    }).join("");
    const departureRows = trafficServices.map(traffic => {
      const trafficPlatform = level.railway.platforms.find(platform => platform.track === traffic.route[0]);
      const departureTime = CLOCK_START_MINUTES + Math.ceil(traffic.departAfter / GAME_MINUTE_MS);
      const deadline = traffic.deadlineMs !== undefined
        ? `<span class="schedule-status">DUE BY ${formatClock(CLOCK_START_MINUTES + Math.ceil(traffic.deadlineMs / GAME_MINUTE_MS))}</span>`
        : "";
      return `<tr>
        <td><span class="service-id departing">${traffic.id}</span><span class="priority-badge priority-${traffic.priority || 1}">${getPriorityLabel(traffic.priority)}</span><span class="schedule-status">DEPARTING SERVICE</span></td>
        <td><span class="service-destination">${traffic.destination}</span></td>
        <td><span class="schedule-time">${formatClock(CLOCK_START_MINUTES)}</span><span class="schedule-status">AT STATION</span></td>
        <td><span class="schedule-time" id="traffic-departure-${traffic.id}">${formatClock(departureTime)}</span><span class="schedule-status traffic-status" id="traffic-status-${traffic.id}">SCHEDULED</span>${deadline}</td>
        <td><span class="schedule-time">${trafficPlatform ? `${trafficPlatform.id} · ${traffic.route[0]}` : traffic.route[0]}</span></td>
      </tr>`;
    }).join("");
    serviceBoard.innerHTML = `
      <tr class="service-row-arriving">
        <td><span class="service-id">${level.train.id}</span><span class="priority-badge priority-${level.train.priority || 1}">${getPriorityLabel(level.train.priority)}</span><span class="schedule-status">ARRIVING SERVICE</span></td>
        <td><span class="service-destination">${level.train.destination}</span></td>
        <td><span class="schedule-time" id="incoming-arrival">--:--</span><span class="schedule-status" id="incoming-status">APPROACHING</span></td>
        <td><span class="schedule-time" id="incoming-departure">--:--</span><span class="schedule-status">PLANNED</span></td>
        <td><div class="platform-assignment"><select id="platform-select" aria-label="Assign arriving train to an available platform">${platforms}</select><button id="assign-platform" type="button">Assign</button></div><span class="platform-state" id="platform-state"></span></td>
      </tr>
      ${departureRows}`;
    document.getElementById("assign-platform").addEventListener("click", assignSelectedPlatform);
  }

  function updateScheduleTimes() {
    if (!level) return;
    const minute = Math.floor(getEffectiveScheduleMs() / GAME_MINUTE_MS);
    const scheduleMs = getEffectiveScheduleMs();
    lastScheduleMinute = minute;
    lastScheduleRefreshMs = scheduleMs;
    scheduleClock.textContent = formatClock(CLOCK_START_MINUTES + minute);

    const motion = getTrainMotion();
    const nowMinutes = CLOCK_START_MINUTES + minute;
    const activeThrottle = Math.max(keys.accelerate ? 1 : 0, Number(throttleControl.value) / 100);
    const progress = levelProgress[levelIndex];
    const arrivalDeadlineMs = getArrivalDeadlineMs();
    let arrivalMinutes = null;
    let arrivalEtaMs = null;
    let arrivalStatus = "AWAITING DRIVER";
    if (motion.waiting) {
      arrivalStatus = motion.waiting;
    } else if (trainArrived) {
      arrivalMinutes = nowMinutes;
      arrivalEtaMs = levelAttempt.arrivalTimeMs ?? scheduleMs;
      arrivalStatus = levelAttempt.arrivalDeadlineMissed ? "LATE ARRIVAL" : "AT PLATFORM";
    } else if (trainVelocity > 1 || activeThrottle > 0) {
      const estimateSpeed = Math.max(trainVelocity, Math.min(level.train.speed * .65, Math.sqrt(2 * TRAIN_ACCELERATION * getDistanceToStop())));
      arrivalEtaMs = scheduleMs + getDistanceToStop() / Math.max(35, estimateSpeed) * 1000;
      arrivalMinutes = nowMinutes + Math.ceil((arrivalEtaMs - scheduleMs) / GAME_MINUTE_MS);
      arrivalStatus = trainVelocity > 1 ? trainBrakeVisual > .1 ? "BRAKING" : "IN MOTION" : "READY TO ROLL";
    }
    let arrivalDelayMinutes = 0;
    if (arrivalDeadlineMs !== null) {
      const delayBasisMs = arrivalEtaMs ?? scheduleMs;
      arrivalDelayMinutes = Math.max(0, Math.ceil((delayBasisMs - arrivalDeadlineMs) / GAME_MINUTE_MS));
    }
    if (levelAttempt.arrivalDeadlineMissed && !trainArrived) {
      arrivalStatus = `DELAYED · +${Math.max(1, arrivalDelayMinutes)} MIN${motion.waiting ? ` · ${motion.waiting}` : ""}`;
    } else if (arrivalMinutes === null && arrivalDeadlineMs !== null && arrivalStatus === "AWAITING DRIVER") {
      arrivalMinutes = CLOCK_START_MINUTES + Math.ceil(arrivalDeadlineMs / GAME_MINUTE_MS);
      arrivalStatus = "DUE BY";
    } else if (!trainArrived && arrivalDeadlineMs !== null && arrivalDelayMinutes > 0) {
      arrivalStatus = `AT RISK · +${Math.max(1, arrivalDelayMinutes)} MIN`;
    }
    if (trainArrived && arrivalDelayMinutes > 0) {
      arrivalStatus = `LATE ARRIVAL · +${arrivalDelayMinutes} MIN`;
    }
    document.getElementById("incoming-arrival").textContent = arrivalMinutes === null ? "--:--" : formatClock(arrivalMinutes);
    document.getElementById("incoming-departure").textContent = arrivalMinutes === null ? "--:--" : formatClock(arrivalMinutes + 3);
    const status = document.getElementById("incoming-status");
    const explicitStatus = ["AWAITING DRIVER", "AT PLATFORM", "LATE ARRIVAL", "AT RISK", "DUE BY", "IN MOTION", "BRAKING", "READY TO ROLL"].includes(arrivalStatus) ||
      arrivalStatus.startsWith("DELAYED") || arrivalStatus.startsWith("AT RISK ·") || arrivalStatus.startsWith("LATE ARRIVAL ·");
    status.textContent = arrivalStatus === "AWAITING DRIVER" ? "AWAITING DEPARTURE" : explicitStatus ? arrivalStatus : `HELD · ${arrivalStatus}`;
    status.classList.toggle("is-holding", motion.waiting || arrivalStatus.startsWith("AT RISK") ||
      arrivalStatus.startsWith("DELAYED") || arrivalStatus.startsWith("LATE ARRIVAL"));

    for (const traffic of getTrafficMotions()) {
      const status = document.getElementById(`traffic-status-${traffic.id}`);
      const late = levelAttempt.lateDepartureIds.has(traffic.id);
      const deadlineMs = traffic.deadlineMs;
      const actualDepartureMs = levelAttempt.departureTimesMs.get(traffic.id);
      const departureEtaMs = actualDepartureMs ?? getTrafficClearanceTimeMs(traffic);
      const departureTime = document.getElementById(`traffic-departure-${traffic.id}`);
      departureTime.textContent = formatClock(CLOCK_START_MINUTES + Math.ceil(departureEtaMs / GAME_MINUTE_MS));
      const delayMinutes = deadlineMs === undefined ? 0 : Math.max(0, Math.ceil(
        (departureEtaMs - deadlineMs) / GAME_MINUTE_MS
      ));
      const departureAtRisk = !progress.departureCompletedIds.has(traffic.id) &&
        !late && deadlineMs !== undefined && departureEtaMs > deadlineMs;
      status.textContent = progress.departureCompletedIds.has(traffic.id)
        ? late ? `DEPARTED LATE · +${Math.max(1, delayMinutes)} MIN` : "DEPARTED ON TIME"
        : late ? `DELAYED · +${Math.max(1, delayMinutes)} MIN`
          : traffic.parked ? `DUE IN ${formatScheduleCountdown(traffic.departAfter - scheduleMs)}`
            : departureAtRisk ? `AT RISK · +${Math.max(1, delayMinutes)} MIN`
            : traffic.active ? "DEPARTING · ON TIME" : "DEPARTED";
      status.classList.toggle("is-holding", late || departureAtRisk);
    }

    const occupiedRailBlocks = getOccupiedRailBlocks();
    const platformState = document.getElementById("platform-state");
    const assigned = level.railway.platforms.find(platform => platform.id === currentPlatformId);
    const platformConflicts = getPlatformConflictInfo(assigned, occupiedRailBlocks);
    const available = platformConflicts.length === 0;
    if (available) {
      platformState.textContent = `${assigned.track} clear · route assigned`;
    } else {
      const clearAtMs = Math.max(...platformConflicts.map(conflict => conflict.clearAtMs ?? scheduleMs));
      const clearAt = formatClock(CLOCK_START_MINUTES + Math.ceil(clearAtMs / GAME_MINUTE_MS));
      platformState.textContent = `PLATFORM CONFLICT · ${platformConflicts.map(conflict => conflict.id).join(", ")} · CLEAR ~${clearAt}`;
    }
    platformState.classList.toggle("is-busy", !available);

    const select = document.getElementById("platform-select");
    for (const option of select.options) {
      const platform = level.railway.platforms.find(item => item.id === option.dataset.platform);
      const conflicts = getPlatformConflictInfo(platform, occupiedRailBlocks);
      const platformAvailable = conflicts.length === 0;
      option.disabled = !platformAvailable && platform.id !== currentPlatformId;
      const conflictNames = conflicts.map(conflict => conflict.id).join("+");
      const optionState = platform.id === currentPlatformId
        ? (platformAvailable ? "ASSIGNED" : `HELD · ${conflictNames}`)
        : platformAvailable ? "AVAILABLE" : `OCCUPIED · ${conflictNames}`;
      option.textContent = `${platform.id} · ${platform.track} — ${optionState}`;
    }
  }

  function assignSelectedPlatform() {
    if (state === "paused" || state === "gameover") return;
    const selectedId = document.getElementById("platform-select").value;
    const platform = level.railway.platforms.find(item => item.id === selectedId);
    const note = document.getElementById("dispatch-note");
    if (selectedId === currentPlatformId) {
      note.textContent = `${level.train.id} is already assigned to ${platform.id} on ${platform.track}.`;
      return;
    }
    if (state === "won") {
      note.textContent = "This service has already boarded. Choose another station to schedule a new train.";
      return;
    }
    if (!isPlatformAvailable(platform)) {
      applyPenalty(`Occupied platform ${platform.id}`, SAFETY_PENALTY_MINUTES);
      note.textContent = `${platform.id} is occupied. -${MISTAKE_PENALTY_POINTS} points and +${SAFETY_PENALTY_MINUTES} station minute. Choose a clear platform.`;
      note.classList.add("is-warning");
      renderScheduleBoard();
      updateScheduleTimes();
      return;
    }
    currentPlatformId = platform.id;
    trainStopX = platform.stopX;
    trainRoute = findTrackRoute(platform.track);
    resetTrainMovement();
    keys.accelerate = false;
    keys.trainBrake = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    state = "playing";
    message.textContent = `${level.train.id} rerouted to ${platform.id}. Watching the route signals…`;
    const progress = levelProgress[levelIndex];
    let rewardNotice = "";
    if (!progress.assignmentRewarded) {
      progress.assignmentRewarded = true;
      awardPoints(ASSIGNMENT_REWARD, `${level.train.id} scheduled on ${platform.id}: +${ASSIGNMENT_REWARD} points.`);
      rewardNotice = ` · +${ASSIGNMENT_REWARD} points`;
    }
    note.textContent = `${getPriorityLabel(level.train.priority)} ${level.train.id} assigned to ${platform.id} · ${platform.track} via ${trainRoute.join(" → ")}${rewardNotice}.`;
    announceStation(`${level.train.id} service assigned to ${platform.label || platform.id}.`);
    renderScheduleBoard();
    updateScheduleTimes();
    if (levelIndex === 0 && tutorialStep === 0 && platform.id === "P2") showTutorialStep(1);
  }

  function getDistanceToStop() {
    const stopLeft = level.train.direction > 0 ? trainStopX - TRAIN_WIDTH : trainStopX;
    return Math.max(0, level.train.direction > 0 ? stopLeft - trainPosition : trainPosition - stopLeft);
  }

  function getTrainMotion() {
    const train = level.train;
    const stopLeft = train.direction > 0 ? trainStopX - TRAIN_WIDTH : trainStopX;
    const approachDistance = Math.max(1, (stopLeft - trainStartPosition) * train.direction);
    const progress = Math.max(0, Math.min(1, (trainPosition - trainStartPosition) * train.direction / approachDistance));
    const secondsAfterStop = trainArrived ? Math.max(0, (elapsed - trainStoppedAt) / 1000) : 0;
    return {
      x: trainPosition,
      progress,
      braking: trainBrakeVisual,
      speed: Math.min(train.maxKmh, trainVelocity / train.speed * train.maxKmh),
      secondsAfterStop,
      waiting: trainWaitingReason,
      settle: trainArrived ? Math.sin(secondsAfterStop * 15) * Math.exp(-secondsAfterStop * 5) : 0
    };
  }

  function updateTrain(dt) {
    if (trainArrived) {
      trainVelocity = 0;
      trainWaitingReason = "";
      trainBrakeVisual = 0;
      return;
    }

    const seconds = dt * 16.67 / 1000;
    if (!seconds) return;
    const throttle = Math.max(keys.accelerate ? 1 : 0, Number(throttleControl.value) / 100);
    const manualBrake = Math.max(keys.trainBrake ? 1 : 0, Number(brakeControl.value) / 100);
    const distance = getDistanceToStop();
    const stopLeft = level.train.direction > 0 ? trainStopX - TRAIN_WIDTH : trainStopX;
    if (distance <= .5) {
      const hazard = getMovementHazard(stopLeft, 0);
      if (hazard) {
        trainVelocity = 0;
        trainWaitingReason = hazard.reason;
        trainBrakeVisual = 1;
        registerSafetyViolation(hazard.reason);
        return;
      }
      trainPosition = stopLeft;
      trainVelocity = 0;
      trainArrived = true;
      trainStoppedAt = elapsed;
      trainBrakeVisual = 1;
      return;
    }

    const stoppingDistance = trainVelocity * trainVelocity / (2 * TRAIN_SERVICE_BRAKE);
    const autoBrake = trainVelocity > 0 && distance <= stoppingDistance + 8 ? 1 : 0;
    const brake = Math.max(manualBrake, autoBrake);
    const acceleration = brake > 0
      ? -TRAIN_SERVICE_BRAKE * brake
      : throttle > 0 ? TRAIN_ACCELERATION * throttle : -TRAIN_ROLLING_RESISTANCE;
    const nextVelocity = Math.max(0, Math.min(level.train.speed, trainVelocity + acceleration * seconds));
    const travel = (trainVelocity + nextVelocity) * .5 * seconds;
    const shouldSnapToPlatform = distance <= 12 && nextVelocity < 35 && brake > 0;
    const nextX = shouldSnapToPlatform
      ? stopLeft
      : trainPosition + level.train.direction * Math.min(travel, distance);
    const movedDistance = Math.abs(nextX - trainPosition);
    const lookAheadMs = seconds * 1000;
    const hazard = movedDistance > 0 ? getMovementHazard(nextX, lookAheadMs) : null;
    const signalBlocked = movedDistance > 0 && isSignalBlockingMotion(nextX);
    if (hazard || signalBlocked) {
      const reason = signalBlocked ? "RED SIGNAL" : hazard.reason;
      trainVelocity = 0;
      trainWaitingReason = reason;
      trainBrakeVisual = 1;
      registerSafetyViolation(reason);
      return;
    }

    trainPosition = nextX;
    trainVelocity = nextVelocity;
    trainBrakeVisual = brake;
    if (activeSafetyHold && (trainPosition - safetyHoldPosition) * level.train.direction >= TRAIN_WIDTH + TRAIN_COLLISION_CLEARANCE) {
      activeSafetyHold = "";
    }
    if (shouldSnapToPlatform || travel >= distance) {
      trainPosition = stopLeft;
      trainVelocity = 0;
      trainArrived = true;
      trainStoppedAt = elapsed;
      trainBrakeVisual = 1;
    } else {
      trainWaitingReason = "";
    }
  }

  function getMovementHazard(x, lookAheadMs) {
    const collisionTrainId = getCollisionRisk(x, lookAheadMs);
    if (collisionTrainId) return { reason: `COLLISION RISK · ${collisionTrainId}` };
    const blockConflict = getRouteBlockConflict(x, lookAheadMs);
    if (blockConflict) return { reason: `OCCUPIED TRACK · ${blockConflict.block} (${blockConflict.trainId})` };
    return null;
  }

  function registerSafetyViolation(reason) {
    if (activeSafetyHold) return;
    activeSafetyHold = reason;
    safetyHoldPosition = trainPosition;
    safetyIncidentCount++;
    updateSafetyReadout();
    applyPenalty(reason, SAFETY_PENALTY_MINUTES);
    document.getElementById("dispatch-note").textContent =
      `SAFETY HOLD: ${reason}. Movement prevented; +${SAFETY_PENALTY_MINUTES} station minute penalty (${safetyPenaltyMinutes} total).`;
    document.getElementById("dispatch-note").classList.add("is-warning");
  }

  function updateSafetyReadout() {
    safetyIncidents.textContent = String(safetyIncidentCount);
    safetyPenalty.textContent = String(safetyPenaltyMinutes);
  }

  function awardPoints(points, notice) {
    score += points;
    updateHud();
    const note = document.getElementById("dispatch-note");
    if (!note.classList.contains("is-warning")) note.textContent = notice;
  }

  function applyPenalty(reason, scheduleMinutes = 0) {
    lastPenaltyReason = reason;
    score -= MISTAKE_PENALTY_POINTS;
    penaltyCount++;
    penaltyPointTotal += MISTAKE_PENALTY_POINTS;
    safetyPenaltyMinutes += scheduleMinutes;
    updateHud();
    const note = document.getElementById("dispatch-note");
    note.textContent = `Penalty: ${reason}. -${MISTAKE_PENALTY_POINTS} points.`;
    note.classList.add("is-warning");
    if (scheduleMinutes > 0) updateSafetyReadout();
    updateScheduleTimes();
    if (levelAttempt && state === "playing" &&
      penaltyCount - levelAttempt.penaltyCountAtStart >= MAX_ATTEMPT_PENALTIES) endGame();
  }

  function updateScheduleProgress() {
    if (document.body.classList.contains("menu-open") || state !== "playing") return;
    const progress = levelProgress[levelIndex];
    const scheduleMs = getEffectiveScheduleMs();
    const arrivalDeadlineMs = getArrivalDeadlineMs();
    if (trainArrived && levelAttempt.arrivalTimeMs === null) {
      levelAttempt.arrivalTimeMs = scheduleMs;
    }
    const arrivalTimeToCompare = levelAttempt.arrivalTimeMs ?? scheduleMs;
    if (!levelAttempt.arrivalDeadlineMissed &&
      arrivalDeadlineMs !== null && arrivalTimeToCompare > arrivalDeadlineMs) {
      levelAttempt.arrivalDeadlineMissed = true;
      applyPenalty(`Arrival deadline missed for ${currentPlatformId}`);
      announceStation(`${level.train.id} is delayed. The arrival deadline has passed.`);
      if (state !== "playing") return;
    }

    for (const traffic of getTrafficMotions()) {
      if ((traffic.parked || traffic.active) &&
        !levelAttempt.lateDepartureIds.has(traffic.id) &&
        traffic.deadlineMs !== undefined && scheduleMs > traffic.deadlineMs) {
        levelAttempt.lateDepartureIds.add(traffic.id);
        applyPenalty(`Departure deadline missed for ${traffic.id}`);
        announceStation(`${traffic.id} departure is delayed.`);
        if (state !== "playing") return;
      }
    }

    if (trainArrived && !progress.arrivalCompleted) {
      progress.arrivalCompleted = true;
      completedSchedules++;
      const reward = levelAttempt.arrivalDeadlineMissed ? Math.floor(ARRIVAL_REWARD / 2) : ARRIVAL_REWARD;
      awardPoints(reward, `${level.train.id} arrived on platform ${currentPlatformId}${levelAttempt.arrivalDeadlineMissed ? " late" : ""}: +${reward} points.`);
      announceStation(`${level.train.id} has arrived at platform ${currentPlatformId}.`);
      if (levelIndex === 0 && tutorialStep === 2) showTutorialStep(3);
    }

    for (const traffic of getTrafficMotions()) {
      if (!traffic.parked && !traffic.active && !progress.departureCompletedIds.has(traffic.id)) {
        levelAttempt.departureTimesMs.set(traffic.id, scheduleMs);
        const late = levelAttempt.lateDepartureIds.has(traffic.id) ||
          (traffic.deadlineMs !== undefined && scheduleMs > traffic.deadlineMs);
        if (late && !levelAttempt.lateDepartureIds.has(traffic.id)) {
          levelAttempt.lateDepartureIds.add(traffic.id);
          applyPenalty(`Departure deadline missed for ${traffic.id}`);
          announceStation(`${traffic.id} departure is delayed.`);
          if (state !== "playing") return;
        }
        progress.departureCompletedIds.add(traffic.id);
        completedSchedules++;
        const reward = late ? Math.floor(DEPARTURE_REWARD / 2) : DEPARTURE_REWARD;
        awardPoints(reward, `${traffic.id} departed ${late ? "late" : "on time"}: +${reward} points.`);
        announceStation(`${traffic.id} service to ${traffic.destination} has departed.`);
      }
    }
    const allDeparturesCompleted = getTrafficServices().every(traffic => progress.departureCompletedIds.has(traffic.id));
    if (levelIndex === 0 && tutorialStep === 3 && allDeparturesCompleted) dismissTutorial();
    const departuresCleared = getTrafficMotions().every(traffic => !traffic.parked && !traffic.active);
    if (state === "playing" && playerAtTrain && trainArrived &&
      tickets.every(ticket => ticket.collected) &&
      (!level.objective.requireDepartures || departuresCleared)) {
      finishLevel();
    }
  }

  function finishLevel() {
    if (state === "won") return;
    state = "won";
    announceStation(`${level.name} station objective complete.`);
    const objective = level.objective;
    const perfect = penaltyCount === levelAttempt.penaltyCountAtStart &&
      !levelAttempt.arrivalDeadlineMissed && levelAttempt.lateDepartureIds.size === 0;
    let reward = 0;
    if (!progression.rewardClaimed[levelIndex]) {
      reward = objective.completionReward + (perfect ? objective.perfectBonus : 0);
      score += reward;
      progression.rewardClaimed[levelIndex] = true;
    }

    progression.completedLevels[levelIndex] = true;
    progression.unlockedLevel = Math.max(
      progression.unlockedLevel,
      Math.min(levelIndex + 1, levels.length - 1)
    );
    const runScore = score - levelAttempt.scoreAtStart;
    const previousBest = progression.bestScores[levelIndex];
    progression.bestScores[levelIndex] = previousBest === null
      ? runScore
      : Math.max(previousBest, runScore);
    const saved = saveProgression();
    updateLevelPicker();
    updateHud();

    const nextLevelMessage = levelIndex < levels.length - 1
      ? `Level ${levelIndex + 2} unlocked!`
      : "Campaign complete!";
    message.textContent = `${level.name} objective complete. ${reward ? `+${reward} completion reward. ` : ""}${nextLevelMessage}`;
    const note = document.getElementById("dispatch-note");
    note.classList.toggle("is-warning", !saved);
    note.textContent = saved
      ? `${perfect ? "Perfect objective" : "Objective"} cleared · best level score ${progression.bestScores[levelIndex]}${reward ? ` · +${reward} bonus points` : ""}. Progress saved.`
      : "Objective complete, but progress could not be saved. Check browser storage settings.";
    renderGameStateOverlay();
  }

  function initializeTutorial() {
    if (levelIndex !== 0 || tutorialDismissed) {
      tutorialPanel.hidden = true;
      return;
    }
    tutorialStep = 0;
    tutorialSignalWasRed = false;
    showTutorialStep(tutorialStep);
  }

  function showTutorialStep(step) {
    tutorialStep = step;
    if (step >= levelOneTutorial.length) {
      dismissTutorial();
      return;
    }
    const tutorial = levelOneTutorial[step];
    tutorialPanel.hidden = false;
    tutorialStepLabel.textContent = `STEP ${step + 1} / ${levelOneTutorial.length}`;
    tutorialTitle.textContent = tutorial.title;
    tutorialInstruction.textContent = tutorial.instruction;
  }

  function handleTutorialSignal(junctionId, aspect) {
    if (levelIndex !== 0 || tutorialStep !== 1 || junctionId !== "J1") return;
    if (aspect === "red") {
      tutorialSignalWasRed = true;
      tutorialInstruction.textContent = "J1 is red, so the train must wait. Click J1 again to clear the route and turn it green.";
    } else if (tutorialSignalWasRed) {
      showTutorialStep(2);
    }
  }

  function dismissTutorial() {
    tutorialDismissed = true;
    tutorialPanel.hidden = true;
  }

  function updateHud() {
    const totalSeconds = Math.floor((gameElapsedMs + safetyPenaltyMinutes * GAME_MINUTE_MS) / 1000);
    const elapsedMinutes = Math.floor(totalSeconds / 60);
    const elapsedSeconds = totalSeconds % 60;
    hudScore.textContent = String(score);
    hudTrainStatus.textContent = driveStatus.textContent;
    hudSchedules.textContent = `${completedSchedules} / ${totalScheduleCount}`;
    hudPenalties.textContent = String(penaltyCount);
    hudPenaltyPoints.textContent = `-${penaltyPointTotal} pts`;
    const switchLimit = level && level.railway.switchLimit;
    hudSwitches.textContent = switchLimit ? `${switchOperationsUsed} / ${switchLimit}` : "FREE";
    if (totalSeconds !== lastHudSecond) {
      lastHudSecond = totalSeconds;
      hudTimer.textContent = `${String(elapsedMinutes).padStart(2, "0")}:${String(elapsedSeconds).padStart(2, "0")}`;
    }
    updateObjectiveDisplay();
  }

  function updateDriveDisplay() {
    const motion = getTrainMotion();
    const status = motion.waiting
      ? motion.waiting.startsWith("COLLISION RISK") ? "COLLISION AVOIDED" : motion.waiting === "RED SIGNAL" ? "HELD AT SIGNAL" : "HELD · OCCUPIED TRACK"
      : trainArrived
        ? "AT PLATFORM"
        : trainVelocity > 1
          ? trainBrakeVisual > .1 ? "BRAKING" : "IN MOTION"
          : "AWAITING DRIVER";
    const speedText = String(Math.round(motion.speed));
    const distanceText = trainArrived ? "0 m" : `${Math.ceil(getDistanceToStop())} m`;
    if (driveSpeed.textContent !== speedText) driveSpeed.textContent = speedText;
    if (driveStatus.textContent !== status) driveStatus.textContent = status;
    if (driveDistance.textContent !== distanceText) driveDistance.textContent = distanceText;
    if (hudTrainStatus.textContent !== status) hudTrainStatus.textContent = status;
  }

  function getRouteJunctions(route) {
    return route.slice(0, -1).map((track, index) => {
      const nextTrack = route[index + 1];
      return level.railway.junctions.find(junction =>
        (junction.from === track && junction.to === nextTrack) ||
        (junction.from === nextTrack && junction.to === track)
      );
    });
  }

  function findTrackRoute(targetTrack) {
    const startTrack = "T1";
    if (targetTrack === startTrack) return [startTrack];
    const queue = [[startTrack]];
    const visited = new Set([startTrack]);
    while (queue.length) {
      const route = queue.shift();
      const current = route[route.length - 1];
      for (const junction of level.railway.junctions) {
        const next = junction.from === current ? junction.to : junction.to === current ? junction.from : null;
        if (!next || visited.has(next)) continue;
        const candidate = [...route, next];
        if (next === targetTrack) return candidate;
        visited.add(next);
        queue.push(candidate);
      }
    }
    return [];
  }

  function getTrafficServices() {
    const services = level.railway.traffic;
    return (Array.isArray(services) ? [...services] : [services]).sort((a, b) =>
      (b.priority || 1) - (a.priority || 1) || a.departAfter - b.departAfter);
  }

  function getTrafficMotion(traffic, lookAheadMs = 0) {
    const movingMs = Math.max(0, getEffectiveScheduleMs() + lookAheadMs - traffic.departAfter);
    const x = traffic.x + traffic.direction * traffic.speed * movingMs / 1000;
    return {
      ...traffic,
      x,
      junctions: getRouteJunctions(traffic.route),
      parked: movingMs === 0,
      active: x + traffic.width > 0 && x < level.width
    };
  }

  function getTrafficMotions(lookAheadMs = 0) {
    return getTrafficServices().map(traffic => getTrafficMotion(traffic, lookAheadMs));
  }

  function getRouteSegments(x, width, route, direction, junctions = getRouteJunctions(route)) {
    const end = x + width;
    return route.map((track, index) => {
      let lower;
      let upper;
      if (direction < 0) {
        lower = index === route.length - 1 ? -Infinity : junctions[index].x;
        upper = index === 0 ? Infinity : junctions[index - 1].x;
      } else {
        lower = index === 0 ? -Infinity : junctions[index - 1].x;
        upper = index === route.length - 1 ? Infinity : junctions[index].x;
      }
      return { track, start: Math.max(x, lower), end: Math.min(end, upper) };
    }).filter(segment => segment.end > segment.start);
  }

  function blocksForSegment(segment) {
    const blockLength = level.railway.blockLength;
    const first = Math.max(0, Math.floor(segment.start / blockLength));
    const last = Math.min(Math.floor((level.width - 1) / blockLength), Math.floor((segment.end - .01) / blockLength));
    const blocks = [];
    for (let block = first; block <= last; block++) blocks.push(`${segment.track}:${block}`);
    return blocks;
  }

  function getPlatformConflictInfo(platform, occupied = getOccupiedRailBlocks()) {
    const stopLeft = level.train.direction > 0 ? platform.stopX - TRAIN_WIDTH : platform.stopX;
    const platformBlocks = new Set(blocksForSegment({
      track: platform.track,
      start: stopLeft,
      end: stopLeft + TRAIN_WIDTH
    }));
    const conflicts = new Map();
    for (const block of platformBlocks) {
      const trainId = occupied.get(block);
      if (!trainId) continue;
      if (!conflicts.has(trainId)) conflicts.set(trainId, new Set());
      conflicts.get(trainId).add(block);
    }
    return [...conflicts].map(([id, blocks]) => ({
      id,
      clearAtMs: getPlatformConflictClearanceMs(id, [...blocks])
    }));
  }

  function getPlatformConflictClearanceMs(trainId, blocks) {
    const service = getTrafficServices().find(traffic => traffic.id === trainId);
    if (!service || !blocks.length) return null;
    const motion = getTrafficMotion(service);
    const blockNumbers = blocks.map(block => Number(block.slice(block.lastIndexOf(":") + 1)));
    const blockLength = level.railway.blockLength;
    const distanceToClear = service.direction > 0
      ? Math.max(0, (Math.max(...blockNumbers) + 1) * blockLength - motion.x)
      : Math.max(0, motion.x + service.width - Math.min(...blockNumbers) * blockLength);
    const startMs = Math.max(getEffectiveScheduleMs(), service.departAfter);
    return startMs + distanceToClear / service.speed * 1000;
  }

  function getTrafficClearanceTimeMs(traffic) {
    const distanceToClear = traffic.direction > 0
      ? Math.max(0, level.width - traffic.x)
      : Math.max(0, traffic.x + traffic.width);
    const startMs = Math.max(getEffectiveScheduleMs(), traffic.departAfter);
    return startMs + distanceToClear / traffic.speed * 1000;
  }

  function getOccupiedRailBlocks(lookAheadMs = 0) {
    const occupied = new Map();
    for (const traffic of getTrafficMotions(lookAheadMs)) {
      if (!traffic.active) continue;
      const segments = getRouteSegments(traffic.x, traffic.width, traffic.route, traffic.direction, traffic.junctions);
      for (const segment of segments) {
        for (const block of blocksForSegment(segment)) occupied.set(block, traffic.id);
      }
    }
    return occupied;
  }

  function getRouteBlockConflict(x, lookAheadMs = 0) {
    const occupied = getOccupiedRailBlocks(lookAheadMs);
    const candidateSegments = getRouteSegments(x, TRAIN_WIDTH, trainRoute, level.train.direction);
    for (const segment of candidateSegments) {
      for (const block of blocksForSegment(segment)) {
        if (occupied.has(block)) return { block, trainId: occupied.get(block) };
      }
    }
    return null;
  }

  function getCollisionRisk(x, lookAheadMs = 0) {
    const trainSegments = getRouteSegments(x, TRAIN_WIDTH, trainRoute, level.train.direction);
    for (const traffic of getTrafficMotions(lookAheadMs)) {
      if (!traffic.active) continue;
      const trafficSegments = getRouteSegments(traffic.x, traffic.width, traffic.route, traffic.direction, traffic.junctions);
      for (const trainSegment of trainSegments) {
        for (const trafficSegment of trafficSegments) {
          if (trainSegment.track !== trafficSegment.track) continue;
          const clearance = Math.max(
            trafficSegment.start - trainSegment.end,
            trainSegment.start - trafficSegment.end,
            0
          );
          if (clearance <= TRAIN_COLLISION_CLEARANCE) return traffic.id;
        }
      }
    }
    return null;
  }

  function isJunctionOccupied(junction, occupied = getOccupiedRailBlocks()) {
    const blockLength = level.railway.blockLength;
    const centerBlock = Math.floor(junction.x / blockLength);
    for (const track of [junction.from, junction.to]) {
      for (const block of [centerBlock - 1, centerBlock, centerBlock + 1]) {
        if (occupied.has(`${track}:${block}`)) return true;
      }
    }
    return false;
  }

  function getSignalAspect(junction, occupied = getOccupiedRailBlocks()) {
    if (isJunctionOccupied(junction, occupied)) return "red";
    return signalOverrides[junction.id] || "green";
  }

  function isSignalBlockingMotion(nextX) {
    const currentX = getTrainMotion().x;
    const direction = level.train.direction;
    const currentFront = direction > 0 ? currentX + TRAIN_WIDTH : currentX;
    const nextFront = direction > 0 ? nextX + TRAIN_WIDTH : nextX;
    return getRouteJunctions(trainRoute).some(junction => {
      const signalLine = junction.x - direction * 10;
      const crossesRedSignal = direction > 0
        ? currentFront < signalLine && nextFront >= signalLine
        : currentFront > signalLine && nextFront <= signalLine;
      return crossesRedSignal && getSignalAspect(junction) === "red";
    });
  }

  function getSignalHit(pointX, pointY) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const area of signalHitAreas) {
      if (pointX < area.x || pointX > area.x + area.width || pointY < area.y || pointY > area.y + area.height) continue;
      const distance = Math.abs(pointX - (area.x + area.width / 2)) + Math.abs(pointY - (area.y + area.height / 2));
      if (distance < nearestDistance) {
        nearest = area;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  function canvasSignalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: -Infinity, y: -Infinity };
    return {
      x: (event.clientX - rect.left) * WIDTH / rect.width + cameraX,
      y: (event.clientY - rect.top) * HEIGHT / rect.height
    };
  }

  function operateSignal(junctionId) {
    const junction = level.railway.junctions.find(item => item.id === junctionId);
    if (!junction) return;
    const occupied = isJunctionOccupied(junction);
    if (occupied) {
      signalOverrides[junction.id] = "red";
      playSignalSound("red");
      applyPenalty(`Unsafe signal change at occupied junction ${junction.id}`, SAFETY_PENALTY_MINUTES);
      document.getElementById("dispatch-note").textContent =
        `${junction.id} stays RED: route occupied. -${MISTAKE_PENALTY_POINTS} points and +${SAFETY_PENALTY_MINUTES} station minute.`;
      return;
    }
    const switchLimit = level.railway.switchLimit;
    if (switchLimit && switchOperationsUsed >= switchLimit) {
      playSignalSound("red");
      applyPenalty("Switch operation limit reached", SAFETY_PENALTY_MINUTES);
      document.getElementById("dispatch-note").textContent =
        `No switch operations remain. -${MISTAKE_PENALTY_POINTS} points and +${SAFETY_PENALTY_MINUTES} station minute.`;
      return;
    }
    const nextAspect = getSignalAspect(junction) === "green" ? "red" : "green";
    signalOverrides[junction.id] = nextAspect;
    playSignalSound(nextAspect);
    switchOperationsUsed++;
    updateHud();
    handleTutorialSignal(junction.id, nextAspect);
    const switchStatus = switchLimit ? ` Switch operations: ${switchOperationsUsed}/${switchLimit}.` : "";
    document.getElementById("dispatch-note").textContent = `${junction.id} set to ${nextAspect.toUpperCase()}. ${nextAspect === "red" ? "The incoming train will stop at this signal." : "The junction is clear for its assigned route."}${switchStatus}`;
  }

  function moveSignalSelection(direction) {
    const junctions = level.railway.junctions;
    if (!junctions.length) return;
    selectedSignalIndex = (selectedSignalIndex + direction + junctions.length) % junctions.length;
    document.getElementById("dispatch-note").textContent =
      `Selected ${junctions[selectedSignalIndex].id}. Press Enter to toggle its signal; unsafe routes remain blocked.`;
  }

  canvas.addEventListener("click", event => {
    if (state !== "playing" || document.body.classList.contains("menu-open")) return;
    const point = canvasSignalPoint(event);
    const target = getSignalHit(point.x, point.y);
    if (!target) return;
    selectedSignalIndex = level.railway.junctions.findIndex(item => item.id === target.junctionId);
    operateSignal(target.junctionId);
  });

  canvas.addEventListener("pointermove", event => {
    const point = canvasSignalPoint(event);
    canvas.style.cursor = getSignalHit(point.x, point.y) ? "pointer" : "default";
  });

  function getRouteTrackY(x, width, route, direction, junctions = getRouteJunctions(route)) {
    const tracks = level.railway.tracks;
    const front = direction > 0 ? x + width : x;
    let trackIndex = 0;
    for (let i = 0; i < junctions.length; i++) {
      const junctionX = junctions[i].x;
      const transition = direction > 0 ? (front - (junctionX - 40)) / 80 : (junctionX + 40 - front) / 80;
      if (transition >= 0 && transition <= 1) {
        const t = transition * transition * (3 - 2 * transition);
        return tracks.find(track => track.id === route[i]).y * (1 - t) +
          tracks.find(track => track.id === route[i + 1]).y * t;
      }
      if ((direction > 0 && front > junctionX + 40) || (direction < 0 && front < junctionX - 40)) trackIndex = i + 1;
    }
    return tracks.find(track => track.id === route[trackIndex]).y;
  }

  function getTrainTrackY(x) {
    return getRouteTrackY(x, TRAIN_WIDTH, trainRoute, level.train.direction);
  }

  function setKey(event, pressed) {
    const key = event.key.toLowerCase();
    if ((key === "p" || key === "escape") && pressed && !event.repeat &&
      !document.body.classList.contains("menu-open") && !menuDialog.open) {
      event.preventDefault();
      togglePause();
      return;
    }
    if (state !== "playing" || document.body.classList.contains("menu-open")) return;
    if (event.target instanceof HTMLElement &&
      event.target.closest("input, select, textarea, [contenteditable='true']")) return;
    if (pressed && !event.repeat && (event.target === document.body || event.target === canvas)) {
      if (key === "[") {
        event.preventDefault();
        moveSignalSelection(-1);
        return;
      }
      if (key === "]") {
        event.preventDefault();
        moveSignalSelection(1);
        return;
      }
      if (key === "enter") {
        event.preventDefault();
        const junction = level.railway.junctions[selectedSignalIndex];
        if (junction) operateSignal(junction.id);
        return;
      }
    }
    if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w"].includes(key)) event.preventDefault();
    if (key === "h") {
      if (pressed && !keys.horn) playTrainHorn();
      keys.horn = pressed;
    }
    if (key === "arrowleft" || key === "a") keys.left = pressed;
    if (key === "arrowright" || key === "d") keys.right = pressed;
    if (key === "i") keys.accelerate = pressed;
    if (key === "k") keys.trainBrake = pressed;
    if (key === "arrowup" || key === "w" || key === " ") {
      if (pressed && !keys.jump) jumpQueued = true;
      keys.jump = pressed;
    }
  }

  window.addEventListener("keydown", event => setKey(event, true));
  window.addEventListener("keyup", event => setKey(event, false));
  window.addEventListener("blur", () => {
    keys.left = keys.right = keys.jump = false;
    keys.accelerate = keys.trainBrake = false;
    keys.horn = false;
    jumpQueued = false;
    throttleControl.value = "0";
    brakeControl.value = "0";
    if (audioContext) engineGain.gain.setTargetAtTime(0, audioContext.currentTime, .08);
  });
  throttleControl.addEventListener("input", () => {
    updateDriveDisplay();
    updateScheduleTimes();
  });
  brakeControl.addEventListener("input", updateDriveDisplay);
  pauseButton.addEventListener("click", togglePause);
  document.getElementById("guide-game").addEventListener("click", () => openInstructionGuide(true));
  restartButton.addEventListener("click", () => startLevel(levelIndex));
  levelButtons.forEach(button => button.addEventListener("click", () => {
    startLevel(Number(button.dataset.level));
    announceStationWelcome();
  }));
  document.getElementById("horn-button").addEventListener("click", playTrainHorn);
  document.getElementById("skip-tutorial").addEventListener("click", dismissTutorial);

  document.getElementById("play-game").addEventListener("click", () => {
    ensureAudioContext();
    if (state === "paused") resumeGame();
    else if (state === "won" || state === "gameover") startLevel(levelIndex);
    startBackgroundMusic();
    announceStationWelcome();
    document.body.classList.remove("menu-open");
    mainMenu.classList.add("is-leaving");
    window.setTimeout(() => mainMenu.classList.add("is-hidden"), 560);
    scheduleFrame();
  });

  document.getElementById("back-menu").addEventListener("click", returnToMainMenu);

  const menuPanels = {
    settings: {
      title: "A few preferences",
      content: `<div class="settings-list">
        <label class="setting-row"><span><strong>Animated scenery</strong><small>Train, drifting clouds, and twinkling sky</small></span><input id="motion-setting" type="checkbox" checked></label>
        <div class="audio-settings" aria-label="Sound volume controls">
          <label class="audio-setting"><span><strong>Background music</strong><output id="music-volume-value">${audioVolumes.music}%</output></span><input data-audio-volume="music" type="range" min="0" max="100" value="${audioVolumes.music}" aria-label="Background music volume"></label>
          <label class="audio-setting"><span><strong>Train sounds</strong><output id="train-volume-value">${audioVolumes.train}%</output></span><input data-audio-volume="train" type="range" min="0" max="100" value="${audioVolumes.train}" aria-label="Train sound volume"></label>
          <label class="audio-setting"><span><strong>Station announcements</strong><output id="announcements-volume-value">${audioVolumes.announcements}%</output></span><input data-audio-volume="announcements" type="range" min="0" max="100" value="${audioVolumes.announcements}" aria-label="Announcement volume"></label>
          <label class="audio-setting"><span><strong>Signals &amp; buttons</strong><output id="interface-volume-value">${audioVolumes.interface}%</output></span><input data-audio-volume="interface" type="range" min="0" max="100" value="${audioVolumes.interface}" aria-label="Signal and button sound volume"></label>
        </div>
        <p>Volume settings are saved on this device. Press H or tap the horn button while driving.</p>
      </div>`
    },
    credits: {
      title: "Made for the journey",
      content: `<p class="credits-note">Platform Express is a little original canvas game about taking the scenic route. Built with HTML, CSS, and JavaScript — all aboard, no rush.</p><p>Thank you for playing. May your tickets be shiny and your connections easy.</p>`
    }
  };

  document.querySelectorAll("[data-panel]").forEach(button => {
    button.addEventListener("click", () => {
      if (button.dataset.panel === "instructions") {
        openInstructionGuide(false);
        return;
      }
      const panel = menuPanels[button.dataset.panel];
      dialogTitle.textContent = panel.title;
      dialogBody.innerHTML = panel.content;
      menuDialog.showModal();
      const motionSetting = document.getElementById("motion-setting");
      if (motionSetting) {
        motionSetting.checked = !document.body.classList.contains("motion-off");
        motionSetting.addEventListener("change", () => {
          document.body.classList.toggle("motion-off", !motionSetting.checked);
        });
      }
      document.querySelectorAll("[data-audio-volume]").forEach(input => {
        input.addEventListener("input", () => {
          const group = input.dataset.audioVolume;
          setAudioVolume(group, input.value);
          document.getElementById(`${group}-volume-value`).textContent = `${input.value}%`;
          if (group === "music" && Number(input.value) > 0 && !document.body.classList.contains("menu-open")) {
            startBackgroundMusic();
          }
        });
      });
    });
  });

  document.getElementById("dialog-close").addEventListener("click", () => menuDialog.close());
  menuDialog.addEventListener("close", () => {
    if (resumeAfterGuide && state === "paused") resumeGame();
    resumeAfterGuide = false;
  });
  menuDialog.addEventListener("click", event => {
    if (event.target === menuDialog) menuDialog.close();
  });

  document.addEventListener("click", event => {
    const button = event.target.closest?.("button");
    if (!button || button.id === "horn-button" || button.matches("[data-control]")) return;
    playButtonSound();
  });

  touchButtons.forEach(button => {
    const control = button.dataset.control;
    const press = event => {
      event.preventDefault();
      if (control === "jump") {
        if (!keys.jump) jumpQueued = true;
        keys.jump = true;
      } else keys[control] = true;
      button.setPointerCapture?.(event.pointerId);
    };
    const release = event => {
      event.preventDefault();
      if (control === "jump") keys.jump = false;
      else keys[control] = false;
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  function update(dt) {
    if (document.body.classList.contains("menu-open") || state !== "playing") return;
    gameElapsedMs += dt * 16.67;
    updateTrain(dt);
    updateSmokeParticles(dt * 16.67);
    updateEngineSound();
    updateDriveDisplay();
    if (Math.floor((gameElapsedMs + safetyPenaltyMinutes * GAME_MINUTE_MS) / 1000) !== lastHudSecond) {
      updateHud();
    }
    const previousBottom = player.y + PLAYER_H;
    const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.vx = move * 3.3;
    if (move) player.facing = move;
    if (jumpQueued && player.grounded) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
    }
    jumpQueued = false;
    player.x = Math.max(0, Math.min(level.width - PLAYER_W, player.x + player.vx * dt));
    player.vy = Math.min(14, player.vy + GRAVITY * dt);
    player.y += player.vy * dt;
    player.grounded = false;

    for (const platform of playerSurfaces) {
      const overlapsX = player.x + PLAYER_W > platform.x && player.x < platform.x + platform.w;
      const crossedTop = previousBottom <= platform.y && player.y + PLAYER_H >= platform.y;
      if (player.vy >= 0 && overlapsX && crossedTop) {
        player.y = platform.y - PLAYER_H;
        player.vy = 0;
        player.grounded = true;
      }
    }

    for (const ticket of tickets) {
      if (ticket.collected) continue;
      if (Math.abs(player.x + PLAYER_W / 2 - ticket.x) < 25 && Math.abs(player.y + PLAYER_H / 2 - ticket.y) < 31) {
        ticket.collected = true;
        updateCounter();
      }
    }

    const collectedAll = tickets.every(ticket => ticket.collected);
    const trainMotion = getTrainMotion();
    if (player.x + PLAYER_W >= trainStopX + 25) {
      player.x = trainStopX - PLAYER_W - 4;
      if (trainMotion.waiting) {
        message.textContent = trainMotion.waiting === "RED SIGNAL"
          ? "Red signal — waiting for a safe route."
          : trainMotion.waiting.startsWith("COLLISION RISK")
            ? "Collision risk detected — train held safely. A schedule penalty was applied."
            : "The next track block is occupied — the train is holding safely. A schedule penalty was applied.";
      } else if (trainMotion.progress < 1) {
        message.textContent = trainMotion.braking > .15
          ? "The train is braking — please stand behind the line."
          : trainVelocity > 1 ? "Your train is approaching. Hang on!" : "The train is waiting for the driver.";
      } else if (collectedAll) {
        playerAtTrain = true;
        const remainingDepartures = getTrafficMotions().filter(traffic => traffic.parked || traffic.active).length;
        if (level.objective.requireDepartures && remainingDepartures > 0) {
          message.textContent = `Train is ready. Wait for ${remainingDepartures} scheduled departure${remainingDepartures === 1 ? "" : "s"} to clear.`;
        } else {
          message.textContent = "Train ready. Completing the station objective…";
        }
      } else {
        message.textContent = "The train is waiting — find every ticket first!";
      }
    } else if (collectedAll) {
      message.textContent = "Tickets collected! Head right to board the train.";
    } else {
      message.textContent = "Collect every ticket, then hop aboard!";
    }

    cameraX = Math.max(0, Math.min(level.width - WIDTH, player.x - WIDTH * 0.38));
  }

  function updateSmokeParticles(deltaMs) {
    const deltaSeconds = Math.min(50, Math.max(0, deltaMs)) / 1000;
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const particle = smokeParticles[i];
      particle.life -= deltaSeconds;
      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;
      particle.vy -= 7 * deltaSeconds;
      if (particle.life <= 0) smokeParticles.splice(i, 1);
    }

    const effectsDisabled = prefersReducedMotion || document.body.classList.contains("motion-off");
    const sources = [];
    if (!effectsDisabled && !trainArrived && trainVelocity > 45) {
      const facingLeft = level.train.direction < 0;
      sources.push({
        x: trainPosition + (facingLeft ? TRAIN_WIDTH * .76 : TRAIN_WIDTH * .24),
        y: getTrainTrackY(trainPosition) - 124,
        direction: level.train.direction
      });
    }
    if (!effectsDisabled) {
      for (const traffic of getTrafficMotions()) {
        if (!traffic.active || traffic.parked) continue;
        const trackY = getRouteTrackY(traffic.x, traffic.width, traffic.route, traffic.direction, traffic.junctions);
        sources.push({ x: traffic.x + traffic.width * .55, y: trackY - 72, direction: traffic.direction });
      }
    }

    if (sources.length) {
      smokeEmissionMs += deltaMs;
      while (smokeEmissionMs >= 75) {
        for (const source of sources) {
          if (smokeParticles.length >= 110) break;
          const life = .75 + Math.random() * .55;
          smokeParticles.push({
            x: source.x + (Math.random() - .5) * 9,
            y: source.y + (Math.random() - .5) * 5,
            vx: -source.direction * (10 + Math.random() * 18) + (Math.random() - .5) * 9,
            vy: -(12 + Math.random() * 22),
            size: 3 + Math.random() * 4,
            alpha: .2 + Math.random() * .15,
            life,
            maxLife: life
          });
        }
        smokeEmissionMs -= 75;
      }
    } else {
      smokeEmissionMs = 0;
    }
  }

  function drawSmokeParticles() {
    if (!smokeParticles.length) return;
    ctx.save();
    ctx.shadowColor = "#dce7e8";
    ctx.shadowBlur = 7;
    for (const particle of smokeParticles) {
      const lifeRatio = particle.life / particle.maxLife;
      ctx.globalAlpha = particle.alpha * lifeRatio;
      ctx.fillStyle = "#dce7e8";
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * (1.15 - lifeRatio * .25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function roundedRect(x, y, width, height, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function drawBackground() {
    const night = levelIndex === 2;
    const sky = getCanvasGradient(`sky-${levelIndex}`, () => {
      const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      gradient.addColorStop(0, level.sky);
      gradient.addColorStop(1, levelIndex === 0 ? "#f5e6bf" : levelIndex === 1 ? "#b9dbe0" : "#63749a");
      return gradient;
    });
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (night) {
      const auroraShift = (elapsed / 90) % (WIDTH + 280);
      ctx.globalAlpha = .23;
      ctx.fillStyle = "#83d1c5";
      ctx.beginPath();
      ctx.moveTo(-180, 190);
      ctx.quadraticCurveTo(180 + auroraShift * .35, 40, 470, 160);
      ctx.quadraticCurveTo(720 + auroraShift * .2, 255, 1040, 105);
      ctx.lineTo(1040, 165);
      ctx.quadraticCurveTo(700 + auroraShift * .2, 310, 420, 210);
      ctx.quadraticCurveTo(120 + auroraShift * .35, 95, -180, 245);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 38; i++) {
        const x = (i * 173 + 37) % WIDTH;
        const y = (i * 71 + 25) % 205;
        const twinkle = .55 + Math.sin(elapsed / 260 + i * 5) * .35;
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = i % 4 === 0 ? "#ffe8a6" : "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, i % 5 === 0 ? 2 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const moonGlow = getCanvasGradient("moon-glow", () => {
        const gradient = ctx.createRadialGradient(790, 92, 12, 790, 92, 100);
        gradient.addColorStop(0, "#fff1bd38");
        gradient.addColorStop(1, "#fff1bd00");
        return gradient;
      });
      ctx.fillStyle = moonGlow;
      ctx.fillRect(680, 0, 220, 210);
      ctx.fillStyle = "#fff1bd";
      ctx.beginPath();
      ctx.arc(790, 92, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#303e68";
      ctx.beginPath();
      ctx.arc(803, 82, 27, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const drift = ((elapsed / 35 + i * 95) % (WIDTH + 120)) - 60;
        ctx.fillStyle = "#dce8f04d";
        ctx.beginPath();
        ctx.arc(drift, 60 + i * 37, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (levelIndex === 0) {
      const offset = cameraX * .18;
      const cloudDrift = elapsed / 90;
      for (let i = 0; i < 4; i++) {
        const x = ((i * 285 + cloudDrift - offset) % (WIDTH + 180)) - 90;
        const y = 82 + (i % 2) * 44;
        ctx.fillStyle = "#fff8e18c";
        ctx.beginPath();
        ctx.ellipse(x, y, 34, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(x - 15, y + 3, 19, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(x + 16, y + 3, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const skylineOffset = cameraX * .25;
      for (let i = 0; i < 10; i++) {
        const x = ((i * 132 - skylineOffset) % (WIDTH + 180)) - 80;
        const h = 73 + (i * 37 % 80);
        const color = i % 2 ? "#b8d5ca" : "#a9cdbf";
        ctx.fillStyle = color;
        ctx.fillRect(x, FLOOR - h - 20, 96, h);
        ctx.fillStyle = "#f4e3ba";
        for (let wx = x + 12; wx < x + 85; wx += 22) {
          for (let wy = FLOOR - h - 8; wy < FLOOR - 34; wy += 23) {
            ctx.globalAlpha = .48 + Math.sin(elapsed / 800 + wx) * .12;
            ctx.fillRect(wx, wy, 8, 10);
          }
        }
        ctx.globalAlpha = 1;
      }
    } else {
      const water = getCanvasGradient("harbor-water", () => {
        const gradient = ctx.createLinearGradient(0, 285, 0, HEIGHT);
        gradient.addColorStop(0, "#6eabb7");
        gradient.addColorStop(1, "#356d83");
        return gradient;
      });
      ctx.fillStyle = water;
      ctx.fillRect(0, 285, WIDTH, HEIGHT - 285);
      ctx.fillStyle = "#9abeb3";
      ctx.beginPath();
      ctx.moveTo(0, 329);
      ctx.quadraticCurveTo(170, 270, 310, 325);
      ctx.quadraticCurveTo(475, 280, 630, 326);
      ctx.quadraticCurveTo(810, 268, 960, 321);
      ctx.lineTo(960, 355);
      ctx.lineTo(0, 355);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const waveX = ((i * 151 - elapsed / 28) % (WIDTH + 100) + WIDTH + 100) % (WIDTH + 100) - 50;
        const waveY = 350 + i % 4 * 23;
        ctx.strokeStyle = i % 2 ? "#c5e1d56e" : "#e3d5ad70";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(waveX, waveY);
        ctx.quadraticCurveTo(waveX + 20, waveY - 5, waveX + 42, waveY);
        ctx.quadraticCurveTo(waveX + 61, waveY + 4, waveX + 82, waveY - 1);
        ctx.stroke();
      }
      const boatX = ((elapsed / 45 - cameraX * .12) % (WIDTH + 170) + WIDTH + 170) % (WIDTH + 170) - 85;
      const boatBob = Math.sin(elapsed / 300 + boatX) * 2;
      ctx.fillStyle = "#3e5a69";
      ctx.beginPath();
      ctx.moveTo(boatX, 342 + boatBob);
      ctx.lineTo(boatX + 83, 342 + boatBob);
      ctx.lineTo(boatX + 69, 354 + boatBob);
      ctx.lineTo(boatX + 12, 354 + boatBob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2dbac";
      ctx.fillRect(boatX + 25, 326 + boatBob, 32, 16);
      ctx.fillStyle = "#e5f2e9";
      ctx.fillRect(boatX + 30, 329 + boatBob, 8, 6);
      ctx.fillRect(boatX + 43, 329 + boatBob, 8, 6);
    }

    if (night) {
      ctx.fillStyle = "#202d46";
      for (let layer = 0; layer < 3; layer++) {
        const color = ["#34445f", "#293b57", "#21334b"][layer];
        ctx.fillStyle = color;
        const baseY = 296 + layer * 24;
        const shift = cameraX * (.08 + layer * .05);
        for (let i = -1; i < 5; i++) {
          const x = i * 270 - (shift % 270);
          ctx.beginPath();
          ctx.moveTo(x, baseY);
          ctx.lineTo(x + 105, baseY - 115 - (i % 2) * 23);
          ctx.lineTo(x + 198, baseY);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Platform sign
    const signX = 32 - cameraX * 0.5;
    roundedRect(signX, 102, 182, 63, 8, "#fffdf2");
    roundedRect(signX + 7, 109, 168, 48, 5, night ? "#313e61" : "#2e6370");
    ctx.fillStyle = night ? "#ffe7ad" : "#e9f5d9";
    ctx.font = "600 12px 'DM Sans', sans-serif";
    ctx.fillText(levelIndex === 0 ? "CITY PLATFORM" : levelIndex === 1 ? "HARBOR LINE" : "MOONLIGHT LINE", signX + 18, 130);
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText("NEXT TRAIN  →", signX + 18, 147);
    roundedRect(signX + 18, 165, 7, FLOOR - 165, 3, "#718c88");
    roundedRect(signX + 190, 165, 7, FLOOR - 165, 3, "#718c88");
  }

  function drawStation() {
    const night = levelIndex === 2;
    const ground = levelIndex === 0 ? "#554f4b" : levelIndex === 1 ? "#475b60" : "#29364f";
    const platform = levelIndex === 0 ? "#d3d0c0" : levelIndex === 1 ? "#9aa59a" : "#48536a";
    const platformEdge = levelIndex === 0 ? "#f1d7a1" : levelIndex === 1 ? "#d9b36f" : "#c5a77c";
    ctx.fillStyle = ground;
    ctx.fillRect(0, FLOOR + 28, level.width, HEIGHT - FLOOR - 28);
    ctx.fillStyle = levelIndex === 1 ? "#52686a" : night ? "#39445b" : "#716a5f";
    for (let x = 0; x < level.width; x += 40) {
      ctx.fillRect(x, FLOOR + 29, 22, HEIGHT - FLOOR - 29);
      ctx.fillStyle = levelIndex === 1 ? "#77877c" : night ? "#657083" : "#8a8171";
      ctx.fillRect(x + 2, FLOOR + 31, 2, HEIGHT - FLOOR - 31);
      ctx.fillStyle = levelIndex === 1 ? "#52686a" : night ? "#39445b" : "#716a5f";
    }

    ctx.fillStyle = platform;
    ctx.fillRect(0, FLOOR, level.width, 29);
    ctx.fillStyle = platformEdge;
    ctx.fillRect(0, FLOOR, level.width, 5);
    ctx.fillStyle = levelIndex === 1 ? "#80674e" : night ? "#907c65" : "#bdad8e";
    for (let x = 0; x < level.width; x += 54) {
      ctx.fillRect(x, FLOOR + 7, 1, 21);
      ctx.fillStyle = levelIndex === 1 ? "#b9b3a0" : night ? "#647087" : "#e0dccd";
      ctx.fillRect(x + 2, FLOOR + 8, 49, 18);
      ctx.fillStyle = levelIndex === 1 ? "#80674e" : night ? "#907c65" : "#bdad8e";
    }
    ctx.fillStyle = levelIndex === 1 ? "#f1c276" : night ? "#f0ca82" : "#f4c66d";
    ctx.fillRect(0, FLOOR + 6, level.width, 3);
    for (let x = 8; x < level.width; x += 35) {
      ctx.fillStyle = levelIndex === 1 ? "#667878" : night ? "#5d6270" : "#c2a979";
      ctx.fillRect(x, FLOOR + 10, 14, 3);
    }

    for (let x = 90; x < level.width - 210; x += 270) {
      const benchBase = levelIndex === 1 ? "#526c70" : night ? "#655a56" : "#8d7465";
      const benchSeat = levelIndex === 1 ? "#c28b61" : night ? "#937b68" : "#d5a77e";
      roundedRect(x, FLOOR - 20, 72, 10, 4, benchBase);
      roundedRect(x + 5, FLOOR - 31, 62, 15, 5, benchSeat);
      roundedRect(x + 11, FLOOR - 16, 5, 16, 2, "#6f6256");
      roundedRect(x + 57, FLOOR - 16, 5, 16, 2, "#6f6256");
      ctx.fillStyle = levelIndex === 1 ? "#d5a977" : night ? "#91a17d" : "#5ba48d";
      ctx.beginPath();
      ctx.arc(x + 34, FLOOR - 39 + Math.sin(elapsed / 220 + x) * 2, 8, Math.PI, 0);
      ctx.fill();
    }

    drawPlatformMarkers();

    for (const platform of level.platforms) {
      const platformColor = levelIndex === 0 ? "#acb4aa" : levelIndex === 1 ? "#789096" : "#667189";
      roundedRect(platform.x, platform.y, platform.w, HEIGHT - platform.y, 3, platformColor);
      ctx.fillStyle = level.accent;
      ctx.fillRect(platform.x, platform.y, platform.w, 7);
      if (levelIndex === 1) {
        ctx.fillStyle = "#e7d6b0";
        for (let plankX = platform.x + 8; plankX < platform.x + platform.w; plankX += 22) {
          ctx.fillRect(plankX, platform.y + 12, 2, HEIGHT - platform.y - 12);
        }
      } else if (night) {
        ctx.fillStyle = "#d8dced78";
        ctx.fillRect(platform.x + 8, platform.y + 12, platform.w - 16, 2);
      }
    }

    drawTrackNetwork();
    drawPlatformLights();
    drawSignals();
  }

  function drawPlatformMarkers() {
    const night = levelIndex === 2;
    for (const platform of level.railway.platforms) {
      const activeRoute = platform.id === currentPlatformId;
      const signX = platform.x;
      const signY = FLOOR - 112;
      const boardColor = activeRoute ? level.accent
        : levelIndex === 0 ? "#54716f" : levelIndex === 1 ? "#527b83" : "#526078";
      const signFrame = levelIndex === 1 ? "#c39768" : night ? "#9b907e" : "#d6c39f";
      roundedRect(signX, signY, 126, 35, 6, signFrame);
      roundedRect(signX + 3, signY + 3, 120, 29, 4, boardColor);
      ctx.fillStyle = "#fff4d8";
      ctx.font = "600 7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${platform.id}  ·  ${platform.track}`, signX + 63, signY + 13);
      ctx.font = "500 7px 'DM Sans', sans-serif";
      ctx.fillText(platform.label, signX + 63, signY + 25);
      ctx.textAlign = "start";
      const postColor = levelIndex === 1 ? "#80674e" : night ? "#998d79" : "#77877b";
      roundedRect(signX + 6, signY + 35, 5, FLOOR - signY - 35, 2, postColor);
      roundedRect(signX + 115, signY + 35, 5, FLOOR - signY - 35, 2, postColor);
    }
  }

  function drawTrackNetwork() {
    const night = levelIndex === 2;
    const tieColor = levelIndex === 1 ? "#80674e" : night ? "#b6a98d" : "#8d8170";
    const tieHighlight = levelIndex === 1 ? "#c39a6a" : night ? "#ded4ba" : "#b8ab94";
    const railColors = levelIndex === 1
      ? ["#d9e3da", "#789098", "#485d65"]
      : night ? ["#e1dfd3", "#89929a", "#485363"] : ["#ebe4d3", "#858783", "#565f60"];
    const occupied = getOccupiedRailBlocks();
    const blockLength = level.railway.blockLength;

    for (const track of level.railway.tracks) {
      for (let block = 0; block * blockLength < level.width; block++) {
        const key = `${track.id}:${block}`;
        const blockX = block * blockLength;
        if (occupied.has(key)) {
          ctx.fillStyle = "#d9574d30";
          ctx.fillRect(blockX, track.y - 12, Math.min(blockLength, level.width - blockX), 24);
        }
        ctx.strokeStyle = "#ffffff24";
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(blockX, track.y - 14);
        ctx.lineTo(blockX, track.y + 14);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (let x = -20; x < level.width + 20; x += 48) {
        ctx.fillStyle = tieColor;
        ctx.fillRect(x, track.y - 9, 10, 19);
        ctx.fillStyle = tieHighlight;
        ctx.fillRect(x + 1, track.y - 8, 2, 16);
      }
      for (const railY of [track.y - 5, track.y + 3]) {
        const rail = getCanvasGradient(`rail-${levelIndex}-${track.id}-${railY}`, () => {
          const gradient = ctx.createLinearGradient(0, railY, 0, railY + 5);
          gradient.addColorStop(0, railColors[0]);
          gradient.addColorStop(.45, railColors[1]);
          gradient.addColorStop(1, railColors[2]);
          return gradient;
        });
        ctx.fillStyle = rail;
        ctx.fillRect(0, railY, level.width, 5);
        ctx.fillStyle = "#ffffff70";
        ctx.fillRect(0, railY, level.width, 1);
      }

      roundedRect(16, track.y - 8, 34, 16, 4, levelIndex === 1 ? "#315360" : "#24394a");
      ctx.fillStyle = "#f4e8d0";
      ctx.font = "600 8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(track.id, 33, track.y + 3);
      ctx.textAlign = "start";
    }

    for (const junction of level.railway.junctions) {
      const from = level.railway.tracks.find(track => track.id === junction.from);
      const to = level.railway.tracks.find(track => track.id === junction.to);
      for (const offset of [-5, 3]) {
        ctx.strokeStyle = levelIndex === 1 ? "#aebbb0" : night ? "#d5cfbd" : "#ddd5c5";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(junction.x - 105, from.y + offset);
        ctx.quadraticCurveTo(junction.x - 25, from.y + offset, junction.x + 52, to.y + offset);
        ctx.lineTo(junction.x + 105, to.y + offset);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      for (let x = junction.x - 95; x < junction.x + 90; x += 25) {
        const progress = (x - (junction.x - 105)) / 210;
        const tieY = from.y + (to.y - from.y) * progress;
        ctx.fillStyle = "#b2a58f";
        ctx.save();
        ctx.translate(x, tieY);
        ctx.rotate(.09);
        ctx.fillRect(0, -9, 8, 19);
        ctx.restore();
      }

      roundedRect(junction.x - 32, Math.min(from.y, to.y) - 25, 64, 17, 4, "#f5e8cb");
      ctx.fillStyle = "#31485a";
      ctx.font = "600 8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${junction.id} ${junction.from}→${junction.to}`, junction.x, Math.min(from.y, to.y) - 13);
    }
    ctx.textAlign = "start";
  }

  function drawTrees() {
    if (levelIndex === 1) {
      for (let x = 110; x < level.width; x += 390) {
        const sway = Math.sin(elapsed / 520 + x) * 3;
        ctx.strokeStyle = "#80674e";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x + 20, FLOOR);
        ctx.quadraticCurveTo(x + 5, FLOOR - 37, x + 24, FLOOR - 76);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#557e72";
        for (let leaf = 0; leaf < 5; leaf++) {
          const angle = -2.7 + leaf * .55;
          ctx.beginPath();
          ctx.moveTo(x + 24, FLOOR - 76);
          ctx.lineTo(x + 24 + Math.cos(angle) * 43 + sway, FLOOR - 76 + Math.sin(angle) * 32);
          ctx.stroke();
        }
        ctx.fillStyle = "#6b9b80";
        ctx.beginPath();
        ctx.arc(x + 25 + sway, FLOOR - 78, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    for (let x = 145; x < level.width; x += levelIndex === 2 ? 300 : 360) {
      const height = 47 + ((x / 360) % 3) * 8;
      if (levelIndex === 2) {
        ctx.fillStyle = "#564e50";
        ctx.fillRect(x + 15, FLOOR - height + 12, 8, height);
        ctx.fillStyle = "#203d45";
        for (let layer = 0; layer < 3; layer++) {
          const peakY = FLOOR - height - 31 + layer * 19;
          const halfWidth = 30 - layer * 3;
          ctx.beginPath();
          ctx.moveTo(x + 19 - halfWidth, peakY + 27);
          ctx.lineTo(x + 19, peakY);
          ctx.lineTo(x + 19 + halfWidth, peakY + 27);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#d9e5e0";
          ctx.beginPath();
          ctx.moveTo(x + 19, peakY);
          ctx.lineTo(x + 19 - 8, peakY + 12);
          ctx.lineTo(x + 19, peakY + 9);
          ctx.lineTo(x + 19 + 8, peakY + 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#203d45";
        }
        continue;
      }

      const wind = Math.sin(elapsed / 700 + x) * 2;
      ctx.fillStyle = "#725d4b";
      ctx.fillRect(x + 15, FLOOR - height + 12, 8, height);
      ctx.fillStyle = "#5a8b70";
      for (const [ox, oy, radius] of [[0, 0, 20], [18, -10, 22], [34, 1, 18], [15, 12, 20]]) {
        ctx.beginPath();
        ctx.arc(x + ox + 15 + wind, FLOOR - height + oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#a8c68b";
      ctx.globalAlpha = .5;
      ctx.beginPath();
      ctx.arc(x + 9, FLOOR - height - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawStationBuildings() {
    if (levelIndex === 0) {
      for (let x = 260; x < level.width; x += 760) {
        roundedRect(x, 247, 308, 208, 8, "#d7c6a5");
        ctx.fillStyle = "#8c6b57";
        ctx.fillRect(x + 8, 247, 292, 12);
        ctx.fillStyle = "#b58967";
        ctx.beginPath();
        ctx.moveTo(x - 15, 249);
        ctx.lineTo(x + 34, 211);
        ctx.lineTo(x + 272, 211);
        ctx.lineTo(x + 322, 249);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 5; i++) {
          const wx = x + 23 + i * 55;
          roundedRect(wx, 278, 39, 61, 14, "#6e7774");
          roundedRect(wx + 4, 282, 31, 52, 11, "#b8d7cb");
          ctx.fillStyle = "#fff0c8";
          ctx.fillRect(wx + 7, 286, 6, 43);
          ctx.fillStyle = "#d7c6a5";
          ctx.fillRect(wx - 1, 341, 41, 5);
        }
        roundedRect(x + 120, 350, 69, 105, 7, "#765747");
        roundedRect(x + 126, 356, 57, 99, 5, "#a8c8bd");
        ctx.fillStyle = "#e7bb72";
        ctx.fillRect(x + 151, 357, 3, 98);
        roundedRect(x + 133, 216, 43, 42, 21, "#f5e8ca");
        ctx.strokeStyle = "#7b6959";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + 154, 237, 16, 0, Math.PI * 2);
        ctx.moveTo(x + 154, 237);
        ctx.lineTo(x + 154, 226);
        ctx.moveTo(x + 154, 237);
        ctx.lineTo(x + 162, 241);
        ctx.stroke();
        ctx.fillStyle = "#315567";
        ctx.font = "600 8px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("CENTRAL DEPOT", x + 154, 269);
        ctx.textAlign = "start";
      }
      return;
    }

    if (levelIndex === 1) {
      for (let x = 245; x < level.width; x += 850) {
        ctx.fillStyle = "#9c8b70";
        ctx.fillRect(x, 276, 335, 179);
        ctx.fillStyle = "#806e5b";
        ctx.beginPath();
        ctx.moveTo(x - 18, 278);
        ctx.lineTo(x + 42, 235);
        ctx.lineTo(x + 287, 235);
        ctx.lineTo(x + 351, 278);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#bb9b70";
        ctx.fillRect(x + 12, 290, 311, 7);
        for (let door = 0; door < 3; door++) {
          const dx = x + 33 + door * 96;
          roundedRect(dx, 330, 69, 125, 5, "#544f4a");
          roundedRect(dx + 5, 335, 59, 115, 3, "#647d7b");
          ctx.fillStyle = "#e9d293";
          ctx.fillRect(dx + 12, 344, 10, 31);
          ctx.fillRect(dx + 38, 344, 10, 31);
          ctx.fillStyle = "#bb9b70";
          ctx.fillRect(dx + 28, 381, 12, 74);
        }
        roundedRect(x + 118, 244, 98, 27, 5, "#426c79");
        ctx.fillStyle = "#edf2d6";
        ctx.font = "600 9px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("HARBOR FREIGHT", x + 167, 262);
        ctx.textAlign = "start";

        const craneX = x + 350;
        ctx.strokeStyle = "#465967";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(craneX, 365);
        ctx.lineTo(craneX, 223);
        ctx.lineTo(craneX + 104, 223);
        ctx.lineTo(craneX + 104, 327);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(craneX + 13, 239);
        ctx.lineTo(craneX + 92, 239);
        ctx.moveTo(craneX + 92, 327);
        ctx.lineTo(craneX + 105, 327);
        ctx.stroke();
        roundedRect(craneX + 86, 319, 31, 17, 3, "#d68d61");
        roundedRect(x + 284, 399, 58, 46, 4, "#b45f4d");
        roundedRect(x + 347, 411, 48, 34, 4, "#5d8290");
      }
      return;
    }

    for (let x = 330; x < level.width; x += 930) {
      ctx.fillStyle = "#53617a";
      ctx.fillRect(x, 280, 350, 175);
      ctx.fillStyle = "#374861";
      ctx.beginPath();
      ctx.moveTo(x - 28, 285);
      ctx.lineTo(x + 48, 215);
      ctx.lineTo(x + 294, 215);
      ctx.lineTo(x + 378, 285);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d2d7ca";
      ctx.beginPath();
      ctx.moveTo(x + 20, 258);
      ctx.lineTo(x + 75, 218);
      ctx.lineTo(x + 88, 231);
      ctx.lineTo(x + 49, 268);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 257, 230);
      ctx.lineTo(x + 291, 216);
      ctx.lineTo(x + 354, 270);
      ctx.lineTo(x + 339, 278);
      ctx.closePath();
      ctx.fill();
      roundedRect(x + 23, 307, 74, 62, 16, "#273b56");
      roundedRect(x + 29, 313, 62, 52, 13, "#edcf92");
      roundedRect(x + 138, 328, 75, 127, 6, "#2c3b52");
      roundedRect(x + 145, 335, 61, 120, 4, "#677c87");
      ctx.fillStyle = "#f4dca8";
      ctx.fillRect(x + 169, 338, 3, 115);
      roundedRect(x + 112, 239, 124, 29, 6, "#293c59");
      ctx.fillStyle = "#f4e6c6";
      ctx.font = "600 8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("NIGHT LINE LODGE", x + 174, 258);
      ctx.textAlign = "start";
      const beaconPulse = .6 + Math.sin(elapsed / 180 + x) * .3;
      ctx.globalAlpha = beaconPulse;
      ctx.fillStyle = "#f5d992";
      ctx.beginPath();
      ctx.arc(x + 174, 228, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawPlatformLights() {
    const night = levelIndex === 2;
    const spacing = levelIndex === 1 ? 390 : night ? 430 : 400;
    const glowColor = levelIndex === 1 ? "154, 228, 213" : "255, 223, 157";
    const glowOpacity = night ? .24 : levelIndex === 1 ? .13 : .09;
    for (let x = 345; x < level.width; x += spacing) {
      const flicker = .86 + Math.sin(elapsed / 470 + x) * .08;
      const glow = ctx.createRadialGradient(x + 3, 270, 2, x + 3, 270, night ? 92 : 64);
      glow.addColorStop(0, `rgba(${glowColor}, ${glowOpacity * flicker})`);
      glow.addColorStop(1, `rgba(${glowColor}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - 72, 205, 150, 155);
      roundedRect(x, 270, 5, FLOOR - 270, 2, levelIndex === 1 ? "#6d8b8d" : night ? "#b1a181" : "#667a7c");
      roundedRect(x - 8, 267, 23, 5, 2, levelIndex === 1 ? "#6d8b8d" : night ? "#b1a181" : "#667a7c");
      roundedRect(x - 12, 263, 31, 8, 4, levelIndex === 1 ? "#315360" : night ? "#3d4c61" : "#516c70");
      ctx.fillStyle = levelIndex === 1
        ? `rgba(174, 245, 224, ${flicker})`
        : night ? `rgba(255, 225, 172, ${flicker})` : `rgba(255, 243, 201, ${flicker})`;
      ctx.beginPath();
      ctx.ellipse(x + 3, 270, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff88";
      ctx.fillRect(x + 2, 276, 1, FLOOR - 278);
    }
  }

  function drawSignals() {
    signalHitAreas = [];
    const reducedMotion = prefersReducedMotion || document.body.classList.contains("motion-off");
    const occupiedRailBlocks = getOccupiedRailBlocks();
    for (const junction of level.railway.junctions) {
      const signalX = junction.x - level.train.direction * 10;
      const aspect = getSignalAspect(junction, occupiedRailBlocks);
      const blocked = aspect === "red";
      const phase = reducedMotion ? .5 : .5 + .5 * Math.sin(elapsed / (blocked ? 310 : 620) + junction.x * .025);
      const pulse = blocked ? .66 + phase * .34 : .72 + phase * .28;
      for (const trackId of [junction.from, junction.to]) {
        const track = level.railway.tracks.find(item => item.id === trackId);
        const green = !blocked;
        const activeColor = green ? "#72e0a0" : "#ff746e";
        const top = track.y - 38;
        signalHitAreas.push({ junctionId: junction.id, x: signalX - 10, y: top - 4, width: 30, height: 45 });
        const glowRadius = green ? 37 : 33;
        const glow = ctx.createRadialGradient(signalX + 5, top + 12, 1, signalX + 5, top + 12, glowRadius);
        glow.addColorStop(0, green ? `rgba(114, 224, 160, ${.34 * pulse})` : `rgba(255, 116, 110, ${.4 * pulse})`);
        glow.addColorStop(.42, green ? `rgba(114, 224, 160, ${.14 * pulse})` : `rgba(255, 116, 110, ${.19 * pulse})`);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(signalX - glowRadius, top - glowRadius + 10, glowRadius * 2, glowRadius * 2);
        roundedRect(signalX, top + 20, 9, track.y - top - 20, 2, "#45515a");
        roundedRect(signalX - 6, top, 21, 38, 5, "#303b45");
        ctx.save();
        ctx.shadowColor = activeColor;
        ctx.shadowBlur = (green ? 13 : 17) * pulse;
        if (blocked) roundedRect(signalX - 3, top + 3, 15, 13, 4, activeColor);
        else roundedRect(signalX - 3, top + 3, 15, 13, 4, "#59494a");
        if (green) roundedRect(signalX - 3, top + 21, 15, 13, 4, activeColor);
        else roundedRect(signalX - 3, top + 21, 15, 13, 4, "#50484b");
        ctx.restore();
        ctx.fillStyle = "#ffffffa8";
        ctx.fillRect(signalX, top + 5, 2, 6);
        ctx.fillRect(signalX, top + 23, 2, 6);
        ctx.fillStyle = trackId === "T2" ? "#e7bf78" : "#9c8e79";
        ctx.fillRect(signalX - 3, track.y - 2, 16, 2);
        if (junction.id === level.railway.junctions[selectedSignalIndex]?.id) {
          ctx.save();
          ctx.strokeStyle = "#fff4c4";
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 2]);
          ctx.strokeRect(signalX - 9, top - 4, 27, 44);
          ctx.restore();
        }
      }
    }
  }

  function drawTrain() {
    const train = level.train;
    const motion = getTrainMotion();
    const x = motion.x;
    const y = getTrainTrackY(x) - 132 + motion.settle * 2;
    const leftFacing = train.direction < 0;
    const front = leftFacing ? x + 9 : x + TRAIN_WIDTH - 9;
    const status = motion.waiting ? motion.waiting : trainArrived ? "AT PLATFORM" : motion.braking > .05 ? "BRAKING" : trainVelocity > 1 ? "IN MOTION" : "AWAITING DRIVER";

    if (motion.speed > 2) {
      ctx.strokeStyle = `${train.roof}88`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const trailY = y + 24 + i * 19;
        const trailX = leftFacing ? x + TRAIN_WIDTH + 8 + ((elapsed / 12 + i * 29) % 46) : x - 8 - ((elapsed / 12 + i * 29) % 46);
        ctx.beginPath();
        ctx.moveTo(trailX, trailY);
        ctx.lineTo(trailX + (leftFacing ? 18 : -18), trailY);
        ctx.stroke();
      }
    }

    roundedRect(x + 17, y, TRAIN_WIDTH - 34, 126, 16, train.body);
    ctx.fillStyle = train.roof;
    ctx.beginPath();
    ctx.moveTo(x + 39, y + 2);
    ctx.lineTo(x + TRAIN_WIDTH - 39, y + 2);
    ctx.lineTo(x + TRAIN_WIDTH - 54, y + 17);
    ctx.lineTo(x + 53, y + 17);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = train.body;
    ctx.beginPath();
    if (leftFacing) {
      ctx.moveTo(x + 42, y + 14);
      ctx.lineTo(x + 17, y + 32);
      ctx.lineTo(x + 4, y + 62);
      ctx.lineTo(x + 19, y + 102);
      ctx.lineTo(x + 47, y + 119);
    } else {
      ctx.moveTo(x + TRAIN_WIDTH - 42, y + 14);
      ctx.lineTo(x + TRAIN_WIDTH - 17, y + 32);
      ctx.lineTo(x + TRAIN_WIDTH - 4, y + 62);
      ctx.lineTo(x + TRAIN_WIDTH - 19, y + 102);
      ctx.lineTo(x + TRAIN_WIDTH - 47, y + 119);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = train.stripe;
    ctx.fillRect(x + 37, y + 22, TRAIN_WIDTH - 74, 7);
    ctx.fillStyle = train.trim;
    ctx.fillRect(x + 31, y + 105, TRAIN_WIDTH - 62, 10);
    ctx.fillStyle = "#ffffff40";
    ctx.fillRect(x + 52, y + 19, TRAIN_WIDTH - 104, 2);

    for (let i = 0; i < 4; i++) {
      const windowX = x + 54 + i * 54;
      roundedRect(windowX, y + 37, 43, 39, 7, train.trim);
      roundedRect(windowX + 3, y + 40, 37, 32, 5, train.window);
      ctx.fillStyle = "#ffffff8c";
      ctx.beginPath();
      ctx.moveTo(windowX + 7, y + 43);
      ctx.lineTo(windowX + 18, y + 43);
      ctx.lineTo(windowX + 8, y + 67);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = train.roof;
      ctx.fillRect(windowX + 20, y + 74, 2, 5);
    }

    const doorX = leftFacing ? x + 48 : x + TRAIN_WIDTH - 78;
    roundedRect(doorX, y + 32, 32, 72, 6, train.trim);
    roundedRect(doorX + 4, y + 36, 24, 40, 4, train.window);
    ctx.fillStyle = train.stripe;
    ctx.fillRect(doorX + 15, y + 36, 2, 40);
    ctx.fillStyle = "#ffffffa8";
    ctx.beginPath();
    ctx.arc(doorX + (leftFacing ? 24 : 8), y + 87, 2, 0, Math.PI * 2);
    ctx.fill();

    const wheelTravel = Math.abs(trainPosition - trainStartPosition) * .09;
    for (let i = 0; i < 4; i++) {
      const wheelX = x + 59 + i * 73;
      ctx.fillStyle = "#283746";
      ctx.beginPath();
      ctx.arc(wheelX, y + 132, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c0baa9";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wheelX, y + 132, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(wheelX, y + 132);
      ctx.rotate(wheelTravel * (leftFacing ? 1 : -1));
      ctx.strokeStyle = "#d8d1bc";
      ctx.lineWidth = 2;
      for (let spoke = 0; spoke < 4; spoke++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(0, -8);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#8d9ba0";
      ctx.beginPath();
      ctx.arc(wheelX, y + 132, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    roundedRect(x + 112, y + 84, 105, 17, 4, train.trim);
    ctx.fillStyle = "#f4ead2";
    ctx.font = "600 9px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(train.id, x + 164, y + 96);
    ctx.fillStyle = train.roof;
    ctx.font = "500 7px 'DM Mono', monospace";
    ctx.fillText(train.style === "moonlight" ? "NIGHT LIMITED" : train.style === "harbor" ? "COASTAL EXPRESS" : "CITY LOCAL", x + 164, y + 29);
    ctx.textAlign = "start";

    const lampPulse = prefersReducedMotion ? 1 : .9 + .1 * Math.sin(elapsed / 380);
    const lampGlow = ctx.createRadialGradient(front, y + 78, 1, front, y + 78, 48);
    lampGlow.addColorStop(0, `rgba(255, 233, 173, ${.65 * lampPulse})`);
    lampGlow.addColorStop(.38, `rgba(255, 220, 145, ${.26 * lampPulse})`);
    lampGlow.addColorStop(1, "#ffe9ad00");
    ctx.fillStyle = lampGlow;
    ctx.fillRect(front - 48, y + 30, 96, 96);
    roundedRect(front - 5, y + 68, 10, 10, 4, "#fff3c9");
    const brakeColor = motion.braking > .05 ? "#ff655d" : "#8e433e";
    roundedRect(leftFacing ? x + TRAIN_WIDTH - 12 : x + 2, y + 91, 8, 10, 3, brakeColor);

    const bannerX = x + TRAIN_WIDTH / 2 - 102;
    roundedRect(bannerX, y - 37, 204, 27, 7, "#1c3143");
    roundedRect(bannerX + 2, y - 35, 200, 23, 5, "#f7edd6");
    ctx.fillStyle = "#345366";
    ctx.font = "600 8px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${leftFacing ? "←" : "→"}  ${Math.round(motion.speed)} KM/H   ·   ${status}`, x + TRAIN_WIDTH / 2, y - 21);
    ctx.textAlign = "start";

  }

  function drawTrafficTrain(traffic) {
    if (!traffic.active) return;
    const trackY = getRouteTrackY(traffic.x, traffic.width, traffic.route, traffic.direction, traffic.junctions);
    const y = trackY - 78;
    const facingLeft = traffic.direction < 0;
    const front = facingLeft ? traffic.x + 5 : traffic.x + traffic.width - 5;

    roundedRect(traffic.x + 8, y, traffic.width - 16, 62, 10, traffic.body);
    ctx.fillStyle = "#e8d2a4";
    ctx.fillRect(traffic.x + 23, y + 7, traffic.width - 46, 5);
    ctx.fillStyle = "#324b5d";
    ctx.fillRect(traffic.x + 17, y + 50, traffic.width - 34, 7);
    for (let i = 0; i < 3; i++) {
      const windowX = traffic.x + 35 + i * 48;
      roundedRect(windowX, y + 16, 37, 26, 5, "#294657");
      roundedRect(windowX + 3, y + 19, 31, 20, 3, "#c4e0d9");
    }
    if (facingLeft) {
      ctx.fillStyle = traffic.body;
      ctx.beginPath();
      ctx.moveTo(traffic.x + 22, y + 3);
      ctx.lineTo(traffic.x + 3, y + 23);
      ctx.lineTo(traffic.x + 8, y + 52);
      ctx.lineTo(traffic.x + 28, y + 60);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = traffic.body;
      ctx.beginPath();
      ctx.moveTo(traffic.x + traffic.width - 22, y + 3);
      ctx.lineTo(traffic.x + traffic.width - 3, y + 23);
      ctx.lineTo(traffic.x + traffic.width - 8, y + 52);
      ctx.lineTo(traffic.x + traffic.width - 28, y + 60);
      ctx.closePath();
      ctx.fill();
    }
    roundedRect(front - 4, y + 38, 8, 8, 3, traffic.parked ? "#ff625d" : "#ffe9ad");
    for (const wheelOffset of [42, 105, 166]) {
      const wheelX = traffic.x + wheelOffset;
      ctx.fillStyle = "#263747";
      ctx.beginPath();
      ctx.arc(wheelX, trackY - 1, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c0baa9";
      ctx.beginPath();
      ctx.arc(wheelX, trackY - 1, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    roundedRect(traffic.x + traffic.width / 2 - 33, y - 19, 66, 15, 4, "#21364a");
    ctx.fillStyle = "#f4ead2";
    ctx.font = "600 7px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${traffic.id} · ${traffic.parked ? "HOLD" : "CLEARING"}`, traffic.x + traffic.width / 2, y - 9);
    ctx.textAlign = "start";
  }

  function drawTickets() {
    for (const ticket of tickets) {
      if (ticket.collected) continue;
      const bob = Math.sin(elapsed / 220 + ticket.x) * 4;
      ctx.save();
      ctx.translate(ticket.x, ticket.y + bob);
      ctx.fillStyle = "#ffc24c";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff4d2";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#edae36";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", 0, 1);
      ctx.restore();
    }
  }

  function drawPlayer() {
    const x = player.x;
    const y = player.y;
    const walk = Math.abs(player.vx) > 0.1 && player.grounded ? Math.sin(elapsed / 55) * 3 : 0;
    ctx.fillStyle = "#263d50";
    ctx.beginPath();
    ctx.ellipse(x + PLAYER_W / 2, y + PLAYER_H + 2, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    roundedRect(x + 4, y + 15, 21, 24, 7, "#3aa98f");
    roundedRect(x + 5, y + 35, 7, 9 + walk, 3, "#344b60");
    roundedRect(x + 17, y + 35, 7, 9 - walk, 3, "#344b60");
    ctx.fillStyle = "#efb98e";
    ctx.beginPath();
    ctx.arc(x + 14, y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#32495b";
    ctx.beginPath();
    ctx.arc(x + 14, y + 8, 10, Math.PI, Math.PI * 2);
    ctx.fill();
    roundedRect(x + (player.facing > 0 ? 2 : 4), y + 15, 22, 6, 3, "#f1b34d");
    ctx.fillStyle = "#28465b";
    ctx.beginPath();
    ctx.arc(x + 17 + player.facing * 2, y + 10, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    ctx.save();
    ctx.translate(-cameraX, 0);
    drawStationBuildings();
    drawTrees();
    drawStation();
    for (const traffic of getTrafficMotions()) drawTrafficTrain(traffic);
    drawTrain();
    drawSmokeParticles();
    drawTickets();
    drawPlayer();
    ctx.restore();
  }

  function scheduleFrame() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(frame);
  }

  function frame(time) {
    framePending = false;
    if (document.body.classList.contains("menu-open") || state !== "playing") {
      lastTime = 0;
      return;
    }
    const frameDeltaMs = lastTime ? Math.max(0, time - lastTime) : 0;
    const dt = Math.min(2, frameDeltaMs / 16.67);
    lastTime = time;
    if (!prefersReducedMotion && !document.body.classList.contains("motion-off")) {
      elapsed += Math.min(frameDeltaMs, 33.34);
    }
    update(dt);
    updateScheduleProgress();
    const scheduleMs = getEffectiveScheduleMs();
    if (Math.floor(scheduleMs / GAME_MINUTE_MS) !== lastScheduleMinute ||
      scheduleMs - lastScheduleRefreshMs >= 250) updateScheduleTimes();
    draw();
    scheduleFrame();
  }

  startLevel(0);
})();
