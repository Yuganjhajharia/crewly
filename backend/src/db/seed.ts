// DEV UTILITY — run with: npx tsx src/db/seed.ts
// Populates DB with test data for local development only

import { db } from './index';
import { users, contractors } from './schema';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Hash a default password
    const hashedPassword = await bcrypt.hash('Password123!', 12);

    // 1. Create a mock vendor user
    const [vendor] = await db.insert(users).values({
      firstName: 'Acme',
      lastName: 'Staffing',
      companyName: 'Acme Staffing Ltd',
      email: 'vendor@acmestaffing.com',
      password: hashedPassword,
      role: 'vendor',
      location: 'Mumbai, India',
      currency: 'INR',
    }).returning();

    if (!vendor) throw new Error('Failed to create vendor');

    console.log(`✅ Created vendor: ${vendor.firstName} ${vendor.lastName} (ID: ${vendor.id})`);

    // 2. Create mock contractors linked to the vendor
    const mockContractors = [
      {
        vendorId: vendor.id,
        name: "Rajesh Sharma",
        trade: "Oracle Consultant",
        primarySkill: "Oracle Fusion PPM",
        secondarySkills: ["Oracle EBS", "SQL", "PL/SQL"],
        experienceYears: 12,
        relevantExperience: 8,
        location: "Mumbai, India",
        locationPreference: "onsite" as const,
        specificLocations: ["Mumbai", "Pune", "Bangalore"],
        rateType: "daily" as const,
        rateAmount: 8000,
        availabilityType: "immediate" as const,
        bio: "Senior Oracle Fusion consultant with expertise in PPM and EBS modules.",
        // Legacy fields
        skills: ["Oracle Fusion PPM", "Oracle EBS", "SQL", "PL/SQL"],
        dayRate: 8000,
        isAvailable: true,
      },
      {
        vendorId: vendor.id,
        name: "Priya Patel",
        trade: "SAP Consultant",
        primarySkill: "SAP S/4HANA",
        secondarySkills: ["SAP FICO", "SAP MM", "ABAP"],
        experienceYears: 10,
        relevantExperience: 6,
        location: "Bangalore, India",
        locationPreference: "open" as const,
        specificLocations: [],
        rateType: "monthly" as const,
        rateAmount: 180000,
        availabilityType: "immediate" as const,
        bio: "SAP S/4HANA migration specialist with strong FICO and MM background.",
        skills: ["SAP S/4HANA", "SAP FICO", "SAP MM", "ABAP"],
        dayRate: 6000,
        isAvailable: true,
      },
      {
        vendorId: vendor.id,
        name: "Amit Kumar",
        trade: "Full Stack Developer",
        primarySkill: "React.js",
        secondarySkills: ["Node.js", "TypeScript", "PostgreSQL", "AWS"],
        experienceYears: 5,
        relevantExperience: 5,
        location: "Gurgaon, India",
        locationPreference: "offshore" as const,
        specificLocations: [],
        rateType: "hourly" as const,
        rateAmount: 1500,
        availabilityType: "scheduled" as const,
        availableFrom: new Date('2026-04-01'),
        bio: "Full stack developer specializing in modern React and Node.js applications.",
        skills: ["React.js", "Node.js", "TypeScript", "PostgreSQL", "AWS"],
        dayRate: 4500,
        isAvailable: false,
      },
      {
        vendorId: vendor.id,
        name: "Deepika Reddy",
        trade: "Data Engineer",
        primarySkill: "Azure Data Factory",
        secondarySkills: ["Databricks", "Python", "Spark", "Power BI"],
        experienceYears: 15,
        relevantExperience: 10,
        location: "Hyderabad, India",
        locationPreference: "onsite" as const,
        specificLocations: ["Hyderabad", "Bangalore", "Chennai"],
        rateType: "daily" as const,
        rateAmount: 12000,
        availabilityType: "immediate" as const,
        bio: "Seasoned data engineer with 15 years in enterprise data pipelines and analytics.",
        skills: ["Azure Data Factory", "Databricks", "Python", "Spark", "Power BI"],
        dayRate: 12000,
        isAvailable: true,
      }
    ];

    await db.insert(contractors).values(mockContractors);
    console.log(`✅ Created ${mockContractors.length} contractors`);

    console.log('🎉 Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();