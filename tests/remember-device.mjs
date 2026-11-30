// Run after npm run build. Playwright is a test-only, externally installed tool.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes, pbkdf2Sync, createCipheriv} from 'node:crypto';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const password = randomBytes(32).toString('base64url');
let salt, key, offline = false;
function rotate() { salt = randomBytes(16); key = pbkdf2Sync(password, salt, 600000, 32, 'sha256'); }
rotate();
const catalog = [{id:'test',name:'기기 기억 테스트 과목',unitCount:1}];
function encrypted(path, data) {
  const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from(`my-study:v1:${path}`));
  return Buffer.concat([iv,cipher.update(JSON.stringify(data)),cipher.final(),cipher.getAuthTag()]);
}
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path.startsWith('/vault/')) {
    if(offline) {res.writeHead(503);res.end();return;}
    if(path==='/vault/manifest.json') {res.setHeader('Content-Type','application/json');res.end(JSON.stringify({version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:salt.toString('base64')}));return;}
    if(path==='/vault/data/subjects.json.enc') {res.end(encrypted('data/subjects.json',catalog));return;}
    res.writeHead(404);res.end();return;
  }
  try {
    const file=resolve(root,'dist', '.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(resolve(root,'dist')+'/'))throw Error('bad path');
    res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  }catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}/`;
const profile=await mkdtemp(join(tmpdir(),'my-study-device-'));
let context;
const errors=[];
async function launch() {
  context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));return page;
}
async function home(page) {await page.getByRole('heading',{name:'나의 학습',exact:true}).waitFor();}
async function login(page,remember=true) {
  await page.locator('#access-code').waitFor();
  await page.getByRole('checkbox',{name:'이 기기에서 기억하기'}).setChecked(remember);
  await page.locator('#access-code').fill(password);
  await page.getByRole('button',{name:'입장하기',exact:true}).click();await home(page);
}
async function record(page) {
  return page.evaluate(async()=>{
    const {deviceKey}=await import('/js/device-key.js');const saved=await deviceKey('get');
    return saved?{keys:Object.keys(saved).sort(),extractable:saved.key.extractable,algorithm:saved.key.algorithm.name,usages:saved.key.usages}:null;
  });
}
try {
  let page=await launch();await page.goto(url);await login(page);
  assert.deepEqual(await record(page),{keys:['id','key'],extractable:false,algorithm:'AES-GCM',usages:['decrypt']});
  assert.equal(await page.evaluate(value=>JSON.stringify({...localStorage}).includes(value),password),false);
  await page.reload();await home(page);
  await context.close();page=await launch();await page.goto(url);await home(page);
  console.log('PASS: reload and full browser restart restore a non-extractable AES key.');
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await page.locator('#access-code').waitFor();
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));await home(page);
  console.log('PASS: back/forward-cache lifecycle restores remembered access.');
  offline=true;await page.reload();await page.locator('#access-code').waitFor();assert.ok(await record(page));
  offline=false;await page.reload();await home(page);
  rotate();await page.reload();await page.locator('#access-code').waitFor();assert.equal(await record(page),null);
  await login(page);await page.locator('#lock-button').click();await page.locator('#access-code').waitFor();
  // Wait for the serialized deletion, then verify it survives a reload.
  assert.equal(await record(page),null);await page.reload();await page.locator('#access-code').waitFor();
  console.log('PASS: transient failure retains access; changed vault and explicit lock discard it.');
  await login(page,false);assert.equal(await record(page),null);await page.reload();await page.locator('#access-code').waitFor();
  await page.locator('#access-code').fill(randomBytes(20).toString('hex'));
  await page.getByRole('button',{name:'입장하기',exact:true}).click();
  await page.getByText('입장 코드가 올바르지 않거나 자료가 손상되었습니다.',{exact:true}).waitFor();assert.equal(await record(page),null);
  console.log('PASS: opt-out and incorrect codes are never remembered.');
  const race = await page.evaluate(async password => {
    const api = await import('/js/crypto.js');
    const pending = api.unlock(password, {remember:true});
    const forgotten = api.lock();
    const [unlockResult] = await Promise.allSettled([pending, forgotten]);
    const {deviceKey} = await import('/js/device-key.js');
    return {status:unlockResult.status, saved:await deviceKey('get')??null};
  }, password);
  assert.deepEqual(race, {status:'rejected',saved:null});
  console.log('PASS: locking during a pending unlock cannot save or reactivate its key.');
  await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('blocked','SecurityError');}}));
  await page.reload();await login(page);await page.reload();await page.locator('#access-code').waitFor();
  console.log('PASS: blocked browser storage still allows manual entry.');
  assert.deepEqual(errors,[]);
} finally {await context?.close();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true});}
