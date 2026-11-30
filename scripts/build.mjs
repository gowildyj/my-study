import { cp, mkdir, rm, access, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
await access(join(root,'vault/data/subjects.json.enc')).catch(()=>{throw new Error('먼저 npm run encrypt를 실행하세요.');});
const dist=join(root,'dist');await rm(dist,{recursive:true,force:true});await mkdir(dist);
for(const name of ['index.html','.nojekyll','css','js','tools','assets','vault']){
  await cp(join(root,name),join(dist,name),{recursive:true,filter:src=>!src.endsWith('.DS_Store')});
}
// Version the entire module graph, not only app.js: mixed cached modules can
// otherwise retain old UI or even create separate instances of crypto.js.
async function filesIn(directory) {
  const files=[];
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    const path=join(directory,entry.name);
    if(entry.isDirectory())files.push(...await filesIn(path));
    else if(['.js','.css','.html'].includes(extname(path)))files.push(path);
  }
  return files;
}
const files=(await filesIn(dist)).sort();
const digest=createHash('sha256');
try { digest.update(execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']})); } catch { /* Source archives also support builds. */ }
const contents=new Map();
for(const file of files) {
  const text=await readFile(file,'utf8');contents.set(file,text);
  digest.update(relative(dist,file));digest.update('\0');digest.update(text);digest.update('\0');
}
const version=digest.digest('hex').slice(0,16);
for(const [file,original] of contents) {
  let text=original.replaceAll('__MY_STUDY_BUILD_VERSION__',version);
  if(extname(file)==='.js') {
    text=text.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])(\.{1,2}\/[^'"\s]+\.js)(?:\?[^'"]*)?\2/g,
      (_match,prefix,quote,path)=>`${prefix}${quote}${path}?v=${version}${quote}`);
  } else if(extname(file)==='.html') {
    text=text.replace(/(\b(?:src|href)=["'])(\.{1,2}\/[^"']+\.(?:js|css))(?:\?[^"']*)?(["'])/g,
      (_match,prefix,path,quote)=>`${prefix}${path}?v=${version}${quote}`);
  }
  await writeFile(file,text);
}
await writeFile(join(dist,'version.json'),JSON.stringify({version})+'\n');
console.log(`dist/ 생성 완료 · 앱 버전 ${version} (private/ 제외).`);
