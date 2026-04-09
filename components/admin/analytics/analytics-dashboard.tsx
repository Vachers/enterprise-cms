"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Eye, Users, TrendingUp, Clock } from "lucide-react";
import { formatNumber } from "@/lib/utils";

// Mock data — replace with real Vercel Analytics API calls
const overviewData = [
  { date: "Apr 3", views: 2400, visitors: 1200 },
  { date: "Apr 4", views: 1398, visitors: 900 },
  { date: "Apr 5", views: 9800, visitors: 5400 },
  { date: "Apr 6", views: 3908, visitors: 2400 },
  { date: "Apr 7", views: 4800, visitors: 2800 },
  { date: "Apr 8", views: 3800, visitors: 2100 },
  { date: "Apr 9", views: 4300, visitors: 2600 },
];

const stats = [
  { label: "Total Views", value: 84234, icon: Eye, change: "+12.5%" },
  { label: "Unique Visitors", value: 42100, icon: Users, change: "+8.2%" },
  { label: "Avg. Session", value: "3m 24s", icon: Clock, change: "+4.1%" },
  { label: "Bounce Rate", value: "42.3%", icon: TrendingUp, change: "-2.8%" },
];

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      {/* Overview stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-start justify-between pt-6">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold">
                  {typeof stat.value === "number" ? formatNumber(stat.value) : stat.value}
                </p>
                <p className={`mt-1 text-xs ${stat.change.startsWith("+") ? "text-emerald-500" : "text-red-500"}`}>
                  {stat.change} vs last week
                </p>
              </div>
              <div className="rounded-lg bg-primary/10 p-2">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pages">Top Pages</TabsTrigger>
          <TabsTrigger value="sources">Traffic Sources</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Traffic Overview</CardTitle>
              <CardDescription>Daily views and unique visitors</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={overviewData}>
                  <defs>
                    <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#6366f1" fill="url(#viewsGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="visitors" stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth={2} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pages">
          <Card>
            <CardHeader>
              <CardTitle>Top Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { path: "/getting-started-with-nextjs-14", views: 4250 },
                  { path: "/future-of-ai-web-development", views: 3800 },
                  { path: "/typescript-best-practices", views: 2900 },
                  { path: "/building-postgresql-schema", views: 2400 },
                  { path: "/home", views: 12000 },
                ].map((page) => (
                  <div key={page.path} className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-mono">{page.path}</p>
                      <div className="mt-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-1.5 rounded-full bg-primary"
                          style={{ width: `${(page.views / 12000) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium">{formatNumber(page.views)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources">
          <Card>
            <CardHeader>
              <CardTitle>Traffic Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={[
                    { source: "Organic", visits: 42000 },
                    { source: "Social", visits: 18000 },
                    { source: "Direct", visits: 15000 },
                    { source: "Referral", visits: 9000 },
                    { source: "Email", visits: 6000 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="source" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
