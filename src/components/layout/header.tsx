"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Buy" },
  { href: "/projects", label: "Rent" },
  { href: "/projects", label: "About" },
  { href: "/projects", label: "Contact" },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  async function handleLogout() {
    await signOut();
    setIsOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="bg-[#0B1220] text-white sticky top-0 z-50 shadow-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center gap-2 group">
          <Image 
            src="/logo.svg" 
            alt="EasyProperty Logo" 
            width={180} 
            height={40} 
            className="h-10 w-auto object-contain group-hover:opacity-90 transition-opacity"
            priority
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-semibold text-gray-300 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Side (Login, Register & Theme) */}
        <div className="flex items-center gap-3 sm:gap-4">
          {session?.user ? (
            <>
              <span className="hidden md:inline-flex items-center text-sm font-bold text-white px-4 py-2 min-h-[44px]">
                {session.user.name}
              </span>
              <button
                onClick={handleLogout}
                className="hidden md:inline-flex items-center justify-center text-sm font-bold bg-[#0070F3] text-white px-5 py-2.5 rounded-md hover:bg-blue-600 transition-colors min-h-[44px]"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden md:inline-flex items-center justify-center text-sm font-bold text-white hover:text-blue-400 transition-colors px-4 py-2 min-h-[44px]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="hidden md:inline-flex items-center justify-center text-sm font-bold bg-[#0070F3] text-white px-5 py-2.5 rounded-md hover:bg-blue-600 transition-colors min-h-[44px]"
              >
                Register
              </Link>
            </>
          )}
          
          <ThemeToggle />
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-white hover:text-blue-400 transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#0B1220] border-t border-gray-800">
          <div className="px-4 py-6 flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-base font-semibold text-gray-300 hover:text-white transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            <div className="h-px w-full bg-gray-800 my-2"></div>
            
            {session?.user ? (
              <>
                <span className="text-base font-bold text-white">
                  {session.user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-left text-base font-bold text-[#0070F3] hover:text-blue-400 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-base font-bold text-white hover:text-blue-400 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-base font-bold text-[#0070F3] hover:text-blue-400 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}