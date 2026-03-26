const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function runGrep(word, searchDir) {
    try {
        return execSync('git grep -lw ' + word + ' -- ' + searchDir, {encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore']}).trim().split('\n').filter(Boolean);
    } catch(e) {
        return [];
    }
}

function getFiles(baseDir) {
    let res = [];
    if(!fs.existsSync(baseDir)) return res;
    for(const d of fs.readdirSync(baseDir, {withFileTypes: true})) {
        const p = path.join(baseDir, d.name);
        if(d.isDirectory()) {
            if(!['node_modules', '.git'].includes(d.name)) res.push(...getFiles(p));
        } else if(d.name.endsWith('.ts') || d.name.endsWith('.tsx')) {
            res.push(p);
        }
    }
    return res;
}

const comps = getFiles('frontend/src/components');
const libs = getFiles('frontend/src/lib');
const backend = getFiles('backend/src');
const consts = getFiles('frontend/src/constants');

function getDead(files, searchDir, excludedPaths = []) {
    let dead = [];
    let needsReview = [];
    for(const f of files) {
        const fullF = path.resolve(f);
        if(excludedPaths.some(p => p === fullF)) continue;
        const base = path.parse(f).name;
        if(base === 'index' || base === 'page' || base === 'layout') continue;
        const matches = runGrep(base, searchDir);
        const others = matches.filter(m => path.resolve(m) !== fullF);
        
        if(others.length === 0) {
            dead.push(f);
        } else if (others.length === 1 && path.resolve(others[0]) === fullF) {
             dead.push(f); // should be handled
        } else {
            // Check if dynamically imported
        }
    }
    return {dead, needsReview};
}

const excludedBackend = [
    'backend/src/index.ts',
    'backend/src/db/schema.ts',
    'backend/src/db/index.ts',
    'backend/src/trpc/index.ts',
];
const routers = getFiles('backend/src/trpc/routers');
const allExcBack = [...excludedBackend, ...routers].map(x => path.resolve(x));

console.log('--- COMPS ---');
console.log(getDead(comps, 'frontend/src').dead.join('\n'));
console.log('--- LIBS ---');
console.log(getDead(libs, 'frontend/src').dead.join('\n'));
console.log('--- BACKEND ---');
console.log(getDead(backend, 'backend/src', allExcBack).dead.join('\n'));
console.log('--- CONSTS ---');
console.log(getDead(consts, 'frontend/src').dead.join('\n'));
