import { useEffect } from 'react'
import { Link } from 'react-router'
import { toIsoDate } from '@/lib/date'
import { paths } from '@/routes/paths'

const card = 'rounded-xl border border-[#e2e8f0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]'

const metrics = [
  { label: 'Total Users', value: '14,820', trend: '+12.4%' },
  { label: 'Guides', value: '142', trend: '+4.2%' },
  { label: 'Countries', value: '1', stable: 'Stable (EG)' },
  { label: 'Cities', value: '12', trend: '+2 new' },
  { label: 'Destinations', value: '186', trend: '+8.1%' },
  { label: 'Trips Generated', value: '8,410', trend: '+19.3%' },
] as const

const queues = [
  { label: 'Pending Reviews', value: '28', hint: 'Requires audit', to: paths.adminReviews },
  { label: 'Place Requests', value: '14', hint: '5 priority', to: paths.adminPlaceRequests },
  { label: 'Guide Requests', value: '6', hint: 'License check', to: paths.adminTourGuides },
] as const

const cities = [
  {
    name: 'Luxor',
    places: '56 places',
    height: '82%',
    segments: [
      ['38%', '#c1502e', 'Temples: 22'],
      ['32%', '#0e696b', 'Tombs: 18'],
      ['18%', '#b05f00', 'Museums: 10'],
      ['12%', '#166d6f', 'Waterways: 6'],
    ],
  },
  {
    name: 'Cairo',
    places: '67 places',
    height: '100%',
    segments: [
      ['22%', '#c1502e', 'Temples: 15'],
      ['14%', '#0e696b', 'Tombs: 9'],
      ['48%', '#b05f00', 'Museums: 32'],
      ['16%', '#166d6f', 'Waterways: 11'],
    ],
  },
  {
    name: 'Aswan',
    places: '35 places',
    height: '55%',
    segments: [
      ['44%', '#c1502e', 'Temples: 16'],
      ['18%', '#0e696b', 'Tombs: 6'],
      ['12%', '#b05f00', 'Museums: 4'],
      ['26%', '#166d6f', 'Waterways: 9'],
    ],
  },
  {
    name: 'Alex',
    places: '28 places',
    height: '42%',
    segments: [
      ['10%', '#c1502e', 'Temples: 3'],
      ['20%', '#0e696b', 'Tombs: 6'],
      ['45%', '#b05f00', 'Museums: 13'],
      ['25%', '#166d6f', 'Waterways: 6'],
    ],
  },
] as const

const reviewSlices = [
  { label: 'Approved', color: '#15803D', share: '72%', count: '1,022' },
  { label: 'Pending', color: '#D97706', share: '18%', count: '256' },
  { label: 'Rejected', color: '#B91C1C', share: '7%', count: '99' },
  { label: 'Flagged', color: '#2B2118', share: '3%', count: '43' },
] as const

function Symbol({ name, className }: { name: string; className?: string }) {
  return <span className={`material-symbols-outlined ${className ?? ''}`}>{name}</span>
}

function Trend({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-0.5 text-[11px] font-semibold leading-[14px] tracking-[0.04em] text-secondary">
      <Symbol name="arrow_upward" className="text-[14px]" />
      <span>{children}</span>
    </div>
  )
}

function csvCell(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** Builds a CSV of the figures shown on this page and downloads it. */
function exportReport() {
  const rows: string[][] = [
    ['Section', 'Item', 'Value', 'Note'],
    ...metrics.map((metric) => ['Metrics', metric.label, metric.value, 'stable' in metric ? metric.stable : metric.trend]),
    ...queues.map((queue) => ['Queues', queue.label, queue.value, queue.hint]),
    ['Metrics', 'AI Usage', '42.8k', '+31.2%'],
    ...cities.flatMap((city) => [
      ['Destinations by City', city.name, city.places, ''],
      ...city.segments.map(([, , title]) => ['Destinations by City', `${city.name} · ${title.split(': ')[0]}`, title.split(': ')[1], '']),
    ]),
    ...reviewSlices.map((slice) => ['Review Status', slice.label, slice.count, slice.share]),
  ]
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
  // The BOM makes Excel read the file as UTF-8
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `admin-report-${toIsoDate()}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function DashboardPage() {
  useEffect(() => {
    document.title = 'Admin Overview — VOYARA'
  }, [])

  return (
    <div className="flex w-full flex-col">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase leading-[14px] tracking-wider text-on-surface-variant">
            <span className="inline-block size-2 rounded-full bg-secondary" />
            Operational Telemetry · Realtime Infrastructure
          </div>
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.02em] text-[#0f172a] sm:text-[1.75rem]">Admin Overview</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-surface-container-low px-4 py-1 shadow-sm">
            <Symbol name="calendar_today" className="text-[18px] text-secondary" />
            <span className="text-[13px] font-semibold leading-[18px] tracking-[0.01em] text-on-surface">Last 30 Days</span>
          </div>
          <button type="button" onClick={exportReport} className="flex items-center gap-1 rounded-lg bg-primary px-4 py-1 text-[13px] font-semibold leading-[18px] tracking-[0.01em] text-on-primary shadow-sm transition-opacity hover:opacity-95">
            <Symbol name="file_download" className="text-[18px]" />
            Export Report
          </button>
        </div>
      </div>

      <div className="mb-10 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {metrics.map((metric) => (
          <div key={metric.label} className={`${card} flex flex-col justify-between p-2`}>
            <div className="truncate text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">{metric.label}</div>
            <div className="my-1">
              <div className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-on-surface">{metric.value}</div>
            </div>
            {'stable' in metric ? (
              <div className="flex items-center gap-0.5 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">
                <span>{metric.stable}</span>
              </div>
            ) : (
              <Trend>{metric.trend}</Trend>
            )}
          </div>
        ))}

        {queues.map((queue) => (
          <Link key={queue.label} to={queue.to} className={`${card} group flex flex-col justify-between p-2 transition-colors hover:bg-surface-container`}>
            <div className="flex items-center justify-between">
              <span className="truncate text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">{queue.label}</span>
              <span className="size-2 rounded-full bg-tertiary" />
            </div>
            <div className="my-1 flex items-baseline gap-1">
              <div className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-on-surface">{queue.value}</div>
              <span className="rounded-full bg-tertiary-fixed px-1.5 py-0.5 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-tertiary-fixed">Queue</span>
            </div>
            <div className="flex items-center gap-0.5 text-[11px] font-semibold leading-[14px] tracking-[0.04em] text-tertiary">
              <span>{queue.hint}</span>
            </div>
          </Link>
        ))}

        <div className={`${card} flex flex-col justify-between p-2`}>
          <div className="truncate text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">AI Usage</div>
          <div className="my-1">
            <div className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-on-surface">42.8k</div>
          </div>
          <Trend>+31.2%</Trend>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <article className={`${card} flex flex-col justify-between p-6`}>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-lg font-bold leading-6 tracking-[-0.005em] text-on-surface">New Users &amp; Trips</h2>
              <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">Last 30 Days</span>
            </div>
            <p className="mb-4 text-sm leading-5 text-on-surface-variant">Daily registration and AI itinerary generation rates.</p>
            <div className="mb-4 flex items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="size-3 rounded-full bg-primary-container" />
                <span className="text-[11px] font-semibold leading-[14px] tracking-[0.04em] text-on-surface">Users (Terracotta)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="size-3 rounded-full bg-secondary" />
                <span className="text-[11px] font-semibold leading-[14px] tracking-[0.04em] text-on-surface">Trips (Deep Nile Teal)</span>
              </div>
            </div>
          </div>
          <div className="relative mt-2 h-64 w-full">
            <svg className="h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 380 200">
              <line stroke="#f2dfd1" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="380" y1="40" y2="40" />
              <line stroke="#f2dfd1" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="380" y1="90" y2="90" />
              <line stroke="#f2dfd1" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="380" y1="140" y2="140" />
              <line stroke="#f2dfd1" strokeWidth="1" x1="0" x2="380" y1="190" y2="190" />
              <path d="M0,165 Q45,155 90,140 T190,110 T290,70 T380,45" fill="none" stroke="#0e696b" strokeLinecap="round" strokeWidth="2.5" />
              <path d="M0,175 Q45,160 90,148 T190,125 T290,95 T380,80" fill="none" stroke="#c1502e" strokeLinecap="round" strokeWidth="2.5" />
              <line stroke="#dec0b8" strokeDasharray="2 2" strokeWidth="1.5" x1="280" x2="280" y1="20" y2="190" />
              <circle cx="280" cy="74" fill="#0e696b" r="4.5" stroke="#ffffff" strokeWidth="2" />
              <circle cx="280" cy="98" fill="#c1502e" r="4.5" stroke="#ffffff" strokeWidth="2" />
              <g transform="translate(205, 15)">
                <rect fill="#231a11" height="48" opacity="0.92" rx="6" width="130" />
                <text fill="#fff8f5" fontFamily="Plus Jakarta Sans" fontSize="10" fontWeight="700" x="8" y="18">Day 22 · Summary</text>
                <text fill="#88d3d5" fontFamily="Plus Jakarta Sans" fontSize="9" x="8" y="32">Trips: 342 generated</text>
                <text fill="#ffb5a0" fontFamily="Plus Jakarta Sans" fontSize="9" x="8" y="43">Users: 198 accounts</text>
              </g>
            </svg>
            <div className="mt-1 flex items-center justify-between text-[12px] font-medium leading-4 tracking-[0.02em] text-outline">
              <span>Day 01</span>
              <span>Day 08</span>
              <span>Day 15</span>
              <span>Day 22</span>
              <span>Day 30</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between pt-2 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">
            <span>30d Total: <strong>+3,412 Users</strong></span>
            <span>Trips Velocity: <strong>280/day avg</strong></span>
          </div>
        </article>

        <article className={`${card} flex flex-col justify-between p-6`}>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-lg font-bold leading-6 tracking-[-0.005em] text-on-surface">Destinations by City</h2>
              <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">186 POIs</span>
            </div>
            <p className="mb-4 text-sm leading-5 text-on-surface-variant">Category mix across key Egyptian governorates.</p>
            <div className="mb-4 grid grid-cols-2 gap-1 text-[11px] font-bold leading-[14px] tracking-[0.04em]">
              {[
                ['#c1502e', 'Temples'],
                ['#0e696b', 'Tombs'],
                ['#b05f00', 'Museums'],
                ['#166d6f', 'Waterways'],
              ].map(([color, label]) => (
                <div key={label} className="flex items-center gap-1">
                  <span className="size-2.5 rounded" style={{ backgroundColor: color }} />
                  <span className="text-on-surface">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex h-64 w-full items-end justify-between gap-4 px-1 pt-4">
            {cities.map((city) => (
              <div key={city.name} className="flex h-full flex-1 flex-col items-center justify-end">
                <div className="flex w-full max-w-[42px] flex-col overflow-hidden rounded-t shadow-sm" style={{ height: city.height }}>
                  {city.segments.map(([height, color, title]) => (
                    <div key={title} style={{ height, backgroundColor: color }} title={title} />
                  ))}
                </div>
                <span className="mt-2 text-sm font-semibold leading-5 text-on-surface">{city.name}</span>
                <span className="text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">{city.places}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between pt-2 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">
            <span>Density Leader: <strong>Cairo (36%)</strong></span>
            <span>Heritage Focus: <strong>Luxor (30%)</strong></span>
          </div>
        </article>

        <article className={`${card} flex flex-col justify-between p-6`}>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-lg font-bold leading-6 tracking-[-0.005em] text-on-surface">Review Status</h2>
              <span className="rounded-full bg-secondary-fixed/50 px-2 py-0.5 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-secondary">Live Stream</span>
            </div>
            <p className="mb-4 text-sm leading-5 text-on-surface-variant">Current moderation status across community feedback.</p>
          </div>
          <div className="relative my-1 flex items-center justify-center">
            <svg className="size-48 -rotate-90 transform" viewBox="0 0 120 120">
              <circle cx="60" cy="60" fill="transparent" r="46" stroke="#f2dfd1" strokeWidth="16" />
              <circle cx="60" cy="60" fill="transparent" r="46" stroke="#15803D" strokeDasharray="289.02" strokeDashoffset="80.92" strokeLinecap="round" strokeWidth="16" />
              <circle cx="60" cy="60" fill="transparent" r="46" stroke="#D97706" strokeDasharray="289.02" strokeDashoffset="236.99" strokeWidth="16" transform="rotate(259.2 60 60)" />
              <circle cx="60" cy="60" fill="transparent" r="46" stroke="#B91C1C" strokeDasharray="289.02" strokeDashoffset="268.78" strokeWidth="16" transform="rotate(324 60 60)" />
              <circle cx="60" cy="60" fill="transparent" r="46" stroke="#2B2118" strokeDasharray="289.02" strokeDashoffset="280.35" strokeWidth="16" transform="rotate(349.2 60 60)" />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[22px] font-extrabold leading-none tracking-[-0.01em] text-on-surface">1,420</span>
              <span className="mt-1 text-[11px] font-bold uppercase leading-[14px] tracking-wider text-on-surface-variant">Reviews</span>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px] font-semibold leading-[18px] tracking-[0.01em]">
            {reviewSlices.map((slice) => (
              <div key={slice.label} className="flex items-center justify-between rounded-lg bg-surface-container-low p-1">
                <div className="flex items-center gap-1">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                  <span className="text-on-surface">{slice.label}</span>
                </div>
                <span className="font-bold text-on-surface">
                  {slice.share} <span className="text-[11px] font-normal text-outline">({slice.count})</span>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between pt-2 text-[11px] font-bold leading-[14px] tracking-[0.04em] text-on-surface-variant">
            <span>Moderation SLA: <strong>&lt; 2.4 hrs</strong></span>
            <Link to={paths.adminReviews} className="flex items-center gap-0.5 font-semibold text-primary hover:underline">
              Open Review Queue
              <Symbol name="arrow_forward" className="text-[14px]" />
            </Link>
          </div>
        </article>
      </div>
    </div>
  )
}
