"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot, Twitter, Linkedin, Youtube, Instagram, ArrowRight, Mail, Rss, CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const footerLinks = {
  Categories: [
    { label: "AI News", href: "/category/news" },
    { label: "How-To Guides", href: "/category/how-to" },
    { label: "AI Tools Reviews", href: "/category/tools" },
    { label: "Regulations & Policy", href: "/category/regulations" },
    { label: "Newsletter", href: "/newsletter" },
    { label: "All Topics", href: "/home" },
  ],
  "Quick Links": [
    { label: "About AI Pulse", href: "/about" },
    { label: "Advertise With Us", href: "/advertise" },
    { label: "Write For Us", href: "/write-for-us" },
    { label: "Contact Us", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

const socials = [
  { icon: Twitter, href: "#", label: "Twitter/X", color: "hover:text-sky-400 hover:border-sky-400" },
  { icon: Linkedin, href: "#", label: "LinkedIn", color: "hover:text-blue-500 hover:border-blue-500" },
  { icon: Youtube, href: "#", label: "YouTube", color: "hover:text-red-500 hover:border-red-500" },
  { icon: Instagram, href: "#", label: "Instagram", color: "hover:text-pink-500 hover:border-pink-500" },
  { icon: Rss, href: "/rss", label: "RSS Feed", color: "hover:text-orange-500 hover:border-orange-500" },
];

function FooterNewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success("Welcome to AI Pulse!");
      } else {
        toast.error("Failed to subscribe. Please try again.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-600/10 px-4 py-3">
        <CheckCircle className="h-5 w-5 shrink-0 text-red-500" />
        <div>
          <p className="text-sm font-semibold">You&apos;re subscribed!</p>
          <p className="text-xs text-muted-foreground">Weekly AI insights incoming.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-9 text-sm"
        />
        <Button
          type="submit"
          disabled={loading}
          size="sm"
          className="shrink-0 bg-red-600 hover:bg-red-700 text-white font-semibold"
        >
          {loading ? "…" : "Join"}
        </Button>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Free · No spam · Unsubscribe any time
      </p>
    </form>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t bg-muted/10">
      {/* Main footer */}
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr]">

          {/* Col 1 — Brand */}
          <div className="space-y-5">
            <Link href="/home" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="block text-xl font-extrabold leading-none tracking-tight">
                  AI<span className="text-red-600">Pulse</span>
                </span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                  AI News & Insights
                </span>
              </div>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Your daily source for AI news, in-depth guides, tool reviews, and
              regulatory updates. Stay ahead of the AI revolution.
            </p>

            {/* Social links */}
            <div className="flex gap-2">
              {socials.map((s) => (
                <Link
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-all ${s.color}`}
                >
                  <s.icon className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Col 2 — Categories */}
          <div className="space-y-4">
            <h3 className="border-b pb-2 text-xs font-bold uppercase tracking-widest text-foreground">
              Categories
            </h3>
            <ul className="space-y-2">
              {footerLinks.Categories.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ArrowRight className="-translate-x-2 h-3 w-3 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Quick Links */}
          <div className="space-y-4">
            <h3 className="border-b pb-2 text-xs font-bold uppercase tracking-widest text-foreground">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {footerLinks["Quick Links"].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ArrowRight className="-translate-x-2 h-3 w-3 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4 — Newsletter */}
          <div className="space-y-4">
            <h3 className="border-b pb-2 text-xs font-bold uppercase tracking-widest text-foreground">
              Newsletter
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Mail className="h-4 w-4 text-red-600" />
                AI Pulse Weekly
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The week&apos;s top AI stories, tools, and analysis — in your inbox every Friday.
              </p>
              <FooterNewsletterForm />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t bg-muted/5">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} AI Pulse. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Link href="/privacy" className="transition-colors hover:text-foreground">Privacy Policy</Link>
            <span className="text-border">·</span>
            <Link href="/terms" className="transition-colors hover:text-foreground">Terms of Service</Link>
            <span className="text-border">·</span>
            <Link href="/cookies" className="transition-colors hover:text-foreground">Cookie Policy</Link>
            <span className="text-border">·</span>
            <Link href="/advertise" className="transition-colors hover:text-foreground">Advertise</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}