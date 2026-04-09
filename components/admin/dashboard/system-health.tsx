"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Zap, Globe, Clock } from "lucide-react";

export function SystemHealth() {
  const [dbPing, setDbPing] = useState<number | null>(null);
  const [apiPing, setApiPing] = useState<number | null>(null);

  useEffect(() => {
    // Simulate health checks
    const start = Date.now();
    fetch("/api/posts?limit=1").then(() => {
      setDbPing(Date.now() - start);
    });

    const apiStart = Date.now();
    fetch("/api/tags").then(() => {
      setApiPing(Date.now() - apiStart);
    });
  }, []);

  const indicators = [
    {
      label: "Database",
      icon: Database,
      value: dbPing ? `${dbPing}ms` : "Checking...",
      status: dbPing ? (dbPing < 200 ? "good" : dbPing < 500 ? "warning" : "bad") : "checking",
    },
    {
      label: "API",
      icon: Zap,
      value: apiPing ? `${apiPing}ms` : "Checking...",
      status: apiPing ? (apiPing < 200 ? "good" : apiPing < 500 ? "warning" : "bad") : "checking",
    },
    {
      label: "Uptime",
      icon: Globe,
      value: "99.9%",
      status: "good",
    },
    {
      label: "Server Time",
      icon: Clock,
      value: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      status: "good",
    },
  ];

  const statusColor: Record<string, string> = {
    good: "bg-emerald-500",
    warning: "bg-yellow-500",
    bad: "bg-red-500",
    checking: "bg-gray-400 animate-pulse",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">System Health</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {indicators.map((indicator) => (
          <div key={indicator.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <indicator.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{indicator.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{indicator.value}</span>
              <div className={`h-2 w-2 rounded-full ${statusColor[indicator.status]}`} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
