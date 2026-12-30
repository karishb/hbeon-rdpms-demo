import React from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  Radio,
  Server,
  Thermometer,
  BatteryCharging,
  Wifi,
} from 'lucide-react'
import { AlertsChartCard } from './AlertsChartCard'
import { GatewayUnit, LiveEventLog, StationConfig } from '../types'

interface AnalyticsViewProps {
  station: StationConfig
  eventLog: LiveEventLog[]
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  station,
  eventLog,
}) => {
  const totalFailures14d = station.dailyStats.reduce((s, d) => s + d.failure, 0)
  const totalPredictive14d = station.dailyStats.reduce((s, d) => s + d.predictive, 0)
  const healthyCount = station.assets.filter((a) => a.status === 'healthy').length
  const availability = ((healthyCount / station.assets.length) * 100).toFixed(1)

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Analytics & IoT gateway health
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          14-day reliability trends, edge gateway diagnostics, and real-time packet stream for {station.name} ({station.code}).
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Yard Availability', value: `${availability}%`, sub: `${healthyCount}/${station.assets.length} healthy` },
          { label: 'Failures (14 days)', value: String(totalFailures14d), sub: 'Target ≤ 2 / fortnight' },
          { label: 'Predictive Flags', value: String(totalPredictive14d), sub: 'Prevented escalations' },
          { label: 'Active IoT Units', value: String(station.iotUnits), sub: `${station.totalSensors} sensors streaming` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-300 bg-white p-4"
          >
            <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
              {kpi.value}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <AlertsChartCard data={station.dailyStats} height={280} />
        </div>

        {/* Live Telemetry Event Log */}
        <div className="rounded-xl border border-slate-300 bg-[#0d1f29] text-slate-100 p-4 flex flex-col max-h-[370px]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              Live packet & event stream
            </h3>
            <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
              STREAMING
            </span>
          </div>
          <div className="flex-1 overflow-y-auto yard-scroll space-y-2 pr-1 font-mono text-[11px]">
            {eventLog.map((ev) => (
              <div
                key={ev.id}
                className="rounded-md bg-white/5 border border-white/10 px-2.5 py-2"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="uppercase tracking-wider">{ev.type}</span>
                  <span>{ev.timestamp}</span>
                </div>
                <div
                  className={`mt-0.5 ${
                    ev.severity === 'failure'
                      ? 'text-red-300'
                      : ev.severity === 'predictive'
                        ? 'text-amber-300'
                        : 'text-slate-200'
                  }`}
                >
                  {ev.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edge Gateways Grid */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Server className="w-4 h-4 text-slate-700" />
          Station gateways & field concentrators
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {station.gateways.map((gw: GatewayUnit) => (
            <div
              key={gw.id}
              className="rounded-xl border border-slate-300 bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-sm font-bold text-slate-900">
                    {gw.id}
                  </div>
                  <div className="text-xs text-slate-600">{gw.name}</div>
                  <div className="text-[11px] text-slate-400">{gw.zone}</div>
                </div>
                {gw.status === 'healthy' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> Signal
                  </div>
                  <div className="font-mono font-semibold text-slate-800 mt-0.5">
                    {gw.rssiDbm} dBm
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                  <div className="text-slate-400 flex items-center gap-1">
                    <BatteryCharging className="w-3 h-3" /> Battery
                  </div>
                  <div className="font-mono font-semibold text-slate-800 mt-0.5">
                    {gw.batteryV} V DC
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Thermometer className="w-3 h-3" /> Temp
                  </div>
                  <div className="font-mono font-semibold text-slate-800 mt-0.5">
                    {gw.tempC} °C
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                  <div className="text-slate-400">Uptime</div>
                  <div className="font-mono font-semibold text-emerald-700 mt-0.5">
                    {gw.uptimePct}%
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>{gw.protocol}</span>
                <span className="font-mono">{gw.packetsPerMin} pkt/min</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
