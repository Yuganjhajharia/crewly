const fs = require('fs');
const p = 'C:/Users/yugan/Documents/Crewly WebApp/Application/frontend/src/app/dashboard/edit-contractor/[id]/page.tsx';
let txt = fs.readFileSync(p, 'utf8');

txt = txt.replace('import { useState } from "react";', 'import { useState, useEffect } from "react";\nimport { useParams } from "next/navigation";');

txt = txt.replace('export default function AddContractorPage() {', 'export default function EditContractorPage() {\n  const params = useParams();\n  const contractorId = parseInt(params.id as string);\n  const { data: contractor, isLoading } = trpc.contractors.getById.useQuery({ id: contractorId }, { enabled: !isNaN(contractorId) });');

txt = txt.replace(/const createContractor = trpc\.contractors\.create\.useMutation/g, 'const updateContractor = trpc.contractors.update.useMutation');

txt = txt.replace(/createContractor\.mutate/g, 'updateContractor.mutate');
txt = txt.replace(/createContractor\.isPending/g, 'updateContractor.isPending');
txt = txt.replace('      name: formData.name,', '      contractorId,\n      name: formData.name,');

txt = txt.replace(/Add New Resource/g, 'Edit Resource Profile');
txt = txt.replace(/Add a new contractor securely to your organization's bench\./g, 'Update the details for this resource\'s profile.');
txt = txt.replace(/Publish Profile/g, 'Save Changes');
txt = txt.replace(/Add Resource/g, 'Save Changes');
txt = txt.replace(/Onboarding\.\.\./g, 'Saving...');
txt = txt.replace(/Failed to add resource/g, 'Failed to update resource');
txt = txt.replace(/Your resource has been successfully added to your bench\./g, 'Your resource profile has been successfully updated.');
txt = txt.replace(/View Bench/g, 'Back to Profile');
txt = txt.replace(/href="\/dashboard\/bench"/g, 'href={`/dashboard/contractors/${contractorId}`}');

const hookStr = `
  useEffect(() => {
    if (contractor) {
      setFormData({
        name: contractor.name || "",
        trade: contractor.trade || "Oracle Consultant",
        primarySkill: contractor.primarySkill || "",
        secondarySkills: contractor.secondarySkills || [],
        experienceYears: contractor.experienceYears ? String(contractor.experienceYears) : "",
        relevantExperience: contractor.relevantExperience ? String(contractor.relevantExperience) : "",
        certifications: [],
        location: contractor.location || "",
        locationPreference: (contractor.locationPreference as any) || "open",
        specificLocations: (contractor.specificLocations as any) || [],
        rateType: (contractor.rateType as any) || "daily",
        rateAmount: contractor.dayRate ? String(contractor.dayRate) : (contractor.rateAmount ? String(contractor.rateAmount) : ""),
        availabilityType: (contractor.availabilityType as any) || "immediate",
        availableFrom: contractor.availableFrom && typeof contractor.availableFrom === 'string' ? contractor.availableFrom.split('T')[0] : "",
        bio: contractor.bio || "",
        resumeUrl: contractor.resumeUrl || "",
        videoUrl: contractor.videoUrl || "",
      });
    }
  }, [contractor]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-bg-main"><Loader2 size={32} className="animate-spin text-primary" /></div>;
  }
`;

txt = txt.replace('const utils = trpc.useUtils();', hookStr + '\n  const utils = trpc.useUtils();');

txt = txt.replace(/experienceYears: Number\(formData\.experienceYears\),/g, 'experienceYears: Number(formData.experienceYears) || 0,');
txt = txt.replace(/relevantExperience: formData\.relevantExperience \? Number\(formData\.relevantExperience\) : undefined,/g, 'relevantExperience: formData.relevantExperience ? Number(formData.relevantExperience) : null,');
txt = txt.replace(/rateAmount: formData\.rateAmount \? Number\(formData\.rateAmount\) : undefined,/g, 'rateAmount: formData.rateAmount ? Number(formData.rateAmount) : undefined,\n        dayRate: formData.rateAmount ? Number(formData.rateAmount) : undefined,');

fs.writeFileSync(p, txt);
console.log('Modified edit-contractor/[id]/page.tsx completely.');
