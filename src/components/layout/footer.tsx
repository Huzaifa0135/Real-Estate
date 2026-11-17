import Link from "next/link";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Buy" },
  { href: "/projects", label: "Rent" },
  { href: "/projects", label: "About" },
  { href: "/projects", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="bg-card text-muted-foreground py-10 mt-auto border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6">
          <Link href="/" className="font-extrabold text-2xl tracking-tight text-foreground">
            Easy<span className="text-secondary">Property</span>
          </Link>
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="font-bold tracking-widest text-sm text-primary">
            — FIND • EXPLORE • OWN —
          </p>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} EasyProperty. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}