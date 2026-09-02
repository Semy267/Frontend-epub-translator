import Link from "next/link";
import React from "react";
import { ThemeToggle } from "./theme-toggle";
import { BookOpen } from "lucide-react";

export default function Navbar() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border px-4 py-3">
      <div className="container">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/projects" className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground tracking-tight">
                EPUB Translator
              </h1>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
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
            </nav>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
