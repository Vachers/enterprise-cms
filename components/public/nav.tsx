"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import {
  Menu, X, Search, ChevronDown, Bot, Bell,
  BookOpen, Settings, LogOut, TrendingUp,
  Newspaper, BookOpenCheck, Wrench, Scale, Mail,
  Cpu, BrainCircuit, Zap, Shield, BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn, getInitials } from "@/lib/utils";
import type { SessionUser } from "@/types";

const megaMenuItems = [
  {
    label: "News",
    href: "/category/news",
    icon: Newspaper,
    color: "text-red-500",
    bg: "bg-red-500/10",
    description: "Latest AI news & breakthroughs",
    featured: [
      { title: "GPT-5 Release Timeline", href: "#", icon: BrainCircuit },
      { title: "AI in Healthcare 2025", href: "#", icon: Cpu },
      { title: "OpenAI vs Anthropic", href: "#", icon: Zap },
    ],
  },
  {
    label: "How-To",
    href: "/category/how-to",
    icon: BookOpenCheck,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    description: "Tutorials, guides & walkthroughs",
    featured: [
      { title: "Build RAG with LangChain", href: "#", icon: Cpu },
      { title: "Fine-tune LLMs Locally", href: "#", icon: BrainCircuit },
      { title: "Prompt Engineering 101", href: "#", icon: Zap },
    ],
  },
  {
    label: "Tools",
    href: "/category/tools",
    icon: Wrench,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    description: "Reviews & comparisons of AI tools",
    featured: [
      { title: "Best AI Coding Assistants", href: "#", icon: Cpu },
      { title: "Top Image Generators 2025", href: "#", icon: BrainCircuit },
      { title: "Claude vs GPT-4 vs Gemini", href: "#", icon: BarChart3 },
    ],
  },
  {
    label: "Regulations",
    href: "/category/regulations",
    icon: Scale,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    description: "AI policy, ethics & compliance",
    featured: [
      { title: "EU AI Act Explained", href: "#", icon: Shield },
      { title: "AI Copyright Battles", href: "#", icon: Scale },
      { title: "Biden AI Executive Order", href: "#", icon: Shield },
    ],
  },
];

export function PublicNav({ user }: { user?: SessionUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMenu(null);
  }, [pathname]);

  const handleMenuEnter = (label: string) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setActiveMenu(label);
  };

  const handleMenuLeave = () => {
    hoverTimeout.current = setTimeout(() => setActiveMenu(null), 120);
  };

  return (
    <>
      {/* Top utility bar */}
      <div className="hidden border-b bg-muted/40 md:block">
        <div className="container mx-auto flex h-8 items-center justify-between px-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="text-[11px]">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
            <span className="flex items-center gap-1 font-semibold text-red-600">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
              </span>
              BREAKING: Anthropic Launches Claude 4 Sonnet
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/newsletter" className="transition-colors hover:text-foreground">Newsletter</Link>
            <Link href="/advertise" className="transition-colors hover:text-foreground">Advertise</Link>
            <Link href="/about" className="transition-colors hover:text-foreground">About</Link>
            <Link href="/rss" className="transition-colors hover:text-foreground">RSS</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b bg-background transition-all duration-300",
          scrolled
            ? "shadow-md backdrop-blur-md bg-background/95"
            : "shadow-none"
        )}
      >
        <div className="container mx-auto px-4">
          <div
            className={cn(
              "flex items-center justify-between gap-4 transition-all duration-300",
              scrolled ? "h-12" : "h-16"
            )}
          >
            {/* Logo */}
            <Link href="/home" className="flex shrink-0 items-center gap-2.5">
              <div
                className={cn(
                  "flex items-center justify-center rounded-xl bg-red-600 transition-all duration-300",
                  scrolled ? "h-7 w-7" : "h-9 w-9"
                )}
              >
                <Bot className={cn("text-white transition-all duration-300", scrolled ? "h-4 w-4" : "h-5 w-5")} />
              </div>
              <div className="hidden sm:block">
                <span className={cn("font-extrabold leading-none tracking-tight transition-all duration-300", scrolled ? "text-base" : "text-xl")}>
                  AI<span className="text-red-600">Pulse</span>
                </span>
                <span className="block text-[9px] font-medium uppercase tracking-widest text-muted-foreground leading-none">
                  AI News & Insights
                </span>
              </div>
            </Link>

            {/* Desktop mega menu */}
            <nav ref={menuRef} className="hidden items-center gap-0.5 lg:flex">
              <Link
                href="/home"
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                  pathname === "/home" ? "text-red-600 font-semibold" : "text-muted-foreground"
                )}
              >
                Home
              </Link>

              {megaMenuItems.map((item) => (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => handleMenuEnter(item.label)}
                  onMouseLeave={handleMenuLeave}
                >
                  <button
                    className={cn(
                      "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                      activeMenu === item.label ? "bg-muted text-foreground" : "text-muted-foreground",
                      pathname.startsWith(item.href) && "text-red-600 font-semibold"
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        activeMenu === item.label && "rotate-180"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {activeMenu === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full w-72 rounded-xl border bg-popover p-4 shadow-xl"
                        onMouseEnter={() => handleMenuEnter(item.label)}
                        onMouseLeave={handleMenuLeave}
                      >
                        <div className="mb-3 flex items-center gap-3">
                          <div className={cn("rounded-lg p-2", item.bg)}>
                            <item.icon className={cn("h-5 w-5", item.color)} />
                          </div>
                          <div>
                            <p className="font-semibold">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          {item.featured.map((f) => (
                            <Link
                              key={f.title}
                              href={f.href}
                              className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                            >
                              <f.icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                              <span className="line-clamp-1">{f.title}</span>
                            </Link>
                          ))}
                        </div>
                        <div className="mt-3 border-t pt-3">
                          <Link
                            href={item.href}
                            className={cn(
                              "flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors hover:bg-muted",
                              item.color
                            )}
                          >
                            <span>View all {item.label}</span>
                            <span>→</span>
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              <Link
                href="/newsletter"
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                  pathname === "/newsletter" ? "text-red-600 font-semibold" : "text-muted-foreground"
                )}
              >
                Newsletter
              </Link>
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchOpen(!searchOpen)}
                  aria-label="Search"
                  className="h-9 w-9"
                >
                  <Search className="h-4 w-4" />
                </Button>

                <AnimatePresence>
                  {searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-80 rounded-xl border bg-popover p-3 shadow-xl"
                    >
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (searchQuery)
                            window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
                        }}
                        className="flex gap-2"
                      >
                        <Input
                          autoFocus
                          placeholder="Search AI news, tools, guides..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="h-9 text-sm"
                        />
                        <Button type="submit" size="sm" className="bg-red-600 hover:bg-red-700 text-white shrink-0">
                          Go
                        </Button>
                      </form>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {["ChatGPT", "Gemini", "Claude", "AI Art"].map((tag) => (
                          <Link
                            key={tag}
                            href={`/search?q=${tag}`}
                            className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            {tag}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <ThemeToggle />

              {/* Subscribe button */}
              <Button
                asChild
                size="sm"
                className="hidden sm:flex bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg h-8 px-3 text-xs"
              >
                <Link href="/newsletter">
                  <Mail className="mr-1.5 h-3.5 w-3.5" />
                  Subscribe
                </Link>
              </Button>

              {user ? (
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" aria-label="Notifications" className="h-9 w-9">
                    <Bell className="h-4 w-4" />
                  </Button>

                  <div className="group relative">
                    <Button variant="ghost" className="h-9 gap-2 rounded-xl px-2" aria-label="User menu">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={user.image ?? undefined} />
                        <AvatarFallback className="text-[10px]">{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span className="hidden text-sm font-medium sm:inline">{user.name?.split(" ")[0]}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>

                    <div className="invisible absolute right-0 top-full w-52 translate-y-1 rounded-xl border bg-popover p-1.5 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      <div className="mb-1 px-2 py-1.5">
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs capitalize text-muted-foreground">{user.role}</p>
                      </div>
                      <div className="my-1 border-t" />
                      {["admin", "editor"].includes(user.role) && (
                        <Link
                          href="/admin/dashboard"
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
                        >
                          <Settings className="h-4 w-4" />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/bookmarks"
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
                      >
                        <BookOpen className="h-4 w-4" />
                        Bookmarks
                      </Link>
                      <div className="my-1 border-t" />
                      <button
                        onClick={() => signOut()}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => signIn()}
                    className="hidden text-sm lg:flex"
                  >
                    Sign In
                  </Button>
                </div>
              )}

              {/* Mobile toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 lg:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t lg:hidden"
            >
              <div className="container mx-auto space-y-1 px-4 py-4">
                <Link
                  href="/home"
                  className="flex items-center rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  Home
                </Link>
                {megaMenuItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    <div className={cn("rounded-lg p-1.5", item.bg)}>
                      <item.icon className={cn("h-4 w-4", item.color)} />
                    </div>
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/newsletter"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <div className="rounded-lg bg-red-500/10 p-1.5">
                    <Mail className="h-4 w-4 text-red-500" />
                  </div>
                  Newsletter
                </Link>
                <div className="pt-2">
                  <Button
                    asChild
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold"
                  >
                    <Link href="/newsletter">
                      <Mail className="mr-2 h-4 w-4" />
                      Subscribe to AI Pulse
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}