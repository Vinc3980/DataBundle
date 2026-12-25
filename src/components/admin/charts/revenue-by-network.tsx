"use client";

interface NetworkData {
  name: string;
  color: string;
  revenue: number;
  orders: number;
}

export function RevenueByNetworkChart({ data }: { data: NetworkData[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="space-y-4">
      {data.map((network) => (
        <div key={network.name} className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: network.color }}
              />
              <span className="font-medium text-gray-700">{network.name}</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-gray-900">
                GH₵ {network.revenue.toFixed(2)}
              </span>
              <span className="text-gray-400 ml-2">
                ({network.orders} orders)
              </span>
            </div>
          </div>
          <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                backgroundColor: network.color,
                width: `${(network.revenue / maxRevenue) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}
      {data.length === 0 && (
        <p className="text-center text-gray-400 py-8">No revenue data yet</p>
      )}
    </div>
  );
}
