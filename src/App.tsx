import { useState } from 'react';
import { ArrowDown, Download, Menu, Music2, Play, X } from 'lucide-react';
import MidiStudio from './components/MidiStudio';
import TrainingMetricsChart from './components/TrainingMetricsChart';
import { PIPELINE_STAGES } from './data/projectData';

const HERO_IMAGE_PATH = '/src/assets/images/hero_music_studio_1797004201848.jpg';
const REFERENCE_MIDI_DOWNLOAD_PATH = '/assets/aistudio/generated_music_1a677299.mid';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [playTrigger, setPlayTrigger] = useState(0);

  const handleListenNow = () => {
    setMobileMenuOpen(false);
    const studioEl = document.getElementById('studio');
    studioEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setPlayTrigger((c) => c + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#18181B]">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (4 single-line links) — Zone 3 (1 primary CTA) */}
      <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#overview"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            Music Generation with AI
          </a>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600"
          >
            <a
              href="#overview"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#studio"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#architecture"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#metrics"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Metrics
            </a>
          </nav>

          {/* Zone 3: Primary Action + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleListenNow}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
            >
              Listen to Output
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 flex flex-col gap-2"
          >
            <a
              href="#overview"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg"
            >
              Overview
            </a>
            <a
              href="#studio"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg"
            >
              Studio
            </a>
            <a
              href="#architecture"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg"
            >
              Architecture
            </a>
            <a
              href="#metrics"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg"
            >
              Metrics
            </a>
            <button
              type="button"
              onClick={handleListenNow}
              className="mt-2 w-full py-3 px-4 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
            >
              Listen to Output
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Section 1: Hero & KPI Strip */}
        <section id="overview" className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs sm:text-sm text-zinc-500 mb-4">
                  TensorFlow &amp; Keras · Bach Chorales Corpus · Standard MIDI Synthesis
                </p>

                <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] text-zinc-900 text-balance">
                  Music Generation with AI
                </h1>

                <p className="mt-5 text-base sm:text-[17px] leading-[1.65] text-zinc-600 max-w-xl">
                  A stacked dual-layer LSTM neural network trained on classical polyphonic chorale
                  sequences to predict and compose new 200-note MIDI melodies using temperature-scaled
                  sampling.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleListenNow}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
                >
                  <Play className="w-4 h-4" />
                  <span>Play Generated Track</span>
                </button>

                <a
                  href={REFERENCE_MIDI_DOWNLOAD_PATH}
                  download="generated_music.mid"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Original MIDI</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] sm:min-h-[320px] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Minimalist acoustic piano and electronic synthesizer music composition studio"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-100 to-zinc-200">
                    <Music2 className="w-10 h-10 text-zinc-500 mb-3" />
                    <span className="text-sm font-medium text-zinc-700">
                      LSTM Composition Studio
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-Column KPI Strip below Hero Split */}
          <div className="mt-10 sm:mt-14 pt-8 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight font-mono tabular-nums text-zinc-900">
                100
              </div>
              <div className="mt-1 text-xs sm:text-sm text-zinc-500">
                Chorale Scores · 80 / 20 Split
              </div>
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight font-mono tabular-nums text-zinc-900">
                16,006
              </div>
              <div className="mt-1 text-xs sm:text-sm text-zinc-500">
                Training Windows · Length 32
              </div>
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight font-mono tabular-nums text-zinc-900">
                37.43%
              </div>
              <div className="mt-1 text-xs sm:text-sm text-zinc-500">
                Test Accuracy · 2.1745 Loss
              </div>
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight font-mono tabular-nums text-zinc-900">
                200
              </div>
              <div className="mt-1 text-xs sm:text-sm text-zinc-500">
                Generated Notes · Temp 0.8
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive MIDI Playback & Sampling Studio */}
        <section id="studio" className="border-t border-zinc-200 bg-zinc-100/60 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 text-balance">
                  Interactive MIDI Playback Studio
                </h2>
                <p className="mt-2 text-sm sm:text-base text-zinc-600 max-w-2xl">
                  Audition the exact 200-note sequence exported from the trained model, adjust tempo
                  or instrument voice, sample variations at different temperatures, or load your own
                  MIDI file.
                </p>
              </div>
              <a
                href="#architecture"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 whitespace-nowrap shrink-0"
              >
                <span>How it works</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>

            <MidiStudio externalPlayTrigger={playTrigger} />
          </div>
        </section>

        {/* Section 3: Pipeline & Model Architecture */}
        <section id="architecture" className="border-t border-zinc-200 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-8 sm:mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 text-balance">
                End-to-End Generation Pipeline
              </h2>
              <p className="mt-2 text-sm sm:text-base text-zinc-600">
                Every stage from raw MIDI pitch extraction to autoregressive softmax sampling and
                audio rendering.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PIPELINE_STAGES.map((stage) => (
                <article
                  key={stage.step}
                  className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-xs font-medium text-[#1E40AF] tabular-nums">
                      {stage.step}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-zinc-900">
                      {stage.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">{stage.summary}</p>
                  </div>
                  <p className="mt-4 pt-4 border-t border-zinc-100 text-xs text-zinc-500">
                    {stage.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Training Convergence & Layer Specs */}
        <section id="metrics" className="border-t border-zinc-200 bg-zinc-100/60 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-8 sm:mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 text-balance">
                Training Metrics &amp; Network Layers
              </h2>
              <p className="mt-2 text-sm sm:text-base text-zinc-600">
                Validation curves across 29 epochs on 3,898 held-out test sequences alongside the
                complete Keras layer specification.
              </p>
            </div>

            <TrainingMetricsChart />
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-display text-sm font-semibold text-zinc-900">
              Music Generation with AI
            </span>
            <p className="text-xs text-zinc-500 mt-1">
              LSTM sequence modeling on MIDI chorale corpora · Web Audio synthesis
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
            <a href="#overview" className="hover:text-zinc-900 transition-colors">
              Overview
            </a>
            <a href="#studio" className="hover:text-zinc-900 transition-colors">
              Studio
            </a>
            <a href="#architecture" className="hover:text-zinc-900 transition-colors">
              Architecture
            </a>
            <a href="#metrics" className="hover:text-zinc-900 transition-colors">
              Metrics
            </a>
            <a
              href={REFERENCE_MIDI_DOWNLOAD_PATH}
              download="generated_music.mid"
              className="text-[#1E40AF] hover:underline underline-offset-4"
            >
              generated_music.mid
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
