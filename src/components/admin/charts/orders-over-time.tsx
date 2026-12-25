"use client";

interface DayData {
  date: string;
  orders: number;
  revenue: number;
}

export function OrdersOverTimeChart({ data }: { data: DayData[] }) {
  const maxOrders = Math.max(...data.map((d) => d.orders), 1);
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const chartHeight = 160;
  const chartWidth = 100;

  // Build SVG path for orders line
  const orderPoints = data.map((d, i) => ({
    x: (i / (data.length - 1 || 1)) * chartWidth,
    y: chartHeight - (d.orders / maxOrders) * (chartHeight - 20),
  }));

  const orderPath = orderPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  // Build SVG path for revenue line (secondary)
  const revenuePoints = data.map((d, i) => ({
    x: (i / (data.length - 1 || 1)) * chartWidth,
    y: chartHeight - (d.revenue / maxRevenue) * (chartHeight - 20),
  }));

  const revenuePath = revenuePoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  return (
    <div className="space-y-4">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="w-full h-40"
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            y1={chartHeight - ratio * (chartHeight - 20)}
            x2={chartWidth}
            y2={chartHeight - ratio * (chartHeight - 20)}
            stroke="#e5e7eb"
            strokeWidth="0.3"
          />
        ))}

        {/* Revenue area fill */}
        <path
          d={`${revenuePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
          fill="url(#revenueGradient)"
          opacity="0.3"
        />

        {/* Revenue line */}
        <path
          d={revenuePath}
          fill="none"
          stroke="#22c55e"
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Orders line */}
        <path
          d={orderPath}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Orders dots */}
        {orderPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="1.2"
            fill="#3b82f6"
          />
        ))}

        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* X-axis labels */}
      <div className="flex justify-between text-xs text-gray-400 px-1">
        {data.map((d, i) => (
          <span key={i}>{d.date}</span>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          <span>Orders</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
          <span>Revenue</span>
        </div>
      </div>
    </div>
  );
}
