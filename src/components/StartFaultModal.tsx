import React, { useMemo, useState } from 'react'
import { AlertTriangle, X, Zap } from 'lucide-react'
import { FAULT_PRESETS } from '../data/stations'
import { YardAsset } from '../types'

interface StartFaultModalProps {
  isOpen: boolean
  assets: YardAsset[]
  initialAssetId?: string | null
  onClose: () => void
  onInjectFault: (params: {
    assetId: string
    causeCode: string
    severity: 'failure' | 'predictive'
    summary: string
    recommendation: string
  }) => void
}

export const StartFaultModal: React.FC<StartFaultModalProps> = ({
  isOpen,
  assets,
  initialAssetId,
  onClose,
  onInjectFault,
}) => {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0)
  const preset = FAULT_PRESETS[selectedPresetIdx]

  const eligibleAssets = useMemo(() => {
    const healthyOfCategory = assets.filter(
      (a) => a.category === preset.category && a.status === 'healthy',
    )
    if (healthyOfCategory.length > 0) return healthyOfCategory
    return assets.filter((a) => a.category === preset.category)
  }, [assets, preset.category])

  const [assetId, setAssetId] = useState<string>(initialAssetId || '')

  const effectiveAssetId =
    eligibleAssets.some((a) => a.id === assetId)
      ? assetId
      : eligibleAssets[0]?.id ?? ''

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!effectiveAssetId) return
    onInjectFault({
      assetId: effectiveAssetId,
      causeCode: preset.code,
      severity: preset.severity,
      summary: preset.summary,
      recommendation: preset.recommendation,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4">
      <div className="animate-fade-in-up w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-[#fff9db] border-b border-amber-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ffd83d] flex items-center justify-center border border-amber-400">
              <Zap className="w-4 h-4 text-slate-900" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Simulate a yard fault
              </h3>
              <p className="text-xs text-slate-600">
                Injects a live IoT anomaly packet into the yard, alerts, and 14-day chart.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-200/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Fault signature
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FAULT_PRESETS.map((p, idx) => (
                <button
                  type="button"
                  key={p.code}
                  onClick={() => setSelectedPresetIdx(idx)}
                  className={`text-left rounded-lg border p-2.5 transition cursor-pointer ${
                    selectedPresetIdx === idx
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-semibold">
                      {p.code}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase ${
                        p.severity === 'failure'
                          ? selectedPresetIdx === idx
                            ? 'bg-red-500 text-white'
                            : 'bg-red-100 text-red-700'
                          : selectedPresetIdx === idx
                            ? 'bg-amber-400 text-slate-900'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.severity}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 line-clamp-2 ${
                      selectedPresetIdx === idx ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {p.summary}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="fault-asset"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Target asset ({preset.category})
            </label>
            <select
              id="fault-asset"
              value={effectiveAssetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {eligibleAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.displayId} — {a.location} ({a.status})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs text-slate-600 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Simulated fault triggers immediate visual interlocking updates, increments open alert count, and updates the live telemetry sparkline.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#ffd83d] hover:bg-[#f2c920] border border-amber-400 px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm cursor-pointer"
            >
              Inject fault packet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
