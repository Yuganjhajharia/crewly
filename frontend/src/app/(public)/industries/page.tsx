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
} from "lucide-react";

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
  },
  {
    icon: Wrench,
    name: "Engineering",
    description: "Access qualified mechanical, civil, and structural engineers for design, consultancy, and on-site supervision roles.",
    trades: ["Civil Engineer", "Mechanical Engineer", "Structural Engineer", "Design Engineer"],
  },
  {
    icon: Monitor,
    name: "IT & Technology",
    description: "Hire experienced software engineers, DevOps specialists, project managers, and IT consultants for your digital projects.",
    trades: ["Software Engineer", "DevOps Engineer", "Project Manager", "IT Consultant"],
  },
  {
    icon: Factory,
    name: "Manufacturing",
    description: "Source production specialists, quality inspectors, welders, and plant operators for manufacturing facilities across India.",
    trades: ["Welder", "Quality Inspector", "Plant Operator", "Production Manager"],
  },
  {
    icon: Building2,
    name: "Infrastructure",
    description: "Connect with experts in transportation, utilities, highways, and public works projects nationwide.",
    trades: ["Quantity Surveyor", "Health & Safety Officer", "Highways Engineer", "Utilities Specialist"],
  },
  {
    icon: Zap,
    name: "Energy & Utilities",
    description: "Find resources for oil & gas, renewable energy, power generation, and electrical infrastructure projects.",
    trades: ["Electrician", "Solar PV Installer", "Wind Turbine Technician", "Power Engineer"],
  },
];

export default function IndustriesPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-bg-section py-20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-callout/50 text-sm font-medium text-text-primary mb-4">
            Industries
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6">
            Built for industries that move fast
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Crewly connects companies with skilled resources across the
            industries where speed and reliability matter most.
          </p>
        </div>
      </section>

      {/* Industries */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="space-y-8">
            {industries.map((industry, index) => (
              <Card key={industry.name} className="p-8 flex flex-col md:flex-row gap-6 items-start" hover>
                <div className="w-14 h-14 bg-callout/30 rounded-2xl flex items-center justify-center shrink-0">
                  <industry.icon size={26} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-text-primary mb-2">{industry.name}</h3>
                  <p className="text-text-secondary mb-4">{industry.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {industry.trades.map((trade) => (
                      <span
                        key={trade}
                        className="px-3 py-1 bg-bg-main rounded-full text-xs font-medium text-text-secondary"
                      >
                        {trade}
                      </span>
                    ))}
                  </div>
                </div>
                <Link href={`/browse?trade=${industry.trades[0]}`} className="shrink-0">
                  <Button variant="secondary" size="sm" className="gap-1">
                    Browse <ArrowRight size={14} />
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
