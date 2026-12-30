import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronDown,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react'
import {
  AlertItem,
  AssetCategory,
  LiveEventLog,
  NavTab,
  StationConfig,
  TrainState,
  UserRole,
} from './types'
import { createInitialStations, formatOpenDuration } from './data/stations'
import { YardDiagram, YARD_SEGMENTS } from './components/YardDiagram'
import { CategoryCards } from './components/CategoryCards'
import { AlertsChartCard } from './components/AlertsChartCard'
import { AssetDetailDrawer } from './components/AssetDetailDrawer'
import { StartFaultModal } from './components/StartFaultModal'
import { AlertsView } from './components/AlertsView'
import { AssetsView } from './components/AssetsView'
import { AnalyticsView } from './components/AnalyticsView'

function trackIdForPosition(direction: 'up' | 'down', progress: number): string {
  const x = direction === 'down' ? 20 + progress * 1122 : 1142 - progress * 1122
  const candidates = YARD_SEGMENTS.filter((s) =>
    direction === 'down' ? s.y1 === 228 : s.y1 === 132,
  )
  const hit = candidates.find((s) => x >= s.x1 && x <= s.x2)
  return hit?.id ?? (direction === 'down' ? 'T-12' : 'T-04')
}

function nowTimeStr(baseDate: Date): string {
  return baseDate.toLocaleTimeString('en-GB', { hour12: false })
}

export default function App() {
  const [stations, setStations] = useState<StationConfig[]>(() =>
    createInitialStations(),
  )
  const [stationCode, setStationCode] = useState<string>('DMNJ')
  const [userRole, setUserRole] = useState<UserRole>('Station user')
  const [activeTab, setActiveTab] = useState<NavTab>('yard')
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<
    AssetCategory | 'all'
  >('all')
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null)
  const [highlightedAlertId, setHighlightedAlertId] = useState<string | null>(
    null,
  )
  const [isFaultModalOpen, setIsFaultModalOpen] = useState(false)
  const [faultModalAssetId, setFaultModalAssetId] = useState<string | null>(null)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // Live simulation state
  const [isSimRunning, setIsSimRunning] = useState(true)
  const [simSpeed, setSimSpeed] = useState<1 | 2>(1)
  const [clockDate, setClockDate] = useState(
    () => new Date('2026-12-30T17:58:21'),
  )
  const [elapsedMin, setElapsedMin] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  const [trains, setTrains] = useState<TrainState[]>([
    {
      id: 'TR-12957',
      name: 'Swarna Jayanti Rajdhani',
      number: '12957',
      direction: 'down',
      route: ['T-09', 'T-10', 'T-11', 'T-12', 'T-13', 'T-14', 'T-15', 'T-16'],
      progress: 0.44, // Starts right over T-12 just like reference Image 2!
      speedKmph: 68,
      status: 'running',
      lineLabel: 'Down Main',
      currentTrackId: 'T-12',
    },
    {
      id: 'TR-20902',
      name: 'Ajmer Shatabdi Exp',
      number: '20902',
      direction: 'up',
      route: ['T-08', 'T-07', 'T-06', 'T-05', 'T-04', 'T-03', 'T-02', 'T-01'],
      progress: 0.14,
      speedKmph: 82,
      status: 'approaching',
      lineLabel: 'Up Main',
      currentTrackId: 'T-07',
    },
  ])

  const [eventLog, setEventLog] = useState<LiveEventLog[]>([
    {
      id: 'ev-1',
      timestamp: '17:58:19',
      type: 'fault',
      message: 'T-20: TC TR UP TPR DN — alert active on Platform 2 Loop',
      severity: 'failure',
    },
    {
      id: 'ev-2',
      timestamp: '17:58:14',
      type: 'packet',
      message: 'GW-DMNJ-01 ingested 45 IoT node telemetry frames (RSSI -61 dBm)',
      severity: 'healthy',
    },
    {
      id: 'ev-3',
      timestamp: '17:58:02',
      type: 'train',
      message: 'Train 12957 entered DC track circuit T-12 (Ballast Res. 1.6 Ω/km)',
      severity: 'predictive',
    },
  ])

  const pushToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 3400)
  }, [])

  const pushEvent = useCallback(
    (
      type: LiveEventLog['type'],
      message: string,
      severity: LiveEventLog['severity'] = 'healthy',
    ) => {
      const ts = new Date().toLocaleTimeString('en-GB', { hour12: false })
      setEventLog((prev) =>
        [
          {
            id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: ts,
            type,
            message,
            severity,
          },
          ...prev,
        ].slice(0, 28),
      )
    },
    [],
  )

  const currentStation = useMemo(
    () => stations.find((s) => s.code === stationCode) ?? stations[0],
    [stations, stationCode],
  )

  const activeAlerts = useMemo(
    () => currentStation.alerts.filter((a) => a.status !== 'resolved'),
    [currentStation.alerts],
  )

  const failureCount = useMemo(
    () => currentStation.assets.filter((a) => a.status === 'failure').length,
    [currentStation.assets],
  )
  const predictiveCount = useMemo(
    () => currentStation.assets.filter((a) => a.status === 'predictive').length,
    [currentStation.assets],
  )

  const selectedAsset = useMemo(
    () =>
      selectedAssetId
        ? currentStation.assets.find((a) => a.id === selectedAssetId) ?? null
        : null,
    [currentStation.assets, selectedAssetId],
  )

  const selectedAssetAlert = useMemo(
    () =>
      selectedAsset
        ? currentStation.alerts.find(
            (a) => a.assetId === selectedAsset.id && a.status !== 'resolved',
          )
        : undefined,
    [currentStation.alerts, selectedAsset],
  )

  // Live clock tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockDate((d) => new Date(d.getTime() + 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Increment open duration every 60s
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedMin((m) => m + 1)
    }, 60_000)
    return () => clearInterval(id)
  }, [])

  // Keep latest assets accessible inside the rAF loop without resetting animation
  const assetsRef = useRef(currentStation.assets)
  useEffect(() => {
    assetsRef.current = currentStation.assets
  }, [currentStation.assets])

  // Smooth autonomous train animation loop with real fail-safe interlocking stops
  const lastFrameRef = useRef<number>(0)
  const prevTracksRef = useRef<Record<string, string>>({
    'TR-12957': 'T-12',
    'TR-20902': 'T-07',
  })
  const prevHoldRef = useRef<Record<string, boolean>>({})

  useEffect(() => {
    if (!isSimRunning) {
      lastFrameRef.current = 0
      return
    }
    let rafId = 0
    const TRAIN_HALF_W = 47
    const STOP_BUFFER = 8
    const LINE_START_X = 20
    const LINE_SPAN = 1122 // 1142 - 20

    const step = (ts: number) => {
      if (!lastFrameRef.current) lastFrameRef.current = ts
      const dt = Math.min(0.08, (ts - lastFrameRef.current) / 1000)
      lastFrameRef.current = ts

      const statusMap = new Map<string, string>()
      for (const a of assetsRef.current) statusMap.set(a.id, a.status)

      setTrains((prev) =>
        prev.map((tr) => {
          const isDown = tr.direction === 'down'
          const curCenterX = isDown
            ? LINE_START_X + tr.progress * LINE_SPAN
            : LINE_START_X + LINE_SPAN - tr.progress * LINE_SPAN
          const curFrontX = isDown
            ? curCenterX + TRAIN_HALF_W
            : curCenterX - TRAIN_HALF_W

          // Find any failed track segment on this train's route
          const lineSegs = YARD_SEGMENTS.filter((s) =>
            isDown ? s.y1 === 228 : s.y1 === 132,
          ).sort((a, b) => (isDown ? a.x1 - b.x1 : b.x2 - a.x2))

          const currentSeg =
            lineSegs.find((s) => curCenterX >= s.x1 && curCenterX <= s.x2) ??
            lineSegs[0]

          // Emergency stop if train is currently occupying a failed segment
          const curFailed =
            currentSeg && statusMap.get(currentSeg.id) === 'failure'

          // Find closest failed segment strictly ahead of the train
          let blockingSeg: (typeof lineSegs)[number] | undefined
          if (curFailed) {
            blockingSeg = currentSeg
          } else {
            blockingSeg = lineSegs.find((s) => {
              if (statusMap.get(s.id) !== 'failure') return false
              return isDown ? s.x1 >= curFrontX - 6 : s.x2 <= curFrontX + 6
            })
          }

          // Check if on or approaching a predictive section (caution speed)
          const curPredictive =
            currentSeg && statusMap.get(currentSeg.id) === 'predictive'

          const baseRate = isDown ? 0.022 : 0.017
          let speedMod = 1.0
          let nextStatus: TrainState['status'] = 'running'
          let holdReason: string | undefined

          if (curPredictive) {
            speedMod = 0.55
            nextStatus = 'approaching'
            holdReason = `Caution: ${currentSeg.id} predictive`
          }

          let nextProgress = tr.progress + dt * baseRate * simSpeed * speedMod
          if (nextProgress > 1.04) nextProgress = -0.03

          if (blockingSeg) {
            if (curFailed) {
              // Hold immediately in place
              nextProgress = tr.progress
              nextStatus = 'holding'
              holdReason = `HOLD: ${blockingSeg.id} failed`
            } else {
              const stopCenterX = isDown
                ? blockingSeg.x1 - STOP_BUFFER - TRAIN_HALF_W
                : blockingSeg.x2 + STOP_BUFFER + TRAIN_HALF_W
              const stopProgress = isDown
                ? (stopCenterX - LINE_START_X) / LINE_SPAN
                : (LINE_START_X + LINE_SPAN - stopCenterX) / LINE_SPAN

              if (nextProgress >= stopProgress && tr.progress <= stopProgress + 0.01) {
                nextProgress = Math.max(0, stopProgress)
                nextStatus = 'holding'
                holdReason = `HOLD: ${blockingSeg.id} failed`
              } else if (tr.progress < stopProgress && stopProgress - tr.progress < 0.09) {
                // Smooth braking into hold zone
                speedMod = 0.35
                nextProgress = Math.min(
                  stopProgress,
                  tr.progress + dt * baseRate * simSpeed * speedMod,
                )
                nextStatus = 'approaching'
                holdReason = `Braking: ${blockingSeg.id} failed`
              }
            }
          }

          const wasHolding = prevHoldRef.current[tr.id] ?? false
          const isHolding = nextStatus === 'holding'
          if (isHolding && !wasHolding && holdReason) {
            prevHoldRef.current[tr.id] = true
            window.setTimeout(() => {
              pushEvent(
                'train',
                `Train ${tr.number} held by interlocking (${holdReason})`,
                'failure',
              )
              pushToast(`Train ${tr.number} stopped — ${holdReason}`)
            }, 0)
          } else if (!isHolding && wasHolding) {
            prevHoldRef.current[tr.id] = false
            window.setTimeout(() => {
              pushEvent(
                'train',
                `Train ${tr.number} cleared to resume on ${tr.lineLabel}`,
                'healthy',
              )
              pushToast(`Route clear — Train ${tr.number} resumed`)
            }, 0)
          }

          const currentTrackId = trackIdForPosition(tr.direction, nextProgress)
          if (prevTracksRef.current[tr.id] !== currentTrackId) {
            prevTracksRef.current[tr.id] = currentTrackId
          }

          return {
            ...tr,
            progress: nextProgress,
            status: nextStatus,
            holdReason,
            currentTrackId,
            speedKmph:
              nextStatus === 'holding'
                ? 0
                : curPredictive
                  ? 28
                  : isDown
                    ? 68
                    : 82,
          }
        }),
      )

      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [isSimRunning, simSpeed, pushEvent, pushToast])

  // Dynamic signal interlocking based on train occupancy + live telemetry packet ticks
  useEffect(() => {
    if (!isSimRunning) return
    const id = window.setInterval(() => {
      const timeLabel = nowTimeStr(new Date()).slice(0, 5)
      const downTrack = prevTracksRef.current['TR-12957']
      const upTrack = prevTracksRef.current['TR-20902']

      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          const assets = st.assets.map((asset) => {
            // Dynamic signal aspect interlocking
            let signalAspect = asset.signalAspect
            if (asset.category === 'signal') {
              if (asset.id === 'S-16') {
                signalAspect = ['T-09', 'T-10', 'T-11'].includes(downTrack)
                  ? 'green'
                  : 'green'
              } else if (asset.id === 'S-13') {
                signalAspect = ['T-10', 'T-11'].includes(downTrack)
                  ? 'yellow'
                  : 'red'
              } else if (asset.id === 'S-05') {
                signalAspect = ['T-12', 'T-13'].includes(downTrack)
                  ? 'green'
                  : 'red'
              } else if (asset.id === 'S-07') {
                signalAspect = ['T-08', 'T-07'].includes(upTrack)
                  ? 'green'
                  : 'red'
              } else if (asset.id === 'S-04') {
                signalAspect = ['T-05', 'T-06'].includes(upTrack)
                  ? 'yellow'
                  : 'red'
              }
            }

            // Append subtle live telemetry point
            const last = asset.history[asset.history.length - 1]
            const amp = Math.max(0.03, Math.abs(asset.metricNominal) * 0.015)
            const delta = (Math.random() - 0.5) * amp * 2
            const nextVal = Number(
              Math.max(0.1, (last?.value ?? asset.metricNominal) + delta).toFixed(2),
            )
            const history = [
              ...asset.history.slice(1),
              { time: timeLabel, value: nextVal },
            ]

            return {
              ...asset,
              signalAspect,
              lastPacketSec: 1 + Math.floor(Math.random() * 4),
              history,
            }
          })
          return { ...st, assets }
        }),
      )
    }, 2800)
    return () => clearInterval(id)
  }, [isSimRunning, stationCode])

  const handleTogglePoint = useCallback(
    (pointId: string) => {
      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          return {
            ...st,
            assets: st.assets.map((a) => {
              if (a.id !== pointId || a.category !== 'point') return a
              const nextPos = a.pointPosition === 'reverse' ? 'normal' : 'reverse'
              pushEvent(
                'point',
                `${pointId} thrown to ${nextPos.toUpperCase()} by ${userRole}`,
                a.status,
              )
              pushToast(`${pointId} set to ${nextPos.toUpperCase()}`)
              return {
                ...a,
                pointPosition: nextPos,
                readings: a.readings.map((r) =>
                  r.label === 'Detection Position'
                    ? {
                        ...r,
                        value:
                          nextPos === 'reverse' ? 'REVERSE (RWR)' : 'NORMAL (NWR)',
                      }
                    : r,
                ),
              }
            }),
          }
        }),
      )
    },
    [stationCode, userRole, pushEvent, pushToast],
  )

  const handleToggleGate = useCallback(
    (gateId: string) => {
      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          return {
            ...st,
            assets: st.assets.map((a) => {
              if (a.id !== gateId || a.category !== 'gate') return a
              const nextState = a.gateState === 'closed' ? 'open' : 'closed'
              pushToast(`${gateId} is now ${nextState.toUpperCase()}`)
              return {
                ...a,
                gateState: nextState,
                readings: a.readings.map((r) =>
                  r.label === 'Gate Status'
                    ? {
                        ...r,
                        value:
                          nextState === 'closed'
                            ? 'CLOSED & LOCKED'
                            : 'OPEN TO ROAD',
                      }
                    : r,
                ),
              }
            }),
          }
        }),
      )
    },
    [stationCode, pushToast],
  )

  const handleInjectFault = useCallback(
    (params: {
      assetId: string
      causeCode: string
      severity: 'failure' | 'predictive'
      summary: string
      recommendation: string
    }) => {
      const newAlert: AlertItem = {
        id: `ALT-${Date.now()}`,
        assetId: params.assetId,
        displayId: params.assetId,
        stationCode,
        severity: params.severity,
        causeCode: params.causeCode,
        causeSummary: params.summary,
        recommendation: params.recommendation,
        openedAtMs: Date.now(),
        openMinutesInitial: 1,
        status: 'open',
        assignedTo:
          params.severity === 'failure' ? 'JE (Sig) Emergency' : 'ESM Duty Team',
        isSimulated: true,
      }

      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          const assets = st.assets.map((a) =>
            a.id === params.assetId
              ? {
                  ...a,
                  status: params.severity,
                  causeCode: params.causeCode,
                  causeDescription: params.summary,
                }
              : a,
          )
          const dailyStats = st.dailyStats.map((d, i) =>
            i === st.dailyStats.length - 1
              ? {
                  ...d,
                  failure: d.failure + (params.severity === 'failure' ? 1 : 0),
                  predictive:
                    d.predictive + (params.severity === 'predictive' ? 1 : 0),
                }
              : d,
          )
          return {
            ...st,
            assets,
            alerts: [newAlert, ...st.alerts],
            dailyStats,
          }
        }),
      )

      pushEvent(
        'fault',
        `${params.assetId}: ${params.causeCode} (${params.severity.toUpperCase()}) simulated`,
        params.severity,
      )
      pushToast(`Injected ${params.severity} alert on ${params.assetId}`)
    },
    [stationCode, pushEvent, pushToast],
  )

  const handleAcknowledgeAlert = useCallback(
    (alertId: string) => {
      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          return {
            ...st,
            alerts: st.alerts.map((al) =>
              al.id === alertId
                ? { ...al, status: 'acknowledged', acknowledgedBy: userRole }
                : al,
            ),
          }
        }),
      )
      pushEvent('feedback', `Alert ${alertId} acknowledged by ${userRole}`, 'predictive')
      pushToast('Alert marked as acknowledged')
    },
    [stationCode, userRole, pushEvent, pushToast],
  )

  const handleResolveAlert = useCallback(
    (alertId: string, note: string) => {
      const target = currentStation.alerts.find((a) => a.id === alertId)
      if (!target) return

      setStations((prev) =>
        prev.map((st) => {
          if (st.code !== stationCode) return st
          const nextAlerts = st.alerts.map((al) =>
            al.id === alertId
              ? {
                  ...al,
                  status: 'resolved' as const,
                  feedbackNote: note,
                  resolvedAt: nowTimeStr(new Date()).slice(0, 5),
                }
              : al,
          )
          const stillHasActive = nextAlerts.some(
            (al) => al.assetId === target.assetId && al.status !== 'resolved',
          )
          const assets = st.assets.map((a) =>
            a.id === target.assetId && !stillHasActive
              ? {
                  ...a,
                  status: 'healthy' as const,
                  causeCode: undefined,
                  causeDescription: undefined,
                  readings: a.readings.map((r) => ({
                    ...r,
                    status: 'healthy' as const,
                  })),
                }
              : a,
          )
          return { ...st, alerts: nextAlerts, assets }
        }),
      )

      pushEvent(
        'feedback',
        `${target.displayId} restored healthy — ${note}`,
        'healthy',
      )
      pushToast(`${target.displayId} resolved and restored to Healthy`)
    },
    [currentStation.alerts, stationCode, pushEvent, pushToast],
  )

  const headlineText = useMemo(() => {
    if (failureCount === 0 && predictiveCount === 0) {
      return `All ${currentStation.assets.length} assets are healthy`
    }
    if (failureCount > 0 && predictiveCount > 0) {
      return `${failureCount} asset${failureCount > 1 ? 's have' : ' has'} failed and ${predictiveCount} more need attention`
    }
    if (failureCount > 0) {
      return `${failureCount} asset${failureCount > 1 ? 's have' : ' has'} failed in yard`
    }
    return `${predictiveCount} asset${predictiveCount > 1 ? 's' : ''} need predictive attention`
  }, [failureCount, predictiveCount, currentStation.assets.length])

  const navItems: Array<{
    key: NavTab
    label: string
    icon: React.ReactNode
    badge?: number
  }> = [
    { key: 'yard', label: 'Live yard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      key: 'alerts',
      label: 'Alerts & feedback',
      icon: <Bell className="w-4 h-4" />,
      badge: activeAlerts.length,
    },
    { key: 'assets', label: 'Assets & sensors', icon: <Boxes className="w-4 h-4" /> },
    { key: 'analytics', label: 'Analytics & IoT', icon: <BarChart3 className="w-4 h-4" /> },
  ]

  const formattedDateTime = `${clockDate.getDate()} Dec 2026, ${clockDate.toLocaleTimeString('en-GB', { hour12: false })}`

  return (
    <div className="min-h-screen flex bg-[#eaeced] text-slate-900">
      {/* Dark Navy Sidebar (matches reference left bar with red alert badge!) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-30 h-screen w-[228px] shrink-0 bg-[#101c22] text-slate-200 flex flex-col border-r border-slate-800/80 transition-transform duration-200 ${
          isMobileSidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ffd83d] flex items-center justify-center shadow-sm">
              <Activity className="w-4 h-4 text-[#101c22] stroke-[2.5]" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white leading-none">
                HbeonLabs
              </div>
              <div className="text-[10.5px] font-mono text-slate-400 mt-0.5">
                RDPMS · S&T IoT
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key)
                  setIsMobileSidebarOpen(false)
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#1a3340] text-white shadow-inner'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#dc4c41] text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom Gateway status */}
        <div className="p-3.5 border-t border-white/10 text-[11.5px] space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Edge Gateway
            </span>
            <span className="font-mono text-emerald-400">ONLINE</span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono truncate">
            {currentStation.code} · {currentStation.iotUnits} IoT nodes
          </div>
          <div className="text-[10.5px] text-slate-400 flex items-center gap-1.5 pt-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-500" />
            Role: <span className="text-slate-200">{userRole}</span>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (faithful to reference Image 2) */}
        <header className="sticky top-0 z-20 bg-[#f0f1f3]/95 backdrop-blur border-b border-slate-300/80 px-4 lg:px-6 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden rounded-lg border border-slate-300 bg-white p-2 text-slate-700 cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Classic Indian Railways Yellow Station Signboard */}
              <div className="station-board rounded-[5px] px-4 py-1 text-center leading-tight select-none">
                <div className="font-station-hindi text-[13.5px] font-bold text-[#1f1b0d]">
                  {currentStation.hindiName}
                </div>
                <div className="text-[13px] font-semibold text-[#1f1b0d] tracking-tight">
                  {currentStation.name}
                </div>
              </div>

              {/* Filter Dropdowns */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="relative flex flex-col rounded-md border border-slate-300/90 bg-white/80 px-2.5 py-0.5 text-[10px] text-slate-500">
                  <span>Zone</span>
                  <div className="flex items-center">
                    <select
                      value="NWR"
                      onChange={() => {}}
                      className="appearance-none bg-transparent pr-5 text-[13px] font-medium text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="NWR">NWR</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-4" />
                  </div>
                </label>

                <label className="relative flex flex-col rounded-md border border-slate-300/90 bg-white/80 px-2.5 py-0.5 text-[10px] text-slate-500">
                  <span>Division</span>
                  <div className="flex items-center">
                    <select
                      value="Ajmer (AII)"
                      onChange={() => {}}
                      className="appearance-none bg-transparent pr-5 text-[13px] font-medium text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="Ajmer (AII)">Ajmer (AII)</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-4" />
                  </div>
                </label>

                <label className="relative flex flex-col rounded-md border border-slate-300/90 bg-white/80 px-2.5 py-0.5 text-[10px] text-slate-500">
                  <span>Station</span>
                  <div className="flex items-center">
                    <select
                      value={stationCode}
                      onChange={(e) => {
                        setStationCode(e.target.value)
                        setSelectedAssetId(null)
                      }}
                      className="appearance-none bg-transparent pr-5 text-[13px] font-medium text-slate-800 focus:outline-none cursor-pointer"
                    >
                      {stations.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.code}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-4" />
                  </div>
                </label>

                <label className="relative flex flex-col rounded-md border border-slate-300/90 bg-white/80 px-2.5 py-0.5 text-[10px] text-slate-500">
                  <span>View as</span>
                  <div className="flex items-center">
                    <select
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value as UserRole)}
                      className="appearance-none bg-transparent pr-5 text-[13px] font-medium text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="Station user">Station user</option>
                      <option value="Maintenance JE">Maintenance JE</option>
                      <option value="Division Officer">Division Officer</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-4" />
                  </div>
                </label>

                <button
                  onClick={() => {
                    setFaultModalAssetId(null)
                    setIsFaultModalOpen(true)
                  }}
                  className="rounded-md bg-[#f5c842] hover:bg-[#eab92e] border border-[#d4a520] px-4 py-2.5 text-[13px] font-semibold text-slate-900 shadow-xs transition cursor-pointer"
                >
                  Start a fault
                </button>
              </div>
            </div>

            {/* Right status & live clock */}
            <div className="flex items-center gap-3 ml-auto">
              <div className="text-right leading-tight">
                <div className="text-[12.5px] font-mono font-medium text-slate-800">
                  {formattedDateTime}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center justify-end gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSimRunning ? 'bg-emerald-500 packet-live-dot' : 'bg-slate-400'
                    }`}
                  />
                  Simulated data, packets {isSimRunning ? 'live' : 'paused'}
                </div>
              </div>
              <button
                onClick={() => setActiveTab('alerts')}
                className="relative rounded-full p-2 text-slate-600 hover:bg-slate-200/80 transition cursor-pointer"
                title="View alerts"
              >
                <Bell className="w-4 h-4" />
                {activeAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {activeTab === 'yard' && (
            <>
              {/* Hero Status Headline */}
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#1a242b] leading-tight">
                  {headlineText}
                </h1>
                <p className="text-[14.5px] text-slate-600 mt-1">
                  {currentStation.name}: {currentStation.assets.length} assets,{' '}
                  {currentStation.totalSensors} sensors and{' '}
                  {currentStation.iotUnits} IoT units on{' '}
                  {currentStation.gatewayName}.
                </p>
              </div>

              {/* Live Animated Yard Diagram */}
              <YardDiagram
                assets={currentStation.assets}
                trains={trains}
                selectedAssetId={selectedAssetId}
                onSelectAsset={(id) => setSelectedAssetId(id)}
                onTogglePoint={handleTogglePoint}
                isSimRunning={isSimRunning}
                onToggleSim={() => setIsSimRunning((v) => !v)}
                simSpeed={simSpeed}
                onToggleSpeed={() => setSimSpeed((s) => (s === 1 ? 2 : 1))}
              />

              {/* 6 Asset Category Summary Cards */}
              <CategoryCards
                assets={currentStation.assets}
                onSelectCategory={(cat) => {
                  setAssetCategoryFilter(cat)
                  setActiveTab('assets')
                }}
              />

              {/* Bottom 2-column Panel: Waiting for feedback + Alerts in the last 14 days */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Waiting for feedback */}
                <div className="lg:col-span-6 rounded-xl border border-slate-300/80 bg-[#e8eaed]/75 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[19px] font-semibold tracking-tight text-slate-900">
                      Waiting for feedback
                    </h3>
                    <button
                      onClick={() => setActiveTab('alerts')}
                      className="rounded-md border border-slate-400/70 bg-white/70 hover:bg-white px-3 py-1 text-xs font-semibold text-slate-800 transition cursor-pointer"
                    >
                      All {activeAlerts.length}
                    </button>
                  </div>

                  {activeAlerts.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                      All alerts acknowledged and resolved!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-300/90 text-[12px] font-medium text-slate-600">
                            <th className="py-2 pr-3">Asset</th>
                            <th className="py-2 pr-3">Cause</th>
                            <th className="py-2 text-right">Open for</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300/70">
                          {activeAlerts.slice(0, 6).map((alert) => (
                            <tr
                              key={alert.id}
                              onClick={() => {
                                setSelectedAssetId(alert.assetId)
                                setHighlightedAlertId(alert.id)
                              }}
                              className="hover:bg-white/65 transition cursor-pointer"
                            >
                              <td className="py-3 pr-3 align-top">
                                <div className="flex items-center gap-1.5 font-mono text-[13px] font-semibold text-slate-900">
                                  {alert.severity === 'failure' ? (
                                    <XCircle className="w-3.5 h-3.5 text-[#dc4c41] shrink-0" />
                                  ) : (
                                    <AlertTriangle className="w-3.5 h-3.5 text-[#d99b0b] shrink-0" />
                                  )}
                                  {alert.displayId}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 pl-5 mt-0.5">
                                  {alert.stationCode}
                                </div>
                              </td>
                              <td className="py-3 pr-3 align-top">
                                <span className="font-mono text-[13px] font-medium text-[#2c4f6b] underline underline-offset-2 decoration-[#2c4f6b]/50 hover:text-slate-900">
                                  {alert.causeCode}
                                </span>
                                {alert.status === 'acknowledged' && (
                                  <span className="ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                                    Ack
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-right align-top font-mono text-[13px] text-slate-700 whitespace-nowrap">
                                {formatOpenDuration(
                                  alert.openMinutesInitial + elapsedMin,
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Alerts in the last 14 days */}
                <div className="lg:col-span-6">
                  <AlertsChartCard data={currentStation.dailyStats} height={240} />
                </div>
              </div>
            </>
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              alerts={currentStation.alerts}
              selectedAlertId={highlightedAlertId}
              userRole={userRole}
              elapsedMin={elapsedMin}
              onAcknowledge={handleAcknowledgeAlert}
              onResolve={handleResolveAlert}
              onInspectAsset={(assetId) => setSelectedAssetId(assetId)}
            />
          )}

          {activeTab === 'assets' && (
            <AssetsView
              assets={currentStation.assets}
              initialCategory={assetCategoryFilter}
              onSelectAsset={(assetId) => setSelectedAssetId(assetId)}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView station={currentStation} eventLog={eventLog} />
          )}
        </main>
      </div>

      {/* Asset Detail Slide-over Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        activeAlert={selectedAssetAlert}
        userRole={userRole}
        onClose={() => setSelectedAssetId(null)}
        onTogglePoint={handleTogglePoint}
        onToggleGate={handleToggleGate}
        onOpenAlertWorkflow={(alertId) => {
          setSelectedAssetId(null)
          setHighlightedAlertId(alertId)
          setActiveTab('alerts')
        }}
        onTriggerQuickFault={(assetId) => {
          setSelectedAssetId(null)
          setFaultModalAssetId(assetId)
          setIsFaultModalOpen(true)
        }}
      />

      {/* Start a Fault Simulator Modal */}
      <StartFaultModal
        isOpen={isFaultModalOpen}
        assets={currentStation.assets}
        initialAssetId={faultModalAssetId}
        onClose={() => setIsFaultModalOpen(false)}
        onInjectFault={handleInjectFault}
      />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 text-white px-4 py-2.5 text-xs font-medium shadow-xl border border-slate-700 animate-fade-in-up">
          {toast}
        </div>
      )}
    </div>
  )
}
