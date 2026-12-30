import React from 'react'
import {
  X,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  Cpu,
  MapPin,
  ArrowLeftRight,
  Wrench,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts'
import { AlertItem, UserRole, YardAsset } from '../types'

interface AssetDetailDrawerProps {
  asset: YardAsset | null
  activeAlert?: AlertItem
  userRole: UserRole
  onClose: () => void
  onTogglePoint: (id: string) => void
  onToggleGate: (id: string) => void
  onOpenAlertWorkflow: (alertId: string) => void
  onTriggerQuickFault: (assetId: string) => void
}

export const AssetDetailDrawer: React.FC<AssetDetailDrawerProps> = ({
  asset,
  activeAlert,
  userRole,
  onClose,
  onTogglePoint,
  onToggleGate,
  onOpenAlertWorkflow,
  onTriggerQuickFault,
}) => {
  if (!asset) return null

  const statusMeta =
    asset.status === 'failure'
      ? {
          label: 'Failure',
          bg: 'bg-red-50 border-red-200 text-red-700',
          stroke: '#ef5b4f',
          fill: '#ef5b4f',
          icon: <XCircle className="w-4 h-4 text-red-600" />,
        }
      : asset.status === 'predictive'
        ? {
            label: 'Predictive alert',
            bg: 'bg-amber-50 border-amber-200 text-amber-800',
            stroke: '#d99100',
            fill: '#f5b301',
            icon: <AlertTriangle className="w-4 h-4 text-amber-600" />,
          }
        : {
            label: 'Healthy',
            bg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
            stroke: '#16a34a',
            fill: '#22c55e',
            icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
          }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/35 backdrop-blur-[1px]">
      <div
        className="flex-1"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="animate-slide-in-right w-full max-w-[440px] bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-semibold text-slate-900">
                {asset.displayId}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.bg}`}
              >
                {statusMeta.icon}
                {statusMeta.label}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-700 mt-0.5">
              {asset.name}
            </p>
            <p className="text-xs text-slate-500">{asset.subType}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
            aria-label="Close detail panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Meta strip */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
              <div className="flex items-center gap-1 text-slate-500">
                <MapPin className="w-3.5 h-3.5" />
                Location
              </div>
              <div className="font-medium text-slate-800 mt-1 leading-tight">
                {asset.location}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
              <div className="flex items-center gap-1 text-slate-500">
                <Cpu className="w-3.5 h-3.5" />
                IoT Node
              </div>
              <div className="font-mono font-medium text-slate-800 mt-1">
                {asset.iotUnitId}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
              <div className="flex items-center gap-1 text-slate-500">
                <Activity className="w-3.5 h-3.5" />
                Sensors
              </div>
              <div className="font-medium text-slate-800 mt-1">
                {asset.sensorCount} live ({asset.lastPacketSec}s ago)
              </div>
            </div>
          </div>

          {/* Active Alert Banner */}
          {activeAlert && (
            <div
              className={`rounded-xl border p-3.5 ${
                activeAlert.severity === 'failure'
                  ? 'bg-red-50/80 border-red-200'
                  : 'bg-amber-50/80 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-slate-900 underline decoration-slate-400/70 underline-offset-2">
                  {activeAlert.causeCode}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {activeAlert.status}
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                {activeAlert.causeSummary}
              </p>
              <p className="text-xs text-slate-600 mt-2">
                <span className="font-semibold text-slate-800">Action:</span>{' '}
                {activeAlert.recommendation}
              </p>
              <button
                onClick={() => onOpenAlertWorkflow(activeAlert.id)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 transition cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                Open feedback & resolution workflow
              </button>
            </div>
          )}

          {/* Live Sparkline Chart */}
          <div className="rounded-xl border border-slate-200 p-3.5 bg-white">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h4 className="text-xs font-semibold text-slate-800">
                  {asset.metricName} ({asset.metricUnit})
                </h4>
                <p className="text-[11px] text-slate-500">
                  Last 36 minutes · 2s live telemetry stream
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500">
                Nominal: {asset.metricNominal}
              </span>
            </div>
            <div className="h-[155px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={asset.history}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="assetMetricGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={statusMeta.fill} stopOpacity={0.32} />
                      <stop offset="95%" stopColor={statusMeta.fill} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                    minTickGap={22}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                  />
                  <ReferenceLine
                    y={asset.metricNominal}
                    stroke="#64748b"
                    strokeDasharray="3 3"
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={statusMeta.stroke}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#assetMetricGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sensor Readings Table */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Live Sensor Readings
            </h4>
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {asset.readings.map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between px-3.5 py-2.5 text-xs hover:bg-slate-50"
                >
                  <div>
                    <div className="font-medium text-slate-800">{r.label}</div>
                    <div className="text-[11px] text-slate-400">
                      Band: {r.nominal}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-mono font-semibold ${
                        r.status === 'failure'
                          ? 'text-red-600'
                          : r.status === 'predictive'
                            ? 'text-amber-600'
                            : 'text-slate-900'
                      }`}
                    >
                      {r.value}
                    </span>{' '}
                    <span className="text-[11px] text-slate-500">{r.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap gap-2 pt-1">
            {asset.category === 'point' && (
              <button
                onClick={() => onTogglePoint(asset.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Throw point to {asset.pointPosition === 'reverse' ? 'Normal' : 'Reverse'}
              </button>
            )}
            {asset.category === 'gate' && (
              <button
                onClick={() => onToggleGate(asset.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Toggle gate ({asset.gateState === 'closed' ? 'Open' : 'Close'})
              </button>
            )}
            {asset.status === 'healthy' && (
              <button
                onClick={() => onTriggerQuickFault(asset.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#ffd83d] hover:bg-[#f5cb22] px-3 py-2 text-xs font-semibold text-slate-900 transition cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Simulate fault ({userRole})
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
