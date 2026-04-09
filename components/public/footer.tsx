import Link from "next/link";
import { Zap, Twitter, Github, Linkedin, Facebook } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/home" className="flex items-center gap-2 font-bold">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              Enterprise CMS
            </Link>
            <p className="text-sm text-muted-foreground">
              A world-class content management platform for modern teams.
            </p>
            <div className="flex gap-3">
              <Link href="#" className="text-muted-foreground hover:text-foreground" aria-label="Twitter">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground" aria-label="GitHub">
                <Github className="h-4 w-4" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground" aria-label="LinkedIn">
                <Linkedin className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-3">
            <h3 className="font-semibold">Content</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/home" className="hover:text-foreground">Latest Articles</Link></li>
              <li><Link href="/category/technology" className="hover:text-foreground">Technology</Link></li>
              <li><Link href="/category/design" className="hover:text-foreground">Design</Link></li>
              <li><Link href="/category/business" className="hover:text-foreground">Business</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h3 className="font-semibold">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground">About</Link></li>
              <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
              <li><Link href="/advertise" className="hover:text-foreground">Advertise</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h3 className="font-semibold">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Enterprise CMS. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Powered by Next.js & Claude AI
          </p>
        </div>
      </div>
    </footer>
  );
}
