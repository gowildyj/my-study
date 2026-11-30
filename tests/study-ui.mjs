// Synthetic fixtures only: does not unlock or rewrite any real learning materials.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const server=createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'dist','.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(resolve(root,'dist')+'/'))throw Error('Invalid path');
    res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
const choice={type:'choice',prompt:'Choose the greeting.',promptKo:'인사말을 고르세요.',options:['Bonjour','Merci','Non','Oui'],optionsKo:['안녕하세요','감사합니다','아니요','네'],answer:0,explanation:'Bonjour is a greeting.'};
const manual={type:'manual',prompt:'Excluded written question',sample:'No written questions.'};
const short={type:'fill',prompt:'Excluded short answer',answers:['bonjour']};
const exercises={vocabulary:[manual],practice:[choice,manual,short]};
const conversation={unit:1,title:'Conversation fixture',words:[{id:'hello',text:'bonjour',ko:'안녕하세요',pos:'감탄사'}],dialogue:['Alice','Bob','Carol','David'].map((speaker,i)=>({speaker,text:`Bonjour, [[hello|bonjour]]! ${'A long sentence for comfortable mobile reading. '.repeat(i+1)}`,ko:`${speaker}의 대화 번역`})),exercises,grammar:[{title:'Grammar',examples:[{text:'Bonjour.',ko:'안녕하세요.'}]}],expressions:[],conjugations:[{verb:'être',ko:'이다',tenses:[{name:'현재',forms:['suis','es','est','sommes','êtes','sont'].map((form,i)=>({person:['je','tu','il/elle','nous','vous','ils/elles'][i],form}))}]}]};
const grammar={unit:1,title:'Grammar fixture',expressionReading:[{number:1,lines:[{fr:'Bonjour, mon amie.',ko:'안녕, 내 친구.'},{fr:'Je suis à l’école.',ko:'나는 학교에 있어요.'}]}],vocabularyReading:[{fr:'amie',ko:'여자 친구',partOfSpeech:'n.f.'},{fr:'école',ko:'학교',partOfSpeech:'n.f.'}],vocabulary:[{fr:'amie',ko:'친구'},{fr:'bonjour',ko:'안녕하세요',partOfSpeech:'interj.'}],guide:[{title:'Example',rule:'Example rule',examples:[{fr:'Bonjour.',ko:'안녕하세요.'}]}],conjugations:[{verb:'être',ko:'이다',group:3,participle:'été',forms:['suis','es','est','sommes','êtes','sont']}],exercises:{questions:[{...choice,id:'one'},manual]},slides:[]};
const reader={unit:1,title:'Reader fixture',words:[{id:'hello',en:'hello',ko:'안녕'}],paragraphs:[[{en:'Say [[hello|hello]] to your friend.',ko:'친구에게 인사하세요.'}]],verbs:[{en:'say',ko:'말하다',examples:[{en:'Say hello.',ko:'인사하세요.'}]}],exercises};
async function mount(module,subject,unit){
  await page.evaluate(async({module,subject,unit})=>{
    window.disposeView?.();const api=await import(`/js/${module}.js`);const render=api[{conversation:'renderConversation',grammar:'renderGrammar',reader:'renderReader'}[module]];
    window.disposeView=render(document.querySelector('#app'),subject,unit);
  },{module,subject,unit});
}
async function visible(locator){assert.ok(await locator.isVisible());}
async function hidden(locator){assert.equal(await locator.isVisible(),false);}
async function translationCheck(scope=page){
  const toggle=scope.getByRole('button',{name:'번역 숨기기',exact:true});await visible(toggle);
  assert.ok(await toggle.evaluate(button=>{const parent=button.parentElement,style=getComputedStyle(parent);return Math.abs(button.getBoundingClientRect().width-(parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)))<2;}),'translation control occupies the full content row');
  const meaning=scope.locator('[data-study-translation]').first();await visible(meaning);
  await toggle.click();await hidden(meaning);await scope.getByRole('button',{name:'번역 보기',exact:true}).click();await visible(meaning);
}
async function compactChoices(){
  const isExam=await page.locator('.theory-quiz').count()>0;
  const rows=await page.locator('.choice-list').first().locator('.extra-choice').evaluateAll(nodes=>nodes.map(node=>({top:node.getBoundingClientRect().top,bottom:node.getBoundingClientRect().bottom,height:node.getBoundingClientRect().height,border:getComputedStyle(node).borderTopWidth,borderBottom:getComputedStyle(node).borderBottomWidth,borderRadius:getComputedStyle(node).borderRadius})));
  assert.equal(rows.length,4);
  if(isExam){
    assert.ok(rows.every(row=>row.height>=44&&row.border==='0px'&&row.borderBottom==='1px'&&row.borderRadius==='0px'), 'exam choices: touch-friendly, borderless divider rows');
  }else{
    assert.ok(rows.every(row=>row.height<44&&row.border==='0px'));
  }
  assert.ok(rows.slice(1).every((row,i)=>Math.abs(row.top-rows[i].bottom)<1),'choices form consecutive rows');
}
async function noOverflow(){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal page overflow');}
try {
  await page.addInitScript(()=>{
    localStorage.setItem('study-settings-v1',JSON.stringify({ttsRate:0.8,wordInterval:0,wordRepeat:1}));
    window.spoken=[];
    speechSynthesis.getVoices=()=>[];
    speechSynthesis.speak=utterance=>{window.spoken.push({text:utterance.text,lang:utterance.lang,rate:utterance.rate});setTimeout(()=>utterance.onend?.(),0);};
    speechSynthesis.cancel=()=>{};
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.locator('#access-code').waitFor();
  for(const language of ['en-US','fr-FR']){
    await mount('conversation',{id:'conversation',language,languageLabel:language==='fr-FR'?'프랑스어':'영어'},conversation);
    await translationCheck();
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});await noOverflow();
      const layout=await page.locator('.dialogue-speaker-row').evaluateAll(rows=>rows.map(row=>{
        const name=row.querySelector('.dialogue-speaker'),audio=row.querySelector('.audio-icon-button'),text=row.parentElement.querySelector('.sentence-en');
        const n=name.getBoundingClientRect(),a=audio.getBoundingClientRect(),t=text.getBoundingClientRect();
        return {left:getComputedStyle(name).textAlign==='left',beside:a.left>=n.right-1,sameRow:Math.abs((n.top+n.height/2)-(a.top+a.height/2))<2,fullLine:Math.abs(t.left-n.left)<2,svg:Boolean(audio.querySelector('svg'))};
      }));assert.ok(layout.every(x=>Object.values(x).every(Boolean)));
    }
    if(language==='fr-FR')await page.screenshot({path:'/tmp/my-study-conversation-desktop.png'});
    await page.locator('.dialogue-speaker-row .audio-icon-button').first().click();
    assert.equal(await page.evaluate(()=>spoken.at(-1).lang),language);
    await page.getByRole('button',{name:'어휘목록',exact:true}).click();assert.equal(await page.locator('.word-row').count(),1);
    await page.getByRole('button',{name:'문법',exact:true}).click();await translationCheck(page.locator('.reader-card'));
    await page.getByRole('button',{name:'연습 문제',exact:true}).click();
    assert.equal(await page.locator('.extra-question').count(),1);assert.equal(await page.locator('.extra-input,textarea').count(),0);
    await translationCheck();await compactChoices();await page.locator('.extra-choice').nth(1).click();await visible(page.getByText('오답입니다.',{exact:true}));
    await page.getByRole('button',{name:'틀린 문제 다시 풀기',exact:true}).click();await page.locator('.extra-choice').first().click();await visible(page.getByText('정답입니다.',{exact:true}));
  }
  console.log('PASS: English/French conversation defaults, translated choices, MCQ retry, left speaker/audio placement on mobile/desktop.');
  await mount('grammar',{id:'grammar',language:'fr-FR'},grammar);await translationCheck();
  await page.locator('.fg-reading-line .audio-icon-button').first().click();
  const speech=await page.evaluate(()=>({lang:spoken.at(-1).lang,rate:spoken.at(-1).rate}));assert.equal(speech.lang,'fr-FR');assert.ok(Math.abs(speech.rate-0.8)<0.0001);
  await page.getByRole('button',{name:'어휘목록',exact:true}).click();
  assert.equal(await page.locator('.word-row').count(),3);assert.equal(await page.getByText(/기존 보충 어휘/).count(),0);
  assert.equal(await page.locator('.noun-f').count(),2);assert.ok((await page.locator('.word-ko').first().textContent()).includes('여자 친구 / 친구'));
  await page.getByRole('searchbox',{name:'어휘목록 검색'}).fill('학교');assert.equal(await page.locator('.word-row').count(),1);
  await page.getByRole('searchbox',{name:'어휘목록 검색'}).fill('');
  await page.getByRole('button',{name:'뜻가리기',exact:true}).click();assert.equal(await page.locator('.word-ko.is-masked').count(),3);
  await page.getByRole('button',{name:'랜덤',exact:true}).click();assert.equal(await page.locator('.word-row').count(),3);
  await page.getByRole('button',{name:'뜻가리기',exact:true}).click();
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});await noOverflow();}
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/my-study-grammar-vocabulary-mobile.png'});
  await page.getByRole('button',{name:'동사 변형',exact:true}).click();assert.equal(await page.locator('.conjugation-cell').count(),6);
  await page.getByRole('button',{name:'변형 가리기',exact:true}).click();assert.equal(await page.locator('.conjugation-form.masked').count(),6);
  await page.locator('.conjugation-form').first().click();assert.equal(await page.locator('.conjugation-form.masked').count(),5);
  await page.getByRole('button',{name:'문법 해설',exact:true}).click();await translationCheck();
  await page.getByRole('button',{name:'연습 문제',exact:true}).click();assert.equal(await page.locator('.extra-question').count(),1);
  console.log('PASS: grammar reuses vocabulary/conjugation/audio controls, preserves duplicate meanings, supports search/masking, MCQ only.');
  await mount('reader',{id:'reader'},reader);await translationCheck();
  assert.ok(await page.locator('.reader-translation-controls').evaluate(row=>{
    const tabs=row.previousElementSibling,content=row.nextElementSibling;
    return tabs.classList.contains('tabs')&&content.classList.contains('reader-card')&&
      tabs.getBoundingClientRect().bottom<=row.getBoundingClientRect().top&&row.getBoundingClientRect().bottom<=content.getBoundingClientRect().top;
  }),'translation row is directly below tabs and outside reading content');
  await page.getByRole('button',{name:'번역 숨기기',exact:true}).click();
  await page.getByRole('button',{name:'동사 활용',exact:true}).click();await translationCheck();
  await page.getByRole('button',{name:'어휘목록',exact:true}).click();await page.getByRole('button',{name:'본문',exact:true}).click();await hidden(page.locator('[data-study-translation]').first());
  await page.getByRole('button',{name:'번역 보기',exact:true}).click();
  await page.getByRole('button',{name:'동사 활용',exact:true}).click();await translationCheck();
  await page.getByRole('button',{name:'연습 문제',exact:true}).click();assert.equal(await page.locator('.extra-question').count(),1);await translationCheck();
  assert.equal(await page.locator('.reader-card .translation-toggle').count(),0);
  assert.equal(await page.locator('.reader-translation-controls .translation-toggle').count(),1);
  await noOverflow();
  await page.evaluate(async question=>{window.disposeView?.();const {renderQuiz}=await import('/js/exam.js');renderQuiz(document.querySelector('#app'),[{...question,id:'compact',source:'practice'}],{mode:'exam'});},choice);
  await compactChoices();await page.locator('.extra-choice').nth(1).click();assert.equal(await page.locator('.theory-selected').count(),1);
  await page.getByRole('button',{name:'시험 제출',exact:true}).click();await compactChoices();assert.equal(await page.locator('.extra-choice.correct').count(),1);assert.equal(await page.locator('.extra-choice.wrong').count(),1);
  assert.deepEqual(errors,[]);
  console.log('PASS: reader default translations and remembered toggle state, verb examples and choices share the same control.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
