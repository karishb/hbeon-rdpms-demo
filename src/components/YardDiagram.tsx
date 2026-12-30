import React, { useMemo } from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Pause,
  Play,
  FastForward,
  Info,
} from 'lucide-react'
import { AssetStatus, TrainState, YardAsset } from '../types'

interface YardDiagramProps {
  assets: YardAsset[]
  trains: TrainState[]
  selectedAssetId: string | null
  onSelectAsset: (assetId: string) => void
  onTogglePoint: (pointId: string) => void
  isSimRunning: boolean
  onToggleSim: () => void
  simSpeed: 1 | 2
  onToggleSpeed: () => void
}

interface Pt {
  x: number
  y: number
}

interface SegmentDef {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  labelX: number
  labelY: number
}

export const YARD_SEGMENTS: SegmentDef[] = [
  // Up Main
  { id: 'T-01', x1: 20, y1: 132, x2: 145, y2: 132, labelX: 72, labelY: 118 },
  { id: 'T-02', x1: 145, y1: 132, x2: 265, y2: 132, labelX: 202, labelY: 118 },
  { id: 'T-03', x1: 265, y1: 132, x2: 395, y2: 132, labelX: 332, labelY: 118 },
  { id: 'T-04', x1: 395, y1: 132, x2: 620, y2: 132, labelX: 505, labelY: 152 },
  { id: 'T-05', x1: 620, y1: 132, x2: 860, y2: 132, labelX: 738, labelY: 152 },
  { id: 'T-06', x1: 860, y1: 132, x2: 955, y2: 132, labelX: 907, labelY: 152 },
  { id: 'T-07', x1: 955, y1: 132, x2: 1055, y2: 132, labelX: 1004, labelY: 118 },
  { id: 'T-08', x1: 1055, y1: 132, x2: 1142, y2: 132, labelX: 1102, labelY: 118 },
  // Up Loop (Platform 1 top)
  { id: 'T-17', x1: 345, y1: 62, x2: 620, y2: 62, labelX: 488, labelY: 79 },
  { id: 'T-18', x1: 620, y1: 62, x2: 885, y2: 62, labelX: 752, labelY: 79 },
  // Down Main
  { id: 'T-09', x1: 20, y1: 228, x2: 135, y2: 228, labelX: 72, labelY: 214 },
  { id: 'T-10', x1: 135, y1: 228, x2: 205, y2: 228, labelX: 168, labelY: 250 },
  { id: 'T-11', x1: 205, y1: 228, x2: 365, y2: 228, labelX: 325, labelY: 214 },
  { id: 'T-12', x1: 365, y1: 228, x2: 635, y2: 228, labelX: 500, labelY: 249 },
  { id: 'T-13', x1: 635, y1: 228, x2: 860, y2: 228, labelX: 738, labelY: 249 },
  { id: 'T-14', x1: 860, y1: 228, x2: 965, y2: 228, labelX: 912, labelY: 214 },
  { id: 'T-15', x1: 965, y1: 228, x2: 1065, y2: 228, labelX: 1018, labelY: 250 },
  { id: 'T-16', x1: 1065, y1: 228, x2: 1142, y2: 228, labelX: 1106, labelY: 250 },
  // Down Loop (Platform 2 bottom)
  { id: 'T-19', x1: 345, y1: 304, x2: 625, y2: 304, labelX: 486, labelY: 325 },
  { id: 'T-20', x1: 625, y1: 304, x2: 895, y2: 304, labelX: 758, labelY: 325 },
]

const CROSSOVERS = [
  { id: 'CO-W', x1: 145, y1: 132, x2: 205, y2: 228, ptA: 'PT-101A', ptB: 'PT-101B' },
  { id: 'CO-UL-W', x1: 265, y1: 132, x2: 345, y2: 62, ptA: 'PT-102A', ptB: 'PT-102B' },
  { id: 'CO-UL-E', x1: 885, y1: 62, x2: 955, y2: 132, ptA: 'PT-105B', ptB: 'PT-105A' },
  { id: 'CO-DL-W', x1: 275, y1: 228, x2: 345, y2: 304, ptA: 'PT-103A', ptB: 'PT-103B' },
  { id: 'CO-DL-E', x1: 895, y1: 304, x2: 965, y2: 228, ptA: 'PT-106B', ptB: 'PT-106A' },
  { id: 'CO-E', x1: 995, y1: 228, x2: 1055, y2: 132, ptA: 'PT-104B', ptB: 'PT-104A' },
]

const POINT_COORDS: Record<string, { x: number; y: number; label: string; labelDx: number; labelDy: number }> = {
  'PT-101A': { x: 145, y: 132, label: '101A', labelDx: -14, labelDy: 23 },
  'PT-101B': { x: 205, y: 228, label: '101B', labelDx: -14, labelDy: 23 },
  'PT-102A': { x: 265, y: 132, label: '102A', labelDx: -12, labelDy: 23 },
  'PT-102B': { x: 345, y: 62, label: '102B', labelDx: -16, labelDy: -14 },
  'PT-103A': { x: 275, y: 228, label: '103A', labelDx: -18, labelDy: -14 },
  'PT-103B': { x: 345, y: 304, label: '103B', labelDx: -16, labelDy: -14 },
  'PT-104A': { x: 1055, y: 132, label: '104A', labelDx: -16, labelDy: -14 },
  'PT-104B': { x: 995, y: 228, label: '104B', labelDx: -16, labelDy: 23 },
  'PT-105A': { x: 955, y: 132, label: '105A', labelDx: -14, labelDy: 23 },
  'PT-105B': { x: 885, y: 62, label: '105B', labelDx: -10, labelDy: -14 },
  'PT-106A': { x: 965, y: 228, label: '106A', labelDx: -18, labelDy: -14 },
  'PT-106B': { x: 895, y: 304, label: '106B', labelDx: -12, labelDy: 23 },
}

const SIGNAL_COORDS: Array<{
  id: string
  x: number
  y: number
  mastY1: number
  mastY2: number
  labelX: number
  labelY: number
}> = [
  { id: 'S-01', x: 120, y: 112, mastY1: 112, mastY2: 128, labelX: 110, labelY: 96 },
  { id: 'S-15', x: 106, y: 152, mastY1: 136, mastY2: 152, labelX: 66, labelY: 157 },
  { id: 'S-02', x: 122, y: 208, mastY1: 208, mastY2: 224, labelX: 111, labelY: 192 },
  { id: 'S-16', x: 106, y: 248, mastY1: 232, mastY2: 248, labelX: 66, labelY: 254 },
  { id: 'S-11', x: 374, y: 82, mastY1: 66, mastY2: 82, labelX: 363, labelY: 101 },
  { id: 'S-12', x: 374, y: 152, mastY1: 136, mastY2: 152, labelX: 334, labelY: 158 },
  { id: 'S-13', x: 374, y: 248, mastY1: 232, mastY2: 248, labelX: 334, labelY: 254 },
  { id: 'S-14', x: 374, y: 324, mastY1: 308, mastY2: 324, labelX: 332, labelY: 330 },
  { id: 'S-03', x: 866, y: 42, mastY1: 42, mastY2: 58, labelX: 855, labelY: 28 },
  { id: 'S-04', x: 866, y: 112, mastY1: 112, mastY2: 128, labelX: 855, labelY: 96 },
  { id: 'S-05', x: 866, y: 208, mastY1: 208, mastY2: 224, labelX: 855, labelY: 192 },
  { id: 'S-06', x: 866, y: 284, mastY1: 284, mastY2: 300, labelX: 855, labelY: 267 },
  { id: 'S-07', x: 1084, y: 112, mastY1: 112, mastY2: 128, labelX: 1074, labelY: 96 },
  { id: 'S-09', x: 1074, y: 152, mastY1: 136, mastY2: 152, labelX: 1086, labelY: 158 },
  { id: 'S-08', x: 1084, y: 208, mastY1: 208, mastY2: 224, labelX: 1074, labelY: 192 },
  { id: 'S-10', x: 1074, y: 248, mastY1: 232, mastY2: 248, labelX: 1086, labelY: 254 },
]

const CHIP_ASSET_IDS = [
  'CO-01',
  'CO-02',
  'RO-01',
  'RO-02',
  'SH-01',
  'SH-02',
  'SH-03',
  'SH-04',
  'AX-01',
  'AX-02',
  'LC-21',
  'LC-22',
  'IPS-01',
  'SPD-01',
  'ELD-01',
]

function strokeColorForStatus(status: AssetStatus): string {
  if (status === 'failure') return '#ef5b4f'
  if (status === 'predictive') return '#f5b301'
  return '#a8c3cf'
}

function interpolateTrainPos(direction: 'up' | 'down', progress: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, progress))
  if (direction === 'down') {
    const startX = 20
    const endX = 1142
    return { x: startX + (endX - startX) * clamped, y: 228 }
  }
  const startX = 1142
  const endX = 20
  return { x: startX + (endX - startX) * clamped, y: 132 }
}

export const YardDiagram: React.FC<YardDiagramProps> = ({
  assets,
  trains,
  selectedAssetId,
  onSelectAsset,
  onTogglePoint,
  isSimRunning,
  onToggleSim,
  simSpeed,
  onToggleSpeed,
}) => {
  const assetMap = useMemo(() => {
    const m = new Map<string, YardAsset>()
    assets.forEach((a) => m.set(a.id, a))
    return m
  }, [assets])

  const downTrain = trains.find((t) => t.direction === 'down')
  const upTrain = trains.find((t) => t.direction === 'up')

  const trainStatusLabel = downTrain
    ? `Train ${downTrain.number} on down main (${downTrain.currentTrackId})`
    : 'No active train'

  return (
    <section className="rounded-xl bg-[#0b2430] text-slate-100 shadow-lg border border-[#193b4b] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-2">
        <div className="flex items-center gap-3">
          <h2 className="text-[19px] font-semibold tracking-tight text-white">
            Yard, live
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            <span
              className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${
                isSimRunning ? 'packet-live-dot' : ''
              }`}
            />
            {isSimRunning ? 'Live tracking active' : 'Simulation paused'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
          {/* Live train route completion badges */}
          <div className="flex flex-wrap items-center gap-2">
            {downTrain && (
              <div
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1 border ${
                  downTrain.status === 'holding'
                    ? 'bg-red-500/20 border-red-400/60'
                    : 'bg-white/5 border-cyan-400/30'
                }`}
              >
                <span
                  className={`font-mono text-[10.5px] font-semibold ${
                    downTrain.status === 'holding'
                      ? 'text-red-300'
                      : 'text-cyan-300'
                  }`}
                >
                  {downTrain.number}{' '}
                  {downTrain.status === 'holding' ? '■ HOLD' : '→'}
                </span>
                <div className="w-12 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      downTrain.status === 'holding'
                        ? 'bg-red-400'
                        : 'bg-gradient-to-r from-emerald-400 to-cyan-300'
                    }`}
                    style={{
                      width: `${Math.round(Math.max(0, Math.min(1, downTrain.progress)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-[10.5px] text-slate-200 w-7 text-right">
                  {Math.round(Math.max(0, Math.min(1, downTrain.progress)) * 100)}%
                </span>
              </div>
            )}
            {upTrain && (
              <div
                className={`inline-flex items-center gap-2 rounded-md px-2 py-1 border ${
                  upTrain.status === 'holding'
                    ? 'bg-red-500/20 border-red-400/60'
                    : 'bg-white/5 border-sky-400/30'
                }`}
              >
                <span
                  className={`font-mono text-[10.5px] font-semibold ${
                    upTrain.status === 'holding'
                      ? 'text-red-300'
                      : 'text-sky-300'
                  }`}
                >
                  {upTrain.status === 'holding' ? '■ HOLD' : '←'}{' '}
                  {upTrain.number}
                </span>
                <div className="w-12 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      upTrain.status === 'holding'
                        ? 'bg-red-400'
                        : 'bg-gradient-to-r from-sky-400 to-indigo-300'
                    }`}
                    style={{
                      width: `${Math.round(Math.max(0, Math.min(1, upTrain.progress)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-[10.5px] text-slate-200 w-7 text-right">
                  {Math.round(Math.max(0, Math.min(1, upTrain.progress)) * 100)}%
                </span>
              </div>
            )}
          </div>
          <span className="font-mono text-[11.5px] text-slate-300/90 hidden xl:inline">
            {trainStatusLabel}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleSim}
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] font-medium text-white transition cursor-pointer"
              title={isSimRunning ? 'Pause simulation' : 'Resume simulation'}
            >
              {isSimRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {isSimRunning ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={onToggleSpeed}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-mono font-medium transition cursor-pointer ${
                simSpeed === 2
                  ? 'bg-[#ffd83d] text-[#1a1a1a]'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title="Toggle animation speed"
            >
              <FastForward className="w-3 h-3" />
              {simSpeed}x
            </button>
          </div>
        </div>
      </div>

      {/* SVG Track Schematic */}
      <div className="w-full overflow-x-auto yard-scroll px-2 pb-1">
        <svg
          viewBox="0 0 1160 358"
          className="w-full min-w-[900px] h-auto select-none"
          role="img"
          aria-label="Live Railway Yard Interlocking Diagram"
        >
          <defs>
            <linearGradient id="platformGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#264350" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1b3440" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="trainBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f8fafc" />
            </linearGradient>
            <linearGradient id="downTrailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="upTrailGrad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
            </linearGradient>
            <filter id="glowAmber" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowRed" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowGreen" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle blueprint grid lines */}
          <g stroke="#183847" strokeWidth="0.6" opacity="0.55">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`vg-${i}`} x1={i * 100 + 60} y1="0" x2={i * 100 + 60} y2="358" />
            ))}
            <line x1="0" y1="62" x2="1160" y2="62" strokeDasharray="3 8" />
            <line x1="0" y1="132" x2="1160" y2="132" strokeDasharray="3 8" />
            <line x1="0" y1="228" x2="1160" y2="228" strokeDasharray="3 8" />
            <line x1="0" y1="304" x2="1160" y2="304" strokeDasharray="3 8" />
          </g>

          {/* Platforms */}
          <g>
            <rect
              x="420"
              y="84"
              width="405"
              height="28"
              rx="3"
              fill="url(#platformGrad)"
              stroke="#355866"
              strokeWidth="1"
            />
            <text
              x="622"
              y="102"
              textAnchor="middle"
              className="fill-slate-300/80 text-[12px] font-medium tracking-wide"
            >
              Platform 1
            </text>

            <rect
              x="420"
              y="255"
              width="405"
              height="28"
              rx="3"
              fill="url(#platformGrad)"
              stroke="#355866"
              strokeWidth="1"
            />
            <text
              x="622"
              y="273"
              textAnchor="middle"
              className="fill-slate-300/80 text-[12px] font-medium tracking-wide"
            >
              Platform 2
            </text>
          </g>

          {/* Direction Arrows */}
          <g className="fill-slate-400/65 text-[10px]" fontFamily="IBM Plex Mono">
            <text x="20" y="100">← UP LINE</text>
            <text x="20" y="196">DOWN LINE →</text>
          </g>

          {/* Crossover Tracks */}
          {CROSSOVERS.map((co) => {
            const ptA = assetMap.get(co.ptA)
            const ptB = assetMap.get(co.ptB)
            const isReverse =
              ptA?.pointPosition === 'reverse' || ptB?.pointPosition === 'reverse'
            return (
              <g key={co.id}>
                <line
                  x1={co.x1}
                  y1={co.y1}
                  x2={co.x2}
                  y2={co.y2}
                  stroke={isReverse ? '#5eead4' : '#95b2be'}
                  strokeWidth={isReverse ? 5.5 : 4.5}
                  strokeLinecap="round"
                  opacity={isReverse ? 0.95 : 0.72}
                  className="transition-all duration-300"
                />
                {isReverse && (
                  <line
                    x1={co.x1}
                    y1={co.y1}
                    x2={co.x2}
                    y2={co.y2}
                    stroke="#ccfbf1"
                    strokeWidth="2"
                    className="track-occupied-shimmer"
                  />
                )}
              </g>
            )
          })}

          {/* Track Circuit Segments */}
          {YARD_SEGMENTS.map((seg) => {
            const asset = assetMap.get(seg.id)
            const status = asset?.status ?? 'healthy'
            const isSelected = selectedAssetId === seg.id
            const isOccupied = trains.some((t) => t.currentTrackId === seg.id)
            const color = strokeColorForStatus(status)

            return (
              <g
                key={seg.id}
                onClick={() => onSelectAsset(seg.id)}
                className="cursor-pointer group"
              >
                {/* Invisible wider hit target */}
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="transparent"
                  strokeWidth="22"
                />

                {/* Base glow for predictive/failure/selected */}
                {(status !== 'healthy' || isSelected) && (
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke={isSelected ? '#38bdf8' : color}
                    strokeWidth="12"
                    opacity={isSelected ? 0.35 : 0.28}
                    strokeLinecap="round"
                  />
                )}

                {/* Main Rail */}
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke={color}
                  strokeWidth={isSelected ? 7.5 : status === 'healthy' ? 5 : 6.5}
                  strokeLinecap={status === 'failure' ? 'butt' : 'round'}
                  className={
                    status === 'failure'
                      ? 'track-failure-dash'
                      : status === 'predictive'
                        ? 'track-predictive-glow'
                        : 'transition-colors duration-300 group-hover:stroke-sky-300'
                  }
                />

                {/* Animated subtle shimmer on occupied healthy rails */}
                {isOccupied && status === 'healthy' && (
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke="#e0f2fe"
                    strokeWidth="2.2"
                    className="track-occupied-shimmer"
                  />
                )}

                {/* Insulated joint separator ticks */}
                <line
                  x1={seg.x1}
                  y1={seg.y1 - 5}
                  x2={seg.x1}
                  y2={seg.y1 + 5}
                  stroke="#0b2430"
                  strokeWidth="2"
                />

                {/* Track label */}
                <text
                  x={seg.labelX}
                  y={seg.labelY}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono"
                  className={`text-[11.5px] font-medium transition-colors ${
                    status === 'failure'
                      ? 'fill-[#ff7b70]'
                      : status === 'predictive'
                        ? 'fill-[#ffd84d]'
                        : isSelected
                          ? 'fill-sky-300'
                          : 'fill-slate-300/85 group-hover:fill-white'
                  }`}
                >
                  {seg.id}
                </text>
              </g>
            )
          })}

          {/* Animated Live Completed-Route Track Highlight */}
          {trains.map((tr) => {
            const pos: Pt = interpolateTrainPos(tr.direction, tr.progress)
            const isDown = tr.direction === 'down'
            const startX = isDown ? 20 : 1142
            const trailEndX = pos.x
            const hasTrail = isDown
              ? trailEndX > startX + 2
              : trailEndX < startX - 2
            if (!hasTrail) return null

            return (
              <g key={`trail-${tr.id}`} className="pointer-events-none">
                {/* Soft outer halo glow */}
                <line
                  x1={startX}
                  y1={pos.y}
                  x2={trailEndX}
                  y2={pos.y}
                  stroke={isDown ? '#22d3ee' : '#38bdf8'}
                  strokeWidth="13"
                  opacity="0.22"
                  strokeLinecap="round"
                />
                {/* Primary completed-portion rail color */}
                <line
                  x1={startX}
                  y1={pos.y}
                  x2={trailEndX}
                  y2={pos.y}
                  stroke={isDown ? 'url(#downTrailGrad)' : 'url(#upTrailGrad)'}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                {/* Crisp animated directional dash indicating live forward progress */}
                <line
                  x1={startX}
                  y1={pos.y}
                  x2={trailEndX}
                  y2={pos.y}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  opacity="0.55"
                  strokeDasharray="10 14"
                  className={isDown ? 'track-occupied-shimmer' : 'track-occupied-shimmer-rev'}
                />
                {/* Route origin marker dot */}
                <circle
                  cx={startX}
                  cy={pos.y}
                  r="4.5"
                  fill={isDown ? '#10b981' : '#818cf8'}
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
              </g>
            )
          })}

          {/* Animated Trains */}
          {trains.map((tr) => {
            const pos: Pt = interpolateTrainPos(tr.direction, tr.progress)
            const trainW = 94
            const trainH = 12
            const tx = pos.x - trainW / 2
            const ty = pos.y - trainH / 2
            const isMovingRight = tr.direction === 'down'

            return (
              <g key={tr.id} className="train-glider pointer-events-none">
                {/* Outer ambient light */}
                <rect
                  x={tx - 3}
                  y={ty - 3}
                  width={trainW + 6}
                  height={trainH + 6}
                  rx="4"
                  fill="rgba(255,255,255,0.18)"
                />
                {/* Train Body */}
                <rect
                  x={tx}
                  y={ty}
                  width={trainW}
                  height={trainH}
                  rx="2.5"
                  fill={tr.status === 'holding' ? '#fee2e2' : 'url(#trainBody)'}
                  stroke={tr.status === 'holding' ? '#ef4444' : 'none'}
                  strokeWidth={tr.status === 'holding' ? 1.8 : 0}
                />
                {/* Coach separators */}
                <line x1={tx + 24} y1={ty + 1} x2={tx + 24} y2={ty + trainH - 1} stroke="#cbd5e1" strokeWidth="1" />
                <line x1={tx + 47} y1={ty + 1} x2={tx + 47} y2={ty + trainH - 1} stroke="#cbd5e1" strokeWidth="1" />
                <line x1={tx + 70} y1={ty + 1} x2={tx + 70} y2={ty + trainH - 1} stroke="#cbd5e1" strokeWidth="1" />
                {/* Leading headlight cone (or red stop bar when holding!) */}
                {tr.status === 'holding' ? (
                  <rect
                    x={isMovingRight ? tx + trainW + 3 : tx - 7}
                    y={ty - 4}
                    width="4"
                    height={trainH + 8}
                    rx="1.5"
                    fill="#ef4444"
                    className="signal-halo-pulse"
                  />
                ) : isMovingRight ? (
                  <polygon
                    points={`${tx + trainW},${ty + 1} ${tx + trainW + 26},${ty - 5} ${tx + trainW + 26},${ty + trainH + 5} ${tx + trainW},${ty + trainH - 1}`}
                    fill="rgba(254, 249, 195, 0.24)"
                  />
                ) : (
                  <polygon
                    points={`${tx},${ty + 1} ${tx - 26},${ty - 5} ${tx - 26},${ty + trainH + 5} ${tx},${ty + trainH - 1}`}
                    fill="rgba(254, 249, 195, 0.24)"
                  />
                )}
                {/* Tiny train number badge above/below */}
                <text
                  x={pos.x}
                  y={tr.direction === 'down' ? ty - 7 : ty + trainH + 14}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono"
                  className={`text-[9.5px] font-semibold ${
                    tr.status === 'holding'
                      ? 'fill-[#ff7b70]'
                      : tr.status === 'approaching' && tr.holdReason?.includes('Caution')
                        ? 'fill-[#ffd84d]'
                        : 'fill-white/90'
                  }`}
                >
                  {tr.status === 'holding'
                    ? `${tr.number} ■ ${tr.holdReason ?? 'HOLD'}`
                    : tr.status === 'approaching' && tr.holdReason?.includes('Caution')
                      ? `${tr.number} ${isMovingRight ? '▶' : '◀'} 28 km/h`
                      : `${tr.number} ${isMovingRight ? '▶' : '◀'}`}
                </text>
              </g>
            )
          })}

          {/* Point Machines */}
          {Object.entries(POINT_COORDS).map(([id, p]) => {
            const asset = assetMap.get(id)
            const status = asset?.status ?? 'healthy'
            const isReverse = asset?.pointPosition === 'reverse'
            const isSelected = selectedAssetId === id
            const stroke =
              status === 'failure'
                ? '#ef5b4f'
                : status === 'predictive'
                  ? '#f5b301'
                  : '#cbd5e1'

            return (
              <g
                key={id}
                onClick={() => onSelectAsset(id)}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  onTogglePoint(id)
                }}
                className={`cursor-pointer ${
                  status === 'predictive' ? 'point-predictive-pulse' : ''
                }`}
              >
                <title>
                  {id} ({isReverse ? 'Reverse' : 'Normal'}) — Click for readings, double-click to throw
                </title>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 12 : 9.5}
                  fill={isSelected ? 'rgba(56,189,248,0.22)' : 'transparent'}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="6.5"
                  fill={isReverse ? stroke : '#0b2430'}
                  stroke={stroke}
                  strokeWidth="2.4"
                  className="transition-all duration-200"
                />
                <text
                  x={p.x + p.labelDx}
                  y={p.y + p.labelDy}
                  fontFamily="IBM Plex Mono"
                  className={`text-[10.5px] font-semibold ${
                    status === 'failure'
                      ? 'fill-[#ff7b70]'
                      : status === 'predictive'
                        ? 'fill-[#ffd84d]'
                        : 'fill-slate-300/90'
                  }`}
                >
                  {p.label}
                </text>
              </g>
            )
          })}

          {/* Main Signals */}
          {SIGNAL_COORDS.map((sig) => {
            const asset = assetMap.get(sig.id)
            const status = asset?.status ?? 'healthy'
            const aspect = asset?.signalAspect ?? 'red'
            const isSelected = selectedAssetId === sig.id
            const aspectColor =
              aspect === 'green'
                ? '#22c55e'
                : aspect === 'yellow' || aspect === 'double-yellow'
                  ? '#facc15'
                  : '#ef5347'

            return (
              <g
                key={sig.id}
                onClick={() => onSelectAsset(sig.id)}
                className="cursor-pointer group"
              >
                <title>{`${sig.id} — ${aspect.toUpperCase()} (${status})`}</title>
                {/* Mast line */}
                <line
                  x1={sig.x}
                  y1={sig.mastY1}
                  x2={sig.x}
                  y2={sig.mastY2}
                  stroke="#94a3b8"
                  strokeWidth="1.6"
                />
                {/* Alert halo ring for predictive or failure signal (matches S-06 in reference!) */}
                {(status === 'predictive' || status === 'failure') && (
                  <circle
                    cx={sig.x}
                    cy={sig.y}
                    r="11"
                    fill="none"
                    stroke={status === 'failure' ? '#ef5347' : '#f5b301'}
                    strokeWidth="2.4"
                    className="signal-halo-pulse"
                  />
                )}
                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={sig.x}
                    cy={sig.y}
                    r="13"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.6"
                    strokeDasharray="3 2"
                  />
                )}
                {/* Aspect Lamp */}
                <circle
                  cx={sig.x}
                  cy={sig.y}
                  r="6"
                  fill={aspectColor}
                  filter={
                    aspect === 'green'
                      ? 'url(#glowGreen)'
                      : status !== 'healthy'
                        ? 'url(#glowAmber)'
                        : undefined
                  }
                  className="transition-colors duration-300"
                />
                {/* Signal label */}
                <text
                  x={sig.labelX}
                  y={sig.labelY}
                  fontFamily="IBM Plex Mono"
                  className={`text-[10.5px] font-medium ${
                    status === 'predictive'
                      ? 'fill-[#ffd84d]'
                      : status === 'failure'
                        ? 'fill-[#ff7b70]'
                        : 'fill-slate-300/90 group-hover:fill-white'
                  }`}
                >
                  {sig.id}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Bottom Status Chips Strip (matches CO-01..ELD-01 from reference) */}
      <div className="px-5 pt-2 pb-3 border-t border-white/10">
        <div className="flex flex-wrap gap-2">
          {CHIP_ASSET_IDS.map((id) => {
            const asset = assetMap.get(id)
            if (!asset) return null
            const isSelected = selectedAssetId === id
            const isLC21 = id === 'LC-21'
            const label =
              asset.category === 'gate'
                ? `${asset.displayId} ${asset.gateState ?? 'closed'}`
                : asset.displayId

            return (
              <button
                key={id}
                onClick={() => onSelectAsset(id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-mono font-medium transition cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/25 border border-sky-400 text-white shadow-sm'
                    : isLC21
                      ? 'bg-[#102d3b] border border-dashed border-slate-500/70 text-slate-300 hover:border-slate-300'
                      : asset.status === 'failure'
                        ? 'bg-red-500/15 border border-red-400/60 text-red-200 hover:bg-red-500/25'
                        : asset.status === 'predictive'
                          ? 'bg-amber-500/15 border border-amber-400/60 text-amber-200 hover:bg-amber-500/25'
                          : 'bg-[#102d3b] border border-[#234859] text-slate-200 hover:border-emerald-400/60 hover:bg-[#153a4b]'
                }`}
              >
                {asset.status === 'failure' ? (
                  <XCircle className="w-3.5 h-3.5 text-[#ef5b4f] shrink-0" />
                ) : asset.status === 'predictive' ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-[#f5b301] shrink-0" />
                ) : isLC21 ? (
                  <span className="w-3 h-3 rounded-full border border-dashed border-slate-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e] shrink-0" />
                )}
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Legend bar */}
        <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] text-slate-300/85">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3.5 h-1.5 rounded-[2px] bg-white shadow-[0_0_5px_rgba(255,255,255,0.65)]" />
            Train
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 h-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
            <span className="text-cyan-300 font-medium">Completed (Down)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 h-1.5 rounded-full bg-gradient-to-r from-indigo-400 to-sky-300 shadow-[0_0_6px_rgba(56,189,248,0.6)]" />
            <span className="text-sky-300 font-medium">Completed (Up)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
            <span className="text-[#4ade80] font-medium">Healthy</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#f5b301]" />
            <span className="text-[#facc15] font-medium">Predictive</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5 text-[#ef5b4f]" />
            <span className="text-[#f87171] font-medium">Failure</span>
          </span>
          <span className="text-slate-400">Filled point: set to reverse</span>
          <span className="text-slate-400 inline-flex items-center gap-1">
            <Info className="w-3 h-3" />
            Select any item to see its readings · double-click a point to throw
          </span>
        </div>
      </div>
    </section>
  )
}
