import { Search, MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="bg-[var(--color-background)] text-[var(--color-foreground)] min-h-screen transition-colors duration-300">
      
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-20 sm:px-6 lg:px-8 text-center">
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-[var(--color-foreground)]">
          Find Your Perfect <br />
          <span className="text-[var(--color-teal)]">Home in Pakistan</span>
        </h1>
        
        <p className="text-lg text-[var(--color-muted)] max-w-2xl mx-auto mb-10">
          Search, compare, and verify housing projects. We provide transparent data so you can invest with confidence.
        </p>

        {/* Search Bar */}
        <div className="max-w-3xl mx-auto bg-[var(--color-surface)] p-2 rounded-xl shadow-lg border border-[var(--color-border)] flex flex-col sm:flex-row gap-2 mb-16">
          <div className="flex items-center gap-2 px-4 flex-1 border-b sm:border-b-0 sm:border-r border-[var(--color-border)] py-2">
            <MapPin className="text-[var(--color-teal)] h-5 w-5" />
            <input type="text" placeholder="Search by city or society..." className="w-full outline-none bg-transparent text-[var(--color-foreground)] placeholder-[var(--color-muted)]" />
          </div>
          <button className="bg-[var(--color-teal)] text-white px-8 py-3 rounded-lg font-bold hover:bg-[var(--color-teal-hover)] transition-colors flex items-center justify-center gap-2">
            <Search className="h-5 w-5" /> Search
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-20">
          {[
            { value: "500+", label: "Verified Projects" },
            { value: "50k+", label: "Happy Investors" },
            { value: "100%", label: "Transparent Data" },
            { value: "0%", label: "Hidden Charges" },
          ].map((stat, i) => (
            <div key={i} className="bg-[var(--color-surface)] p-4 rounded-lg shadow-sm border border-[var(--color-border)] transition-all hover:border-[var(--color-teal)]">
              <p className="text-3xl font-extrabold text-[var(--color-foreground)]">{stat.value}</p>
              <p className="text-sm text-[var(--color-teal)] font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>

      </div>

      {/* Features */}
      <div className="bg-[var(--color-surface)] border-t border-[var(--color-border)] py-24">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-12">Why Choose EasyProperty?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <Link href="/projects" className="bg-[var(--color-background)] p-8 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-teal)] transition-all block group">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 text-[var(--color-teal)] rounded-lg flex items-center justify-center mb-6">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-foreground)] mb-3 group-hover:text-[var(--color-teal)] transition-colors">Explore Projects</h3>
              <p className="text-[var(--color-muted)] mb-4">Browse through hundreds of verified housing projects across Pakistan.</p>
              <span className="text-[var(--color-teal)] font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Browse Now <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <div className="bg-[var(--color-background)] p-8 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-teal)] transition-all group">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 text-[var(--color-teal)] rounded-lg flex items-center justify-center mb-6">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--color-foreground)] mb-3 group-hover:text-[var(--color-teal)] transition-colors">Verified Documents</h3>
              <p className="text-[var(--color-muted)]">Check the status of legal documents before you invest your money.</p>
            </div>

            <div className="bg-[var(--color-background)] p-8 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-teal)] transition-all group">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 text-[var(--color-teal)] rounded-lg flex items-center justify-center mb-6">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--color-foreground)] mb-3 group-hover:text-[var(--color-teal)] transition-colors">Installment Calculator</h3>
              <p className="text-[var(--color-muted)]">Calculate your monthly installments instantly based on down payment.</p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}