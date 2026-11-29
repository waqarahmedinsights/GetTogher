import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, List } from 'lucide-react';
import { BudgetItemRecord } from '../types/appWorkspace';

interface VendorBudgetChartCardProps {
  budgets: BudgetItemRecord[];
  isMobilePreview?: boolean;
}

interface CategoryDatum {
  category: string;
  shortCategory: string;
  allocatedPkr: number;
  actualPkr: number;
  remainingPkr: number;
  pct: number;
  lineCount: number;
}

interface TooltipPayloadEntry {
  payload?: CategoryDatum;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}

function formatShortPkr(value: number): string {
  if (value >= 1_000_000) return `Rs ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `Rs ${Math.round(value / 1_000)}k`;
  return `Rs ${value}`;
}

function abbreviateCategory(category: string): string {
  const first = category.split('&')[0]?.trim() || category;
  return first.length > 14 ? `${first.slice(0, 12)}…` : first;
}

function CustomBudgetTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-[#e8dfe0] rounded-xl p-3 shadow-lg text-xs space-y-1.5 min-w-[200px]">
      <div className="font-serif font-bold text-[#1e1719] text-sm">{d.category}</div>
      <div className="flex items-center justify-between gap-4 tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-[#5c5054]">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#c19a4b]" />
          Budget Allocated
        </span>
        <span className="font-mono font-bold text-[#1e1719]">
          PKR {d.allocatedPkr.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-[#5c5054]">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#6d1220]" />
          Actual Spending
        </span>
        <span className="font-mono font-bold text-[#6d1220]">
          PKR {d.actualPkr.toLocaleString()}
        </span>
      </div>
      <div className="pt-1.5 border-t border-[#e8dfe0] flex items-center justify-between gap-4 tabular-nums text-[11px]">
        <span className="text-[#5c5054]">Remaining ({100 - Math.min(100, d.pct)}%)</span>
        <span className="font-mono font-semibold text-[#0e7a5f]">
          PKR {d.remainingPkr.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

export function VendorBudgetChartCard({
  budgets,
  isMobilePreview = false,
}: VendorBudgetChartCardProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'breakdown'>('chart');

  const { data, totalAllocated, totalActual, overallPct } = useMemo(() => {
    const map = new Map<string, { allocatedPkr: number; actualPkr: number; lineCount: number }>();

    for (const item of budgets) {
      const key = (item.category || 'Other Services').trim();
      const prev = map.get(key) ?? { allocatedPkr: 0, actualPkr: 0, lineCount: 0 };
      map.set(key, {
        allocatedPkr: prev.allocatedPkr + Math.max(0, Number(item.estimatedPkr) || 0),
        actualPkr: prev.actualPkr + Math.max(0, Number(item.paidPkr) || 0),
        lineCount: prev.lineCount + 1,
      });
    }

    const rows: CategoryDatum[] = Array.from(map.entries())
      .map(([category, agg]) => {
        const remainingPkr = Math.max(0, agg.allocatedPkr - agg.actualPkr);
        const pct =
          agg.allocatedPkr > 0 ? Math.round((agg.actualPkr / agg.allocatedPkr) * 100) : 0;
        return {
          category,
          shortCategory: abbreviateCategory(category),
          allocatedPkr: agg.allocatedPkr,
          actualPkr: agg.actualPkr,
          remainingPkr,
          pct,
          lineCount: agg.lineCount,
        };
      })
      .sort((a, b) => b.allocatedPkr - a.allocatedPkr);

    const allocSum = rows.reduce((s, r) => s + r.allocatedPkr, 0);
    const actualSum = rows.reduce((s, r) => s + r.actualPkr, 0);
    const pctSum = allocSum > 0 ? Math.round((actualSum / allocSum) * 100) : 0;

    return {
      data: rows,
      totalAllocated: allocSum,
      totalActual: actualSum,
      overallPct: pctSum,
    };
  }, [budgets]);

  return (
    <section
      aria-label="Category budget allocation versus actual spending"
      className="bg-white border border-[#e8dfe0] rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#1e1719]">
            Category Budget Allocation vs. Actual Spending
          </h2>
          <p className="text-xs text-[#5c5054] mt-0.5">
            Live client spend compared against allocated service estimates across event categories
          </p>
        </div>

        <div
          role="group"
          aria-label="Visualization display mode"
          className="inline-flex items-center gap-1 p-1 bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
        >
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'chart'
                ? 'bg-[#2d1a04] text-[#dcba6d]'
                : 'text-[#5c5054] hover:text-[#1e1719]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chart</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('breakdown')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'breakdown'
                ? 'bg-[#2d1a04] text-[#dcba6d]'
                : 'text-[#5c5054] hover:text-[#1e1719]'
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Breakdown</span>
          </button>
        </div>
      </div>

      {/* Summary Figures + Legend */}
      <div className="grid grid-cols-3 gap-3 pb-4 border-b border-[#e8dfe0]">
        <div>
          <div className="text-[11px] font-medium text-[#5c5054] inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#c19a4b]" aria-hidden="true" />
            <span>Total Allocated</span>
          </div>
          <div className="font-serif text-base sm:text-xl font-bold text-[#1e1719] mt-0.5 tabular-nums">
            PKR {totalAllocated.toLocaleString()}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-medium text-[#5c5054] inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#6d1220]" aria-hidden="true" />
            <span>Actual Spent</span>
          </div>
          <div className="font-serif text-base sm:text-xl font-bold text-[#6d1220] mt-0.5 tabular-nums">
            PKR {totalActual.toLocaleString()}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-medium text-[#5c5054]">Overall Utilization</div>
          <div className="font-serif text-base sm:text-xl font-bold text-[#0e7a5f] mt-0.5 tabular-nums">
            {overallPct}% Paid
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="py-12 text-center bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl text-xs text-[#5c5054]">
          No service category budget entries recorded yet. Spend data appears here automatically once
          clients log estimates and vendor deposits.
        </div>
      ) : viewMode === 'chart' ? (
        <div className={isMobilePreview ? 'h-64 w-full' : 'h-72 sm:h-80 w-full'}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 8,
                right: isMobilePreview ? 6 : 16,
                left: isMobilePreview ? -12 : 4,
                bottom: isMobilePreview ? 22 : 12,
              }}
              barGap={6}
              barCategoryGap="24%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8dfe0" vertical={false} />
              <XAxis
                dataKey="shortCategory"
                tick={{ fill: '#5c5054', fontSize: isMobilePreview ? 10 : 11 }}
                axisLine={{ stroke: '#e8dfe0' }}
                tickLine={false}
                interval={0}
                angle={isMobilePreview ? -18 : 0}
                textAnchor={isMobilePreview ? 'end' : 'middle'}
              />
              <YAxis
                tickFormatter={formatShortPkr}
                tick={{ fill: '#5c5054', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={isMobilePreview ? 52 : 64}
              />
              <Tooltip
                cursor={{ fill: 'rgba(193, 154, 75, 0.08)' }}
                content={<CustomBudgetTooltip />}
              />
              <Bar
                dataKey="allocatedPkr"
                name="Budget Allocation"
                fill="#c19a4b"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="actualPkr"
                name="Actual Spending"
                fill="#6d1220"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="divide-y divide-[#e8dfe0]">
          {data.map((row) => (
            <div
              key={row.category}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm text-[#1e1719]">{row.category}</div>
                <div className="text-[#5c5054] mt-0.5 tabular-nums">
                  {row.lineCount} {row.lineCount === 1 ? 'item' : 'items'} &middot; {row.pct}%
                  collected
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                <div>
                  <span className="text-[#5c5054]">Allocated: </span>
                  <strong className="font-mono text-[#1e1719]">
                    PKR {row.allocatedPkr.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-[#5c5054]">Spent: </span>
                  <strong className="font-mono text-[#6d1220]">
                    PKR {row.actualPkr.toLocaleString()}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
