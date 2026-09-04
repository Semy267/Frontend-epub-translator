import Link from "next/link";
import React from "react";
import { ThemeToggle } from "./theme-toggle";
import { BookOpen, Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60 px-4 py-3 transition-colors">
      <div className="container">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-7">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary transition-transform duration-200 group-hover:scale-105">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-foreground tracking-tight">
                EPUB<span className="text-primary">.ai</span>
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-5 text-xs font-medium text-muted-foreground">
              <Link
                href="/projects"
                className="hover:text-foreground transition-colors"
              >
                Projects
              </Link>
              <Link
                href="/projects/new"
                className="hover:text-foreground transition-colors"
              >
                New Translation
              </Link>
              <Link
                href="/#features"
                className="hover:text-foreground transition-colors"
              >
                Features
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/projects">
              <button className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border/70 bg-card/60 hover:bg-secondary transition-colors text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Workspace
              </button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
