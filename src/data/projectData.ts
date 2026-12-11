export interface EpochMetric {
  epoch: number;
  accuracy: number;
  loss: number;
  valAccuracy: number;
  valLoss: number;
}

export interface ModelLayerSpec {
  layer: string;
  type: string;
  outputShape: string;
  config: string;
}

export interface PipelineStage {
  step: string;
  title: string;
  summary: string;
  detail: string;
}

// Exact 200 MIDI pitches extracted from /public/assets/aistudio/generated_music_1a677299.mid
export const REFERENCE_MIDI_PITCHES: number[] = [
  47, 60, 64, 57, 57, 45, 71, 66, 62, 59, 67, 59, 55, 52, 72, 69, 64, 45, 45, 71,
  68, 64, 52, 62, 69, 64, 60, 45, 59, 72, 64, 61, 57, 65, 76, 64, 59, 56, 65, 72,
  67, 60, 45, 62, 71, 67, 62, 43, 62, 43, 69, 67, 62, 43, 72, 67, 64, 48, 74, 67,
  62, 55, 76, 67, 60, 48, 77, 69, 62, 50, 60, 74, 69, 55, 43, 72, 67, 55, 52, 74,
  69, 54, 54, 71, 67, 55, 55, 43, 72, 64, 57, 45, 66, 62, 50, 72, 67, 64, 48, 72,
  67, 64, 48, 71, 67, 67, 52, 69, 69, 67, 62, 50, 72, 67, 64, 48, 60, 71, 67, 62,
  55, 72, 67, 64, 48, 69, 64, 60, 53, 65, 71, 67, 62, 43, 69, 62, 50, 71, 67, 62,
  43, 74, 67, 59, 43, 53, 72, 67, 60, 52, 66, 71, 67, 62, 43, 47, 72, 67, 62, 48,
  47, 69, 67, 64, 52, 69, 64, 60, 53, 62, 66, 57, 50, 72, 67, 64, 52, 74, 71, 65,
  56, 72, 69, 64, 57, 71, 65, 71, 68, 64, 52, 72, 69, 64, 57, 74, 72, 65, 50, 79,
];

// Exact 29-epoch training log from task_3_project_on_code_alpha_296ce1f3.ipynb
export const TRAINING_HISTORY: EpochMetric[] = [
  { epoch: 1, accuracy: 0.0609, loss: 3.5539, valAccuracy: 0.0654, valLoss: 3.4415 },
  { epoch: 2, accuracy: 0.1056, loss: 3.2944, valAccuracy: 0.1516, valLoss: 3.0831 },
  { epoch: 3, accuracy: 0.1404, loss: 3.0568, valAccuracy: 0.1560, valLoss: 2.9486 },
  { epoch: 4, accuracy: 0.1592, loss: 2.9476, valAccuracy: 0.1873, valLoss: 2.8140 },
  { epoch: 5, accuracy: 0.1896, loss: 2.8119, valAccuracy: 0.2240, valLoss: 2.6682 },
  { epoch: 6, accuracy: 0.2206, loss: 2.7025, valAccuracy: 0.2437, valLoss: 2.5754 },
  { epoch: 7, accuracy: 0.2498, loss: 2.6071, valAccuracy: 0.2776, valLoss: 2.4906 },
  { epoch: 8, accuracy: 0.2798, loss: 2.5161, valAccuracy: 0.3014, valLoss: 2.4294 },
  { epoch: 9, accuracy: 0.3024, loss: 2.4436, valAccuracy: 0.3120, valLoss: 2.3917 },
  { epoch: 10, accuracy: 0.3157, loss: 2.3879, valAccuracy: 0.3243, valLoss: 2.3534 },
  { epoch: 11, accuracy: 0.3321, loss: 2.3280, valAccuracy: 0.3250, valLoss: 2.3350 },
  { epoch: 12, accuracy: 0.3423, loss: 2.2819, valAccuracy: 0.3374, valLoss: 2.3139 },
  { epoch: 13, accuracy: 0.3569, loss: 2.2345, valAccuracy: 0.3435, valLoss: 2.2699 },
  { epoch: 14, accuracy: 0.3646, loss: 2.1933, valAccuracy: 0.3545, valLoss: 2.2548 },
  { epoch: 15, accuracy: 0.3768, loss: 2.1476, valAccuracy: 0.3571, valLoss: 2.2461 },
  { epoch: 16, accuracy: 0.3867, loss: 2.1146, valAccuracy: 0.3535, valLoss: 2.2359 },
  { epoch: 17, accuracy: 0.3964, loss: 2.0711, valAccuracy: 0.3586, valLoss: 2.2237 },
  { epoch: 18, accuracy: 0.4035, loss: 2.0330, valAccuracy: 0.3671, valLoss: 2.1982 },
  { epoch: 19, accuracy: 0.4155, loss: 1.9969, valAccuracy: 0.3656, valLoss: 2.1971 },
  { epoch: 20, accuracy: 0.4232, loss: 1.9649, valAccuracy: 0.3648, valLoss: 2.1931 },
  { epoch: 21, accuracy: 0.4347, loss: 1.9251, valAccuracy: 0.3681, valLoss: 2.1870 },
  { epoch: 22, accuracy: 0.4383, loss: 1.8949, valAccuracy: 0.3728, valLoss: 2.1842 },
  { epoch: 23, accuracy: 0.4529, loss: 1.8507, valAccuracy: 0.3753, valLoss: 2.1991 },
  { epoch: 24, accuracy: 0.4587, loss: 1.8193, valAccuracy: 0.3743, valLoss: 2.1745 },
  { epoch: 25, accuracy: 0.4673, loss: 1.7909, valAccuracy: 0.3715, valLoss: 2.1978 },
  { epoch: 26, accuracy: 0.4762, loss: 1.7574, valAccuracy: 0.3702, valLoss: 2.1802 },
  { epoch: 27, accuracy: 0.4831, loss: 1.7285, valAccuracy: 0.3781, valLoss: 2.1859 },
  { epoch: 28, accuracy: 0.4928, loss: 1.6946, valAccuracy: 0.3763, valLoss: 2.1952 },
  { epoch: 29, accuracy: 0.5006, loss: 1.6633, valAccuracy: 0.3676, valLoss: 2.2159 },
];

export const MODEL_LAYERS: ModelLayerSpec[] = [
  {
    layer: 'Embedding',
    type: 'keras.layers.Embedding',
    outputShape: '(None, 32, 64)',
    config: 'input_dim = 128 · output_dim = 64',
  },
  {
    layer: 'LSTM 1',
    type: 'keras.layers.LSTM',
    outputShape: '(None, 32, 128)',
    config: '128 units · return_sequences = True',
  },
  {
    layer: 'Dropout 1',
    type: 'keras.layers.Dropout',
    outputShape: '(None, 32, 128)',
    config: 'rate = 0.2',
  },
  {
    layer: 'LSTM 2',
    type: 'keras.layers.LSTM',
    outputShape: '(None, 128)',
    config: '128 units · return_sequences = False',
  },
  {
    layer: 'Dropout 2',
    type: 'keras.layers.Dropout',
    outputShape: '(None, 128)',
    config: 'rate = 0.2',
  },
  {
    layer: 'Dense Output',
    type: 'keras.layers.Dense',
    outputShape: '(None, 128)',
    config: '128 MIDI pitch classes · softmax',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01.',
    title: 'MIDI Corpus & Sequence Windowing',
    summary: 'Extracts 128-range MIDI pitch tokens from classical Bach chorale scores and uploaded MIDI archives.',
    detail: '100 chorales split 80/20 into 16,006 training and 3,898 validation 32-note windows (SEQ_LENGTH = 32).',
  },
  {
    step: '02.',
    title: 'Stacked LSTM Sequence Model',
    summary: 'Maps discrete pitch IDs into 64-dimensional embeddings before passing through two 128-unit recurrent layers.',
    detail: 'Dropout (0.2) after each LSTM prevents overfitting across repeating cadence patterns.',
  },
  {
    step: '03.',
    title: 'Early-Stopped Training',
    summary: 'Optimizes sparse categorical cross-entropy with Adam and restores weights at the lowest validation loss.',
    detail: 'Halted at Epoch 29 with patience = 5; optimal checkpoint restored from Epoch 24 (val_loss 2.1745).',
  },
  {
    step: '04.',
    title: 'Temperature Sampling & Synthesis',
    summary: 'Samples 200 autoregressive pitches using temperature scaling (T = 0.8) and exports Standard MIDI.',
    detail: 'Notebook renders audio via FluidSynth (FluidR3_GM.sf2); this web studio synthesizes notes live via Web Audio.',
  },
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToNoteName(midi: number): string {
  const clamped = Math.max(0, Math.min(127, Math.round(midi)));
  const octave = Math.floor(clamped / 12) - 1;
  const note = NOTE_NAMES[clamped % 12];
  return `${note}${octave}`;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates a new 200-note pitch sequence conditioned on empirical transitions
 * from the reference chorale output using temperature-scaled softmax sampling:
 *   logits = log(p + 1e-8) / temperature
 */
export function sampleSequenceWithTemperature(
  temperature: number,
  length = 200,
  seedSource: number[] = REFERENCE_MIDI_PITCHES
): number[] {
  const transitions = new Map<number, Map<number, number>>();
  const counts = new Map<number, number>();

  for (let i = 0; i < seedSource.length - 1; i++) {
    const curr = seedSource[i];
    const next = seedSource[i + 1];
    counts.set(curr, (counts.get(curr) ?? 0) + 1);
    if (!transitions.has(curr)) {
      transitions.set(curr, new Map<number, number>());
    }
    const nextMap = transitions.get(curr)!;
    nextMap.set(next, (nextMap.get(next) ?? 0) + 1);
  }

  const uniquePitches = Array.from(new Set(seedSource)).sort((a, b) => a - b);
  const startIndex = Math.floor(Math.random() * Math.max(1, seedSource.length - 32));
  const result: number[] = [seedSource[startIndex] ?? 60];
  const safeTemp = Math.max(0.25, Math.min(2.0, temperature));

  for (let step = 1; step < length; step++) {
    const prev = result[step - 1];
    const nextMap = transitions.get(prev);

    const probs = uniquePitches.map((pitch) => {
      const freq = nextMap?.get(pitch) ?? 0;
      const base = nextMap ? (freq + 0.05) / (counts.get(prev)! + 0.05 * uniquePitches.length) : 1 / uniquePitches.length;
      return Math.exp(Math.log(base + 1e-8) / safeTemp);
    });

    const sum = probs.reduce((acc, v) => acc + v, 0);
    let r = Math.random() * sum;
    let chosen = uniquePitches[0];
    for (let j = 0; j < uniquePitches.length; j++) {
      r -= probs[j];
      if (r <= 0) {
        chosen = uniquePitches[j];
        break;
      }
    }
    result.push(chosen);
  }

  return result;
}
