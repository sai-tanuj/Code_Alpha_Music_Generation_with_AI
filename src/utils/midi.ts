import { midiToFrequency } from '../data/projectData';

export type SynthVoice = 'piano' | 'epiano' | 'harpsichord' | 'pad';

/**
 * Pure client-side Web Audio API polyphonic synthesizer for MIDI playback.
 * Zero external soundfonts or network requests required.
 */
export class MidiSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 3400;
      this.filterNode.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.36;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(volume: number): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.5, this.ctx.currentTime, 0.02);
    }
  }

  public playNote(midiPitch: number, durationSec: number, voice: SynthVoice = 'piano'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.filterNode) return;

    const now = ctx.currentTime;
    const freq = midiToFrequency(midiPitch);
    const noteGain = ctx.createGain();
    noteGain.connect(this.filterNode);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();

    if (voice === 'piano') {
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + Math.min(durationSec, 0.45));

      osc1.connect(noteGain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(noteGain);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.75, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.18, now + durationSec * 0.65);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.14);
    } else if (voice === 'epiano') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 3, now);

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.15, now);
      tineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc1.connect(noteGain);
      osc2.connect(tineGain);
      tineGain.connect(noteGain);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.8, now + 0.008);
      noteGain.gain.exponentialRampToValueAtTime(0.25, now + durationSec * 0.7);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.22);
    } else if (voice === 'harpsichord') {
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.18, now);

      osc1.connect(noteGain);
      osc2.connect(subGain);
      subGain.connect(noteGain);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.45, now + 0.005);
      noteGain.gain.exponentialRampToValueAtTime(0.08, now + durationSec * 0.5);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.06);
    } else {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.003, now);

      osc1.connect(noteGain);
      osc2.connect(noteGain);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.45, now + 0.06);
      noteGain.gain.linearRampToValueAtTime(0.32, now + durationSec * 0.8);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.28);
    }

    osc1.start(now);
    osc2.start(now);
    const stopTime = now + durationSec + 0.32;
    osc1.stop(stopTime);
    osc2.stop(stopTime);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.filterNode = null;
    }
  }
}

function writeVarLen(value: number): number[] {
  const bytes: number[] = [value & 0x7f];
  let v = value >> 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

/**
 * Encodes an array of MIDI pitch numbers into a valid Standard MIDI File (.mid) binary Blob.
 * Each note uses quarterLength = 0.5 (240 ticks at 480 PPQN), matching the notebook output.
 */
export function buildMidiBlob(pitches: number[], bpm = 120): Blob {
  const ppqn = 480;
  const noteTicks = 240; // 0.5 quarter notes
  const microsecondsPerBeat = Math.round(60_000_000 / Math.max(40, Math.min(240, bpm)));

  const trackBytes: number[] = [];

  // Set Tempo Meta Event (FF 51 03 tt tt tt)
  trackBytes.push(
    0x00,
    0xff,
    0x51,
    0x03,
    (microsecondsPerBeat >> 16) & 0xff,
    (microsecondsPerBeat >> 8) & 0xff,
    microsecondsPerBeat & 0xff
  );

  // Program Change to Acoustic Grand Piano (0)
  trackBytes.push(0x00, 0xc0, 0x00);

  for (const rawPitch of pitches) {
    const pitch = Math.max(0, Math.min(127, Math.round(rawPitch)));
    // Note On (delta 0)
    trackBytes.push(0x00, 0x90, pitch, 0x58);
    // Note Off (delta = noteTicks)
    trackBytes.push(...writeVarLen(noteTicks), 0x80, pitch, 0x00);
  }

  // End of Track
  trackBytes.push(0x00, 0xff, 0x2f, 0x00);

  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length 6
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    (ppqn >> 8) & 0xff,
    ppqn & 0xff,
  ];

  const len = trackBytes.length;
  const trackHeader = [
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (len >> 24) & 0xff,
    (len >> 16) & 0xff,
    (len >> 8) & 0xff,
    len & 0xff,
  ];

  const full = new Uint8Array([...header, ...trackHeader, ...trackBytes]);
  return new Blob([full], { type: 'audio/midi' });
}

/**
 * Parses Note-On pitches from an uploaded Standard MIDI File (.mid / .midi).
 */
export function parseMidiPitches(buffer: ArrayBuffer): number[] {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 14) {
    throw new Error('File is too short to be a valid MIDI file.');
  }

  const headerTag = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (headerTag !== 'MThd') {
    throw new Error('Missing MThd MIDI header.');
  }

  let pos = 8 + ((bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7]);
  const extracted: number[] = [];

  while (pos + 8 <= bytes.length) {
    const tag = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    const trkLen =
      ((bytes[pos + 4] << 24) >>> 0) +
      (bytes[pos + 5] << 16) +
      (bytes[pos + 6] << 8) +
      bytes[pos + 7];
    pos += 8;

    if (tag !== 'MTrk') {
      pos += trkLen;
      continue;
    }

    const end = Math.min(bytes.length, pos + trkLen);
    let i = pos;
    let runningStatus = 0;

    while (i < end) {
      // Read variable-length delta time
      while (i < end) {
        const b = bytes[i++];
        if ((b & 0x80) === 0) break;
      }
      if (i >= end) break;

      const peek = bytes[i];
      if (peek === 0xff) {
        i += 2; // skip 0xFF and meta type
        let metaLen = 0;
        while (i < end) {
          const b = bytes[i++];
          metaLen = (metaLen << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) break;
        }
        i += metaLen;
      } else if (peek === 0xf0 || peek === 0xf7) {
        i += 1;
        let sysLen = 0;
        while (i < end) {
          const b = bytes[i++];
          sysLen = (sysLen << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) break;
        }
        i += sysLen;
      } else {
        if (peek & 0x80) {
          runningStatus = bytes[i++];
        }
        const status = runningStatus & 0xf0;
        if (status === 0x80 || status === 0x90 || status === 0xa0 || status === 0xb0 || status === 0xe0) {
          const d1 = bytes[i++];
          const d2 = bytes[i++];
          if (status === 0x90 && d2 > 0 && d1 !== undefined) {
            extracted.push(d1);
          }
        } else if (status === 0xc0 || status === 0xd0) {
          i += 1;
        } else {
          break;
        }
      }
    }
    pos = end;
  }

  if (extracted.length === 0) {
    throw new Error('No playable MIDI note events were found in this file.');
  }
  return extracted.slice(0, 400);
}
