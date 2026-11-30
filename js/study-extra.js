import {createTranslationToggle, markTranslation, isMultipleChoice} from './study-controls.js';
function el(tag,className='',text=''){const node=document.createElement(tag);node.className=className;node.textContent=text;return node;}
function btn(label,className,handler){const node=el('button',className,label);node.type='button';node.addEventListener('click',handler);return node;}
function empty(error){return el('p','empty-state',error?'추가 학습 자료를 불러오지 못했습니다.':'아직 등록된 학습 자료가 없습니다.');}
export function createVerbView(verbs,audio,error=false){
  const root=el('section','extra-stack');if(!Array.isArray(verbs)||!verbs.length){root.append(empty(error));return root;}
  root.append(el('h2','extra-heading','How to Use Verbs in Sentences'));
  if(verbs.some(v=>v.examples?.some(ex=>ex.ko)))root.append(createTranslationToggle(root));
  for(const [i,verb] of verbs.entries()){
    const card=el('article','extra-card');const head=el('div','extra-verb-head');const title=el('h3','extra-verb-title',`${i+1}. ${verb.en}`);title.lang='en';head.append(title,audio.speakButton(verb.en,'영어 동사 듣기'));card.append(head,el('p','extra-meaning',verb.ko));
    for(const example of verb.examples??[]){const row=el('div','extra-example');const line=el('div','sentence-audio-row');const en=el('p','sentence-en',example.en);en.lang='en';line.append(en,audio.speakButton(example.en,'영어 예문 듣기'));row.append(line,markTranslation(el('p','sentence-ko',example.ko)));card.append(row);}
    if(verb.notes?.length){const notes=el('div','extra-notes');for(const note of verb.notes)notes.append(el('p','',note));card.append(notes);}root.append(card);
  }return root;
}
export function createExerciseView(exercises,error=false,{translationControl=true,categories=[["vocabulary","어휘 연습"],["practice","연습 문제"]]}={}){
  const root=el('section','extra-stack');
  const available=Object.fromEntries(categories.map(([key])=>[key,(exercises?.[key]??[]).filter(isMultipleChoice)]));
  const shownCategories=categories.filter(([key])=>available[key].length);
  if(!shownCategories.length){root.append(empty(error));return root;}
  const tabs=el('div','extra-switch'),summary=el('p','extra-summary'),list=el('div','extra-stack'),actions=el('div','extra-switch');
  summary.setAttribute('aria-live','polite');
  const state=Object.fromEntries(shownCategories.map(([key])=>[key,new Map()]));
  let category=shownCategories[0][0],wrongOnly=false;
  const buttons=new Map();
  function addTranslation(parent,value,tag='p'){
    if(typeof value!=='string'||!value.trim())return;
    const node=markTranslation(el(tag,'extra-translation',value));node.lang='ko';parent.append(node);
  }
  for(const [key,label] of shownCategories){const control=btn(label,'vocabulary-control',()=>{category=key;wrongOnly=false;render();});buttons.set(key,control);tabs.append(control);}
  const reset=btn('전체 다시 풀기','vocabulary-control',()=>{state[category].clear();wrongOnly=false;render();});
  const retry=btn('틀린 문제 다시 풀기','vocabulary-control',()=>{wrongOnly=true;render();});actions.append(reset,retry);
  root.append(tabs);
  if(translationControl&&shownCategories.some(([key])=>available[key].some(q=>q.promptKo||q.optionsKo?.some(Boolean))))root.append(createTranslationToggle(root));
  root.append(summary,list,actions);
  function stats(){const records=[...state[category].values()];const correct=records.filter(r=>r.status==='correct').length;const wrong=records.filter(r=>r.status==='wrong').length;summary.textContent=`전체 ${available[category].length}문제 · 정답 ${correct} · 오답 ${wrong}`;retry.disabled=wrong===0;}
  function renderQuestion(q,index){
    const card=el('article','extra-card');card.append(el('p','eyebrow',`QUESTION ${String(index+1).padStart(2,'0')}`),el('h3','extra-question',q.prompt));addTranslation(card,q.promptKo);
    const body=el('div','choice-list'),feedback=el('div','extra-feedback');feedback.hidden=true;feedback.setAttribute('role','status');
    const store=state[category];let record=store.get(index);const choices=[];
    function paint(){
      for(const [i,control] of choices.entries()){control.classList.toggle('correct',Boolean(record)&&i===q.answer);control.classList.toggle('wrong',record?.status==='wrong'&&i===record.value);control.setAttribute('aria-pressed',String(record?.value===i));control.disabled=Boolean(record);}
      if(!record){feedback.hidden=true;return;}
      feedback.hidden=false;feedback.className=`extra-feedback ${record.status}`;
      feedback.replaceChildren(el('strong','',record.status==='correct'?'정답입니다.':'오답입니다.'));
      if(record.status!=='correct')feedback.append(el('p','',`${String.fromCharCode(65+q.answer)}. ${q.options[q.answer]}`));
      if(q.explanation)feedback.append(el('p','',q.explanation.replace(/^정답:\s*/,'')));
    }
    for(const [i,option] of q.options.entries()){
      const control=btn(`${String.fromCharCode(65+i)}. ${option}`,'extra-choice',()=>{record={value:i,status:i===q.answer?'correct':'wrong'};store.set(index,record);paint();stats();});
      addTranslation(control,q.optionsKo?.[i],'span');choices.push(control);body.append(control);
    }
    const again=btn('이 문제 다시 풀기','extra-retry',()=>{store.delete(index);card.replaceWith(renderQuestion(q,index));stats();});
    card.append(body,feedback,again);paint();return card;
  }
  function render(){
    for(const [key,control] of buttons){control.classList.toggle('active',key===category);control.setAttribute('aria-pressed',String(key===category));}
    list.replaceChildren();const target=available[category].map((q,i)=>[q,i]).filter(([,i])=>!wrongOnly||state[category].get(i)?.status==='wrong');
    if(!target.length)list.append(el('p','empty-state',wrongOnly?'다시 풀 오답이 없습니다.':'등록된 문제가 없습니다.'));
    for(const [q,i] of target){if(wrongOnly)state[category].delete(i);list.append(renderQuestion(q,i));}stats();
  }
  render();return root;
}
