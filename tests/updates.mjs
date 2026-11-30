// Simulate two deployments under immutable browser asset caching.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,pbkdf2Sync,createCipheriv} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const initial=JSON.parse(await readFile(resolve(root,'dist/version.json'),'utf8')).version;
assert.match(initial,/^[a-f0-9]{16}$/);
execFileSync(process.execPath,['scripts/build.mjs'],{cwd:root,stdio:'pipe'});
assert.equal(JSON.parse(await readFile(resolve(root,'dist/version.json'),'utf8')).version,initial,'Repeated builds are deterministic');
async function checkGraph(dir){
  for(const file of await readdir(dir,{withFileTypes:true})){
    const path=resolve(dir,file.name);if(file.isDirectory()){if(file.name!=='vault')await checkGraph(path);continue;}
    if(!['.js','.html'].includes(extname(path)))continue;
    const text=await readFile(path,'utf8');
    if(extname(path)==='.js')for(const match of text.matchAll(/\bfrom\s*['"](\.{1,2}\/[^'"]+\.js[^'"]*)['"]/g))assert.ok(match[1].endsWith('?v='+initial),match[1]);
    else for(const match of text.matchAll(/(?:src|href)=["'](\.{1,2}\/[^"']+\.(?:js|css)[^"']*)["']/g))assert.ok(match[1].endsWith('?v='+initial),match[1]);
    assert.ok(!text.includes('__MY_STUDY_BUILD_VERSION__'));
  }
}
await checkGraph(resolve(root,'dist'));
let deployed=initial,offline=false;
const password=randomBytes(32).toString('base64url'),salt=randomBytes(16),key=pbkdf2Sync(password,salt,600000,32,'sha256');
const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from('my-study:v1:data/subjects.json'));
const encrypted=Buffer.concat([iv,cipher.update(JSON.stringify([{id:'test',name:'Update fixture',unitCount:1}])),cipher.final(),cipher.getAuthTag()]);
const requests=[];
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');requests.push(url.pathname+url.search);
  if(url.pathname==='/version.json'){
    if(offline){res.writeHead(503);res.end();return;}
    res.setHeader('Content-Type','application/json');res.end(JSON.stringify({version:deployed}));return;
  }
  if(url.pathname==='/vault/manifest.json'){res.end(JSON.stringify({version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:salt.toString('base64')}));return;}
  if(url.pathname==='/vault/data/subjects.json.enc'){res.end(encrypted);return;}
  try{
    const path=resolve(root,'dist','.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(!path.startsWith(resolve(root,'dist')+'/'))throw Error('Invalid path');
    let text=(await readFile(path,'utf8')).replaceAll(initial,deployed);
    if(url.pathname==='/js/app.js')text+=`\nwindow.loadedAppVersion=${JSON.stringify(deployed)};\n`;
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]||'text/plain');
    res.setHeader('Cache-Control','public,max-age=31536000,immutable');res.end(text);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
  await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.locator('#access-code').fill(password);
  await page.getByRole('button',{name:'입장하기',exact:true}).click();await page.getByRole('link',{name:/Update fixture/}).click();
  await page.getByRole('heading',{name:'Update fixture',exact:true}).waitFor();
  await page.evaluate(()=>localStorage.setItem('update-test-setting','retained'));
  deployed=randomBytes(8).toString('hex');
  await page.evaluate(()=>{const now=Date.now();Date.now=()=>now+16000;document.dispatchEvent(new Event('visibilitychange'));});
  await page.locator('.app-update-banner').waitFor();assert.equal(await page.evaluate(()=>loadedAppVersion),initial,'No automatic interruption');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole('button',{name:'업데이트',exact:true}).click();
  await page.waitForFunction(version=>window.loadedAppVersion===version,deployed);
  await page.getByRole('heading',{name:'Update fixture',exact:true}).waitFor();
  assert.equal(new URL(page.url()).hash,'#/test');assert.equal(new URL(page.url()).searchParams.get('_app'),deployed);
  assert.equal(await page.evaluate(()=>localStorage.getItem('update-test-setting')),'retained');
  assert.equal(await page.locator('#access-code').count(),0,'Remembered key survives update');
  assert.ok(requests.includes(`/js/crypto.js?v=${deployed}`));
  console.log('PASS: resume detects deployment; confirmed update refreshes the entire module graph despite immutable caching, preserves route, settings and device key.');
  await page.locator('#settings-button').click();await page.getByRole('button',{name:'앱 업데이트 확인',exact:true}).click();
  await page.getByText('최신 버전입니다.',{exact:true}).waitFor();
  offline=true;await page.getByRole('button',{name:'앱 업데이트 확인',exact:true}).click();
  await page.getByText('업데이트를 확인하지 못했습니다. 연결 후 다시 시도해 주세요.',{exact:true}).waitFor();
  offline=false;deployed=randomBytes(8).toString('hex');
  await page.getByRole('button',{name:'앱 업데이트 확인',exact:true}).click();await page.getByRole('button',{name:'업데이트 적용',exact:true}).click();
  await page.waitForFunction(version=>window.loadedAppVersion===version,deployed);
  await page.getByRole('heading',{name:'Update fixture',exact:true}).waitFor();
  assert.deepEqual(errors,[]);console.log('PASS: manual update in the settings modal, latest-version check and offline recovery.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
