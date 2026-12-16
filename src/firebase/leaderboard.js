/**
 * 排行榜資料服務（支援 Firebase Firestore 雲端模式 + LocalStorage 本機備援模式）
 *
 * Firestore 集合結構：
 *   leaderboards / {difficulty} / scores / {autoId}
 *   （依難度分開存放，可直接對 finalSeconds 做 orderBy 查詢，無需手動建立複合索引）
 */

import { FIREBASE_CONFIG, isFirebaseConfigured } from "./config.js";

const LOCAL_STORAGE_KEY = "word_search_local_leaderboard_v1";
const VALID_DIFFICULTIES = ["easy", "medium", "hard", "nightmare"];

let firestoreState = {
  mode: "local", // "cloud" | "local"
  initialized: false,
  db: null,
  sdk: null,
  error: null
};

/**
 * 初始化排行榜連線（若已設定 Firebase 則動態載入官方 Modular SDK）
 */
export async function initLeaderboard() {
  if (firestoreState.initialized) {
    return firestoreState.mode;
  }

  if (!isFirebaseConfigured()) {
    firestoreState.mode = "local";
    firestoreState.initialized = true;
    return "local";
  }

  try {
    const [{ initializeApp }, firestoreModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js")
    ]);

    const app = initializeApp(FIREBASE_CONFIG);
    const db = firestoreModule.getFirestore(app);

    firestoreState = {
      mode: "cloud",
      initialized: true,
      db,
      sdk: firestoreModule,
      error: null
    };
    return "cloud";
  } catch (err) {
    console.warn("[Leaderboard] Firebase 初始化失敗，已自動降級為本機排行榜模式：", err);
    firestoreState = {
      mode: "local",
      initialized: true,
      db: null,
      sdk: null,
      error: err
    };
    return "local";
  }
}

export function getLeaderboardMode() {
  return firestoreState.mode;
}

function readLocalStore() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeLocalStore(data) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn("[Leaderboard] 無法寫入 localStorage：", err);
  }
}

function sortRecords(records) {
  return [...records].sort((a, b) => {
    if (a.finalSeconds !== b.finalSeconds) {
      return a.finalSeconds - b.finalSeconds;
    }
    if (a.hintsUsed !== b.hintsUsed) {
      return a.hintsUsed - b.hintsUsed;
    }
    if (a.wordCount !== b.wordCount) {
      return b.wordCount - a.wordCount;
    }
    return (a.createdAtMs || 0) - (b.createdAtMs || 0);
  });
}

/**
 * 讀取指定難度的排行榜前 N 名
 * @param {string} difficulty - easy | medium | hard | nightmare
 * @param {number} maxItems
 */
export async function fetchLeaderboard(difficulty, maxItems = 30) {
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return [];
  }

  if (!firestoreState.initialized) {
    await initLeaderboard();
  }

  if (firestoreState.mode === "cloud" && firestoreState.db && firestoreState.sdk) {
    const { collection, query, orderBy, limit, getDocs } = firestoreState.sdk;
    const scoresRef = collection(firestoreState.db, "leaderboards", difficulty, "scores");
    const q = query(scoresRef, orderBy("finalSeconds", "asc"), limit(maxItems));
    const snapshot = await getDocs(q);

    const rows = [];
    snapshot.forEach((doc) => {
      const d = doc.data();
      rows.push({
        id: doc.id,
        playerName: d.playerName || "匿名玩家",
        difficulty: d.difficulty || difficulty,
        categoryLabel: d.categoryLabel || "綜合",
        wordCount: Number(d.wordCount) || 0,
        elapsedSeconds: Number(d.elapsedSeconds) || 0,
        finalSeconds: Number(d.finalSeconds) || 0,
        hintsUsed: Number(d.hintsUsed) || 0,
        createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Number(d.createdAtMs) || Date.now()
      });
    });

    return sortRecords(rows);
  }

  // 本機備援模式
  const store = readLocalStore();
  const list = Array.isArray(store[difficulty]) ? store[difficulty] : [];
  return sortRecords(list).slice(0, maxItems);
}

/**
 * 送出一筆新成績
 * @param {object} entry
 */
export async function submitScore(entry) {
  if (!firestoreState.initialized) {
    await initLeaderboard();
  }

  const sanitizedName = String(entry.playerName || "")
    .trim()
    .slice(0, 20);

  if (!sanitizedName) {
    throw new Error("請輸入有效的玩家暱稱");
  }

  if (!VALID_DIFFICULTIES.includes(entry.difficulty)) {
    throw new Error("無效的難度參數");
  }

  const payload = {
    playerName: sanitizedName,
    difficulty: entry.difficulty,
    category: String(entry.category || "mix"),
    categoryLabel: String(entry.categoryLabel || "綜合"),
    wordCount: Math.max(1, Math.floor(Number(entry.wordCount) || 0)),
    elapsedSeconds: Math.max(1, Math.floor(Number(entry.elapsedSeconds) || 1)),
    finalSeconds: Math.max(1, Math.floor(Number(entry.finalSeconds) || 1)),
    hintsUsed: Math.max(0, Math.floor(Number(entry.hintsUsed) || 0)),
    createdAtMs: Date.now()
  };

  if (firestoreState.mode === "cloud" && firestoreState.db && firestoreState.sdk) {
    const { collection, addDoc, serverTimestamp } = firestoreState.sdk;
    const scoresRef = collection(firestoreState.db, "leaderboards", payload.difficulty, "scores");
    const docRef = await addDoc(scoresRef, {
      ...payload,
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, mode: "cloud" };
  }

  // 本機備援模式
  const store = readLocalStore();
  const list = Array.isArray(store[payload.difficulty]) ? store[payload.difficulty] : [];
  const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  list.push({ id, ...payload });
  store[payload.difficulty] = sortRecords(list).slice(0, 100);
  writeLocalStore(store);

  return { id, mode: "local" };
}
