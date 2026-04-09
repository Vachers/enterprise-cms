"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Sparkles, Upload, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const actions = [
  { href: "/admin/posts/new", icon: Plus, label: "New Post", variant: "default" as const },
  { href: "/admin/ai-studio", icon: Sparkles, label: "Generate with AI", variant: "outline" as const },
  { href: "/admin/media", icon: Upload, label: "Upload Media", variant: "outline" as const },
  { href: "/admin/analytics", icon: BarChart3, label: "View Analytics", variant: "outline" as const },
];

export function QuickActions() {
  return (
    <div className="flex flex-wrap gap-3">
      {actions.map((action, i) => (
        <motion.div
          key={action.href}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Button asChild variant={action.variant} size="sm">
            <Link href={action.href}>
              <action.icon className="mr-2 h-4 w-4" />
              {action.label}
            </Link>
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
