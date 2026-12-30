"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/#featured", label: "Featured" },
  { href: "/#trust", label: "Why Trust Us" },
  { href: "/#contact", label: "Contact" },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await signOut();
    setIsOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b border-border bg-card/90 text-foreground backdrop-blur-xl transition-shadow duration-300 ${
        scrolled ? "shadow-md" : "shadow-none"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label="EasyProperty home">
          <Image
            src="/logo.svg"
            alt="EasyProperty"
            width={190}
            height={44}
            className="h-10 w-auto object-contain transition-transform duration-300 hover:scale-[1.02]"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`group relative py-2 text-sm font-semibold transition-colors duration-200 hover:text-primary ${pathname === link.href ? "text-primary" : "text-muted-foreground"}`}
            >
              {link.label}
              <span className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent transition-transform duration-300 group-hover:scale-x-100 ${pathname === link.href ? "scale-x-100" : "scale-x-0"}`} />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {session?.user ? (
            <>
              <details className="relative hidden md:block">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 rounded-full bg-secondary py-1.5 pl-1.5 pr-4 text-sm font-bold text-primary ring-1 ring-border [&::-webkit-details-marker]:hidden">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                    {(session.user.name || session.user.email || "U").slice(0, 1).toUpperCase()}
                  </span>
                  {session.user.name || "My Account"}
                </summary>
                <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-xl">
                  <Link href="/profile" className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-muted hover:text-primary">My Profile</Link>
                  <Link href="/dashboard" className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-muted hover:text-primary">My Dashboard</Link>
                  <Link href="/organizations/projects" className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-muted hover:text-primary">My Society</Link>
                  <button onClick={handleLogout} className="block w-full rounded-xl px-4 py-3 text-left text-sm font-bold text-destructive hover:bg-muted">Logout</button>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-sm font-bold text-foreground transition-colors duration-200 hover:text-primary md:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="hidden min-h-[44px] items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md md:inline-flex"
              >
                Register
              </Link>
            </>
          )}

          <ThemeToggle />

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-full p-2.5 text-foreground ring-1 ring-border transition-colors duration-200 hover:bg-muted hover:text-primary md:hidden"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="animate-fade-up border-t border-border bg-card shadow-lg md:hidden">
          <div className="flex flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-xl px-4 py-3 text-base font-semibold text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-primary"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="my-3 h-px w-full bg-border" />
            {session?.user ? (
              <>
                <Link href="/profile" className="rounded-xl px-4 py-3 text-base font-bold text-foreground hover:bg-muted" onClick={() => setIsOpen(false)}>My Profile</Link>
                <Link href="/dashboard" className="rounded-xl px-4 py-3 text-base font-bold text-foreground hover:bg-muted" onClick={() => setIsOpen(false)}>My Dashboard</Link>
                <button
                  onClick={handleLogout}
                  className="rounded-xl px-4 py-3 text-left text-base font-bold text-primary transition-colors duration-200 hover:bg-muted"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-4 py-3 text-base font-bold text-foreground transition-colors duration-200 hover:bg-muted hover:text-primary"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-primary px-4 py-3 text-center text-base font-bold text-primary-foreground shadow-sm"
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