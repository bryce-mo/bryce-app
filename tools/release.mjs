// Sets the version everywhere at once: node tools/release.mjs        (raises the last number)
//                                      node tools/release.mjs 1.1.0  (sets it)
import{readFileSync,writeFileSync,readdirSync}from'node:fs';
const root=new URL('..',import.meta.url),page=readFileSync(new URL('index.html',root),'utf8');
const old=page.match(/VERSION='(\d+\.\d+\.\d+)'/)[1],p=old.split('.');
const now=process.argv[2]||`${p[0]}.${p[1]}.${+p[2]+1}`;
if(!/^\d+\.\d+\.\d+$/.test(now))throw Error('Use a version like 1.2.3');
const files=['index.html',...[...page.matchAll(/(?:src|href)="([\w/-]+\.(?:js|css))\?v=/g)].map(m=>m[1])];
for(const f of files){const u=new URL(f,root),t=readFileSync(u,'utf8');if(!t.includes(`VERSION='${old}'`))throw Error(`${f} has no VERSION='${old}'`);writeFileSync(u,t.replaceAll(`VERSION='${old}'`,`VERSION='${now}'`).replaceAll(`?v=${old}"`,`?v=${now}"`))}
console.log(`${old} -> ${now} in ${files.length} files`);
