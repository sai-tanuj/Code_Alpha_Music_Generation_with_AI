import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  midiToNoteName,
  REFERENCE_MIDI_PITCHES,
  sampleSequenceWithTemperature,
} from '../data/projectData';
import { buildMidiBlob, MidiSynthEngine, parseMidiPitches, SynthVoice } from '../utils/midi';

interface MidiStudioProps {
  externalPlayTrigger?: number;
}

const TEMPERATURES = [0.5, 0.8, 1.0, 1.2] as const;

const VOICES: { id: SynthVoice; label: string }[] = [
  { id: 'piano', label: 'Acoustic Piano' },
  { id: 'epiano', label: 'Electric Piano' },
  { id: 'harpsichord', label: 'Harpsichord' },
  { id: 'pad', label: 'Warm Pad' },
];

export default function MidiStudio({ externalPlayTrigger = 0 }: MidiStudioProps) {
  const [pitches, setPitches] = useState<number[]>(REFERENCE_MIDI_PITCHES);
  const [sourceLabel, setSourceLabel] = useState<string>('Reference Output · generated_music.mid');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [bpm, setBpm] = useState<number>(120);
  const [temperature, setTemperature] = useState<number>(0.8);
  const [voice, setVoice] = useState<SynthVoice>('piano');
  const [volume, setVolume] = useState<number>(0.75);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const synthRef = useRef<MidiSynthEngine | null>(null);
  const timerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stepRef = useRef<number>(0);

  useEffect(() => {
    synthRef.current = new MidiSynthEngine();
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      synthRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    synthRef.current?.setVolume(volume);
  }, [volume]);

  const stepDurationMs = useMemo(() => {
    // quarterLength = 0.5 => half a beat per note
    return Math.round((60 / bpm) * 0.5 * 1000);
  }, [bpm]);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const triggerStepNote = useCallback(
    (index: number) => {
      const pitch = pitches[index];
      if (pitch === undefined) return;
      synthRef.current?.playNote(pitch, (stepDurationMs / 1000) * 1.15, voice);
    },
    [pitches, stepDurationMs, voice]
  );

  // Playback scheduler
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Play current note immediately when starting
    triggerStepNote(stepRef.current);

    timerRef.current = window.setInterval(() => {
      const next = stepRef.current + 1;
      if (next >= pitches.length) {
        stepRef.current = 0;
        setCurrentStep(0);
        setIsPlaying(false);
        return;
      }
      stepRef.current = next;
      setCurrentStep(next);
      triggerStepNote(next);
    }, stepDurationMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, pitches.length, stepDurationMs, triggerStepNote]);

  // Trigger playback when hero "Play Generated Track" CTA is clicked
  useEffect(() => {
    if (externalPlayTrigger > 0) {
      stepRef.current = 0;
      setCurrentStep(0);
      setIsPlaying(true);
    }
  }, [externalPlayTrigger]);

  // Keep active playhead visible in horizontal piano roll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !isPlaying) return;
    const colWidth = 14;
    const noteX = currentStep * colWidth;
    const viewLeft = container.scrollLeft;
    const viewRight = viewLeft + container.clientWidth;
    if (noteX < viewLeft + 40 || noteX > viewRight - 80) {
      container.scrollTo({
        left: Math.max(0, noteX - container.clientWidth * 0.25),
        behavior: 'smooth',
      });
    }
  }, [currentStep, isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      if (stepRef.current >= pitches.length - 1) {
        stepRef.current = 0;
        setCurrentStep(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStopAndResetPlayhead = () => {
    stopPlayback();
    stepRef.current = 0;
    setCurrentStep(0);
    scrollContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const handleJumpToStep = (index: number) => {
    stepRef.current = index;
    setCurrentStep(index);
    const pitch = pitches[index];
    if (pitch !== undefined) {
      synthRef.current?.playNote(pitch, 0.28, voice);
    }
  };

  const handleSampleNew = () => {
    stopPlayback();
    const sampled = sampleSequenceWithTemperature(temperature, 200, REFERENCE_MIDI_PITCHES);
    setPitches(sampled);
    setSourceLabel(`Temperature Sampled · T = ${temperature.toFixed(1)}`);
    stepRef.current = 0;
    setCurrentStep(0);
    setUploadError(null);
  };

  const handleRestoreReference = () => {
    stopPlayback();
    setPitches(REFERENCE_MIDI_PITCHES);
    setSourceLabel('Reference Output · generated_music.mid');
    stepRef.current = 0;
    setCurrentStep(0);
    setUploadError(null);
  };

  const handleDownloadCurrentMidi = () => {
    const blob = buildMidiBlob(pitches, bpm);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      sourceLabel.startsWith('Reference')
        ? 'generated_music.mid'
        : `ai_music_T${temperature.toFixed(1)}_${bpm}bpm.mid`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUploadMidi = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseMidiPitches(buffer);
      stopPlayback();
      setPitches(parsed);
      setSourceLabel(`Uploaded MIDI · ${file.name}`);
      stepRef.current = 0;
      setCurrentStep(0);
      setUploadError(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to parse MIDI file. Please select a valid .mid file.'
      );
    }
  };

  // Piano roll geometry
  const { minPitch, maxPitch } = useMemo(() => {
    let min = 127;
    let max = 0;
    for (const p of pitches) {
      if (p < min) min = p;
      if (p > max) max = p;
    }
    return {
      minPitch: Math.max(0, min - 2),
      maxPitch: Math.min(127, max + 2),
    };
  }, [pitches]);

  const pitchSpan = Math.max(12, maxPitch - minPitch + 1);
  const rowHeight = 8;
  const colWidth = 14;
  const rollWidth = Math.max(640, pitches.length * colWidth);
  const rollHeight = pitchSpan * rowHeight;

  const currentPitch = pitches[currentStep] ?? 60;
  const currentNoteName = midiToNoteName(currentPitch);
  const totalSeconds = ((pitches.length * stepDurationMs) / 1000).toFixed(1);
  const elapsedSeconds = (((currentStep + 1) * stepDurationMs) / 1000).toFixed(1);

  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
      {/* Studio Top Bar */}
      <div className="px-4 sm:px-6 py-4 border-b border-zinc-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
            <span className="font-medium text-zinc-900">{sourceLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{pitches.length} notes</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {elapsedSeconds}s / {totalSeconds}s
            </span>
          </div>
        </div>

        {/* Transport & File Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play Sequence'}</span>
          </button>

          <button
            type="button"
            onClick={handleStopAndResetPlayhead}
            aria-label="Stop and rewind to start"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-sm font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Load MIDI</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".mid,.midi,audio/midi"
            onChange={handleUploadMidi}
            className="sr-only"
            aria-label="Upload a Standard MIDI file"
          />

          <button
            type="button"
            onClick={handleDownloadCurrentMidi}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export MIDI</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="px-4 sm:px-6 py-3 bg-red-50 border-b border-red-200 text-sm text-red-800 flex items-center justify-between gap-4"
        >
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-xs font-medium underline underline-offset-2 shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Controls Grid: Voice, Tempo, Volume, Temperature Sampling */}
      <div className="px-4 sm:px-6 py-4 bg-zinc-50/70 border-b border-zinc-200 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Voice */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="synth-voice" className="text-xs font-medium text-zinc-600">
            Instrument Voice
          </label>
          <select
            id="synth-voice"
            value={voice}
            onChange={(e) => setVoice(e.target.value as SynthVoice)}
            className="h-10 px-3 text-sm text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tempo */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="tempo-slider" className="font-medium text-zinc-600">
              Tempo
            </label>
            <span className="font-mono tabular-nums text-zinc-900">{bpm} BPM</span>
          </div>
          <input
            id="tempo-slider"
            type="range"
            min={60}
            max={180}
            step={5}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full h-10 accent-[#1E40AF] cursor-pointer"
          />
        </div>

        {/* Volume */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="volume-slider" className="font-medium text-zinc-600 inline-flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-zinc-500" />
              <span>Output Gain</span>
            </label>
            <span className="font-mono tabular-nums text-zinc-900">{Math.round(volume * 100)}%</span>
          </div>
          <input
            id="volume-slider"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full h-10 accent-[#1E40AF] cursor-pointer"
          />
        </div>

        {/* Temperature Sampling */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-600">Sampling Temperature</span>
            <span className="font-mono tabular-nums text-zinc-900">T = {temperature.toFixed(1)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center bg-zinc-200/70 p-0.5 rounded-lg flex-1">
              {TEMPERATURES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTemperature(t)}
                  className={`flex-1 py-1.5 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    temperature === t
                      ? 'bg-white text-zinc-900 font-medium shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {t.toFixed(1)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSampleNew}
              title="Generate a fresh 200-note variation using temperature sampling"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-900 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Sample</span>
            </button>
            {!sourceLabel.startsWith('Reference') && (
              <button
                type="button"
                onClick={handleRestoreReference}
                title="Restore original generated_music.mid sequence"
                aria-label="Restore original reference sequence"
                className="inline-flex items-center justify-center p-2 text-zinc-600 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Piano Roll Viewport */}
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
            <span>
              Active Note:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 font-semibold">
                {currentNoteName}
              </strong>
            </span>
            <span aria-hidden="true" className="text-zinc-300">
              |
            </span>
            <span>
              MIDI Pitch:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 font-semibold">
                {currentPitch}
              </strong>
            </span>
            <span aria-hidden="true" className="text-zinc-300">
              |
            </span>
            <span>
              Step:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 font-semibold">
                {currentStep + 1} / {pitches.length}
              </strong>
            </span>
          </div>
          <span className="text-xs text-zinc-500">Click any note bar to preview and jump</span>
        </div>

        <div className="flex border border-zinc-200 rounded-lg overflow-hidden bg-zinc-50">
          {/* Pitch Axis Labels */}
          <div
            className="w-12 shrink-0 bg-white border-r border-zinc-200 flex flex-col justify-between py-1 px-1.5 text-[10px] font-mono tabular-nums text-zinc-500 select-none"
            style={{ height: `${rollHeight}px` }}
            aria-hidden="true"
          >
            <span>{midiToNoteName(maxPitch)}</span>
            <span>{midiToNoteName(Math.round((maxPitch + minPitch) / 2))}</span>
            <span>{midiToNoteName(minPitch)}</span>
          </div>

          {/* Scrollable Note Grid */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-x-auto overflow-y-hidden"
          >
            <svg
              width={rollWidth}
              height={rollHeight}
              viewBox={`0 0 ${rollWidth} ${rollHeight}`}
              className="block select-none"
              role="img"
              aria-label="Interactive piano roll displaying generated MIDI pitch sequence"
            >
              {/* Horizontal octave / guide lines */}
              {Array.from({ length: pitchSpan }).map((_, rowIdx) => {
                const pitchVal = maxPitch - rowIdx;
                const isC = pitchVal % 12 === 0;
                return (
                  <line
                    key={pitchVal}
                    x1={0}
                    y1={rowIdx * rowHeight}
                    x2={rollWidth}
                    y2={rowIdx * rowHeight}
                    stroke={isC ? '#D4D4D8' : '#F4F4F5'}
                    strokeWidth={1}
                  />
                );
              })}

              {/* Vertical measure dividers every 8 notes (4 beats) */}
              {pitches.map((_, idx) =>
                idx % 8 === 0 ? (
                  <line
                    key={`bar-${idx}`}
                    x1={idx * colWidth}
                    y1={0}
                    x2={idx * colWidth}
                    y2={rollHeight}
                    stroke="#E4E4E7"
                    strokeWidth={1}
                  />
                ) : null
              )}

              {/* Active Playhead Column Highlight */}
              <rect
                x={currentStep * colWidth}
                y={0}
                width={colWidth}
                height={rollHeight}
                fill="#1E40AF"
                fillOpacity={0.09}
              />

              {/* MIDI Note Bars */}
              {pitches.map((pitch, idx) => {
                const rowIdx = maxPitch - pitch;
                const y = Math.max(0, Math.min(rollHeight - rowHeight, rowIdx * rowHeight));
                const isActive = idx === currentStep;
                const isPast = idx < currentStep;

                return (
                  <g
                    key={`note-${idx}`}
                    onClick={() => handleJumpToStep(idx)}
                    className="cursor-pointer"
                  >
                    {/* Tall invisible click target for effortless touch/mouse selection */}
                    <rect
                      x={idx * colWidth}
                      y={0}
                      width={colWidth}
                      height={rollHeight}
                      fill="transparent"
                    />
                    <rect
                      x={idx * colWidth + 1.5}
                      y={y + 1}
                      width={colWidth - 3}
                      height={Math.max(5, rowHeight - 2)}
                      rx={2}
                      fill={isActive ? '#1E40AF' : isPast ? '#52525B' : '#27272A'}
                      fillOpacity={isActive ? 1 : isPast ? 0.55 : 0.88}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
