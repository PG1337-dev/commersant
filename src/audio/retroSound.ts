import type { GameState } from '../engine/types';

class RetroSound {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    startOffset = 0,
    gainVal = 0.045,
    type: OscillatorType = 'square'
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(ctx.currentTime + startOffset);
    osc.stop(ctx.currentTime + startOffset + duration);
  }

  public play(cue: GameState['lastSoundCue']) {
    if (cue === 'none' || this.muted) return;
    if (cue === 'trade') {
      this.tone(660, 0.06, 0);
      this.tone(880, 0.08, 0.06);
    } else if (cue === 'good') {
      this.tone(523, 0.07, 0);
      this.tone(659, 0.07, 0.07);
      this.tone(784, 0.12, 0.14);
    } else if (cue === 'bad') {
      this.tone(330, 0.1, 0);
      this.tone(247, 0.16, 0.1);
    } else if (cue === 'event') {
      this.tone(880, 0.07, 0);
      this.tone(660, 0.07, 0.09);
      this.tone(880, 0.09, 0.18);
    } else if (cue === 'court') {
      this.tone(220, 0.18, 0, 0.06, 'sawtooth');
      this.tone(185, 0.28, 0.2, 0.06, 'sawtooth');
    }
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const retroSound = new RetroSound();
