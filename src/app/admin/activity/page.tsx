"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Pencil,
  Trash2,
  Power,
  CheckCircle2,
  Wallet,
  User,
  Clock,
} from "lucide-react";

interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  adminName: string | null;
  createdAt: string;
}

const actionConfig: Record<string, { label: string; color: string; icon: typeof Plus }> = {
  CREATE: { label: "Created", color: "bg-green-100 text-green-700", icon: Plus },
  UPDATE: { label: "Updated", color: "bg-blue-100 text-blue-700", icon: Pencil },
  DELETE: { label: "Deleted", color: "bg-red-100 text-red-700", icon: Trash2 },
  DEACTIVATE: { label: "Deactivated", color: "bg-yellow-100 text-yellow-700", icon: Power },
  FULFILL: { label: "Fulfilled", color: "bg-purple-100 text-purple-700", icon: CheckCircle2 },
  TOP_UP: { label: "Top-up", color: "bg-emerald-100 text-emerald-700", icon: Wallet },
  LOGIN: { label: "Login", color: "bg-slate-100 text-slate-700", icon: User },
};

const entityColors: Record<string, string> = {
  Bundle: "border-l-blue-500",
  Order: "border-l-purple-500",
  Wallet: "border-l-emerald-500",
  Auth: "border-l-slate-500",
};

export default function AdminActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/activity")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data.logs || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Activity Log</h1>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activity Log</h1>
        <span className="text-sm text-muted-foreground">
          {logs.length} recent actions
        </span>
      </div>

      {logs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No activity recorded yet
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const action = actionConfig[log.action] || {
              label: log.action,
              color: "bg-gray-100 text-gray-700",
              icon: Clock,
            };
            const ActionIcon = action.icon;
            const borderColor = entityColors[log.entity] || "border-l-gray-300";

            return (
              <Card
                key={log.id}
                className={`border-l-4 ${borderColor}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${action.color}`}>
                        <ActionIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {action.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {log.entity}
                          </span>
                          {log.adminName && (
                            <span className="text-xs text-muted-foreground">
                              by <span className="font-medium">{log.adminName}</span>
                            </span>
                          )}
                        </div>
                        {log.details && (
                          <p className="mt-1 text-sm text-gray-700 truncate">
                            {log.details}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-GH", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
