export interface Contractor {
  id: string;
  name: string;
  trade: string;
  skills: string[];
  experienceYears: number;
  certifications: string[];
  location: string;
  dayRate: number;
  availabilityStatus: "available" | "assigned" | "archived";
  bio: string;
  companyName: string;
  avatar?: string;
  rating?: number;
  reviewCount?: number;
}

export interface Booking {
  id: string;
  contractorId: string;
  contractorName: string;
  clientCompany: string;
  jobTitle: string;
  projectScope: string;
  startDate: string;
  endDate: string;
  budget: number;
  status: "pending" | "confirmed" | "declined" | "completed" | "cancelled";
  notes: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: "booking_request" | "booking_accepted" | "booking_declined" | "status_change";
  message: string;
  read: boolean;
  createdAt: string;
}

export const mockContractors: Contractor[] = [
  {
    id: "c1",
    name: "James Mitchell",
    trade: "Electrician",
    skills: ["18th Edition", "Industrial Wiring", "Solar PV Installation", "EV Charging"],
    experienceYears: 12,
    certifications: ["City & Guilds 2391", "ECS Gold Card", "SSSTS"],
    location: "Mumbai, India",
    dayRate: 350,
    availabilityStatus: "available",
    bio: "Experienced commercial electrician with 12+ years in large-scale industrial and commercial installations. Specialised in renewable energy systems and EV infrastructure.",
    companyName: "Mitchell Electrical Services",
    rating: 4.8,
    reviewCount: 24,
  },
  {
    id: "c2",
    name: "Sarah Thompson",
    trade: "Site Manager",
    skills: ["Project Coordination", "Health & Safety", "Risk Assessment", "Budget Management"],
    experienceYears: 15,
    certifications: ["SMSTS", "CSCS Black Card", "NEBOSH"],
    location: "Delhi, India",
    dayRate: 450,
    availabilityStatus: "available",
    bio: "Seasoned site manager with extensive experience in managing multi-million pound construction projects. Strong focus on safety compliance and on-time delivery.",
    companyName: "Thompson Project Solutions",
    rating: 4.9,
    reviewCount: 31,
  },
  {
    id: "c3",
    name: "David Chen",
    trade: "Software Engineer",
    skills: ["React", "Node.js", "TypeScript", "AWS", "PostgreSQL"],
    experienceYears: 8,
    certifications: ["AWS Solutions Architect", "Certified Scrum Master"],
    location: "Bangalore, India",
    dayRate: 550,
    availabilityStatus: "available",
    bio: "Full-stack software engineer specialising in building scalable web applications. Experienced with microservices architecture and cloud-native development.",
    companyName: "Chen Digital Ltd",
    rating: 4.7,
    reviewCount: 18,
  },
  {
    id: "c4",
    name: "Robert Williams",
    trade: "Plumber",
    skills: ["Gas Safe", "Commercial Plumbing", "Underfloor Heating", "Bathroom Fitting"],
    experienceYears: 20,
    certifications: ["Gas Safe Registered", "NVQ Level 3", "CSCS"],
    location: "Hyderabad, India",
    dayRate: 300,
    availabilityStatus: "assigned",
    bio: "Master plumber with two decades of experience in commercial and residential plumbing. Gas Safe registered with expertise in underfloor heating systems.",
    companyName: "Williams & Sons Plumbing",
    rating: 4.6,
    reviewCount: 42,
  },
  {
    id: "c5",
    name: "Emma Foster",
    trade: "Quantity Surveyor",
    skills: ["Cost Estimation", "Contract Administration", "Value Engineering", "BIM"],
    experienceYears: 10,
    certifications: ["MRICS", "CSCS"],
    location: "Pune, India",
    dayRate: 400,
    availabilityStatus: "available",
    bio: "Chartered quantity surveyor with experience across residential, commercial, and infrastructure projects. Expert in cost management and contract administration.",
    companyName: "Foster QS Consulting",
    rating: 4.8,
    reviewCount: 15,
  },
  {
    id: "c6",
    name: "Alex Karim",
    trade: "Welder",
    skills: ["MIG Welding", "TIG Welding", "Pipe Welding", "Structural Steel"],
    experienceYears: 14,
    certifications: ["CSWIP 3.1", "CSCS", "CCNSG"],
    location: "Chennai, India",
    dayRate: 320,
    availabilityStatus: "available",
    bio: "Coded welder with extensive experience in petrochemical, power generation, and structural steel fabrication. CSWIP certified with excellent quality records.",
    companyName: "Karim Welding Services",
    rating: 4.5,
    reviewCount: 28,
  },
  {
    id: "c7",
    name: "Lisa Anderson",
    trade: "Project Manager",
    skills: ["Agile", "Stakeholder Management", "PRINCE2", "Resource Planning"],
    experienceYears: 11,
    certifications: ["PMP", "PRINCE2 Practitioner", "Agile PM"],
    location: "Kolkata, India",
    dayRate: 500,
    availabilityStatus: "available",
    bio: "Certified project manager with a track record of delivering complex IT and construction projects on time and within budget. Strong stakeholder management skills.",
    companyName: "Anderson PM Consulting",
    rating: 4.9,
    reviewCount: 22,
  },
  {
    id: "c8",
    name: "Mark O'Brien",
    trade: "Crane Operator",
    skills: ["Tower Crane", "Mobile Crane", "Telescopic Handler", "Lifting Plans"],
    experienceYears: 18,
    certifications: ["CPCS A04", "CPCS A02", "CSCS"],
    location: "Ahmedabad, India",
    dayRate: 380,
    availabilityStatus: "assigned",
    bio: "Highly experienced crane operator with 18 years operating tower and mobile cranes on major construction sites across India. Impeccable safety record.",
    companyName: "O'Brien Plant Hire",
    rating: 4.7,
    reviewCount: 35,
  },
  {
    id: "c9",
    name: "Priya Sharma",
    trade: "DevOps Engineer",
    skills: ["Kubernetes", "Docker", "Terraform", "CI/CD", "AWS", "Azure"],
    experienceYears: 6,
    certifications: ["AWS DevOps Professional", "CKA", "HashiCorp Terraform"],
    location: "Noida, India",
    dayRate: 600,
    availabilityStatus: "available",
    bio: "Cloud infrastructure specialist with deep expertise in Kubernetes, IaC, and CI/CD pipelines. Experience with large-scale enterprise deployments.",
    companyName: "Sharma Cloud Solutions",
    rating: 4.8,
    reviewCount: 12,
  },
  {
    id: "c10",
    name: "Tom Harrison",
    trade: "Scaffolder",
    skills: ["System Scaffold", "Tube & Fitting", "Design Scaffolding", "Inspection"],
    experienceYears: 16,
    certifications: ["CISRS Advanced", "CSCS", "SSSTS"],
    location: "Jaipur, India",
    dayRate: 280,
    availabilityStatus: "available",
    bio: "CISRS advanced scaffolder with 16 years of experience in complex scaffold designs for industrial and commercial projects. Strong safety awareness.",
    companyName: "Harrison Scaffolding Ltd",
    rating: 4.6,
    reviewCount: 20,
  },
  {
    id: "c11",
    name: "Grace Okonkwo",
    trade: "Health & Safety Officer",
    skills: ["Risk Assessment", "CDM Regulations", "Auditing", "Training", "Incident Investigation"],
    experienceYears: 9,
    certifications: ["NEBOSH Diploma", "IOSH", "CSCS"],
    location: "Lucknow, India",
    dayRate: 380,
    availabilityStatus: "available",
    bio: "Dedicated health & safety professional with NEBOSH diploma and extensive experience implementing safety management systems on large construction sites.",
    companyName: "Okonkwo Safety Consulting",
    rating: 4.9,
    reviewCount: 16,
  },
  {
    id: "c12",
    name: "Michael Brennan",
    trade: "Civil Engineer",
    skills: ["Structural Design", "AutoCAD", "Ground Works", "Drainage", "Highways"],
    experienceYears: 13,
    certifications: ["CEng", "ICE Member", "CSCS"],
    location: "Chandigarh, India",
    dayRate: 420,
    availabilityStatus: "available",
    bio: "Chartered civil engineer with experience in highway infrastructure, drainage design, and groundworks supervision. Proficient in AutoCAD and BIM software.",
    companyName: "Brennan Civil Engineering",
    rating: 4.7,
    reviewCount: 19,
  },
];

export const mockBookings: Booking[] = [
  {
    id: "b1",
    contractorId: "c1",
    contractorName: "James Mitchell",
    clientCompany: "BuildRight Construction",
    jobTitle: "Electrical Installation - Office Fit-out",
    projectScope: "Complete electrical installation for a 5000 sqft office refurbishment including lighting, power distribution, and data cabling.",
    startDate: "2026-03-15",
    endDate: "2026-04-15",
    budget: 11200,
    status: "confirmed",
    notes: "Will need to coordinate with the HVAC contractor for shared plant room access.",
    createdAt: "2026-02-20",
  },
  {
    id: "b2",
    contractorId: "c3",
    contractorName: "David Chen",
    clientCompany: "TechForward Solutions",
    jobTitle: "Full-Stack Development - Client Portal",
    projectScope: "Build a customer-facing portal for order tracking and account management. React frontend with Node.js backend.",
    startDate: "2026-03-01",
    endDate: "2026-05-30",
    budget: 49500,
    status: "pending",
    notes: "Existing design system to follow. Must integrate with Salesforce API.",
    createdAt: "2026-02-25",
  },
  {
    id: "b3",
    contractorId: "c5",
    contractorName: "Emma Foster",
    clientCompany: "Morrison Developments",
    jobTitle: "QS Services - Residential Development",
    projectScope: "Full quantity surveying services for a 50-unit residential development including cost planning, procurement, and final account.",
    startDate: "2026-04-01",
    endDate: "2026-09-30",
    budget: 52800,
    status: "pending",
    notes: "Initial cost plan required within 2 weeks of start date.",
    createdAt: "2026-02-22",
  },
];

export const mockNotifications: Notification[] = [
  {
    id: "n1",
    type: "booking_request",
    message: "New booking request from TechForward Solutions for David Chen",
    read: false,
    createdAt: "2026-02-25T14:30:00Z",
  },
  {
    id: "n2",
    type: "booking_accepted",
    message: "BuildRight Construction accepted the booking for James Mitchell",
    read: false,
    createdAt: "2026-02-24T09:15:00Z",
  },
  {
    id: "n3",
    type: "booking_request",
    message: "New booking request from Morrison Developments for Emma Foster",
    read: true,
    createdAt: "2026-02-22T11:00:00Z",
  },
  {
    id: "n4",
    type: "status_change",
    message: "Robert Williams has been marked as 'On Assignment'",
    read: true,
    createdAt: "2026-02-20T16:45:00Z",
  },
];
