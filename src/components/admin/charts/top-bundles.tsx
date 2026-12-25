"use client";

interface BundleData {
  dataSize: string;
  network: string;
  color: string;
  count: number;
  revenue: number;
}

export function TopBundlesChart({ data }: { data: BundleData[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-3">
      {data.map((bundle, index) => (
        <div
          key={`${bundle.network}-${bundle.dataSize}`}
          className="flex items-center gap-3"
        >
          <span className="text-xs font-bold text-gray-400 w-5 text-right">
            {index + 1}
          </span>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="font-bold" style={{ color: bundle.color }}>
                  {bundle.dataSize}
                </span>
                <span className="text-gray-400 text-xs">{bundle.network}</span>
              </div>
              <div className="text-right">
                <span className="font-medium text-gray-700">
                  {bundle.count} sold
                </span>
                <span className="text-gray-400 ml-2">
                  GH₵ {bundle.revenue.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  backgroundColor: bundle.color,
                  width: `${(bundle.count / maxCount) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      ))}
      {data.length === 0 && (
        <p className="text-center text-gray-400 py-8">No bundle data yet</p>
      )}
    </div>
  );
}
