/**
 * 單字搜尋盤面生成引擎
 * 支援四種難度：
 * - easy:      15~20 字 (14×14，正向 4 方向為主，好上手)
 * - medium:    21~30 字 (18×18，全 8 方向)
 * - hard:      31~40 字 (22×22，全 8 方向)
 * - nightmare: 50~55 字 (26×26，全 8 方向，保證至少 50 字)
 */

import { getCategoryWords } from "../data/wordBanks.js";

export const DIFFICULTY_CONFIG = {
  easy: {
    id: "easy",
    label: "簡單 Easy",
    shortLabel: "簡單",
    minWords: 15,
    maxWords: 20,
    gridSize: 14,
    maxWordLength: 9,
    allowReverse: false,
    defaultCellSize: 38
  },
  medium: {
    id: "medium",
    label: "中等 Medium",
    shortLabel: "中等",
    minWords: 21,
    maxWords: 30,
    gridSize: 18,
    maxWordLength: 10,
    allowReverse: true,
    defaultCellSize: 33
  },
  hard: {
    id: "hard",
    label: "困難 Hard",
    shortLabel: "困難",
    minWords: 31,
    maxWords: 40,
    gridSize: 22,
    maxWordLength: 12,
    allowReverse: true,
    defaultCellSize: 29
  },
  nightmare: {
    id: "nightmare",
    label: "惡夢 Nightmare",
    shortLabel: "惡夢",
    minWords: 50,
    maxWords: 55,
    gridSize: 26,
    maxWordLength: 13,
    allowReverse: true,
    defaultCellSize: 26
  }
};

// 8 個標準方向：[dr, dc]
const FORWARD_DIRS = [
  [0, 1],   // 右
  [1, 0],   // 下
  [1, 1],   // 右下
  [-1, 1]   // 右上
];

const ALL_DIRS = [
  [0, 1],   // 右
  [0, -1],  // 左
  [1, 0],   // 下
  [-1, 0],  // 上
  [1, 1],   // 右下
  [-1, -1], // 左上
  [1, -1],  // 左下
  [-1, 1]   // 右上
];

// 依英文常見字母權重填充空白格，讓盤面更具挑戰性
const WEIGHTED_LETTERS = "EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ";

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 過濾掉互為子字串的單字，避免找到一個長字同時包含清單裡的短字造成混淆
 */
function pickNonOverlappingSubstrings(pool, targetCount) {
  const shuffled = shuffle(pool);
  const picked = [];

  for (const word of shuffled) {
    const hasConflict = picked.some(
      (existing) => existing.includes(word) || word.includes(existing)
    );
    if (!hasConflict) {
      picked.push(word);
    }
    if (picked.length >= targetCount) break;
  }

  return picked;
}

/**
 * 嘗試將單字放入盤面，優先挑選有交叉重疊的位置
 */
function tryPlaceWord(grid, size, word, directions) {
  const len = word.length;
  const candidates = [];

  for (const [dr, dc] of directions) {
    const rMin = dr < 0 ? len - 1 : 0;
    const rMax = dr > 0 ? size - len : size - 1;
    const cMin = dc < 0 ? len - 1 : 0;
    const cMax = dc > 0 ? size - len : size - 1;

    if (rMin > rMax || cMin > cMax) continue;

    // 為了兼顧速度與多樣性（特別是 26x26 盤面），隨機抽樣或掃描候選位置
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        let overlaps = 0;
        let valid = true;

        for (let i = 0; i < len; i++) {
          const nr = r + dr * i;
          const nc = c + dc * i;
          const cell = grid[nr][nc];
          if (cell !== "" && cell !== word[i]) {
            valid = false;
            break;
          }
          if (cell === word[i]) {
            overlaps++;
          }
        }

        if (valid) {
          candidates.push({ r, c, dr, dc, overlaps });
        }
      }
    }
  }

  if (candidates.length === 0) return null;

  // 優先使用有交叉重疊的位置（75% 機率挑高重疊），使盤面更緊湊有趣
  const overlapping = candidates.filter((p) => p.overlaps > 0);
  let chosen;
  if (overlapping.length > 0 && Math.random() < 0.78) {
    overlapping.sort((a, b) => b.overlaps - a.overlaps);
    const topSlice = overlapping.slice(0, Math.min(8, overlapping.length));
    chosen = topSlice[randomInt(0, topSlice.length - 1)];
  } else {
    chosen = candidates[randomInt(0, candidates.length - 1)];
  }

  const cells = [];
  for (let i = 0; i < len; i++) {
    const nr = chosen.r + chosen.dr * i;
    const nc = chosen.c + chosen.dc * i;
    grid[nr][nc] = word[i];
    cells.push({ r: nr, c: nc });
  }

  return {
    word,
    start: { r: chosen.r, c: chosen.c },
    end: { r: chosen.r + chosen.dr * (len - 1), c: chosen.c + chosen.dc * (len - 1) },
    dir: { dr: chosen.dr, dc: chosen.dc },
    cells
  };
}

/**
 * 產生一局全新的 Word Search 盤面
 * @param {string} difficultyId - easy | medium | hard | nightmare
 * @param {string} categoryId - 主題 ID
 */
export function generatePuzzle(difficultyId = "easy", categoryId = "mix") {
  const config = DIFFICULTY_CONFIG[difficultyId] || DIFFICULTY_CONFIG.easy;
  const targetWordCount = randomInt(config.minWords, config.maxWords);
  const directions = config.allowReverse ? ALL_DIRS : FORWARD_DIRS;

  let basePool = getCategoryWords(categoryId).filter(
    (w) => w.length <= config.maxWordLength
  );

  // 若單一主題過濾後字數不足，從綜合題庫補齊
  if (basePool.length < targetWordCount + 12) {
    const mixPool = getCategoryWords("mix").filter(
      (w) => w.length <= config.maxWordLength
    );
    basePool = Array.from(new Set([...basePool, ...mixPool]));
  }

  let bestResult = null;
  let currentGridSize = config.gridSize;

  // 最多重試 8 次，確保滿足目標難度的最少單字數
  for (let attempt = 0; attempt < 8; attempt++) {
    // 若多次未達標，略微擴增盤面 1 格作為保險
    if (attempt === 5) {
      currentGridSize = config.gridSize + 1;
    }

    const grid = Array.from({ length: currentGridSize }, () =>
      Array(currentGridSize).fill("")
    );

    // 多抽一些備用字，萬一某個長字放不進去可以順延補位
    const candidateWords = pickNonOverlappingSubstrings(
      basePool,
      Math.min(basePool.length, targetWordCount + 25)
    );

    // 依長度由長到短排序，長字優先放置成功率最高
    const primaryBatch = candidateWords
      .slice(0, targetWordCount)
      .sort((a, b) => b.length - a.length);
    const reserveBatch = candidateWords
      .slice(targetWordCount)
      .sort((a, b) => a.length - b.length);

    const placed = [];

    for (const word of primaryBatch) {
      const result = tryPlaceWord(grid, currentGridSize, word, directions);
      if (result) {
        placed.push(result);
      }
    }

    // 若有未放進去的字，用備用池補到目標數量
    if (placed.length < targetWordCount) {
      for (const word of reserveBatch) {
        if (placed.length >= targetWordCount) break;
        const result = tryPlaceWord(grid, currentGridSize, word, directions);
        if (result) {
          placed.push(result);
        }
      }
    }

    if (!bestResult || placed.length > bestResult.placed.length) {
      bestResult = { grid, gridSize: currentGridSize, placed };
    }

    if (placed.length >= config.minWords) {
      break;
    }
  }

  // 以英文權重字母填滿所有空格
  const { grid, gridSize, placed } = bestResult;
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (grid[r][c] === "") {
        grid[r][c] =
          WEIGHTED_LETTERS[Math.floor(Math.random() * WEIGHTED_LETTERS.length)];
      }
    }
  }

  // 清單按字母順序排序，方便玩家對照查找
  placed.sort((a, b) => a.word.localeCompare(b.word));

  return {
    difficulty: config.id,
    category: categoryId,
    gridSize,
    grid,
    words: placed
  };
}
