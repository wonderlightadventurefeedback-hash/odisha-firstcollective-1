import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatINR } from '../utils/pricing';

export function RevenueChart({ totalEarnings }) {
  const [period, setPeriod] = useState('weekly');
  const weeklyPoints = [35, 62, 48, 78, 55, 88, 95];
  const monthlyPoints = [45, 58, 72, 68, 84, 92, 98];
  const pts = period === 'weekly' ? weeklyPoints : monthlyPoints;
  const labels =
    period === 'weekly'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const width = 420;
  const height = 130;
  const stepX = width / (pts.length - 1);
  const coords = pts.map((val, idx) => ({
    x: idx * stepX,
    y: height - (val / 100) * (height - 24) - 10,
  }));

  const pathD = coords.reduce((acc, p, idx) => {
    if (idx === 0) return `M ${p.x} ${p.y}`;
    const prev = coords[idx - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs card-hover">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Revenue Overview</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Peak: {formatINR(Math.max(totalEarnings, 8000))} (B2B + B2C)
          </p>
        </div>
        <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
          {['weekly', 'monthly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-md capitalize cursor-pointer transition-colors ${
                period === p ? 'bg-[#1B4332] text-white' : 'text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full h-40 overflow-visible">
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2D6A4F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2D6A4F" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#revGrad)" />
        <path d={pathD} fill="none" stroke="#1B4332" strokeWidth="2.5" strokeLinecap="round" />
        {coords.map((c, idx) => (
          <g key={idx}>
            <circle cx={c.x} cy={c.y} r="3.5" fill="#1B4332" stroke="#fff" strokeWidth="1.5" />
            <text
              x={c.x}
              y={height + 16}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-medium"
            >
              {labels[idx]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function RegionDonutChart({ title = 'Top Regions' }) {
  const [scope, setScope] = useState('all');
  const data =
    scope === 'all'
      ? [
          { name: 'Odisha', pct: 46, color: '#1B4332' },
          { name: 'Bihar', pct: 32, color: '#2D6A4F' },
          { name: 'West Bengal', pct: 22, color: '#D97706' },
        ]
      : [
          { name: 'Odisha', pct: 54, color: '#1B4332' },
          { name: 'Gujarat', pct: 28, color: '#2D6A4F' },
          { name: 'Bihar', pct: 18, color: '#D97706' },
        ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs card-hover">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
          {[
            { id: 'all', label: 'All Time' },
            { id: 'month', label: 'This Month' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setScope(t.id)}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                scope === t.id ? 'bg-[#1B4332] text-white' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-around gap-4 py-2">
        <div className="relative w-28 h-28 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="#E5E7EB" strokeWidth="4.5" />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={data[0].color}
              strokeWidth="4.5"
              strokeDasharray={`${data[0].pct} ${100 - data[0].pct}`}
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={data[1].color}
              strokeWidth="4.5"
              strokeDasharray={`${data[1].pct} ${100 - data[1].pct}`}
              strokeDashoffset={`-${data[0].pct}`}
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={data[2].color}
              strokeWidth="4.5"
              strokeDasharray={`${data[2].pct} ${100 - data[2].pct}`}
              strokeDashoffset={`-${data[0].pct + data[1].pct}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-slate-400 font-semibold">Top</span>
            <span className="text-sm font-extrabold text-slate-900">{data[0].pct}%</span>
          </div>
        </div>

        <div className="space-y-2 flex-1">
          {data.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}
              </span>
              <span className="font-bold text-slate-900">{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MiniCalendar() {
  const [selectedDay, setSelectedDay] = useState(12);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const activeDates = [7, 8, 10, 11];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs card-hover">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-900">December 2026</span>
        <div className="flex gap-1">
          <button className="p-1 rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button className="p-1 rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-1.5">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
        {/* Dec 1, 2026 is Tuesday -> 2 blank slots */}
        <span />
        <span />
        {days.map((day) => {
          const isSelected = day === selectedDay;
          const hasActivity = activeDates.includes(day);
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`h-7 w-7 mx-auto rounded-lg flex items-center justify-center font-semibold cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#1B4332] text-white font-bold shadow-2xs'
                  : hasActivity
                  ? 'bg-[#E8F3EC] text-[#1B4332]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
