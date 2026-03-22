const fs = require('fs');
const p = 'C:\Users\yugan\Documents\Crewly WebApp\Application\frontend/src/app/dashboard/edit-contractor/[id]/page.tsx';
let txt = fs.readFileSync(p, 'utf8');
txt = txt.replace(/trade: TRADES\[0\] \|\| "Oracle Consultant"/g, 'trade: String(TRADES[0] || "Oracle Consultant")');
txt = txt.replace(/trade: contractor.trade \|\| "Oracle Consultant"/g, 'trade: String(contractor.trade || "Oracle Consultant")');
txt = txt.replace(/const \[formData, setFormData\] = useState\(\{/g, 'const [formData, setFormData] = useState<any>({');
txt = txt.replace(/videoUrl: contractor\.videoUrl \|\| "",/g, '');
txt = txt.replace(/dayRate: formData.rateAmount \? Number\(formData.rateAmount\) : undefined,/g, '');
fs.writeFileSync(p, txt);