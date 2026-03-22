const fs = require('fs');
const files = [
    'C:\Users\yugan\Documents\Crewly WebApp\Application\frontend/src/app/dashboard/contractors/[id]/page.tsx', 
    'C:\Users\yugan\Documents\Crewly WebApp\Application\frontend/src/app/(public)/contractors/[id]/page.tsx'
];
files.forEach(p => {
    let raw = fs.readFileSync(p, 'utf8');
    raw = raw.replace(/contractor\.profileImage/g, 'false');
    raw = raw.replace(/contractor\.experience/g, 'contractor.experienceYears');
    raw = raw.replace(/contractor\.primarySkills\.length/g, '(contractor.primarySkill ? 1 : 0)');
    raw = raw.replace(/contractor\.primarySkills\.map\(\(skill\) => \(/g, '[contractor.primarySkill].filter(Boolean).map((skill: string) => (');
    raw = raw.replace(/contractor\.secondarySkills\.length/g, '(contractor.secondarySkills || []).length');
    raw = raw.replace(/contractor\.secondarySkills\.map\(\(skill\) => \(/g, '(contractor.secondarySkills || []).map((skill: string) => (');
    raw = raw.replace(/variant=\"outline\"/g, 'variant=\"secondary\"');
    raw = raw.replace(/formatCurrency\(contractor\.dayRate\)/g, 'formatCurrency(Number(contractor.dayRate || 0))');
    fs.writeFileSync(p, raw);
});
console.log('Fixed TS files!');