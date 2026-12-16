/**
 * 輕量級 Web Audio API 合成音效模組
 * 不依賴外部音檔，開箱即用並支援一鍵靜音
 */

class SoundManager {
  constructor() {
    this.enabled = localStorage.getItem("word_search_sound") !== "off";
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem("word_search_sound", this.enabled ? "on" : "off");
    if (this.enabled) {
      this.playTick();
    }
    return this.enabled;
  }

  playTone(freq, duration = 0.08, type = "sine", volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTick() {
    this.playTone(540, 0.045, "triangle", 0.04);
  }

  playFound() {
    this.playTone(523.25, 0.11, "sine", 0.09, 0);
    this.playTone(659.25, 0.14, "sine", 0.09, 0.07);
  }

  playWrong() {
    this.playTone(220, 0.09, "sawtooth", 0.035, 0);
  }

  playHint() {
    this.playTone(740, 0.09, "sine", 0.06, 0);
    this.playTone(880, 0.12, "sine", 0.06, 0.08);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.22, "triangle", 0.1, idx * 0.1);
    });
  }
}

export const sound = new SoundManager();
