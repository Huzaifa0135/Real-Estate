import Link from "next/link";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/#featured", label: "Featured" },
  { href: "/#trust", label: "Why Trust Us" },
  { href: "/#contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="bg-primary text-emerald-50 py-12 mt-auto border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6">
          <Link href="/" className="font-extrabold text-2xl tracking-tight text-white">
            Easy<span className="text-accent">Property</span>
          </Link>
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium hover:text-accent transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="font-bold tracking-widest text-sm text-accent">
            — FIND • EXPLORE • OWN —
          </p>
          <p className="text-sm text-emerald-100/70">
            © {new Date().getFullYear()} EasyProperty. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}