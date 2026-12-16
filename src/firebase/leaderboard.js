/**
 * 排行榜與驗證服務
 * - 雲端模式：Firebase Authentication (Google 登入) + Firestore（每人每難度以 uid 保留個人最佳紀錄）
 * - 本機備援模式：尚未設定 Firebase 時自動降級為 localStorage
 */

import { FIREBASE_CONFIG, isFirebaseConfigured } from "./config.js";

const LOCAL_STORAGE_KEY = "word_search_local_leaderboard_v1";
const VALID_DIFFICULTIES = ["easy", "medium", "hard", "nightmare"];

let state = {
  mode: "local", // "cloud" | "local"
  initialized: false,
  db: null,
  auth: null,
  firestoreSdk: null,
  authSdk: null,
  currentUser: null,
  authListeners: new Set()
};

function notifyAuthListeners() {
  for (const cb of state.authListeners) {
    try {
      cb(state.currentUser);
    } catch (err) {
      console.error("[Auth] listener error:", err);
    }
  }
}

/**
 * 初始化 Firebase App、Firestore 與 Authentication
 */
export async function initLeaderboard() {
  if (state.initialized) {
    return state.mode;
  }

  if (!isFirebaseConfigured()) {
    state.mode = "local";
    state.initialized = true;
    return "local";
  }

  try {
    const [{ initializeApp }, firestoreSdk, authSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js")
    ]);

    const app = initializeApp(FIREBASE_CONFIG);
    const db = firestoreSdk.getFirestore(app);
    const auth = authSdk.getAuth(app);

    state.mode = "cloud";
    state.initialized = true;
    state.db = db;
    state.auth = auth;
    state.firestoreSdk = firestoreSdk;
    state.authSdk = authSdk;

    // 監聽登入狀態變更
    authSdk.onAuthStateChanged(auth, (user) => {
      state.currentUser = user
        ? {
            uid: user.uid,
            displayName: user.displayName || "玩家",
            photoURL: user.photoURL || "",
            email: user.email || ""
          }
        : null;
      notifyAuthListeners();
    });

    return "cloud";
  } catch (err) {
    console.warn("[Leaderboard] Firebase 初始化失敗，已降級為本機排行榜模式：", err);
    state.mode = "local";
    state.initialized = true;
    return "local";
  }
}

export function getLeaderboardMode() {
  return state.mode;
}

export function getFirebaseContext() {
  return {
    mode: state.mode,
    db: state.db,
    auth: state.auth,
    firestoreSdk: state.firestoreSdk,
    currentUser: state.currentUser
  };
}

export function getCurrentUser() {
  return state.currentUser;
}

export function onAuthChange(callback) {
  state.authListeners.add(callback);
  callback(state.currentUser);
  return () => state.authListeners.delete(callback);
}

/**
 * 使用 Google 彈窗登入
 */
export async function signInWithGoogle() {
  if (!state.initialized) {
    await initLeaderboard();
  }
  if (state.mode !== "cloud" || !state.auth || !state.authSdk) {
    throw new Error("目前為本機模式，無法使用 Google 登入");
  }
  const { GoogleAuthProvider, signInWithPopup } = state.authSdk;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(state.auth, provider);
  return result.user;
}

/**
 * 登出目前 Google 帳號
 */
export async function signOutUser() {
  if (state.mode !== "cloud" || !state.auth || !state.authSdk) return;
  await state.authSdk.signOut(state.auth);
}

function readLocalStore() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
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

function isBetterScore(next, prev) {
  if (!prev) return true;
  if (next.finalSeconds !== prev.finalSeconds) {
    return next.finalSeconds < prev.finalSeconds;
  }
  if (next.hintsUsed !== prev.hintsUsed) {
    return next.hintsUsed < prev.hintsUsed;
  }
  return next.wordCount > prev.wordCount;
}

/**
 * 讀取指定難度的排行榜前 N 名
 */
export async function fetchLeaderboard(difficulty, maxItems = 30) {
  if (!VALID_DIFFICULTIES.includes(difficulty)) return [];
  if (!state.initialized) await initLeaderboard();

  if (state.mode === "cloud" && state.db && state.firestoreSdk) {
    const { collection, query, orderBy, limit, getDocs } = state.firestoreSdk;
    const scoresRef = collection(state.db, "leaderboards", difficulty, "scores");
    const q = query(scoresRef, orderBy("finalSeconds", "asc"), limit(maxItems));
    const snapshot = await getDocs(q);

    const rows = [];
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      rows.push({
        id: docSnap.id,
        uid: d.uid || docSnap.id,
        playerName: d.playerName || "匿名玩家",
        photoURL: d.photoURL || "",
        difficulty: d.difficulty || difficulty,
        categoryLabel: d.categoryLabel || "綜合",
        wordCount: Number(d.wordCount) || 0,
        elapsedSeconds: Number(d.elapsedSeconds) || 0,
        finalSeconds: Number(d.finalSeconds) || 0,
        hintsUsed: Number(d.hintsUsed) || 0,
        createdAtMs: d.updatedAt?.toMillis
          ? d.updatedAt.toMillis()
          : d.createdAt?.toMillis
          ? d.createdAt.toMillis()
          : Number(d.createdAtMs) || Date.now()
      });
    });

    return sortRecords(rows);
  }

  const store = readLocalStore();
  const list = Array.isArray(store[difficulty]) ? store[difficulty] : [];
  return sortRecords(list).slice(0, maxItems);
}

/**
 * 送出成績（雲端模式限定 Google 登入，並自動保留個人最佳紀錄）
 */
export async function submitScore(entry) {
  if (!state.initialized) await initLeaderboard();

  const sanitizedName = String(entry.playerName || "")
    .trim()
    .slice(0, 20);

  if (!sanitizedName) {
    throw new Error("請輸入有效的玩家暱稱");
  }
  if (!VALID_DIFFICULTIES.includes(entry.difficulty)) {
    throw new Error("無效的難度參數");
  }

  const basePayload = {
    playerName: sanitizedName,
    difficulty: entry.difficulty,
    category: String(entry.category || "mix"),
    categoryLabel: String(entry.categoryLabel || "綜合"),
    wordCount: Math.max(1, Math.floor(Number(entry.wordCount) || 0)),
    elapsedSeconds: Math.max(5, Math.floor(Number(entry.elapsedSeconds) || 5)),
    finalSeconds: Math.max(5, Math.floor(Number(entry.finalSeconds) || 5)),
    hintsUsed: Math.max(0, Math.floor(Number(entry.hintsUsed) || 0)),
    createdAtMs: Date.now()
  };

  if (state.mode === "cloud" && state.db && state.firestoreSdk) {
    if (!state.currentUser) {
      throw new Error("請先使用 Google 帳號登入後再登錄排行榜");
    }

    const { doc, getDoc, setDoc, serverTimestamp } = state.firestoreSdk;
    const uid = state.currentUser.uid;
    const scoreRef = doc(state.db, "leaderboards", basePayload.difficulty, "scores", uid);

    // 檢查是否已有個人歷史紀錄
    const existingSnap = await getDoc(scoreRef);
    const existingData = existingSnap.exists() ? existingSnap.data() : null;

    if (existingData && !isBetterScore(basePayload, existingData)) {
      return {
        id: uid,
        mode: "cloud",
        updated: false,
        bestSeconds: Number(existingData.finalSeconds) || basePayload.finalSeconds
      };
    }

    await setDoc(scoreRef, {
      ...basePayload,
      uid,
      photoURL: state.currentUser.photoURL || "",
      updatedAt: serverTimestamp()
    });

    return {
      id: uid,
      mode: "cloud",
      updated: true,
      isFirstRecord: !existingData,
      bestSeconds: basePayload.finalSeconds
    };
  }

  // 本機備援模式
  const store = readLocalStore();
  const list = Array.isArray(store[basePayload.difficulty]) ? store[basePayload.difficulty] : [];
  const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  list.push({ id, ...basePayload });
  store[basePayload.difficulty] = sortRecords(list).slice(0, 100);
  writeLocalStore(store);

  return { id, mode: "local", updated: true, bestSeconds: basePayload.finalSeconds };
}
