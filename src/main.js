/**
 * Word Search 英文單字搜尋遊戲 - 主控制器
 */

import { getCategoriesList } from "./data/wordBanks.js";
import { DIFFICULTY_CONFIG, generatePuzzle } from "./game/generator.js";
import { sound } from "./game/sound.js";
import {
  fetchLeaderboard,
  getCurrentUser,
  getLeaderboardMode,
  initLeaderboard,
  onAuthChange,
  signInWithGoogle,
  signOutUser,
  submitScore
} from "./firebase/leaderboard.js";

const HINT_PENALTY_SECONDS = 10;

// 10 種色鉛筆／水彩風格的半透明標記色（耐看、不刺眼）
const HIGHLIGHT_PALETTE = [
  "rgba(217, 155, 56, 0.36)",  // 暖芥末黃
  "rgba(72, 148, 122, 0.34)",  // 鼠尾草綠
  "rgba(198, 99, 88, 0.32)",   // 磚陶紅
  "rgba(88, 134, 178, 0.34)",  // 霧鋼藍
  "rgba(155, 114, 168, 0.32)", // 乾燥薰衣草
  "rgba(196, 128, 74, 0.34)",  // 焦糖橘
  "rgba(116, 156, 86, 0.34)",  // 橄欖綠
  "rgba(186, 102, 132, 0.32)", // 乾燥玫瑰
  "rgba(78, 152, 164, 0.34)",  // 湖水青
  "rgba(146, 132, 112, 0.34)"  // 暖卡其
];

const ACTIVE_LINE_COLOR = "rgba(44, 94, 79, 0.32)";

const ICONS = {
  soundOn: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  moon: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  sun: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
};

// DOM 元素參照
const el = {
  authBar: document.getElementById("auth-bar"),
  btnGoogleLogin: document.getElementById("btn-google-login"),
  userChip: document.getElementById("user-chip"),
  userAvatar: document.getElementById("user-avatar"),
  userName: document.getElementById("user-name"),
  btnLogout: document.getElementById("btn-logout"),

  storageDot: document.getElementById("storage-dot"),
  btnLeaderboard: document.getElementById("btn-leaderboard"),
  btnSound: document.getElementById("btn-sound"),
  btnTheme: document.getElementById("btn-theme"),

  selectDifficulty: document.getElementById("select-difficulty"),
  selectCategory: document.getElementById("select-category"),
  btnNewGame: document.getElementById("btn-new-game"),
  btnHint: document.getElementById("btn-hint"),
  btnPause: document.getElementById("btn-pause"),
  btnResume: document.getElementById("btn-resume"),

  statProgress: document.getElementById("stat-progress"),
  statTimer: document.getElementById("stat-timer"),
  statHints: document.getElementById("stat-hints"),

  boardInfoTag: document.getElementById("board-info-tag"),
  selectionPreview: document.getElementById("selection-preview"),
  btnZoomOut: document.getElementById("btn-zoom-out"),
  btnZoomReset: document.getElementById("btn-zoom-reset"),
  btnZoomIn: document.getElementById("btn-zoom-in"),

  boardScroll: document.getElementById("board-scroll"),
  boardStage: document.getElementById("board-stage"),
  boardSvg: document.getElementById("board-svg"),
  foundLinesGroup: document.getElementById("found-lines"),
  activeLineGroup: document.getElementById("active-line"),
  letterGrid: document.getElementById("letter-grid"),
  pauseOverlay: document.getElementById("pause-overlay"),

  wordlistSubtitle: document.getElementById("wordlist-subtitle"),
  toggleHideFound: document.getElementById("toggle-hide-found"),
  wordList: document.getElementById("word-list"),

  modalVictory: document.getElementById("modal-victory"),
  victorySummary: document.getElementById("victory-summary"),
  victoryFinalTime: document.getElementById("victory-final-time"),
  victoryWordCount: document.getElementById("victory-word-count"),
  victoryHints: document.getElementById("victory-hints"),
  victoryLoginBox: document.getElementById("victory-login-box"),
  btnVictoryGoogleLogin: document.getElementById("btn-victory-google-login"),
  victoryLoginError: document.getElementById("victory-login-error"),
  scoreForm: document.getElementById("score-form"),
  playerNameInput: document.getElementById("player-name"),
  btnSubmitScore: document.getElementById("btn-submit-score"),
  submitFeedback: document.getElementById("submit-feedback"),
  btnVictoryLeaderboard: document.getElementById("btn-victory-leaderboard"),
  btnPlayAgain: document.getElementById("btn-play-again"),

  modalLeaderboard: document.getElementById("modal-leaderboard"),
  leaderboardModeNote: document.getElementById("leaderboard-mode-note"),
  leaderboardTabs: document.querySelectorAll("[data-lb-difficulty]"),
  leaderboardLoading: document.getElementById("leaderboard-loading"),
  leaderboardEmpty: document.getElementById("leaderboard-empty"),
  leaderboardTable: document.getElementById("leaderboard-table"),
  leaderboardTbody: document.getElementById("leaderboard-tbody"),
  btnRefreshLeaderboard: document.getElementById("btn-refresh-leaderboard"),

  toast: document.getElementById("toast")
};

// 遊戲狀態
const state = {
  puzzle: null,
  foundMap: new Map(), // word -> { color, start, end }
  elapsedSeconds: 0,
  hintsUsed: 0,
  isPaused: false,
  isCompleted: false,
  scoreSubmitted: false,
  timerId: null,

  // 盤面尺寸與縮放
  baseCellSize: 38,
  zoomScale: 1,

  // 選字互動狀態
  isDragging: false,
  dragStart: null,
  dragCurrentEnd: null,
  clickAnchor: null,

  // 排行榜目前分頁
  activeLeaderboardTab: "easy"
};

let toastTimer = null;

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add("hidden");
  }, 2400);
}

function formatTime(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDate(ms) {
  try {
    const d = new Date(ms);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  } catch {
    return "-";
  }
}

function getCurrentCellSize() {
  return Math.max(18, Math.round(state.baseCellSize * state.zoomScale));
}

function applyGridSizing() {
  if (!state.puzzle) return;
  const cellSize = getCurrentCellSize();
  const fontSize = Math.max(11, Math.round(cellSize * 0.52));
  const totalPx = cellSize * state.puzzle.gridSize;

  document.documentElement.style.setProperty("--grid-size", String(state.puzzle.gridSize));
  document.documentElement.style.setProperty("--cell-size", `${cellSize}px`);
  document.documentElement.style.setProperty("--cell-font-size", `${fontSize}px`);

  el.boardSvg.setAttribute("viewBox", `0 0 ${totalPx} ${totalPx}`);
  el.boardSvg.setAttribute("width", String(totalPx));
  el.boardSvg.setAttribute("height", String(totalPx));
  el.btnZoomReset.textContent = `${Math.round(state.zoomScale * 100)}%`;

  renderFoundLines();
  if (state.isDragging && state.dragStart && state.dragCurrentEnd) {
    renderActiveLine(state.dragStart, state.dragCurrentEnd);
  }
}

function createSvgLine(start, end, color) {
  const cellSize = getCurrentCellSize();
  const x1 = (start.c + 0.5) * cellSize;
  const y1 = (start.r + 0.5) * cellSize;
  const x2 = (end.c + 0.5) * cellSize;
  const y2 = (end.r + 0.5) * cellSize;

  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", String(x1));
  line.setAttribute("y1", String(y1));
  line.setAttribute("x2", String(x2));
  line.setAttribute("y2", String(y2));
  line.setAttribute("stroke", color);
  line.setAttribute("stroke-width", String(Math.round(cellSize * 0.72)));
  line.setAttribute("stroke-linecap", "round");
  return line;
}

function renderFoundLines() {
  el.foundLinesGroup.innerHTML = "";
  for (const info of state.foundMap.values()) {
    el.foundLinesGroup.appendChild(createSvgLine(info.start, info.end, info.color));
  }
}

function renderActiveLine(start, end) {
  el.activeLineGroup.innerHTML = "";
  if (!start || !end) return;
  el.activeLineGroup.appendChild(createSvgLine(start, end, ACTIVE_LINE_COLOR));
}

function clearActiveLine() {
  el.activeLineGroup.innerHTML = "";
}

/**
 * 將任意兩格對齊到最接近的 8 個標準方向，回傳對齊後的終點與路徑格子
 */
function snapToEightDirections(start, rawEnd) {
  const dr = rawEnd.r - start.r;
  const dc = rawEnd.c - start.c;

  if (dr === 0 && dc === 0) {
    return {
      end: { r: start.r, c: start.c },
      cells: [{ r: start.r, c: start.c }]
    };
  }

  // 將角度量化為每 45 度一格
  const angle = Math.atan2(dr, dc);
  const octant = Math.round(angle / (Math.PI / 4));
  const snappedAngle = octant * (Math.PI / 4);
  const stepR = Math.round(Math.sin(snappedAngle));
  const stepC = Math.round(Math.cos(snappedAngle));

  // 計算沿著標準方向的投影步數
  let steps;
  if (stepR !== 0 && stepC !== 0) {
    steps = Math.round((Math.abs(dr) + Math.abs(dc)) / 2);
  } else if (stepR !== 0) {
    steps = Math.abs(dr);
  } else {
    steps = Math.abs(dc);
  }

  const maxSize = state.puzzle.gridSize;
  const cells = [];
  let lastValid = { r: start.r, c: start.c };

  for (let i = 0; i <= steps; i++) {
    const r = start.r + stepR * i;
    const c = start.c + stepC * i;
    if (r < 0 || r >= maxSize || c < 0 || c >= maxSize) break;
    lastValid = { r, c };
    cells.push(lastValid);
  }

  return { end: lastValid, cells };
}

/**
 * 檢查兩點是否剛好在嚴格的 8 方向直線上（用於雙點模式）
 */
function getStrictLineCells(start, end) {
  const dr = end.r - start.r;
  const dc = end.c - start.c;
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) {
    return null;
  }
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const stepR = steps === 0 ? 0 : dr / steps;
  const stepC = steps === 0 ? 0 : dc / steps;

  const cells = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ r: start.r + stepR * i, c: start.c + stepC * i });
  }
  return cells;
}

function getWordFromCells(cells) {
  return cells.map(({ r, c }) => state.puzzle.grid[r][c]).join("");
}

function getCellFromPoint(clientX, clientY) {
  const rect = el.letterGrid.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const cellSize = getCurrentCellSize();
  const c = Math.floor(x / cellSize);
  const r = Math.floor(y / cellSize);

  if (r < 0 || c < 0 || r >= state.puzzle.gridSize || c >= state.puzzle.gridSize) {
    return null;
  }
  return { r, c };
}

function clearClickAnchor() {
  if (!state.clickAnchor) return;
  const prev = el.letterGrid.querySelector(
    `.grid-cell[data-r="${state.clickAnchor.r}"][data-c="${state.clickAnchor.c}"]`
  );
  if (prev) prev.classList.remove("is-anchor");
  state.clickAnchor = null;
}

function setClickAnchor(cell) {
  clearClickAnchor();
  state.clickAnchor = cell;
  const node = el.letterGrid.querySelector(
    `.grid-cell[data-r="${cell.r}"][data-c="${cell.c}"]`
  );
  if (node) node.classList.add("is-anchor");
  updateSelectionPreview(state.puzzle.grid[cell.r][cell.c], true);
}

function updateSelectionPreview(text, isSelecting = false) {
  el.selectionPreview.textContent = text || "拖曳或點擊起訖字母來圈選單字";
  el.selectionPreview.classList.toggle("is-selecting", isSelecting);
}

/**
 * 驗證玩家圈選的字母序列是否命中尚未找到的單字（正向或反向皆可）
 */
function checkSelection(cells) {
  if (!cells || cells.length < 2) return false;

  const forward = getWordFromCells(cells);
  const reversed = forward.split("").reverse().join("");

  const match = state.puzzle.words.find(
    (entry) =>
      !state.foundMap.has(entry.word) &&
      (entry.word === forward || entry.word === reversed)
  );

  if (!match) {
    sound.playWrong();
    return false;
  }

  const color = HIGHLIGHT_PALETTE[state.foundMap.size % HIGHLIGHT_PALETTE.length];
  state.foundMap.set(match.word, {
    color,
    start: cells[0],
    end: cells[cells.length - 1]
  });

  sound.playFound();
  renderFoundLines();
  markWordFoundInList(match.word, color);
  updateStatsUI();
  updateSelectionPreview(`✓ 找到 ${match.word}！`, false);

  if (state.foundMap.size === state.puzzle.words.length) {
    handleVictory();
  }
  return true;
}

function markWordFoundInList(word, color) {
  const item = el.wordList.querySelector(`.word-item[data-word="${word}"]`);
  if (!item) return;
  item.classList.add("is-found");
  if (el.toggleHideFound.checked) {
    item.classList.add("is-hidden-found");
  }
  const dot = item.querySelector(".word-dot");
  if (dot) {
    dot.style.backgroundColor = color.replace(/0\.\d+\)$/, "0.95)");
  }
}

function updateStatsUI() {
  const total = state.puzzle ? state.puzzle.words.length : 0;
  const found = state.foundMap.size;
  el.statProgress.textContent = `${found} / ${total}`;
  el.statTimer.textContent = formatTime(state.elapsedSeconds);
  el.statHints.textContent = String(state.hintsUsed);
}

function startTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    if (!state.isPaused && !state.isCompleted) {
      state.elapsedSeconds++;
      el.statTimer.textContent = formatTime(state.elapsedSeconds);
    }
  }, 1000);
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function setPaused(paused) {
  if (state.isCompleted) return;
  state.isPaused = paused;
  el.pauseOverlay.classList.toggle("hidden", !paused);
  el.btnPause.textContent = paused ? "繼續" : "暫停";
}

/**
 * 提示功能：高亮某個尚未找到單字的第一個字母，並加計懲罰時間
 */
function triggerHint() {
  if (!state.puzzle || state.isCompleted || state.isPaused) return;
  const remaining = state.puzzle.words.filter((w) => !state.foundMap.has(w.word));
  if (remaining.length === 0) return;

  const target = remaining[Math.floor(Math.random() * remaining.length)];
  const startCell = target.start;
  const node = el.letterGrid.querySelector(
    `.grid-cell[data-r="${startCell.r}"][data-c="${startCell.c}"]`
  );

  state.hintsUsed++;
  updateStatsUI();
  sound.playHint();

  if (node) {
    node.classList.remove("is-hint-pulse");
    // 強制重排讓動畫可重複觸發
    void node.offsetWidth;
    node.classList.add("is-hint-pulse");
    node.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }

  showToast(`提示：單字「${target.word}」從閃爍的字母開始（+${HINT_PENALTY_SECONDS} 秒）`);
}

function renderBoard() {
  const { grid, gridSize, words, difficulty } = state.puzzle;
  const diffConfig = DIFFICULTY_CONFIG[difficulty];

  el.letterGrid.innerHTML = "";
  const frag = document.createDocumentFragment();

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.setAttribute("role", "gridcell");
      cell.dataset.r = String(r);
      cell.dataset.c = String(c);
      cell.textContent = grid[r][c];
      frag.appendChild(cell);
    }
  }
  el.letterGrid.appendChild(frag);

  // 渲染右側單字清單
  el.wordList.innerHTML = "";
  const listFrag = document.createDocumentFragment();
  for (const entry of words) {
    const li = document.createElement("li");
    li.className = "word-item";
    li.dataset.word = entry.word;

    const textSpan = document.createElement("span");
    textSpan.textContent = entry.word;

    const dot = document.createElement("span");
    dot.className = "word-dot";

    li.appendChild(textSpan);
    li.appendChild(dot);
    listFrag.appendChild(li);
  }
  el.wordList.appendChild(listFrag);
  el.wordList.classList.toggle("is-dense", words.length > 30);

  el.boardInfoTag.textContent = `${gridSize} × ${gridSize} ｜ ${diffConfig.shortLabel}`;
  el.wordlistSubtitle.textContent = `共 ${words.length} 個英文單字`;

  // 依視窗可用高度自動調整預設格子大小，盡量讓盤面與單字表穩定同屏顯示
  const availableHeight = Math.max(360, window.innerHeight - 210);
  const fitCellSize = Math.floor(availableHeight / gridSize);
  state.baseCellSize = Math.max(20, Math.min(diffConfig.defaultCellSize, fitCellSize));
  state.zoomScale = 1;
  applyGridSizing();
}

function startNewGame() {
  const difficulty = el.selectDifficulty.value;
  const category = el.selectCategory.value;

  closeModal("modal-victory");
  clearClickAnchor();
  clearActiveLine();

  state.puzzle = generatePuzzle(difficulty, category);
  state.foundMap = new Map();
  state.elapsedSeconds = 0;
  state.hintsUsed = 0;
  state.isPaused = false;
  state.isCompleted = false;
  state.scoreSubmitted = false;
  state.isDragging = false;
  state.dragStart = null;
  state.dragCurrentEnd = null;

  el.pauseOverlay.classList.add("hidden");
  el.btnPause.textContent = "暫停";
  el.btnHint.disabled = false;
  el.btnPause.disabled = false;

  renderBoard();
  updateStatsUI();
  updateSelectionPreview("拖曳或點擊起訖字母來圈選單字", false);
  startTimer();
}

function handleVictory() {
  state.isCompleted = true;
  stopTimer();
  clearClickAnchor();
  clearActiveLine();
  el.btnHint.disabled = true;
  el.btnPause.disabled = true;

  sound.playVictory();

  const finalSeconds = state.elapsedSeconds + state.hintsUsed * HINT_PENALTY_SECONDS;
  const diffConfig = DIFFICULTY_CONFIG[state.puzzle.difficulty];
  const categoryObj = getCategoriesList().find((c) => c.id === state.puzzle.category);

  el.victorySummary.textContent = `恭喜完成「${diffConfig.label} — ${categoryObj ? categoryObj.label : "綜合"}」挑戰！實際耗時 ${formatTime(state.elapsedSeconds)}${
    state.hintsUsed > 0 ? `，加上 ${state.hintsUsed} 次提示懲罰（+${state.hintsUsed * HINT_PENALTY_SECONDS} 秒）` : ""
  }。`;
  el.victoryFinalTime.textContent = formatTime(finalSeconds);
  el.victoryWordCount.textContent = `${state.puzzle.words.length} 字`;
  el.victoryHints.textContent = `${state.hintsUsed} 次`;

  const savedName = localStorage.getItem("word_search_player_name") || "";
  const user = getCurrentUser();
  el.playerNameInput.value = savedName || (user ? user.displayName : "");
  el.btnSubmitScore.disabled = false;
  el.btnSubmitScore.textContent = "送出成績";
  el.submitFeedback.textContent = "";
  el.submitFeedback.className = "form-feedback";
  el.victoryLoginError.textContent = "";

  syncVictoryAuthUI();
  openModal("modal-victory");
}

function syncVictoryAuthUI() {
  const isCloud = getLeaderboardMode() === "cloud";
  const user = getCurrentUser();

  if (isCloud && !user) {
    el.victoryLoginBox.classList.remove("hidden");
    el.scoreForm.classList.add("hidden");
  } else {
    el.victoryLoginBox.classList.add("hidden");
    el.scoreForm.classList.remove("hidden");
    if (user && !el.playerNameInput.value.trim()) {
      el.playerNameInput.value = user.displayName || "";
    }
  }
}

function renderAuthUI(user) {
  const isCloud = getLeaderboardMode() === "cloud";
  el.authBar.classList.toggle("hidden", !isCloud);
  if (!isCloud) return;

  if (user) {
    el.btnGoogleLogin.classList.add("hidden");
    el.userChip.classList.remove("hidden");
    el.userName.textContent = user.displayName;
    if (user.photoURL) {
      el.userAvatar.src = user.photoURL;
      el.userAvatar.classList.remove("hidden");
    } else {
      el.userAvatar.classList.add("hidden");
    }
  } else {
    el.btnGoogleLogin.classList.remove("hidden");
    el.userChip.classList.add("hidden");
  }

  if (state.isCompleted) {
    syncVictoryAuthUI();
  }
}

async function handleGoogleLogin(errorTargetEl = null) {
  if (errorTargetEl) errorTargetEl.textContent = "";
  try {
    await signInWithGoogle();
    showToast("已登入 Google 帳號");
  } catch (err) {
    console.error("[Auth] Google 登入失敗：", err);
    const msg =
      err?.code === "auth/popup-closed-by-user"
        ? "已取消登入"
        : `登入失敗：${err?.message || "請確認 Firebase Google 登入已啟用"}`;
    if (errorTargetEl) {
      errorTargetEl.textContent = msg;
    } else {
      showToast(msg);
    }
  }
}

/* ---------------------------------------------------------
   Pointer Events 拖曳與雙點選字處理
   --------------------------------------------------------- */
function onBoardPointerDown(e) {
  if (!state.puzzle || state.isPaused || state.isCompleted) return;
  if (e.button !== undefined && e.button !== 0) return;

  const cell = getCellFromPoint(e.clientX, e.clientY);
  if (!cell) return;

  e.preventDefault();
  el.boardStage.setPointerCapture?.(e.pointerId);

  state.isDragging = true;
  state.dragStart = cell;
  state.dragCurrentEnd = cell;

  renderActiveLine(cell, cell);
  updateSelectionPreview(state.puzzle.grid[cell.r][cell.c], true);
  sound.playTick();
}

function onBoardPointerMove(e) {
  if (!state.isDragging || !state.dragStart) return;
  const rawCell = getCellFromPoint(e.clientX, e.clientY);
  if (!rawCell) return;

  const snapped = snapToEightDirections(state.dragStart, rawCell);
  if (
    !state.dragCurrentEnd ||
    snapped.end.r !== state.dragCurrentEnd.r ||
    snapped.end.c !== state.dragCurrentEnd.c
  ) {
    state.dragCurrentEnd = snapped.end;
    renderActiveLine(state.dragStart, snapped.end);
    updateSelectionPreview(getWordFromCells(snapped.cells), true);
  }
}

function onBoardPointerUp(e) {
  if (!state.isDragging || !state.dragStart) return;
  el.boardStage.releasePointerCapture?.(e.pointerId);

  const start = state.dragStart;
  const end = state.dragCurrentEnd || start;
  state.isDragging = false;
  state.dragStart = null;
  state.dragCurrentEnd = null;
  clearActiveLine();

  const isSingleClick = start.r === end.r && start.c === end.c;

  if (isSingleClick) {
    // 雙點選字模式
    if (!state.clickAnchor) {
      setClickAnchor(start);
    } else if (state.clickAnchor.r === start.r && state.clickAnchor.c === start.c) {
      clearClickAnchor();
      updateSelectionPreview("已取消起點選取", false);
    } else {
      const cells = getStrictLineCells(state.clickAnchor, start);
      clearClickAnchor();
      if (cells && cells.length >= 2) {
        const matched = checkSelection(cells);
        if (!matched) {
          updateSelectionPreview("這不是清單中的單字，再試試看！", false);
        }
      } else {
        // 若兩點不在同一直線上，將新點設為下一個起點
        setClickAnchor(start);
      }
    }
    return;
  }

  // 拖曳放開判定
  clearClickAnchor();
  const snapped = snapToEightDirections(start, end);
  const matched = checkSelection(snapped.cells);
  if (!matched) {
    updateSelectionPreview("拖曳或點擊起訖字母來圈選單字", false);
  }
}

/* ---------------------------------------------------------
   排行榜介面與表單送出
   --------------------------------------------------------- */
function updateStorageBadge() {
  const mode = getLeaderboardMode();
  if (mode === "cloud") {
    el.storageDot.className = "status-dot is-cloud";
    el.storageDot.title = "已連線至 Firebase 雲端排行榜";
    el.leaderboardModeNote.textContent = "資料來源：Firebase Firestore 全球排行榜";
  } else {
    el.storageDot.className = "status-dot is-local";
    el.storageDot.title = "本機排行榜模式（尚未填入 Firebase 設定）";
    el.leaderboardModeNote.textContent = "資料來源：本機瀏覽器儲存（填入 Firebase 設定後自動切換雲端）";
  }
}

async function loadLeaderboardTab(difficulty) {
  state.activeLeaderboardTab = difficulty;
  el.leaderboardTabs.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lbDifficulty === difficulty);
  });

  el.leaderboardLoading.classList.remove("hidden");
  el.leaderboardEmpty.classList.add("hidden");
  el.leaderboardTable.classList.add("hidden");
  el.leaderboardTbody.innerHTML = "";

  try {
    const rows = await fetchLeaderboard(difficulty, 30);
    el.leaderboardLoading.classList.add("hidden");

    if (rows.length === 0) {
      el.leaderboardEmpty.classList.remove("hidden");
      return;
    }

    const frag = document.createDocumentFragment();
    const currentUser = getCurrentUser();

    rows.forEach((row, index) => {
      const tr = document.createElement("tr");
      const isMe = Boolean(currentUser && row.uid && row.uid === currentUser.uid);
      if (isMe) tr.classList.add("is-me");

      const rank = index + 1;
      const rankClass = rank === 1 ? "rank-num top-1" : "rank-num";

      // 排名
      const tdRank = document.createElement("td");
      tdRank.innerHTML = `<span class="${rankClass}">${rank}</span>`;
      tr.appendChild(tdRank);

      // 玩家（頭像 + 暱稱 + 本人標記）
      const tdPlayer = document.createElement("td");
      const playerWrap = document.createElement("span");
      playerWrap.className = "player-cell";
      if (row.photoURL) {
        const img = document.createElement("img");
        img.className = "lb-avatar";
        img.src = row.photoURL;
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        playerWrap.appendChild(img);
      }
      const nameSpan = document.createElement("span");
      nameSpan.textContent = row.playerName;
      playerWrap.appendChild(nameSpan);
      if (isMe) {
        const tag = document.createElement("span");
        tag.className = "me-tag";
        tag.textContent = "你";
        playerWrap.appendChild(tag);
      }
      tdPlayer.appendChild(playerWrap);
      tr.appendChild(tdPlayer);

      // 其餘欄位
      const extraCells = [
        { text: formatTime(row.finalSeconds), cls: "mono" },
        { text: `${row.wordCount} 字` },
        { text: row.categoryLabel },
        { text: `${row.hintsUsed} 次` },
        { text: formatDate(row.createdAtMs) }
      ];
      extraCells.forEach((c) => {
        const td = document.createElement("td");
        if (c.cls) td.className = c.cls;
        td.textContent = c.text;
        tr.appendChild(td);
      });

      frag.appendChild(tr);
    });

    el.leaderboardTbody.appendChild(frag);
    el.leaderboardTable.classList.remove("hidden");
  } catch (err) {
    console.error("[Leaderboard] 讀取失敗：", err);
    el.leaderboardLoading.textContent = "載入排行榜失敗，請稍後再試。";
  }
}

async function handleScoreSubmit(e) {
  e.preventDefault();
  if (state.scoreSubmitted || !state.puzzle) return;

  const playerName = el.playerNameInput.value.trim();
  if (!playerName) {
    el.submitFeedback.textContent = "請先輸入玩家暱稱喔！";
    el.submitFeedback.className = "form-feedback is-error";
    return;
  }

  localStorage.setItem("word_search_player_name", playerName);
  el.btnSubmitScore.disabled = true;
  el.btnSubmitScore.textContent = "送出中...";
  el.submitFeedback.textContent = "";

  const finalSeconds = state.elapsedSeconds + state.hintsUsed * HINT_PENALTY_SECONDS;
  const categoryObj = getCategoriesList().find((c) => c.id === state.puzzle.category);

  try {
    const res = await submitScore({
      playerName,
      difficulty: state.puzzle.difficulty,
      category: state.puzzle.category,
      categoryLabel: categoryObj ? categoryObj.label.split(" ")[0] : "綜合",
      wordCount: state.puzzle.words.length,
      elapsedSeconds: state.elapsedSeconds,
      finalSeconds,
      hintsUsed: state.hintsUsed
    });

    state.scoreSubmitted = true;
    el.btnSubmitScore.textContent = "已完成";
    if (res.mode === "cloud") {
      if (res.updated) {
        el.submitFeedback.textContent = res.isFirstRecord
          ? "已成功登錄你的首筆個人紀錄至全球排行榜！"
          : "恭喜破紀錄！已更新你在本難度的個人最佳成績！";
      } else {
        el.submitFeedback.textContent = `已保留你在本難度的歷史最佳成績（${formatTime(res.bestSeconds)}）。`;
      }
    } else {
      el.submitFeedback.textContent = "成績已儲存至本機排行榜！";
    }
    el.submitFeedback.className = "form-feedback is-success";
  } catch (err) {
    console.error("[Leaderboard] 送出失敗：", err);
    el.btnSubmitScore.disabled = false;
    el.btnSubmitScore.textContent = "送出成績";
    el.submitFeedback.textContent = `送出失敗：${err.message || "請檢查 Firebase 設定或網路狀態"}`;
    el.submitFeedback.className = "form-feedback is-error";
  }
}

/* ---------------------------------------------------------
   彈窗與主題控制
   --------------------------------------------------------- */
function openModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}

function initTheme() {
  const saved = localStorage.getItem("word_search_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  el.btnTheme.innerHTML = saved === "dark" ? ICONS.sun : ICONS.moon;
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("word_search_theme", next);
  el.btnTheme.innerHTML = next === "dark" ? ICONS.sun : ICONS.moon;
}

function updateSoundButton() {
  el.btnSound.innerHTML = sound.enabled ? ICONS.soundOn : ICONS.soundOff;
}

/* ---------------------------------------------------------
   應用程式初始化
   --------------------------------------------------------- */
async function bootstrap() {
  initTheme();
  updateSoundButton();

  // 載入主題下拉選單
  const categories = getCategoriesList();
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = cat.label;
    el.selectCategory.appendChild(opt);
  });

  // 綁定事件
  el.btnGoogleLogin.addEventListener("click", () => handleGoogleLogin());
  el.btnVictoryGoogleLogin.addEventListener("click", () =>
    handleGoogleLogin(el.victoryLoginError)
  );
  el.btnLogout.addEventListener("click", async () => {
    await signOutUser();
    showToast("已登出 Google 帳號");
  });

  el.btnTheme.addEventListener("click", toggleTheme);
  el.btnSound.addEventListener("click", () => {
    sound.toggle();
    updateSoundButton();
  });

  el.btnNewGame.addEventListener("click", startNewGame);
  el.selectDifficulty.addEventListener("change", startNewGame);
  el.selectCategory.addEventListener("change", startNewGame);
  el.btnHint.addEventListener("click", triggerHint);
  el.btnPause.addEventListener("click", () => setPaused(!state.isPaused));
  el.btnResume.addEventListener("click", () => setPaused(false));

  el.btnZoomOut.addEventListener("click", () => {
    state.zoomScale = Math.max(0.65, Number((state.zoomScale - 0.1).toFixed(2)));
    applyGridSizing();
  });
  el.btnZoomReset.addEventListener("click", () => {
    state.zoomScale = 1;
    applyGridSizing();
  });
  el.btnZoomIn.addEventListener("click", () => {
    state.zoomScale = Math.min(1.5, Number((state.zoomScale + 0.1).toFixed(2)));
    applyGridSizing();
  });

  el.toggleHideFound.addEventListener("change", () => {
    const hide = el.toggleHideFound.checked;
    el.wordList.querySelectorAll(".word-item.is-found").forEach((item) => {
      item.classList.toggle("is-hidden-found", hide);
    });
  });

  // 盤面指標事件
  el.boardStage.addEventListener("pointerdown", onBoardPointerDown);
  el.boardStage.addEventListener("pointermove", onBoardPointerMove);
  el.boardStage.addEventListener("pointerup", onBoardPointerUp);
  el.boardStage.addEventListener("pointercancel", () => {
    state.isDragging = false;
    state.dragStart = null;
    state.dragCurrentEnd = null;
    clearActiveLine();
  });

  // 排行榜事件
  el.btnLeaderboard.addEventListener("click", () => {
    openModal("modal-leaderboard");
    loadLeaderboardTab(state.puzzle ? state.puzzle.difficulty : "easy");
  });

  el.leaderboardTabs.forEach((btn) => {
    btn.addEventListener("click", () => loadLeaderboardTab(btn.dataset.lbDifficulty));
  });

  el.btnRefreshLeaderboard.addEventListener("click", () => {
    loadLeaderboardTab(state.activeLeaderboardTab);
  });

  // 過關結算表單與按鈕
  el.scoreForm.addEventListener("submit", handleScoreSubmit);
  el.btnVictoryLeaderboard.addEventListener("click", () => {
    closeModal("modal-victory");
    openModal("modal-leaderboard");
    loadLeaderboardTab(state.puzzle ? state.puzzle.difficulty : "easy");
  });
  el.btnPlayAgain.addEventListener("click", startNewGame);

  // 關閉彈窗按鈕與背景點擊
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  [el.modalVictory, el.modalLeaderboard].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add("hidden");
      }
    });
  });

  // 初始化 Firebase / 本機排行榜並開始第一局
  await initLeaderboard();
  updateStorageBadge();
  onAuthChange(renderAuthUI);
  startNewGame();
}

bootstrap();
