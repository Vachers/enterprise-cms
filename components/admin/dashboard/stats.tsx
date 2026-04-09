"use client";

import { FileText, Users, Eye, MessageSquare, TrendingUp, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatsData {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalUsers: number;
  pendingComments: number;
  totalViews: number;
}

export function DashboardStats({ stats }: { stats: StatsData }) {
  const cards = [
    {
      title: "Total Posts",
      value: formatNumber(stats.totalPosts),
      description: `${stats.publishedPosts} published · ${stats.draftPosts} drafts`,
      icon: FileText,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Views",
      value: formatNumber(stats.totalViews),
      description: "All time page views",
      icon: Eye,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Total Users",
      value: formatNumber(stats.totalUsers),
      description: "Registered accounts",
      icon: Users,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: "Pending Comments",
      value: formatNumber(stats.pendingComments),
      description: "Awaiting moderation",
      icon: MessageSquare,
      color: stats.pendingComments > 0 ? "text-orange-500" : "text-muted-foreground",
      bg: stats.pendingComments > 0 ? "bg-orange-500/10" : "bg-muted",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.3 }}
        >
          <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`rounded-lg p-2 ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{card.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
