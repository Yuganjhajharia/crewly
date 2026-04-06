import { motion } from "framer-motion";
import { Building2, HardHat, ArrowRight } from "lucide-react";
import Link from "next/link";

export function RoleSplitSection() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
            One Platform. Two Powerful Ways to Scale.
          </h2>
          <p className="text-lg text-text-secondary">
            Whether you are looking to monetize your bench or hire top-tier talent, Crewly is built for your exact workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Side: Vendors */}
          <div className="relative group rounded-3xl p-8 bg-bg-section border border-border hover:border-brand/50 transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-brand/10 transition-colors duration-500" />
            
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white border border-border rounded-xl flex items-center justify-center mb-6 text-brand shadow-sm">
                <HardHat size={28} />
              </div>
              <h3 className="text-2xl font-bold text-text-primary mb-3">Monetize Your Bench</h3>
              <p className="text-text-secondary mb-8 leading-relaxed">
                Stop losing money on unutilized staff. List your talent securely, set your day-rates, and get them deployed on active projects fast.
              </p>
              
              <ul className="space-y-4 mb-8">
                {["List roles anonymously", "Set custom day-rates", "Direct B2B placements"].map((feature, i) => (
                  <li key={i} className="flex items-center text-text-primary font-medium">
                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3 flex-shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="inline-flex items-center font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                List your bench <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Side: Clients */}
          <div className="relative group rounded-3xl p-8 bg-text-primary text-white overflow-hidden">
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 group-hover:bg-white/10 transition-colors duration-500" />
            
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center mb-6 text-white backdrop-blur-sm">
                <Building2 size={28} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Scale Projects Instantly</h3>
              <p className="text-gray-400 mb-8 leading-relaxed">
                Bypass the 3-week hiring process. Book entire feature teams or individual contractors in one click using clear day-rates.
              </p>
              
              <ul className="space-y-4 mb-8">
                {["Skip the recruiting wait", "Pre-vetted agencies only", "Instant availability data"].map((feature, i) => (
                  <li key={i} className="flex items-center text-gray-300 font-medium">
                    <div className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center mr-3 flex-shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="inline-flex items-center font-semibold text-white hover:text-gray-300 transition-colors">
                Hire contractors <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}