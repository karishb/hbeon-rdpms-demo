import React, { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquare,
  XCircle,
  Eye,
  Wrench,
} from 'lucide-react'
import { AlertItem, UserRole } from '../types'
import { formatOpenDuration } from '../data/stations'

interface AlertsViewProps {
  alerts: AlertItem[]
  selectedAlertId: string | null
  userRole: UserRole
  elapsedMin: number
  onAcknowledge: (alertId: string) => void
  onResolve: (alertId: string, note: string) => void
  onInspectAsset: (assetId: string) => void
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  selectedAlertId,
  userRole,
  elapsedMin,
  onAcknowledge,
  onResolve,
  onInspectAsset,
}) => {
  const [filter, setFilter] = useState<'all' | 'open' | 'acknowledged' | 'resolved'>('all')
  const [notes, setNotes] = useState<Record<string, string>>({})

  const filtered = alerts.filter((a) =>
    filter === 'all' ? true : a.status === filter,
  )

  const openCount = alerts.filter((a) => a.status === 'open').length
  const ackCount = alerts.filter((a) => a.status === 'acknowledged').length
  const resolvedCount = alerts.filter((a) => a.status === 'resolved').length

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Alerts & feedback workflow
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Acknowledge active failures, record field inspection feedback, and restore assets live on the yard diagram.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 p-1 text-xs font-medium">
          {[
            { key: 'all', label: `All (${alerts.length})` },
            { key: 'open', label: `Open (${openCount})` },
            { key: 'acknowledged', label: `In progress (${ackCount})` },
            { key: 'resolved', label: `Resolved (${resolvedCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                filter === tab.key
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-300 bg-white p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
          <h3 className="text-base font-semibold text-slate-900">
            No alerts in this queue
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            All monitored S&T gears match their healthy baseline. Use “Start a fault” to simulate an incident.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => {
            const isHighlighted = selectedAlertId === alert.id
            const noteVal = notes[alert.id] ?? ''
            return (
              <div
                key={alert.id}
                className={`rounded-xl border bg-white p-4 transition shadow-xs ${
                  isHighlighted
                    ? 'border-sky-500 ring-2 ring-sky-200'
                    : alert.severity === 'failure' && alert.status !== 'resolved'
                      ? 'border-red-300/90'
                      : 'border-slate-300/90'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {alert.status === 'resolved' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : alert.severity === 'failure' ? (
                        <XCircle className="w-5 h-5 text-red-600" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {alert.displayId}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                          {alert.stationCode}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-800 underline underline-offset-2 decoration-slate-400">
                          {alert.causeCode}
                        </span>
                        <span
                          className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                            alert.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : alert.status === 'acknowledged'
                                ? 'bg-sky-100 text-sky-800'
                                : alert.severity === 'failure'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {alert.status}
                        </span>
                        {alert.isSimulated && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                            Simulated
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 mt-1.5">
                        {alert.causeSummary}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        <span className="font-semibold text-slate-700">
                          Recommended action:
                        </span>{' '}
                        {alert.recommendation}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono text-slate-700 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {alert.status === 'resolved'
                        ? `Resolved (${alert.resolvedAt ?? 'just now'})`
                        : formatOpenDuration(alert.openMinutesInitial + elapsedMin)}
                    </span>
                    <span>Assigned: {alert.assignedTo}</span>
                    <button
                      onClick={() => onInspectAsset(alert.assetId)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect readings
                    </button>
                  </div>
                </div>

                {/* Action / Feedback bar */}
                {alert.status !== 'resolved' ? (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                    <div className="relative flex-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setNotes((prev) => ({
                            ...prev,
                            [alert.id]: e.target.value,
                          }))
                        }
                        placeholder="Add field feedback note (e.g., Relay contact cleaned, ballast resistance restored to 3.9 Ω/km)..."
                        className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {alert.status === 'open' && (
                        <button
                          onClick={() => onAcknowledge(alert.id)}
                          className="rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-800 transition cursor-pointer whitespace-nowrap"
                        >
                          Acknowledge ({userRole})
                        </button>
                      )}
                      <button
                        onClick={() =>
                          onResolve(
                            alert.id,
                            noteVal.trim() ||
                              `Verified healthy & closed by ${userRole}`,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer whitespace-nowrap"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Mark resolved
                      </button>
                    </div>
                  </div>
                ) : (
                  alert.feedbackNote && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-emerald-800 bg-emerald-50/70 rounded-lg px-3 py-2">
                      <span className="font-semibold">Feedback closed:</span>{' '}
                      {alert.feedbackNote}
                    </div>
                  )
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
