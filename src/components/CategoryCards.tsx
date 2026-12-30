import React from 'react'
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { AssetCategory, YardAsset } from '../types'

interface CategoryCardsProps {
  assets: YardAsset[]
  onSelectCategory: (cat: AssetCategory) => void
}

const CATEGORIES: Array<{ key: AssetCategory; label: string }> = [
  { key: 'point', label: 'Point machines' },
  { key: 'track', label: 'DC track circuits' },
  { key: 'signal', label: 'Main signals' },
  { key: 'axle', label: 'Axle counters' },
  { key: 'gate', label: 'LC gates' },
  { key: 'other', label: 'Other gears' },
]

export const CategoryCards: React.FC<CategoryCardsProps> = ({
  assets,
  onSelectCategory,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-0 rounded-xl border border-slate-300/80 bg-[#e8eaed] overflow-hidden divide-x divide-y xl:divide-y-0 divide-slate-300/80">
      {CATEGORIES.map((cat) => {
        const items = assets.filter((a) => a.category === cat.key)
        const total = items.length || 1
        const healthy = items.filter((a) => a.status === 'healthy').length
        const predictive = items.filter((a) => a.status === 'predictive').length
        const failure = items.filter((a) => a.status === 'failure').length

        const healthyPct = (healthy / total) * 100
        const predictivePct = (predictive / total) * 100
        const failurePct = (failure / total) * 100

        return (
          <button
            key={cat.key}
            onClick={() => onSelectCategory(cat.key)}
            className="text-left px-4 py-3.5 bg-[#e5e7ea]/85 hover:bg-white transition-colors cursor-pointer group"
          >
            <div className="text-[12.5px] font-medium text-slate-600 group-hover:text-slate-900">
              {cat.label}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-[24px] font-bold tracking-tight text-slate-900 leading-none">
                {healthy}
              </span>
              <span className="text-[13px] font-medium text-slate-500">
                / {items.length} healthy
              </span>
            </div>

            {/* Segmented health bar */}
            <div className="mt-2.5 h-2 w-full rounded-[2px] overflow-hidden bg-slate-300/70 flex">
              {healthyPct > 0 && (
                <div
                  className="h-full bg-[#2f9b3d] transition-all duration-500"
                  style={{ width: `${healthyPct}%` }}
                />
              )}
              {predictivePct > 0 && (
                <div
                  className="h-full bg-[#e3a319] transition-all duration-500"
                  style={{ width: `${predictivePct}%` }}
                />
              )}
              {failurePct > 0 && (
                <div
                  className="h-full bg-[#dc4c41] transition-all duration-500"
                  style={{ width: `${failurePct}%` }}
                />
              )}
            </div>

            {/* Status sub-lines */}
            <div className="mt-2.5 space-y-1 text-[12px] font-medium min-h-[34px]">
              {failure === 0 && predictive === 0 ? (
                <div className="flex items-center gap-1.5 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2f9b3d] shrink-0" />
                  No open alert
                </div>
              ) : (
                <>
                  {failure > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-800">
                      <XCircle className="w-3.5 h-3.5 text-[#dc4c41] shrink-0" />
                      {failure} failure
                    </div>
                  )}
                  {predictive > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-800">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#d99b0b] shrink-0" />
                      {predictive} predictive
                    </div>
                  )}
                </>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
