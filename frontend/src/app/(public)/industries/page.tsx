import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  HardHat,
  Wrench,
  Monitor,
  Factory,
  Building2,
  Zap,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import * as motion from "framer-motion/client";

export const metadata = {
  title: "Industries – Crewly",
  description: "Crewly serves construction, engineering, IT, manufacturing, infrastructure, and energy industries.",
};

const industries = [
  {
    icon: HardHat,
    name: "Construction",
    description: "From residential builds to commercial developments, find electricians, plumbers, carpenters, scaffolders, and site managers ready to start work.",
    trades: ["Electrician", "Plumber", "Carpenter", "Scaffolder", "Site Manager", "Crane Operator"],
    gradient: "from-amber-500/10 via-orange-500/5 to-transparent",
    iconColor: "text-amber-600",
  },
  {
    icon: Wrench,
    name: "Engineering",
    description: "Access qualified mechanical, civil, and structural engineers for design, consultancy, and on-site supervision roles.",
    trades: ["Civil Engineer", "Mechanical Engineer", "Structural Engineer", "Design Engineer"],
    gradient: "from-blue-500/10 via-indigo-500/5 to-transparent",
    iconColor: "text-blue-600",
  },
  {
    icon: Monitor,
    name: "IT & Technology",
    description: "Hire experienced software engineers, DevOps specialists, project managers, and IT consultants for your digital projects.",
    trades: ["Software Engineer", "DevOps Engineer", "Project Manager", "IT Consultant"],
    gradient: "from-violet-500/10 via-purple-500/5 to-transparent",
    iconColor: "text-violet-600",
  },
  {
    icon: Factory,
    name: "Manufacturing",
    description: "Source production specialists, quality inspectors, welders, and plant operators for manufacturing facilities across India.",
    trades: ["Welder", "Quality Inspector", "Plant Operator", "Production Manager"],
    gradient: "from-emerald-500/10 via-green-500/5 to-transparent",
    iconColor: "text-emerald-600",
  },
  {
    icon: Building2,
    name: "Infrastructure",
    description: "Connect with experts in transportation, utilities, highways, and public works projects nationwide.",
    trades: ["Quantity Surveyor", "Health & Safety Officer", "Highways Engineer", "Utilities Specialist"],
    gradient: "from-rose-500/10 via-pink-500/5 to-transparent",
    iconColor: "text-rose-600",
  },
  {
    icon: Zap,
    name: "Energy & Utilities",
    description: "Find resources for oil & gas, renewable energy, power generation, and electrical infrastructure projects.",
    trades: ["Electrician", "Solar PV Installer", "Wind Turbine Technician", "Power Engineer"],
    gradient: "from-cyan-500/10 via-sky-500/5 to-transparent",
    iconColor: "text-cyan-600",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

export default function IndustriesPage() {
  return (
    <div className="min-h-screen bg-bg-main selection:bg-primary/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-bg-section pt-24 pb-20 lg:pt-32 lg:pb-28">
        {/* Abstract Background Design */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-primary/5 rounded-full blur-3xl opacity-50" />
        </div>

        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-border-main text-sm font-semibold text-primary shadow-sm mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Our Industries
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-text-primary mb-6"
          >
            Built for industries <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-focus">
              that move fast
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Crewly connects companies with top-tier talent across sectors where speed, reliability, and expertise matter most.
          </motion.p>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="py-24 bg-white relative">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {industries.map((industry) => (
              <motion.div key={industry.name} variants={itemVariants} className="h-full">
                <Card 
                  className={`h-full group relative overflow-hidden flex flex-col p-8 border border-border-main bg-white hover:border-primary/20 transition-all duration-300 hover:shadow-xl hover:-translate-y-1`}
                >
                  {/* Card Gradient Background */}
                  <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl ${industry.gradient} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    {/* Icon Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-bg-section flex items-center justify-center border border-border-main group-hover:bg-white group-hover:scale-110 transition-all duration-300 shadow-sm">
                        <industry.icon size={28} className={industry.iconColor} />
                      </div>
                      <Link href={`/browse?trade=${industry.trades[0]}`} className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Button variant="ghost" className="rounded-full bg-primary/5 hover:bg-primary/10 text-primary w-10 h-10 p-0 flex items-center justify-center">
                          <ArrowRight size={18} />
                        </Button>
                      </Link>
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold text-text-primary mb-3 group-hover:text-primary transition-colors">
                      {industry.name}
                    </h3>
                    <p className="text-text-secondary mb-8 leading-relaxed flex-grow">
                      {industry.description}
                    </p>

                    {/* Trades Tags */}
                    <div className="mt-auto">
                      <p className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider text-xs">
                        Popular Roles
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {industry.trades.slice(0, 4).map((trade) => (
                          <span
                            key={trade}
                            className="px-3 py-1.5 bg-bg-main border border-border-main rounded-full text-xs font-medium text-text-secondary group-hover:bg-white transition-colors"
                          >
                            {trade}
                          </span>
                        ))}
                        {industry.trades.length > 4 && (
                          <span className="px-3 py-1.5 bg-primary/5 border border-primary/10 rounded-full text-xs font-semibold text-primary">
                            +{industry.trades.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-bg-section">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="bg-primary rounded-3xl p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
            {/* CTA Background Graphics */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-black/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white leading-tight">
                Ready to scale your workforce?
              </h2>
              <p className="text-primary-foreground/90 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
                Join hundreds of companies finding specialized talent on Crewly today. Post your requirement and get matched in minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href="/signup">
                  <Button size="lg" className="bg-white text-primary hover:bg-gray-50 h-14 px-8 text-base font-semibold w-full sm:w-auto shadow-lg">
                    Get Started Now
                  </Button>
                </Link>
                <Link href="/browse">
                  <Button size="lg" variant="secondary" className="border border-white/20 text-white hover:bg-white/10 h-14 px-8 text-base font-semibold w-full sm:w-auto bg-transparent">
                    Browse Talent <ChevronRight size={18} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
