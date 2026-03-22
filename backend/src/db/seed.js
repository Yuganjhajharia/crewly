"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const schema_1 = require("./schema");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
async function seed() {
    console.log('🌱 Seeding database...');
    try {
        // Hash a default password
        const hashedPassword = await bcryptjs_1.default.hash('Password123!', 12);
        // 1. Create a mock vendor user
        const [vendor] = await index_1.db.insert(schema_1.users).values({
            firstName: 'Acme',
            lastName: 'Staffing',
            companyName: 'Acme Staffing Ltd',
            email: 'vendor@acmestaffing.com',
            password: hashedPassword,
            role: 'vendor',
            location: 'Mumbai, India',
            currency: 'INR',
        }).returning();
        if (!vendor)
            throw new Error('Failed to create vendor');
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
                locationPreference: "onsite",
                specificLocations: ["Mumbai", "Pune", "Bangalore"],
                rateType: "daily",
                rateAmount: 8000,
                availabilityType: "immediate",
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
                locationPreference: "open",
                specificLocations: [],
                rateType: "monthly",
                rateAmount: 180000,
                availabilityType: "immediate",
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
                locationPreference: "offshore",
                specificLocations: [],
                rateType: "hourly",
                rateAmount: 1500,
                availabilityType: "scheduled",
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
                locationPreference: "onsite",
                specificLocations: ["Hyderabad", "Bangalore", "Chennai"],
                rateType: "daily",
                rateAmount: 12000,
                availabilityType: "immediate",
                bio: "Seasoned data engineer with 15 years in enterprise data pipelines and analytics.",
                skills: ["Azure Data Factory", "Databricks", "Python", "Spark", "Power BI"],
                dayRate: 12000,
                isAvailable: true,
            }
        ];
        await index_1.db.insert(schema_1.contractors).values(mockContractors);
        console.log(`✅ Created ${mockContractors.length} contractors`);
        console.log('🎉 Seeding complete!');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=seed.js.map