# Word Search 英文單字搜尋挑戰

一款致敬 [thewordsearch.com](https://thewordsearch.com/) 的線上英文單字搜尋益智遊戲，採用純靜態前端（零建置步驟）打造，可直接透過 **GitHub Pages** 免費上線，並內建 **Firebase Firestore** 即時全球排行榜。

## 遊戲特色

- **四種難度分級**：
  - **簡單 Easy**：15–20 個單字（14 × 14 盤面，正向 4 方向）
  - **中等 Medium**：21–30 個單字（18 × 18 盤面，全 8 方向）
  - **困難 Hard**：31–40 個單字（22 × 22 盤面，全 8 方向）
  - **惡夢 Nightmare**：50–55 個單字（26 × 26 盤面，全 8 方向）
- **多元英文主題庫**：綜合挑戰、動物世界、科技與程式、美食饗宴、自然與宇宙、旅遊與地理、日常生活與興趣。
- **流暢操作體驗**：支援滑鼠與觸控拖曳選字（自動吸附 8 個標準角度），亦支援「先點起點、再點終點」雙點選字，並提供 SVG 彩色螢光筆標記。
- **實用輔助功能**：計時器、暫停遮罩（防偷看）、提示系統（每次提示 +10 秒懲罰以維持排行公平）、隱藏已找到單字、盤面縮放、深淺色模式切換與 Web Audio 合成音效。
- **Firebase 排行榜 + 本機備援**：填入 Firebase 設定後自動啟用雲端全球排行榜；尚未設定前會自動以瀏覽器 `localStorage` 運作，開箱即玩。

---

## 專案結構

```text
word_search/
├── index.html                   # 主遊戲頁面
├── styles/
│   └── main.css                 # 響應式樣式與深淺色主題
├── src/
│   ├── main.js                  # 遊戲主控制器與互動邏輯
│   ├── data/
│   │   └── wordBanks.js         # 英文單字主題題庫
│   ├── game/
│   │   ├── generator.js         # 8 方向盤面生成演算法
│   │   └── sound.js             # Web Audio API 輕量音效
│   └── firebase/
│       ├── config.js            # Firebase 專案設定檔（填入你的金鑰）
│       └── leaderboard.js       # Firestore 排行榜讀寫與本機備援
├── firestore.rules              # Firestore 安全規則範本
└── README.md                    # 專案說明與部署教學
```

---

## 串接 Firebase 排行榜教學

1. 前往 [Firebase Console](https://console.firebase.google.com/) 建立一個新專案。
2. 在左側選單點擊 **Build → Firestore Database**，點選 **Create database** 建立資料庫（可選擇離台灣較近的區域，例如 `asia-east1`）。
3. 切換到 Firestore 的 **Rules（規則）** 分頁，將專案中的 `firestore.rules` 內容完整貼上並點選 **Publish（發佈）**。
4. 回到 **Project Overview → 專案設定（齒輪圖示）**，在「您的應用程式」區段新增一個 **網頁應用程式（`</>`）**。
5. 複製畫面顯示的 `firebaseConfig` 物件，貼入 `src/firebase/config.js` 的 `FIREBASE_CONFIG` 中並存檔。
6. 重新整理網頁，右上角狀態標籤變成 **「☁ Firebase 雲端排行」** 即表示串接成功！

---

## 部署到 GitHub Pages 教學

本專案無需任何打包建置工具，所有資源皆採用相對路徑：

1. 在 GitHub 建立一個新的 Repository（例如 `word_search`）。
2. 將本專案推送至 GitHub：
   ```bash
   git init
   git add .
   git commit -m "初始化英文單字搜尋遊戲"
   git branch -M main
   git remote add origin https://github.com/你的帳號/word_search.git
   git push -u origin main
   ```
3. 進入 GitHub Repository 的 **Settings → Pages**。
4. 在 **Build and deployment → Source** 選擇 **Deploy from a branch**，Branch 選擇 `main`、資料夾選擇 `/ (root)`，點擊 **Save**。
5. 等待約 1–2 分鐘後，即可透過 `https://你的帳號.github.io/word_search/` 開始遊玩！

---

## 本機開發預覽

由於瀏覽器安全性限制，ES Modules (`<script type="module">`) 需透過本機 HTTP 伺服器開啟（請勿直接雙擊 `index.html`）：

```bash
# 使用 Node.js 內建或 npx 啟動靜態伺服器（擇一）
npx serve .
# 或使用 Python
python -m http.server 8080
```

開啟瀏覽器前往顯示的網址（例如 `http://localhost:8080`）即可開始體驗。
