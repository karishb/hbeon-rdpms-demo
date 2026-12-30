import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  XCircle,
} from 'lucide-react'
import { AssetCategory, AssetStatus, YardAsset } from '../types'

interface AssetsViewProps {
  assets: YardAsset[]
  initialCategory?: AssetCategory | 'all'
  onSelectAsset: (assetId: string) => void
}

const CAT_LABELS: Array<{ key: AssetCategory | 'all'; label: string }> = [
  { key: 'all', label: 'All (63)' },
  { key: 'point', label: 'Point machines' },
  { key: 'track', label: 'DC track circuits' },
  { key: 'signal', label: 'Main signals' },
  { key: 'axle', label: 'Axle counters' },
  { key: 'gate', label: 'LC gates' },
  { key: 'other', label: 'Other gears' },
]

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  initialCategory = 'all',
  onSelectAsset,
}) => {
  const [category, setCategory] = useState<AssetCategory | 'all'>(initialCategory)
  const [statusFilter, setStatusFilter] = useState<AssetStatus | 'all'>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return assets.filter((a) => {
      if (category !== 'all' && a.category !== category) return false
      if (statusFilter !== 'all' && a.status !== statusFilter) return false
      if (
        q &&
        !a.displayId.toLowerCase().includes(q) &&
        !a.name.toLowerCase().includes(q) &&
        !a.location.toLowerCase().includes(q) &&
        !a.iotUnitId.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [assets, category, statusFilter, query])

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Assets & sensors directory
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Complete inventory of yard S&T gears with live IoT telemetry packets and click-to-inspect waveforms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, location, IoT node..."
              className="rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 w-60"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AssetStatus | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="failure">Failure only</option>
            <option value="predictive">Predictive only</option>
            <option value="healthy">Healthy only</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CAT_LABELS.map((c) => {
          const count =
            c.key === 'all'
              ? assets.length
              : assets.filter((a) => a.category === c.key).length
          return (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium border transition cursor-pointer ${
                category === c.key
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.label.replace(' (63)', '')} ({count})
            </button>
          )
        })}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-300 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Primary Reading</th>
                <th className="py-3 px-4">IoT Unit</th>
                <th className="py-3 px-4 text-right">Sensors</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((asset) => {
                const latest = asset.history[asset.history.length - 1]
                return (
                  <tr
                    key={asset.id}
                    onClick={() => onSelectAsset(asset.id)}
                    className="hover:bg-slate-50/90 transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-slate-900">
                        {asset.displayId}
                      </div>
                      <div className="text-xs text-slate-500">{asset.subType}</div>
                    </td>
                    <td className="py-3 px-4">
                      {asset.status === 'failure' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-medium text-red-700">
                          <XCircle className="w-3.5 h-3.5" />
                          Failure
                        </span>
                      ) : asset.status === 'predictive' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Predictive
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Healthy
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {asset.location}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-semibold text-slate-900">
                        {latest?.value ?? '—'} {asset.metricUnit}
                      </span>
                      <div className="text-[11px] text-slate-400">
                        {asset.metricName}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">
                      {asset.iotUnitId}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-slate-600 font-mono">
                      {asset.sensorCount} ch
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
