// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// audio.js: Procedural Web Audio API Synthesizer (SFX + Looping Dark BGM)
// ============================================================================

class DarkAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.isMuted = false;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.bgmStep = 0;

        // Dark Fantasy D-Minor / Phrygian progression
        this.melodyNotes = [
            146.83, 174.61, 220.00, 207.65, // D3, F3, A3, G#3
            146.83, 164.81, 196.00, 174.61, // D3, E3, G3, F3
            130.81, 155.56, 196.00, 185.00, // C3, D#3, G3, F#3
            116.54, 146.83, 174.61, 138.59  // A#2, D3, F3, C#3
        ];
        this.bassNotes = [73.42, 73.42, 65.41, 58.27]; // D2, D2, C2, A#1
    }

    init() {
        if (this.ctx) {
            if (this.ctx.state === "suspended") {
                this.ctx.resume().catch(() => {});
            }
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.22;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.masterGain);
    }

    toggleMute() {
        this.init();
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime, 0.05);
        }
        if (!this.isMuted && !this.bgmPlaying) {
            this.startBGM();
        }
        return this.isMuted;
    }

    setMuted(muted) {
        this.isMuted = muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime, 0.05);
        }
    }

    // Helper: Create filtered noise buffer
    createNoiseBuffer(duration = 0.2) {
        if (!this.ctx) return null;
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    playTone(freq, duration, type = "sine", vol = 0.3, delay = 0, targetGain = null, slideTo = null) {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
        }

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(targetGain || this.sfxGain);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    // ------------------------------------------------------------------------
    // BGM LOOP (Dark Fantasy Ambient Arpeggio)
    // ------------------------------------------------------------------------
    startBGM() {
        this.init();
        if (!this.ctx || this.bgmPlaying) return;
        this.bgmPlaying = true;

        const playStep = () => {
            if (!this.bgmPlaying || !this.ctx) return;
            if (this.ctx.state === "suspended") return;

            const note = this.melodyNotes[this.bgmStep % this.melodyNotes.length];
            // Soft gothic pluck
            this.playTone(note, 0.55, "triangle", 0.16, 0, this.bgmGain);
            this.playTone(note * 2, 0.35, "sine", 0.05, 0.02, this.bgmGain);

            // Deep bass pad every 4 steps
            if (this.bgmStep % 4 === 0) {
                const bassIdx = Math.floor(this.bgmStep / 4) % this.bassNotes.length;
                const bassFreq = this.bassNotes[bassIdx];
                this.playTone(bassFreq, 1.8, "sawtooth", 0.09, 0, this.bgmGain);
                this.playTone(bassFreq * 1.5, 1.6, "sine", 0.07, 0, this.bgmGain);
            }

            this.bgmStep = (this.bgmStep + 1) % 16;
        };

        playStep();
        this.bgmTimer = setInterval(playStep, 480);
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    // ------------------------------------------------------------------------
    // SOUND EFFECTS (SFX)
    // ------------------------------------------------------------------------
    playClick() {
        this.init();
        this.playTone(520, 0.05, "triangle", 0.12, 0, this.sfxGain, 320);
    }

    // เสียงฟันดาบ
    playSlash() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;

        // Whoosh noise
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.14);
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(350, now + 0.13);
        filter.Q.value = 1.5;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start(now);

        // Metallic edge
        this.playTone(420, 0.09, "sawtooth", 0.12, 0, this.sfxGain, 140);
    }

    // เสียงติดคริติคอล
    playCrit() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playSlash();
        // Heavy sub-bass punch
        this.playTone(130, 0.28, "sawtooth", 0.35, 0, this.sfxGain, 38);
        // Sharp metallic ring
        this.playTone(980, 0.25, "square", 0.16, 0.01, this.sfxGain, 660);
        this.playTone(1480, 0.32, "sine", 0.22, 0.02, this.sfxGain, 1120);
    }

    // เสียงใช้สกิล
    playSkill() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(220, 0.35, "sawtooth", 0.22, 0, this.sfxGain, 660);
        this.playTone(330, 0.38, "triangle", 0.2, 0.04, this.sfxGain, 880);
        this.playTone(110, 0.4, "sine", 0.3, 0.05, this.sfxGain, 55);
    }

    // เสียงมอนสเตอร์ตาย
    playMonsterDeath() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(240, 0.25, "sawtooth", 0.18, 0, this.sfxGain, 55);
        this.playTone(180, 0.3, "triangle", 0.15, 0.06, this.sfxGain, 45);
    }

    // เสียงบอสปรากฏตัว
    playBossSpawn() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(92.5, 0.85, "sawtooth", 0.32, 0, this.sfxGain, 82);
        this.playTone(138.6, 0.85, "sawtooth", 0.22, 0.05, this.sfxGain, 123);
        this.playTone(65.4, 0.9, "sine", 0.4, 0.1, this.sfxGain, 48);
    }

    // เสียงอัปเกรด / ตีบวกสำเร็จ
    playUpgradeSuccess() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
        notes.forEach((n, idx) => {
            this.playTone(n, 0.26, "triangle", 0.24, idx * 0.07, this.sfxGain);
            this.playTone(n * 1.5, 0.2, "sine", 0.1, idx * 0.07 + 0.02, this.sfxGain);
        });
    }

    // เสียงตีบวกพลาด / แตก
    playUpgradeFail() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(220, 0.22, "sawtooth", 0.26, 0, this.sfxGain, 140);
        this.playTone(155, 0.35, "sawtooth", 0.28, 0.12, this.sfxGain, 70);
    }

    // เสียงปลดล็อกเผ่าพันธุ์ V4
    playRaceV4() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        const chord = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66];
        chord.forEach((freq, i) => {
            this.playTone(freq, 0.9, i % 2 === 0 ? "triangle" : "sine", 0.2, i * 0.08, this.sfxGain);
        });
        this.playTone(146.83, 1.2, "sawtooth", 0.18, 0, this.sfxGain);
    }

    // เสียงเปิดใช้พลังตื่นรู้ (Awakening)
    playAwaken() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(146.83, 0.7, "sawtooth", 0.28, 0, this.sfxGain, 587.33);
        this.playTone(220, 0.7, "triangle", 0.24, 0.05, this.sfxGain, 880);
        this.playTone(73.42, 0.9, "sine", 0.38, 0, this.sfxGain);
    }

    // เสียงสุ่มกาชา
    playGacha() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        const arp = [392.0, 493.88, 587.33, 783.99, 987.77];
        arp.forEach((freq, i) => {
            this.playTone(freq, 0.22, "sine", 0.22, i * 0.06, this.sfxGain);
        });
    }

    // เสียงรับรางวัลภารกิจ / ความสำเร็จ
    playQuestClaim() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        this.playTone(659.25, 0.14, "sine", 0.22, 0, this.sfxGain);
        this.playTone(987.77, 0.28, "sine", 0.25, 0.08, this.sfxGain);
    }
}

const audioEngine = new DarkAudioEngine();
