const fs = require("fs"); const path = "C:/Users/yugan/Documents/Crewly WebApp/Application/frontend/src/app/(public)/browse/page.tsx"; let content = fs.readFileSync(path, "utf8"); 

content = content.replace(/className="w-full h-11 pl-11 pr-4 rounded-xl border border-border \\n              bg-white text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary\/20"/, `className="w-full h-12 pl-11 pr-4 rounded-2xl border border-border/60 bg-white shadow-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all"`);

content = content.replace(/<Card className="sticky top-\[96px\]">/, `<Card className="sticky top-[96px] border-border/50 shadow-sm bg-white/60 backdrop-blur-xl">`);

content = content.replace(/<Card hover className="h-full">/, `<Card hover className="h-full border border-border/50 hover:border-primary/20 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden bg-white/70 backdrop-blur-md">\\n<div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150" />`);

content = content.replace(/className="block h-full"/, `className="block h-full group"`);

content = content.replace(/<div className="w-11 h-11 bg-secondary rounded-full flex items-center justify-center">/, `<div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center border border-primary/10 shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all duration-300 relative">\\n<div className="absolute inset-0 rounded-full border border-white/50" />`);

content = content.replace(/<span className="text-sm font-semibold text-primary">/, `<span className="text-sm font-bold text-primary relative z-10">`);

content = content.replace(/<h3 className="text-base font-semibold text-text-primary">/, `<h3 className="text-base font-bold text-text-primary group-hover:text-primary transition-colors">`);

content = content.replace(/className="px-2.5 py-0.5 bg-bg-main rounded-full text-xs text-text-secondary"/g, `className="px-2.5 py-0.5 bg-slate-100 hover:bg-primary/5 border border-slate-200/60 rounded-full text-[11px] font-medium text-text-secondary hover:text-primary transition-colors cursor-default"`);

content = content.replace(/className="text-lg font-semibold text-text-primary">/g, `className="text-lg font-black text-text-primary tracking-tight">`);

fs.writeFileSync(path, content);
