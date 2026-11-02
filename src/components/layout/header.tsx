"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Menu, X } from "lucide-react";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="bg-[#0B1220] text-white sticky top-0 z-50 shadow-lg border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-extrabold text-2xl tracking-tight">
            Easy<span className="text-[var(--color-teal)] group-hover:opacity-80 transition-opacity">Property</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/projects" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Projects</Link>
          <Link href="/compare" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Compare</Link>
          <Link href="/societies" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Societies</Link>
        </nav>

        <div className="flex items-center gap-6">
          <Link 
            href="/login" 
            className="hidden md:block text-sm font-bold bg-[var(--color-teal)] text-[#0B1220] px-6 py-2.5 rounded-md hover:opacity-90 transition-opacity"
          >
            Login
          </Link>
          <ThemeToggle />

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-white hover:text-[var(--color-teal)] transition-colors"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-[#0F172A] border-t border-[var(--color-border)]">
          <div className="px-4 py-6 flex flex-col gap-4">
            <Link href="/projects" className="text-base font-semibold text-gray-300 hover:text-[var(--color-teal)]">Projects</Link>
            <Link href="/compare" className="text-base font-semibold text-gray-300 hover:text-[var(--color-teal)]">Compare</Link>
            <Link href="/societies" className="text-base font-semibold text-gray-300 hover:text-[var(--color-teal)]">Societies</Link>
            <Link href="/login" className="text-base font-bold text-[var(--color-teal)] mt-2">Login</Link>
          </div>
        </div>
      )}
    </header>
  );
}