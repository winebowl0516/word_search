/**
 * 房號聯機搶字對戰服務（基於 Firebase Firestore 即時同步 + Transaction 原子搶字）
 *
 * Firestore 集合結構：
 *   rooms / {roomCode}
 *   - code, status ("waiting" | "playing" | "finished"), hostUid, round
 *   - difficulty, category, categoryLabel, gridSize
 *   - gridRows: string[]（以一維字串陣列儲存二維盤面，符合 Firestore 規範）
 *   - words: [{ word, startR, startC, endR, endC }]
 *   - players: { [uid]: { uid, name, photoURL, color, score, joinedAtMs } }
 *   - claims:  { [word]: { uid, name, color, startR, startC, endR, endC, claimedAtMs } }
 */

import { getFirebaseContext, initLeaderboard } from "./leaderboard.js";

// 8 位玩家專屬色鉛筆對戰配色（清楚區分彼此找到的單字）
export const PLAYER_COLORS = [
  "rgba(44, 94, 79, 0.42)",   // 森林綠
  "rgba(198, 86, 74, 0.40)",  // 磚陶紅
  "rgba(58, 114, 178, 0.42)", // 鋼青藍
  "rgba(212, 145, 42, 0.44)", // 芥末金
  "rgba(142, 92, 168, 0.40)", // 暮紫
  "rgba(196, 110, 60, 0.42)", // 焦糖橘
  "rgba(56, 146, 156, 0.42)", // 湖水青
  "rgba(182, 88, 126, 0.40)"  // 乾燥玫瑰
];

const MAX_PLAYERS_PER_ROOM = 8;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 排除易混淆的 0/O/1/I

export function generateRoomCode(length = 6) {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

export function normalizeRoomCode(raw) {
  return String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

/**
 * 將 generatePuzzle 產出的盤面序列化成 Firestore 友善格式
 */
function serializePuzzle(puzzle) {
  return {
    gridSize: puzzle.gridSize,
    gridRows: puzzle.grid.map((row) => row.join("")),
    words: puzzle.words.map((w) => ({
      word: w.word,
      startR: w.start.r,
      startC: w.start.c,
      endR: w.end.r,
      endC: w.end.c
    }))
  };
}

/**
 * 將 Firestore 房間資料還原成遊戲可渲染的 puzzle 結構
 */
export function deserializeRoomPuzzle(roomData) {
  const grid = (roomData.gridRows || []).map((rowStr) => rowStr.split(""));
  const words = (roomData.words || []).map((w) => ({
    word: w.word,
    start: { r: w.startR, c: w.startC },
    end: { r: w.endR, c: w.endC }
  }));

  return {
    difficulty: roomData.difficulty,
    category: roomData.category,
    gridSize: roomData.gridSize,
    grid,
    words
  };
}

async function requireCloudAuth() {
  await initLeaderboard();
  const ctx = getFirebaseContext();
  if (ctx.mode !== "cloud" || !ctx.db || !ctx.firestoreSdk) {
    throw new Error("聯機對戰需要連線至 Firebase 雲端服務");
  }
  if (!ctx.currentUser) {
    throw new Error("請先使用 Google 帳號登入後再進入聯機對戰");
  }
  return ctx;
}

function pickAvailableColor(playersMap) {
  const used = new Set(Object.values(playersMap || {}).map((p) => p.color));
  for (const color of PLAYER_COLORS) {
    if (!used.has(color)) return color;
  }
  return PLAYER_COLORS[Object.keys(playersMap || {}).length % PLAYER_COLORS.length];
}

/**
 * 建立新對戰房間並回傳 6 碼房號
 */
export async function createRoom({ difficulty, category, categoryLabel, puzzle }) {
  const { db, firestoreSdk, currentUser } = await requireCloudAuth();
  const { doc, getDoc, setDoc, serverTimestamp } = firestoreSdk;

  const serialized = serializePuzzle(puzzle);
  const now = Date.now();

  // 嘗試產生不重複的 6 碼房號
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateRoomCode(6);
    const roomRef = doc(db, "rooms", code);
    const snap = await getDoc(roomRef);
    if (snap.exists()) continue;

    const hostPlayer = {
      uid: currentUser.uid,
      name: currentUser.displayName || "房主",
      photoURL: currentUser.photoURL || "",
      color: PLAYER_COLORS[0],
      score: 0,
      joinedAtMs: now
    };

    await setDoc(roomRef, {
      code,
      status: "waiting",
      hostUid: currentUser.uid,
      round: 1,
      difficulty,
      category,
      categoryLabel,
      ...serialized,
      players: {
        [currentUser.uid]: hostPlayer
      },
      claims: {},
      createdAt: serverTimestamp(),
      createdAtMs: now,
      startedAtMs: null,
      finishedAtMs: null
    });

    return code;
  }

  throw new Error("產生房號失敗，請稍後再試");
}

/**
 * 加入既有房號的對戰房間
 */
export async function joinRoom(rawCode) {
  const code = normalizeRoomCode(rawCode);
  if (code.length < 4) {
    throw new Error("請輸入正確的 6 碼房號");
  }

  const { db, firestoreSdk, currentUser } = await requireCloudAuth();
  const { doc, runTransaction } = firestoreSdk;
  const roomRef = doc(db, "rooms", code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) {
      throw new Error(`找不到房號「${code}」，請確認房號是否正確`);
    }

    const data = snap.data();
    const players = { ...(data.players || {}) };

    // 若已在房間內直接通過
    if (players[currentUser.uid]) {
      return;
    }

    if (Object.keys(players).length >= MAX_PLAYERS_PER_ROOM) {
      throw new Error(`房間已滿（上限 ${MAX_PLAYERS_PER_ROOM} 人）`);
    }

    players[currentUser.uid] = {
      uid: currentUser.uid,
      name: currentUser.displayName || "玩家",
      photoURL: currentUser.photoURL || "",
      color: pickAvailableColor(players),
      score: 0,
      joinedAtMs: Date.now()
    };

    tx.update(roomRef, { players });
  });

  return code;
}

/**
 * 即時監聽指定房間的變化
 */
export async function subscribeRoom(rawCode, onData, onError) {
  const code = normalizeRoomCode(rawCode);
  const { db, firestoreSdk } = await requireCloudAuth();
  const { doc, onSnapshot } = firestoreSdk;
  const roomRef = doc(db, "rooms", code);

  return onSnapshot(
    roomRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data());
    },
    (err) => {
      console.error("[Rooms] 監聽失敗：", err);
      onError?.(err);
    }
  );
}

/**
 * 房主開始對戰
 */
export async function startRoomGame(rawCode) {
  const code = normalizeRoomCode(rawCode);
  const { db, firestoreSdk, currentUser } = await requireCloudAuth();
  const { doc, runTransaction } = firestoreSdk;
  const roomRef = doc(db, "rooms", code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) throw new Error("房間不存在");
    const data = snap.data();
    if (data.hostUid !== currentUser.uid) {
      throw new Error("只有房主可以開始對戰");
    }
    if (data.status !== "waiting") return;

    tx.update(roomRef, {
      status: "playing",
      startedAtMs: Date.now(),
      finishedAtMs: null
    });
  });
}

/**
 * 原子性搶字：誰先寫入成功就算誰的，若為最後一字則自動結算房間
 */
export async function claimWordInRoom(rawCode, word, start, end) {
  const code = normalizeRoomCode(rawCode);
  const { db, firestoreSdk, currentUser } = await requireCloudAuth();
  const { doc, runTransaction } = firestoreSdk;
  const roomRef = doc(db, "rooms", code);

  let outcome = { claimed: false, claimedBy: null, finished: false };

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) throw new Error("房間不存在");
    const data = snap.data();

    if (data.status !== "playing") {
      outcome = { claimed: false, claimedBy: null, finished: data.status === "finished" };
      return;
    }

    const claims = { ...(data.claims || {}) };
    if (claims[word]) {
      outcome = { claimed: false, claimedBy: claims[word], finished: false };
      return;
    }

    const players = { ...(data.players || {}) };
    const me = players[currentUser.uid] || {
      uid: currentUser.uid,
      name: currentUser.displayName || "玩家",
      photoURL: currentUser.photoURL || "",
      color: pickAvailableColor(players),
      score: 0,
      joinedAtMs: Date.now()
    };

    const updatedMe = {
      ...me,
      score: (Number(me.score) || 0) + 1
    };
    players[currentUser.uid] = updatedMe;

    claims[word] = {
      uid: currentUser.uid,
      name: updatedMe.name,
      color: updatedMe.color,
      startR: start.r,
      startC: start.c,
      endR: end.r,
      endC: end.c,
      claimedAtMs: Date.now()
    };

    const totalWords = (data.words || []).length;
    const isFinished = Object.keys(claims).length >= totalWords;

    const patch = {
      claims,
      players
    };
    if (isFinished) {
      patch.status = "finished";
      patch.finishedAtMs = Date.now();
    }

    tx.update(roomRef, patch);
    outcome = { claimed: true, claimedBy: claims[word], finished: isFinished };
  });

  return outcome;
}

/**
 * 房主開啟同房下一局（保留所有房內玩家、歸零分數並換新盤面）
 */
export async function restartRoomGame(rawCode, { difficulty, category, categoryLabel, puzzle }) {
  const code = normalizeRoomCode(rawCode);
  const { db, firestoreSdk, currentUser } = await requireCloudAuth();
  const { doc, runTransaction } = firestoreSdk;
  const roomRef = doc(db, "rooms", code);
  const serialized = serializePuzzle(puzzle);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) throw new Error("房間不存在");
    const data = snap.data();
    if (data.hostUid !== currentUser.uid) {
      throw new Error("只有房主可以開啟下一局");
    }

    const resetPlayers = {};
    for (const [uid, p] of Object.entries(data.players || {})) {
      resetPlayers[uid] = { ...p, score: 0 };
    }

    tx.update(roomRef, {
      status: "playing",
      round: (Number(data.round) || 1) + 1,
      difficulty,
      category,
      categoryLabel,
      ...serialized,
      players: resetPlayers,
      claims: {},
      startedAtMs: Date.now(),
      finishedAtMs: null
    });
  });
}
