const COLS = 9;
const ROWS = 15;
const CELL = 64;
const OUTER_MARGIN = CELL;
const BOARD_X = 100;
const BOARD_Y = 100;
const FRAME_X = BOARD_X - OUTER_MARGIN;
const FRAME_Y = BOARD_Y - OUTER_MARGIN;
const FRAME_WIDTH = COLS * CELL + OUTER_MARGIN * 2;
const FRAME_HEIGHT = ROWS * CELL + OUTER_MARGIN * 2;
const ORGANIC_FRAME_THICKNESS = CELL;
const FALL_INTERVAL = 820;
const FOOD_FALL_INTERVAL = 90;
const SOFT_DROP_INTERVAL = 95;
const EXIT_COLUMNS = [3, 4, 5];
const SPAWN_COLUMNS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const PIECE_SPAWN_COL = 4;
const BONE_SPAWN_WEIGHT = 12;
const FOOD_BURST_TRIGGER = 6;
const FOOD_BURST_MIN = 3;
const FOOD_BURST_MAX = 4;
const BONE_SAFE_ZONE = {
  colStart: Math.floor(COLS / 2) - 1,
  colEnd: Math.floor(COLS / 2) + 1,
  rowStart: 0,
  rowEnd: 5,
};
const BOSS1_SPAWN_ZONE = {
  colStart: 1,
  colEnd: 3,
  rowStart: 4,
  rowEnd: 8,
};
const BOSS_FLASH_MS = 220;
const BOSS_DEFS = {
  3: {
    id: "boss1",
    width: 5,
    height: 4,
    occupiedCells: [
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 4, y: 0 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 4, y: 2 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 4, y: 3 },
    ],
    ports: {
      upper: { x: 2, y: 0, side: "up" },
      lower: { x: 0, y: 2, side: "down" },
    },
    entryPortKeys: ["upper"],
    exitPortKeys: ["lower"],
    entryGroups: [[
      { side: "left", col: 0, row: 2 },
      { side: "left", col: 0, row: 3 },
      { side: "right", col: COLS - 1, row: 2 },
      { side: "right", col: COLS - 1, row: 3 },
    ]],
    spawnZone: BOSS1_SPAWN_ZONE,
    dullKey: "Aboss1",
    vividKey: "boss1",
    flashKey: "Lboss1",
    slowSpeedMultiplier: 2,
    normalSpeedAtConnections: 2,
    winSpeedMultiplier: 1,
    objectiveText: "Conecta el estomago con el trasero",
    completionText: "El estomago quedo conectado. Continua para pasar al siguiente nivel.",
  },
  6: {
    id: "boss2",
    width: 4,
    height: 6,
    occupiedCells: [
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 0, y: 3 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 0, y: 4 },
      { x: 1, y: 4 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
      { x: 0, y: 5 },
      { x: 1, y: 5 },
      { x: 2, y: 5 },
      { x: 3, y: 5 },
    ],
    ports: {
      upperLeft: { x: 1, y: 0, side: "left" },
      upperRight: { x: 2, y: 0, side: "right" },
      lower: { x: 1, y: 5, side: "down" },
    },
    entryPortKeys: ["upperLeft", "upperRight"],
    exitPortKeys: ["lower"],
    entryGroups: [
      [
        { side: "left", col: 0, row: 3 },
        { side: "left", col: 0, row: 4 },
        { side: "left", col: 0, row: 5 },
      ],
      [
        { side: "right", col: COLS - 1, row: 3 },
        { side: "right", col: COLS - 1, row: 4 },
        { side: "right", col: COLS - 1, row: 5 },
      ],
    ],
    spawnZone: BOSS1_SPAWN_ZONE,
    dullKey: "Aboss2",
    vividKey: "boss2",
    flashKey: "Lboss2",
    slowSpeedMultiplier: 2,
    normalSpeedAtConnections: 2,
    winSpeedMultiplier: 0.55,
    objectiveText: "Conecta el corazon con las venas y el Riñon",
    completionText: "El corazon quedo conectado. Continua para pasar al siguiente nivel.",
  },
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const cabinet = document.querySelector(".cabinet");
const topBar = document.getElementById("topBar");
const playfieldWrap = document.getElementById("playfieldWrap");
const controlsBar = document.getElementById("controlsBar");
const nextPieceCanvas = document.getElementById("nextPieceCanvas");
const nextPieceCtx = nextPieceCanvas.getContext("2d");
const savedPieceCanvas = document.getElementById("savedPieceCanvas");
const savedPieceCtx = savedPieceCanvas.getContext("2d");
const frontUi = document.getElementById("frontUi");
const uiFrameCanvas = document.getElementById("uiFrameCanvas");
const uiFrameCtx = uiFrameCanvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const levelScreen = document.getElementById("levelScreen");
const musicToggleButton = document.getElementById("musicToggleButton");
const playButton = document.getElementById("playButton");
const highscoresButton = document.getElementById("highscoresButton");
const playerNameInput = document.getElementById("playerNameInput");
const levelGrid = document.getElementById("levelGrid");
const backToMenuButton = document.getElementById("backToMenuButton");

const scoreValue = document.getElementById("scoreValue");
const timerValue = document.getElementById("timerValue");
const pauseLevel = document.getElementById("pauseLevel");
const moveLeftButton = document.getElementById("moveLeft");
const moveRightButton = document.getElementById("moveRight");
const moveDownButton = document.getElementById("moveDown");
const savePieceButton = document.getElementById("savePiece");
const rotateButton = document.getElementById("rotatePiece");
const pauseButton = document.getElementById("pauseButton");
const pauseIcon = document.getElementById("pauseIcon");
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalPrimary = document.getElementById("modalPrimary");
const modalSecondary = document.getElementById("modalSecondary");
const modalTertiary = document.getElementById("modalTertiary");

const imagePaths = {
  bg: "./bg.png",
  tubo: "./tubo.png",
  codo: "./codo.png",
  hueso1: "./hueso1.png",
  hueso2: "./hueso2.png",
  hueso3: "./hueso3.png",
  comida1: "./comida1.png",
  comida2: "./comida2.png",
  comida3: "./comida3.png",
};

const optionalImagePaths = {
  bg2: "./bg2.png",
  bg3: "./bg3.png",
  colesterol_1: "./colesterol_1.png",
  colesterol_2: "./colesterol_2.png",
  colesterol_3: "./colesterol_3.png",
  globulo_rojo: "./globulo_rojo.png",
  globulo_blanco: "./globulo_blanco.png",
  energy: "./energy.png",
};

const animatedSpritePaths = {
  tubo: [
    "./tubo_f01.png",
    "./tubo_f02.png",
    "./tubo_f03.png",
    "./tubo_f04.png",
  ],
  codo: [
    "./codo_f01.png",
    "./codo_f02.png",
    "./codo_f03.png",
    "./codo_f04.png",
  ],
  inicio: [
    "./inicio_f01.png",
    "./inicio_f02.png",
    "./inicio_f03.png",
    "./inicio_f04.png",
  ],
  marco: [
    "./marco_f01.png",
    "./marco_f02.png",
    "./marco_f03.png",
    "./marco_f04.png",
  ],
};

const optionalAnimatedSpritePaths = {
  "2marco": [
    "./2marco_f01.png",
    "./2marco_f02.png",
    "./2marco_f03.png",
    "./2marco_f04.png",
  ],
  vena: [
    "./vena_f01.png",
    "./vena_f02.png",
    "./vena_f03.png",
    "./vena_f04.png",
  ],
  vodo: [
    "./vodo_f01.png",
    "./vodo_f02.png",
    "./vodo_f03.png",
    "./vodo_f04.png",
  ],
  vinicio: [
    "./vinicio_f01.png",
    "./vinicio_f02.png",
    "./vinicio_f03.png",
    "./vinicio_f04.png",
  ],
  "3tubo": [
    "./3tubo_f01.png",
    "./3tubo_f02.png",
    "./3tubo_f03.png",
    "./3tubo_f04.png",
  ],
  "3codo": [
    "./3codo_f01.png",
    "./3codo_f02.png",
    "./3codo_f03.png",
    "./3codo_f04.png",
  ],
  "3inicio": [
    "./3inicio_f01.png",
    "./3inicio_f02.png",
    "./3inicio_f03.png",
    "./3inicio_f04.png",
  ],
  "1tumor": [
    "./1tumor_f01.png",
    "./1tumor_f02.png",
    "./1tumor_f03.png",
    "./1tumor_f04.png",
  ],
  "2tumor": [
    "./2tumor_f01.png",
    "./2tumor_f02.png",
    "./2tumor_f03.png",
    "./2tumor_f04.png",
  ],
  boss1: [
    "./boss1_f01.png",
    "./boss1_f02.png",
    "./boss1_f03.png",
    "./boss1_f04.png",
  ],
  Aboss1: [
    "./Aboss1_f01.png",
    "./Aboss1_f02.png",
    "./Aboss1_f03.png",
    "./Aboss1_f04.png",
  ],
  Lboss1: [
    "./Lboss1_f01.png",
    "./Lboss1_f02.png",
    "./Lboss1_f03.png",
    "./Lboss1_f04.png",
  ],
  boss2: [
    "./boss2_f01.png",
    "./boss2_f02.png",
    "./boss2_f03.png",
    "./boss2_f04.png",
  ],
  Aboss2: [
    "./Aboss2_f01.png",
    "./Aboss2_f02.png",
    "./Aboss2_f03.png",
    "./Aboss2_f04.png",
  ],
  Lboss2: [
    "./Lboss2_f01.png",
    "./Lboss2_f02.png",
    "./Lboss2_f03.png",
    "./Lboss2_f04.png",
  ],
};

const ANIMATION_FRAME_MS = 140;

const soundPaths = {
  coin: "./coin.wav",
  explosion: "./explosion.wav",
  music0: "./music0.mp3",
  music1: "./music1.mp3",
  music2: "./music2.mp3",
  music3: "./music3.mp3",
  music4: "./music4.mp3",
  music5: "./music5.mp3",
  music6: "./music6.mp3",
  music7: "./music7.mp3",
  music8: "./music8.mp3",
  music9: "./music9.mp3",
  music10: "./music10.mp3",
};

const PROFILE_STORAGE_KEY = "cirugia-bartiana-profile";
const AUDIO_MUTED_STORAGE_KEY = "cirugia-bartiana-audio-muted";
const MAX_SELECTABLE_LEVEL = 10;
const MAX_VISIBLE_LEVEL = 9;
const TUMOR_GROW_MS = 420;

const images = {};
const animatedImages = {
  tubo: [],
  codo: [],
  inicio: [],
  marco: [],
};
const sounds = createSounds();

const pieceTemplates = [
  { kind: "tubo", label: "Tubo", maxRotation: 2, score: 6, weight: 18 },
  { kind: "codo", label: "Codo", maxRotation: 4, score: 8, weight: 18 },
  { kind: "tubo1", label: "Tubo 1", maxRotation: 2, score: 8, weight: 18 },
  { kind: "tubo4", label: "Tubo 4", maxRotation: 4, score: 12, weight: 18 },
  { kind: "tubo5", label: "Tubo 5", maxRotation: 4, score: 12, weight: 18 },
  { kind: "tubo6", label: "Tubo 6", maxRotation: 4, score: 12, weight: 18 },
];

const pieceShapeDefinitions = {
  tubo: {
    width: 1,
    height: 1,
    cells: [{ x: 0, y: 0 }],
    ports: [
      { x: 0, y: 0, side: "up" },
      { x: 0, y: 0, side: "down" },
    ],
    tiles: [{ x: 0, y: 0, sprite: "tubo", rotation: 0 }],
  },
  tuboUnit: {
    width: 1,
    height: 1,
    cells: [{ x: 0, y: 0 }],
    ports: [
      { x: 0, y: 0, side: "up" },
      { x: 0, y: 0, side: "down" },
    ],
    tiles: [{ x: 0, y: 0, sprite: "tubo", rotation: 0 }],
  },
  codo: {
    width: 1,
    height: 1,
    cells: [{ x: 0, y: 0 }],
    ports: [
      { x: 0, y: 0, side: "right" },
      { x: 0, y: 0, side: "down" },
    ],
    tiles: [{ x: 0, y: 0, sprite: "codo", rotation: 0 }],
  },
  tubo1: {
    width: 1,
    height: 2,
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }],
    ports: [
      { x: 0, y: 0, side: "up" },
      { x: 0, y: 1, side: "down" },
    ],
    tiles: [
      { x: 0, y: 0, sprite: "tubo", rotation: 0 },
      { x: 0, y: 1, sprite: "tubo", rotation: 0 },
    ],
  },
  tubo4: {
    width: 1,
    height: 2,
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }],
    ports: [
      { x: 0, y: 0, side: "right" },
      { x: 0, y: 1, side: "right" },
    ],
    tiles: [
      { x: 0, y: 0, sprite: "codo", rotation: 0 },
      { x: 0, y: 1, sprite: "codo", rotation: 270 },
    ],
  },
  tubo5: {
    width: 1,
    height: 2,
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }],
    ports: [
      { x: 0, y: 0, side: "right" },
      { x: 0, y: 1, side: "down" },
    ],
    tiles: [
      { x: 0, y: 0, sprite: "codo", rotation: 0 },
      { x: 0, y: 1, sprite: "tubo", rotation: 0 },
    ],
  },
  tubo6: {
    width: 1,
    height: 2,
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }],
    ports: [
      { x: 0, y: 0, side: "left" },
      { x: 0, y: 1, side: "down" },
    ],
    tiles: [
      { x: 0, y: 0, sprite: "codo", rotation: 90 },
      { x: 0, y: 1, sprite: "tubo", rotation: 0 },
    ],
  },
};

const boneTemplates = [
  { key: "hueso1", span: 1, rotations: [0], cost: 1 },
  { key: "hueso2", span: 2, rotations: [0, 90], cost: 2 },
  { key: "hueso3", span: 3, rotations: [0, 90], cost: 3 },
];

const tumorTemplates = [
  { key: "tumor_1", span: 1, width: 1, height: 1, rotations: [0], cost: 1 },
];

const board = createBoard();

const state = {
  activePiece: null,
  activeFood: null,
  bones: [],
  entries: [],
  boss: null,
  bossFlashMs: 0,
  level: 1,
  score: 0,
  lastDropAt: 0,
  piecesSinceFood: 0,
  foodBurstRemaining: 0,
  softDrop: false,
  paused: false,
  nextPieceId: 1,
  nextEntity: null,
  lastSpawnType: "piece",
  elapsedMs: 0,
  lastFrameAt: 0,
  savedPiece: null,
  canSavePiece: true,
  boneCreditsAvailable: 0,
  nextBoneId: 1,
  awaitingStart: false,
  effects: [],
  levelComplete: false,
  failed: false,
  pathHighlight: [],
  pathBlinkMs: 0,
  bannerText: "",
  bannerMs: 0,
  modalMode: null,
  currentMusicKey: null,
  menuActive: true,
  profile: {
    name: "",
    unlockedLevel: 1,
  },
  audioMuted: false,
};

const FOOD_SPAWN_WEIGHT = 18;

Promise.all(
  [
    ...Object.entries(imagePaths).map(([key, src]) => loadImage(key, src)),
    ...Object.entries(animatedSpritePaths).flatMap(([key, sources]) =>
      sources.map((src, index) => loadAnimationFrame(key, index, src))
    ),
    ...Object.entries(optionalImagePaths).map(([key, src]) => loadOptionalImage(key, src)),
    ...Object.entries(optionalAnimatedSpritePaths).flatMap(([key, sources]) =>
      sources.map((src, index) => loadOptionalAnimationFrame(key, index, src))
    ),
  ]
).then(() => {
  bootInterface();
  requestAnimationFrame(frame);
});

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function loadImage(key, src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      images[key] = image;
      resolve();
    };
    image.onerror = reject;
    image.src = src;
  });
}

function loadAnimationFrame(key, index, src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      animatedImages[key][index] = image;
      resolve();
    };
    image.onerror = reject;
    image.src = src;
  });
}

function loadOptionalImage(key, src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      images[key] = image;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = src;
  });
}

function loadOptionalAnimationFrame(key, index, src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      animatedImages[key] ??= [];
      animatedImages[key][index] = image;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = src;
  });
}

function createSounds() {
  const loadedSounds = {};
  for (const [key, src] of Object.entries(soundPaths)) {
    const audio = new Audio(src);
    audio.preload = "auto";
    if (key.startsWith("music")) {
      audio.loop = true;
      audio.volume = 0.32;
    }
    loadedSounds[key] = audio;
  }
  return loadedSounds;
}

function playSound(key) {
  const base = sounds[key];
  if (!base) {
    return;
  }

  if (key.startsWith("music")) {
    ensureMusicKey(key);
    return;
  }

  const audio = base.cloneNode();
  audio.volume = key === "coin" ? 0.42 : 0.58;
  audio.play().catch(() => {});
}

function ensureMusicKey(targetKey, reset = false) {
  const music = sounds[targetKey];
  if (!music) {
    return;
  }

  if (state.currentMusicKey && state.currentMusicKey !== targetKey && sounds[state.currentMusicKey]) {
    sounds[state.currentMusicKey].pause();
    sounds[state.currentMusicKey].currentTime = 0;
  }

  if (reset) {
    music.currentTime = 0;
  }

  if (music.paused) {
    music.play().catch(() => {});
  }

  state.currentMusicKey = targetKey;
}

function getDesiredMusicKey() {
  if (state.menuActive || state.failed) {
    return "music0";
  }

  return getMusicKeyForLevel(state.level);
}

function ensureMusicPlaying(reset = false) {
  ensureMusicKey(getDesiredMusicKey(), reset);
}

function getMusicKeyForLevel(level) {
  const clampedLevel = Math.max(1, Math.min(10, Number(level) || 1));
  return `music${clampedLevel}`;
}

function clearBoard() {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      board[row][col] = null;
    }
  }
}

function bootInterface(options = {}) {
  const { preserveMenuMusic = false } = options;
  state.profile = loadProfile();
  state.audioMuted = loadAudioMuted();
  applyAudioMuteState();
  state.level = 1;
  state.menuActive = true;
  state.failed = false;
  ensureMusicPlaying(!preserveMenuMusic);
  clearBoard();
  state.entries = [];
  state.boss = null;
  state.bossFlashMs = 0;
  state.activePiece = null;
  state.activeFood = null;
  state.bones = [];
  state.menuActive = true;
  state.paused = false;
  state.levelComplete = false;
  state.failed = false;
  state.awaitingStart = false;
  state.bannerText = "";
  state.bannerMs = 0;
  hideModal();
  syncPauseButton();
  syncHud();
  syncMenuProfile();
  showStartScreen();
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return { name: "", unlockedLevel: 1 };
    }
    const parsed = JSON.parse(raw);
    const name = normalizePlayerName(parsed?.name ?? "");
    const unlockedLevel = Math.max(1, Math.min(MAX_SELECTABLE_LEVEL, Number(parsed?.unlockedLevel) || 1));
    return applyDeveloperUnlock({ name, unlockedLevel });
  } catch {
    return { name: "", unlockedLevel: 1 };
  }
}

function saveProfile() {
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state.profile));
}

function normalizePlayerName(value) {
  return value
    .toLocaleUpperCase("es-CL")
    .replace(/[^0-9A-ZÁÉÍÓÚÑ ]/g, "")
    .replace(/\s+/g, " ")
    .trimStart()
    .slice(0, 20);
}

function applyDeveloperUnlock(profile) {
  const nextProfile = { ...profile };
  if (nextProfile.name === "DEV EL MAL VECINO") {
    nextProfile.unlockedLevel = MAX_SELECTABLE_LEVEL;
  }
  return nextProfile;
}

function syncMenuProfile() {
  if (playerNameInput) {
    playerNameInput.value = state.profile.name;
  }
  renderLevelGrid();
}

function renderLevelGrid() {
  if (!levelGrid) {
    return;
  }

  const nameReady = state.profile.name.length > 0;
  levelGrid.innerHTML = "";

  for (let level = 1; level <= MAX_VISIBLE_LEVEL; level += 1) {
    const button = document.createElement("button");
    const tier = level <= 3 ? "tier-1" : level <= 6 ? "tier-2" : "tier-3";
    const unlocked = nameReady && level <= state.profile.unlockedLevel;
    button.type = "button";
    button.className = `level-tile ${tier}${unlocked ? "" : " locked"}`;
    button.disabled = !unlocked;
    button.setAttribute("data-level", String(level));
    button.innerHTML = `
      <span class="level-tile-label">NIVEL</span>
      <span class="level-tile-number">${level}</span>
    `;
    button.addEventListener("click", () => startSelectedLevel(level));
    levelGrid.appendChild(button);
  }
}

function setPlayerName(value) {
  const name = normalizePlayerName(value);
  state.profile = applyDeveloperUnlock({
    ...state.profile,
    name,
  });
  if (!state.profile.name) {
    state.profile.unlockedLevel = 1;
  }
  saveProfile();
  syncMenuProfile();
}

function unlockNextLevel(level) {
  const unlockedLevel = Math.max(state.profile.unlockedLevel, Math.min(MAX_SELECTABLE_LEVEL, level + 1));
  state.profile = applyDeveloperUnlock({
    ...state.profile,
    unlockedLevel,
  });
  saveProfile();
  syncMenuProfile();
}

function showStartScreen() {
  state.menuActive = true;
  cabinet.classList.add("menu-active");
  frontUi.classList.remove("hidden");
  startScreen.classList.remove("hidden");
  levelScreen.classList.add("hidden");
  frontUi.classList.remove("animate-start");
  void frontUi.offsetWidth;
  frontUi.classList.add("animate-start");
  hideModal();
  updateMusicToggleButton();
}

function showLevelScreen() {
  state.menuActive = true;
  cabinet.classList.add("menu-active");
  frontUi.classList.remove("hidden");
  startScreen.classList.add("hidden");
  levelScreen.classList.remove("hidden");
  frontUi.classList.remove("animate-start");
  syncMenuProfile();
  hideModal();
  updateMusicToggleButton();
  setTimeout(() => playerNameInput?.focus(), 0);
}

function loadAudioMuted() {
  try {
    return localStorage.getItem(AUDIO_MUTED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function applyAudioMuteState() {
  for (const audio of Object.values(sounds)) {
    audio.muted = state.audioMuted;
  }
  updateMusicToggleButton();
}

function updateMusicToggleButton() {
  if (!musicToggleButton) {
    return;
  }
  musicToggleButton.classList.toggle("is-muted", state.audioMuted);
  musicToggleButton.textContent = state.audioMuted ? "♪̸" : "♪";
  musicToggleButton.setAttribute(
    "aria-label",
    state.audioMuted ? "Activar musica" : "Silenciar musica"
  );
}

function toggleMusicMute() {
  state.audioMuted = !state.audioMuted;
  localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, state.audioMuted ? "1" : "0");
  applyAudioMuteState();
}

function startSelectedLevel(level) {
  if (!state.profile.name) {
    playerNameInput?.focus();
    return;
  }

  state.menuActive = false;
  cabinet.classList.remove("menu-active");
  frontUi.classList.add("hidden");
  hideModal();
  loadLevel(level, { resetScore: true, resetClock: true });
}

function resetPrototype() {
  ensureMusicPlaying(true);
  loadLevel(1, { resetScore: true, resetClock: true });
}

function loadLevel(level, options = {}) {
  const { resetScore = false, resetClock = false } = options;
  clearBoard();
  state.level = level;
  state.menuActive = false;
  ensureMusicPlaying();
  state.boss = generateLevelBoss(level);
  state.entries = generateLevelEntries(level);
  state.activePiece = null;
  state.activeFood = null;
  state.bones = generateBones();
  state.bossFlashMs = 0;
  if (resetScore) {
    state.score = 0;
  }
  state.lastDropAt = 0;
  state.piecesSinceFood = 0;
  state.foodBurstRemaining = 0;
  state.softDrop = false;
  state.paused = false;
  state.levelComplete = false;
  state.failed = false;
  state.nextPieceId = 1;
  state.nextEntity = null;
  state.lastSpawnType = "piece";
  state.savedPiece = null;
  state.canSavePiece = true;
  state.boneCreditsAvailable = 0;
  state.nextBoneId = state.bones.length + 1;
  state.awaitingStart = true;
  if (resetClock) {
    state.elapsedMs = 0;
    state.lastFrameAt = 0;
  }
  state.effects = [];
  state.pathHighlight = [];
  state.pathBlinkMs = 0;
  state.bannerText = getLevelObjectiveBanner(level);
  state.bannerMs = 1800;
  state.modalMode = null;
  markStaticActors(state.bones);
  mergeTumorBlocks();
  state.boneCreditsAvailable = getRemainingBoneCreditsForLevel(level);
  state.nextEntity = drawRandomSpawnEntity(null);
  hideModal();
  syncPauseButton();
  syncHud();
}

function generateBones() {
  if (state.level === 6) {
    return generateLevel6Bones();
  }

  return generateDefaultBones();
}

function generateDefaultBones() {
  const bones = [];
  let credits = getInitialBoneCredits(state.level);
  let attempts = 0;
  let nextBoneId = 1;

  while (credits > 0 && attempts < 260) {
    attempts += 1;

    const affordable = getObstacleTemplatesForLevel(state.level).filter((template) => {
      if (template.cost > credits) {
        return false;
      }

      if (!isPhase3Level() && state.level < 3 && template.key !== "hueso1") {
        return false;
      }

      if (!isPhase3Level() && state.level >= 3 && state.level < 6 && template.key === "hueso3") {
        return false;
      }

      return true;
    });
    if (affordable.length === 0) {
      break;
    }

    const template = affordable[Math.floor(Math.random() * affordable.length)];
    const rotation = template.rotations[Math.floor(Math.random() * template.rotations.length)];
    const widthCells = getObstacleWidth(template, rotation);
    const heightCells = getObstacleHeight(template, rotation);
    const horizontal = rotation % 180 === 0;
    const minCol = 0;
    const maxCol = COLS - widthCells;
    const minRow = 2;
    const maxRow = ROWS - 1 - heightCells;

    if (maxCol < minCol || maxRow < minRow) {
      continue;
    }

    const col = minCol + Math.floor(Math.random() * (maxCol - minCol + 1));
    const row = pickLowerBiasedRow(minRow, maxRow);
    const candidate = {
      type: "bone",
      boneId: nextBoneId,
      key: template.key,
      span: template.span,
      width: template.width,
      height: template.height,
      animOffsetMs: getInitialObstacleAnimationOffset(template.key),
      rotation,
      col,
      row,
    };

    if (canPlaceBone(candidate, bones)) {
      bones.push(candidate);
      nextBoneId += 1;
      credits -= template.cost;
    }
  }

  return bones;
}

function generateLevel6Bones() {
  const bones = [];
  let credits = getBoneCredits(state.level);
  let attempts = 0;
  let nextBoneId = 1;
  const boss = state.boss;
  const minRow = Math.max(2, (boss?.row ?? 4) - 1);
  const preferredLowerStartRow = Math.min(
    ROWS - 2,
    (boss?.row ?? 4) + Math.max(2, Math.floor((boss?.height ?? 6) / 2))
  );

  while (credits > 0 && attempts < 420) {
    attempts += 1;

    const affordable = getObstacleTemplatesForLevel(state.level).filter((template) => {
      if (template.cost > credits) {
        return false;
      }
      return true;
    });
    if (affordable.length === 0) {
      break;
    }

    const template = affordable[Math.floor(Math.random() * affordable.length)];
    const rotation = template.rotations[Math.floor(Math.random() * template.rotations.length)];
    const widthCells = getObstacleWidth(template, rotation);
    const heightCells = getObstacleHeight(template, rotation);
    const horizontal = rotation % 180 === 0;
    const minCol = 0;
    const maxCol = COLS - widthCells;
    const rowFloor = minRow;
    const maxRow = ROWS - heightCells;

    if (maxCol < minCol || maxRow < rowFloor) {
      continue;
    }

    const col = minCol + Math.floor(Math.random() * (maxCol - minCol + 1));
    const row = pickLevel6BoneRow(rowFloor, maxRow, preferredLowerStartRow);
    const candidate = {
      type: "bone",
      boneId: nextBoneId,
      key: template.key,
      span: template.span,
      width: template.width,
      height: template.height,
      animOffsetMs: getInitialObstacleAnimationOffset(template.key),
      rotation,
      col,
      row,
    };

    if (canPlaceLevel6Bone(candidate, bones, minRow)) {
      bones.push(candidate);
      nextBoneId += 1;
      credits -= template.cost;
    }
  }

  return bones;
}

function pickLevel6BoneRow(minRow, maxRow, preferredLowerStartRow) {
  const lowerMin = Math.max(minRow, preferredLowerStartRow);
  const useLowerBand = lowerMin <= maxRow && Math.random() < 0.68;

  if (useLowerBand) {
    return pickLowerBiasedRow(lowerMin, maxRow);
  }

  return pickLowerBiasedRow(minRow, maxRow);
}

function pickLowerBiasedRow(minRow, maxRow) {
  const t = 1 - Math.pow(Math.random(), 1.8);
  return minRow + Math.floor(t * (maxRow - minRow + 1));
}

function canPlaceBone(candidate, bones) {
  const cells = getActorCells(candidate);

  for (const cell of cells) {
    if (!isInside(cell.col, cell.row)) {
      return false;
    }

    if (isBossOccupied(cell.col, cell.row)) {
      return false;
    }

    if (cell.row < 2 || cell.row === ROWS - 1) {
      return false;
    }

    if (isInBoneSafeZone(cell.col, cell.row)) {
      return false;
    }

    for (const bone of bones) {
      const otherCells = getActorCells(bone);
      for (const otherCell of otherCells) {
        if (otherCell.col === cell.col && otherCell.row === cell.row) {
          return false;
        }
      }
    }
  }

  return true;
}

function canPlaceLevel6Bone(candidate, bones, minRow) {
  const cells = getActorCells(candidate);
  const occupiedByRow = new Map();

  for (const cell of cells) {
    if (!isInside(cell.col, cell.row)) {
      return false;
    }

    if (cell.row < minRow || cell.row === ROWS - 1) {
      return false;
    }

    if (isBossOccupied(cell.col, cell.row)) {
      return false;
    }

    for (const bone of bones) {
      const otherCells = getActorCells(bone);
      for (const otherCell of otherCells) {
        if (otherCell.col === cell.col && otherCell.row === cell.row) {
          return false;
        }
      }
    }

    occupiedByRow.set(cell.row, (occupiedByRow.get(cell.row) ?? 0) + 1);
  }

  for (const [row, count] of occupiedByRow.entries()) {
    if (getLevel6OccupiedCountForRow(row, bones) + count > 8) {
      return false;
    }
  }

  return true;
}

function getLevel6OccupiedCountForRow(row, bones) {
  let count = 0;

  if (state.boss) {
    for (const cell of getBossOccupiedCells(state.boss)) {
      if (cell.row === row) {
        count += 1;
      }
    }
  }

  for (const bone of bones) {
    for (const cell of getActorCells(bone)) {
      if (cell.row === row) {
        count += 1;
      }
    }
  }

  return count;
}

function isInBoneSafeZone(col, row) {
  return (
    col >= BONE_SAFE_ZONE.colStart &&
    col <= BONE_SAFE_ZONE.colEnd &&
    row >= BONE_SAFE_ZONE.rowStart &&
    row <= BONE_SAFE_ZONE.rowEnd
  );
}

function getBoneCredits(level) {
  const baseCredits = 10 + (level - 1) * 4;
  return isPhase3Level(level) ? Math.max(0, baseCredits - 10) : baseCredits;
}

function getInitialBoneCredits(level) {
  const phase3InitialCredits = {
    7: 6,
    8: 9,
    9: 15,
  };

  return phase3InitialCredits[level] ?? getBoneCredits(level);
}

function getRemainingBoneCreditsForLevel(level) {
  if (!isPhase3Level(level)) {
    return 0;
  }

  const usedCredits = state.bones.reduce((sum, actor) => sum + getObstacleCost(actor), 0);
  return Math.max(0, getBoneCredits(level) - usedCredits);
}

function getObstacleCost(obstacle) {
  if (isTumorKey(obstacle.key)) {
    return obstacle.span ?? getObstacleWidth(obstacle) * getObstacleHeight(obstacle);
  }

  return obstacle.span ?? 1;
}

function getEntryCountForLevel(level) {
  const bossDef = getBossDefinition(level);
  if (bossDef) {
    return bossDef.entryPortKeys.length;
  }

  return ((level - 1) % 3) + 1;
}

function isBossLevel(level = state.level) {
  return Boolean(getBossDefinition(level));
}

function getBossDefinition(level = state.level, boss = state.boss) {
  if (boss?.level && BOSS_DEFS[boss.level]) {
    return BOSS_DEFS[boss.level];
  }

  return BOSS_DEFS[level] ?? null;
}

function generateLevelBoss(level) {
  const bossDef = getBossDefinition(level);
  if (!bossDef) {
    return null;
  }

  const candidates = [];
  for (let row = bossDef.spawnZone.rowStart; row <= bossDef.spawnZone.rowEnd; row += 1) {
    for (let col = bossDef.spawnZone.colStart; col <= bossDef.spawnZone.colEnd; col += 1) {
      candidates.push({
        level,
        id: bossDef.id,
        dullKey: bossDef.dullKey,
        vividKey: bossDef.vividKey,
        flashKey: bossDef.flashKey,
        col,
        row,
        width: bossDef.width,
        height: bossDef.height,
      });
    }
  }

  return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
}

function getEntryBand(level) {
  if (level >= 7) {
    return 3;
  }
  if (level >= 4) {
    return 2;
  }
  return 1;
}

function generateLevelEntries(level) {
  const bossDef = getBossDefinition(level);
  if (bossDef) {
    return bossDef.entryGroups.map((group) => {
      const candidates = group.map((entry) => ({ ...entry }));
      return candidates[Math.floor(Math.random() * candidates.length)];
    });
  }

  const band = getEntryBand(level);
  const targetCount = getEntryCountForLevel(level);
  const entries = [];
  const candidates = buildEntryCandidates(band);

  while (candidates.length > 0 && entries.length < targetCount) {
    const index = Math.floor(Math.random() * candidates.length);
    const candidate = candidates.splice(index, 1)[0];
    if (isEntrySeparated(candidate, entries, 2)) {
      entries.push(candidate);
    }
  }

  while (candidates.length > 0 && entries.length < targetCount) {
    const index = Math.floor(Math.random() * candidates.length);
    entries.push(candidates.splice(index, 1)[0]);
  }

  return entries;
}

function buildEntryCandidates(band) {
  const candidates = [];
  if (band === 1) {
    for (let row = 4; row <= 8; row += 1) {
      candidates.push({ side: "left", col: 0, row });
      candidates.push({ side: "right", col: COLS - 1, row });
    }
    return candidates;
  }

  if (band === 2) {
    for (let row = 3; row <= 6; row += 1) {
      candidates.push({ side: "left", col: 0, row });
      candidates.push({ side: "right", col: COLS - 1, row });
    }
    return candidates;
  }

  for (let row = 2; row <= 4; row += 1) {
    candidates.push({ side: "left", col: 0, row });
    candidates.push({ side: "right", col: COLS - 1, row });
  }
  return candidates;
}

function isEntrySeparated(candidate, entries, minDistance) {
  return entries.every((entry) => {
    const sameSide = entry.side === candidate.side;
    const distance = Math.abs(entry.col - candidate.col) + Math.abs(entry.row - candidate.row);
    if (sameSide) {
      return distance > minDistance;
    }
    return distance > 1;
  });
}

function markStaticActors(actors) {
  for (const actor of actors) {
    const cells = getActorCells(actor);
    for (const cell of cells) {
      board[cell.row][cell.col] = {
        type: "bone",
        boneId: actor.boneId,
        key: actor.key,
        rotation: actor.rotation,
        span: actor.span,
        width: actor.width,
        height: actor.height,
        animOffsetMs: actor.animOffsetMs,
        anchorCol: actor.col,
        anchorRow: actor.row,
      };
    }
  }
}

function getObstacleTemplatesForLevel(level = state.level) {
  return isPhase3Level(level) ? tumorTemplates : boneTemplates;
}

function getObstacleWidth(obstacle, rotation = obstacle.rotation ?? 0) {
  if (obstacle.width && obstacle.height) {
    return rotation % 180 === 0 ? obstacle.width : obstacle.height;
  }

  const span = obstacle.span ?? 1;
  return rotation % 180 === 0 ? span : 1;
}

function getObstacleHeight(obstacle, rotation = obstacle.rotation ?? 0) {
  if (obstacle.width && obstacle.height) {
    return rotation % 180 === 0 ? obstacle.height : obstacle.width;
  }

  const span = obstacle.span ?? 1;
  return rotation % 180 === 0 ? 1 : span;
}

function getActorCells(actor) {
  if (actor.width && actor.height) {
    const cells = [];
    const width = getObstacleWidth(actor);
    const height = getObstacleHeight(actor);
    for (let rowOffset = 0; rowOffset < height; rowOffset += 1) {
      for (let colOffset = 0; colOffset < width; colOffset += 1) {
        cells.push({
          col: actor.col + colOffset,
          row: actor.row + rowOffset,
        });
      }
    }
    return cells;
  }

  if (actor.span === 1) {
    return [{ col: actor.col, row: actor.row }];
  }

  const cells = [];
  const vertical = actor.rotation % 180 !== 0;

  for (let step = 0; step < actor.span; step += 1) {
    cells.push({
      col: actor.col + (vertical ? 0 : step),
      row: actor.row + (vertical ? step : 0),
    });
  }

  return cells;
}

function getPieceCells(piece, col, row, rotationIndex) {
  if (piece.actorType === "bone") {
    if (piece.width && piece.height) {
      const rotation = rotationIndex % 2 === 1 ? 90 : 0;
      const width = getObstacleWidth(piece, rotation);
      const height = getObstacleHeight(piece, rotation);
      const cells = [];
      for (let rowOffset = 0; rowOffset < height; rowOffset += 1) {
        for (let colOffset = 0; colOffset < width; colOffset += 1) {
          cells.push({
            col: col + colOffset,
            row: row + rowOffset,
          });
        }
      }
      return cells;
    }

    const span = piece.span ?? 1;
    const vertical = rotationIndex % 2 === 1;
    const cells = [];
    for (let step = 0; step < span; step += 1) {
      cells.push({
        col: col + (vertical ? 0 : step),
        row: row + (vertical ? step : 0),
      });
    }
    return cells;
  }

  const layout = getShapeLayout(piece.kind, rotationIndex);
  if (layout) {
    return layout.cells.map((cell) => ({
      col: col + cell.x,
      row: row + cell.y,
    }));
  }

  return [{ col, row }];
}

function canPlacePiece(piece, col, row, rotationIndex) {
  const cells = getPieceCells(piece, col, row, rotationIndex);

  for (const cell of cells) {
    if (!isInside(cell.col, cell.row)) {
      return false;
    }

    if (isBossOccupied(cell.col, cell.row)) {
      return false;
    }

    if (board[cell.row][cell.col] !== null) {
      return false;
    }

    if (state.activeFood && state.activeFood.col === cell.col && state.activeFood.row === cell.row) {
      return false;
    }
  }

  return true;
}

function getImpactedFoods(piece, col, row, rotationIndex) {
  const cells = getPieceCells(piece, col, row, rotationIndex);
  const foods = [];

  for (const cell of cells) {
    if (!isInside(cell.col, cell.row)) {
      return [];
    }

    if (isBossOccupied(cell.col, cell.row)) {
      return [];
    }

    const entry = board[cell.row][cell.col];
    if (!entry) {
      continue;
    }

    if (entry.type === "food") {
      foods.push(cell);
      continue;
    }

    return [];
  }

  return foods;
}

function getPieceFromBoardEntry(col, row, entry) {
  return {
    kind: entry.kind,
    rotation: entry.rotation,
    col,
    row,
    anchorCol: entry.anchorCol ?? col,
    anchorRow: entry.anchorRow ?? row,
  };
}

function getShapeLayout(kind, rotationIndexOrTurns) {
  const definition = pieceShapeDefinitions[kind];
  if (!definition) {
    return null;
  }

  let width = definition.width;
  let height = definition.height;
  let cells = definition.cells.map((cell) => ({ ...cell }));
  let ports = definition.ports.map((port) => ({ ...port }));
  let tiles = (definition.tiles ?? []).map((tile) => ({ ...tile }));
  const turns = ((rotationIndexOrTurns % 4) + 4) % 4;

  for (let step = 0; step < turns; step += 1) {
    cells = cells.map((cell) => ({
      x: height - 1 - cell.y,
      y: cell.x,
    }));
    ports = ports.map((port) => ({
      x: height - 1 - port.y,
      y: port.x,
      side: rotateSideClockwise(port.side),
    }));
    tiles = tiles.map((tile) => ({
      ...tile,
      x: height - 1 - tile.y,
      y: tile.x,
      rotation: (tile.rotation + 90) % 360,
    }));
    [width, height] = [height, width];
  }

  return { width, height, cells, ports, tiles };
}

function getPieceBounds(kind, rotationIndexOrTurns) {
  const layout = getShapeLayout(kind, rotationIndexOrTurns);
  if (layout) {
    return {
      width: layout.width,
      height: layout.height,
    };
  }

  return { width: 1, height: 1 };
}

function rotateSideClockwise(side) {
  if (side === "up") {
    return "right";
  }
  if (side === "right") {
    return "down";
  }
  if (side === "down") {
    return "left";
  }
  return "up";
}

function spawnNextEntity() {
  if (state.levelComplete || state.failed || state.awaitingStart) {
    return;
  }

  const entity = state.nextEntity ?? drawRandomSpawnEntity(state.lastSpawnType);
  let spawnedType = null;

  if (entity.type === "food") {
    if (spawnFood(entity.key)) {
      spawnedType = "food";
    } else {
      const fallbackTemplate = drawRandomPieceTemplate();
      spawnPiece(fallbackTemplate);
      spawnedType = state.activePiece ? "piece" : null;
    }
  } else if (entity.type === "bone") {
    spawnBone(entity.template);
    spawnedType = state.activePiece ? "bone" : null;
  } else {
    spawnPiece(entity.template);
    spawnedType = state.activePiece ? "piece" : null;
  }

  if (spawnedType) {
    state.lastSpawnType = spawnedType;
    if (spawnedType === "piece") {
      state.piecesSinceFood += 1;
      if (state.foodBurstRemaining === 0 && state.piecesSinceFood >= FOOD_BURST_TRIGGER) {
        state.foodBurstRemaining =
          FOOD_BURST_MIN +
          Math.floor(Math.random() * (FOOD_BURST_MAX - FOOD_BURST_MIN + 1));
        state.piecesSinceFood = 0;
      }
    } else if (spawnedType === "food") {
      if (state.foodBurstRemaining > 0) {
        state.foodBurstRemaining -= 1;
      } else {
        state.piecesSinceFood = 0;
      }
    }
    state.nextEntity = drawRandomSpawnEntity(spawnedType);
  }

  state.lastDropAt = performance.now() - Math.min(getCurrentFallInterval() * 0.68, 420);
  syncHud();
}

function shouldSpawnFood(previousType) {
  if (previousType === "food") {
    return false;
  }

  const pieceWeightTotal = pieceTemplates.reduce((sum, template) => sum + template.weight, 0);
  const totalWeight = pieceWeightTotal + FOOD_SPAWN_WEIGHT;
  return Math.random() * totalWeight < FOOD_SPAWN_WEIGHT;
}

function spawnPiece(template = drawRandomPieceTemplate()) {
  state.activePiece = {
    ...template,
    actorType: "piece",
    col: PIECE_SPAWN_COL,
    row: 0,
    rotationIndex: template.rotationIndex,
  };
  state.canSavePiece = true;

  if (!canPlacePiece(state.activePiece, state.activePiece.col, state.activePiece.row, state.activePiece.rotationIndex)) {
    state.activePiece = null;
    triggerFailure("No hay espacio para colocar mas piezas.");
  }
}

function spawnBone(template) {
  if (isPhase3Level() && template.key === "tumor_1") {
    spawnGrowingTumor(template);
    return;
  }

  const rotation = template.rotationIndex % 2 === 1 ? 90 : 0;
  const widthCells = getObstacleWidth(template, rotation);
  const candidateCols = [];
  for (let col = 0; col <= COLS - widthCells; col += 1) {
    if (
      canPlacePiece(
        { ...template, actorType: "bone", col, row: 0 },
        col,
        0,
        template.rotationIndex
      )
    ) {
      candidateCols.push(col);
    }
  }

  if (candidateCols.length === 0) {
    triggerFailure("No hay espacio para colocar mas piezas.");
    return;
  }

  state.activePiece = {
    ...template,
    actorType: "bone",
    col: candidateCols[Math.floor(Math.random() * candidateCols.length)],
    row: 0,
  };
  state.canSavePiece = false;

  if (!canPlacePiece(state.activePiece, state.activePiece.col, state.activePiece.row, state.activePiece.rotationIndex)) {
    state.activePiece = null;
    triggerFailure("No hay espacio para colocar mas piezas.");
    return;
  }

  state.boneCreditsAvailable = Math.max(0, state.boneCreditsAvailable - template.cost);
}

function spawnGrowingTumor(template) {
  const candidates = [];
  const rotationIndex = template.rotationIndex ?? 0;
  const rotation = rotationIndex % 2 === 1 ? 90 : 0;
  const widthCells = getObstacleWidth(template, rotation);

  for (let col = 0; col <= COLS - widthCells; col += 1) {
    const landingRow = findLandingRowForPiece(
      { ...template, actorType: "bone" },
      col,
      rotationIndex
    );
    if (landingRow !== null) {
      candidates.push({ col, row: landingRow });
    }
  }

  if (candidates.length === 0) {
    triggerFailure("No hay espacio para colocar mas piezas.");
    return;
  }

  const landing = candidates[Math.floor(Math.random() * candidates.length)];
    state.activePiece = {
    ...template,
    actorType: "bone",
    col: landing.col,
    row: landing.row,
    animOffsetMs: template.animOffsetMs ?? getInitialObstacleAnimationOffset(template.key),
    growMs: 0,
    growDuration: TUMOR_GROW_MS,
  };
  state.canSavePiece = false;
  state.boneCreditsAvailable = Math.max(0, state.boneCreditsAvailable - template.cost);
}

function findLandingRowForPiece(piece, col, rotationIndex) {
  if (!canPlacePiece(piece, col, 0, rotationIndex)) {
    return null;
  }

  let row = 0;
  while (canPlacePiece(piece, col, row + 1, rotationIndex)) {
    row += 1;
  }
  return row;
}

function drawRandomPieceTemplate() {
  const boostSingles = hasPiecesNearEntryZone();
  const weightedTemplates = pieceTemplates.map((template) => ({
    template,
    weight:
      boostSingles && (template.kind === "tubo" || template.kind === "codo")
        ? template.weight * 2
        : template.weight,
  }));
  const totalWeight = weightedTemplates.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of weightedTemplates) {
    roll -= entry.weight;
    if (roll <= 0) {
      return {
        ...entry.template,
        rotationIndex: Math.floor(Math.random() * entry.template.maxRotation),
      };
    }
  }

  return {
    ...pieceTemplates[0],
    rotationIndex: Math.floor(Math.random() * pieceTemplates[0].maxRotation),
  };
}

function hasPiecesNearEntryZone() {
  if (state.entries.length === 0) {
    return false;
  }

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const entry = board[row][col];
      if (!entry || entry.type !== "piece") {
        continue;
      }

      if (isInEntrySupportZone(col, row)) {
        return true;
      }
    }
  }

  return false;
}

function isInEntrySupportZone(col, row) {
  return state.entries.some((entry) => {
    if (entry.side === "up") {
      const relative = Math.abs(col - entry.col);
      if (row <= 4 && relative <= 2) {
        return true;
      }
      return row <= 6 && relative <= 3;
    }

    if (entry.side === "left") {
      return col <= 2 && Math.abs(row - entry.row) <= 2;
    }

    if (entry.side === "right") {
      return col >= COLS - 3 && Math.abs(row - entry.row) <= 2;
    }

    return false;
  });
}

function drawRandomSpawnEntity(previousType) {
  if (state.foodBurstRemaining > 0) {
    return {
      type: "food",
      key: randomFoodKey(),
    };
  }

  const boneEntity = drawRandomBoneEntity();
  const pieceWeightTotal = pieceTemplates.reduce((sum, template) => sum + template.weight, 0);
  const totalWeight = pieceWeightTotal + FOOD_SPAWN_WEIGHT + (boneEntity ? BONE_SPAWN_WEIGHT : 0);
  let roll = Math.random() * totalWeight;

  roll -= FOOD_SPAWN_WEIGHT;
  if (previousType !== "food" && roll < 0) {
    return {
      type: "food",
      key: randomFoodKey(),
    };
  }

  if (boneEntity) {
    roll -= BONE_SPAWN_WEIGHT;
    if (roll < 0) {
      return boneEntity;
    }
  }

  return {
    type: "piece",
    template: drawRandomPieceTemplate(),
  };
}

function drawRandomBoneEntity() {
  const affordable = getObstacleTemplatesForLevel(state.level).filter((template) => {
    if (template.cost > state.boneCreditsAvailable) {
      return false;
    }
    if (!isPhase3Level() && state.level < 3 && template.key !== "hueso1") {
      return false;
    }
    if (!isPhase3Level() && state.level >= 3 && state.level < 6 && template.key === "hueso3") {
      return false;
    }
    return true;
  });

  if (affordable.length === 0) {
    return null;
  }

  const template = affordable[Math.floor(Math.random() * affordable.length)];
  const rotation = template.rotations[Math.floor(Math.random() * template.rotations.length)];
  return {
    type: "bone",
    template: {
      actorType: "bone",
      key: template.key,
      span: template.span,
      width: template.width,
      height: template.height,
      animOffsetMs: getInitialObstacleAnimationOffset(template.key),
      rotation,
      rotationIndex: rotation % 180 === 0 ? 0 : 1,
      maxRotation: template.rotations.length,
      cost: template.cost,
      score: 0,
    },
  };
}

function spawnFood(key = randomFoodKey()) {
  const openColumns = SPAWN_COLUMNS.filter(
    (col) => !isBlocked(col, 0, { ignoreActiveFood: true })
  );

  if (openColumns.length === 0) {
    return false;
  }

  state.activeFood = {
    key,
    col: openColumns[Math.floor(Math.random() * openColumns.length)],
    row: 0,
  };

  return true;
}

function frame(timestamp) {
  let deltaMs = 0;
  if (state.lastFrameAt) {
    deltaMs = timestamp - state.lastFrameAt;
  }

  if (!state.paused && !state.levelComplete && !state.failed && !state.menuActive) {
    if (state.lastFrameAt) {
      state.elapsedMs += deltaMs;
      updateEffects(deltaMs);
      state.pathBlinkMs += deltaMs;
      state.bannerMs = Math.max(0, state.bannerMs - deltaMs);
      state.bossFlashMs = Math.max(0, state.bossFlashMs - deltaMs);
    }
    state.lastFrameAt = timestamp;

    if (state.awaitingStart) {
      if (state.bannerMs <= 0) {
        state.awaitingStart = false;
        state.bannerText = "";
        spawnNextEntity();
        state.lastDropAt = timestamp;
      }
      timerValue.textContent = formatElapsedTime(state.elapsedMs);
      render();
      requestAnimationFrame(frame);
      return;
    }

    if (!state.activePiece && !state.activeFood) {
      spawnNextEntity();
    }

    if (updateActiveTumorGrowth(deltaMs)) {
      timerValue.textContent = formatElapsedTime(state.elapsedMs);
      render();
      renderFrontUi();
      requestAnimationFrame(frame);
      return;
    }

    if (!state.lastDropAt) {
      state.lastDropAt = timestamp;
    }

    if (timestamp - state.lastDropAt >= getCurrentFallInterval()) {
      const dropMarker = state.lastDropAt;
      if (state.activeFood) {
        dropFood();
      } else {
        dropPiece();
      }
      if (state.lastDropAt === dropMarker) {
        state.lastDropAt = timestamp;
      }
    }
  } else {
    if (deltaMs && (state.levelComplete || state.failed)) {
      updateEffects(deltaMs);
      state.pathBlinkMs += deltaMs;
      state.bossFlashMs = Math.max(0, state.bossFlashMs - deltaMs);
    }
    state.lastFrameAt = timestamp;
  }

  timerValue.textContent = formatElapsedTime(state.elapsedMs);
  render();
  renderFrontUi();
  requestAnimationFrame(frame);
}

function updateActiveTumorGrowth(deltaMs) {
  if (!state.activePiece?.growDuration) {
    return false;
  }

  state.activePiece.growMs = Math.min(
    state.activePiece.growDuration,
    (state.activePiece.growMs ?? 0) + deltaMs
  );

  if (state.activePiece.growMs >= state.activePiece.growDuration) {
    const completedLevel = lockPiece();
    state.activePiece = null;
    if (!completedLevel) {
      spawnNextEntity();
    }
  }

  return true;
}

  function dropPiece() {
  if (!state.activePiece || state.paused || state.levelComplete || state.activePiece.growDuration) {
    return;
  }

  const nextRow = state.activePiece.row + 1;
  if (canPlacePiece(state.activePiece, state.activePiece.col, nextRow, state.activePiece.rotationIndex)) {
    state.activePiece.row = nextRow;
    return;
  }

  const impactedFoods = getImpactedFoods(
    state.activePiece,
    state.activePiece.col,
    nextRow,
    state.activePiece.rotationIndex
  );

    if (impactedFoods.length > 0) {
      const resolution = resolveImpactedFoods(
        impactedFoods,
        "down",
        state.activePiece.col,
      nextRow,
      state.activePiece.rotationIndex,
        null
      );
      if (
        resolution.ok &&
        canPlacePiece(state.activePiece, state.activePiece.col, nextRow, state.activePiece.rotationIndex)
      ) {
        state.activePiece.row = nextRow;
        return;
      }
    }

  const completedLevel = lockPiece();
  state.activePiece = null;
  if (!completedLevel) {
    spawnNextEntity();
  }
}

function lockPiece() {
  if (state.activePiece.actorType === "bone") {
    lockBone();
    mergeTumorBlocks();
    clearCompletedRows();
    mergeTumorBlocks();
    return checkLevelCompletion();
  }

  const layout = getShapeLayout(state.activePiece.kind, state.activePiece.rotationIndex);
  if (!layout) {
    return false;
  }

  for (const tile of layout.tiles ?? []) {
    const col = state.activePiece.col + tile.x;
    const row = state.activePiece.row + tile.y;
    if (!isInside(col, row)) {
      return;
    }

    board[row][col] = {
      type: "piece",
      kind: tile.sprite === "tubo" ? "tuboUnit" : "codo",
      rotation: tile.rotation,
    };
  }

  state.score += state.activePiece.score;
  clearCompletedRows();
  return checkLevelCompletion();
}

function lockBone() {
  const rotation = state.activePiece.rotationIndex % 2 === 1 ? 90 : 0;
  const boneId = state.nextBoneId;
  const span = state.activePiece.span ?? 1;
  const key = state.activePiece.key;
  const width = state.activePiece.width;
  const height = state.activePiece.height;
  const animOffsetMs = state.activePiece.animOffsetMs;
  const actor = {
    type: "bone",
    boneId,
    key,
    span,
    width,
    height,
    animOffsetMs,
    rotation,
    col: state.activePiece.col,
    row: state.activePiece.row,
  };

  for (const cell of getActorCells(actor)) {
    board[cell.row][cell.col] = {
      type: "bone",
      boneId,
      key,
      rotation,
      span,
      width,
      height,
      animOffsetMs,
      anchorCol: actor.col,
      anchorRow: actor.row,
    };
  }

  state.nextBoneId += 1;
  state.bones.push(actor);
}

  function dropFood() {
    if (!state.activeFood || state.paused || state.levelComplete) {
      return;
    }

  const nextRow = state.activeFood.row + 1;
  const currentCol = state.activeFood.col;

  if (nextRow >= ROWS) {
    if (EXIT_COLUMNS.includes(currentCol)) {
      resolveFoodAtExit(currentCol);
    } else {
      settleFood();
    }
    return;
  }

  const nextCell = board[nextRow][currentCol];
  const bossCell = getBossCellInfo(currentCol, nextRow);

  if (!nextCell) {
    if (bossCell) {
      if (canBossAbsorbFromSide(bossCell.col, bossCell.row, "up")) {
        awardFoodScore(state.activeFood.col, state.activeFood.row);
        state.activeFood = null;
        spawnNextEntityIfIdle();
        return;
      }
      settleFood();
      return;
    }

    state.activeFood.row = nextRow;
    return;
  }

    if (nextCell.type === "piece") {
      const contactPiece = getPieceFromBoardEntry(currentCol, nextRow, nextCell);
      if (canPieceAbsorbFromSide(contactPiece, "up")) {
        awardFoodScore(state.activeFood.col, state.activeFood.row);
        state.activeFood = null;
        spawnNextEntityIfIdle();
        return;
      }
    }

  settleFood();
}

  function settleFood() {
    if (!state.activeFood) {
      return;
    }

  const { col, row, key } = state.activeFood;

  if (row === ROWS - 1 && EXIT_COLUMNS.includes(col)) {
    resolveFoodAtExit(col);
    return;
  }

    board[row][col] = {
      type: "food",
      key,
    };

    state.activeFood = null;
    clearCompletedRows();
    spawnNextEntityIfIdle();
  }

  function resolveFoodAtExit(col) {
    if (EXIT_COLUMNS.includes(col)) {
      awardFoodScore(col, ROWS - 1);
    }

    state.activeFood = null;
    spawnNextEntityIfIdle();
  }

  function awardFoodScore(col = null, row = null) {
    state.score += 100;
    playSound("coin");
    if (col !== null && row !== null) {
      spawnScorePopup(col, row, "100");
    spawnBurst(col, row, "#ffd85f", 7, 18);
  }
}

function spawnNextEntityIfIdle() {
  if (!state.activePiece && !state.activeFood) {
    spawnNextEntity();
  }
}

function mergeTumorBlocks() {
  if (!isPhase3Level()) {
    return;
  }

  let merged = false;
  for (let row = 0; row < ROWS - 1; row += 1) {
    for (let col = 0; col < COLS - 1; col += 1) {
      const cells = [
        { col, row },
        { col: col + 1, row },
        { col, row: row + 1 },
        { col: col + 1, row: row + 1 },
      ];

      if (!cells.every((cell) => board[cell.row][cell.col]?.type === "bone" && board[cell.row][cell.col]?.key === "tumor_1")) {
        continue;
      }

      const boneId = state.nextBoneId;
      const animOffsetMs = getTumorAnimationOffset();
      for (const cell of cells) {
        board[cell.row][cell.col] = {
          type: "bone",
          boneId,
          key: "tumor_2",
          span: 4,
          width: 2,
          height: 2,
          rotation: 0,
          animOffsetMs,
          anchorCol: col,
          anchorRow: row,
        };
      }
      state.nextBoneId += 1;
      merged = true;
    }
  }

  if (merged) {
    rebuildBonesFromBoard();
  }
}

function isTumorKey(key) {
  return key === "tumor_1" || key === "tumor_2";
}

function getInitialObstacleAnimationOffset(key) {
  return isTumorKey(key) ? getTumorAnimationOffset() : 0;
}

function getTumorAnimationOffset() {
  return Math.floor(Math.random() * 4) * ANIMATION_FRAME_MS * 2;
}

function canRebuildTumor2At(col, row, boneId, visited) {
  if (col + 1 >= COLS || row + 1 >= ROWS) {
    return false;
  }

  const cells = [
    { col, row },
    { col: col + 1, row },
    { col, row: row + 1 },
    { col: col + 1, row: row + 1 },
  ];

  return cells.every((cell) => {
    if (visited.has(`${cell.col}:${cell.row}`)) {
      return false;
    }

    const entry = board[cell.row][cell.col];
    return (
      entry?.type === "bone" &&
      entry.key === "tumor_2" &&
      entry.boneId === boneId
    );
  });
}

function clearCompletedRows() {
  const fullRows = [];
  for (let row = 0; row < ROWS; row += 1) {
    let isFull = true;
    for (let col = 0; col < COLS; col += 1) {
      if (board[row][col] === null && !isBossOccupied(col, row)) {
        isFull = false;
        break;
      }
    }

    if (isFull) {
      fullRows.push(row);
    }
  }

  if (fullRows.length === 0) {
    return;
  }

  playSound("explosion");
  let restoredCredits = 0;
  let bossDamaged = false;
  const cellsToClear = new Set();

  for (const row of fullRows) {
    for (let col = 0; col < COLS; col += 1) {
      cellsToClear.add(`${col}:${row}`);
    }
  }

  if (state.boss && fullRows.some((row) => row >= state.boss.row && row < state.boss.row + state.boss.height)) {
    bossDamaged = true;
    for (const cell of getBossExpandedClearCells(1)) {
      cellsToClear.add(`${cell.col}:${cell.row}`);
    }
  }

  for (const key of cellsToClear) {
    const [colText, rowText] = key.split(":");
    const col = Number(colText);
    const row = Number(rowText);
    if (!isInside(col, row) || isBossOccupied(col, row)) {
      continue;
    }
    if (board[row][col]?.type === "bone") {
      restoredCredits += 1;
    }
    board[row][col] = null;
  }

  state.boneCreditsAvailable += restoredCredits;
  if (bossDamaged) {
    state.bossFlashMs = BOSS_FLASH_MS;
  }

  for (const row of fullRows) {
    for (let col = 0; col < COLS; col += 1) {
      spawnRowFlash(col, row);
      spawnBurst(col, row, "#8de3ff", 9, 26);
    }
  }

  if (bossDamaged) {
    for (const cell of getBossExpandedClearCells(1)) {
      if (isBossOccupied(cell.col, cell.row)) {
        continue;
      }
      spawnBurst(cell.col, cell.row, "#ffd7e8", 4, 18);
    }
  }

  collapseRows(fullRows);
  rebuildBonesFromBoard();
  mergeTumorBlocks();
  settleLooseFoods();
}

function collapseRows(fullRows) {
  if (state.boss) {
    collapseRowsAroundBoss(fullRows);
    return;
  }

  const clearedRows = new Set(fullRows);
  const nextBoard = createBoard();
  let targetRow = ROWS - 1;

  for (let sourceRow = ROWS - 1; sourceRow >= 0; sourceRow -= 1) {
    if (clearedRows.has(sourceRow)) {
      continue;
    }

    for (let col = 0; col < COLS; col += 1) {
      nextBoard[targetRow][col] = board[sourceRow][col] ? { ...board[sourceRow][col] } : null;
    }
    targetRow -= 1;
  }

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      board[row][col] = nextBoard[row][col];
    }
  }
}

function collapseRowsAroundBoss(fullRows) {
  const clearedRows = new Set(fullRows);
  const nextBoard = createBoard();
  const bossTop = state.boss.row;
  const bossBottom = state.boss.row + state.boss.height - 1;
  const segments = [
    { start: 0, end: bossTop - 1 },
    { start: bossTop, end: bossBottom },
    { start: bossBottom + 1, end: ROWS - 1 },
  ];

  for (const segment of segments) {
    if (segment.start > segment.end) {
      continue;
    }

    const clearedInSegment = fullRows
      .filter((row) => row >= segment.start && row <= segment.end)
      .sort((a, b) => a - b);

    if (clearedInSegment.length === 0) {
      for (let row = segment.start; row <= segment.end; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          if (board[row][col]) {
            nextBoard[row][col] = { ...board[row][col] };
          }
        }
      }
      continue;
    }

    for (let row = segment.end; row >= segment.start; row -= 1) {
      if (clearedRows.has(row)) {
        continue;
      }

      const shift = clearedInSegment.filter((clearedRow) => clearedRow > row).length;
      const targetRow = row + shift;
      for (let col = 0; col < COLS; col += 1) {
        if (board[row][col] && !isBossOccupied(col, targetRow)) {
          nextBoard[targetRow][col] = { ...board[row][col] };
        }
      }
    }
  }

  clearBossOverlap(nextBoard);

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      board[row][col] = nextBoard[row][col];
    }
  }
}

function clearBossOverlap(targetBoard) {
  if (!state.boss) {
    return;
  }

  for (const cell of getBossOccupiedCells()) {
    targetBoard[cell.row][cell.col] = null;
  }
}

function getBossExpandedClearCells(padding = 1, boss = state.boss) {
  if (!boss) {
    return [];
  }

  const cells = [];
  const startCol = Math.max(0, boss.col - padding);
  const endCol = Math.min(COLS - 1, boss.col + boss.width - 1 + padding);
  const startRow = Math.max(0, boss.row - padding);
  const endRow = Math.min(ROWS - 1, boss.row + boss.height - 1 + padding);

  for (let row = startRow; row <= endRow; row += 1) {
    for (let col = startCol; col <= endCol; col += 1) {
      cells.push({ col, row });
    }
  }

  return cells;
}

function rebuildBonesFromBoard() {
  const visited = new Set();
  const rebuiltBones = [];
  let nextBoneId = 1;

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const entry = board[row][col];
      if (!entry || entry.type !== "bone") {
        continue;
      }

      const cellKey = `${col}:${row}`;
      if (visited.has(cellKey)) {
        continue;
      }

      if (isTumorKey(entry.key)) {
        const isCompleteTumor2 = entry.key === "tumor_2" && canRebuildTumor2At(col, row, entry.boneId, visited);
        const key = isCompleteTumor2 ? "tumor_2" : "tumor_1";
        const width = isCompleteTumor2 ? 2 : 1;
        const height = isCompleteTumor2 ? 2 : 1;
        const actor = {
          type: "bone",
          boneId: nextBoneId,
          key,
          span: width * height,
          width,
          height,
          animOffsetMs: entry.animOffsetMs ?? getTumorAnimationOffset(),
          rotation: 0,
          col,
          row,
        };
        rebuiltBones.push(actor);

        for (const cell of getActorCells(actor)) {
          if (!isInside(cell.col, cell.row)) {
            continue;
          }
          visited.add(`${cell.col}:${cell.row}`);
          board[cell.row][cell.col] = {
            type: "bone",
            boneId: nextBoneId,
            key,
            span: actor.span,
            width,
            height,
            animOffsetMs: actor.animOffsetMs,
            rotation: 0,
            anchorCol: col,
            anchorRow: row,
          };
        }

        nextBoneId += 1;
        continue;
      }

      const vertical = entry.rotation % 180 !== 0;
      const deltaCol = vertical ? 0 : 1;
      const deltaRow = vertical ? 1 : 0;

      let startCol = col;
      let startRow = row;
      while (true) {
        const prevCol = startCol - deltaCol;
        const prevRow = startRow - deltaRow;
        if (!isInside(prevCol, prevRow)) {
          break;
        }

        const prevEntry = board[prevRow][prevCol];
        if (
          !prevEntry ||
          prevEntry.type !== "bone" ||
          prevEntry.boneId !== entry.boneId ||
          prevEntry.rotation !== entry.rotation
        ) {
          break;
        }

        startCol = prevCol;
        startRow = prevRow;
      }

      const cells = [];
      let currentCol = startCol;
      let currentRow = startRow;
      while (isInside(currentCol, currentRow)) {
        const currentEntry = board[currentRow][currentCol];
        if (
          !currentEntry ||
          currentEntry.type !== "bone" ||
          currentEntry.boneId !== entry.boneId ||
          currentEntry.rotation !== entry.rotation
        ) {
          break;
        }

        visited.add(`${currentCol}:${currentRow}`);
        cells.push({ col: currentCol, row: currentRow });
        currentCol += deltaCol;
        currentRow += deltaRow;
      }

      if (cells.length === 0) {
        continue;
      }

      const span = Math.min(cells.length, 3);
      const key = span === 1 ? "hueso1" : span === 2 ? "hueso2" : "hueso3";
      const anchorCol = Math.min(...cells.map((cell) => cell.col));
      const anchorRow = Math.min(...cells.map((cell) => cell.row));

      rebuiltBones.push({
        type: "bone",
        boneId: nextBoneId,
        key,
        span,
        rotation: entry.rotation,
        col: anchorCol,
        row: anchorRow,
      });

      for (const cell of cells) {
        board[cell.row][cell.col] = {
          type: "bone",
          boneId: nextBoneId,
          key,
          span,
          rotation: entry.rotation,
          anchorCol,
          anchorRow,
        };
      }

      nextBoneId += 1;
    }
  }

  state.bones = rebuiltBones;
  state.nextBoneId = nextBoneId;
}

function spawnScorePopup(col, row, text) {
  state.effects.push({
    type: "text",
    x: BOARD_X + col * CELL + CELL / 2,
    y: BOARD_Y + row * CELL + CELL / 2,
    vy: -34,
    life: 0,
    maxLife: 620,
    text,
  });
}

function spawnRowFlash(col, row) {
  state.effects.push({
    type: "rowflash",
    x: BOARD_X + col * CELL,
    y: BOARD_Y + row * CELL,
    life: 0,
    maxLife: 220,
  });
}

function spawnBurst(col, row, color, count = 7, speed = 18) {
  const centerX = BOARD_X + col * CELL + CELL / 2;
  const centerY = BOARD_Y + row * CELL + CELL / 2;
  for (let index = 0; index < count; index += 1) {
    const angle = (Math.PI * 2 * index) / count + Math.random() * 0.35;
    const velocity = speed * (0.7 + Math.random() * 0.65);
    state.effects.push({
      type: "burst",
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0,
      maxLife: 380,
      color,
      radius: 4 + Math.random() * 5,
    });
  }
}

function updateEffects(deltaMs) {
  if (state.effects.length === 0) {
    return;
  }

  state.effects = state.effects
    .map((effect) => {
      const next = { ...effect, life: effect.life + deltaMs };
      const dt = deltaMs / 1000;

      if (next.type === "text") {
        next.y += next.vy * dt;
      } else if (next.type === "burst") {
        next.x += next.vx * dt;
        next.y += next.vy * dt;
      }

      return next;
    })
    .filter((effect) => effect.life < effect.maxLife);
}

  function movePiece(direction) {
  if (!state.activePiece || state.paused || state.levelComplete || state.activePiece.actorType === "bone") {
    return;
  }

  const nextCol = state.activePiece.col + direction;
  const nextRow = state.activePiece.row;
  const nextRotationIndex = state.activePiece.rotationIndex;

  if (canPlacePiece(state.activePiece, nextCol, nextRow, nextRotationIndex)) {
    state.activePiece.col = nextCol;
    return;
  }

  const impactedFoods = getImpactedFoods(
    state.activePiece,
    nextCol,
    nextRow,
    nextRotationIndex
  );

    if (impactedFoods.length > 0) {
      const resolution = resolveImpactedFoods(
        impactedFoods,
        direction === 1 ? "right" : "left",
      nextCol,
      nextRow,
      nextRotationIndex,
        direction === 1 ? "right" : "left"
      );
      if (resolution.ok && canPlacePiece(state.activePiece, nextCol, nextRow, nextRotationIndex)) {
        state.activePiece.col = nextCol;
      }
    }
  }

    function resolveImpactedFoods(foods, entrySide, anchorCol, anchorRow, rotationIndex, shoveSide) {
      const allowFallbackShove = foods.length === 1;
      let fallbackResolution = null;
      let absorbedCount = 0;

    for (const targetFood of foods) {
      const resolution = tryResolveSettledFoodWithPiece(
        targetFood.col,
        targetFood.row,
        entrySide,
      anchorCol,
      anchorRow,
        rotationIndex,
        shoveSide
      );

      if (!resolution.ok) {
        continue;
      }

      if (resolution.absorbed) {
        absorbedCount += 1;
        continue;
      }

        if (allowFallbackShove && !fallbackResolution) {
          fallbackResolution = resolution;
        }
      }

    if (absorbedCount > 0) {
      return { ok: true, absorbed: true, count: absorbedCount };
    }

    return fallbackResolution ?? { ok: false, absorbed: false };
  }

function rotatePiece() {
  if (!state.activePiece || state.paused || state.levelComplete || state.activePiece.actorType === "bone") {
    return;
  }

  const nextRotationIndex = (state.activePiece.rotationIndex + 1) % state.activePiece.maxRotation;
  if (canPlacePiece(state.activePiece, state.activePiece.col, state.activePiece.row, nextRotationIndex)) {
    state.activePiece.rotationIndex = nextRotationIndex;
    syncHud();
  }
}

  function tryResolveSettledFoodWithPiece(foodCol, foodRow, entrySide, anchorCol, anchorRow, rotationIndex, shoveSide) {
  const foodEntry = board[foodRow][foodCol];
  if (!foodEntry || foodEntry.type !== "food" || !state.activePiece) {
    return { ok: false, absorbed: false };
  }

  const layout = getShapeLayout(state.activePiece.kind, rotationIndex);
  if (!layout) {
    return { ok: false, absorbed: false };
  }

  const impactedTile = (layout.tiles ?? []).find((tile) => {
    const col = anchorCol + tile.x;
    const row = anchorRow + tile.y;
    return col === foodCol && row === foodRow;
  });

  if (!impactedTile) {
    return { ok: false, absorbed: false };
  }

    const contactPiece = {
      kind: impactedTile.sprite === "tubo" ? "tuboUnit" : "codo",
      rotation: impactedTile.rotation,
      col: foodCol,
      row: foodRow,
      anchorCol: foodCol,
      anchorRow: foodRow,
    };

    if (!canPieceAbsorbFromSide(contactPiece, entrySide)) {
      return shoveSide ? shoveFoodSideways(foodCol, foodRow, shoveSide) : { ok: false, absorbed: false };
    }

    return applyRouteToSettledFood(foodEntry, foodCol, foodRow);
  }

  function applyRouteToActiveFood(route) {
    if (!state.activeFood || route.kind === "blocked") {
      return false;
    }

    awardFoodScore(state.activeFood.col, state.activeFood.row);
    state.activeFood = null;
    spawnNextEntityIfIdle();
    return true;
  }

  function applyRouteToSettledFood(foodEntry, sourceCol, sourceRow) {
    board[sourceRow][sourceCol] = null;
    awardFoodScore(sourceCol, sourceRow);
    syncHud();
    return { ok: true, absorbed: true };
  }

function pushSettledFood(col, row, side) {
  const foodEntry = board[row][col];
  if (!foodEntry || foodEntry.type !== "food") {
    return false;
  }

  const delta = directionToDelta(side);
  const nextCol = col + delta.x;
  const nextRow = row + delta.y;

  if (nextRow >= ROWS) {
    if (side === "down" && EXIT_COLUMNS.includes(nextCol)) {
      board[row][col] = null;
      awardFoodScore(nextCol, ROWS - 1);
      syncHud();
      return true;
    }
    return false;
  }

  if (!isInside(nextCol, nextRow)) {
    return false;
  }

  const nextEntry = board[nextRow][nextCol];
  const bossCell = getBossCellInfo(nextCol, nextRow);
  if (!nextEntry) {
    if (bossCell) {
      if (canBossAbsorbFromSide(nextCol, nextRow, oppositeSide(side))) {
        return applyRouteToSettledFood(foodEntry, col, row).ok;
      }
      return false;
    }

    board[nextRow][nextCol] = foodEntry;
    board[row][col] = null;
    return true;
  }

  if (nextEntry.type === "food" && pushSettledFood(nextCol, nextRow, side)) {
    board[nextRow][nextCol] = foodEntry;
    board[row][col] = null;
    return true;
  }

    if (nextEntry.type === "piece") {
      const contactPiece = getPieceFromBoardEntry(nextCol, nextRow, nextEntry);
      if (!canPieceAbsorbFromSide(contactPiece, oppositeSide(side))) {
        return false;
      }

      return applyRouteToSettledFood(foodEntry, col, row);
    }

  return false;
}

function shoveFoodSideways(col, row, side) {
  const result = shiftFoodChain(col, row, side);
  if (!result.ok) {
    return { ok: false, absorbed: false };
  }

  const activeTarget =
    !result.absorbed && result.col !== undefined && result.row !== undefined
      ? { col: result.col, row: result.row }
      : null;
  settleLooseFoods(activeTarget);

  if (!result.absorbed && result.col !== undefined && result.row !== undefined) {
    const shiftedFood = board[result.row][result.col];
    reviveSettledFood(shiftedFood, result.col, result.row);
  }

  syncHud();
  return result;
}

function settleLooseFoods(excludedCell = null) {
  for (let row = ROWS - 2; row >= 0; row -= 1) {
    for (let col = 0; col < COLS; col += 1) {
      const entry = board[row][col];
      if (!entry || entry.type !== "food") {
        continue;
      }

      if (excludedCell && excludedCell.col === col && excludedCell.row === row) {
        continue;
      }

      let targetRow = row;
      while (
        targetRow + 1 < ROWS &&
        board[targetRow + 1][col] === null &&
        !isBossOccupied(col, targetRow + 1) &&
        !(excludedCell && excludedCell.col === col && excludedCell.row === targetRow + 1)
      ) {
        targetRow += 1;
      }

      if (targetRow === row) {
        continue;
      }

      board[row][col] = null;

      if (targetRow === ROWS - 1 && EXIT_COLUMNS.includes(col)) {
        awardFoodScore(col, targetRow);
        continue;
      }

      board[targetRow][col] = entry;
    }
  }
}

function shiftFoodChain(col, row, side) {
  const foodEntry = board[row][col];
  if (!foodEntry || foodEntry.type !== "food") {
    return { ok: false };
  }

  const delta = directionToDelta(side);
  const nextCol = col + delta.x;
  const nextRow = row + delta.y;

  if (nextRow >= ROWS) {
    if (side === "down" && EXIT_COLUMNS.includes(nextCol)) {
      board[row][col] = null;
      awardFoodScore(nextCol, ROWS - 1);
      return { ok: true, absorbed: true };
    }
    return { ok: false };
  }

  if (!isInside(nextCol, nextRow)) {
    return { ok: false };
  }

  const nextEntry = board[nextRow][nextCol];
  const bossCell = getBossCellInfo(nextCol, nextRow);
  if (!nextEntry) {
    if (bossCell) {
      if (canBossAbsorbFromSide(nextCol, nextRow, oppositeSide(side))) {
        board[row][col] = null;
        awardFoodScore(col, row);
        return { ok: true, absorbed: true };
      }
      return { ok: false };
    }

    board[nextRow][nextCol] = foodEntry;
    board[row][col] = null;
    return { ok: true, col: nextCol, row: nextRow, absorbed: false };
  }

  if (nextEntry.type === "food") {
    const chainResult = shiftFoodChain(nextCol, nextRow, side);
    if (!chainResult.ok) {
      return { ok: false };
    }

    board[nextRow][nextCol] = foodEntry;
    board[row][col] = null;
    return { ok: true, col: nextCol, row: nextRow, absorbed: false };
  }

    if (nextEntry.type === "piece") {
      const contactPiece = getPieceFromBoardEntry(nextCol, nextRow, nextEntry);
      if (!canPieceAbsorbFromSide(contactPiece, oppositeSide(side))) {
        return { ok: false };
      }

      board[row][col] = null;
      awardFoodScore(col, row);
    return { ok: true, absorbed: true };
  }

  return { ok: false };
}

  function reviveSettledFood(foodEntry, col, row) {
  if (!foodEntry || foodEntry.type !== "food") {
    return;
  }

  if (isInside(col, row)) {
    board[row][col] = null;
  }

  state.activeFood = {
    key: foodEntry.key,
    col,
    row,
  };
    syncHud();
  }

  function canPieceAbsorbFromSide(piece, entrySide) {
    const layout = getShapeLayout(piece.kind, Math.round(piece.rotation / 90));
    if (!layout) {
      return false;
    }

    const anchorCol = piece.anchorCol ?? piece.col;
    const anchorRow = piece.anchorRow ?? piece.row;
    const localX = piece.col - anchorCol;
    const localY = piece.row - anchorRow;

    return layout.ports.some(
      (port) => port.x === localX && port.y === localY && port.side === entrySide
    );
  }

  function traceFoodPathFromPiece(startPiece, entrySide) {
  let piece = startPiece;
  let side = entrySide;
  const visited = new Set();

  while (true) {
    const visitKey = `${piece.col}:${piece.row}:${side}`;
    if (visited.has(visitKey)) {
      return { kind: "blocked" };
    }
    visited.add(visitKey);

    const layout = getShapeLayout(piece.kind, Math.round(piece.rotation / 90));
    if (layout) {
      const anchorCol = piece.anchorCol ?? piece.col;
      const anchorRow = piece.anchorRow ?? piece.row;
      const localX = piece.col - anchorCol;
      const localY = piece.row - anchorRow;
      const entryPort = layout.ports.find(
        (port) => port.x === localX && port.y === localY && port.side === side
      );

      if (!entryPort) {
        return { kind: "blocked" };
      }

      const exitPort = layout.ports.find((port) => port !== entryPort);
      const exitDelta = directionToDelta(exitPort.side);
      const nextCol = anchorCol + exitPort.x + exitDelta.x;
      const nextRow = anchorRow + exitPort.y + exitDelta.y;
      const exitSide = exitPort.side;

      if (nextRow >= ROWS) {
        if (exitSide === "down" && EXIT_COLUMNS.includes(nextCol)) {
          return { kind: "score", col: nextCol };
        }
        return { kind: "blocked" };
      }

      if (!isInside(nextCol, nextRow)) {
        return { kind: "blocked" };
      }

      const nextEntry = board[nextRow][nextCol];
      if (!nextEntry) {
        return { kind: "place", col: nextCol, row: nextRow };
      }

      if (nextEntry.type === "food") {
        return { kind: "chain", col: nextCol, row: nextRow, side: exitSide };
      }

      if (nextEntry.type !== "piece") {
        return { kind: "blocked" };
      }

      piece = getPieceFromBoardEntry(nextCol, nextRow, nextEntry);
      side = oppositeSide(exitSide);
      continue;
    }

    return { kind: "blocked" };
  }
}

function findConnectedPathFromEntry(entry) {
  return tracePiecePath(entry.col, entry.row, entry.side === "up" ? "up" : entry.side, ({ nextCol, nextRow, exitSide }) => {
    if (nextRow >= ROWS) {
      return exitSide === "down" && EXIT_COLUMNS.includes(nextCol) ? "success" : "blocked";
    }

    if (!isInside(nextCol, nextRow)) {
      return "blocked";
    }

    return null;
  });
}

function checkLevelCompletion() {
  if (isBossLevel() && state.boss) {
    const bossState = getBossConnectionState();
    if (!bossState || bossState.connectedCount < bossState.requiredConnections) {
      return false;
    }

    state.levelComplete = true;
    state.pathHighlight = bossState.highlighted;
    state.pathBlinkMs = 0;
    state.activePiece = null;
    state.activeFood = null;
    unlockNextLevel(state.level);
    showModal(
      "level-complete",
      `Nivel ${state.level} Terminado`,
      getCompletionBodyText(state.level, state.entries.length),
      "Siguiente Nivel",
      "Reiniciar"
    );
    return true;
  }

  const combined = [];
  const seen = new Set();

  for (const entry of state.entries) {
    const path = findConnectedPathFromEntry(entry);
    if (!path) {
      return false;
    }

    for (const cell of path) {
      const key = `${cell.col}:${cell.row}`;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(cell);
      }
    }
  }

  if (combined.length === 0) {
    return false;
  }

  state.levelComplete = true;
  state.pathHighlight = combined;
  state.pathBlinkMs = 0;
  state.activePiece = null;
  state.activeFood = null;
  unlockNextLevel(state.level);
  const entryCount = state.entries.length;
  const body = getCompletionBodyText(state.level, entryCount);
  showModal(
    "level-complete",
    `Nivel ${state.level} Terminado`,
    body,
    "Siguiente Nivel",
    "Reiniciar"
  );
  return true;
}

function triggerFailure(reason) {
  state.failed = true;
  state.activePiece = null;
  state.activeFood = null;
  state.pathHighlight = [];
  state.pathBlinkMs = 0;
  ensureMusicKey("music0", true);
  showModal(
    "failed",
    `Nivel ${state.level} Fallado`,
    reason,
    "Reintentar",
    "Salir al Menu"
  );
}

function isBlocked(col, row, options = {}) {
  if (!isInside(col, row)) {
    return true;
  }

  if (
    !options.ignoreActiveFood &&
    state.activeFood &&
    state.activeFood.col === col &&
    state.activeFood.row === row
  ) {
    return true;
  }

  if (
    !options.ignoreActivePiece &&
    state.activePiece &&
    state.activePiece.col === col &&
    state.activePiece.row === row
  ) {
    return true;
  }

  if (isBossOccupied(col, row)) {
    return true;
  }

  return board[row][col] !== null;
}

function isInside(col, row) {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS;
}

function getCurrentFallInterval() {
  if (state.activeFood) {
    return FOOD_FALL_INTERVAL;
  }

  if (state.activePiece?.actorType === "bone") {
    return FOOD_FALL_INTERVAL;
  }

  if (state.softDrop && state.activePiece) {
    return SOFT_DROP_INTERVAL;
  }

  return FALL_INTERVAL;
}

function syncHud() {
  scoreValue.textContent = String(state.score).padStart(4, "0");
  if (pauseLevel) {
    pauseLevel.textContent = `NIVEL ${state.level}`;
  }
  cabinet.classList.toggle("phase-2", isPhase2Level() && Boolean(images.bg2));
  cabinet.classList.toggle("phase-3", isPhase3Level() && Boolean(images.bg3));
  drawNextPiecePreview();
}

function formatElapsedTime(elapsedMs) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function drawNextPiecePreview() {
  drawEntityPreview(nextPieceCtx, nextPieceCanvas, state.nextEntity);
  drawEntityPreview(
    savedPieceCtx,
    savedPieceCanvas,
    state.savedPiece ? { type: "piece", template: state.savedPiece } : null
  );
}

function drawEntityPreview(targetCtx, targetCanvas, entity) {
  targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

  if (!entity) {
    return;
  }

  if (entity.type === "food") {
    const image = images[getFoodVisualKey(entity.key)];
    if (!image) {
      return;
    }

    const scale = Math.min(
      (targetCanvas.width - 18) / image.width,
      (targetCanvas.height - 18) / image.height
    );
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;

    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.drawImage(
      image,
      (targetCanvas.width - drawWidth) / 2,
      (targetCanvas.height - drawHeight) / 2,
      drawWidth,
      drawHeight
    );
    targetCtx.restore();
    return;
  }

  if (entity.type === "bone") {
    const image = getBoneVisualImage(entity.template.key, entity.template.animOffsetMs);
    const rotation = entity.template.rotationIndex % 2 === 1 ? 90 : 0;
    const widthCells = getObstacleWidth(entity.template, rotation);
    const heightCells = getObstacleHeight(entity.template, rotation);
    const scale = Math.min(
      (targetCanvas.width - 18) / (widthCells * CELL),
      (targetCanvas.height - 18) / (heightCells * CELL)
    );
    const drawWidth = widthCells * CELL * scale;
    const drawHeight = heightCells * CELL * scale;
    targetCtx.save();
    targetCtx.translate(
      (targetCanvas.width - drawWidth) / 2 + drawWidth / 2,
      (targetCanvas.height - drawHeight) / 2 + drawHeight / 2
    );
    targetCtx.rotate((rotation * Math.PI) / 180);
    targetCtx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    targetCtx.restore();
    return;
  }

  const layout = getShapeLayout(entity.template.kind, entity.template.rotationIndex);
  if (!layout) {
    return;
  }

  const scale = Math.min(
    (targetCanvas.width - 18) / (layout.width * CELL),
    (targetCanvas.height - 18) / (layout.height * CELL)
  );
  const offsetX = (targetCanvas.width - layout.width * CELL * scale) / 2;
  const offsetY = (targetCanvas.height - layout.height * CELL * scale) / 2;
  drawPieceComposite(targetCtx, layout, offsetX, offsetY, scale, 0);
}

function clonePieceTemplateByKind(kind, rotationIndex = 0) {
  const template = pieceTemplates.find((candidate) => candidate.kind === kind);
  if (!template) {
    return null;
  }

  return {
    ...template,
    rotationIndex,
  };
}

function saveCurrentPiece() {
  if (!state.activePiece || state.activeFood || state.paused || state.levelComplete || state.failed) {
    return;
  }

  if (!state.canSavePiece || state.activePiece.actorType === "bone") {
    return;
  }

  const currentTemplate = clonePieceTemplateByKind(state.activePiece.kind, 0);
  if (!currentTemplate) {
    return;
  }

  state.canSavePiece = false;

  if (!state.savedPiece) {
    state.savedPiece = currentTemplate;
    state.activePiece = null;
    spawnNextEntity();
    syncHud();
    return;
  }

  const swapTemplate = state.savedPiece;
  state.savedPiece = currentTemplate;
  state.activePiece = {
    ...swapTemplate,
    col: PIECE_SPAWN_COL,
    row: 0,
    rotationIndex: swapTemplate.rotationIndex ?? 0,
  };

  if (!canPlacePiece(state.activePiece, state.activePiece.col, state.activePiece.row, state.activePiece.rotationIndex)) {
    state.activePiece = null;
    triggerFailure("No hay espacio para colocar mas piezas.");
    return;
  }

  syncHud();
}

function syncPauseButton() {
  pauseIcon.textContent = state.paused ? ">" : "||";
  pauseButton.classList.toggle("is-paused", state.paused);
}

function showModal(mode, title, body, primaryLabel, secondaryLabel, tertiaryLabel = "") {
  state.modalMode = mode;
  modalOverlay.classList.remove("mode-paused", "mode-failed", "mode-level-complete");
  modalOverlay.classList.add(`mode-${mode}`);
  modalTitle.textContent = title;
  modalBody.textContent = body;
  modalPrimary.textContent = primaryLabel;
  modalSecondary.textContent = secondaryLabel;
  if (tertiaryLabel) {
    modalTertiary.textContent = tertiaryLabel;
    modalTertiary.classList.remove("hidden");
  } else {
    modalTertiary.classList.add("hidden");
  }
  modalOverlay.classList.remove("hidden");
}

function hideModal() {
  state.modalMode = null;
  modalOverlay.classList.add("hidden");
  modalOverlay.classList.remove("mode-paused", "mode-failed", "mode-level-complete");
  modalTertiary.classList.add("hidden");
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCabinetShadow();
  drawBoardFrame();
  drawGrid();
  drawEndpoints();
  drawPathHighlight();
  drawStaticActors();
  drawSettledFoods();
  drawLockedPieces();
  drawActiveFood();
  drawActivePiece();
  drawLevelIndicator();
  drawBanner();
  drawPausedOverlay();
  drawEffects();
}

function renderFrontUi() {
  uiFrameCtx.clearRect(0, 0, uiFrameCanvas.width, uiFrameCanvas.height);
  if (frontUi.classList.contains("hidden")) {
    return;
  }
  drawUiOrganicFrame();
}

function drawUiOrganicFrame() {
  const frameImage = getAnimatedSprite(
    getOrganicFrameSpriteKey(),
    getOrganicFrameSpeedMultiplier("ui")
  );
  if (!frameImage) {
    return;
  }

  const frameX = 34;
  const frameY = 30;
  const frameWidth = uiFrameCanvas.width - 68;
  const frameHeight = uiFrameCanvas.height - 60;
  const frameOffset = 29;
  const verticalLength = frameHeight + 42;
  const horizontalLength = frameWidth;

  roundRect(uiFrameCtx, frameX, frameY, frameWidth, frameHeight, 28);
  uiFrameCtx.fillStyle = "#3a151c";
  uiFrameCtx.fill();

  uiFrameCtx.save();
  roundRect(uiFrameCtx, frameX, frameY, frameWidth, frameHeight, 28);
  uiFrameCtx.clip();

  drawRepeatedFrameStripOnContext(
    uiFrameCtx,
    frameImage,
    frameX - frameOffset,
    frameY - frameOffset,
    verticalLength,
    "vertical"
  );
  drawRepeatedFrameStripOnContext(
    uiFrameCtx,
    frameImage,
    frameX + frameWidth - ORGANIC_FRAME_THICKNESS + frameOffset,
    frameY - frameOffset,
    verticalLength,
    "vertical"
  );
  drawRepeatedFrameStripOnContext(
    uiFrameCtx,
    frameImage,
    frameX - frameOffset,
    frameY - frameOffset,
    horizontalLength,
    "horizontal"
  );
  drawRepeatedFrameStripOnContext(
    uiFrameCtx,
    frameImage,
    frameX - frameOffset,
    frameY + frameHeight - ORGANIC_FRAME_THICKNESS + frameOffset,
    horizontalLength,
    "horizontal"
  );
  uiFrameCtx.restore();
}

function drawCabinetShadow() {
  // Reserved for future cabinet FX. The playfield should stay visually clean.
}

function drawBoardFrame() {
  roundRect(ctx, FRAME_X, FRAME_Y, FRAME_WIDTH, FRAME_HEIGHT, 22);
  ctx.fillStyle = getBoardBackgroundColor();
  ctx.fill();

  drawButtBase();
  drawOrganicFrame();

  roundRect(ctx, FRAME_X, FRAME_Y, FRAME_WIDTH, FRAME_HEIGHT, 22);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.stroke();

  roundRect(ctx, BOARD_X + 6, BOARD_Y + 6, COLS * CELL - 12, ROWS * CELL - 12, 16);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.stroke();
}

function drawOrganicFrame() {
  const frameImage = getAnimatedSprite(
    getOrganicFrameSpriteKey(),
    getOrganicFrameSpeedMultiplier("board")
  );
  if (!frameImage) {
    return;
  }

  const frameOffset = 27;
  const leftX = FRAME_X - frameOffset;
  const rightX = FRAME_X + FRAME_WIDTH - ORGANIC_FRAME_THICKNESS + frameOffset;
  const topY = FRAME_Y - frameOffset;
  const bottomY = FRAME_Y + FRAME_HEIGHT - ORGANIC_FRAME_THICKNESS + frameOffset;
  const verticalLength = FRAME_HEIGHT + 40;
  const horizontalLength = FRAME_WIDTH;

  ctx.save();
  roundRect(ctx, FRAME_X, FRAME_Y, FRAME_WIDTH, FRAME_HEIGHT, 22);
  ctx.clip();

  drawRepeatedFrameStripOnContext(ctx, frameImage, leftX, topY, verticalLength, "vertical");
  drawRepeatedFrameStripOnContext(ctx, frameImage, rightX, topY, verticalLength, "vertical");
  drawRepeatedFrameStripOnContext(ctx, frameImage, leftX, topY, horizontalLength, "horizontal");
  drawRepeatedFrameStripOnContext(ctx, frameImage, leftX, bottomY, horizontalLength, "horizontal");
  ctx.restore();
}

function drawRepeatedFrameStripOnContext(targetCtx, image, x, y, length, orientation) {
  const scale = 1.5;
  const baseThickness = ORGANIC_FRAME_THICKNESS;
  const baseSegment = CELL;
  const thickness = baseThickness * scale;
  const segment = baseSegment * scale;
  const step = baseSegment - 4;
  const thicknessOffset = (thickness - baseThickness) / 2;
  const segmentOffset = (segment - baseSegment) / 2;

  if (orientation === "vertical") {
    for (let offset = 0; offset < length; offset += step) {
      const drawHeight = Math.min(segment, length - offset);
      targetCtx.drawImage(
        image,
        x - thicknessOffset,
        y + offset - segmentOffset,
        thickness,
        drawHeight
      );
    }
    return;
  }

  for (let offset = 0; offset < length; offset += step) {
    const drawWidth = Math.min(segment, length - offset);
    targetCtx.save();
    targetCtx.translate(
      x + offset + baseSegment / 2,
      y + baseThickness / 2
    );
    targetCtx.rotate(Math.PI / 2);
    targetCtx.drawImage(
      image,
      -thickness / 2,
      -drawWidth / 2 - segmentOffset,
      thickness,
      drawWidth
    );
    targetCtx.restore();
  }
}

function drawGrid() {
  ctx.save();
  ctx.translate(BOARD_X, BOARD_Y);
  ctx.fillStyle = getBoardBackgroundColor();
  ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
  ctx.lineWidth = 1;

  for (let col = 0; col <= COLS; col += 1) {
    const x = col * CELL;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ROWS * CELL);
    ctx.stroke();
  }

  for (let row = 0; row <= ROWS; row += 1) {
    const y = row * CELL;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(COLS * CELL, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawEndpoints() {
  const startTube = getAnimatedSprite("inicio");
  if (startTube) {
    for (const entry of state.entries) {
      drawEntryTube(startTube, entry);
    }
  }

  drawButtLabel();
}

function drawEntryTube(image, entry) {
  const size = CELL;
  const centerX =
    entry.side === "left"
      ? BOARD_X - size / 2
      : entry.side === "right"
        ? BOARD_X + COLS * CELL + size / 2
        : BOARD_X + entry.col * CELL + size / 2;
  const centerY =
    entry.side === "up"
      ? BOARD_Y - size / 2
      : BOARD_Y + entry.row * CELL + size / 2;
  const rotation =
    entry.side === "left" ? -90 : entry.side === "right" ? 90 : 0;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

function drawButtBase() {
  const buttCenterX = BOARD_X + (EXIT_COLUMNS[0] + 1.5) * CELL;
  const buttCenterY = BOARD_Y + ROWS * CELL + 14;
  ctx.fillStyle = isPhase3Level() ? "#051d2b" : "#280b12";
  ctx.beginPath();
  ctx.ellipse(buttCenterX, buttCenterY, CELL * 1.5, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawButtLabel() {
  const buttCenterX = BOARD_X + (EXIT_COLUMNS[0] + 1.5) * CELL;
  const buttCenterY = BOARD_Y + ROWS * CELL + 14;
  ctx.fillStyle = "rgba(240, 240, 248, 0.96)";
  ctx.font = 'bold 15px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(getExitLabel(), buttCenterX, buttCenterY + 5);
}

function drawPathHighlight() {
  if (!state.levelComplete || state.pathHighlight.length === 0) {
    return;
  }

  const alpha = 0.18 + 0.24 * (0.5 + 0.5 * Math.sin(state.pathBlinkMs / 130));
  ctx.save();
  ctx.translate(BOARD_X, BOARD_Y);
  ctx.fillStyle = `rgba(255, 110, 238, ${alpha})`;
  for (const cell of state.pathHighlight) {
    ctx.fillRect(cell.col * CELL, cell.row * CELL, CELL, CELL);
  }
  ctx.restore();
}

function drawStaticActors() {
  drawBoss();

  for (const actor of state.bones) {
    const widthCells = getObstacleWidth(actor);
    const heightCells = getObstacleHeight(actor);
    drawSprite(getBoneVisualImage(actor.key, actor.animOffsetMs), actor.col, actor.row, actor.rotation, widthCells, heightCells, 0, true);
  }
}

function drawLockedPieces() {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
        const entry = board[row][col];
        if (entry && entry.type === "piece") {
          const imageKey = entry.kind === "tuboUnit" ? "tubo" : "codo";
        drawSprite(getAnimatedSprite(imageKey), col, row, entry.rotation, 1, 1, 0, false);
      }
    }
  }
}

function drawSettledFoods() {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const entry = board[row][col];
      if (entry && entry.type === "food") {
        drawSprite(images[getFoodVisualKey(entry.key)], col, row, 0, 1, 1);
      }
    }
  }
}

function drawActivePiece() {
  if (!state.activePiece) {
    return;
  }

  if (state.activePiece.actorType === "bone") {
    const rotation = (state.activePiece.rotationIndex % 2) * 90;
    const widthCells = getObstacleWidth(state.activePiece, rotation);
    const heightCells = getObstacleHeight(state.activePiece, rotation);
    const growth = state.activePiece.growDuration
      ? easeOutCubic((state.activePiece.growMs ?? 0) / state.activePiece.growDuration)
      : 1;
    drawSprite(
      getBoneVisualImage(state.activePiece.key, state.activePiece.animOffsetMs),
      state.activePiece.col,
      state.activePiece.row,
      rotation,
      widthCells,
      heightCells,
      isTumorKey(state.activePiece.key) ? 0 : 0.18,
      true,
      growth
    );
    return;
  }

  const layout = getShapeLayout(state.activePiece.kind, state.activePiece.rotationIndex);
  drawPieceComposite(ctx, layout, BOARD_X + state.activePiece.col * CELL, BOARD_Y + state.activePiece.row * CELL, 1, 0.18);
}

function drawActiveFood() {
  if (!state.activeFood) {
    return;
  }

  drawSprite(images[getFoodVisualKey(state.activeFood.key)], state.activeFood.col, state.activeFood.row, 0, 1, 1);
}

function drawLevelIndicator() {}

function drawBanner() {
  if (!state.bannerText || state.bannerMs <= 0) {
    return;
  }

  const alpha = Math.min(1, state.bannerMs / 350);
  ctx.save();
  ctx.globalAlpha = alpha;
  roundRect(ctx, BOARD_X + 36, BOARD_Y + 238, COLS * CELL - 72, 72, 20);
  ctx.fillStyle = "rgba(8, 10, 16, 0.72)";
  ctx.fill();
  ctx.fillStyle = "#ffd85f";
  ctx.font = 'bold 22px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = "center";
    ctx.fillText(state.bannerText, canvas.width / 2, BOARD_Y + 283);
    ctx.restore();
  }

function drawEffects() {
  if (state.effects.length === 0) {
    return;
  }

  for (const effect of state.effects) {
    const alpha = 1 - effect.life / effect.maxLife;
    if (effect.type === "text") {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffd85f";
      ctx.font = 'bold 24px "Trebuchet MS", Arial, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(effect.text, effect.x, effect.y);
      ctx.restore();
      continue;
    }

    if (effect.type === "rowflash") {
      ctx.save();
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = "#f4fbff";
      ctx.fillRect(effect.x, effect.y, CELL, CELL);
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = effect.color;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, effect.radius * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPausedOverlay() {
  if (!state.paused || state.modalMode !== "paused") {
    return;
  }

  ctx.fillStyle = "rgba(7, 8, 12, 0.45)";
  ctx.fillRect(BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL);
}

function drawSprite(image, col, row, rotation, widthCells, heightCells, highlight = 0, preserveAspectOnRotation = false, growth = 1) {
  const spriteImage = image ?? null;
  if (!spriteImage) {
    return;
  }

  const x = BOARD_X + col * CELL;
  const y = BOARD_Y + row * CELL;
  const width = widthCells * CELL;
  const height = heightCells * CELL;
  const swapDimensions = preserveAspectOnRotation && rotation % 180 !== 0;
  const drawWidth = swapDimensions ? height : width;
  const drawHeight = swapDimensions ? width : height;

  if (highlight) {
    ctx.save();
    ctx.fillStyle = `rgba(68, 255, 122, ${highlight})`;
    ctx.fillRect(x, y, width, height);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate((rotation * Math.PI) / 180);

  const clampedGrowth = Math.max(0, Math.min(1, growth));
  const grownWidth = drawWidth * clampedGrowth;
  const grownHeight = drawHeight * clampedGrowth;
  ctx.drawImage(
    spriteImage,
    -grownWidth / 2,
    -grownHeight / 2,
    grownWidth,
    grownHeight
  );
  ctx.restore();
}

function easeOutCubic(value) {
  const t = Math.max(0, Math.min(1, value));
  return 1 - Math.pow(1 - t, 3);
}

function drawPieceComposite(targetCtx, layout, originX, originY, scale = 1, highlight = 0) {
  if (!layout) {
    return;
  }

  if (highlight) {
    targetCtx.save();
    targetCtx.fillStyle = `rgba(68, 255, 122, ${highlight})`;
    targetCtx.fillRect(originX, originY, layout.width * CELL * scale, layout.height * CELL * scale);
    targetCtx.restore();
  }

    for (const tile of layout.tiles ?? []) {
    const image = getAnimatedSprite(tile.sprite);
    if (!image) {
      continue;
    }

    const tileX = originX + tile.x * CELL * scale;
    const tileY = originY + tile.y * CELL * scale;
    const drawSize = CELL * scale + (scale >= 1 ? 1 : 0.45);
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.translate(tileX + (CELL * scale) / 2, tileY + (CELL * scale) / 2);
    targetCtx.rotate((tile.rotation * Math.PI) / 180);
    targetCtx.drawImage(image, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    targetCtx.restore();
  }
}

function getAnimatedSprite(key, speedMultiplier = null, frameOffsetMs = 0) {
  const resolvedKey = getAnimatedSpriteKey(key);
  const frames = animatedImages[resolvedKey];
  if (!frames || frames.length === 0) {
    return images[resolvedKey] ?? images[key];
  }

  const frameDuration =
      speedMultiplier !== null
        ? ANIMATION_FRAME_MS * speedMultiplier
        : resolvedKey === "marco"
          ? ANIMATION_FRAME_MS * 2
          : resolvedKey === "2marco"
            ? ANIMATION_FRAME_MS * 2
          : ANIMATION_FRAME_MS;
  const frameIndex = Math.floor((performance.now() + frameOffsetMs) / frameDuration) % frames.length;
  return frames[frameIndex] ?? images[resolvedKey] ?? images[key];
}

function getBossOccupiedCells(boss = state.boss) {
  const bossDef = getBossDefinition(boss?.level, boss);
  if (!boss || !bossDef) {
    return [];
  }

  return bossDef.occupiedCells.map((cell) => ({
    col: boss.col + cell.x,
    row: boss.row + cell.y,
    localX: cell.x,
    localY: cell.y,
  }));
}

function getBossCellInfo(col, row, boss = state.boss) {
  const bossDef = getBossDefinition(boss?.level, boss);
  if (!boss || !bossDef) {
    return null;
  }

  const localX = col - boss.col;
  const localY = row - boss.row;
  const occupied = bossDef.occupiedCells.some((cell) => cell.x === localX && cell.y === localY);
  if (!occupied) {
    return null;
  }

  return {
    boss,
    col,
    row,
    localX,
    localY,
  };
}

function isBossOccupied(col, row, boss = state.boss) {
  return Boolean(getBossCellInfo(col, row, boss));
}

function getBossPortAbsolute(boss, portKey) {
  const bossDef = getBossDefinition(boss?.level, boss);
  const port = bossDef?.ports?.[portKey];
  if (!boss || !port) {
    return null;
  }

  return {
    key: portKey,
    side: port.side,
    col: boss.col + port.x,
    row: boss.row + port.y,
  };
}

function canBossAbsorbFromSide(col, row, entrySide, boss = state.boss) {
  const bossCell = getBossCellInfo(col, row, boss);
  if (!bossCell) {
    return false;
  }

  const bossDef = getBossDefinition(boss?.level, boss);
  return Object.values(bossDef?.ports ?? {}).some(
    (port) =>
      bossCell.localX === port.x &&
      bossCell.localY === port.y &&
      port.side === entrySide
  );
}

function tracePiecePath(startCol, startRow, entrySide, resolveTarget) {
  const startEntry = board[startRow]?.[startCol];
  if (!startEntry || startEntry.type !== "piece") {
    return null;
  }

  let piece = getPieceFromBoardEntry(startCol, startRow, startEntry);
  let side = entrySide;
  const visited = new Set();
  const highlighted = [];
  const highlightedKeys = new Set();

  while (true) {
    const visitKey = `${piece.col}:${piece.row}:${side}`;
    if (visited.has(visitKey)) {
      return null;
    }
    visited.add(visitKey);

    const layout = getShapeLayout(piece.kind, Math.round(piece.rotation / 90));
    if (!layout) {
      return null;
    }

    const anchorCol = piece.anchorCol ?? piece.col;
    const anchorRow = piece.anchorRow ?? piece.row;
    for (const cell of layout.cells) {
      const absCol = anchorCol + cell.x;
      const absRow = anchorRow + cell.y;
      const key = `${absCol}:${absRow}`;
      if (!highlightedKeys.has(key)) {
        highlightedKeys.add(key);
        highlighted.push({ col: absCol, row: absRow });
      }
    }

    const localX = piece.col - anchorCol;
    const localY = piece.row - anchorRow;
    const entryPort = layout.ports.find(
      (port) => port.x === localX && port.y === localY && port.side === side
    );

    if (!entryPort) {
      return null;
    }

    const exitPort = layout.ports.find((port) => port !== entryPort);
    if (!exitPort) {
      return null;
    }

    const exitDelta = directionToDelta(exitPort.side);
    const nextCol = anchorCol + exitPort.x + exitDelta.x;
    const nextRow = anchorRow + exitPort.y + exitDelta.y;
    const exitSide = exitPort.side;

    const outcome = resolveTarget({
      nextCol,
      nextRow,
      exitSide,
      highlighted,
      highlightedKeys,
    });

    if (outcome === "success") {
      return highlighted;
    }

    if (outcome === "blocked") {
      return null;
    }

    if (!isInside(nextCol, nextRow)) {
      return null;
    }

    const nextEntry = board[nextRow][nextCol];
    if (!nextEntry || nextEntry.type !== "piece") {
      return null;
    }

    piece = getPieceFromBoardEntry(nextCol, nextRow, nextEntry);
    side = oppositeSide(exitSide);
  }
}

function findConnectedPathFromEntryToBossPort(entry, portKey, boss = state.boss) {
  const port = getBossPortAbsolute(boss, portKey);
  if (!port) {
    return null;
  }

  return tracePiecePath(entry.col, entry.row, entry.side, ({ nextCol, nextRow, exitSide }) => {
    if (!isInside(nextCol, nextRow)) {
      return "blocked";
    }

    if (nextCol === port.col && nextRow === port.row) {
      return exitSide === oppositeSide(port.side) ? "success" : "blocked";
    }

    if (isBossOccupied(nextCol, nextRow, boss)) {
      return "blocked";
    }

    return null;
  });
}

function findConnectedPathFromBossPortToExit(portKey, boss = state.boss) {
  const port = getBossPortAbsolute(boss, portKey);
  if (!port) {
    return null;
  }

  const delta = directionToDelta(port.side);
  const startCol = port.col + delta.x;
  const startRow = port.row + delta.y;
  if (!isInside(startCol, startRow)) {
    return null;
  }

  return tracePiecePath(startCol, startRow, oppositeSide(port.side), ({ nextCol, nextRow, exitSide }) => {
    if (nextRow >= ROWS) {
      return exitSide === "down" && EXIT_COLUMNS.includes(nextCol) ? "success" : "blocked";
    }

    if (!isInside(nextCol, nextRow)) {
      return "blocked";
    }

    if (isBossOccupied(nextCol, nextRow, boss)) {
      return "blocked";
    }

    return null;
  });
}

function getBossConnectionState(boss = state.boss) {
  const bossDef = getBossDefinition(boss?.level, boss);
  if (!boss || !bossDef) {
    return null;
  }

  const entryPaths = bossDef.entryPortKeys.map((portKey, index) =>
    state.entries[index] ? findConnectedPathFromEntryToBossPort(state.entries[index], portKey, boss) : null
  );
  const exitPaths = bossDef.exitPortKeys.map((portKey) => findConnectedPathFromBossPortToExit(portKey, boss));
  const highlighted = [];
  const seen = new Set();

  for (const cell of getBossOccupiedCells(boss)) {
    const key = `${cell.col}:${cell.row}`;
    if (!seen.has(key)) {
      seen.add(key);
      highlighted.push({ col: cell.col, row: cell.row });
    }
  }

  for (const path of [...entryPaths, ...exitPaths]) {
    if (!path) {
      continue;
    }
    for (const cell of path) {
      const key = `${cell.col}:${cell.row}`;
      if (!seen.has(key)) {
        seen.add(key);
        highlighted.push(cell);
      }
    }
  }

  return {
    connectedCount: [...entryPaths, ...exitPaths].filter(Boolean).length,
    requiredConnections: bossDef.entryPortKeys.length + bossDef.exitPortKeys.length,
    entryPaths,
    exitPaths,
    highlighted,
  };
}

function drawBoss() {
  const bossDef = getBossDefinition();
  if (!state.boss || !bossDef) {
    return;
  }

  const bossState = getBossConnectionState();
  const connectedCount = bossState?.connectedCount ?? 0;
  const vivid = connectedCount > 0;
  let speedMultiplier = bossDef.slowSpeedMultiplier ?? 2;
  if (connectedCount >= bossDef.requiredConnections) {
    speedMultiplier = bossDef.winSpeedMultiplier ?? 1;
  } else if (connectedCount >= (bossDef.normalSpeedAtConnections ?? bossDef.requiredConnections)) {
    speedMultiplier = 1;
  }
  const spriteKey = vivid ? state.boss.vividKey : state.boss.dullKey;
  const image = getAnimatedSprite(spriteKey, speedMultiplier);
  if (!image) {
    return;
  }

  const drawX = BOARD_X + state.boss.col * CELL;
  const drawY = BOARD_Y + state.boss.row * CELL;
  const drawWidth = state.boss.width * CELL;
  const drawHeight = state.boss.height * CELL;

  ctx.save();
  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  if (state.bossFlashMs > 0) {
    const flashImage = getAnimatedSprite(state.boss.flashKey, speedMultiplier);
    if (flashImage) {
      ctx.globalAlpha = 0.2 + 0.6 * (state.bossFlashMs / BOSS_FLASH_MS);
      ctx.drawImage(flashImage, drawX, drawY, drawWidth, drawHeight);
    } else {
      ctx.globalAlpha = 0.2 + 0.45 * (state.bossFlashMs / BOSS_FLASH_MS);
      ctx.fillStyle = "#ffffff";
      for (const cell of getBossOccupiedCells()) {
        ctx.fillRect(BOARD_X + cell.col * CELL, BOARD_Y + cell.row * CELL, CELL, CELL);
      }
    }
  }
  ctx.restore();
}

function isPhase2Level(level = state.level) {
  return level >= 4 && level <= 6;
}

function isPhase3Level(level = state.level) {
  return level >= 7 && level <= 10;
}

function isPhase2AnimatedKey(key) {
  return key === "vena" || key === "vodo" || key === "vinicio";
}

function getBoardBackgroundColor(level = state.level) {
  return isPhase3Level(level) ? "#1a3346" : "#380713";
}

function getOrganicFrameSpriteKey() {
  if (isPhase3Level() && animatedImages["3tubo"]?.length) {
    return "3tubo";
  }

  if (isPhase2Level()) {
    if (animatedImages["2marco"]?.length) {
      return "2marco";
    }
    if (animatedImages.vena?.length) {
      return "vena";
    }
  }
  return "marco";
}

function getOrganicFrameSpeedMultiplier(surface = "board") {
  if (isPhase3Level()) {
    return 2;
  }

  if (isPhase2Level()) {
    return 2;
  }

  return surface === "ui" ? 1 : null;
}

function getLevelObjectiveBanner(level = state.level) {
  const bossDef = getBossDefinition(level);
  if (bossDef) {
    return bossDef.objectiveText;
  }

  if (isPhase3Level(level)) {
    const entryCount = getEntryCountForLevel(level);
    return entryCount === 1
      ? "Conecta el Nervio con la Médula"
      : "Conecta los Nervios con la Médula";
  }

  if (isPhase2Level(level)) {
    const entryCount = getEntryCountForLevel(level);
    return entryCount === 1
      ? "Conecta la vena con el Riñon"
      : "Conecta las venas con el Riñon";
  }

  return "Conecta las tripas con el trasero";
}

function getCompletionBodyText(level, entryCount) {
  const bossDef = getBossDefinition(level);
  if (bossDef) {
    return bossDef.completionText;
  }

  if (isPhase3Level(level)) {
    return entryCount === 1
      ? "El Nervio quedo conectado. Continua para pasar al siguiente nivel."
      : "Los Nervios quedaron conectados. Continua para pasar al siguiente nivel.";
  }

  if (isPhase2Level(level)) {
    return entryCount === 1
      ? "La vena quedo conectada. Continua para pasar al siguiente nivel."
      : "Las venas quedaron conectadas. Continua para pasar al siguiente nivel.";
  }

  return entryCount === 1
    ? "La tripa quedo conectada. Continua para pasar al siguiente nivel."
    : "Las tripas quedaron conectadas. Continua para pasar al siguiente nivel.";
}

function getExitLabel(level = state.level) {
  if (isPhase3Level(level)) {
    return "Médula";
  }

  return isPhase2Level(level) ? "Riñon" : "Trasero";
}

function getAnimatedSpriteKey(key) {
  if (isPhase3Level()) {
    const phase3Map = {
      tubo: "3tubo",
      codo: "3codo",
      inicio: "3inicio",
    };

    const mapped = phase3Map[key];
    if (!mapped) {
      return key;
    }

    const frames = animatedImages[mapped];
    return frames && frames.length > 0 ? mapped : key;
  }

  if (!isPhase2Level()) {
    return key;
  }

  const phase2Map = {
    tubo: "vena",
    codo: "vodo",
    inicio: "vinicio",
  };

  const mapped = phase2Map[key];
  if (!mapped) {
    return key;
  }

  const frames = animatedImages[mapped];
  return frames && frames.length > 0 ? mapped : key;
}

function getBoneVisualKey(key) {
  if (isPhase3Level()) {
    if (key === "tumor_2") {
      return animatedImages["2tumor"]?.length ? "2tumor" : "1tumor";
    }
    return animatedImages["1tumor"]?.length ? "1tumor" : key;
  }

  if (!isPhase2Level()) {
    return key;
  }

  const phase2Map = {
    hueso1: "colesterol_1",
    hueso2: "colesterol_2",
    hueso3: "colesterol_3",
  };

  const mapped = phase2Map[key];
  return mapped && images[mapped] ? mapped : key;
}

function getBoneVisualImage(key, animOffsetMs = 0) {
  const visualKey = getBoneVisualKey(key);
  const speedMultiplier = isTumorKey(key) ? 2 : null;
  return getAnimatedSprite(visualKey, speedMultiplier, animOffsetMs) ?? images[visualKey] ?? images[key];
}

function getFoodVisualKey(key) {
  return images[key] ? key : "comida1";
}

function directionToDelta(side) {
  if (side === "up") {
    return { x: 0, y: -1 };
  }
  if (side === "down") {
    return { x: 0, y: 1 };
  }
  if (side === "left") {
    return { x: -1, y: 0 };
  }
  return { x: 1, y: 0 };
}

function oppositeSide(side) {
  if (side === "up") {
    return "down";
  }
  if (side === "down") {
    return "up";
  }
  if (side === "left") {
    return "right";
  }
  return "left";
}

function randomFoodKey() {
  let keys = ["comida1", "comida2", "comida3"];
  if (isPhase3Level()) {
    return images.energy ? "energy" : keys[Math.floor(Math.random() * keys.length)];
  }

  if (isPhase2Level()) {
    if (images.globulo_rojo && images.globulo_blanco) {
      keys = ["globulo_rojo", "globulo_blanco"];
    } else if (images.globulo_rojo) {
      keys = ["globulo_rojo", "globulo_rojo"];
    }
  }
  return keys[Math.floor(Math.random() * keys.length)];
}

function randomEntryColumn() {
  return ENTRY_COLUMNS[Math.floor(Math.random() * ENTRY_COLUMNS.length)];
}

function keepsOneHorizontalEdgeFree(spawnCol) {
  const leftOccupied = board[0][0] !== null || spawnCol === 0;
  const rightOccupied = board[0][COLS - 1] !== null || spawnCol === COLS - 1;
  return !(leftOccupied && rightOccupied);
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function pressAndHold(button, action) {
  let holdTimer = null;

  const start = (event) => {
    event.preventDefault();
    action();
    holdTimer = window.setInterval(action, 120);
  };

  const stop = () => {
    if (holdTimer) {
      clearInterval(holdTimer);
      holdTimer = null;
    }
  };

  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointerleave", stop);
  button.addEventListener("pointercancel", stop);
}

function holdSoftDrop(button) {
  const start = (event) => {
    event.preventDefault();
    state.softDrop = true;
    if (state.activePiece && !state.paused) {
      dropPiece();
    }
  };

  const stop = () => {
    state.softDrop = false;
  };

  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointerleave", stop);
  button.addEventListener("pointercancel", stop);
}

function togglePause() {
  if (state.levelComplete || state.menuActive) {
    return;
  }

  state.paused = !state.paused;
  state.softDrop = false;
  state.lastDropAt = 0;
  if (state.paused) {
    showModal("paused", "Pausa", "", "Continuar", "Reiniciar", "Salir al Menu");
  } else {
    hideModal();
  }
  syncPauseButton();
  syncHud();
}

function handleModalPrimary() {
  if (state.modalMode === "paused") {
    state.paused = false;
    state.lastDropAt = 0;
    hideModal();
    syncPauseButton();
    return;
  }

  if (state.modalMode === "level-complete") {
    loadLevel(state.level + 1);
    return;
  }

  if (state.modalMode === "failed") {
    loadLevel(state.level, { resetClock: true });
  }
}

function handleModalSecondary() {
  if (state.modalMode === "failed") {
    bootInterface({ preserveMenuMusic: state.currentMusicKey === "music0" });
    return;
  }

  loadLevel(state.level, { resetClock: true });
}

function handleModalTertiary() {
  if (state.modalMode === "paused" || state.modalMode === "failed") {
    bootInterface({ preserveMenuMusic: state.currentMusicKey === "music0" });
  }
}

pressAndHold(moveLeftButton, () => movePiece(-1));
pressAndHold(moveRightButton, () => movePiece(1));
holdSoftDrop(moveDownButton);
rotateButton.addEventListener("click", rotatePiece);
savePieceButton.addEventListener("click", saveCurrentPiece);
pauseButton.addEventListener("click", togglePause);
modalPrimary.addEventListener("click", handleModalPrimary);
modalSecondary.addEventListener("click", handleModalSecondary);
modalTertiary.addEventListener("click", handleModalTertiary);
playButton.addEventListener("click", showLevelScreen);
highscoresButton.addEventListener("click", (event) => event.preventDefault());
backToMenuButton.addEventListener("click", showStartScreen);
musicToggleButton.addEventListener("click", toggleMusicMute);
playerNameInput.addEventListener("input", (event) => {
  const normalized = normalizePlayerName(event.target.value);
  if (event.target.value !== normalized) {
    event.target.value = normalized;
  }
});
playerNameInput.addEventListener("change", (event) => {
  setPlayerName(event.target.value);
});
playerNameInput.addEventListener("blur", (event) => {
  setPlayerName(event.target.value);
});
playerNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    setPlayerName(event.currentTarget.value);
    event.currentTarget.blur();
  }
});
window.addEventListener("pointerdown", () => {
  ensureMusicPlaying();
}, { passive: true });

window.addEventListener("keydown", (event) => {
  if (state.menuActive) {
    return;
  }
  ensureMusicPlaying();
  if (event.code === "ArrowLeft") {
    event.preventDefault();
    movePiece(-1);
  } else if (event.code === "ArrowRight") {
    event.preventDefault();
    movePiece(1);
  } else if (event.code === "ArrowDown") {
    event.preventDefault();
    state.softDrop = true;
  } else if (event.code === "ControlLeft" || event.code === "ControlRight") {
    event.preventDefault();
    saveCurrentPiece();
  } else if (event.code === "Space") {
    event.preventDefault();
    rotatePiece();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "ArrowDown") {
    state.softDrop = false;
  }
});
