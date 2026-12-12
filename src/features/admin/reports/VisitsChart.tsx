import { Bar, BarChart, Tooltip, XAxis } from 'recharts'
import type { Stats } from '@/types/models'
import { PRIORITIES } from './reportText'

/** Width of one week's slot, so four weeks sit at the left as drawn and twelve still fit. */
const slot = (weeks: number) => (weeks <= 4 ? 92 : weeks <= 8 ? 74 : 50)

/** "Visits per week by priority": stacked bars, Critical on top (Figma 4052:28776). */
export function VisitsChart({ stats }: { stats: Stats }) {
  const data = stats.visitsPerWeek.map((w, i) => ({ ...w, name: `Week ${i + 1}` }))
  const width = slot(data.length)
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-gray-100 bg-gray-25 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-18-semibold text-gray-800">Visits per week by priority</h2>
        <ul className="flex gap-3 text-12-regular text-gray-500">
          {PRIORITIES.map((p) => (
            <li key={p.key} className="flex items-center gap-1">
              <span className="size-2.5 rounded-sm" style={{ background: p.fill }} aria-hidden />
              {p.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="overflow-x-auto border-b border-gray-50 text-12-regular" aria-hidden>
        <BarChart
          width={data.length * width}
          height={220}
          data={data}
          margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
          barSize={Math.round(width * 0.6)}
        >
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--color-gray-500)' }}
          />
          <Tooltip cursor={{ fill: 'var(--color-primary-25)' }} />
          {[...PRIORITIES].reverse().map((p) => (
            <Bar
              key={p.key}
              dataKey={p.key}
              name={p.label}
              stackId="visits"
              fill={p.fill}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </div>
      <table className="sr-only">
        <caption>Visits per week by priority</caption>
        <thead>
          <tr>
            <th>Week</th>
            {PRIORITIES.map((p) => (
              <th key={p.key}>{p.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((w) => (
            <tr key={w.weekStart}>
              <th>{w.name}</th>
              {PRIORITIES.map((p) => (
                <td key={p.key}>{w[p.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
