export const TRADES = [
  "Oracle Consultant",
  "SAP Consultant",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Data Engineer",
  "DevOps Engineer",
  "Cloud Architect",
  "Project Manager",
  "Business Analyst",
  "QA Engineer",
  "Cybersecurity Specialist",
  "Electrician",
  "Plumber",
  "Carpenter",
  "Welder",
  "HVAC Technician",
  "Civil Engineer",
  "Site Manager",
  "Scaffolder",
  "Crane Operator",
  "Quantity Surveyor",
  "Software Engineer",
  "Health & Safety Officer",
  "Mechanical Engineer",
] as const;

export const RATE_TYPES = [
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily" },
  { value: "monthly", label: "Monthly" },
] as const;

export const LOCATION_PREFERENCES = [
  { value: "offshore", label: "Offshore" },
  { value: "onsite", label: "Onsite" },
  { value: "both(offshore/onsite)", label: "Both (Onsite, Offshore)" },
] as const;

export const AVAILABILITY_TYPES = [
  { value: "immediate", label: "Immediate (Available Now)" },
  { value: "scheduled", label: "Available From Date" },
] as const;

export const CURRENCIES = [
  { value: "INR", label: "₹ INR", symbol: "₹" },
  { value: "USD", label: "$ USD", symbol: "$" },
  { value: "GBP", label: "£ GBP", symbol: "£" },
  { value: "EUR", label: "€ EUR", symbol: "€" },
  { value: "AED", label: "د.إ AED", symbol: "د.إ" },
  { value: "SAR", label: "﷼ SAR", symbol: "﷼" },
  { value: "SGD", label: "S$ SGD", symbol: "S$" },
  { value: "AUD", label: "A$ AUD", symbol: "A$" },
  { value: "CAD", label: "C$ CAD", symbol: "C$" },
] as const;

export const WORK_MODES = [
  { value: "offshore", label: "Offshore" },
  { value: "onsite", label: "Onsite" },
  { value: "both(offshore/onsite)", label: "Both (Onsite, Offshore)" },
] as const;

export const AVAILABILITY_STATUS = {
  available: { label: "Available", color: "bg-success-bg text-green-800" },
  assigned: { label: "On Assignment", color: "bg-warning text-yellow-800" },
  archived: { label: "Archived", color: "bg-gray-200 text-gray-600" },
} as const;

export const BOOKING_STATUS = {
  pending: { label: "Pending", color: "bg-warning text-yellow-800" },
  confirmed: { label: "Confirmed", color: "bg-success-bg text-green-800" },
  declined: { label: "Declined", color: "bg-error text-red-800" },
  completed: { label: "Completed", color: "bg-secondary text-blue-800" },
  cancelled: { label: "Cancelled", color: "bg-gray-200 text-gray-600" },
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/browse", label: "Browse Resources" },
  { href: "/industries", label: "Industries" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const INDUSTRIES = [
  {
    name: "Construction",
    description: "Find skilled tradespeople for residential and commercial construction projects.",
    icon: "HardHat",
  },
  {
    name: "Engineering",
    description: "Access qualified engineers across mechanical, electrical, and civil disciplines.",
    icon: "Wrench",
  },
  {
    name: "IT & Technology",
    description: "Hire experienced software engineers, DevOps specialists, and IT consultants.",
    icon: "Monitor",
  },
  {
    name: "Manufacturing",
    description: "Source production specialists, quality inspectors, and plant operators.",
    icon: "Factory",
  },
  {
    name: "Infrastructure",
    description: "Connect with experts in transportation, utilities, and public works projects.",
    icon: "Building2",
  },
  {
    name: "Energy",
    description: "Find resources for oil & gas, renewable energy, and power generation.",
    icon: "Zap",
  },
] as const;
export const SKILLS = [
  "React",
  "Next.js",
  "Node.js",
  "TypeScript",
  "Python",
  "Java",
  "C#",
  "Go",
  "Ruby",
  "PHP",
  "AWS",
  "Azure",
  "Google Cloud",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Oracle Fusion",
  "SAP S/4HANA",
  "Salesforce",
  "Microsoft Dynamics",
  "PostgreSQL",
  "MongoDB",
  "SQL Server",
  "Redis",
  "Figma",
  "Adobe XD",
  "UI/UX Design",
  "Product Management",
  "PMP",
  "AutoCAD",
  "PLC Programming",
  "Electrical Engineering",
  "Site Management",
  "Scaffold Safety",
  "Welding Inspection",
] as const;

export const LOCATIONS = [
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Pune",
  "Delhi",
  "Noida",
  "Gurgaon",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Surat",
  "Jaipur",
  "London",
  "Manchester",
  "Birmingham",
  "New York",
  "San Francisco",
  "Los Angeles",
  "Chicago",
  "Singapore",
  "Dubai",
  "Abu Dhabi",
  "Riyadh",
  "Amsterdam",
  "Berlin",
] as const;
