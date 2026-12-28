import Link from "next/link";
import { BookOpen } from "lucide-react";
import { NavbarActions } from "./navbar-actions";
import { navigationLinks } from "./navigation-links";

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-border bg-background px-4 py-2">
      <div className="container flex items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex size-8 items-center justify-center border-2 border-border bg-foreground text-background shadow-hard">
            <BookOpen aria-hidden="true" className="size-4" />
          </span>
          <span className="text-xl font-bold tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
            EPUB<span className="text-primary">.ai</span>
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-4 font-mono text-xs font-bold uppercase tracking-wider text-foreground/80 lg:flex xl:gap-6"
        >
          {navigationLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="hover:text-primary hover:underline underline-offset-4"
            >
              {label}
            </Link>
          ))}
        </nav>
        <NavbarActions />
      </div>
    </header>
  );
}
