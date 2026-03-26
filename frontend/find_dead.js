const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function runGrep(word, searchDir) {
    try {
        return execSync('git grep -lw ' + word + ' -- ' + searchDir, {encoding: 'utf-8'}).trim().split('\n');
    } catch(e) {
        return [];
    }
}

function getFiles(dir) {
    let res = [];
    if(!fs.existsSync(dir)) return res;
    for(const d of fs.readdirSync(dir, {withFileTypes: true})) {
        const p = path.join(dir, d.name);
        if(d.isDirectory()) res.push(...getFiles(p));
        else if(d.name.endsWith('.ts') || d.name.endsWith('.tsx')) res.push(p);
    }
    return res;
}

const comps = getFiles('frontend/src/components');
const libs = getFiles('frontend/src/lib');
const backend = getFiles('backend/src');
const consts = getFiles('frontend/src/constants');

function getDead(files, searchDir, excludedPaths = []) {
    let dead = [];
    for(const f of files) {
        if(excludedPaths.includes(path.resolve(f))) continue;
        const base = path.parse(f).name;
        if(base === 'index' || base === 'page' || base === 'layout') continue;
        const matches = runGrep(base, searchDir);
        const others = matches.filter(m => path.resolve(m) !== path.resolve(f));
        if(others.length === 0) dead.push(f);
    }
    return dead;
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
console.log(getDead(comps, 'frontend/src').join('\n'));
console.log('--- LIBS ---');
console.log(getDead(libs, 'frontend/src').join('\n'));
console.log('--- BACKEND ---');
console.log(getDead(backend, 'backend/src', allExcBack).join('\n'));
console.log('--- CONSTS ---');
console.log(getDead(consts, 'frontend/src').join('\n'));
