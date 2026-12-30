import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { DailyAlertStat } from '../types'

interface AlertsChartCardProps {
  data: DailyAlertStat[]
  height?: number
  title?: string
}

export const AlertsChartCard: React.FC<AlertsChartCardProps> = ({
  data,
  height = 240,
  title = 'Alerts in the last 14 days',
}) => {
  return (
    <div className="rounded-xl border border-slate-300/80 bg-[#e8eaed]/75 p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-[19px] font-semibold tracking-tight text-slate-900">
          {title}
        </h3>
        <div className="flex items-center gap-4 text-xs text-slate-600 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#c93d35]" />
            Failure
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#dca227]" />
            Predictive
          </span>
        </div>
      </div>

      <div className="flex-1 w-full" style={{ minHeight: height }}>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -24, bottom: 2 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              stroke="#c9ced6"
              strokeDasharray="0"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#4b5563' }}
              tickLine={false}
              axisLine={{ stroke: '#aeb6c2' }}
              interval={1}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, (max: number) => Math.max(4, max + 1)]}
              tick={{ fontSize: 11, fill: '#4b5563' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(15, 23, 42, 0.05)' }}
              contentStyle={{
                fontSize: 12,
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
              }}
            />
            <Bar
              dataKey="failure"
              name="Failure"
              stackId="a"
              fill="#c93d35"
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="predictive"
              name="Predictive"
              stackId="a"
              fill="#dca227"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
