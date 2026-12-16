/**
 * Firebase 專案設定檔
 *
 * 使用方式：
 * 1. 前往 https://console.firebase.google.com/ 建立專案並新增「網頁應用程式 (Web App)」。
 * 2. 在左側選單啟用「Firestore Database」。
 * 3. 將 Firebase Console 提供的 firebaseConfig 貼到下方物件中。
 * 4. 儲存並推送至 GitHub Pages 後，排行榜即會自動切換為 Firebase 雲端即時模式！
 *
 * 注意：Firebase Web API Key 屬於前端公開識別金鑰，真正保護資料庫的是
 * 專案根目錄的 firestore.rules 安全規則。
 */

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCVK-R09o_C1bPqu0Ol40axWAcKvIyGxb4",
  authDomain: "word-search-game-26e52.firebaseapp.com",
  projectId: "word-search-game-26e52",
  storageBucket: "word-search-game-26e52.firebasestorage.app",
  messagingSenderId: "704097497848",
  appId: "1:704097497848:web:7778504168471e7801810d",
  measurementId: "G-W8VK5S0CYD"
};

/**
 * 檢查使用者是否已填入有效的 Firebase 設定
 */
export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    !FIREBASE_CONFIG.apiKey.startsWith("YOUR_") &&
    !FIREBASE_CONFIG.projectId.startsWith("YOUR_")
  );
}
