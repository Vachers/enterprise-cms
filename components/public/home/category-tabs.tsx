"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/db/schema";

export function CategoryTabs({ categories }: { categories: Category[] }) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category");

  const tabs = [
    { slug: null, name: "All" },
    ...categories.slice(0, 6).map((c) => ({ slug: c.slug, name: c.name })),
  ];

  return (
    <div className="relative">
      <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-thin">
        {tabs.map((tab) => {
          const isActive = tab.slug === activeCategory || (!tab.slug && !activeCategory);
          const href = tab.slug ? `/home?category=${tab.slug}` : "/home";

          return (
            <Link
              key={tab.slug ?? "all"}
              href={href}
              className={cn(
                "relative shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="category-tab-indicator"
                  className="absolute inset-0 rounded-lg bg-primary/10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                />
              )}
              <span className="relative">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
