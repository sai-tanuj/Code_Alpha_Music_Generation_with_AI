import { useState } from 'react';
import { MODEL_LAYERS, TRAINING_HISTORY } from '../data/projectData';

type MetricMode = 'loss' | 'accuracy';

export default function TrainingMetricsChart() {
  const [mode, setMode] = useState<MetricMode>('loss');
  const [hoveredEpoch, setHoveredEpoch] = useState<number>(24); // Best checkpoint epoch from EarlyStopping

  const activeData =
    TRAINING_HISTORY.find((d) => d.epoch === hoveredEpoch) ?? TRAINING_HISTORY[23];

  const width = 680;
  const height = 280;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 36;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;

  const yMin = mode === 'loss' ? 1.4 : 0;
  const yMax = mode === 'loss' ? 3.8 : 0.6;

  const xForEpoch = (epoch: number) =>
    padLeft + ((epoch - 1) / (TRAINING_HISTORY.length - 1)) * innerWidth;

  const yForValue = (val: number) =>
    padTop + (1 - (val - yMin) / (yMax - yMin)) * innerHeight;

  const trainPath = TRAINING_HISTORY.map((d, i) => {
    const val = mode === 'loss' ? d.loss : d.accuracy;
    return `${i === 0 ? 'M' : 'L'} ${xForEpoch(d.epoch).toFixed(1)} ${yForValue(val).toFixed(1)}`;
  }).join(' ');

  const valPath = TRAINING_HISTORY.map((d, i) => {
    const val = mode === 'loss' ? d.valLoss : d.valAccuracy;
    return `${i === 0 ? 'M' : 'L'} ${xForEpoch(d.epoch).toFixed(1)} ${yForValue(val).toFixed(1)}`;
  }).join(' ');

  const yTicks =
    mode === 'loss' ? [1.5, 2.0, 2.5, 3.0, 3.5] : [0.0, 0.15, 0.3, 0.45, 0.6];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Training Curve Panel */}
      <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-200">
          <div>
            <h3 className="text-base font-semibold text-zinc-900">
              Training Convergence (29 Epochs)
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              EarlyStopping patience = 5 · Best validation loss restored at Epoch 24
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-zinc-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMode('loss')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'loss'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Cross-Entropy Loss
            </button>
            <button
              type="button"
              onClick={() => setMode('accuracy')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'accuracy'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Next-Note Accuracy
            </button>
          </div>
        </div>

        {/* Inspected Epoch Values */}
        <div className="py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-zinc-100 text-xs">
          <div>
            <span className="text-zinc-500 block">Selected Epoch</span>
            <span className="font-mono tabular-nums text-sm font-semibold text-zinc-900 mt-0.5 block">
              {activeData.epoch} / 29
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Train {mode === 'loss' ? 'Loss' : 'Acc'}</span>
            <span className="font-mono tabular-nums text-sm font-semibold text-zinc-900 mt-0.5 block">
              {mode === 'loss'
                ? activeData.loss.toFixed(4)
                : `${(activeData.accuracy * 100).toFixed(2)}%`}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Val {mode === 'loss' ? 'Loss' : 'Acc'}</span>
            <span className="font-mono tabular-nums text-sm font-semibold text-[#1E40AF] mt-0.5 block">
              {mode === 'loss'
                ? activeData.valLoss.toFixed(4)
                : `${(activeData.valAccuracy * 100).toFixed(2)}%`}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Checkpoint</span>
            <span className="font-mono tabular-nums text-sm font-medium text-zinc-700 mt-0.5 block">
              {activeData.epoch === 24 ? 'Best Weights' : 'Epoch 24 Optimal'}
            </span>
          </div>
        </div>

        {/* Responsive SVG Line Chart */}
        <div className="pt-4">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label="Epoch-by-epoch training and validation curve"
          >
            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = yForValue(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#F4F4F5"
                    strokeWidth={1}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-zinc-400 text-[10px] font-mono tabular-nums"
                  >
                    {mode === 'loss' ? tick.toFixed(1) : `${Math.round(tick * 100)}%`}
                  </text>
                </g>
              );
            })}

            {/* X axis labels */}
            {[1, 5, 10, 15, 20, 24, 29].map((ep) => (
              <text
                key={ep}
                x={xForEpoch(ep)}
                y={height - 10}
                textAnchor="middle"
                className="fill-zinc-400 text-[10px] font-mono tabular-nums"
              >
                {ep}
              </text>
            ))}

            {/* Best Checkpoint Reference Line (Epoch 24) */}
            <line
              x1={xForEpoch(24)}
              y1={padTop}
              x2={xForEpoch(24)}
              y2={height - padBottom}
              stroke="#D4D4D8"
              strokeDasharray="4 4"
              strokeWidth={1}
            />

            {/* Training Curve */}
            <path
              d={trainPath}
              fill="none"
              stroke="#71717A"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Validation Curve */}
            <path
              d={valPath}
              fill="none"
              stroke="#1E40AF"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Selected Epoch Marker */}
            <line
              x1={xForEpoch(activeData.epoch)}
              y1={padTop}
              x2={xForEpoch(activeData.epoch)}
              y2={height - padBottom}
              stroke="#1E40AF"
              strokeOpacity={0.25}
              strokeWidth={1.5}
            />
            <circle
              cx={xForEpoch(activeData.epoch)}
              cy={yForValue(mode === 'loss' ? activeData.loss : activeData.accuracy)}
              r={4}
              fill="#71717A"
              stroke="#FFFFFF"
              strokeWidth={1.5}
            />
            <circle
              cx={xForEpoch(activeData.epoch)}
              cy={yForValue(mode === 'loss' ? activeData.valLoss : activeData.valAccuracy)}
              r={4.5}
              fill="#1E40AF"
              stroke="#FFFFFF"
              strokeWidth={1.5}
            />

            {/* Interactive Hover / Tap Columns */}
            {TRAINING_HISTORY.map((d) => {
              const colW = innerWidth / TRAINING_HISTORY.length;
              return (
                <rect
                  key={d.epoch}
                  x={xForEpoch(d.epoch) - colW / 2}
                  y={padTop}
                  width={colW}
                  height={innerHeight}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredEpoch(d.epoch)}
                  onClick={() => setHoveredEpoch(d.epoch)}
                />
              );
            })}
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-zinc-500">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-zinc-500 inline-block" />
                <span>Training</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-[#1E40AF] inline-block" />
                <span>Validation</span>
              </span>
            </div>
            <span>Hover or tap any epoch to inspect exact metrics</span>
          </div>
        </div>
      </div>

      {/* Model Layer Architecture Table */}
      <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-zinc-200">
          <h3 className="text-base font-semibold text-zinc-900">
            Keras Sequential Layers
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Adam optimizer · Sparse categorical cross-entropy · Batch size 64
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium text-zinc-500">
                <th className="py-3 px-5">Layer</th>
                <th className="py-3 px-4">Output Shape</th>
                <th className="py-3 px-5">Configuration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {MODEL_LAYERS.map((row) => (
                <tr key={row.layer} className="hover:bg-zinc-50/70 transition-colors">
                  <td className="py-3.5 px-5 font-medium text-zinc-900 whitespace-nowrap">
                    {row.layer}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-zinc-600 whitespace-nowrap">
                    {row.outputShape}
                  </td>
                  <td className="py-3.5 px-5 text-zinc-600">{row.config}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
