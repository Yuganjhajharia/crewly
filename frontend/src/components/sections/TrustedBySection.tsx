import { motion } from "framer-motion";
import { 
  Building2, 
  Layers, 
  Hexagon, 
  Command, 
  Box, 
  Triangle 
} from "lucide-react";

const COMPanies = [
  { name: "Acme Corp", icon: Building2, text: "ACME" },
  { name: "TechFlow", icon: Layers, text: "TechFlow" },
  { name: "Globex", icon: Hexagon, text: "GLOBEX" },
  { name: "Nova Systems", icon: Command, text: "NOVA." },
  { name: "Vertex", icon: Box, text: "vertex" },
  { name: "Apex Labs", icon: Triangle, text: "APEX" },
];

export function TrustedBySection() {
  return (
    <section className="py-12 bg-bg-app border-b border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium text-text-secondary uppercase tracking-wider mb-8">
          Trusted by innovative agencies and tech teams
        </p>

        {/* Infinite scrolling ticker */}
        <div className="relative flex overflow-hidden">
          {/* Fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-bg-app to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-bg-app to-transparent z-10 pointer-events-none" />
          
          <div className="flex space-x-16 items-center animate-ticker whitespace-nowrap">
            {[...COMPanies, ...COMPanies, ...COMPanies].map((company, i) => (
              <div 
                key={i} 
                className="flex items-center gap-2.5 text-text-muted/50 grayscale hover:opacity-100 hover:grayscale-0 hover:text-text-primary transition-all duration-300 select-none cursor-default"
              >
                <company.icon size={28} strokeWidth={2} />
                <span className="text-xl font-bold tracking-tight">{company.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}